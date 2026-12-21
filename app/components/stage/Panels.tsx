import Image from "next/image";
import { ArrowRight } from "./Icons";
import { useContent, useLang } from "./i18n";

/** Bottom-right narrative panel. All panels are stacked; the active one fades in. */
export default function Panels({ index, onOpen }: { index: number; onOpen: (id: string) => void }) {
  const { panels: PANELS, projects: PROJECTS } = useContent();
  const { ui } = useLang();
  return (
    <div className="pointer-events-none absolute inset-x-5 bottom-[56px] top-[calc(min(50svh,100svh-400px)+8px)] z-10 flex flex-col justify-center lg:top-auto lg:block lg:inset-x-auto lg:right-[var(--pad)] lg:bottom-[clamp(40px,8vh,84px)] lg:w-[min(430px,32vw)] lg:min-w-[340px]">
      <div
        aria-hidden="true"
        className="absolute -inset-x-14 -inset-y-16 -z-10"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--bg) 92%, transparent), color-mix(in srgb, var(--bg) 70%, transparent) 60%, transparent)" }}
      />
      <div className="grid items-center lg:items-start" aria-live="polite">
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
              {p.items && (
                <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0 lg:gap-3.5">
                  {p.items.map((it) => (
                    <li key={it.title} className="border-l border-[#EAE6DF]/25 pl-4">
                      <span className="block text-[16px] font-normal text-bone lg:text-[17px]">{it.title}</span>
                      <span className="mt-0.5 block max-w-[42ch] text-[13.5px] leading-[1.5] text-muted lg:text-[14.5px] lg:leading-[1.55]">{it.text}</span>
                    </li>
                  ))}
                </ul>
              )}
              {p.projects && (
                <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                  {p.projects.map((id) => {
                    const pr = PROJECTS.find((x) => x.id === id)!;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => onOpen(id)}
                          aria-haspopup="dialog"
                          className="group block w-full rounded-2xl border border-[#EAE6DF]/20 bg-[color-mix(in_srgb,var(--bg)_62%,transparent)] px-4 py-3.5 text-left backdrop-blur-md transition-[transform,box-shadow,border-color] duration-300 [transition-timing-function:steps(5,end)] hover:-translate-x-1 hover:-translate-y-1 hover:border-accent hover:[box-shadow:5px_6px_0_var(--color-accent)] active:translate-x-0 active:translate-y-0 active:[box-shadow:1px_1px_0_var(--color-accent)] motion-reduce:transition-none motion-reduce:hover:transform-none"
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2.5">
                              <Image src={pr.logo.src} alt="" width={pr.logo.w} height={pr.logo.h} className={pr.logo.withName ? "h-7 w-auto" : "h-6 w-auto"} />
                              {!pr.logo.withName && <span className="text-[20px] font-light tracking-[-0.01em] text-bone">{pr.name}</span>}
                              {pr.logo.withName && <span className="sr-only">{pr.name}</span>}
                            </span>
                            <span aria-hidden="true" className="text-[12px] tracking-[0.04em] text-muted transition-[transform,color] duration-500 group-hover:translate-x-1 group-hover:text-bone">{ui.readMore} <ArrowRight size={12} className="align-[-0.12em]" /></span>
                          </span>
                          <span className="mt-1.5 block text-[14px] leading-[1.5] text-muted">{pr.tagline}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
