/**
 * Flat 2D side-view landscapes painted into a low-resolution palette-index buffer,
 * using ordered (Bayer) dither so every layer reads like a riso print.
 * 0 coast, 1 hills, 2 mountain, 3 city, 4 final horizon. One ribbon (the path) rides all of them.
 */
import { ACCENT, BG, BONE, DEEP, MID } from "./palette";

export type Grid = { gw: number; gh: number; sh: number; buf: Uint8Array; t: number; cam: number; px: number };
export const SCENE_COUNT = 5;

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const fr = (x: number) => x - Math.floor(x);
const hash = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);

const BAY = new Float32Array(64);
{
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    const next: number[][] = Array.from({ length: n * 2 }, () => new Array(n * 2).fill(0));
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = m[y][x] * 4;
        next[y][x] = v;
        next[y][x + n] = v + 2;
        next[y + n][x] = v + 3;
        next[y + n][x + n] = v + 1;
      }
    m = next;
  }
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) BAY[(y << 3) | x] = (m[y][x] + 0.5) / 64;
}
export const th = (x: number, y: number) => BAY[((y & 7) << 3) | (x & 7)];
/** Fine 3-cell halftone dot screen, used for the suns. */
const DOT3 = new Float32Array(9);
for (let y = 0; y < 3; y++)
  for (let x = 0; x < 3; x++)
    DOT3[y * 3 + x] = 0.5 - (Math.cos((2 * Math.PI * x) / 3) + Math.cos((2 * Math.PI * y) / 3)) / 6 + 0.02;
const dot3 = (x: number, y: number) => DOT3[(((y % 3) + 3) % 3) * 3 + (((x % 3) + 3) % 3)];

function put(g: Grid, x: number, y: number, i: number) {
  if (x < 0 || x >= g.gw || y < 0 || y >= g.sh) return;
  g.buf[y * g.gw + x] = i;
}

/** Dithered vertical fill. `off < 0` leaves unlit pixels untouched. */
function fill(g: Grid, x: number, ya: number, yb: number, on: number, off: number, ta: number, tb: number, len: number) {
  if (x < 0 || x >= g.gw) return;
  const origin = Math.floor(ya);
  const y0 = Math.max(0, origin);
  const y1 = Math.min(g.sh, Math.ceil(yb));
  const k = (tb - ta) / Math.max(1, len);
  const row = g.gw;
  for (let y = y0; y < y1; y++) {
    const tone = ta + k * (y - origin);
    if (tone > BAY[((y & 7) << 3) | (x & 7)]) g.buf[y * row + x] = on;
    else if (off >= 0) g.buf[y * row + x] = off;
  }
}

const sft = (g: Grid, d: number) => g.cam * g.gw * 0.3 * d + g.px * g.gw * 0.012 * d;
const ridge = (x: number, s: number) =>
  Math.sin(x * 0.013 + s) * 0.5 + Math.sin(x * 0.028 + s * 2.3) * 0.27 + Math.sin(x * 0.065 + s * 4.1) * 0.11;

/* Where the ribbon rides, per scene (the top edge of the foreground ground). */
export function groundTop(k: number, x: number, g: Grid) {
  const { gw, sh } = g;
  const X = x + sft(g, 1);
  if (k === 0) return sh * 0.84 + sh * 0.022 * Math.sin(X * 0.011 + 1) + sh * 0.01 * Math.sin(X * 0.027);
  if (k === 1) return sh * 0.82 + sh * 0.025 * Math.sin(X * 0.012 + 2) + sh * 0.012 * Math.sin(X * 0.031);
  if (k === 2)
    return (
      sh * (0.8 - 0.15 * smooth(sat(x / (gw * 0.9)))) + sh * 0.016 * Math.sin(X * 0.02 + 2) + sh * 0.008 * Math.sin(X * 0.055)
    );
  if (k === 3) return sh * 0.8;
  return sh * 0.9;
}

