import { LiveAvatarSession, SessionEvent } from "@heygen/liveavatar-web-sdk";
import { useEffect, useRef, useState } from "react";

const DEFAULT_LINE = "Kommercial Kings has been making commercials people remember since 1996. From the voice to the visual, we make a scene — and we make it matter.";

export function LiveHost() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionRef = useRef<LiveAvatarSession | null>(null);
  const [token, setToken] = useState(process.env.EXPO_PUBLIC_HEYGEN_TOKEN ?? "");
  const [line, setLine] = useState(DEFAULT_LINE);
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      sessionRef.current?.stop().catch(() => undefined);
    };
  }, []);

  const start = async () => {
    if (!token.trim()) {
      setStatus("error");
      setError("Paste a LiveAvatar session token. Create one on your server, then set EXPO_PUBLIC_HEYGEN_TOKEN or paste it here.");
      return;
    }

    setStatus("connecting");
    setError("");
    await sessionRef.current?.stop().catch(() => undefined);

    const session = new LiveAvatarSession(token.trim(), {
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
      setError(err instanceof Error ? err.message : "The avatar session could not start.");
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

  return (
    <div className="avatar-layout">
      <div className="stage">
        <video ref={videoRef} autoPlay playsInline />
        {status !== "live" && (
          <p className="stage-note">
            {status === "connecting" ? "Connecting to the studio host…" : "The host appears here once a session token is live."}
          </p>
        )}
      </div>
      <div className="panel">
        <p className="help">
          This uses HeyGen LiveAvatar. Session tokens are short-lived and must be created on a server. The installed <code>@heygen/streaming-avatar</code> package publishes no runtime code, so this screen talks to <code>@heygen/liveavatar-web-sdk</code>.
        </p>
        <label>
          Session token
          <input
            type="password"
            value={token}
            autoComplete="off"
            placeholder="LiveAvatar session token"
            onChange={(event) => setToken(event.target.value)}
          />
        </label>
        <label>
          Line to speak
          <textarea value={line} onChange={(event) => setLine(event.target.value)} />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <div className="hero-actions">
          {status === "live" ? (
            <button className="btn btn-ghost" type="button" onClick={stop}>End session</button>
          ) : (
            <button className="btn btn-solid" type="button" onClick={start} disabled={status === "connecting"}>
              {status === "connecting" ? "Starting…" : "Start host"}
            </button>
          )}
          <button className="btn btn-ghost" type="button" onClick={speak} disabled={status !== "live"}>
            Speak line
          </button>
        </div>
      </div>
    </div>
  );
}
