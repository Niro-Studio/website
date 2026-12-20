"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAmbient } from "./audio";
import DotField from "./DotField";
import { Hint, IndexNav, MobileSwitcher, TopBar } from "./Hud";
import Panels from "./Panels";
import ProjectModal from "./ProjectModal";
import { cssBg, mixPalette, type RGB } from "./palette";
import { useContent } from "./i18n";
import { LAST } from "./stops";
import { useReducedMotion } from "./useReducedMotion";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * A single 100vh stage. Wheel, swipe, arrow keys and the index move the camera between
 * stops; the halftone field, ambient tint, panels and final landscape follow it.
 */
export default function Stage() {
  const reduce = useReducedMotion();
  const { projects } = useContent();
  const ambient = useAmbient();
  const { chime, follow } = ambient;
  const stageRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const camRef = useRef(0);
  const indexRef = useRef(0);
  const kickRef = useRef<() => void>(() => {});
  const lockRef = useRef({ until: 0, locked: false, last: 0, acc: 0 });
  const [index, setIndex] = useState(0);
  const [navigated, setNavigated] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const modalRef = useRef(false);
  const openProject = useCallback((id: string | null) => {
    modalRef.current = id !== null;
    setProjectId(id);
  }, []);

  const go = useCallback(
    (to: number) => {
      const next = clamp(to, 0, LAST);
      if (next === indexRef.current) return;
      indexRef.current = next;
      setIndex(next);
      setNavigated(true);
      chime(next);
      kickRef.current();
    },
    [chime],
  );

  /* Camera: ease the float position toward the current stop. */
  useEffect(() => {
    const el = stageRef.current;
    const pal: RGB[] = [];
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = indexRef.current;
      const diff = target - camRef.current;
      if (reduce || Math.abs(diff) < 0.0005) {
        camRef.current = target;
      } else {
        camRef.current += diff * (1 - Math.exp(-dt * 3.4));
        raf = requestAnimationFrame(tick);
      }
      follow(camRef.current);
      mixPalette(camRef.current, pal);
      const bg = cssBg(pal[0]);
      el?.style.setProperty("--bg", bg);
      document.documentElement.style.setProperty("--bg", bg);
    };
    kickRef.current = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    kickRef.current();
    return () => cancelAnimationFrame(raf);
  }, [reduce, follow]);

  const toLanding = useCallback(
    (smooth = true) => {
      const el = document.getElementById("studio");
      const top = el ? el.offsetTop : window.innerHeight;
      window.scrollTo({ top, behavior: smooth && !reduce ? "smooth" : "auto" });
    },
    [reduce],
  );

  /* Scroll past the last scene: the stage UI fades as the matte-black page slides over it. */
  useEffect(() => {
    let was = window.scrollY > 2;
    const onScroll = () => {
      const y = window.scrollY;
      const p = clamp(y / window.innerHeight, 0, 1);
      document.documentElement.style.setProperty("--land", String(clamp(y / (window.innerHeight * 0.25), 0, 1)));
      follow(camRef.current, p);
      const ui = uiRef.current;
      if (ui) {
        ui.style.opacity = String(1 - clamp(p * 2.5, 0, 1));
        ui.toggleAttribute("inert", p > 0.3);
      }
      const now = y > 2;
      if (was && !now) {
        // back at the top: ignore wheel inertia so it does not skip a scene
        lockRef.current.until = performance.now() + 700;
        lockRef.current.locked = true;
        lockRef.current.acc = 0;
      }
      was = now;
    };
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [follow]);

  /* Input: wheel (with inertia lock), swipe and keyboard. */
  useEffect(() => {
    const lock = lockRef.current;
    const landed = () => window.scrollY > 2;
    const step = (dir: number) => {
      lock.until = performance.now() + 800;
      lock.locked = true;
      lock.acc = 0;
      if (dir > 0 && indexRef.current === LAST) toLanding();
      else go(indexRef.current + dir);
    };
    const onWheel = (e: WheelEvent) => {
      if (modalRef.current || landed()) return;
      e.preventDefault();
      const now = performance.now();
      if (lock.locked) {
        if (now > lock.until && now - lock.last > 120) lock.locked = false;
        else {
          lock.last = now;
          return;
        }
      }
      if (now - lock.last > 160) lock.acc = 0;
      lock.last = now;
      lock.acc += e.deltaY;
      if (Math.abs(lock.acc) > 36) step(lock.acc > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (modalRef.current || landed()) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        go(0);
      } else if (e.key === "End") {
        e.preventDefault();
        go(LAST);
      }
    };
    let startY = 0;
    let startT = 0;
    let startScroll = 0;
    let startTarget: EventTarget | null = null;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      startT = performance.now();
      startTarget = e.target;
      startScroll = window.scrollY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (modalRef.current || startScroll > 2 || landed()) return;
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 48 || performance.now() - startT > 1100) return;
      if (performance.now() < lock.until) return;
      const sc = (startTarget as HTMLElement | null)?.closest?.("[data-scroll]") as HTMLElement | null;
      if (sc) {
        const atTop = sc.scrollTop <= 0;
        const atBottom = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2;
        if (dy > 0 && !atBottom) return;
        if (dy < 0 && !atTop) return;
      }
      step(dy > 0 ? 1 : -1);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [go, toLanding]);

  return (
    <>
    <div
      ref={stageRef}
      className="fixed inset-0 touch-none overflow-hidden"
      style={{ background: "var(--bg)" }}
      inert={projectId !== null}
    >
      <DotField camRef={camRef} index={index} reduce={reduce} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] lg:hidden [background:linear-gradient(to_top,rgba(11,11,12,.88),transparent)]"
      />

      <div
        aria-hidden="true"
        className="stage-grain pointer-events-none absolute -inset-[10%] z-[5]"
      />

      <div ref={uiRef} className="absolute inset-0 z-10">
        <TopBar onGo={go} onContact={() => toLanding()} soundOn={ambient.on} onSound={ambient.toggle} />
        <IndexNav index={index} onGo={go} onContact={() => toLanding()} />
        <MobileSwitcher index={index} onGo={go} />
        <Panels index={index} onOpen={openProject} />
        <Hint visible={!navigated} />
      </div>
    </div>
    <ProjectModal project={projects.find((p) => p.id === projectId) ?? null} onClose={() => openProject(null)} />
    </>
  );
}