function palm(g: Grid, cx: number, by: number, h: number, lean: number) {
  let tx = cx;
  let ty = by;
  for (let s = 0; s <= 1; s += 1 / (h * 1.2)) {
    const x = cx + lean * h * s * s * 0.35;
    const y = by - h * s;
    put(g, Math.round(x), Math.round(y), DEEP);
    put(g, Math.round(x) + 1, Math.round(y), DEEP);
    tx = x;
    ty = y;
  }
  const L = h * 0.5;
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * (1.05 + 0.9 * (k / 6));
    for (let s = 0; s <= 1; s += 1 / (L * 1.4)) {
      const x = tx + Math.cos(a) * L * s;
      const y = ty + Math.sin(a) * L * s * 0.8 + L * 0.75 * s * s;
      put(g, Math.round(x), Math.round(y), DEEP);
      if (s < 0.6) put(g, Math.round(x), Math.round(y) + 1, DEEP);
    }
  }
}

function coast(g: Grid) {
  const { gw, sh, t } = g;
  const hz = Math.floor(sh * 0.58);
  for (let x = 0; x < gw; x++) fill(g, x, 0, hz, MID, BG, 0, 0.65, hz);

  // crisp halftone sun disc with a dithered halo
  const sx = gw * 0.7 - sft(g, 0.1);
  const sy = sh * 0.3;
  const sr = sh * 0.12;
  for (let y = Math.floor(sy - sr * 2); y <= Math.min(hz, Math.ceil(sy + sr * 2)); y++) {
    for (let x = Math.floor(sx - sr * 2); x <= Math.ceil(sx + sr * 2); x++) {
      const d = Math.hypot(x - sx, y - sy) / sr;
      if (d < 1) put(g, x, y, 1 - 0.4 * ((y - (sy - sr)) / (2 * sr)) > dot3(x, y) ? BONE : ACCENT);
      else if (d < 2 && 0.4 * (1 - (d - 1)) > th(x, y)) put(g, x, y, ACCENT);
    }
  }

  // coastal headland with palms
  const hx = gw * 0.36 - sft(g, 0.45);
  const hw = gw * 0.3;
  for (let x = Math.max(0, Math.floor(hx - hw)); x < Math.min(gw, Math.ceil(hx + hw)); x++) {
    const u = (x - hx) / hw;
    const top = hz - sh * 0.14 * Math.pow(Math.max(0, 1 - u * u), 1.3);
    fill(g, x, top, hz + 3, DEEP, DEEP, 1, 1, 1);
    fill(g, x, top, top + 2, ACCENT, -1, 0.85, 0.85, 1);
  }
  for (const [u, h, lean] of [[-0.26, 0.21, -0.7], [0.1, 0.17, 0.8], [0.3, 0.12, 0.5]] as const) {
    const xc = hx + u * hw;
    const top = hz - sh * 0.14 * Math.pow(Math.max(0, 1 - u * u), 1.3);
    palm(g, Math.round(xc), Math.round(top) + 1, sh * h, lean + 0.12 * Math.sin(t * 0.8 + xc));
  }

  // layered swells
  for (let i = 0; i < 4; i++) {
    const X0 = sft(g, 0.7 + 0.15 * i);
    for (let x = 0; x < gw; x++) {
      const X = x + X0;
      const y =
        hz + sh * (0.02 + 0.075 * i) + sh * 0.013 * Math.sin(X * 0.018 * (1 + i * 0.3) + t * (0.5 + 0.2 * i) + i * 2) + sh * 0.006 * Math.sin(X * 0.05 - t * 0.8);
      const mid = i % 2 === 0;
      fill(g, x, y, sh, mid ? MID : DEEP, BG, mid ? 0.5 : 0.45, mid ? 0.75 : 0.85, sh * 0.12);
      const crest = 0.5 + 0.5 * Math.sin(X * 0.03 + i * 5 + t * 0.4);
      fill(g, x, y, y + 1.5, mid ? BONE : ACCENT, -1, 0.35 + 0.65 * crest, 0.35 + 0.65 * crest, 1);
    }
  }

  // dunes under the ribbon
  for (let x = 0; x < gw; x++) {
    const y = groundTop(0, x, g);
    fill(g, x, y, sh, ACCENT, DEEP, 0.9, 0.5, sh * 0.16);
  }
}


