import type { HomeContent } from "./home";
type BuildEnvironment = { NODE_ENV?: string; VERCEL_ENV?: string };
export function shouldEnforceLaunchGuard(
  environment: BuildEnvironment = process.env,
) {
  return (
    environment.NODE_ENV === "production" &&
    (!environment.VERCEL_ENV || environment.VERCEL_ENV === "production")
  );
}
function isPlaceholder(value: string | null) {
  if (!value?.trim()) return true;
  return /TODO|owner to (add|confirm)|replace|coming soon/i.test(value);
}
export function assertProductionContentReady(content: HomeContent) {
  const missing = [
    ["phone", content.contact.phone],
    ["WhatsApp number", content.contact.whatsapp],
    ["address", content.contact.address],
    ["working hours", content.contact.hours],
  ].filter(([, value]) => isPlaceholder(value));
  if (missing.length > 0)
    throw new Error(
      `Production launch blocked: replace homepage placeholders for ${missing.map(([name]) => name).join(", ")} in src/content/home.ts before deploying to Vercel production.`,
    );
}
