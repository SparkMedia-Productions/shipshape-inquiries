import { createFileRoute } from "@tanstack/react-router";

import { PageIntro, PublicLayout } from "@/components/site-layout";
import { TrackingLookup } from "@/components/tracking-lookup";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track a Shipment | Mi-Express" },
      { name: "description", content: "Enter a Mi-Express tracking number to view shipment status and movement history." },
      { property: "og:title", content: "Track a Shipment | Mi-Express" },
      { property: "og:description", content: "View current shipment status and the complete recorded movement history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  return (
    <PublicLayout>
      <main>
        <PageIntro eyebrow="Shipment tracking" title="Track your shipment" description="Enter your tracking number to see its current status, locations and movement history." />
        <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <TrackingLookup />
        </section>
      </main>
    </PublicLayout>
  );
}