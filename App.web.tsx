import { ReactLenis } from "lenis/react";
import { enableWebAnalytics } from "./src/web/analytics";
import { EditorialSite } from "./src/web/EditorialSite";

enableWebAnalytics();

const hasWindow = typeof window !== "undefined";

if (hasWindow && !document.getElementById("document-scroll")) {
  const style = document.createElement("style");
  style.id = "document-scroll";
  style.textContent = `
    html, body, #root {
      height: auto !important;
      min-height: 100% !important;
      max-height: none !important;
      overflow: visible !important;
      position: static !important;
    }
  `;
  document.head.appendChild(style);
}

const reduceMotion = hasWindow && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const touchScroll =
  hasWindow &&
  (navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(hover: none)").matches);

export default function App() {
  if (reduceMotion || touchScroll) {
    return <EditorialSite />;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false
      }}
    >
      <EditorialSite />
    </ReactLenis>
  );
}
