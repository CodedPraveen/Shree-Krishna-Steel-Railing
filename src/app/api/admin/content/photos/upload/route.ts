import { Role } from "@prisma/client";
import { createId } from "@paralleldrive/cuid2";
import { NextResponse } from "next/server";
import { audit } from "@/server/audit";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import {
  removeManagedPhoto,
  uploadHomepagePhoto,
} from "@/server/homepage-storage";

export const runtime = "nodejs";
const maxBytes = 5 * 1024 * 1024;
const formats = {
  "image/jpeg": { ext: "jpg", signature: [255, 216, 255] },
  "image/png": { ext: "png", signature: [137, 80, 78, 71, 13, 10, 26, 10] },
  "image/webp": { ext: "webp", signature: [82, 73, 70, 70] },
};

export async function POST(request: Request) {
  let actor;
  try {
    actor = await requireRole([Role.OWNER, Role.ADMIN]);
  } catch (error) {
    return NextResponse.json(
      { error: "UPLOAD_FAILED" },
      { status: authorizationStatus(error) },
    );
  }
  const invalid = (error: string) =>
    NextResponse.json({ error }, { status: 400 });
  if (Number(request.headers.get("content-length")) > maxBytes + 16 * 1024)
    return invalid("FILE_TOO_LARGE");
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (
    !file ||
    typeof file === "string" ||
    Array.from(form!.entries()).length !== 1
  )
    return invalid("INVALID_FILE");
  if (file.size > maxBytes) return invalid("FILE_TOO_LARGE");
  if (!Object.hasOwn(formats, file.type)) return invalid("UNSUPPORTED_TYPE");
  const format = formats[file.type as keyof typeof formats];
  const bytes = await file.arrayBuffer();
  const header = new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength));
  if (
    !format.signature.every((byte, index) => header[index] === byte) ||
    (format.ext === "webp" &&
      String.fromCharCode(...header.slice(8, 12)) !== "WEBP")
  )
    return invalid("UNSUPPORTED_TYPE");

  const fileName = `${createId()}.${format.ext}`;
  let url: string | undefined;
  try {
    url = await uploadHomepagePhoto(fileName, bytes, file.type);
    await audit(
      "PHOTO_UPLOADED",
      "HomepagePhoto",
      fileName,
      actor.id,
      undefined,
      { fileName, size: file.size },
    );
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    if (url) await removeManagedPhoto(url);
    console.error("Homepage photo upload failed", {
      fileName,
      errorType: error instanceof Error ? error.name : "unknown",
    });
    return NextResponse.json({ error: "UPLOAD_FAILED" }, { status: 502 });
  }
}