function mountain(g: Grid) {
  const { gw, sh, t } = g;
  for (let x = 0; x < gw; x++) fill(g, x, 0, sh, MID, BG, 0, 0.5, sh * 0.9);

  const mx = gw * 0.62 - sft(g, 0.1);
  const mr = sh * 0.07;
  for (let y = Math.floor(sh * 0.3 - mr); y <= Math.ceil(sh * 0.3 + mr); y++)
    for (let x = Math.floor(mx - mr); x <= Math.ceil(mx + mr); x++)
      if (Math.hypot(x - mx, y - sh * 0.3) < mr) put(g, x, y, dot3(x, y) < 0.85 ? BONE : ACCENT);

  // volcano cone with a crater and two flat faces
  const x0 = gw * 0.55 - sft(g, 0.3);
  const W0 = gw * 0.34;
  for (let x = Math.max(0, Math.floor(x0 - W0)); x < Math.min(gw, Math.ceil(x0 + W0)); x++) {
    const u = (x - x0) / W0;
    const au = Math.abs(u);
    let y = sh * 0.7 - (sh * 0.7 - sh * 0.26) * Math.pow(1 - au, 1.6);
    if (au < 0.1) y += sh * 0.03 * (1 - au / 0.1);
    if (u < 0) fill(g, x, y, sh, ACCENT, MID, 0.75, 0.45, sh * 0.4);
    else fill(g, x, y, sh, DEEP, MID, 0.7, 0.5, sh * 0.4);
  }

  for (let i = 1; i <= 3; i++) {
    const X0 = sft(g, 0.45 + 0.3 * i);
    const style = [null, [ACCENT, MID, 0.55, 0.3], [ACCENT, DEEP, 0.4, 0.2], [DEEP, DEEP, 1, 1]][i] as number[];
    for (let x = 0; x < gw; x++) {
      const X = x + X0;
      const top = i === 3 ? groundTop(2, x, g) : sh * (0.5 + 0.085 * i) - sh * 0.07 * ridge(X, i * 1.7 + 0.4);
      fill(g, x, top, sh, style[0], style[1], style[2], style[3], sh * 0.3);
      if (i < 3) {
        fill(g, x, top, top + 1.5, BONE, -1, 0.5, 0.5, 1);
        // drifting mist band that hugs the ridge
        const m = 0.5 + 0.5 * Math.sin(X * 0.012 + t * 0.25 + i * 3);
        fill(g, x, top - sh * 0.015, top + sh * 0.045, BONE, -1, 0.05 + 0.4 * m, 0.0, sh * 0.06);
      }
      if (i >= 2) {
        // pine silhouettes planted along the ridge
        const sp = i === 2 ? 11 : 15;
        const c = Math.floor(X / sp);
        const xc = c * sp + hash(c * 1.3 + i) * sp * 0.6 + 2;
        const ph = sh * (i === 2 ? 0.055 : 0.085) * (0.7 + 0.6 * hash(c * 2.1 + 5));
        const dx = Math.abs(X - xc);
        const w = ph * 0.3;
        if (dx < w && hash(c * 7.7 + i) > 0.25) {
          const ht = ph * (1 - dx / w) * (0.8 + 0.2 * (1 - ((dx * 3) / w) % 1));
          fill(g, x, top - ht, top + 1, DEEP, DEEP, 1, 1, 1);
        }
      }
    }
  }
}

