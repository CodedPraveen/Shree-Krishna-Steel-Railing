type Pixel = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: Pixel;
  loaded?: boolean;
  version?: string;
};
type PixelWindow = Window & { fbq?: Pixel; _fbq?: Pixel };
export const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export function initMetaPixel() {
  if (!metaPixelId) return;
  const browser = window as PixelWindow;
  if (browser.fbq) return;
  const pixel: Pixel = (...args) => {
    if (pixel.callMethod) pixel.callMethod(...args);
    else pixel.queue?.push(args);
  };
  pixel.queue = [];
  pixel.push = pixel;
  pixel.loaded = true;
  pixel.version = "2.0";
  browser.fbq = browser._fbq = pixel;
  pixel("init", metaPixelId);
}

export function trackEvent(event: string, data?: Record<string, unknown>) {
  if (!metaPixelId || typeof window === "undefined") return;
  (window as PixelWindow).fbq?.("track", event, ...(data ? [data] : []));
}
