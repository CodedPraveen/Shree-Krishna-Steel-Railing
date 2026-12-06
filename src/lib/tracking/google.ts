type TagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};
export const googleTagId = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID;

export function initGoogleTag() {
  if (!googleTagId) return;
  const browser = window as TagWindow;
  if (browser.gtag) return;
  const layer = (browser.dataLayer ??= []);
  browser.gtag = function () {
    // Google tag's bootstrap queues the arguments object as a command.
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  browser.gtag("js", new Date());
  browser.gtag("config", googleTagId, { send_page_view: false });
}

export function trackGtagEvent(
  event: string,
  params?: Record<string, unknown>,
) {
  if (!googleTagId || typeof window === "undefined") return;
  (window as TagWindow).gtag?.("event", event, ...(params ? [params] : []));
}