function city(g: Grid) {
  const { gw, sh, t } = g;
  const gy = Math.floor(sh * 0.8);
  for (let x = 0; x < gw; x++) fill(g, x, 0, gy, MID, BG, 0, 0.75, gy);

  const sx = gw * 0.6 - sft(g, 0.1);
  const sy = sh * 0.36;
  const sr = sh * 0.15;
  for (let y = Math.floor(sy - sr * 1.8); y <= Math.min(gy, Math.ceil(sy + sr * 1.8)); y++)
    for (let x = Math.floor(sx - sr * 1.8); x <= Math.ceil(sx + sr * 1.8); x++) {
      const d = Math.hypot(x - sx, y - sy) / sr;
      if (d < 1) put(g, x, y, 1 - 0.35 * ((y - (sy - sr)) / (2 * sr)) > dot3(x, y) ? ACCENT : BONE);
      else if (d < 1.8 && 0.35 * (1 - (d - 1) / 0.8) > th(x, y)) put(g, x, y, ACCENT);
    }

  const layers = [
    { d: 0.5, bw: gw * 0.07, hmin: 0.2, hr: 0.3, on: MID, off: BG, tone: 0.9, lit: 0.78, seed: 3 },
    { d: 0.85, bw: gw * 0.1, hmin: 0.12, hr: 0.26, on: DEEP, off: DEEP, tone: 1, lit: 0.86, seed: 11 },
    { d: 1.25, bw: gw * 0.17, hmin: 0.05, hr: 0.14, on: DEEP, off: DEEP, tone: 1, lit: 2, seed: 19 },
  ];
  layers.forEach((L, li) => {
    const X0 = sft(g, L.d);
    for (let x = 0; x < gw; x++) {
      const X = x + X0;
      const i = Math.floor(X / L.bw);
      const lx = X - i * L.bw;
      if (lx / L.bw > 0.92) continue;
      let h = sh * (L.hmin + L.hr * hash(i * 1.7 + L.seed));
      if (li === 1 && lx / L.bw > 0.68) h -= sh * 0.035;
      const top = gy - h;
      fill(g, x, top, gy + 1, L.on, L.off, L.tone, L.tone, 1);
      if (li === 2) put(g, x, Math.round(top), BONE);
      else if (li === 0 && Math.round(top) % 1 === 0) put(g, x, Math.round(top), BONE);
      if (L.lit < 1) {
        const wxl = Math.floor(lx);
        if (wxl % 5 === 1 || wxl % 5 === 2) {
          const wx = Math.floor(lx / 5);
          for (let y = Math.ceil(top) + 2; y < gy - 2; y++) {
            const ly = y - Math.ceil(top);
            const m = ly % 7;
            if (m < 2 || m > 4) continue;
            const hh = hash(i * 31 + wx * 7 + Math.floor(ly / 7) * 3 + li);
            if (hh > L.lit && Math.sin(t * 0.4 + hh * 60) > -0.55) put(g, x, y, ACCENT);
          }
        }
      }
    }
  });

  // street plane and horizon lines
  for (let x = 0; x < gw; x++) {
    fill(g, x, gy, sh, DEEP, DEEP, 1, 1, 1);
    put(g, x, gy, BONE);
    for (const o of [7, 15, 27]) if (0.5 > th(x, gy + o)) put(g, x, gy + o, ACCENT);
  }
}

function horizon(g: Grid) {
  const { gw, sh, t } = g;
  const hz = Math.floor(sh * 0.62);
  for (let x = 0; x < gw; x++) fill(g, x, 0, hz, MID, BG, 0, 0.6, hz);
  for (let y = 0; y < hz * 0.8; y++)
    for (let x = 0; x < gw; x++) if (hash(x * 12.9 + y * 78.2) > 0.9986) put(g, x, y, BONE);

  const sx = gw * 0.5;
  const sr = sh * 0.17;
  for (let y = Math.floor(hz - sr * 2); y <= hz; y++)
    for (let x = Math.floor(sx - sr * 2); x <= Math.ceil(sx + sr * 2); x++) {
      const d = Math.hypot(x - sx, y - hz) / sr;
      if (d < 1) put(g, x, y, 1 - 0.4 * ((hz - y) / sr) > dot3(x, y) ? ACCENT : BONE);
      else if (d < 2 && 0.4 * (1 - (d - 1)) > th(x, y)) put(g, x, y, ACCENT);
    }
  for (let x = 0; x < gw; x++) {
    put(g, x, hz, BONE);
    // calm water: soft stripes with a column of light under the sun
    for (let y = hz + 1; y < sh; y++) {
      const d = y - hz;
      const stripe = fr(d / (3 + d * 0.07) + Math.sin(x * 0.02 + t * 0.3) * 0.1) < 0.45;
      const near = Math.abs(x - sx) < sr * (0.3 + 0.7 * (1 - Math.exp(-d / (sh * 0.1)))) ? 1 : 0;
      const tone = (0.2 + 0.5 * near) * Math.exp(-d / (sh * 0.3)) * (1 - smooth(sat((y - sh * 0.72) / (sh * 0.1))));
      if (stripe && tone > th(x, y)) put(g, x, y, near ? ACCENT : MID);
    }
  }
}

