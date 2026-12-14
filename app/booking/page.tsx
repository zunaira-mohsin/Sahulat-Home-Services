import LegacyPage from "../legacy-page";
import { readLegacyTemplate } from "../legacy-template";

export default async function BookingPage() {
  const template = await readLegacyTemplate("booking.html");
  return <LegacyPage {...template} />;
}
