"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Full-bleed photograph with gentle parallax: the image moves slower than the page and
 * scales 1.0 to 1.06 on scroll, and tilts very slightly toward the pointer or finger.
 */
export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const photo = photoRef.current;
    const headline = headlineRef.current;
    if (!hero || !photo || !headline) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let px = 0,
      py = 0,
      tx = 0,
      ty = 0,
      sy = 0,
      raf = 0,
      visible = true,
      ticking = false;

    const apply = () => {
      const vh = window.innerHeight;
      const p = clamp(sy / vh, 0, 1);
      const scale = 1 + 0.06 * p;
      const shift = sy * 0.28;
      photo.style.transform = `translate3d(${(-px * 14).toFixed(2)}px, ${(shift - py * 10).toFixed(2)}px, 0) perspective(1400px) rotateX(${(py * -0.5).toFixed(3)}deg) rotateY(${(px * 0.7).toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      headline.style.transform = `translate3d(0, ${(sy * 0.1).toFixed(1)}px, 0)`;
    };
    const loop = () => {
      raf = 0;
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      apply();
      if (visible && (Math.abs(tx - px) > 0.0008 || Math.abs(ty - py) > 0.0008)) {
        raf = requestAnimationFrame(loop);
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const aim = (x: number, y: number) => {
      tx = clamp((x / window.innerWidth) * 2 - 1, -1, 1);
      ty = clamp((y / window.innerHeight) * 2 - 1, -1, 1);
      kick();
    };
    const rest = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && sy < window.innerHeight) aim(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent) => aim(e.touches[0].clientX, e.touches[0].clientY);
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        sy = window.scrollY;
        if (sy < window.innerHeight * 1.2) apply();
      });
    };

    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
    });
    io.observe(hero);
    sy = window.scrollY;
    apply();

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    hero.addEventListener("touchstart", onTouch, { passive: true });
    hero.addEventListener("touchmove", onTouch, { passive: true });
    hero.addEventListener("touchend", rest, { passive: true });
    hero.addEventListener("touchcancel", rest, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", rest);
      hero.removeEventListener("touchstart", onTouch);
      hero.removeEventListener("touchmove", onTouch);
      hero.removeEventListener("touchend", rest);
      hero.removeEventListener("touchcancel", rest);
    };
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-label="Introduction"
      className="relative flex h-svh min-h-[560px] items-end overflow-hidden bg-ink"
    >
      <div
        ref={photoRef}
        aria-hidden="true"
        className="absolute -inset-x-[3%] -inset-y-[5%] origin-[50%_40%] will-change-transform"
        style={{
          background:
            "radial-gradient(90% 70% at 70% 30%, #1e3f35 0, #132922 45%, #0b0b0c 100%)",
        }}
      >
        <Image
          src="/hero.jpg"
          alt=""
          fill
          priority
          sizes="106vw"
          quality={85}
          className="hero-photo-img object-cover object-[50%_45%] [filter:saturate(.82)_contrast(1.04)_brightness(.98)]"
        />
      </div>
      <div aria-hidden="true" className="hero-shade pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-vignette pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-grain pointer-events-none absolute inset-0" />
      <h1
        ref={headlineRef}
        className="relative z-[2] m-0 max-w-[21em] px-[var(--pad)] pb-[clamp(48px,11vh,120px)] text-[clamp(30px,4.7vw,70px)] font-light leading-[1.12] tracking-[-0.025em] text-balance will-change-transform [text-shadow:0_1px_40px_rgb(11_11_12/0.45)]"
      >
        We design and build centralized and decentralized systems, and advise the{" "}
        <em className="text-[1.06em]">teams</em> behind them.
      </h1>
    </section>
  );
}
