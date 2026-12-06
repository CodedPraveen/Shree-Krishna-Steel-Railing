// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/admin/content/photos/upload/route";
import { DELETE } from "@/app/api/admin/content/route";
import { resolveHomepagePhoto } from "@/server/homepage-storage";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  audit: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  sign: vi.fn(),
  bucket: vi.fn(),
  deletePhoto: vi.fn(),
  deleteTestimonial: vi.fn(),
}));
vi.mock("@/server/auth/session", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/server/audit", () => ({ audit: mocks.audit }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    portfolioPhoto: { delete: mocks.deletePhoto },
    testimonial: { delete: mocks.deleteTestimonial },
  },
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    storage: {
      getBucket: mocks.bucket,
      from: () => ({
        upload: mocks.upload,
        remove: mocks.remove,
        createSignedUrl: mocks.sign,
      }),
    },
  }),
}));

const project = "https://project.supabase.co";
const path = "abcdefghijklmnopqrstuvwx.jpg";
const signed = `${project}/storage/v1/object/sign/homepage-photos/${path}?token=temporary`;
beforeEach(() => {
  vi.resetAllMocks();
  process.env.SUPABASE_URL = project;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  mocks.user.mockResolvedValue({ id: "admin", role: "ADMIN" });
  mocks.bucket.mockResolvedValue({ data: { public: false } });
  mocks.upload.mockResolvedValue({ error: null });
  mocks.remove.mockResolvedValue({ error: null });
  mocks.sign.mockResolvedValue({ data: { signedUrl: signed } });
});
function uploadRequest(
  type = "image/jpeg",
  bytes = new Uint8Array([255, 216, 255, 0]),
) {
  const form = new FormData();
  form.append("file", new Blob([bytes], { type }), "example");
  return new Request("https://example.com/upload", {
    method: "POST",
    body: form,
  });
}

it("uploads a valid file and audits the generated name and size", async () => {
  const response = await POST(uploadRequest());
  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ url: signed });
  expect(mocks.upload).toHaveBeenCalledWith(
    expect.stringMatching(/^[a-z0-9]{24}\.jpg$/),
    expect.any(ArrayBuffer),
    { contentType: "image/jpeg", upsert: false },
  );
  expect(mocks.audit).toHaveBeenCalledWith(
    "PHOTO_UPLOADED",
    "HomepagePhoto",
    expect.any(String),
    "admin",
    undefined,
    expect.objectContaining({ size: 4 }),
  );
});
it.each([
  [null, 401],
  ["PARTNER", 403],
])("rejects role %s", async (role, status) => {
  mocks.user.mockResolvedValue(role ? { role } : null);
  expect((await POST(uploadRequest())).status).toBe(status);
  expect(mocks.upload).not.toHaveBeenCalled();
});
it("rejects oversized and unsupported files", async () => {
  const large = await POST(
    uploadRequest("image/jpeg", new Uint8Array(5 * 1024 * 1024 + 1)),
  );
  expect(large.status).toBe(400);
  expect(await large.json()).toEqual({ error: "FILE_TOO_LARGE" });
  const wrong = await POST(uploadRequest("image/svg+xml"));
  expect(wrong.status).toBe(400);
  expect(await wrong.json()).toEqual({ error: "UNSUPPORTED_TYPE" });
  expect(mocks.upload).not.toHaveBeenCalled();
});
it("hides storage errors", async () => {
  mocks.upload.mockResolvedValue({ error: new Error("internal details") });
  const response = await POST(uploadRequest());
  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ error: "UPLOAD_FAILED" });
});
it.each(["photo", "testimonial"])(
  "cleans up a deleted %s image",
  async (type) => {
    mocks.deletePhoto.mockResolvedValue({ src: signed });
    mocks.deleteTestimonial.mockResolvedValue({ photoSrc: signed });
    const response = await DELETE(
      new Request("https://example.com/content", {
        method: "DELETE",
        body: JSON.stringify({ type, id: "item" }),
      }) as never,
    );
    expect(response.status).toBe(200);
    expect(mocks.remove).toHaveBeenCalledWith([path]);
  },
);
it("refreshes signed URLs and preserves external URLs", async () => {
  expect(
    await resolveHomepagePhoto(signed.replace("temporary", "expired")),
  ).toBe(signed);
  expect(mocks.sign).toHaveBeenCalledWith(path, 3600);
  expect(await resolveHomepagePhoto("https://example.com/photo.jpg")).toBe(
    "https://example.com/photo.jpg",
  );
});
