import { ReactLenis } from "lenis/react";
import { EditorialSite } from "./src/web/EditorialSite";

const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarsePointer = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export default function App() {
  if (reduceMotion || coarsePointer) {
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
