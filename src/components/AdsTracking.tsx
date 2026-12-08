"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { initMetaPixel, metaPixelId, trackEvent } from "@/lib/tracking/meta";
import {
  googleTagId,
  initGoogleTag,
  trackGtagEvent,
} from "@/lib/tracking/google";
import { captureUtm } from "@/lib/tracking/utm";

export function AdsTracking() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (pathname === "/") captureUtm(window.location.search);
    initMetaPixel();
    initGoogleTag();
    trackEvent("PageView");
    trackGtagEvent("page_view", {
      page_location: window.location.origin + pathname,
    });
  }, [pathname]);

  return (
    <>
      {metaPixelId && (
        <Script
          src="https://connect.facebook.net/en_US/fbevents.js"
          strategy="afterInteractive"
        />
      )}
      {googleTagId && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleTagId)}`}
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
