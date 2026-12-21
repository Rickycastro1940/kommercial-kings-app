import { useEffect, useRef, useState } from "react";

const HOST_VIDEO = "/media/booth-host.mp4";
const HOST_POSTER = "/media/booth-host.jpg";

export function LiveHost() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { threshold: 0.45 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);

  const book = () => {
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !sound;
    video.muted = !next;
    if (next && video.paused) video.play().catch(() => undefined);
    setSound(next);
  };

  return (
    <div className="avatar-layout">
      <div className="stage is-reel">
        <video
          ref={videoRef}
          src={HOST_VIDEO}
          poster={HOST_POSTER}
          width={1080}
          height={1920}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Kommercial Kings host in the recording booth"
        />
        <button className="btn btn-solid stage-sound" type="button" onClick={toggleSound}>
          {sound ? "Sound off" : "Sound on"}
        </button>
      </div>
      <div className="panel">
        <p className="kicker"><span>On air</span> Miami booth</p>
        <p className="stage-line">Make a scene.</p>
        <p className="help">
          The host is already in the booth. Sound stays off until you turn it on — then you get the read, the mic, and the board behind him.
        </p>
        <div className="hero-actions">
          <button className="btn btn-solid" type="button" onClick={book}>Book the booth</button>
          <button className="btn btn-ghost" type="button" onClick={toggleSound}>
            {sound ? "Mute" : "Play with sound"}
          </button>
        </div>
      </div>
    </div>
  );
}
