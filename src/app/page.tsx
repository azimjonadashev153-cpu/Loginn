import NavigatorApp from "@/components/navigator-app";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await db.execute(sql`select 1`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Navigator AI",
            applicationCategory: "TravelApplication",
            operatingSystem: "Web, iOS, Android",
            description: "Intelligent navigation, live traffic, weather, local discovery, prayer times, currency, and safety in one privacy-first app.",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <NavigatorApp />
    </>
  );
}
