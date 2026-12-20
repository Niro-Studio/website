"use client";

import { useEffect, useRef } from "react";

const TEXT =
  "We believe good software is *quiet*. It holds its shape under load, keeps its promises, and is easy to live with. Whether it runs on a server or on a protocol, we build it to last.";

const TOKENS = TEXT.split(/\s+/).map((raw) => ({
  word: raw.replace(/\*/g, ""),
  italic: raw.includes("*"),
}));

const DIM = [110, 107, 102]; // #6E6B66
const LIT = [234, 230, 223]; // #EAE6DF

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Sticky statement whose words light up from stone to bone as the section scrolls. */
export default function Statement() {
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const words = wordRefs.current.filter((w): w is HTMLSpanElement => !!w);
    if (!stage || !words.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let prog = 0,
      target = 0,
      raf = 0,
      ticking = false;

    const paint = (p: number) => {
      const n = words.length;
      const pos = p * (n + 3) - 1.5;
      words.forEach((w, i) => {
        let k = clamp(pos - i + 1, 0, 1);
        k = k * k * (3 - 2 * k);
        const c = DIM.map((d, j) => Math.round(d + (LIT[j] - d) * k));
        w.style.color = `rgb(${c[0]},${c[1]},${c[2]})`;
      });
    };
    const ease = () => {
      raf = 0;
      prog += (target - prog) * 0.07;
      if (Math.abs(target - prog) < 0.0008) prog = target;
      paint(prog);
      if (prog !== target) raf = requestAnimationFrame(ease);
    };
    const measure = () => {
      ticking = false;
      const vh = window.innerHeight;
      const r = stage.getBoundingClientRect();
      target = reduce ? 1 : clamp(-r.top / ((r.height - vh) * 0.85), 0, 1);
      if (reduce) {
        prog = 1;
        paint(1);
      } else if (!raf) {
        raf = requestAnimationFrame(ease);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    };

    paint(reduce ? 1 : 0);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={stageRef} className="h-[240vh] border-t border-hair">
      <div className="sticky top-0 flex h-svh items-center px-[var(--pad)]">
        <p className="m-0 max-w-[21em] text-[clamp(26px,3.9vw,56px)] font-light leading-[1.2] tracking-[-0.022em] text-pretty">
          {TOKENS.map((t, i) => {
            const span = (
              <span
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className="text-stone"
              >
                {t.word}
              </span>
            );
            return (
              <span key={i}>
                {t.italic ? <em className="text-[1.06em]">{span}</em> : span}
                {i < TOKENS.length - 1 ? " " : ""}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
}
