"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EMAIL, PROJECTS, type TeamMember } from "./stops";

const LINK =
  "text-[14px] text-bone/70 underline decoration-[#EAE6DF]/25 underline-offset-[5px] transition-colors duration-500 hover:text-bone hover:decoration-accent";

function Member({ m }: { m: TeamMember }) {
  const first = m.name.split(" ")[0];
  const contacts = [...m.links, { label: "Email", href: `mailto:${EMAIL}?subject=${encodeURIComponent(`For ${first}`)}` }];
  return (
    <article className="group flex flex-col items-start">
      <div className="relative h-[120px] w-[120px] overflow-hidden rounded-xl border border-[#EAE6DF]/[0.12] bg-[#0B0B0C] transition-colors duration-500 group-hover:border-[#EAE6DF]/40">
        {m.photo ? (
          <Image
            src={m.photo}
            alt={`Pixel portrait of ${m.name}`}
            fill
            sizes="120px"
            unoptimized
            className="object-cover [image-rendering:pixelated]"
          />
        ) : (
          <span aria-hidden="true" className="grid h-full w-full place-items-center text-[26px] text-bone">{m.initials}</span>
        )}
      </div>
      <h3 className="m-0 mt-7 text-[24px] font-light leading-tight tracking-[-0.01em] text-bone">{m.name}</h3>
      <p className="m-0 mt-1.5 text-[14px] text-bone/60">{m.role}</p>
      <p className="m-0 mt-5 max-w-[34ch] text-[16px] leading-[1.65] text-bone/80">{m.brief}</p>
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

function SayHello() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <section aria-labelledby="hello-title" className="mx-auto w-full max-w-5xl px-[var(--pad)]">
      <div className="border-t border-[#EAE6DF]/10 py-[clamp(72px,14vh,150px)]">
        <p id="hello-title" className="m-0 text-[12px] font-normal uppercase tracking-[0.18em] text-bone/60">Say hello</p>
        <p className="m-0 mt-5 text-[clamp(20px,2.2vw,28px)] font-light leading-[1.3] tracking-[-0.01em] text-bone/85">
          Have something in mind? <em>Write to us directly.</em>
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={`mailto:${EMAIL}`}
            className="break-all text-3xl font-light leading-[1.1] tracking-[-0.02em] text-bone underline decoration-[#EAE6DF]/25 decoration-1 underline-offset-[10px] transition-colors duration-500 hover:decoration-accent md:text-5xl"
          >
            {EMAIL} <span aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            onClick={copy}
            aria-label={`Copy email address ${EMAIL}`}
            className="cursor-pointer rounded-full border border-[#EAE6DF]/20 bg-transparent px-3.5 py-1 text-[13px] text-bone/75 transition-colors duration-500 hover:border-[#EAE6DF]/50 hover:text-bone"
          >
            <span role="status" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function CostaRicaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit", hour12: true });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      <span className="tabular-nums">{time || "\u00a0"}</span>
      <span className="text-bone/45">UTC-6</span>
    </span>
  );
}

const FOOT_LINK = "text-[14px] text-bone/70 transition-colors duration-500 hover:text-bone";

function Footer() {
  const work = PROJECTS.map((p) => ({ name: p.name, href: p.links[0].href }));
  return (
    <footer className="mx-auto w-full max-w-5xl px-[var(--pad)]">
      <div className="border-t border-[#EAE6DF]/10 pt-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2.5 text-[14px] text-bone/70">
            <p className="m-0 text-bone/85">Costa Rica · Coast · Mountain · City</p>
            <p className="m-0">
              <CostaRicaTime />
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {work.map((w) => (
                <a key={w.name} href={w.href} target="_blank" rel="noopener noreferrer" className={FOOT_LINK}>
                  {w.name} <span aria-hidden="true">↗</span>
                </a>
              ))}
              <a href="https://github.com/Niro-Studio" target="_blank" rel="noopener noreferrer" className={FOOT_LINK}>
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className={`${FOOT_LINK} cursor-pointer border-0 bg-transparent p-0`}
              >
                Back to top ↑
              </button>
            </nav>
            <p className="m-0 text-[13px] text-bone/50">© 2026 Niro Studio</p>
          </div>
        </div>

        <div className="group mt-[clamp(48px,9vh,96px)] pb-[clamp(24px,5vh,56px)]">
          <Image
            src="/niro-wordmark-bone.svg"
            alt="niro"
            width={374}
            height={156}
            className="block h-auto w-full select-none opacity-[0.14] transition-opacity duration-700 group-hover:opacity-[0.3]"
          />
        </div>
      </div>
    </footer>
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
      <section aria-labelledby="team-title" className="mx-auto w-full max-w-5xl px-[var(--pad)] pb-[clamp(72px,12vh,140px)] pt-[clamp(72px,14vh,160px)]">
        <p className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-bone/60">04 · Studio</p>
        <h2 id="team-title" className="m-0 mt-4 text-[clamp(32px,4.4vw,60px)] font-light leading-[1.05] tracking-[-0.025em]">
          Three founders, <em className="text-[1.06em]">one path</em>.
        </h2>
        <div className="mt-[clamp(40px,8vh,88px)] grid gap-14 md:grid-cols-3 md:gap-8 lg:gap-12">
          {team.map((m) => (
            <Member key={m.slug} m={m} />
          ))}
        </div>
      </section>

      <SayHello />
      <Footer />
    </div>
  );
}
