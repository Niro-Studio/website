"use client";

import { useEffect, useRef, type RefObject } from "react";
import { emblem, type Out } from "./emblems";

const TAU = Math.PI * 2;
const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const COLORS = ["#EAE6DF", "#EAE6DF", "#EAE6DF", "#EAE6DF", "#EAE6DF", "#C86041"];
const ALPHAS = [0.2, 0.4, 0.62, 0.84, 1, 0.95];

/**
 * Full-screen halftone field. A staggered grid of bone dots breathes, reacts to the
 * pointer, and forms the emblem of the current stop. `camRef` holds the eased camera
 * position (0..7), so fractional values dissolve one emblem into the next.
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
      rows = 0,
      cx = 0,
      cy = 0,
      S = 600,
      desktop = true;
    let NZ = new Float32Array(0);
    let PXs = new Float32Array(0);
    let PYs = new Float32Array(0);
    let PR = new Float32Array(0);
    let PB = new Uint8Array(0);

    const ptr = { x: -999, y: -999, tx: -999, ty: -999, act: 0, last: -1e9 };
    const out: Out = { b: 0, a: 0 };
    let raf = 0;
    const t0 = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      desktop = W >= 1024;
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
        // stable per-dot noise (hash), used to dissolve emblems and place stars
        let h = (i * 374761393) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        NZ[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
      }
      cx = desktop ? W * 0.46 : W * 0.5;
      cy = desktop ? H * 0.43 : H * 0.34;
      S = desktop ? Math.min(W * 0.5, H * 0.78) : Math.min(W * 0.85, H * 0.5);
      if (reduce) frame(3);
    };

    const frame = (t: number) => {
      const cam = camRef.current ?? 0;
      const i0 = Math.min(7, Math.floor(cam));
      const f = i0 >= 7 ? 0 : cam - i0;
      const hello = smooth(sat(cam - 6));
      const e = (cell * 1.3) / S;
      const photoTop = H - hello * H * 0.64;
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
          if (y > photoTop + 4) continue;

          const breath = reduce ? 1 : 1 + 0.07 * Math.sin(t * 0.7 + x * 0.002 + y * 0.0015);
          let b = 0.05 + 0.05 * (0.5 + 0.5 * Math.sin(x * 0.0045 + t * 0.45) * Math.sin(y * 0.006 - t * 0.35));
          const u0 = (x - cx) / S;
          const v0 = (y - cy) / S;
          let eb = 0;
          let ea = 0;

          if (i0 >= 7) {
            if (nz > 0.965) eb = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.3 + nz * 600));
          } else {
            const w = smooth(sat(f * 1.5 - nz * 0.5));
            let bA = 0,
              aA = 0,
              bB = 0,
              aB = 0;
            if (w < 1) {
              const sA = 1 + 0.12 * f;
              emblem(i0, u0 / sA, (v0 + f * 0.08) / sA, t, e, out);
              bA = out.b;
              aA = out.a;
            }
            if (w > 0) {
              const k = i0 + 1;
              if (k === 7) {
                if (nz > 0.965) bB = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.3 + nz * 600));
              } else {
                const sB = 1.12 - 0.12 * f;
                emblem(k, u0 / sB, (v0 - (1 - f) * 0.08) / sB, t, e, out);
                bB = out.b;
                aB = out.a;
              }
            }
            eb = bA * (1 - w) + bB * w;
            ea = aA * (1 - w) + aB * w;
          }
          if (eb > b) b = eb;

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
          if (hello > 0.01) {
            const band = 70;
            const q = (y - (photoTop - band)) / band;
            if (q > 0 && q < 1) b += 0.55 * q * q * hello;
          }

          if (b > 1) b = 1;
          if (b < 0.02) continue;
          const rad = cell * 0.5 * Math.sqrt(b) * breath;
          if (rad < 0.35) continue;
          PXs[n] = x;
          PYs[n] = y;
          PR[n] = rad;
          PB[n] = ea > 0.45 && eb > 0.25 ? 5 : b < 0.12 ? 0 : b < 0.3 ? 1 : b < 0.55 ? 2 : b < 0.8 ? 3 : 4;
          n++;
        }
      }

      ctx.clearRect(0, 0, W, H);
      for (let q = 0; q < 6; q++) {
        ctx.fillStyle = COLORS[q];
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
      frame(t + 3);
    };

    const aim = (x: number, y: number) => {
      if (ptr.act < 0.01) {
        ptr.x = x;
        ptr.y = y;
      }
      ptr.tx = x;
      ptr.ty = y;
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
