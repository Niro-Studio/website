"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "./Icons";
import { useLang } from "./i18n";
import ProjectArt from "./ProjectArt";
import VaultDemo from "./VaultDemo";
import type { Project } from "./stops";

/** Full write-up of a product: logo, explanation, how it works, facts and links. */
export default function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { ui } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lastFocus.current?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;
  const p = project;
  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center p-0 sm:p-6 lg:p-10"
      style={{ background: "color-mix(in srgb, var(--bg) 82%, transparent)", backdropFilter: "blur(10px)" }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        data-scroll
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-full w-full max-w-[1080px] touch-pan-y flex-col overflow-y-auto overscroll-contain border border-[#EAE6DF]/20 bg-[color-mix(in_srgb,var(--bg)_94%,#000)] [animation:fade-up_500ms_both] sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={ui.close}
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-[#EAE6DF]/25 bg-transparent text-bone transition-colors duration-500 hover:border-[#EAE6DF]/60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>

        <div className="relative h-[180px] flex-none border-b border-[#EAE6DF]/10 sm:h-[240px]">
          <ProjectArt id={p.id} />
        </div>

        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-14 lg:p-14">
          <header className="flex flex-col items-start gap-5">
            <Image
              src={p.logo.src}
              alt={p.logo.withName ? p.name : ""}
              width={p.logo.w}
              height={p.logo.h}
              priority
              className={p.logo.withName ? "h-14 w-auto" : "h-14 w-auto"}
            />
            <h2 id="project-title" className={p.logo.withName ? "sr-only" : "m-0 text-[clamp(34px,4vw,48px)] font-light leading-none tracking-[-0.02em]"}>
              {p.name}
            </h2>
            <p className="m-0 text-[18px] leading-[1.4] text-bone">
              <em className="text-[1.06em]">{p.tagline}</em>
            </p>
            {p.badge && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EAE6DF]/25 px-3.5 py-1.5 text-[13px] text-bone">
                <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-accent" />
                {p.badge}
              </span>
            )}
            <ul className="m-0 mt-2 flex list-none flex-wrap gap-2.5 p-0">
              {p.links.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] transition-colors duration-500 ${i === 0 ? "border-[#EAE6DF] bg-[#EAE6DF] text-[#0B0B0C] hover:bg-transparent hover:text-bone" : "border-[#EAE6DF]/30 text-bone hover:border-[#EAE6DF]/70"}`}
                  >
                    {l.label} <ArrowUpRight size={13} />
                    <span className="sr-only">{ui.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </header>

          <div className="flex flex-col gap-9">
            <p className="m-0 max-w-[60ch] text-[17px] leading-[1.65] text-bone">{p.summary}</p>
            <section>
              <h3 className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">{ui.problem}</h3>
              <p className="m-0 mt-3 max-w-[60ch] text-[15.5px] leading-[1.65] text-muted">{p.problem}</p>
            </section>
            <section>
              <h3 className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">{ui.how}</h3>
              <ol className="m-0 mt-4 flex list-none flex-col gap-4 p-0">
                {p.steps.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[28px_1fr] gap-3">
                    <span className="pt-0.5 text-[12px] tabular-nums tracking-[0.1em] text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block text-[16px] text-bone">{s.title}</span>
                      <span className="mt-1 block max-w-[58ch] text-[14.5px] leading-[1.6] text-muted">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
            {p.id === "samehere" && <VaultDemo />}
            <section>
              <h3 className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">{ui.glance}</h3>
              <dl className="m-0 mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-[150px_1fr]">
                {p.facts.map((f) => (
                  <div key={f.label} className="contents">
                    <dt className="text-[13px] text-muted">{f.label}</dt>
                    <dd className="m-0 text-[14.5px] leading-[1.55] text-bone">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
