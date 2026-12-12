import { inject, pageview } from "@vercel/analytics";

// In-page nav targets on the marketing site. These are not real routes;
// reporting them as paths lets the Vercel dashboard show which sections people open.
const SECTION_PAGES = new Set([
  "package",
  "affiliates",
  "outdoor",
  "services",
  "demos",
  "promos",
  "host",
  "book"
]);

export function enableWebAnalytics(): void {
  if (typeof window === "undefined") return;
  // Production exports must request Vercel's same-origin script. Development
  // stays on the debug script, which logs locally and does not send data.
  inject(__DEV__ ? { mode: "development" } : { mode: "production" });
}

export function trackSectionView(id: string): void {
  if (typeof window === "undefined" || !SECTION_PAGES.has(id)) return;
  pageview({ path: `/${id}`, route: `/${id}` });
}
