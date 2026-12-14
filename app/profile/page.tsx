import LegacyPage from "../legacy-page";
import { readLegacyTemplate } from "../legacy-template";

export default async function ProfilePage() {
  const template = await readLegacyTemplate("profile.html");
  return <LegacyPage {...template} />;
}
