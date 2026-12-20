/**
 * Halftone landscapes. Each scene returns a dot brightness (0..1) for a screen point.
 * 0 coast, 1 mountain, 2 city, 3 final horizon. One winding path crosses all of them.
 */
export type Ctx = { W: number; H: number; t: number; cell: number; px: number };

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const fr = (x: number) => x - Math.floor(x);
const hash = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const ridge = (x: number, s: number) =>
  Math.sin(x * 0.0042 + s) * 0.5 + Math.sin(x * 0.0091 + s * 2.3) * 0.27 + Math.sin(x * 0.021 + s * 4.1) * 0.11;

export const SCENE_COUNT = 4;

function coast(x: number, y: number, nz: number, c: Ctx) {
  const { W, H, t } = c;
  const hy = H * 0.54;
  if (y < hy) {
    let b = 0.03;
    const sx = W * 0.72 + c.px * 6;
    const sy = H * 0.27;
    const d = Math.hypot(x - sx, y - sy) / (H * 0.095);
    if (d < 1) b = 0.92 - d * 0.25;
    else b += 0.22 * Math.exp(-(d - 1) * 2.6);
    b += 0.16 * Math.exp(-(hy - y) / (H * 0.06));
    // coastal breeze: sparse particles that shimmer along the wind
    if (nz > 0.978) b += 0.45 * (0.5 + 0.5 * Math.sin(x * 0.012 - t * 1.1 + nz * 50));
    return b;
  }
  const d = (y - hy) / (H - hy);
  const s = Math.sin(Math.pow(d, 0.65) * 40 - t * 0.9 + Math.sin(x * 0.0055 + t * 0.35 + d * 3) * 1.5);
  const crest = Math.pow(0.5 + 0.5 * s, 3);
  let b = 0.07 + crest * (0.3 + 0.55 * d) + 0.28 * Math.exp(-(y - hy) / 9);
  const shore = H * (0.89 + 0.014 * Math.sin(x * 0.007 + t * 0.5) + 0.006 * Math.sin(x * 0.021 - t * 0.8));
  if (y > shore) return 0.1 + 0.16 * nz;
  if (y > shore - H * 0.012) b = Math.max(b, 0.85);
  return b;
}

function mountain(x: number, y: number, _nz: number, c: Ctx) {
  const { H, t } = c;
  let b = 0.025;
  for (let i = 0; i < 5; i++) {
    const r = H * (0.4 + 0.085 * i) - H * (0.1 - 0.009 * i) * ridge(x + c.px * (5 + i * 9) + i * 173, i * 1.7 + 0.4);
    if (y > r) {
      const dd = y - r;
      const line = fr(dd / (H * 0.055)) < 0.12 ? 1 : 0;
      b = 0.07 + 0.05 * i + line * (0.1 + 0.03 * i) + (dd < 5 ? 0.38 : 0);
      b += 0.16 * (0.5 + 0.5 * Math.sin(x * 0.0028 + t * 0.14 + i * 2)) * Math.exp(-Math.abs(dd - H * 0.04) / (H * 0.035));
    }
  }
  return b;
}

function city(x: number, y: number, _nz: number, c: Ctx) {
  const { W, H, t, cell } = c;
  const gy = H * 0.7;
  if (y > gy) return 0.04 + 0.08 * Math.exp(-(y - gy) / (H * 0.05));
  let b = 0.04 + 0.08 * Math.exp(-(gy - y) / (H * 0.25));
  const bw = Math.max(44, W * 0.06);
  const xx = x + c.px * 8;
  const col = Math.floor(xx / bw);
  const top1 = gy - H * (0.16 + 0.3 * hash(col * 1.7 + 1));
  if (y > top1) {
    b = 0.2;
    const lx = fr(xx / bw);
    if (lx > 0.15 && lx < 0.85) {
      const wx = Math.floor(lx * 3);
      const wy = Math.floor((y - top1) / (cell * 2.6));
      const hh = hash(col * 13 + wx * 7 + wy * 3);
      if (hh > 0.78) b += 0.4 * (0.6 + 0.4 * Math.sin(t * 0.35 + hh * 40));
    }
    if (y - top1 < 5) b += 0.35;
  }
  const fw = bw * 2.1;
  const xf = x + c.px * 18 + fw * 0.37;
  const top2 = gy - H * (0.05 + 0.2 * hash(Math.floor(xf / fw) * 3.1 + 9));
  if (y > top2) b = y - top2 < 5 ? 0.85 : 0.46;
  return b;
}

function horizon(x: number, y: number, nz: number, c: Ctx) {
  const { H, t, cell } = c;
  const hy = H * 0.6;
  if (y < hy - cell * 0.45) {
    let b = 0.03 + 0.2 * Math.exp(-(hy - y) / (H * 0.07));
    if (nz > 0.972) b += 0.4 + 0.4 * Math.sin(t * 1.2 + nz * 600);
    return b;
  }
  const d = y - hy;
  if (d < cell * 0.45) return 0.88 + 0.12 * Math.sin(x * 0.01 + t * 0.5);
  return 0.04 + 0.2 * Math.exp(-d / (H * 0.12)) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(d * 0.32 - t * 0.6 + Math.sin(x * 0.008) * 1.2)));
}

const FNS = [coast, mountain, city, horizon];
export const scene = (k: number, x: number, y: number, nz: number, c: Ctx) => FNS[k](x, y, nz, c);

/* The path: a single winding road that runs from the foreground to each scene's horizon. */
const PATH_TOP = [0.54, 0.5, 0.7, 0.6];

export function pathTop(cam: number) {
  const i = Math.min(SCENE_COUNT - 2, Math.floor(cam));
  const f = sat(cam - i);
  return PATH_TOP[i] + (PATH_TOP[i + 1] - PATH_TOP[i]) * smooth(f);
}

/** Returns path brightness in `out[0]` and a carve factor (1 = untouched) in `out[1]`. */
export function path(x: number, y: number, cam: number, t: number, c: Ctx, out: [number, number]) {
  const { W, H } = c;
  const top = pathTop(cam) * H;
  out[0] = 0;
  out[1] = 1;
  if (y < top) return;
  const d = (y - top) / (H - top);
  const vx = W * (0.46 + 0.05 * Math.sin(cam * 1.1));
  const cx = vx + Math.sin(d * 3.2 + cam * 1.3 + 0.8) * W * 0.11 * Math.pow(d, 0.6) + c.px * 4 * d;
  const settle = 1 - smooth(sat(cam - 2));
  if (settle < 0.02) return;
  const hw = (2 + d * W * (W >= 1024 ? 0.05 : 0.07)) * (0.3 + 0.7 * settle);
  const dx = Math.abs(x - cx);
  if (dx < hw * 1.9) out[1] = 1 - (0.7 * settle) * (1 - smooth(sat((dx - hw) / (hw * 0.9))));
  if (dx < hw) {
    let b = 0.9;
    if (dx < hw * 0.12 && Math.sin(d * 46 - t * 1.4) > 0) b = 0.3;
    const trav = fr(t * 0.06);
    b += 0.1 * Math.exp(-Math.abs(d - (1 - trav)) * 14);
    out[0] = Math.min(1, b * settle);
  }
}
