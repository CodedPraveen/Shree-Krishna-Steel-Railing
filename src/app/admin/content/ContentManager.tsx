"use client";
import { FormEvent, useEffect, useState } from "react";

type Photo = {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  published: boolean;
  sortOrder: number;
};
type Testimonial = {
  id: string;
  name: string;
  area: string | null;
  quote: string;
  published: boolean;
  sortOrder: number;
};
const field = "rounded-xl border border-slate-200 p-3";
const imageTypes = "image/jpeg,image/png,image/webp";
const uploadErrors: Record<string, string> = {
  FILE_TOO_LARGE: "File too large",
  UNSUPPORTED_TYPE: "Only JPEG, PNG or WebP allowed",
};

export default function ContentManager() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [photo, setPhoto] = useState({
    src: "",
    alt: "",
    caption: "",
    sortOrder: "0",
    published: true,
  });
  const [testimonial, setTestimonial] = useState({
    name: "",
    area: "",
    quote: "",
    sortOrder: "0",
    published: true,
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    const response = await fetch("/api/admin/content");
    const data = await response.json();
    if (response.ok) {
      setPhotos(data.photos);
      setTestimonials(data.testimonials);
    } else setError(data.error ?? "Could not load content");
  }
  useEffect(() => {
    void load();
  }, []);
  async function add(
    e: FormEvent<HTMLFormElement>,
    type: "photo" | "testimonial",
  ) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    const element = e.currentTarget;
    const file = new FormData(element).get("file");
    let url = type === "photo" ? photo.src : undefined;
    setBusy(true);
    try {
      if (file instanceof File && file.name) {
        if (file.size > 5 * 1024 * 1024)
          return setError(uploadErrors.FILE_TOO_LARGE);
        if (!imageTypes.split(",").includes(file.type))
          return setError(uploadErrors.UNSUPPORTED_TYPE);
        const payload = new FormData();
        payload.append("file", file);
        const upload = await fetch("/api/admin/content/photos/upload", {
          method: "POST",
          body: payload,
        });
        if (upload.status === 413) return setError(uploadErrors.FILE_TOO_LARGE);
        const result = await upload.json();
        if (!upload.ok)
          return setError(
            uploadErrors[result.error] ?? "Upload failed, try again",
          );
        url = result.url;
      }
      if (type === "photo" && !url)
        return setError("Choose a photo or enter an image URL.");
      const form =
        type === "photo"
          ? { ...photo, src: url }
          : { ...testimonial, photoSrc: url };
      const body = { type, ...form, sortOrder: Number(form.sortOrder) };
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error ?? "Could not save content");
      element.reset();
      setMessage(type === "photo" ? "Photo saved." : "Testimonial saved.");
      if (type === "photo")
        setPhoto({
          src: "",
          alt: "",
          caption: "",
          sortOrder: "0",
          published: true,
        });
      else
        setTestimonial({
          name: "",
          area: "",
          quote: "",
          sortOrder: "0",
          published: true,
        });
      void load();
    } catch {
      setError("Upload failed, try again");
    } finally {
      setBusy(false);
    }
  }
  async function remove(type: "photo" | "testimonial", id: string) {
    const response = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, id }),
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Could not delete content");
      return;
    }
    void load();
  }
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="font-heading text-4xl font-semibold">Homepage content</h1>
      <p className="mt-2 text-secondary">
        Add approved photos and testimonials. Only published items appear on the
        public homepage.
      </p>
      {error && (
        <p className="mt-4 rounded-xl bg-red-50 p-3 text-red-700">{error}</p>
      )}
      {message && (
        <p className="mt-4 rounded-xl bg-green-50 p-3 text-green-700">
          {message}
        </p>
      )}
      {busy && (
        <p role="status">
          Uploading and saving content…{" "}
          <progress aria-label="Upload progress" />
        </p>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={(e) => void add(e, "photo")}
          className="rounded-2xl bg-card p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">Add project photo</h2>
          <div className="mt-4 grid gap-3">
            <label>
              Choose a project photo
              <input
                type="file"
                name="file"
                accept={imageTypes}
                className={`${field} block w-full`}
              />
            </label>
            <input
              type="url"
              aria-label="External image URL"
              placeholder="External image URL (optional)"
              className={field}
              value={photo.src}
              onChange={(e) => setPhoto({ ...photo, src: e.target.value })}
            />
            <input
              required
              placeholder="Alt text"
              className={field}
              value={photo.alt}
              onChange={(e) => setPhoto({ ...photo, alt: e.target.value })}
            />
            <input
              placeholder="Caption (optional)"
              className={field}
              value={photo.caption}
              onChange={(e) => setPhoto({ ...photo, caption: e.target.value })}
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={photo.published}
                onChange={(e) =>
                  setPhoto({ ...photo, published: e.target.checked })
                }
              />{" "}
              Publish now
            </label>
            <button
              disabled={busy}
              className="rounded-xl bg-accent p-3 font-semibold text-white"
            >
              Save photo
            </button>
          </div>
        </form>
        <form
          onSubmit={(e) => void add(e, "testimonial")}
          className="rounded-2xl bg-card p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">Add testimonial</h2>
          <div className="mt-4 grid gap-3">
            <label>
              Customer photo (optional)
              <input
                type="file"
                name="file"
                accept={imageTypes}
                className={`${field} block w-full`}
              />
            </label>
            <input
              required
              placeholder="Customer name"
              className={field}
              value={testimonial.name}
              onChange={(e) =>
                setTestimonial({ ...testimonial, name: e.target.value })
              }
            />
            <input
              placeholder="Area (optional)"
              className={field}
              value={testimonial.area}
              onChange={(e) =>
                setTestimonial({ ...testimonial, area: e.target.value })
              }
            />
            <textarea
              required
              minLength={10}
              placeholder="Approved customer quote"
              className={field}
              rows={4}
              value={testimonial.quote}
              onChange={(e) =>
                setTestimonial({ ...testimonial, quote: e.target.value })
              }
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={testimonial.published}
                onChange={(e) =>
                  setTestimonial({
                    ...testimonial,
                    published: e.target.checked,
                  })
                }
              />{" "}
              Publish now
            </label>
            <button
              disabled={busy}
              className="rounded-xl bg-accent p-3 font-semibold text-white"
            >
              Save testimonial
            </button>
          </div>
        </form>
      </div>
      <section className="mt-8 rounded-2xl bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Published and draft photos</h2>
        <div className="mt-4 grid gap-3">
          {photos.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 border-t py-3"
            >
              <div>
                <p className="font-semibold">{item.alt}</p>
                <p className="truncate text-sm text-secondary">{item.src}</p>
                <p className="text-xs">
                  {item.published ? "Published" : "Draft"}
                </p>
              </div>
              <button
                onClick={() => void remove("photo", item.id)}
                className="text-sm text-red-600"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-6 rounded-2xl bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">
          Published and draft testimonials
        </h2>
        <div className="mt-4 grid gap-3">
          {testimonials.map((item) => (
            <div key={item.id} className="border-t py-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">
                    {item.name}
                    {item.area ? ` · ${item.area}` : ""}
                  </p>
                  <p className="mt-1 text-secondary">“{item.quote}”</p>
                  <p className="text-xs">
                    {item.published ? "Published" : "Draft"}
                  </p>
                </div>
                <button
                  onClick={() => void remove("testimonial", item.id)}
                  className="text-sm text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
