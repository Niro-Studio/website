"use client";

import { useEffect, useRef, type RefObject } from "react";
import { mixPalette, type RGB } from "./palette";
import { paintScene, ribbon, SCENE_COUNT, th, type Grid } from "./scenes";

const CELL = 3;
const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);

const pack = (c: RGB) => (255 << 24) | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0]);

/** Distance from a point to an axis-aligned rectangle (0 inside). */
function rectDist(x: number, y: number, x0: number, y0: number, x1: number, y1: number) {
  const dx = Math.max(x0 - x, 0, x - x1);
  const dy = Math.max(y0 - y, 0, y - y1);
  return Math.hypot(dx, dy);
}

/**
 * Full-screen flat 2D scene. A low-resolution pixel buffer is painted with dithered
 * landscapes, scaled up with crisp edges, and recoloured by the palette of the current
 * stop. `camRef` is the eased camera (0..3): fractional values dissolve one world into
 * the next while the palette crossfades.
 */
export default function DotField({
  camRef,
  index,
  reduce,
}: {
  camRef: RefObject<number>;
  index: number;
  reduce: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const off = document.createElement("canvas");
    const octx = off.getContext("2d");
    if (!octx) return;

    let W = 0,
      H = 0,
      dpr = 1,
      gw = 0,
      gh = 0,
      sh = 0;
    let img: ImageData = octx.createImageData(1, 1);
    let u32 = new Uint32Array(img.data.buffer);
    let NZ = new Float32Array(0);
    let mL = new Float32Array(0);
    let mR = new Float32Array(0);
    const mk = (): Grid => ({ gw: 0, gh: 0, sh: 0, buf: new Uint8Array(0), t: 0, cam: 0, px: 0, surge: 0 });
    const gA = mk();
    const gB = mk();
    const gM = mk();
    const pal: RGB[] = [];
    const pal32 = new Uint32Array(5);
    const ptr = { x: -999, y: -999, tx: -999, ty: -999, act: 0, last: -1e9 };
    const par = { x: 0, tx: 0 };
    /** Pointer trail: recent positions that draw a pixel path and dither away. */
    const trail: { x: number; y: number; t: number }[] = [];
    const TRAIL_LIFE = 1.1;
    const sg = { prev: 0, v: 0, last: performance.now() };
    let raf = 0;
    const t0 = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gw = Math.ceil(W / CELL);
      gh = Math.ceil(H / CELL);
      const desktop = W >= 1024;
      // on phones the canvas is a band below the header, so the scene fills it entirely
      sh = gh;
      off.width = gw;
      off.height = gh;
      img = octx.createImageData(gw, gh);
      u32 = new Uint32Array(img.data.buffer);
      for (const g of [gA, gB, gM]) {
        g.gw = gw;
        g.gh = gh;
        g.sh = sh;
        g.buf = new Uint8Array(gw * gh);
      }
      NZ = new Float32Array(gw * gh);
      for (let i = 0; i < NZ.length; i++) {
        let h = (i * 374761393) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        NZ[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
      }

      // Clean negative space behind the chapter index and the narrative panel.
      mL = new Float32Array(gw * gh);
      mR = new Float32Array(gw * gh);
      const pad = Math.max(20, Math.min(56, W * 0.034));
            for (let y = 0; y < gh; y++)
        for (let x = 0; x < gw; x++) {
          const px = x * CELL;
          const py = y * CELL;
          if (desktop) {
            // soft elliptical falloffs: no visible box edges
            const rx = pad + 360;
            const dl = Math.hypot(px / rx, (py - H / 2) / (H * 0.38));
            mL[y * gw + x] = smooth(sat((1.25 - dl) / 0.75));
            const pw = Math.max(340, Math.min(430, W * 0.32));
            const cx = W - pad - pw / 2;
            const dr = Math.hypot((px - cx) / (pw / 2 + 210), (py - H * 0.74) / (H * 0.4));
            mR[y * gw + x] = smooth(sat((1.2 - dr) / 0.8));
          } else {
            const dr = rectDist(px, py, 0, H * 0.88, W, H);
            mR[y * gw + x] = smooth(sat(1 - dr / (H * 0.12)));
          }
        }
    };

    const frame = (t: number) => {
      const cam = Math.max(0, Math.min(SCENE_COUNT - 1, camRef.current ?? 0));
      const i0 = Math.min(SCENE_COUNT - 1, Math.floor(cam));
      const f = i0 >= SCENE_COUNT - 1 ? 0 : cam - i0;
      const w = smooth(f);
      for (const g of [gA, gB, gM]) {
        g.t = t;
        g.cam = cam;
        g.px = par.x;
        g.surge = sg.v;
      }
      paintScene(i0, gA);
      const mixing = f > 0.001;
      if (mixing) paintScene(i0 + 1, gB);

      // dissolve between worlds, sweeping left to right
      const M = gM.buf;
      const A = gA.buf;
      const B = gB.buf;
      for (let y = 0; y < gh; y++) {
        const row = y * gw;
        for (let x = 0; x < gw; x++) {
          const i = row + x;
          M[i] = mixing && NZ[i] * 0.7 + (x / gw) * 0.3 < w ? B[i] : A[i];
        }
      }

      // pointer ripple
      if (!reduce && ptr.act > 0.01) {
        const cx = ptr.x / CELL;
        const cy = ptr.y / CELL;
        const R = 26;
        const rr = ((t * 0.55) % 1) * R;
        for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(sh, Math.ceil(cy + R)); y++)
          for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(gw, Math.ceil(cx + R)); x++) {
            const d = Math.hypot(x - cx, y - cy);
            if (d > R) continue;
            const tone = ptr.act * 0.9 * Math.exp(-((d - rr) * (d - rr)) / 7) * (1 - d / R);
            if (tone > th(x, y)) M[y * gw + x] = 1;
          }
      }

      // pixel trail: a path that follows the pointer and dithers away
      if (!reduce && trail.length) {
        const now = performance.now() / 1000;
        while (trail.length && now - trail[0].t > TRAIL_LIFE) trail.shift();
        for (let k = 0; k < trail.length; k++) {
          const a = trail[k];
          const b = trail[k + 1] ?? a;
          const age = 1 - (now - a.t) / TRAIL_LIFE;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
          for (let s = 0; s < n; s++) {
            const x = Math.round(a.x + (dx * s) / n);
            const y = Math.round(a.y + (dy * s) / n);
            for (let oy = 0; oy < 2; oy++)
              for (let ox = 0; ox < 2; ox++) {
                const xx = x + ox;
                const yy = y + oy;
                if (xx < 0 || xx >= gw || yy < 0 || yy >= sh) continue;
                if (age > th(xx, yy)) M[yy * gw + xx] = age > 0.55 ? 1 : 2;
              }
          }
        }
      }

      ribbon(gM, cam);

      // negative space behind text
      for (let y = 0; y < gh; y++) {
        const row = y * gw;
        for (let x = 0; x < gw; x++) {
          const i = row + x;
          const m = Math.max(mL[i], mR[i]);
          if (m > 0.001 && (m > 0.985 || m > th(x, y))) M[i] = 0;
        }
      }

      mixPalette(cam, pal);
      for (let k = 0; k < 5; k++) pal32[k] = pack(pal[k]);
      for (let i = 0; i < M.length; i++) u32[i] = pal32[M[i]];
      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, gw, gh, 0, 0, gw * CELL * dpr, gh * CELL * dpr);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (window.scrollY > window.innerHeight * 1.05) return; // hidden behind the landing
      ptr.x += (ptr.tx - ptr.x) * 0.18;
      ptr.y += (ptr.ty - ptr.y) * 0.18;
      const target = now - ptr.last < 220 ? 1 : 0;
      ptr.act += (target - ptr.act) * (target ? 0.2 : 0.25);
      if (ptr.act < 0.02) ptr.act = 0;
      par.x += (par.tx - par.x) * 0.05;
      // sea surge follows how fast the camera is travelling between scenes
      const dtc = Math.max(1, now - sg.last) / 1000;
      const camNow = camRef.current ?? 0;
      const speed = Math.abs(camNow - sg.prev) / dtc;
      sg.prev = camNow;
      sg.last = now;
      const goal = Math.min(1, speed * 1.6 + ptr.act * 0.25);
      sg.v += (goal - sg.v) * (goal > sg.v ? 0.2 : 0.03);
      frame((now - t0) / 1000 + 3);
    };

    const aim = (cx: number, cy: number) => {
      const x = cx;
      const y = cy - canvas.getBoundingClientRect().top;
      if (ptr.act < 0.01) {
        ptr.x = x;
        ptr.y = y;
      }
      ptr.tx = x;
      ptr.ty = y;
      const gx = x / CELL;
      const gy = y / CELL;
      const lastPt = trail[trail.length - 1];
      if (!lastPt || Math.hypot(gx - lastPt.x, gy - lastPt.y) > 2.5) trail.push({ x: gx, y: gy, t: performance.now() / 1000 });
      if (trail.length > 48) trail.shift();
      par.tx = (x / W - 0.5) * 2;
      ptr.last = performance.now();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "touch") aim(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent) => aim(e.touches[0].clientX, e.touches[0].clientY);
    const onResize = () => {
      resize();
      if (reduce) frame(3);
    };

    resize();
    drawRef.current = () => frame(3);
    window.addEventListener("resize", onResize);
    if (reduce) {
      frame(3);
    } else {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      drawRef.current = null;
    };
  }, [camRef, reduce]);

  useEffect(() => {
    if (reduce) drawRef.current?.();
  }, [index, reduce]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-x-0 top-[68px] h-[calc(min(50svh,100svh-400px)-68px)] w-full [image-rendering:pixelated] lg:inset-0 lg:h-full" />;
}
