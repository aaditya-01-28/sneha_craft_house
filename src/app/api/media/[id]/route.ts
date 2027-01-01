import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { prisma } from "@/lib/prisma";

interface R2ObjectLike {
  arrayBuffer: () => Promise<ArrayBuffer>;
  httpMetadata?: { contentType?: string };
}

interface R2BucketLike {
  get: (key: string) => Promise<R2ObjectLike | null>;
}

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function getR2Bucket(): R2BucketLike | null {
  try {
    const ctx = getCloudflareContext();
    return ((ctx?.env as { MEDIA?: R2BucketLike } | undefined)?.MEDIA) ?? null;
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const decoded = decodeURIComponent(id);

  // Reject suspicious traversal patterns
  if (!decoded || decoded.includes("..") || decoded.length > 200) {
    return new NextResponse("Not found", { status: 404 });
  }

  // 1. Check R2 bucket when key starts with `products/`
  if (decoded.startsWith("products/")) {
    const r2 = getR2Bucket();
    if (!r2) return new NextResponse("Not found", { status: 404 });
    const obj = await r2.get(decoded);
    if (!obj) return new NextResponse("Not found", { status: 404 });
    const contentType = obj.httpMetadata?.contentType || "application/octet-stream";
    if (!ALLOWED_MIME.has(contentType)) {
      return new NextResponse("Unsupported media type", { status: 415 });
    }
    const data = await obj.arrayBuffer();
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  // 2. Otherwise read from D1 / SQLite UploadedImage table
  try {
    const img = await prisma.uploadedImage.findUnique({
      where: { id: decoded },
      select: { mimeType: true, dataBase64: true },
    });
    if (!img || !ALLOWED_MIME.has(img.mimeType)) {
      return new NextResponse("Not found", { status: 404 });
    }
    const bytes = Buffer.from(img.dataBase64, "base64");
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": img.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("Media fetch error:", err);
    return new NextResponse("Not found", { status: 404 });
  }
}
