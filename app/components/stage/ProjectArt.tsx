"use client";

import { useEffect, useRef } from "react";

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const GAP = 6;
const BONE = "234,230,223";
const SAGE = "159,192,170";
const SAND = "232,185,111";

type Ctx = CanvasRenderingContext2D;
const dot = (ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number) => {
  if (r < 0.2 || a < 0.01) return;
  ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.2832);
  ctx.fill();
};

/** Halftone sweep over the whole banner: f(x, y) returns tone 0..1 and a colour. */
function field(ctx: Ctx, W: number, H: number, f: (x: number, y: number) => [number, string]) {
  const cols = Math.ceil(W / GAP);
  const rows = Math.ceil(H / GAP);
  for (let r = 0; r < rows; r++) {
    const y = r * GAP + GAP / 2;
    for (let c = 0; c < cols; c++) {
      const x = c * GAP + (r & 1 ? GAP / 2 : 0);
      const edge = smooth(sat(x / (W * 0.1))) * smooth(sat((W - x) / (W * 0.1))) * (1 - smooth(sat((y / H - 0.7) / 0.3)));
      if (edge < 0.02) continue;
      const [v, rgb] = f(x, y);
      dot(ctx, x, y, Math.min(v, 1) * GAP * 0.5, rgb, 0.85 * edge);
    }
  }
}

/** samehere: a shared treasury opened by 2 of 3 keys. */
function samehere(ctx: Ctx, W: number, H: number, t: number) {
  const cx = W * 0.5;
  const cy = H * 0.5;
  const R = H * 0.36;
  const rx = Math.min(W * 0.32, R * 3.6);
  const ry = H * 0.3;
  const keys = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3 + t * 0.12;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, on: i !== Math.floor((t / 3) % 3) };
  });
  const kr = R * 0.5;
  field(ctx, W, H, (x, y) => {
    let v = 0;
    let rgb = BONE;
    const d = Math.hypot(x - cx, y - cy) / R;
    if (d < 1) v = 0.3 + 0.7 * Math.pow(1 - d, 0.6);
    else if (d < 1.08) v = 0.9;
    else {
      const ripple = Math.abs(((d - 1) * 1.3 - t * 0.22) % 1);
      if (ripple < 0.05 && d < 3.5) v = 0.28 * (1 - d / 3.5);
    }
    for (const k of keys) {
      const kd = Math.hypot(x - k.x, y - k.y) / kr;
      if (kd < 1) {
        const tone = k.on ? 0.35 + 0.65 * Math.pow(1 - kd, 0.5) : 0.1 * (1 - kd);
        if (tone > v) {
          v = tone;
          rgb = k.on ? SAGE : BONE;
        }
      } else if (kd < 1.12) {
        v = Math.max(v, k.on ? 0.8 : 0.45);
        if (k.on) rgb = SAGE;
      }
    }
    return [v, rgb];
  });
  // approvals travel from each key into the vault
  keys.forEach((k, i) => {
    const len = Math.hypot(cx - k.x, cy - k.y);
    const n = Math.floor(len / 9);
    for (let s = 1; s < n; s++) {
      const u = s / n;
      const x = k.x + (cx - k.x) * u;
      const y = k.y + (cy - k.y) * u;
      if (Math.hypot(x - cx, y - cy) < R * 1.1 || Math.hypot(x - k.x, y - k.y) < kr * 1.15) continue;
      const pulse = k.on ? Math.exp(-Math.pow(((u - ((t * 0.5 + i * 0.3) % 1)) * 6), 2)) : 0;
      dot(ctx, x, y, 1 + 2 * pulse, k.on ? SAGE : BONE, k.on ? 0.35 + 0.6 * pulse : 0.15);
    }
  });
}

/** Waytern: a sponsor's funds fly an arc to a creator's trip, released spot by spot. */
function waytern(ctx: Ctx, W: number, H: number, t: number) {
  const gx = W * 0.78;
  const gy = H * 0.5;
  const R = H * 0.42;
  field(ctx, W, H, (x, y) => {
    const dx = (x - gx) / R;
    const dy = (y - gy) / R;
    const d2 = dx * dx + dy * dy;
    if (d2 > 1.04) return [0, BONE];
    if (d2 > 0.97) return [0.9, BONE];
    const nz = Math.sqrt(1 - d2);
    const lon = Math.atan2(dx, nz) + t * 0.12;
    const lat = Math.asin(dy);
    const land = Math.sin(lon * 2.3 + 1) * Math.sin(lat * 3.1 + 0.4) + 0.5 * Math.sin(lon * 5 - lat * 2) > 0.25;
    const light = sat(0.55 * -dx + 0.6 * -dy + 0.65 * nz);
    return [0.08 + (land ? 0.55 : 0.18) * (0.35 + light), land ? SAND : BONE];
  });
  // arc from the sponsor's side to the trip
  const sx = W * 0.1;
  const sy = H * 0.78;
  const ex = gx - R * 0.78;
  const ey = gy - R * 0.1;
  const qx = W * 0.4;
  const qy = H * 0.0;
  const at = (u: number) => [
    (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * qx + u * u * ex,
    (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * qy + u * u * ey,
  ];
  const fade = (x: number) => smooth(sat(x / (W * 0.1)));
  for (let s = 0; s <= 64; s++) {
    const [x, y] = at(s / 64);
    dot(ctx, x, y, 1.1, BONE, 0.45 * fade(x));
  }
  const prog = (t * 0.16) % 1;
  // six sponsor spots along the path; they fill in as the funds pass
  for (let i = 0; i < 6; i++) {
    const u = 0.12 + i * 0.15;
    const [x, y] = at(u);
    const filled = prog > u;
    const sz = 6 + (filled ? 1 : 0);
    ctx.strokeStyle = `rgba(${filled ? SAND : BONE},${(filled ? 0.95 : 0.5) * fade(x)})`;
    ctx.fillStyle = `rgba(${SAND},${0.85 * fade(x)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.rect(x - sz / 2, y - sz / 2, sz, sz);
    if (filled) ctx.fill();
    ctx.stroke();
  }
  const [px, py] = at(prog);
  dot(ctx, px, py, 7, SAND, 0.18 * fade(px));
  dot(ctx, px, py, 3, SAND, 0.95 * fade(px));
  const [ox, oy] = at(0);
  dot(ctx, ox, oy, 3.5, BONE, 0.9 * fade(ox));
}

const SCENES: Record<string, (ctx: Ctx, W: number, H: number, t: number) => void> = { samehere, waytern };

/** Animated halftone banner that illustrates a project; gently moves only while on screen. */
export default function ProjectArt({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const paint = SCENES[id];
    if (!canvas || !ctx || !paint) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);
      paint(ctx, W, H, now / 1000);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    resize();
    if (reduce) draw(5000);
    else raf = requestAnimationFrame(loop);
    const onResize = () => {
      resize();
      if (reduce) draw(5000);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [id]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none block h-full w-full" />;
}
