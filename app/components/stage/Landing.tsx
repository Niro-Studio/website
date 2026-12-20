"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EMAIL, PROJECTS, type TeamMember } from "./stops";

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
    <article className="group flex flex-col items-start border-t border-[#EAE6DF]/15 pt-8">
      <div className="relative h-[104px] w-[104px] overflow-hidden rounded-xl border border-[#EAE6DF]/[0.14] bg-[#0B0B0C] transition-colors duration-500 group-hover:border-[#EAE6DF]/45">
        {m.photo ? (
          <Image
            src={m.photo}
            alt={`Pixel portrait of ${m.name}`}
            fill
            sizes="104px"
            unoptimized
            className="object-cover [image-rendering:pixelated]"
          />
        ) : (
          <span aria-hidden="true" className="grid h-full w-full place-items-center text-[22px] text-bone">{m.initials}</span>
        )}
      </div>
      <h3 className="m-0 mt-6 text-[22px] font-light leading-tight tracking-[-0.01em] text-bone">{m.name}</h3>
      <p className="m-0 mt-1.5 flex items-center gap-2.5 text-[13px] text-bone/60">
        {m.role}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DF]/15 px-2.5 py-0.5 text-[11.5px] text-bone/70">
          <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-accent" />
          {m.place}
        </span>
      </p>
      <p className="m-0 mt-5 max-w-[38ch] text-[15px] leading-[1.65] text-bone/80">{m.brief}</p>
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

const DOTS =
  "bg-[radial-gradient(rgba(234,230,223,0.55)_1px,transparent_1.4px)] [background-size:6px_6px] [mask-image:radial-gradient(closest-side,#000_20%,transparent)] [-webkit-mask-image:radial-gradient(closest-side,#000_20%,transparent)]";

function SayHello() {
  const [sel, setSel] = useState(0);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      /* clipboard unavailable: still show the address */
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  const item = QA[sel];
  return (
    <section aria-labelledby="hello-title" className="relative isolate overflow-hidden px-[var(--pad)] py-[clamp(96px,18vh,200px)] text-center">
      <div aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(720px,90vw)] w-[min(980px,140vw)] -translate-x-1/2 -translate-y-1/2 opacity-[0.22] ${DOTS}`} />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[420px] w-[min(720px,100vw)] -translate-x-1/2 -translate-y-1/2 [background:radial-gradient(closest-side,rgba(200,96,65,0.12),transparent)]" />
      <p className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-bone/60">Say hello</p>
      <h2 id="hello-title" className="mx-auto m-0 mt-5 max-w-[16ch] text-[clamp(38px,7vw,96px)] font-light leading-[1] tracking-[-0.03em]">
        Have a path in mind? <em className="text-[1.06em]">Say hello.</em>
      </h2>

      <div className="mt-10 flex flex-wrap justify-center gap-2.5">
        {QA.map((q, i) => (
          <button
            key={q.q}
            type="button"
            onClick={() => setSel(i)}
            aria-pressed={sel === i}
            className={`rounded-full border px-4 py-2 text-[14px] font-normal transition-colors duration-500 ${sel === i ? "border-[#EAE6DF]/60 bg-[#EAE6DF]/10 text-bone" : "border-[#EAE6DF]/20 text-bone/75 hover:border-[#EAE6DF]/45 hover:text-bone"}`}
          >
            {q.q}
          </button>
        ))}
      </div>

      <p key={sel} aria-live="polite" className="mx-auto m-0 mt-7 max-w-[56ch] text-[16px] leading-[1.65] text-bone/85 [animation:fade-up_500ms_both]">
        {item.a}
      </p>

      <a
        href={`mailto:${EMAIL}?subject=${encodeURIComponent(item.subject)}`}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-bone px-7 py-3.5 text-[15px] font-normal text-[#0B0B0C] transition-[transform,background-color] duration-500 hover:-translate-y-px hover:bg-white"
      >
        Start a conversation <span aria-hidden="true">→</span>
      </a>

      <div className="mt-10 flex flex-col items-center gap-3">
        <p className="m-0 text-[clamp(20px,3vw,34px)] font-light tracking-[-0.01em] text-bone">{EMAIL}</p>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy email address ${EMAIL}`}
          className="cursor-pointer rounded-full border border-[#EAE6DF]/20 bg-transparent px-4 py-1.5 text-[13px] text-bone/80 transition-colors duration-500 hover:border-[#EAE6DF]/50 hover:text-bone"
        >
          <span role="status" aria-live="polite">{copied ? "Copied ✓" : "Copy email"}</span>
        </button>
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
    <p className="m-0 flex items-center gap-2.5 text-[14px] text-bone/80">
      <span aria-hidden="true" className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      <span>Costa Rica {time && <>· <span className="tabular-nums">{time}</span></>} <span className="text-bone/50">(UTC-6)</span></span>
    </p>
  );
}

const FOOT_LINK = "text-[14px] text-bone/70 transition-colors duration-500 hover:text-bone";

function Footer() {
  const work = PROJECTS.map((p) => ({ name: p.name, href: p.links[0].href }));
  return (
    <footer className="relative overflow-hidden border-t border-[#EAE6DF]/10">
      <div className="mx-auto grid w-full max-w-[1180px] gap-12 px-[var(--pad)] pb-14 pt-[clamp(56px,9vh,96px)] md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="m-0 max-w-[34ch] text-[16px] leading-[1.6] text-bone/85">
            An independent studio crafting centralized and decentralized products from Costa Rica, for the world.
          </p>
          <CostaRicaTime />
          <p className="m-0 text-[12px] uppercase tracking-[0.16em] text-bone/50">Coast · Mountain · City</p>
        </div>
        <nav aria-label="Selected work" className="flex flex-col gap-3">
          <p className="m-0 text-[11px] uppercase tracking-[0.16em] text-bone/50">Selected work</p>
          {work.map((w) => (
            <a key={w.name} href={w.href} target="_blank" rel="noopener noreferrer" className={FOOT_LINK}>
              {w.name} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>
        <nav aria-label="Connect" className="flex flex-col gap-3">
          <p className="m-0 text-[11px] uppercase tracking-[0.16em] text-bone/50">Connect</p>
          <a href="https://github.com/Niro-Studio" target="_blank" rel="noopener noreferrer" className={FOOT_LINK}>
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <a href={`mailto:${EMAIL}`} className={FOOT_LINK}>{EMAIL}</a>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={`${FOOT_LINK} w-fit cursor-pointer border-0 bg-transparent p-0 text-left`}
          >
            Back to top ↑
          </button>
        </nav>
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-[var(--pad)]">
        <Image
          src="/niro-wordmark-bone.svg"
          alt=""
          aria-hidden="true"
          width={374}
          height={156}
          className="mx-auto block h-auto w-full select-none opacity-[0.1]"
        />
      </div>
      <p className="m-0 border-t border-[#EAE6DF]/10 px-[var(--pad)] py-6 text-center text-[12px] text-bone/55">
        © 2026 Niro Studio · Costa Rica
      </p>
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
      <section aria-labelledby="team-title" className="mx-auto w-full max-w-[1180px] px-[var(--pad)] pb-[clamp(72px,12vh,140px)] pt-[clamp(72px,14vh,160px)]">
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
