"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Fixed header. Once the page scrolls past the hero, a dark gradient scrim with a light
 * blur fades in so the logo and link never collide with text scrolling underneath.
 */
export default function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const hero = document.getElementById("hero");
      const limit = hero ? hero.offsetHeight - 120 : window.innerHeight * 0.85;
      el.dataset.scrolled = window.scrollY > limit ? "true" : "false";
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="group pointer-events-none fixed inset-x-0 top-0 z-20"
    >
      <div
        aria-hidden="true"
        className="nav-scrim absolute inset-x-0 top-0 h-[132px] opacity-0 transition-opacity duration-700 ease-out group-data-[scrolled=true]:opacity-100"
      />
      <div className="relative flex items-center justify-between px-[var(--pad)] py-7">
        <a
          href="#top"
          aria-label="Niro, top of page"
          className="pointer-events-auto inline-flex transition-opacity duration-700 hover:opacity-70"
        >
          <Image
            src="/niro-wordmark-bone.svg"
            alt=""
            width={374}
            height={156}
            priority
            className="block h-[26px] w-auto"
          />
        </a>
        <a
          href="#contact"
          className="pointer-events-auto relative pb-[3px] text-[15px] tracking-[0.02em] text-bone after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-bone after:opacity-25 after:transition-opacity after:duration-700 hover:after:opacity-90"
        >
          Contact
        </a>
      </div>
    </header>
  );
}
