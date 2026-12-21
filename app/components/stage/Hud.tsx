"use client";

import Image from "next/image";
import { ArrowDown } from "./Icons";
import { useLang } from "./i18n";
import { STOPS } from "./stops";

const GLASS = "backdrop-blur-md bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] border border-[#EAE6DF]/15";

export function LangToggle({ className = "flex" }: { className?: string }) {
  const { lang, setLang, ui } = useLang();
  return (
    <div role="group" aria-label={ui.langLabel} className={`${GLASS} h-10 items-center rounded-full px-1 text-[12.5px] tracking-[0.06em] ${className}`}>
      {(["en", "es"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          lang={l}
          className={`h-8 cursor-pointer rounded-full border-0 px-2.5 uppercase transition-colors duration-500 ${lang === l ? "bg-[#EAE6DF]/15 text-bone" : "bg-transparent text-muted hover:text-bone"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function TopBar({
  onGo,
  onContact,
  soundOn,
  onSound,
}: {
  onGo: (i: number) => void;
  onContact: () => void;
  soundOn: boolean;
  onSound: () => void;
}) {
  const { ui } = useLang();
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[var(--pad)] py-5 lg:py-7">
      <button
        type="button"
        onClick={() => onGo(0)}
        aria-label={ui.backToFirst}
        className="pointer-events-auto inline-flex border-0 bg-transparent p-0 transition-opacity duration-700 hover:opacity-70"
      >
        <Image
          src="/niro-wordmark-bone.svg"
          alt=""
          width={374}
          height={156}
          priority
          className="block h-[24px] w-auto lg:h-[28px]"
        />
      </button>
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
        <LangToggle className="hidden md:flex" />
        <button
          type="button"
          onClick={onSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? ui.soundOff : ui.soundOn}
          className={`${GLASS} grid h-10 w-10 place-items-center rounded-full text-bone transition-colors duration-500 hover:border-[#EAE6DF]/40`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
            {soundOn ? (
              <>
                <path d="M15.5 9a4 4 0 0 1 0 6" />
                <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
              </>
            ) : (
              <path d="m16 9.5 5 5m0-5-5 5" />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={onContact}
          className={`${GLASS} rounded-full px-5 py-2.5 text-[14px] font-normal tracking-[0.01em] text-bone transition-colors duration-500 hover:border-[#EAE6DF]/40`}
        >
          {ui.sayHello}
        </button>
      </div>
    </header>
  );
}

/** Left chapter index (desktop). */
export function IndexNav({ index, onGo, onContact }: { index: number; onGo: (i: number) => void; onContact: () => void }) {
  const { ui } = useLang();
  return (
    <nav
      aria-label={ui.chapters}
      className="absolute left-[var(--pad)] top-1/2 z-20 hidden w-[200px] -translate-y-1/2 lg:block"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--bg) 70%, transparent), transparent)" }}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {STOPS.map((s, i) => {
          const active = i === index;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-current={active ? "step" : undefined}
                className={`group flex w-full items-baseline gap-3 border-0 bg-transparent py-1.5 text-left text-[15px] transition-colors duration-500 ${active ? "text-bone" : "text-muted hover:text-bone"}`}
              >
                <span className="w-[22px] text-[11px] tracking-[0.12em] tabular-nums text-muted/70">{s.num}</span>
                <span className="relative">
                  {ui.navLabels[i]}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 left-0 h-px bg-bone transition-[width] duration-700 ease-slow ${active ? "w-full" : "w-0 group-hover:w-1/3"}`}
                  />
                </span>
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={onContact}
            className="group flex w-full items-baseline gap-3 border-0 bg-transparent py-1.5 text-left text-[15px] text-muted transition-colors duration-500 hover:text-bone"
          >
            <span className="w-[22px] text-[11px] tracking-[0.12em] tabular-nums text-muted/70">{String(STOPS.length + 1).padStart(2, "0")}</span>
            <span className="relative">
              {ui.contactNav}
              <span aria-hidden="true" className="absolute -bottom-0.5 left-0 h-px w-0 bg-bone transition-[width] duration-700 ease-slow group-hover:w-1/3" />
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** Bottom progress switcher (mobile and tablet). */
export function MobileSwitcher({ index, onGo }: { index: number; onGo: (i: number) => void }) {
  const { ui } = useLang();
  return (
    <nav
      aria-label={ui.scenes}
      className="absolute inset-x-4 bottom-4 z-20 flex items-center gap-1.5 lg:hidden"
    >
      {STOPS.map((s, i) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onGo(i)}
          aria-label={ui.navLabels[i]}
          aria-current={i === index ? "step" : undefined}
          className="group flex h-8 flex-1 items-center border-0 bg-transparent p-0"
        >
          <span
            className={`block h-[2px] w-full rounded-full transition-colors duration-700 ${i === index ? "bg-bone" : i < index ? "bg-bone/45" : "bg-bone/20"}`}
          />
        </button>
      ))}
    </nav>
  );
}

export function Hint({ visible }: { visible: boolean }) {
  const { ui } = useLang();
  return (
    <p
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-x-0 bottom-9 z-10 m-0 flex items-center justify-center gap-2 text-[12px] tracking-[0.08em] text-muted transition-opacity duration-1000 lg:bottom-7 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <span className="hint-arrow inline-block animate-[hint-bob_2.4s_ease-in-out_infinite]"><ArrowDown size={13} /></span>
      <span className="hidden lg:inline">{ui.scrollHint}</span>
      <span className="lg:hidden">{ui.swipeHint}</span>
    </p>
  );
}
