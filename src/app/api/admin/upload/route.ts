import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface R2BucketLike {
  put: (
    key: string,
    value: Uint8Array | ArrayBuffer,
    options?: { httpMetadata?: { contentType?: string } }
  ) => Promise<unknown>;
}

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

const MAX_D1_IMAGE_BYTES = 750 * 1024; // ~1 MB base64 (safely inside D1's 2 MB row limit)

function hasValidMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function getCloudflareMediaEnv(): { r2: R2BucketLike | null; hasD1: boolean } {
  try {
    const ctx = getCloudflareContext();
    const env = ctx?.env as { MEDIA?: R2BucketLike; DB?: unknown } | undefined;
    return { r2: env?.MEDIA ?? null, hasD1: Boolean(env?.DB) };
  } catch {
    return { r2: null, hasD1: false };
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please choose an image file." }, { status: 422 });
  }

  const ext = ALLOWED_TYPES.get(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP images are allowed." },
      { status: 422 }
    );
  }

  const maxBytes = (Number(process.env.MAX_UPLOAD_MB) || 5) * 1024 * 1024;
  if (file.size === 0 || file.size > maxBytes) {
    return NextResponse.json(
      { error: `Image must be smaller than ${Math.round(maxBytes / (1024 * 1024))} MB.` },
      { status: 422 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(bytes, file.type)) {
    return NextResponse.json(
      { error: "Uploaded file content does not match a valid image." },
      { status: 422 }
    );
  }

  const { r2, hasD1 } = getCloudflareMediaEnv();

  // 1. Prefer Cloudflare R2 bucket if configured (`MEDIA` binding)
  if (r2) {
    try {
      const key = `products/${crypto.randomUUID()}.${ext}`;
      await r2.put(key, bytes, { httpMetadata: { contentType: file.type } });
      return NextResponse.json({ url: `/api/media/${encodeURIComponent(key)}` }, { status: 201 });
    } catch (err) {
      console.error("R2 upload error:", err);
      return NextResponse.json({ error: "Failed to upload image to storage." }, { status: 500 });
    }
  }

  // 2. Store directly in Cloudflare D1 (`UploadedImage` table) — works out-of-the-box with no R2 setup
  if (hasD1) {
    if (bytes.length > MAX_D1_IMAGE_BYTES) {
      return NextResponse.json(
        {
          error:
            "Compressed image is still larger than 750 KB. Please choose a smaller image or compress it before uploading.",
        },
        { status: 422 }
      );
    }

    try {
      const saved = await prisma.uploadedImage.create({
        data: {
          mimeType: file.type,
          dataBase64: bytes.toString("base64"),
        },
        select: { id: true },
      });
      return NextResponse.json({ url: `/api/media/${saved.id}` }, { status: 201 });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      console.error("D1 image upload error:", err);
      if (msg.includes("no such table") || msg.includes("P2021")) {
        return NextResponse.json(
          {
            error:
              "Image table is not created in D1 yet. Run prisma/d1/add-uploaded-image.sql on Cloudflare D1.",
          },
          { status: 500 }
        );
      }
      return NextResponse.json({ error: "Failed to save image to database." }, { status: 500 });
    }
  }

  // 3. Local dev fallback (writes to public/uploads/)
  try {
    const filename = `${crypto.randomUUID()}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), bytes);
    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("Local upload error:", err);
    return NextResponse.json({ error: "Could not save uploaded image." }, { status: 500 });
  }
}
