export type Stop = {
  id: string;
  label: string;
  /** Chapter number shown in the index. */
  num: string;
  /** Ambient backdrop tint for this stop. */
  tint: string;
};

export const STOPS: Stop[] = [
  { id: "path", label: "Path", num: "01", tint: "#143A5C" },
  { id: "craft", label: "Craft", num: "02", tint: "#3A2F5C" },
  { id: "work", label: "Work", num: "03", tint: "#183D30" },
  { id: "team", label: "Team", num: "04", tint: "#9A422C" },
  { id: "hello", label: "Say hello", num: "05", tint: "#262933" },
];

export const LAST = STOPS.length - 1;

export type ProjectLink = { label: string; href: string };

export type Project = {
  id: string;
  name: string;
  tagline: string;
  /** White (bone) logo asset in /public/brand. */
  logo: { src: string; w: number; h: number; withName: boolean };
  badge?: string;
  summary: string;
  problem: string;
  steps: { title: string; text: string }[];
  facts: { label: string; value: string }[];
  links: ProjectLink[];
};

export const PROJECTS: Project[] = [
  {
    id: "samehere",
    name: "samehere",
    tagline: "Shared money. Shared decisions.",
    logo: { src: "/brand/samehere-mark-bone.svg", w: 100, h: 87, withName: false },
    badge: "Funded by the Stellar Development Foundation (SDF)",
    summary:
      "samehere is a shared treasury for teams and communities. The money sits in a Soroban smart contract on Stellar with an approval rule, 2 of 3 by default, so no one holds it alone. Every expense carries a receipt and is paid in USDC straight from the contract.",
    problem:
      "In most groups, one or two people control the shared money. Everyone else has to trust them, and sponsors get reports they cannot verify. A plain multisig protects the keys, but it does not say what each payment was for.",
    steps: [
      {
        title: "Create an organization",
        text: "A person signs up and opens an email wallet with Pollar, with no extension and no seed phrase. Creating the organization deploys a treasury contract with the team it declares.",
      },
      {
        title: "Fund it, with rules",
        text: "Sponsors send USDC to the shared account. Each deposit is assigned to a fund, and a request can never spend more than the fund has free.",
      },
      {
        title: "Ask with a receipt",
        text: "A member requests the money and attaches the receipt. The file is hashed with SHA-256 and kept private. AI only pre-fills the fields, and a person checks every one.",
      },
      {
        title: "Admins approve",
        text: "An admin proposes the payment and the others approve until the threshold is reached. The approval that reaches it executes the payment, once.",
      },
      {
        title: "Paid means proven",
        text: "A request turns Paid only after the server reads the transaction on Stellar and checks the recipient, the amount and the receipt fingerprint.",
      },
      {
        title: "Public report",
        text: "An optional read-only page shows totals, categories, transaction links and receipt hashes. Never receipt files, names or concepts.",
      },
    ],
    facts: [
      { label: "Funding", value: "Funded by the Stellar Development Foundation (SDF)" },
      { label: "Network", value: "Stellar testnet, with test USDC" },
      { label: "Contract", value: "Soroban, written in Rust. Unaudited." },
      { label: "Safety nets", value: "Admins can be replaced by approval. The owner has a 7 day emergency recovery that any admin can cancel." },
      { label: "Stack", value: "Next.js, Supabase and Pollar wallets. English and Spanish." },
    ],
    links: [
      { label: "Open samehere", href: "https://samehereapp.vercel.app" },
      { label: "GitHub", href: "https://github.com/Niro-Studio/samehere" },
      {
        label: "Pitch deck",
        href: "https://docs.google.com/presentation/d/1aiW8xaRMGRYxZ3SeL_IVqx315JBJJlEEZ3ANbCjZe2U/edit?usp=sharing",
      },
    ],
  },
  {
    id: "waytern",
    name: "Waytern",
    tagline: "Sponsor real people, trips, and projects.",
    logo: { src: "/brand/waytern-logo-bone.png", w: 767, h: 241, withName: true },
    summary:
      "Waytern is a campaign sponsorship marketplace on Stellar. Creators, teams and events split a goal into spots, sponsors pay in USDC, and the funds are released from escrow only when proof is shown.",
    problem:
      "Creators and events ask for sponsorship through informal payment links. The sponsor pays up front with no proof of delivery, and when something goes wrong there is no escrow and no transparent refund.",
    steps: [
      {
        title: "Propose your journey",
        text: "A creator publishes a campaign and splits the goal into spots. Each spot has a USDC price and a milestone that releases the money.",
      },
      {
        title: "Sponsors pick a spot",
        text: "Spots sit on a 3D laptop, suitcase, t-shirt, jacket, banner or lanyard. A sponsor chooses one and pays in Circle USDC.",
      },
      {
        title: "Escrow holds the funds",
        text: "The money waits in a non-custodial Trustless Work escrow on Stellar. Waytern never holds the funds and never signs for anyone.",
      },
      {
        title: "Proof releases the money",
        text: "The creator shows proof. When the sponsor approves it, the funds are released. If it goes wrong, the dispute resolves on chain and can refund the sponsor.",
      },
      {
        title: "Reputation you can verify",
        text: "Receipts and reputation for creators and sponsors live on chain, in a Soroban contract of our own called waytern-registry.",
      },
    ],
    facts: [
      { label: "Network", value: "Stellar Mainnet, settled in Circle USDC" },
      { label: "Fee", value: "1.3% on each completed release, collected on chain" },
      { label: "Local currencies", value: "Budget in EUR, BRL, MXN, GBP or CAD, priced by Reflector oracles" },
      { label: "Status", value: "Unaudited software. Use small amounts." },
      { label: "Languages", value: "English and Spanish" },
    ],
    links: [
      { label: "Open Waytern", href: "https://waytern-preview.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Niro-Studio/waytern" },
    ],
  },
];

