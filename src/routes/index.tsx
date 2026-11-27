import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Boxes, Globe2, PackageCheck, ShieldCheck, Truck } from "lucide-react";

import heroImage from "@/assets/mi-express-logistics-hero.png";
import { Eyebrow, PublicLayout } from "@/components/site-layout";
import { TrackingLookup } from "@/components/tracking-lookup";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mi-Express | Logistics & Shipment Tracking" },
      { name: "description", content: "Your trusted logistics partner for secure, efficient shipping and shipment tracking." },
      { property: "og:title", content: "Mi-Express | Logistics & Shipment Tracking" },
      { property: "og:description", content: "Fast, secure and reliable shipping solutions. Track your packages with Mi-Express." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const serviceHighlights = [
  { icon: Globe2, title: "International shipping", copy: "Coordinated transport for cargo moving across borders." },
  { icon: PackageCheck, title: "Express parcel delivery", copy: "A clear, dependable path for time-sensitive parcels." },
  { icon: Truck, title: "Road transportation", copy: "Flexible ground movement from collection to destination." },
];

const trustPoints = [
  { icon: ShieldCheck, title: "Secure handling", copy: "Careful shipment management at every step." },
  { icon: BadgeCheck, title: "Clear updates", copy: "Shipment status and movement history in one place." },
  { icon: Boxes, title: "Multiple modes", copy: "Air, sea, road and door-to-door delivery options." },
];

function HomePage() {
  return (
    <PublicLayout>
      <main>
        <section className="relative isolate flex min-h-[510px] items-center overflow-hidden bg-brand-navy text-primary-foreground sm:min-h-[570px] lg:min-h-[610px]">
          <img src={heroImage} alt="Container ship, freight truck and aircraft at an international port" className="absolute inset-0 -z-20 size-full object-cover object-center" />
          <div className="hero-photo-overlay absolute inset-0 -z-10" />
          <div className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <div className="max-w-[660px]">
              <Eyebrow><span className="text-primary-foreground/80">International freight · Air · Sea · Road</span></Eyebrow>
              <h1 className="mt-4 text-5xl font-bold leading-[0.95] sm:text-6xl lg:text-7xl">Your Trusted Logistics Partner</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-primary-foreground/85 sm:text-lg">
                Fast, secure and reliable shipping solutions. Track your packages with Mi-Express.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 bg-brand-orange px-6 text-brand-navy shadow-none hover:bg-brand-orange/90">
                  <Link to="/track">Track your shipment <ArrowRight aria-hidden="true" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 border-primary-foreground/45 bg-primary-foreground/10 px-6 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground">
                  <Link to="/services">Explore services</Link>
                </Button>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-orange" />
        </section>

        <section className="border-b border-border bg-brand-wash" aria-labelledby="home-track-heading">
          <div className="mx-auto grid max-w-[1320px] gap-5 px-5 py-8 sm:px-8 md:grid-cols-[minmax(190px,0.7fr)_1.6fr] md:items-center lg:px-10">
            <div>
              <Eyebrow>Shipment tracking</Eyebrow>
              <h2 id="home-track-heading" className="mt-1 font-display text-3xl font-bold text-brand-navy">Where is your shipment?</h2>
            </div>
            <TrackingLookup embedded />
          </div>
        </section>

        <section className="bg-background py-16 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <Eyebrow>What we move</Eyebrow>
                <h2 className="mt-3 font-display text-4xl font-bold text-brand-navy sm:text-5xl">Shipping solutions for every journey</h2>
              </div>
              <Button asChild variant="outline" className="shrink-0">
                <Link to="/services">View all services <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {serviceHighlights.map(({ icon: Icon, title, copy }, index) => (
                <article key={title} className="border-t-2 border-brand-orange bg-card p-6 shadow-[var(--shadow-harbor)] sm:p-7">
                  <div className="flex size-12 items-center justify-center bg-secondary text-primary"><Icon className="size-6" aria-hidden="true" /></div>
                  <p className="mt-5 text-xs font-bold text-brand-orange">0{index + 1}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-brand-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-navy py-16 text-primary-foreground sm:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="max-w-2xl">
              <Eyebrow><span className="text-brand-orange">Why Mi-Express</span></Eyebrow>
              <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Confidence at every handoff</h2>
              <p className="mt-4 text-base leading-7 text-primary-foreground/75">A reliable logistics experience is built on careful handling, clear information and transport that fits the shipment.</p>
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {trustPoints.map(({ icon: Icon, title, copy }) => (
                <div key={title} className="border-l border-primary-foreground/25 pl-5">
                  <Icon className="size-6 text-brand-orange" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-2xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-primary-foreground/70">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-wash py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 md:grid-cols-[1fr_0.8fr] md:items-center lg:px-10">
            <div>
              <Eyebrow>About Mi-Express</Eyebrow>
              <h2 className="mt-3 max-w-xl font-display text-4xl font-bold text-brand-navy sm:text-5xl">Moving your world closer</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                Mi-Express is committed to secure, efficient and reliable shipping. From international freight to the final delivery, every shipment deserves clear handling and dependable movement.
              </p>
            </div>
            <div className="border-l-4 border-brand-orange py-2 pl-6">
              <p className="font-display text-3xl font-semibold leading-tight text-brand-navy">“Every shipment matters. Every destination is within reach.”</p>
              <Button asChild variant="link" className="mt-3 h-auto px-0 text-primary">
                <Link to="/about">More about Mi-Express <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <div>
              <Eyebrow>We're here to help</Eyebrow>
              <h2 className="mt-2 font-display text-3xl font-bold text-brand-navy sm:text-4xl">Have a shipping question?</h2>
            </div>
            <Button asChild size="lg" className="bg-brand-blue text-primary-foreground">
              <Link to="/contact">Contact Mi-Express <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}