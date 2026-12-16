import React, { useEffect, useRef, useState } from "react";

interface AmbientVideoProps {
  src: string;
  poster: string;
  alt: string;
  className?: string;
  onEnded?: () => void;
  onError?: () => void;
}

/**
 * Safari-safe autoplaying background/showcase video.
 * - Sets muted, defaultMuted, and playsInline DOM attributes BEFORE assigning src/load()
 *   to avoid React's muted hydration bug in macOS/iOS Safari.
 * - Keeps the video visually hidden until actual playback ("playing" event) begins,
 *   and unmounts cleanly if the browser strictly forbids autoplay (e.g., Low Power Mode),
 *   ensuring native Safari center play/pause buttons can NEVER appear.
 */
export const AmbientVideo: React.FC<AmbientVideoProps> = ({
  src,
  poster,
  alt,
  className = "",
  onEnded,
  onError,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setAutoplayBlocked(false);

    const el = videoRef.current;
    if (!el) return;

    let cancelled = false;

    // Enforce muted & inline attributes synchronously BEFORE loading source for Safari
    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;
    el.autoplay = true;
    el.controls = false;
    el.disablePictureInPicture = true;
    el.disableRemotePlayback = true;
    el.setAttribute("muted", "");
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");
    el.setAttribute("autoplay", "");
    el.removeAttribute("controls");

    el.src = src;
    el.load();

    const tryPlay = () => {
      if (cancelled || !videoRef.current) return;
      const target = videoRef.current;
      target.muted = true;
      target.defaultMuted = true;
      const p = target.play();
      if (p && typeof p.then === "function") {
        p.catch((err: unknown) => {
          if (cancelled) return;
          const name = err instanceof DOMException ? err.name : "";
          if (name === "NotAllowedError") {
            setAutoplayBlocked(true);
          }
        });
      }
    };

    tryPlay();

    const handleCanPlay = () => {
      if (videoRef.current && videoRef.current.paused) {
        tryPlay();
      }
    };

    const handlePlaying = () => {
      if (!cancelled) {
        setIsPlaying(true);
        setAutoplayBlocked(false);
      }
    };

    el.addEventListener("canplay", handleCanPlay);
    el.addEventListener("loadeddata", handleCanPlay);
    el.addEventListener("playing", handlePlaying);

    // If after 1.8s the browser still kept the video paused (strict energy-saver),
    // retire the paused <video> node so no native playback circle is ever painted.
    const guardTimer = window.setTimeout(() => {
      if (!cancelled && videoRef.current && videoRef.current.paused) {
        tryPlay();
        window.setTimeout(() => {
          if (!cancelled && videoRef.current && videoRef.current.paused) {
            setAutoplayBlocked(true);
          }
        }, 450);
      }
    }, 1500);

    return () => {
      cancelled = true;
      window.clearTimeout(guardTimer);
      el.removeEventListener("canplay", handleCanPlay);
      el.removeEventListener("loadeddata", handleCanPlay);
      el.removeEventListener("playing", handlePlaying);
      el.pause();
      el.removeAttribute("src");
      el.load();
    };
  }, [src]);

  // Retry autoplay on first scroll/pointer interaction if initially held
  useEffect(() => {
    if (!autoplayBlocked) return;
    const retry = () => {
      setAutoplayBlocked(false);
    };
    window.addEventListener("pointerdown", retry, { once: true, passive: true });
    return () => window.removeEventListener("pointerdown", retry);
  }, [autoplayBlocked]);

  return (
    <div
      className={`overflow-hidden bg-[#191817] select-none ${
        className ? className : "relative w-full h-full"
      }`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Crisp EV station visual underneath — animates gently if video is warming up or blocked */}
      <img
        src={poster}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-opacity duration-500 ${
          isPlaying && !autoplayBlocked ? "opacity-0" : "opacity-100 animate-ken-burns"
        }`}
      />

      {!autoplayBlocked && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="auto"
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          aria-hidden="true"
          onEnded={onEnded}
          onPause={(e) => {
            if (!e.currentTarget.ended) {
              void e.currentTarget.play().catch(() => setAutoplayBlocked(true));
            }
          }}
          onError={() => {
            setAutoplayBlocked(true);
            onError?.();
          }}
          onContextMenu={(e) => e.preventDefault()}
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-opacity duration-300 ${
            isPlaying ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
};
