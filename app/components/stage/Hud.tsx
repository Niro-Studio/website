"use client";

import Image from "next/image";
import { INDEX_GROUPS, LAST, STOPS } from "./stops";

const GLASS = "backdrop-blur-md bg-[#0B0B0C]/65 border border-[#EAE6DF]/15";

export function TopBar({
  index,
  onGo,
  soundOn,
  onSound,
}: {
  index: number;
  onGo: (i: number) => void;
  soundOn: boolean;
  onSound: () => void;
}) {
  const atEnd = index === LAST;
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[var(--pad)] py-5 lg:py-7">
      <button
        type="button"
        onClick={() => onGo(0)}
        aria-label="Niro, back to the first scene"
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
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          onClick={onSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Turn ambient sound off" : "Turn ambient sound on"}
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
          onClick={() => onGo(atEnd ? 0 : LAST)}
          className={`${GLASS} rounded-full px-5 py-2.5 text-[14px] font-normal tracking-[0.01em] text-bone transition-colors duration-500 hover:border-[#EAE6DF]/40`}
        >
          {atEnd ? "Back to top ↑" : "Say hello"}
        </button>
      </div>
    </header>
  );
}

/** Left index (desktop). */
export function IndexNav({ index, onGo }: { index: number; onGo: (i: number) => void }) {
  return (
    <nav
      aria-label="Scenes"
      className="absolute left-[var(--pad)] top-1/2 z-20 hidden w-[232px] -translate-y-1/2 lg:block"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10 [background:radial-gradient(closest-side,rgba(11,11,12,.6),transparent)]"
      />
      <ul className="m-0 flex list-none flex-col gap-5 p-0">
        {INDEX_GROUPS.map((g, gi) => (
          <li key={gi}>
            {g.title && (
              <p className="m-0 mb-2 text-[11px] font-normal uppercase tracking-[0.16em] text-muted/70">
                {g.title}
              </p>
            )}
            <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
              {g.items.map((i) => {
                const s = STOPS[i];
                const active = i === index;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => onGo(i)}
                      aria-current={active ? "step" : undefined}
                      className={`group flex w-full items-baseline justify-between gap-3 border-0 bg-transparent py-1 text-left text-[15px] transition-colors duration-500 ${active ? "text-bone" : "text-muted hover:text-bone"}`}
                    >
                      <span className="flex items-baseline gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`inline-block h-[5px] w-[5px] translate-y-[-2px] rounded-full bg-bone transition-all duration-700 ${active ? "scale-100 opacity-100" : "scale-0 opacity-0"}`}
                        />
                        <span className={active ? "" : "-ml-[15px] transition-[margin] duration-700 group-hover:ml-0"}>{s.label}</span>
                      </span>
                      {s.type && <span className="text-[12px] text-muted/70">{s.type}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Bottom progress switcher (mobile and tablet). */
export function MobileSwitcher({ index, onGo }: { index: number; onGo: (i: number) => void }) {
  return (
    <nav
      aria-label="Scenes"
      className="absolute inset-x-4 bottom-4 z-20 flex items-center gap-1.5 lg:hidden"
    >
      {STOPS.map((s, i) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onGo(i)}
          aria-label={s.label}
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
  return (
    <p
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-x-0 bottom-9 z-10 m-0 flex items-center justify-center gap-2 text-[12px] tracking-[0.08em] text-muted transition-opacity duration-1000 lg:bottom-7 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <span className="hint-arrow inline-block animate-[hint-bob_2.4s_ease-in-out_infinite]" aria-hidden="true">↓</span>
      <span className="hidden lg:inline">Scroll, or use ↑ ↓</span>
      <span className="lg:hidden">Swipe up</span>
    </p>
  );
}
