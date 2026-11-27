import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { MiExpressLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/track", label: "Track shipment" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About us" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-30 border-b border-border/70 bg-card">
      <div className="mx-auto flex min-h-[76px] max-w-[1320px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <Link to="/" aria-label="Mi-Express home" onClick={() => setMenuOpen(false)}>
          <MiExpressLogo />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {publicLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-semibold text-foreground/80 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
              activeOptions={{ exact: link.to === "/" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button asChild className="bg-brand-orange text-brand-navy shadow-none hover:bg-brand-orange/90">
            <Link to="/track">
              Track a package <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="lg:hidden"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {menuOpen && (
        <nav className="absolute inset-x-0 top-full border-b border-border bg-card px-5 py-4 shadow-lg lg:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-[1320px] flex-col">
            {publicLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="border-b border-border/70 py-3 text-sm font-semibold text-foreground"
                activeProps={{ className: "text-primary" }}
                activeOptions={{ exact: link.to === "/" }}
              >
                {link.label}
              </Link>
            ))}
            <Button asChild className="mt-4 bg-brand-orange text-brand-navy shadow-none hover:bg-brand-orange/90">
              <Link to="/track" onClick={() => setMenuOpen(false)}>
                Track a package <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-brand-navy text-primary-foreground">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr] lg:px-10">
        <div>
          <Link to="/" aria-label="Mi-Express home">
            <MiExpressLogo inverse />
          </Link>
          <p className="mt-5 max-w-md text-sm leading-6 text-primary-foreground/75">
            Moving your world closer with secure, efficient shipping across air, sea and road.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-bold uppercase text-primary-foreground/55">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="hover:text-brand-orange" to="/services">Services</Link></li>
              <li><Link className="hover:text-brand-orange" to="/about">About us</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-primary-foreground/55">Support</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="hover:text-brand-orange" to="/track">Track shipment</Link></li>
              <li><Link className="hover:text-brand-orange" to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-xs font-bold uppercase text-primary-foreground/55">Mi-Express</p>
            <p className="mt-3 text-sm">Moving Your World Closer.</p>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto max-w-[1320px] px-5 py-4 text-xs text-primary-foreground/60 sm:px-8 lg:px-10">
          © {new Date().getFullYear()} Mi-Express. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold uppercase tracking-normal text-brand-blue">{children}</p>;
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="border-b border-border bg-brand-wash">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 max-w-3xl text-5xl font-bold leading-[0.98] text-brand-navy sm:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
      </div>
    </section>
  );
}