import GymSite from "@/components/GymSite";
import { business } from "@/lib/data";

export default function Home() {
  const schema = { "@context": "https://schema.org", "@type": "HealthClub", name: business.name, telephone: business.phone, address: { "@type": "PostalAddress", addressLocality: "Fushë Kosovë", addressCountry: "XK" }, openingHours: ["Mo-Sa 06:00-23:00"], sameAs: [business.instagram] };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /><GymSite /></>;
}
