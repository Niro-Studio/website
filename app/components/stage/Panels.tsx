import { PANELS } from "./stops";

/** Bottom-right narrative panel. All panels are stacked; the active one fades in. */
export default function Panels({ index }: { index: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-5 bottom-[84px] z-10 lg:inset-x-auto lg:right-[var(--pad)] lg:bottom-[clamp(40px,8vh,84px)] lg:w-[min(430px,32vw)]">
      <div
        aria-hidden="true"
        className="absolute -inset-x-8 -inset-y-10 -z-10 [background:radial-gradient(closest-side,rgba(11,11,12,.75),transparent)]"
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
              {p.tag && (
                <span className="mt-3 inline-block rounded-full border border-[#EAE6DF]/20 px-3 py-0.5 text-[12px] font-normal text-muted">
                  {p.tag}
                </span>
              )}
              <div className="mt-3 flex flex-col gap-2">
                {p.body.map((line) => (
                  <p key={line} className="m-0 max-w-[40ch] text-[15px] leading-[1.55] text-muted">
                    {line}
                  </p>
                ))}
              </div>
              {p.pill && (
                <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#EAE6DF]/15 bg-[#0B0B0C]/45 px-3.5 py-1.5 text-[12.5px] font-normal text-bone backdrop-blur-md">
                  <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-accent" />
                  {p.pill}
                </span>
              )}
              {p.link && (
                <a
                  href={p.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-4 inline-flex items-baseline gap-1.5 border-b border-[#EAE6DF]/30 pb-0.5 text-[15px] text-bone transition-colors duration-500 hover:border-accent"
                >
                  {p.link.label}
                  <span aria-hidden="true" className="text-[0.85em] text-muted transition-[transform,color] duration-500 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-accent">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
