import { Asset } from "expo-asset";
import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import type { AudioDemoItem } from "../data";

function formatSeconds(sec: number): string {
  const total = Math.max(0, Math.floor(sec || 0));
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export function WaveDemo({
  demo,
  active,
  onActivate,
  onDeactivate
}: {
  demo: AudioDemoItem;
  active: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<WaveSurfer | null>(null);
  const onActivateRef = useRef(onActivate);
  const onDeactivateRef = useRef(onDeactivate);
  const [time, setTime] = useState("0:00");
  const [ready, setReady] = useState(false);
  onActivateRef.current = onActivate;
  onDeactivateRef.current = onDeactivate;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let wave: WaveSurfer | null = null;

    const asset = Asset.fromModule(demo.source);
    asset.downloadAsync().then(() => {
      if (cancelled || !asset.uri) return;
      wave = WaveSurfer.create({
        container: host,
        url: asset.uri,
        height: 72,
        barWidth: 2,
        barGap: 2,
        barRadius: 2,
        cursorWidth: 2,
        waveColor: "rgba(244, 244, 242, 0.35)",
        progressColor: "#ffe14a",
        cursorColor: "#ffe14a",
        normalize: true,
        dragToSeek: true
      });
      waveRef.current = wave;
      wave.on("ready", () => setReady(true));
      wave.on("timeupdate", (current: number) => setTime(formatSeconds(current)));
      wave.on("play", () => onActivateRef.current());
      wave.on("finish", () => onDeactivateRef.current());
    });

    return () => {
      cancelled = true;
      wave?.destroy();
      waveRef.current = null;
    };
  }, [demo.source]);

  useEffect(() => {
    const wave = waveRef.current;
    if (!wave || !ready) return;
    if (active && !wave.isPlaying()) wave.play();
    if (!active && wave.isPlaying()) wave.pause();
  }, [active, ready]);

  return (
    <article className="demo">
      <div>
        <div className="tag">{demo.badge}</div>
        <h3>{demo.title}</h3>
        <p>{demo.description}</p>
      </div>
      <div className="wave-wrap">
        <div className="wave" ref={hostRef} />
        <div className="wave-meta">
          <span>{time} / {demo.duration}</span>
          <button
            className="btn btn-solid"
            type="button"
            onClick={() => {
              const wave = waveRef.current;
              if (!wave) return;
              if (wave.isPlaying()) {
                wave.pause();
                onDeactivate();
              } else {
                void wave.play();
                onActivate();
              }
            }}
          >
            {active ? "Pause" : "Play"}
          </button>
        </div>
      </div>
    </article>
  );
}
