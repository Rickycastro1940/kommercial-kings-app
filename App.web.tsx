import { ReactLenis } from "lenis/react";
import { EditorialSite } from "./src/web/EditorialSite";

const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: reduceMotion ? 1 : 0.085,
        smoothWheel: !reduceMotion
      }}
    >
      <EditorialSite />
    </ReactLenis>
  );
}
