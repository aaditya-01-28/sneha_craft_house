import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAdminApi } from "@/lib/auth";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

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

  try {
    const filename = `${crypto.randomUUID()}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), bytes);
    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch {
    return NextResponse.json(
      {
        error:
          "Live file uploads require Cloudflare R2 or Cloudinary storage on Cloudflare Workers. Add product images to public/products/ or connect an R2 bucket.",
      },
      { status: 503 }
    );
  }
}
