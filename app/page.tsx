import fs from "node:fs";
import path from "node:path";
import { LangProvider } from "./components/stage/i18n";
import Landing from "./components/stage/Landing";
import Stage from "./components/stage/Stage";
import { TEAM, type TeamMember } from "./components/stage/stops";

const EXTS = ["jpg", "jpeg", "png", "webp"];

/** Use a photo from /public/team/<slug>.<ext> when it exists; otherwise the card shows initials. */
function withPhoto(m: TeamMember): TeamMember {
  for (const ext of EXTS) {
    if (fs.existsSync(path.join(process.cwd(), "public", "team", `${m.slug}.${ext}`))) {
      return { ...m, photo: `/team/${m.slug}.${ext}` };
    }
  }
  return { ...m, photo: null };
}

export default function Home() {
  return (
    <LangProvider>
      <Stage />
      <Landing team={TEAM.map(withPhoto)} />
    </LangProvider>
  );
}
