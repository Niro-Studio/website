"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ES_PANELS, ES_PROJECTS, ES_TEAM, ES_UI } from "./content-es";
import { PANELS, PROJECTS, STOPS, TEAM, type Panel, type Project, type TeamMember } from "./stops";

export type Lang = "en" | "es";

export const EN_UI = {
  navLabels: STOPS.map((s) => s.label),
  contactNav: "Studio & Contact",
  chapters: "Chapters",
  scenes: "Scenes",
  backToFirst: "Niro, back to the first scene",
  soundOn: "Turn ambient sound on",
  soundOff: "Turn ambient sound off",
  sayHello: "Say hello",
  langLabel: "Language",
  scrollHint: "Scroll or use ↑ ↓",
  swipeHint: "Swipe up",
  readMore: "Read more →",
  fundedShort: "Funded by SDF",
  close: "Close",
  newTab: "(opens in a new tab)",
  problem: "The problem",
  how: "How it works",
  glance: "At a glance",
  studioEyebrow: "04 · Studio",
  teamTitle: { pre: "Three founders, ", em: "one path", post: "." },
  email: "Email",
  helloTitle: { pre: "Let’s build something ", em: "worth keeping." },
  helloLine: "Write directly to the three of us. No account managers, no forms.",
  copyEmail: "Copy email",
  copied: "Copied ✓",
  repliesFrom: "Replies directly from Emilio, Sebas, or Tamara.",
  places: "Costa Rica · Coast · Mountain · City",
  backTop: "Back to top ↑",
  portraitOf: "Pixel portrait of",
};
export type UI = typeof EN_UI;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; ui: UI };
const LangCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, ui: EN_UI });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("niro-lang");
    } catch {
      /* storage unavailable */
    }
    const pick = saved === "es" || saved === "en" ? saved : navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(pick);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("niro-lang", l);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang, ui: lang === "es" ? ES_UI : EN_UI }), [lang, setLang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** Localized copies of the content tables. */
export function useContent(team?: TeamMember[]) {
  const { lang } = useLang();
  return useMemo(() => {
    if (lang === "en") return { panels: PANELS, projects: PROJECTS, team: team ?? TEAM };
    const panels: Panel[] = PANELS.map((p, i) => ({ ...p, ...ES_PANELS[i] }));
    const projects: Project[] = PROJECTS.map((p) => {
      const t = ES_PROJECTS[p.id];
      return {
        ...p,
        tagline: t.tagline,
        badge: p.badge ? t.badge : undefined,
        summary: t.summary,
        problem: t.problem,
        steps: p.steps.map((s, i) => t.steps[i] ?? s),
        facts: p.facts.map((f, i) => t.facts[i] ?? f),
        links: p.links.map((l, i) => ({ ...l, label: t.links[i] ?? l.label })),
      };
    });
    const tm = (team ?? TEAM).map((m) => ({ ...m, ...ES_TEAM[m.slug] }));
    return { panels, projects, team: tm };
  }, [lang, team]);
}
