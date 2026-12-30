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

      <div className="scene-stage" ref={stageRef}>
        <div className="scene-ring ring-one" />
        <div className="scene-ring ring-two" />
        <div className="clay-orb" />

        <div className="scene-float">
          <div className="photo-card photo-back">
            <div className="photo-back-art" />
          </div>

          <div className="photo-card photo-main">
            <svg className="photo-art" viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="rx-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8FD4FF" />
                  <stop offset="0.4" stopColor="#B9C8FF" />
                  <stop offset="0.68" stopColor="#E3CFFF" />
                  <stop offset="0.86" stopColor="#FFD9E6" />
                  <stop offset="1" stopColor="#FFE9D2" />
                </linearGradient>
                <linearGradient id="rx-sun" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FFFBE0" />
                  <stop offset="1" stopColor="#FFC46B" />
                </linearGradient>
                <linearGradient id="rx-mtn-far" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#C9BCFF" />
                  <stop offset="1" stopColor="#9C8CF0" />
                </linearGradient>
                <linearGradient id="rx-mtn-mid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8FA8FF" />
                  <stop offset="1" stopColor="#5B7CFA" />
                </linearGradient>
                <linearGradient id="rx-mtn-near" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#5F7BE8" />
                  <stop offset="1" stopColor="#3B55C4" />
                </linearGradient>
                <linearGradient id="rx-aurora" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8DECDD" stopOpacity="0" />
                  <stop offset="0.35" stopColor="#5AD7F5" stopOpacity="0.85" />
                  <stop offset="0.65" stopColor="#8D7CF6" stopOpacity="0.7" />
                  <stop offset="1" stopColor="#FFA8C8" stopOpacity="0" />
                </linearGradient>
              </defs>

              <rect width="300" height="380" fill="url(#rx-sky)" />

              <g fill="#ffffff">
                <circle cx="36" cy="40" r="2.4" opacity="0.85" />
                <circle cx="74" cy="70" r="1.6" opacity="0.6" />
                <circle cx="112" cy="30" r="2" opacity="0.7" />
                <circle cx="250" cy="50" r="2.4" opacity="0.8" />
                <circle cx="276" cy="26" r="1.6" opacity="0.6" />
                <circle cx="64" cy="104" r="1.4" opacity="0.55" />
                <circle cx="24" cy="146" r="1.6" opacity="0.5" />
              </g>

              <g fill="#ffffff" opacity="0.82">
                <ellipse cx="66" cy="118" rx="30" ry="10" />
                <ellipse cx="88" cy="112" rx="20" ry="9" />
                <ellipse cx="252" cy="122" rx="26" ry="8" />
                <ellipse cx="236" cy="118" rx="16" ry="7" />
                <ellipse cx="150" cy="84" rx="20" ry="6" opacity="0.55" />
              </g>

              <path
                d="M-10 128 C 50 72, 118 84, 168 118 C 214 150, 252 130, 312 96"
                fill="none"
                stroke="url(#rx-aurora)"
                strokeWidth="22"
                strokeLinecap="round"
                opacity="0.55"
              />
              <path
                d="M-10 148 C 64 98, 130 116, 190 144 C 232 164, 268 152, 314 124"
                fill="none"
                stroke="url(#rx-aurora)"
                strokeWidth="11"
                strokeLinecap="round"
                opacity="0.5"
              />

              <circle cx="208" cy="158" r="48" fill="#FFE28A" opacity="0.28" />
              <circle cx="208" cy="158" r="31" fill="url(#rx-sun)" />

              <path d="M0 256 L58 192 L112 244 L156 204 L224 268 L300 212 L300 380 L0 380 Z" fill="url(#rx-mtn-far)" opacity="0.9" />
              <path d="M0 296 L46 248 L96 286 L148 238 L214 300 L264 260 L300 290 L300 380 L0 380 Z" fill="url(#rx-mtn-mid)" />
              <path d="M0 338 L54 296 L108 332 L166 290 L226 338 L272 310 L300 330 L300 380 L0 380 Z" fill="url(#rx-mtn-near)" />

              <path d="M144 290 L166 290 L192 380 L118 380 Z" fill="#FFE9D2" opacity="0.3" />
              <path d="M0 358 C 60 344, 110 362, 170 356 C 230 350, 262 340, 300 350 L300 380 L0 380 Z" fill="#334FB8" opacity="0.9" />
            </svg>
            <div className="photo-shine" />
            <div className="photo-caption">
              <span className="caption-dot" />
              <span>aurora-day.webp</span>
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
