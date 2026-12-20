"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { EMAIL, type TeamMember } from "./stops";

const GLASS = "backdrop-blur-md bg-[#0B0B0C]/65 border border-[#EAE6DF]/15 rounded-2xl";

const QA = [
  {
    q: "What does Niro mean?",
    a: "Niro means path or route in Chorotega, an indigenous language of Costa Rica. It is how we think about software: a clear way from where a team is to where it needs to be.",
  },
  {
    q: "What are you building?",
    a: "Two products today. samehere is a transparent multisig treasury for communities on Stellar. Waytern is a campaign sponsorship marketplace built on Stellar.",
  },
  {
    q: "Do you take advisory work?",
    a: "Yes. We advise founding teams on architecture, product direction and technical strategy, from a focused review to ongoing counsel. Write to us with a few lines about where you are.",
  },
];

function HelloCard() {
  const [open, setOpen] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const [note, setNote] = useState("");
  const emailRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = (msg: string) => {
    setNote(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(""), 2200);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      say("Copied");
    } catch {
      const el = emailRef.current;
      if (el) {
        const r = document.createRange();
        r.selectNodeContents(el);
        const s = window.getSelection();
        s?.removeAllRanges();
        s?.addRange(r);
      }
      say("Selected, press copy");
    }
  };
  const pick = (i: number) => {
    setLast(i);
    setOpen(open === i ? null : i);
  };

  return (
    <section aria-label="Say hello" className={`${GLASS} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <Image src="/niro-favicon-dark-tile.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-[10px]" />
        <h2 className="m-0 text-[22px] font-light tracking-[-0.015em]">
          Say <em className="text-[1.06em]">hello</em>
        </h2>
      </div>
      <p className="m-0 mt-4 text-[15px] leading-[1.6] text-muted">
        Ask about Niro, or write to{" "}
        <button
          ref={emailRef}
          type="button"
          onClick={copy}
          aria-label={`Copy email address ${EMAIL}`}
          className="cursor-pointer border-0 border-b border-[#EAE6DF]/35 bg-transparent p-0 text-[15px] font-normal text-bone transition-colors duration-500 hover:border-accent"
        >
          {EMAIL}
        </button>
        <span role="status" aria-live="polite" className={`ml-2 text-[12.5px] text-muted transition-opacity duration-700 ${note ? "opacity-100" : "opacity-0"}`}>
          {note}
        </span>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {QA.map((item, i) => (
          <button
            key={item.q}
            type="button"
            onClick={() => pick(i)}
            aria-expanded={open === i}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] font-normal transition-colors duration-500 ${open === i ? "border-[#EAE6DF]/50 bg-[#EAE6DF]/10 text-bone" : "border-[#EAE6DF]/20 text-muted hover:border-[#EAE6DF]/45 hover:text-bone"}`}
          >
            {item.q}
          </button>
        ))}
      </div>
      <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-slow ${open === null ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}>
        <div className="overflow-hidden">
          <p key={last} className="m-0 pt-4 text-[14.5px] leading-[1.6] text-bone/90 [animation:fade-up_500ms_both]">
            {QA[last].a}
          </p>
        </div>
      </div>
    </section>
  );
}

function Avatar({ m }: { m: TeamMember }) {
  return (
    <div className="relative grid h-11 w-11 flex-none place-items-center overflow-hidden rounded-full border border-[#EAE6DF]/20 bg-[#EAE6DF]/10 text-[14px] font-normal tracking-[0.04em] text-bone">
      {m.photo ? (
        <Image src={m.photo} alt={`Portrait of ${m.name}`} fill sizes="44px" className="object-cover grayscale" />
      ) : (
        <span aria-hidden="true">{m.initials}</span>
      )}
    </div>
  );
}

function TeamCard({ m, active, i }: { m: TeamMember; active: boolean; i: number }) {
  const body = (
    <>
      <Avatar m={m} />
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-normal leading-tight text-bone">
          {m.name}
          {m.href && <span aria-hidden="true" className="ml-1 text-[0.85em] text-muted">↗</span>}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-tight text-muted">{m.role}</span>
      </span>
    </>
  );
  const cls = `${GLASS} flex items-center gap-3 px-3.5 py-3 transition-[opacity,transform,border-color] duration-700 ease-slow ${active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`;
  const style = { transitionDelay: active ? `${450 + i * 110}ms` : "0ms" };
  return m.href ? (
    <a href={m.href} target="_blank" rel="noopener noreferrer" className={`${cls} hover:border-[#EAE6DF]/40`} style={style}>
      {body}
    </a>
  ) : (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}

/** The final grounded scene: hello card on the left, team stack on the right, footer mark below. */
export default function HelloScene({ active, team }: { active: boolean; team: TeamMember[] }) {
  return (
    <div
      inert={!active}
      aria-hidden={!active}
      data-scroll
      className={`absolute inset-x-0 bottom-[60px] top-[72px] z-10 flex touch-pan-y flex-col gap-6 overflow-y-auto overscroll-contain px-5 pb-6 lg:pointer-events-none lg:inset-0 lg:block lg:overflow-visible lg:p-0 ${active ? "visible" : "invisible"}`}
      style={{ transition: `visibility 0s linear ${active ? "0s" : "0.8s"}` }}
    >
      <div
        className={`transition-[opacity,transform] duration-700 ease-slow lg:pointer-events-auto lg:absolute lg:bottom-[clamp(96px,15vh,150px)] lg:left-[clamp(284px,24vw,360px)] lg:w-[min(440px,34vw)] ${active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
        style={{ transitionDelay: active ? "350ms" : "0ms" }}
      >
        <HelloCard />
      </div>
      <div className="flex flex-col gap-2.5 lg:pointer-events-auto lg:absolute lg:bottom-[clamp(96px,15vh,150px)] lg:right-[var(--pad)] lg:w-[min(330px,26vw)]">
        {team.map((m, i) => (
          <TeamCard key={m.slug} m={m} active={active} i={i} />
        ))}
      </div>
      <div
        className={`flex flex-col items-center gap-1.5 pb-2 text-center transition-opacity duration-1000 lg:absolute lg:inset-x-0 lg:bottom-6 lg:pb-0 ${active ? "opacity-100" : "opacity-0"}`}
        style={{ transitionDelay: active ? "700ms" : "0ms" }}
      >
        <Image src="/niro-wordmark-bone.svg" alt="niro" width={374} height={156} className="h-5 w-auto opacity-90" />
        <p className="m-0 text-[12px] text-muted">© 2026 Niro Studio</p>
      </div>
    </div>
  );
}
