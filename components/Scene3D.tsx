"use client";

import { useEffect, useRef } from "react";

export default function Scene3D() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = stageRef.current;
        if (!el) return;
        el.style.setProperty("--ry", `${(x * 20).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-y * 13).toFixed(2)}deg`);
        el.style.setProperty("--px", `${(x * 16).toFixed(1)}px`);
        el.style.setProperty("--py", `${(y * 10).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-glow" />
      <div className="scene-ring ring-one" />
      <div className="scene-ring ring-two" />

      <div className="scene-stage" ref={stageRef}>
        <div className="scene-float">
          <div className="photo-card photo-back">
            <div className="photo-back-art" />
          </div>

          <div className="photo-card photo-main">
            <svg className="photo-art" viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="rx-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#140b3d" />
                  <stop offset="0.42" stopColor="#4b2186" />
                  <stop offset="0.7" stopColor="#c23d8f" />
                  <stop offset="0.88" stopColor="#ff8a5c" />
                  <stop offset="1" stopColor="#ffc76b" />
                </linearGradient>
                <linearGradient id="rx-sun" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff3c4" />
                  <stop offset="1" stopColor="#ff9d6b" />
                </linearGradient>
                <linearGradient id="rx-mtn-far" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#5b3aa6" />
                  <stop offset="1" stopColor="#2b1a5e" />
                </linearGradient>
                <linearGradient id="rx-mtn-mid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3a2280" />
                  <stop offset="1" stopColor="#160f3b" />
                </linearGradient>
                <linearGradient id="rx-mtn-near" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1b1152" />
                  <stop offset="1" stopColor="#080619" />
                </linearGradient>
                <linearGradient id="rx-aurora" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#34d399" stopOpacity="0" />
                  <stop offset="0.35" stopColor="#5eead4" stopOpacity="0.75" />
                  <stop offset="0.65" stopColor="#22d3ee" stopOpacity="0.65" />
                  <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
                </linearGradient>
              </defs>

              <rect width="300" height="380" fill="url(#rx-sky)" />

              <g fill="#ffffff">
                <circle cx="34" cy="38" r="1.4" opacity="0.9" />
                <circle cx="72" cy="66" r="1" opacity="0.7" />
                <circle cx="112" cy="30" r="1.3" opacity="0.85" />
                <circle cx="150" cy="58" r="0.9" opacity="0.6" />
                <circle cx="196" cy="34" r="1.2" opacity="0.8" />
                <circle cx="250" cy="52" r="1.5" opacity="0.9" />
                <circle cx="276" cy="26" r="1" opacity="0.7" />
                <circle cx="60" cy="104" r="0.9" opacity="0.55" />
                <circle cx="270" cy="96" r="1.1" opacity="0.65" />
                <circle cx="24" cy="150" r="1" opacity="0.5" />
              </g>

              <path
                d="M-10 118 C 50 62, 118 74, 168 108 C 214 140, 252 120, 312 86"
                fill="none"
                stroke="url(#rx-aurora)"
                strokeWidth="24"
                strokeLinecap="round"
                opacity="0.6"
              />
              <path
                d="M-10 142 C 64 92, 130 110, 190 138 C 232 158, 268 146, 314 118"
                fill="none"
                stroke="url(#rx-aurora)"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.55"
              />

              <circle cx="206" cy="164" r="46" fill="#ffb26b" opacity="0.25" />
              <circle cx="206" cy="164" r="32" fill="url(#rx-sun)" />

              <path d="M0 250 L58 186 L112 238 L156 198 L224 262 L300 206 L300 380 L0 380 Z" fill="url(#rx-mtn-far)" opacity="0.85" />
              <path d="M0 292 L46 244 L96 282 L148 234 L214 296 L264 256 L300 286 L300 380 L0 380 Z" fill="url(#rx-mtn-mid)" />
              <path d="M0 334 L54 292 L108 328 L166 286 L226 334 L272 306 L300 326 L300 380 L0 380 Z" fill="url(#rx-mtn-near)" />

              <path d="M144 286 L166 286 L190 380 L120 380 Z" fill="#ffb26b" opacity="0.18" />
              <path d="M0 356 C 60 342, 110 360, 170 354 C 230 348, 262 338, 300 348 L300 380 L0 380 Z" fill="#070514" opacity="0.85" />
            </svg>
            <div className="photo-shine" />
            <div className="photo-caption">
              <span className="caption-dot" />
              <span>aurora-night.webp</span>
            </div>
          </div>

          <div className="float-chip chip-url">
            <span className="chip-url-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
                <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
              </svg>
            </span>
            <span className="chip-url-text">/i/8Kx2mQ.png</span>
            <span className="chip-url-copy">Copied</span>
          </div>

          <div className="float-chip chip-status">
            <span className="status-check">✓</span>
            Uploaded in 0.8s
          </div>

          <div className="float-chip chip-format">PNG · 1.2 MB</div>

          <span className="sparkle sp-1">✦</span>
          <span className="sparkle sp-2">✦</span>
          <span className="sparkle sp-3">✦</span>
          <span className="sparkle sp-4">✦</span>
        </div>

        <div className="scene-platform" />
      </div>
    </div>
  );
}
