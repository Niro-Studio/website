"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { EMAIL, type TeamMember } from "./stops";

const QA = [
  {
    q: "Build a product",
    a: "Tell us what you are making and who it is for. We take on a small number of builds at a time, from first design to production. Send a few lines and we will reply with honest next steps.",
    subject: "Build a product",
  },
  {
    q: "Web3 / Stellar advisory",
    a: "We advise teams on Stellar products: custody and multisig design, escrow flows, wallet experience and architecture. A focused review, or ongoing counsel.",
    subject: "Web3 / Stellar advisory",
  },
  {
    q: "Just say hi",
    a: "Hi. We read every message, and no pitch is needed.",
    subject: "Hi from the web",
  },
];

const LINK =
  "text-[14px] text-bone/70 underline decoration-[#EAE6DF]/25 underline-offset-[5px] transition-colors duration-500 hover:text-bone hover:decoration-accent";

function Member({ m }: { m: TeamMember }) {
  const first = m.name.split(" ")[0];
  const contacts = [...m.links, { label: "Email", href: `mailto:${EMAIL}?subject=${encodeURIComponent(`For ${first}`)}` }];
  return (
    <article className="flex flex-col border-t border-[#EAE6DF]/20 pt-7">
      <div className="flex items-center gap-4">
        <div className="relative grid h-14 w-14 flex-none place-items-center overflow-hidden rounded-full border border-[#EAE6DF]/25 text-[17px] font-normal tracking-[0.04em] text-bone">
          {m.photo ? (
            <Image src={m.photo} alt={`Portrait of ${m.name}`} fill sizes="56px" className="object-cover grayscale" />
          ) : (
            <span aria-hidden="true">{m.initials}</span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="m-0 text-[21px] font-light leading-tight tracking-[-0.01em] text-bone">{m.name}</h3>
          <p className="m-0 mt-1 text-[13px] text-bone/60">{m.role}</p>
        </div>
      </div>
      <p className="m-0 mt-6 max-w-[38ch] text-[15px] leading-[1.65] text-bone/80">{m.brief}</p>
      <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
        {contacts.map((c) => (
          <li key={c.label}>
            <a
              href={c.href}
              {...(c.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              aria-label={`${m.name}: ${c.label}`}
              className={LINK}
            >
              {c.label} <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}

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
    <section aria-label="Say hello" className="rounded-2xl border border-[#EAE6DF]/15 bg-[#EAE6DF]/[0.03] p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <Image src="/niro-favicon-dark-tile.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-[10px]" />
        <h2 className="m-0 text-[24px] font-light tracking-[-0.015em]">
          Say <em className="text-[1.06em]">hello</em>
        </h2>
      </div>
      <p className="m-0 mt-5 text-[15px] leading-[1.6] text-bone/80">
        Tell us what you are working on, or write to{" "}
        <button
          ref={emailRef}
          type="button"
          onClick={copy}
          aria-label={`Copy email address ${EMAIL}`}
          className="cursor-pointer border-0 border-b border-[#EAE6DF]/35 bg-transparent p-0 text-[15px] font-normal text-bone transition-colors duration-500 hover:border-accent"
        >
          {EMAIL}
        </button>
        <span role="status" aria-live="polite" className={`ml-2 text-[12.5px] text-bone/70 transition-opacity duration-700 ${note ? "opacity-100" : "opacity-0"}`}>
          {note}
        </span>
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {QA.map((item, i) => (
          <button
            key={item.q}
            type="button"
            onClick={() => pick(i)}
            aria-expanded={open === i}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] font-normal transition-colors duration-500 ${open === i ? "border-[#EAE6DF]/50 bg-[#EAE6DF]/10 text-bone" : "border-[#EAE6DF]/20 text-bone/75 hover:border-[#EAE6DF]/45 hover:text-bone"}`}
          >
            {item.q}
          </button>
        ))}
      </div>
      <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-slow ${open === null ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}>
        <div className="overflow-hidden">
          <p key={last} className="m-0 pt-5 text-[14.5px] leading-[1.6] text-bone/90 [animation:fade-up_500ms_both]">
            {QA[last].a}
          </p>
          <a
            href={`mailto:${EMAIL}?subject=${encodeURIComponent(QA[last].subject)}`}
            className="mt-3 inline-block border-b border-[#EAE6DF]/35 pb-0.5 text-[14px] text-bone transition-colors duration-500 hover:border-accent"
          >
            Write to {EMAIL} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/** Normal vertical-scroll page that slides over the pinned halftone stage. */
export default function Landing({ team }: { team: TeamMember[] }) {
  return (
    <div
      id="studio"
      className="relative z-20 mt-[100svh] bg-[#0B0B0C] text-bone"
      style={{ ["--bg" as string]: "#0B0B0C" }}
    >
      {/* soft dissolve from the halftone into the matte page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[32svh] h-[32svh] [background:linear-gradient(to_bottom,rgba(11,11,12,0),rgba(11,11,12,.55)_55%,#0B0B0C)]"
        style={{ opacity: "var(--land, 0)" }}
      />
      <section aria-labelledby="team-title" className="mx-auto w-full max-w-[1180px] px-[var(--pad)] pb-[clamp(72px,12vh,140px)] pt-[clamp(72px,14vh,160px)]">
        <p className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-bone/60">04 · Studio</p>
        <h2 id="team-title" className="m-0 mt-4 text-[clamp(32px,4.4vw,60px)] font-light leading-[1.05] tracking-[-0.025em]">
          Three founders, <em className="text-[1.06em]">one path</em>.
        </h2>
        <div className="mt-[clamp(40px,8vh,88px)] grid gap-12 md:grid-cols-3 md:gap-8 lg:gap-12">
          {team.map((m) => (
            <Member key={m.slug} m={m} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[600px] px-[var(--pad)] pb-[clamp(72px,12vh,140px)]">
        <HelloCard />
      </section>

      <footer className="flex flex-col items-center gap-2 border-t border-[#EAE6DF]/10 px-[var(--pad)] py-12 text-center">
        <Image src="/niro-wordmark-bone.svg" alt="niro" width={374} height={156} className="h-5 w-auto opacity-90" />
        <p className="m-0 text-[12px] text-bone/60">© 2026 Niro Studio</p>
      </footer>
    </div>
  );
}
