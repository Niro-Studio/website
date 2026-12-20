"use client";

import { useEffect, useRef } from "react";

/** Halftone seam: dark dots shrink downward so the photograph emerges from the dark field. */
export default function Seam() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0B0B0C";
      const cell = W < 700 ? 9 : 11;
      const rowH = cell * 0.866;
      ctx.beginPath();
      for (let r = 0; r * rowH < H + cell; r++) {
        const y = r * rowH;
        const t = Math.min(1, y / H);
        const base = cell * 0.74 * Math.pow(1 - t, 1.5);
        if (base < 0.4) continue;
        const off = r & 1 ? cell / 2 : 0;
        for (let x = -cell; x < W + cell; x += cell) {
          const px = x + off;
          const jitter = 0.88 + 0.12 * Math.sin(px * 12.9898 + r * 78.233);
          const rad = base * jitter;
          ctx.moveTo(px + rad, y);
          ctx.arc(px, y, rad, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-x-0 top-0 h-[150px] w-full" />;
}
