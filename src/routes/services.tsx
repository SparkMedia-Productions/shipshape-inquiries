import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Box, FileCheck2, Globe2, PackageCheck, Plane, Ship, Truck, Zap } from "lucide-react";

import { Eyebrow, PageIntro, PublicLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Shipping Services | Mi-Express" },
      { name: "description", content: "Explore Mi-Express international, air, sea, road, cargo handling, customs and parcel delivery services." },
      { property: "og:title", content: "Shipping Services | Mi-Express" },
      { property: "og:description", content: "Freight and delivery options for shipments moving across borders and closer to home." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

const services = [
  { icon: Globe2, title: "International Shipping", description: "Coordinated shipping for cargo moving between countries and markets." },
  { icon: Plane, title: "Air Freight", description: "Air transport for shipments where speed and planned handling matter." },
  { icon: Ship, title: "Sea Freight", description: "Sea transport options for goods moving over long distances." },
  { icon: Truck, title: "Road Transportation", description: "Ground transport connecting collection points, ports and destinations." },
  { icon: Box, title: "Cargo Handling", description: "Careful handling for goods through key points in the shipping journey." },
  { icon: PackageCheck, title: "Door-to-Door Delivery", description: "A connected journey from the sender's door to the recipient's destination." },
  { icon: FileCheck2, title: "Customs Clearance", description: "Support with customs processes and shipment documentation." },
  { icon: Zap, title: "Express Parcel Delivery", description: "A streamlined option for parcels that need a faster route." },
];

function ServicesPage() {
  return (
    <PublicLayout>
      <main>
        <PageIntro eyebrow="Our services" title="A route for every shipment" description="Choose from international freight, cargo handling and delivery services designed to keep your shipment moving." />
        <section className="bg-background py-12 sm:py-16">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid gap-x-8 md:grid-cols-2 lg:grid-cols-4">
              {services.map(({ icon: Icon, title, description }, index) => (
                <article key={title} className="border-t border-border py-7 first:border-brand-orange md:nth-[n+3]:border-t-0 lg:nth-[n+3]:border-t lg:nth-[n+5]:border-t-0">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center bg-secondary text-primary"><Icon className="size-6" aria-hidden="true" /></span>
                    <span className="font-display text-2xl font-semibold text-brand-orange">0{index + 1}</span>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold text-brand-navy">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="bg-brand-navy py-12 text-primary-foreground sm:py-16">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-5 px-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <div><Eyebrow><span className="text-brand-orange">Start here</span></Eyebrow><h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Need help with a shipment?</h2></div>
            <Button asChild size="lg" className="bg-brand-orange text-brand-navy shadow-none hover:bg-brand-orange/90"><Link to="/contact">Talk to our team <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}