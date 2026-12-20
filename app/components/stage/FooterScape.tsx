"use client";

import { useEffect, useRef } from "react";
import { ACCENT, BG, BONE, DEEP, MID, PALETTES } from "./palette";
import { th } from "./scenes";

const CELL = 3;
const fr = (x: number) => x - Math.floor(x);
const hash = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const swell = (x: number, s: number) => Math.sin(x * 0.011 + s) * 0.55 + Math.sin(x * 0.027 + s * 2.1) * 0.3 + Math.sin(x * 0.06 + s * 3.3) * 0.15;

/** Engraved-style plain: dithered far hills, hatched mid hills, cream foreground with grass tufts. */
function paint(buf: Uint8Array, gw: number, gh: number) {
  // low sun
  const sx = gw * 0.72;
  const sy = gh * 0.2;
  const sr = gh * 0.1;
  for (let y = 0; y < gh; y++)
    for (let x = 0; x < gw; x++) {
      const d = Math.hypot(x - sx, y - sy) / sr;
      if (d < 1) buf[y * gw + x] = BONE;
      else if (d < 2.2 && 0.3 * (1 - (d - 1) / 1.2) > th(x, y)) buf[y * gw + x] = BONE;
    }
  for (let x = 0; x < gw; x++) {
    const far = gh * 0.32 - gh * 0.12 * swell(x, 1.3);
    const mid = gh * 0.46 - gh * 0.1 * swell(x + 200, 4.1);
    const gnd = gh * 0.62 - gh * 0.03 * swell(x, 7.7);
    for (let y = Math.max(0, Math.floor(far)); y < gh; y++) {
      const i = y * gw + x;
      const k = (y - far) / gh;
      if (0.35 + k * 0.6 > th(x, y)) buf[i] = MID;
      else buf[i] = BG;
      if (y < far + 1.5) buf[i] = ACCENT;
    }
    for (let y = Math.max(0, Math.floor(mid)); y < gh; y++) {
      const i = y * gw + x;
      buf[i] = y % 3 === 0 ? BONE : 0.55 > th(x, y) ? ACCENT : DEEP;
      if (y < mid + 1.5) buf[i] = BONE;
    }
    for (let y = Math.max(0, Math.floor(gnd)); y < gh; y++) {
      const i = y * gw + x;
      const hatch = (y - Math.floor(gnd)) % 4 === 3 && hash(x * 0.37 + y) > 0.35;
      buf[i] = hatch ? ACCENT : BONE;
    }
  }
  // grass tufts planted in the foreground, bigger toward the bottom
  for (let c = 0; c < gw / 5; c++) {
    const x0 = Math.floor(hash(c * 1.7) * gw);
    const y0 = Math.floor(gh * (0.66 + 0.34 * hash(c * 3.1)));
    const h = Math.max(3, Math.round((y0 / gh) * 9 * (0.6 + 0.8 * hash(c * 5.3))));
    for (let b = -2; b <= 2; b++) {
      const bh = h - Math.abs(b) * 1.4;
      for (let k = 0; k < bh; k++) {
        const x = x0 + b + Math.round((b * k) / 4);
        const y = y0 - k;
        if (x >= 0 && x < gw && y >= 0 && y < gh) buf[y * gw + x] = DEEP;
      }
    }
  }
}

/** Static bone-on-cobalt highland strip, painted with the same dithered renderer as the stage. */
export default function FooterScape() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const off = document.createElement("canvas");
    const octx = off.getContext("2d");
    if (!octx) return;
    const pal = PALETTES[0].map((c) => (255 << 24) | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0]));

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const gw = Math.ceil(W / CELL);
      const gh = Math.ceil(H / CELL);
      off.width = gw;
      off.height = gh;
      const g = { buf: new Uint8Array(gw * gh).fill(BG) };
      paint(g.buf, gw, gh);
      const img = octx.createImageData(gw, gh);
      const u32 = new Uint32Array(img.data.buffer);
      for (let i = 0; i < g.buf.length; i++) u32[i] = pal[g.buf[i]];
      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, gw, gh, 0, 0, gw * CELL * dpr, gh * CELL * dpr);
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="block h-[clamp(200px,30vw,340px)] w-full [image-rendering:pixelated]" />;
}
