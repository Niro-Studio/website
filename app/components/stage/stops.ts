export type Stop = {
  id: string;
  label: string;
  /** Chapter number shown in the index. */
  num: string;
  /** Ambient backdrop tint for this stop. */
  tint: string;
};

export const STOPS: Stop[] = [
  { id: "path", label: "Path", num: "01", tint: "#10171A" },
  { id: "work", label: "Work", num: "02", tint: "#101612" },
  { id: "advisory", label: "Advisory", num: "03", tint: "#111114" },
  { id: "hello", label: "Say hello", num: "04", tint: "#0B0B0C" },
];

export const LAST = STOPS.length - 1;

export type WorkLink = { name: string; desc: string; href: string; host: string };

export type Panel = {
  eyebrow: string;
  title: { pre: string; em?: string; post?: string };
  body: string[];
  work?: WorkLink[];
};

/** Narrative panel for stops 0 to 2. The final stop uses the hello scene instead. */
export const PANELS: Panel[] = [
  {
    eyebrow: "01 · Path",
    title: { pre: "Niro means ", em: "path", post: "." },
    body: [
      "Niro Studio is an independent studio crafting centralized and decentralized products from Costa Rica, for the world.",
    ],
  },
  {
    eyebrow: "02 · Selected work",
    title: { pre: "Two products, ", em: "built quietly", post: "." },
    body: [],
    work: [
      {
        name: "samehere",
        desc: "Transparent multisig treasury for communities on Stellar.",
        href: "https://samehereapp.vercel.app",
        host: "samehereapp.vercel.app",
      },
      {
        name: "Waytern",
        desc: "Campaign sponsorship marketplace on Stellar with milestone escrows.",
        href: "https://waytern-preview.vercel.app/",
        host: "waytern-preview.vercel.app",
      },
    ],
  },
  {
    eyebrow: "03 · Advisory & systems",
    title: { pre: "Product, architecture, ", em: "systems", post: "." },
    body: [
      "Niro partners with founders on product design, architecture, and Web2 and Web3 builds.",
      "From first sketch to production, we stay close to the work and keep the stack as simple as the product allows.",
    ],
  },
];

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  initials: string;
  /** Landscape this founder represents. */
  place: string;
  /** Optional profile link. */
  href?: string;
  /** Set on the server when a photo exists in /public/team. */
  photo?: string | null;
};

export const TEAM: TeamMember[] = [
  { slug: "emilio-alfaro", name: "Emilio Alfaro", role: "Co-founder · Product & Design", place: "City", initials: "EA" },
  { slug: "sebastian-ceciliano", name: "Sebastián Ceciliano", role: "Co-founder", place: "Mountain", initials: "SC" },
  { slug: "tamara-ortega", name: "Tamara Ortega", role: "Co-founder", place: "Coast", initials: "TO" },
];

export const EMAIL = "hello@nirostudio.dev";
