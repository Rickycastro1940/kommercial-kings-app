import { useEffect, useRef, useState } from "react";

const path = "/media/spotlight";

export function Spotlight({ onWatch }: { onWatch: () => void }) {
  const preview = useRef<HTMLVideoElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [paused, setPaused] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const video = preview.current;
    if (!video || open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const adjust = () => {
      if (reduce.matches || document.hidden) video.pause();
      else if (!video.dataset.stopped && visible) video.play().catch(() => {});
    };
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.35;
      if (visible) adjust();
      else video.pause();
    }, { threshold: 0.35 });
    observer.observe(video);
    reduce.addEventListener("change", adjust);
    document.addEventListener("visibilitychange", adjust);
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", adjust);
      document.removeEventListener("visibilitychange", adjust);
    };
  }, [open]);

  function watch() {
    preview.current?.pause();
    onWatch();
    const video = player.current!;
    const vertical = window.matchMedia("(max-width: 640px) and (orientation: portrait)").matches;
    video.src = path + (vertical ? "/spotlight-9x16.mp4" : "/spotlight-16x9.mp4");
    dialog.current?.showModal();
    setOpen(true);
    video.play().catch(() => {});
  }

  return (
    <div className="spotlight">
      <button className="spotlight-play" type="button" onClick={watch} aria-haspopup="dialog">
        <video ref={preview} loop muted playsInline preload="none" aria-hidden="true"
          poster={path + "/poster.jpg"} src={path + "/preview.mp4"}
          onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
        <span><i aria-hidden="true" />Watch our commercial <small>0:30</small></span>
      </button>
      <button className="spotlight-toggle" type="button" aria-label={paused ? "Play silent preview" : "Pause silent preview"}
        onClick={() => {
          const v = preview.current!;
          if (v.paused) {
            delete v.dataset.stopped;
            v.play().catch(() => {});
          } else {
            v.dataset.stopped = "yes";
            v.pause();
          }
        }}>{paused ? "▶" : "Ⅱ"}</button>
      <dialog ref={dialog} className="spotlight-dialog" aria-label="Your Brand Deserves the Spotlight" data-lenis-prevent=""
        onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}
        onClose={() => {
          const video = player.current!;
          video.pause();
          video.removeAttribute("src");
          video.load();
          setOpen(false);
        }}>
        <div>
          <div className="spotlight-bar">
            <a href="https://youtu.be/1V6UHd7R2Hc" target="_blank" rel="noreferrer">Watch on YouTube ↗</a>
            <button type="button" onClick={() => dialog.current?.close()}>Close ×</button>
          </div>
          <video ref={player} controls playsInline preload="none" aria-label="Your Brand Deserves the Spotlight">
            <track kind="captions" src={path + "/english.vtt"} srcLang="en" label="English" />
          </video>
        </div>
      </dialog>
    </div>
  );
}
