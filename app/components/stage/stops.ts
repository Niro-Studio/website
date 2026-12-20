export type Stop = {
  id: string;
  label: string;
  /** Short descriptor shown at the right of the index. */
  type?: string;
  /** Ambient backdrop tint for this stop. */
  tint: string;
};

export const STOPS: Stop[] = [
  { id: "niro", label: "Niro Studio", tint: "#0B0B0C" },
  { id: "samehere", label: "samehere", type: "Decentralized", tint: "#11221C" },
  { id: "waytern", label: "Waytern", type: "Decentralized", tint: "#1D1512" },
  { id: "centralized", label: "Centralized Systems", type: "Engineering", tint: "#12161A" },
  { id: "decentralized", label: "Decentralized Systems", type: "Protocols", tint: "#11171B" },
  { id: "advisory", label: "Advisory", type: "Strategy", tint: "#13161A" },
  { id: "about", label: "About", tint: "#0B0B0C" },
  { id: "hello", label: "Say hello", tint: "#0B0B0C" },
];

export const LAST = STOPS.length - 1;

export const INDEX_GROUPS: { title?: string; items: number[] }[] = [
  { items: [0] },
  { title: "Products", items: [1, 2] },
  { title: "Practice", items: [3, 4, 5] },
  { title: "Niro", items: [6, 7] },
];

export type Panel = {
  eyebrow: string;
  title: { pre: string; em?: string; post?: string };
  body: string[];
  tag?: string;
  pill?: string;
  link?: { href: string; label: string };
};

/** Narrative panel for stops 0 to 6. The final stop uses the hello scene instead. */
export const PANELS: Panel[] = [
  {
    eyebrow: "01 · Studio",
    title: { pre: "Quiet, ", em: "enduring", post: " software." },
    body: [
      "Niro Studio designs, builds, and advises on centralized and decentralized systems.",
    ],
    pill: "Building samehere · Waytern",
  },
  {
    eyebrow: "02 · Products",
    title: { pre: "samehere" },
    tag: "Decentralized",
    body: ["Transparent multisig treasury for communities on Stellar."],
    link: { href: "https://samehereapp.vercel.app", label: "samehereapp.vercel.app" },
  },
  {
    eyebrow: "03 · Products",
    title: { pre: "Waytern" },
    tag: "Decentralized",
    body: ["Campaign sponsorship marketplace built on Stellar."],
  },
  {
    eyebrow: "04 · Practice",
    title: { pre: "Centralized Systems" },
    tag: "Engineering",
    body: [
      "Web platforms, APIs and cloud infrastructure for products meant to run for years.",
      "Clear data models, calm architecture, and code your team can take over.",
    ],
  },
  {
    eyebrow: "05 · Practice",
    title: { pre: "Decentralized Systems" },
    tag: "Protocols",
    body: [
      "Protocols, smart contracts and onchain products where custody and rules belong to the people using them.",
      "Careful design for wallets, signing and the parts of crypto nobody should have to think about.",
    ],
  },
  {
    eyebrow: "06 · Practice",
    title: { pre: "Advisory" },
    tag: "Strategy",
    body: [
      "Architecture reviews, product direction and technical strategy for founding teams.",
      "Senior judgement on what to build, in what order, and on which foundations.",
    ],
  },
  {
    eyebrow: "07 · Niro",
    title: { pre: "Niro is Chorotega for ", em: "path", post: "." },
    body: [
      "We believe in calm craft: fewer moving parts, clearer decisions, quieter interfaces.",
      "We work fluently across centralized and decentralized systems, and choose each by what the product needs.",
      "We build software meant to last, and stay close to the teams who run it.",
    ],
  },
];

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  initials: string;
  /** Optional profile link. */
  href?: string;
  /** Set on the server when a photo exists in /public/team. */
  photo?: string | null;
};

export const TEAM: TeamMember[] = [
  { slug: "emilio-alfaro", name: "Emilio Alfaro", role: "Co-founder · Product & Design", initials: "EA" },
  { slug: "sebastian-ceciliano", name: "Sebastián Ceciliano", role: "Co-founder", initials: "SC" },
  { slug: "tamara-ortega", name: "Tamara Ortega", role: "Co-founder", initials: "TO" },
];

export const EMAIL = "hello@nirostudio.dev";
