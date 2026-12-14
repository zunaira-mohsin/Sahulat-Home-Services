import LegacyPage from "./legacy-page";
import { readLegacyTemplate } from "./legacy-template";

export default async function HomePage() {
  const template = await readLegacyTemplate("index.html");
  return <LegacyPage {...template} showWelcome />;
}
