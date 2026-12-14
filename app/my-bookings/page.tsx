import LegacyPage from "../legacy-page";
import { readLegacyTemplate } from "../legacy-template";

export default async function MyBookingsPage() {
  const template = await readLegacyTemplate("my-bookings.html");
  return <LegacyPage {...template} />;
}
