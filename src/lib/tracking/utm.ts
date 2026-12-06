import { z } from "zod";

const value = z.string().trim().min(1).max(200).optional();
export const utmSchema = z.object({
  utm_source: value,
  utm_medium: value,
  utm_campaign: value,
});

export function captureUtm(search: string) {
  const params = new URLSearchParams(search);
  const utm = Object.fromEntries(
    Object.keys(utmSchema.shape).flatMap((key) => {
      const field = params.get(key)?.trim().slice(0, 200);
      return field ? [[key, field]] : [];
    }),
  );
  if (!Object.keys(utm).length) return;
  try {
    sessionStorage.setItem("utm", JSON.stringify(utm));
  } catch {
    // Storage may be disabled in the browser.
  }
}

export function siteAttribution() {
  try {
    const result = utmSchema.safeParse(
      JSON.parse(sessionStorage.getItem("utm") ?? "null"),
    );
    if (result.success && Object.keys(result.data).length)
      return { source_utm: result.data };
  } catch {
    // Attribution is optional even if storage is unavailable or invalid.
  }
  return {};
}
