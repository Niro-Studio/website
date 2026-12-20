"use client";

import { useEffect, useRef, type RefObject } from "react";
import { path, scene, SCENE_COUNT, type Ctx } from "./scenes";

const TAU = Math.PI * 2;
const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const ALPHAS = [0.2, 0.4, 0.62, 0.84, 1];

/**
 * Full-screen halftone field. A staggered grid of bone dots breathes, reacts to the
 * pointer, and renders the landscape of the current stop. `camRef` holds the eased camera
 * position (0..3), so fractional values dissolve one landscape into the next.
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

    let W = 0,
      H = 0,
      cell = 13,
      cols = 0,
      rows = 0;
    let NZ = new Float32Array(0);
    let PXs = new Float32Array(0);
    let PYs = new Float32Array(0);
    let PR = new Float32Array(0);
    let PB = new Uint8Array(0);

    const ptr = { x: -999, y: -999, tx: -999, ty: -999, act: 0, last: -1e9 };
    const pout: [number, number] = [0, 0];
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    const cx = { W: 0, H: 0, t: 0, cell: 13, px: 0 } as Ctx;
    let raf = 0;
    const t0 = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 700 ? 11 : 13;
      cols = Math.ceil(W / cell) + 2;
      rows = Math.ceil(H / (cell * 0.866)) + 2;
      const n = cols * rows;
      NZ = new Float32Array(n);
      PXs = new Float32Array(n);
      PYs = new Float32Array(n);
      PR = new Float32Array(n);
      PB = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        // stable per-dot noise (hash), used to dissolve landscapes and place stars
        let h = (i * 374761393) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        NZ[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
      }
      if (reduce) frame(3);
    };

    const frame = (t: number) => {
      const cam = Math.max(0, Math.min(SCENE_COUNT - 1, camRef.current ?? 0));
      const i0 = Math.min(SCENE_COUNT - 1, Math.floor(cam));
      const f = i0 >= SCENE_COUNT - 1 ? 0 : cam - i0;
      cx.W = W;
      cx.H = H;
      cx.t = t;
      cx.cell = cell;
      cx.px = par.x;
      const pointerOn = !reduce && ptr.act > 0.01;
      const R = 170;
      let n = 0;

      for (let r = 0; r < rows; r++) {
        const y0 = r * cell * 0.866 - cell;
        const off = r & 1 ? cell * 0.5 : 0;
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          let x = c * cell + off - cell;
          let y = y0;
          const nz = NZ[idx];
          const breath = reduce ? 1 : 1 + 0.07 * Math.sin(t * 0.7 + x * 0.002 + y * 0.0015);

          // dissolve between neighbouring landscapes with per-dot noise
          const w = smooth(sat(f * 1.5 - nz * 0.5));
          let b = w < 1 ? scene(i0, x, y, nz, cx) : 0;
          if (w > 0) {
            const bB = scene(i0 + 1, x, y, nz, cx);
            b = b * (1 - w) + bB * w;
          }
          path(x, y, cam, t, cx, pout);
          b *= pout[1];
          if (pout[0] > b) b = pout[0];

          if (pointerOn) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R * R * 2) {
              const d = Math.sqrt(d2) || 1;
              const wgt = Math.exp(-d2 / (2 * (R * 0.5) * (R * 0.5))) * ptr.act;
              x += (dx / d) * wgt * 11;
              y += (dy / d) * wgt * 11;
              b += wgt * 0.3 + Math.sin(d * 0.045 - t * 4) * wgt * 0.12;
            }
          }
          if (b > 1) b = 1;
          if (b < 0.02) continue;
          const rad = cell * 0.5 * Math.sqrt(b) * breath;
          if (rad < 0.35) continue;
          PXs[n] = x;
          PYs[n] = y;
          PR[n] = rad;
          PB[n] = b < 0.12 ? 0 : b < 0.3 ? 1 : b < 0.55 ? 2 : b < 0.8 ? 3 : 4;
          n++;
        }
      }

      ctx.clearRect(0, 0, W, H);
      for (let q = 0; q < 5; q++) {
        ctx.fillStyle = "#EAE6DF";
        ctx.globalAlpha = ALPHAS[q];
        ctx.beginPath();
        for (let m = 0; m < n; m++) {
          if (PB[m] === q) {
            ctx.moveTo(PXs[m] + PR[m], PYs[m]);
            ctx.arc(PXs[m], PYs[m], PR[m], 0, TAU);
          }
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const t = (now - t0) / 1000;
      ptr.x += (ptr.tx - ptr.x) * 0.12;
      ptr.y += (ptr.ty - ptr.y) * 0.12;
      const target = now - ptr.last < 1600 ? 1 : 0;
      ptr.act += (target - ptr.act) * 0.05;
      par.x += (par.tx - par.x) * 0.05;
      par.y += (par.ty - par.y) * 0.05;
      frame(t + 3);
    };

    const aim = (x: number, y: number) => {
      if (ptr.act < 0.01) {
        ptr.x = x;
        ptr.y = y;
      }
      ptr.tx = x;
      ptr.ty = y;
      par.tx = (x / W - 0.5) * 2;
      par.ty = (y / H - 0.5) * 2;
      ptr.last = performance.now();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "touch") aim(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent) => aim(e.touches[0].clientX, e.touches[0].clientY);

    resize();
    drawRef.current = () => frame(3);
    window.addEventListener("resize", resize);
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
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      drawRef.current = null;
    };
  }, [camRef, reduce]);

  useEffect(() => {
    if (reduce) drawRef.current?.();
  }, [index, reduce]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
