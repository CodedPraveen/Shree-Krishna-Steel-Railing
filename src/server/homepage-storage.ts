import { createClient } from "@supabase/supabase-js";

export const photoBucket = "homepage-photos";
const signedSeconds = 3600;

function storageClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Storage configuration missing");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage;
}

export function managedPhotoPath(src: string) {
  try {
    const url = new URL(src);
    const origins = [
      process.env.SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_URL,
    ]
      .filter(Boolean)
      .map((value) => new URL(value!).origin);
    if (!origins.includes(url.origin)) return null;
    return (
      /^\/storage\/v1\/object\/(?:public|sign)\/homepage-photos\/([a-z0-9]{24}\.(?:jpg|png|webp))$/.exec(
        url.pathname,
      )?.[1] ?? null
    );
  } catch {
    return null;
  }
}

export async function removeManagedPhoto(src: string) {
  const path = managedPhotoPath(src);
  if (!path) return;
  try {
    const { error } = await storageClient().from(photoBucket).remove([path]);
    if (error) throw error;
  } catch {
    console.error("Homepage photo storage cleanup failed", { path });
  }
}

export async function uploadHomepagePhoto(
  path: string,
  bytes: ArrayBuffer,
  contentType: string,
) {
  const storage = storageClient();
  const { data: bucket, error: bucketError } =
    await storage.getBucket(photoBucket);
  if (bucketError || !bucket) throw new Error("Bucket lookup failed");
  const photos = storage.from(photoBucket);
  const { error } = await photos.upload(path, bytes, {
    contentType,
    upsert: false,
  });
  if (error) throw error;
  try {
    if (bucket.public) return photos.getPublicUrl(path).data.publicUrl;
    const result = await photos.createSignedUrl(path, signedSeconds);
    if (result.error || !result.data) throw new Error("URL signing failed");
    return result.data.signedUrl;
  } catch (failure) {
    await removeManagedPhoto(
      `${process.env.SUPABASE_URL}/storage/v1/object/sign/${photoBucket}/${path}`,
    );
    throw failure;
  }
}

export async function resolveHomepagePhoto(src: string) {
  const path = managedPhotoPath(src);
  if (!path) return src;
  try {
    const storage = storageClient();
    const { data: bucket, error } = await storage.getBucket(photoBucket);
    if (error || !bucket) throw new Error("Bucket lookup failed");
    const photos = storage.from(photoBucket);
    if (bucket.public) return photos.getPublicUrl(path).data.publicUrl;
    const result = await photos.createSignedUrl(path, signedSeconds);
    if (result.error || !result.data) throw new Error("URL signing failed");
    return result.data.signedUrl;
  } catch {
    console.error("Homepage photo URL resolution failed", { path });
    return null;
  }
}