export type Panel = {
  eyebrow: string;
  title: { pre: string; em?: string; post?: string };
  body: string[];
  /** Services listed in this panel. */
  items?: { title: string; text: string }[];
  /** Ids of projects listed in this panel. */
  projects?: string[];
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
    eyebrow: "02 · What we do",
    title: { pre: "What we ", em: "do", post: "." },
    body: [],
    items: [
      {
        title: "Centralized systems",
        text: "Web platforms, APIs and cloud infrastructure built to run for years.",
      },
      {
        title: "Decentralized systems",
        text: "Protocols, smart contracts and onchain products where custody and rules belong to the people using them.",
      },
      {
        title: "Advisory",
        text: "Architecture reviews, product direction and technical strategy for founding teams.",
      },
    ],
  },
  {
    eyebrow: "03 · Selected work",
    title: { pre: "Two products, ", em: "built quietly", post: "." },
    body: [],
    projects: ["samehere", "waytern"],
  },
];

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  initials: string;
  /** Short brief shown on the team card. */
  brief: string;
  /** Profile links shown on the card. */
  links: { label: string; href: string }[];
  /** Landscape this founder represents. */
  place: string;
  /** Set on the server when a photo exists in /public/team. */
  photo?: string | null;
};

export const TEAM: TeamMember[] = [
  { slug: "emilio-alfaro", name: "Emilio Alfaro", role: "Co-founder · Product & Design", place: "City", initials: "EA", brief: "Leads product and design at Niro. An IT Management student who ships Stellar products and organizes builder communities across Costa Rica.", links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/emilio-alfaro/" }, { label: "X", href: "https://x.com/eml0aa" }] },
  { slug: "sebastian-ceciliano", name: "Sebastián Ceciliano", role: "Co-founder", place: "Mountain", initials: "SC", brief: "A builder and community leader working across AI and Web3. Founder of ZEEK, a hub that connects Costa Rican builders with global opportunities.", links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/cbiux/" }, { label: "X", href: "https://x.com/Cbiux_04" }] },
  { slug: "tamara-ortega", name: "Tamara Ortega", role: "Co-founder", place: "Coast", initials: "TO", brief: "Co-founder of BeEnergy, a Stellar solution that turns solar energy into verifiable certificates. Runs operations for builder programs and hackathons in Costa Rica.", links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/tamara-ortega-80a0a2372/" }, { label: "X", href: "https://x.com/tamaraortegav" }] },
];

export const EMAIL = "hello@nirostudio.dev";
