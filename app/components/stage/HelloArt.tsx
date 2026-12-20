"use client";

import { useEffect, useRef } from "react";

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Fine halftone dot-matrix horizon with a rising sun, fading in from the right edge of the card. */
export default function HelloArt() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const GAP = 8;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    const ptr = { x: -999, y: -999, a: 0, last: -1e9 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      const hz = H * 0.66;
      const sx = W * 0.66;
      const sr = Math.min(W, H) * 0.4;
      const cols = Math.ceil(W / GAP);
      const rows = Math.ceil(H / GAP);
      const pulse = reduce ? 0 : 0.5 + 0.5 * Math.sin(t * 0.6);
      for (let r = 0; r < rows; r++) {
        const y = r * GAP + (r & 1 ? GAP / 2 : 0) * 0 + GAP / 2;
        for (let c = 0; c < cols; c++) {
          const x = c * GAP + ((r & 1) * GAP) / 2;
          const fade = smooth(sat((x / W - 0.12) / 0.5));
          if (fade < 0.02) continue;
          let size = 0;
          let color = "234,230,223";
          let alpha = 0.5;
          if (y < hz) {
            const d = Math.hypot(x - sx, y - hz) / sr;
            if (d < 1) {
              size = 1.2 + 1.6 * (1 - d * 0.6) + 0.15 * pulse;
              alpha = 0.9;
            } else if (d < 2.1) {
              const k = 1 - (d - 1) / 1.1;
              size = 0.5 + 1.3 * k * k;
              color = "200,96,65";
              alpha = 0.35 + 0.4 * k;
            } else {
              const k = 1 - y / hz;
              size = 0.45 * k + (Math.sin(x * 0.07 + y * 0.05 + t * 0.4) > 0.8 ? 0.4 : 0);
              alpha = 0.25;
            }
          } else {
            const dy = y - hz;
            const band = Math.sin(dy * 0.42) > 0.15;
            const near = Math.abs(x - sx) < sr * (0.35 + 0.65 * (1 - Math.exp(-dy / (H * 0.12))));
            const k = Math.exp(-dy / (H * 0.3));
            if (dy < 2) {
              size = 1.4;
              alpha = 0.8;
            } else if (band) {
              size = (near ? 1.6 : 0.9) * k;
              color = near ? "234,230,223" : "159,192,170";
              alpha = near ? 0.55 : 0.4;
            }
          }
          if (ptr.a > 0.01) {
            const pd = Math.hypot(x - ptr.x, y - ptr.y);
            if (pd < 90) {
              const k = (1 - pd / 90) * ptr.a;
              size += 1.6 * k;
              alpha = Math.min(1, alpha + 0.4 * k);
            }
          }
          if (size < 0.25) continue;
          ctx.fillStyle = `rgba(${color},${(alpha * fade * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, Math.min(size, GAP * 0.48), 0, 6.2832);
          ctx.fill();
        }
      }
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      const target = now - ptr.last < 600 ? 1 : 0;
      ptr.a += (target - ptr.a) * 0.12;
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.last = performance.now();
      start();
    };
    const card = canvas.parentElement;
    resize();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        if (reduce) draw(3000);
        else start();
      }
    });
    io.observe(canvas);
    window.addEventListener("resize", () => {
      resize();
      if (reduce) draw(3000);
    });
    if (!reduce) card?.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      card?.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 h-full w-full opacity-35 md:w-[64%] md:opacity-100" />;
}
