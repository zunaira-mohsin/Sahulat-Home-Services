import LegacyPage from "../legacy-page";
import { readLegacyTemplate } from "../legacy-template";

export default async function ProvidersPage() {
  const template = await readLegacyTemplate("providers.html");
  return <LegacyPage {...template} />;
}
