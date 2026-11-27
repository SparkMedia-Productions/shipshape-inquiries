import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Compass, ShieldCheck, Waypoints } from "lucide-react";

import { Eyebrow, PageIntro, PublicLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Mi-Express | Moving Your World Closer" },
      { name: "description", content: "Learn about Mi-Express and its commitment to secure, efficient and reliable shipping." },
      { property: "og:title", content: "About Mi-Express | Moving Your World Closer" },
      { property: "og:description", content: "A logistics partner focused on dependable movement and clear shipment information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const principles = [
  { icon: ShieldCheck, title: "Security in every handoff", text: "We put care and clear accountability at the center of shipment handling." },
  { icon: Waypoints, title: "Movement made visible", text: "Shipment status and recorded locations help customers follow the journey." },
  { icon: Compass, title: "A practical path forward", text: "Air, sea, road and delivery options help shape a route around each shipment." },
];

function AboutPage() {
  return (
    <PublicLayout>
      <main>
        <PageIntro eyebrow="About Mi-Express" title="Moving your world closer" description="Mi-Express is committed to making shipping secure, efficient and dependable—from the first handoff to the final destination." />
        <section className="bg-background py-14 sm:py-20">
          <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr] lg:px-10">
            <div><Eyebrow>Our commitment</Eyebrow><h2 className="mt-3 font-display text-4xl font-bold text-brand-navy sm:text-5xl">Logistics with care and clarity</h2></div>
            <div className="space-y-5 text-base leading-7 text-muted-foreground">
              <p>Mi-Express brings together international shipping, freight, cargo handling and delivery services to help goods move across borders and closer to the people who need them.</p>
              <p>We believe a dependable logistics experience should be easy to follow. Customers can check a shipment's current status and review its recorded movement history using a tracking number.</p>
              <p>From secure handling to clear communication, our focus is on making each stage of the journey more straightforward.</p>
            </div>
          </div>
        </section>
        <section className="bg-brand-wash py-14 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <Eyebrow>How we work</Eyebrow>
            <h2 className="mt-3 font-display text-4xl font-bold text-brand-navy sm:text-5xl">A steady approach to every shipment</h2>
            <div className="mt-9 grid gap-8 md:grid-cols-3">
              {principles.map(({ icon: Icon, title, text }, index) => (
                <article key={title} className="border-t-2 border-brand-blue pt-6">
                  <div className="flex items-center justify-between"><Icon className="size-7 text-brand-blue" aria-hidden="true" /><span className="font-display text-2xl font-semibold text-brand-orange">0{index + 1}</span></div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-brand-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
                </article>
              ))}
            </div>
            <Button asChild className="mt-10 bg-brand-blue text-primary-foreground"><Link to="/services">Explore our services <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}