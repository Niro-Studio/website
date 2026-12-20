"use client";

import Image from "next/image";
import { EMAIL, type TeamMember } from "./stops";

const GLASS = "backdrop-blur-md bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] border border-[#EAE6DF]/15 rounded-2xl";

function Avatar({ m }: { m: TeamMember }) {
  return (
    <div className="relative grid h-16 w-16 flex-none place-items-center overflow-hidden rounded-full border border-[#EAE6DF]/25 bg-[#EAE6DF]/10 text-[20px] font-normal tracking-[0.04em] text-bone">
      {m.photo ? (
        <Image src={m.photo} alt={`Portrait of ${m.name}`} fill sizes="64px" className="object-cover grayscale" />
      ) : (
        <span aria-hidden="true">{m.initials}</span>
      )}
    </div>
  );
}

function Card({ m, active, i }: { m: TeamMember; active: boolean; i: number }) {
  const first = m.name.split(" ")[0];
  const contacts = [
    ...m.links,
    { label: "Email", href: `mailto:${EMAIL}?subject=${encodeURIComponent(`For ${first}`)}` },
  ];
  return (
    <article
      className={`${GLASS} flex flex-col p-5 transition-[opacity,transform] duration-700 ease-slow sm:p-6 ${active ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`}
      style={{ transitionDelay: active ? `${300 + i * 120}ms` : "0ms" }}
    >
      <div className="flex items-center gap-4">
        <Avatar m={m} />
        <div className="min-w-0">
          <h3 className="m-0 text-[20px] font-light leading-tight tracking-[-0.01em] text-bone">{m.name}</h3>
          <p className="m-0 mt-1 text-[13px] leading-snug text-muted">{m.role}</p>
        </div>
      </div>
      <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#EAE6DF]/20 px-3 py-0.5 text-[12px] text-muted">
        <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-accent" />
        {m.place}
      </span>
      <p className="m-0 mt-4 text-[15px] leading-[1.6] text-bone/90">{m.brief}</p>
      <ul className="m-0 mt-5 flex list-none flex-col border-t border-[#EAE6DF]/15 p-0">
        {contacts.map((c) => (
          <li key={c.label} className="border-b border-[#EAE6DF]/10 last:border-b-0">
            <a
              href={c.href}
              {...(c.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              aria-label={`${m.name}: ${c.label}`}
              className="group flex items-center justify-between py-2.5 text-[14px] text-bone transition-colors duration-500 hover:text-bone"
            >
              <span>{c.label}</span>
              <span aria-hidden="true" className="text-muted transition-[transform,color] duration-500 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-bone">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}

/** Team stop: a heading and three full founder cards. */
export default function TeamScene({ active, team }: { active: boolean; team: TeamMember[] }) {
  return (
    <div
      inert={!active}
      aria-hidden={!active}
      data-scroll
      className={`absolute inset-x-0 bottom-[60px] top-[72px] z-10 flex touch-pan-y flex-col gap-5 overflow-y-auto overscroll-contain px-5 pb-6 lg:pointer-events-none lg:inset-x-auto lg:bottom-[clamp(40px,7vh,72px)] lg:left-[clamp(250px,19vw,300px)] lg:right-[var(--pad)] lg:top-auto lg:overflow-visible lg:p-0 ${active ? "visible" : "invisible"}`}
      style={{ transition: `visibility 0s linear ${active ? "0s" : "0.8s"}` }}
    >
      <div
        className={`w-fit max-w-full rounded-2xl border border-white/10 bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] px-5 py-4 backdrop-blur-md transition-[opacity,transform] duration-700 ease-slow ${active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
      >
        <p className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">04 · Team</p>
        <h2 className="m-0 mt-3 text-[clamp(26px,2.5vw,38px)] font-light leading-[1.1] tracking-[-0.02em]">
          Three founders, <em className="text-[1.06em]">one path</em>.
        </h2>
        <p className="m-0 mt-2 max-w-[52ch] text-[15px] leading-[1.55] text-muted">
          A coast, a mountain and a city. Each of us writes to you directly.
        </p>
      </div>
      <div className="grid gap-4 lg:pointer-events-auto lg:grid-cols-3 lg:gap-5">
        {team.map((m, i) => (
          <Card key={m.slug} m={m} active={active} i={i} />
        ))}
      </div>
    </div>
  );
}
