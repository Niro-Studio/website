/**
 * Center-stage silhouettes for the halftone field.
 * Each emblem returns a brightness (0..1) and an accent weight for a point (u, v) in
 * emblem space: origin at the center, y pointing down, roughly -0.5..0.5 across.
 */
export type Out = { b: number; a: number };

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Soft coverage from a signed distance with edge softness e. */
const cov = (d: number, e: number) => sat(0.5 - d / e);

function sdBox(x: number, y: number, hx: number, hy: number) {
  const dx = Math.abs(x) - hx;
  const dy = Math.abs(y) - hy;
  return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
}
function sdSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = sat((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

/* Winding path used by the About stop (footsteps along a calm S curve). */
const PATH_N = 48;
const PX = new Float32Array(PATH_N);
const PY = new Float32Array(PATH_N);
for (let i = 0; i < PATH_N; i++) {
  const s = i / (PATH_N - 1);
  PX[i] = 0.3 * Math.sin(s * 5.2 + 0.5) * (0.55 + 0.45 * s);
  PY[i] = -0.46 + 0.92 * s;
}

/* Decentralized network nodes, recomputed once per frame. */
const NODE_BASE: [number, number][] = [
  [-0.36, -0.2], [0, -0.4], [0.36, -0.2], [0.36, 0.22], [0, 0.42], [-0.36, 0.22], [0, 0],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 0], [6, 2], [6, 4],
];
const NX = new Float32Array(7);
const NY = new Float32Array(7);
let nodeT = -1;
function updateNodes(t: number) {
  if (t === nodeT) return;
  nodeT = t;
  for (let i = 0; i < 7; i++) {
    NX[i] = NODE_BASE[i][0] + 0.02 * Math.sin(t * 0.6 + i * 1.7);
    NY[i] = NODE_BASE[i][1] + 0.02 * Math.cos(t * 0.5 + i * 2.1);
  }
}

export function emblem(k: number, u: number, v: number, t: number, e: number, out: Out) {
  out.b = 0;
  out.a = 0;
  switch (k) {
    case 0: {
      // Carved square "o" above a winding path, over layered topographic ridges.
      const cy = -0.2 + Math.sin(t * 0.5) * 0.012;
      const dMark = Math.max(sdBox(u, v - cy, 0.3, 0.3), -(Math.hypot(u, v - cy) - 0.2));
      let b = cov(dMark, e);
      const edge = 1 - sat((Math.abs(u) - 0.55) / 0.55);
      for (let i = 0; i < 4; i++) {
        const y =
          0.3 + i * 0.115 + 0.06 * Math.sin(u * 3.4 + i * 1.9 + t * 0.18) + 0.03 * Math.sin(u * 8.1 - i * 2.3 + t * 0.1);
        const line = cov(Math.abs(v - y) * 0.8 - 0.006, e * 1.2) * (0.78 - i * 0.15) * edge;
        if (line > b) b = line;
        if (v > y && 0.09 * edge > b) b = 0.09 * edge;
      }
      if (v > 0.12) {
        const q = v - 0.12;
        const pu = 0.2 * Math.sin(q * 7) * q * 2.2;
        const w = 0.008 + q * 0.06;
        const pb = cov(Math.abs(u - pu) - w, e) * sat(q * 8);
        if (pb > 0.05) {
          out.a = pb;
          if (pb * 0.95 > b) b = pb * 0.95;
        }
      }
      out.b = b;
      return;
    }
    case 1: {
      // samehere: a vault of keys. Ring, central seat and three signers.
      const r = 0.4;
      const rr = Math.hypot(u, v);
      let b = cov(Math.abs(rr - r) - 0.008, e * 1.1) * 0.7;
      b = Math.max(b, cov(Math.abs(rr - r * 0.5) - 0.006, e) * 0.28);
      b = Math.max(b, cov(rr - 0.1, e));
      for (let j = 0; j < 3; j++) {
        const ang = -Math.PI / 2 + j * 2.0944 + t * 0.05;
        const nx = Math.cos(ang) * r;
        const ny = Math.sin(ang) * r;
        b = Math.max(b, cov(Math.hypot(u - nx, v - ny) - 0.065, e));
        b = Math.max(b, cov(sdSeg(u, v, 0, 0, nx, ny) - 0.005, e) * 0.5);
      }
      out.b = b;
      return;
    }
    case 2: {
      // Waytern: an arch that connects a campaign to its sponsors.
      const cy = 0.12;
      const rr = Math.hypot(u, v - cy);
      let b = 0;
      if (v < cy) {
        b = cov(Math.abs(rr - 0.38) - 0.016, e) * sat((cy - v) / e + 0.3);
        b = Math.max(b, cov(Math.abs(rr - 0.24) - 0.008, e) * 0.35 * sat((cy - v) / e));
      }
      b = Math.max(b, cov(sdBox(u, v - cy, 0.52, 0.012), e) * 0.85);
      b = Math.max(b, cov(sdSeg(u, v, 0, -0.365, 0, cy - 0.38) - 0.006, e) * 0.6);
      const apex = cov(Math.hypot(u, v + 0.43) - 0.055, e);
      if (apex > 0.05) out.a = apex;
      b = Math.max(b, apex);
      b = Math.max(b, cov(Math.hypot(u - 0.38, v - cy - 0.1) - 0.032, e));
      b = Math.max(b, cov(Math.hypot(u + 0.38, v - cy - 0.1) - 0.032, e));
      out.b = b;
      return;
    }
    case 3: {
      // Centralized Systems: three stacked layers with indicator lights.
      let b = 0;
      for (let j = -1; j <= 1; j++) {
        const cyj = j * 0.3;
        const d = sdBox(u, v - cyj, 0.44, 0.095);
        b = Math.max(b, cov(Math.abs(d) - 0.01, e));
        b = Math.max(b, cov(d, e) * 0.12);
        const pulse = 0.55 + 0.45 * Math.sin(t * 2 + j * 1.7);
        b = Math.max(b, cov(Math.hypot(u + 0.34, v - cyj) - 0.022, e) * pulse);
        b = Math.max(b, cov(Math.hypot(u + 0.27, v - cyj) - 0.016, e) * 0.5);
        b = Math.max(b, cov(sdBox(u - 0.12, v - cyj, 0.2, 0.012), e) * 0.6);
      }
      out.b = b;
      return;
    }
    case 4: {
      // Decentralized Systems: a small mesh of peers.
      updateNodes(t);
      let b = 0;
      for (let i = 0; i < EDGES.length; i++) {
        const [p, q] = EDGES[i];
        b = Math.max(b, cov(sdSeg(u, v, NX[p], NY[p], NX[q], NY[q]) - 0.005, e) * 0.5);
      }
      for (let i = 0; i < 7; i++) {
        b = Math.max(b, cov(Math.hypot(u - NX[i], v - NY[i]) - (i === 6 ? 0.075 : 0.06), e));
      }
      out.b = b;
      return;
    }
    case 5: {
      // Advisory: a compass whose needle points the way.
      const rr = Math.hypot(u, v);
      let b = cov(Math.abs(rr - 0.4) - 0.01, e) * 0.8;
      b = Math.max(b, cov(Math.abs(rr - 0.28) - 0.006, e) * 0.3);
      b = Math.max(b, cov(sdBox(u, v + 0.4, 0.012, 0.035), e));
      b = Math.max(b, cov(sdBox(u, v - 0.4, 0.012, 0.035), e) * 0.6);
      b = Math.max(b, cov(sdBox(u + 0.4, v, 0.035, 0.012), e) * 0.6);
      b = Math.max(b, cov(sdBox(u - 0.4, v, 0.035, 0.012), e) * 0.6);
      const ang = 0.6 + 0.12 * Math.sin(t * 0.4);
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const ru = u * c + v * s;
      const rv = -u * s + v * c;
      const n = Math.abs(ru) / 0.07 + Math.abs(rv) / 0.3 - 1;
      const needle = cov(n * 0.07 * 0.9, e);
      if (needle > 0.02) {
        if (rv < 0) {
          out.a = needle;
          b = Math.max(b, needle);
        } else {
          b = Math.max(b, needle * 0.55);
        }
      }
      out.b = b;
      return;
    }
    case 6: {
      // About: footsteps along a path.
      let best = 9;
      let bi = 0;
      for (let i = 0; i < PATH_N; i++) {
        const d = Math.hypot(u - PX[i], v - PY[i]);
        if (d < best) {
          best = d;
          bi = i;
        }
      }
      const step = bi % 6 === 0;
      let b = cov(best - 0.007, e) * 0.28;
      if (step) b = Math.max(b, cov(best - 0.03, e));
      const head = (((t * 0.07) % 1) + 1) % 1;
      const dh = Math.abs(bi / (PATH_N - 1) - head);
      const glow = sat(1 - Math.min(dh, 1 - dh) * 9);
      if (glow > 0.05 && b > 0.05) {
        out.a = glow;
        b = Math.max(b, glow * 0.9);
      }
      out.b = b;
      return;
    }
    default:
      return;
  }
}
