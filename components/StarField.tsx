"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  z: number;
  r: number;
  tw: number;
  color: string;
};

const COLORS = ["#5B7CFA", "#5AD7F5", "#8D7CF6", "#F58FB4", "#F2B84B", "#6C8CFF", "#ffffff"];

export default function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let raf = 0;
    let last = performance.now();
    let targetX = 0;
    let targetY = 0;
    let cursorX = 0;
    let cursorY = 0;

    const buildStars = () => {
      const count = Math.min(170, Math.max(60, Math.floor((width * height) / 13000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random(),
        r: 0.4 + Math.random() * 1.5,
        tw: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      cursorX += (targetX - cursorX) * 0.045;
      cursorY += (targetY - cursorY) * 0.045;

      for (const star of stars) {
        if (!reduceMotion) {
          star.tw += dt * (0.5 + star.z * 1.7);
          star.y += dt * (1.5 + star.z * 7.5);
          if (star.y > height + 4) {
            star.y = -4;
            star.x = Math.random() * width;
          }
        }
        const alpha = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(star.tw));
        const px = star.x + cursorX * (6 + star.z * 28);
        const py = star.y + cursorY * (4 + star.z * 18);
        const radius = star.r * (0.65 + star.z * 0.9);

        ctx.globalAlpha = alpha * (0.4 + star.z * 0.55);
        ctx.fillStyle = star.color;
        if (star.z > 0.78) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = star.color;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
