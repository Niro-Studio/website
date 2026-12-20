import { PANELS } from "./stops";

/** Bottom-right narrative panel. All panels are stacked; the active one fades in. */
export default function Panels({ index }: { index: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-5 bottom-[84px] z-10 lg:inset-x-auto lg:right-[var(--pad)] lg:bottom-[clamp(40px,8vh,84px)] lg:w-[min(430px,32vw)] lg:min-w-[340px]">
      <div
        aria-hidden="true"
        className="absolute -inset-x-14 -inset-y-16 -z-10"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--bg) 92%, transparent), color-mix(in srgb, var(--bg) 70%, transparent) 60%, transparent)" }}
      />
      <div className="grid" aria-live="polite">
        {PANELS.map((p, i) => {
          const active = i === index;
          return (
            <article
              key={p.eyebrow}
              aria-hidden={!active}
              inert={!active}
              className={`col-start-1 row-start-1 transition-[opacity,transform,visibility] duration-700 ease-slow ${active ? "pointer-events-auto visible translate-y-0 opacity-100 delay-200" : "invisible translate-y-3 opacity-0"}`}
            >
              <p className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">
                {p.eyebrow}
              </p>
              <h2 className="m-0 mt-3 text-[clamp(26px,2.5vw,38px)] font-light leading-[1.1] tracking-[-0.02em]">
                {p.title.pre}
                {p.title.em && <em className="text-[1.06em]">{p.title.em}</em>}
                {p.title.post}
              </h2>
              {p.body.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  {p.body.map((line) => (
                    <p key={line} className="m-0 max-w-[40ch] text-[15px] leading-[1.55] text-muted">
                      {line}
                    </p>
                  ))}
                </div>
              )}
              {p.work && (
                <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                  {p.work.map((w) => (
                    <li key={w.name}>
                      <a
                        href={w.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block rounded-2xl border border-[#EAE6DF]/15 bg-[color-mix(in_srgb,var(--bg)_62%,transparent)] px-4 py-3.5 backdrop-blur-md transition-colors duration-500 hover:border-[#EAE6DF]/40"
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="text-[19px] font-light tracking-[-0.01em] text-bone">{w.name}</span>
                          <span aria-hidden="true" className="text-[0.95em] text-muted transition-[transform,color] duration-500 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-bone">↗</span>
                        </span>
                        <span className="mt-1 block text-[14px] leading-[1.5] text-muted">{w.desc}</span>
                        <span className="mt-1.5 block text-[12px] tracking-[0.02em] text-muted/70">{w.host}</span>
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
