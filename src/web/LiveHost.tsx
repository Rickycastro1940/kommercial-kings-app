import { LiveAvatarSession, SessionEvent } from "@heygen/liveavatar-web-sdk";
import { useEffect, useRef, useState } from "react";

const DEFAULT_LINE = "Kommercial Kings has been making commercials people remember since 1996. From the voice to the visual, we make a scene — and we make it matter.";
const SESSION_TOKEN = process.env.EXPO_PUBLIC_HEYGEN_TOKEN ?? "";

export function LiveHost() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionRef = useRef<LiveAvatarSession | null>(null);
  const [line, setLine] = useState(DEFAULT_LINE);
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "error">("idle");
  const [error, setError] = useState("");
  const canGoLive = SESSION_TOKEN.trim().length > 0;

  useEffect(() => {
    return () => {
      sessionRef.current?.stop().catch(() => undefined);
    };
  }, []);

  const start = async () => {
    if (!canGoLive) return;

    setStatus("connecting");
    setError("");
    await sessionRef.current?.stop().catch(() => undefined);

    const session = new LiveAvatarSession(SESSION_TOKEN.trim(), {
      voiceChat: { defaultMuted: true }
    });
    sessionRef.current = session;
    session.on(SessionEvent.SESSION_STREAM_READY, () => {
      if (videoRef.current) session.attach(videoRef.current);
      setStatus("live");
    });
    session.on(SessionEvent.SESSION_DISCONNECTED, () => {
      setStatus("idle");
    });

    try {
      await session.start();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "The host could not come on air.");
    }
  };

  const stop = async () => {
    await sessionRef.current?.stop().catch(() => undefined);
    sessionRef.current = null;
    setStatus("idle");
  };

  const speak = () => {
    if (!line.trim() || status !== "live") return;
    sessionRef.current?.repeat(line.trim());
  };

  const book = () => {
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="avatar-layout">
      <div className={status === "live" ? "stage is-live" : "stage"}>
        <video ref={videoRef} autoPlay playsInline muted />
        {status !== "live" && (
          <div className="stage-idle">
            <p className="kicker"><span>{status === "connecting" ? "Stand by" : "On air"}</span> Miami booth</p>
            <p className="stage-line">Make a scene.</p>
            <p className="stage-note">
              {status === "connecting" ? "The host is coming up." : line}
            </p>
          </div>
        )}
      </div>
      <div className="panel">
        <p className="help">
          The radio read already has a voice. This is the host who can say that same line to camera — for the promo, the board, and the post.
        </p>
        {canGoLive && (
          <label>
            Line to speak
            <textarea value={line} onChange={(event) => setLine(event.target.value)} />
          </label>
        )}
        {error ? <p className="error">{error}</p> : null}
        <div className="hero-actions">
          {canGoLive ? (
            status === "live" ? (
              <button className="btn btn-ghost" type="button" onClick={stop}>End session</button>
            ) : (
              <button className="btn btn-solid" type="button" onClick={start} disabled={status === "connecting"}>
                {status === "connecting" ? "Starting…" : "Start host"}
              </button>
            )
          ) : (
            <button className="btn btn-solid" type="button" onClick={book}>Book the booth</button>
          )}
          {status === "live" && (
            <button className="btn btn-ghost" type="button" onClick={speak}>Speak line</button>
          )}
        </div>
      </div>
    </div>
  );
}