function hills(g: Grid) {
  const { gw, sh, t } = g;
  const hz = Math.floor(sh * 0.7);
  for (let x = 0; x < gw; x++) fill(g, x, 0, hz, MID, BG, 0, 0.6, hz);

  // low rose sun
  const sx = gw * 0.72 - sft(g, 0.1);
  const sy = sh * 0.36;
  const sr = sh * 0.1;
  for (let y = Math.floor(sy - sr * 2); y <= Math.ceil(sy + sr * 2); y++)
    for (let x = Math.floor(sx - sr * 2); x <= Math.ceil(sx + sr * 2); x++) {
      const d = Math.hypot(x - sx, y - sy) / sr;
      if (d < 1) put(g, x, y, 1 - 0.45 * ((y - (sy - sr)) / (2 * sr)) > dot3(x, y) ? ACCENT : BONE);
      else if (d < 2 && 0.35 * (1 - (d - 1)) > th(x, y)) put(g, x, y, ACCENT);
    }
  // a few birds
  for (const [bx, by] of [[0.58, 0.2], [0.63, 0.16], [0.52, 0.25]] as const) {
    const x0 = Math.round(gw * bx - sft(g, 0.2));
    const y0 = Math.round(sh * by + Math.sin(t * 0.9 + bx * 9) * 1.5);
    for (let k = 0; k < 4; k++) {
      put(g, x0 - k, y0 + (k >> 1), BONE);
      put(g, x0 + 4 + k, y0 + (k >> 1), BONE);
    }
  }

  // rolling terraced fields, far to near, with contour rows
  for (let i = 0; i < 3; i++) {
    const X0 = sft(g, 0.5 + 0.3 * i);
    const style = [[ACCENT, MID, 0.45], [MID, BG, 0.7], [DEEP, BG, 0.75]][i];
    for (let x = 0; x < gw; x++) {
      const X = x + X0;
      const top = sh * (0.5 + 0.1 * i) - sh * 0.08 * (Math.sin(X * 0.009 + i * 1.7) * 0.6 + Math.sin(X * 0.021 + i) * 0.3);
      fill(g, x, top, sh, style[0], style[1], style[2], style[2], 1);
      fill(g, x, top, top + 1.5, BONE, -1, 0.55, 0.55, 1);
      const y0 = Math.ceil(top);
      for (let y = y0 + 6; y < sh; y += 7 + i * 2) if (0.4 > th(x, y)) put(g, x, y, BONE);
    }
  }
  for (let x = 0; x < gw; x++) {
    const y = groundTop(1, x, g);
    fill(g, x, y, sh, DEEP, DEEP, 1, 1, 1);
    fill(g, x, y, y + 5, ACCENT, -1, 0.7, 0.1, 5);
  }
}

const FNS = [coast, hills, mountain, city, horizon];
export const paintScene = (k: number, g: Grid) => {
  g.buf.fill(BG);
  FNS[k](g);
};

/** The path: one sleek ribbon that rides the foreground of whichever world is on screen. */
export function ribbon(g: Grid, cam: number) {
  const { gw, t } = g;
  const i = Math.min(SCENE_COUNT - 2, Math.floor(cam));
  const f = smooth(sat(cam - i));
  const fin = smooth(sat(cam - 3));
  const xT = Math.floor(gw * 0.34);
  let yT = 0;
  for (let x = 0; x < gw; x++) {
    const a = groundTop(i, x, g);
    const y = Math.round(a + (groundTop(i + 1, x, g) - a) * f) - 2;
    const tone = 1 + (sat(2.4 * (1 - Math.abs((x / gw) * 2 - 1))) - 1) * fin;
    const rows = fin < 0.5 ? [-1, 0] : [0];
    for (const dy of rows) if (tone > th(x, y + dy)) put(g, x, y + dy, BONE);
    if (((Math.floor((x - t * 14) / 5) & 1) === 0) && tone > th(x, y + 3)) put(g, x, y + 3, ACCENT);
    if (x === xT) yT = y;
  }
  if (fin < 0.85) {
    const cy = yT - 5;
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.6) put(g, xT + dx, cy + dy, d <= 1.9 ? ACCENT : BONE);
      }
  }
}
