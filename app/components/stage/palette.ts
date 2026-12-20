export type RGB = [number, number, number];

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const shade = (c: RGB, k: number): RGB => [Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k)];
const tint = (c: RGB, k: number): RGB => [
  Math.round(c[0] + (255 - c[0]) * k),
  Math.round(c[1] + (255 - c[1]) * k),
  Math.round(c[2] + (255 - c[2]) * k),
];

/** Palette indices used by the pixel buffer. */
export const BG = 0;
export const BONE = 1;
export const ACCENT = 2;
export const DEEP = 3;
export const MID = 4;

function pal(bg: string, bone: string, accent: string): RGB[] {
  const b = hex(bg);
  return [b, hex(bone), hex(accent), shade(b, 0.62), tint(b, 0.14)];
}

/** One colour world per stop: ground, bone ink, accent ink, plus derived deep and mid shades. */
export const PALETTES: RGB[][] = [
  pal("#143A5C", "#F4F1EA", "#E4D2B4"), // coast: cobalt, bone, sand
  pal("#3A2F5C", "#F4F1EA", "#E8A9A0"), // craft: dusk indigo, bone, rose
  pal("#183D30", "#F4F1EA", "#9FC0AA"), // mountain: forest, bone, sage
  pal("#9A422C", "#F4F1EA", "#E8B96F"), // city: clay, bone, amber
  pal("#262933", "#F4F1EA", "#D9B88F"), // hello: warm slate, bone, sand
];

const smooth = (x: number) => x * x * (3 - 2 * x);

export function mixPalette(cam: number, out: RGB[]) {
  const n = PALETTES.length;
  const c = Math.max(0, Math.min(n - 1, cam));
  const i = Math.min(n - 2, Math.floor(c));
  const f = smooth(c - i);
  for (let k = 0; k < 5; k++) {
    const a = PALETTES[i][k];
    const b = PALETTES[i + 1][k];
    out[k] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
}

export const cssBg = (c: RGB) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;
