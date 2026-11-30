"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const trackedPaths = new Set([
  "/",
  "/welcome-brazil",
  "/fortune-wheel",
  "/fortune-wheel-brazil",
  "/halloween-canada",
]);

export function VisitTracker() {
  const pathname = usePathname();
  const sentKey = useRef<string | null>(null);

  useEffect(() => {
    const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_URL;
    if (!endpoint || !trackedPaths.has(pathname)) return;

    const pageVariant = getPageVariant(pathname, new URLSearchParams(window.location.search));
    const key = `${pathname}:${pageVariant ?? ""}`;
    if (sentKey.current === key) return;
    sentKey.current = key;

    const embedded = window.self !== window.top;
    const sourceDomain = embedded ? referrerHostname(document.referrer) : null;
    void fetch(endpoint, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pagePath: pathname,
        pageVariant,
        sourceType: embedded ? "IFRAME" : "DIRECT",
        sourceDomain,
      }),
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}

function getPageVariant(pathname: string, search: URLSearchParams): string | null {
  const welcome = search.get("welcome");
  if (pathname === "/") return welcome === "vip" ? "vip" : "standard";
  if (pathname === "/welcome-brazil") {
    return welcome === "vip" || welcome === "instant" || welcome === "sport" ? welcome : "standard";
  }
  return null;
}

function referrerHostname(referrer: string): string | null {
  if (!referrer) return null;
  try {
    return new URL(referrer).hostname.toLowerCase() || null;
  } catch {
    return null;
  }
}
