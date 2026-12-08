"use client";

import { Analytics } from "@vercel/analytics/next";

/** Count page views without sending URL query parameters or fragments. */
export function PortfolioAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        url.search = "";
        url.hash = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
