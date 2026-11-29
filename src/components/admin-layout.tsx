import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Boxes, History, LayoutDashboard, LogOut, Mail, Menu, Package, X } from "lucide-react";

import { MiExpressLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const adminLinks = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/shipments", label: "Shipments", icon: Package },
  { to: "/admin/history", label: "Shipment history", icon: History },
  { to: "/admin/messages", label: "Contact messages", icon: Mail },
] as const;

export function AdminShell({ title, eyebrow, children }: { title: string; eyebrow: string; children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/admin", replace: true });
  }

  return (
    <div className="min-h-screen bg-brand-wash lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className={`${mobileMenuOpen ? "block" : "hidden"} bg-brand-navy text-primary-foreground lg:block`}>
        <div className="flex min-h-[76px] items-center justify-between border-b border-primary-foreground/15 px-5">
          <Link to="/admin/dashboard" aria-label="Mi-Express administration home"><MiExpressLogo inverse /></Link>
          <Button type="button" variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10 lg:hidden" aria-label="Close administrator menu" onClick={() => setMobileMenuOpen(false)}><X /></Button>
        </div>
        <div className="px-4 py-6">
          <p className="px-3 text-xs font-bold uppercase text-primary-foreground/50">Operations</p>
          <nav className="mt-3 space-y-1" aria-label="Administrator navigation">
            {adminLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-sm px-3 py-3 text-sm font-semibold text-primary-foreground/75 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground"
                activeProps={{ className: "bg-primary-foreground/15 text-primary-foreground" }}
              >
                <Icon className="size-[18px]" aria-hidden="true" />{label}
              </Link>
            ))}
          </nav>
          <div className="mt-10 border-t border-primary-foreground/15 pt-5">
            <Button asChild variant="ghost" className="w-full justify-start text-primary-foreground/75 hover:bg-primary-foreground/10 hover:text-primary-foreground">
              <Link to="/"><Boxes aria-hidden="true" /> Public website</Link>
            </Button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex min-h-[76px] items-center justify-between border-b border-border bg-card px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" size="icon" className="lg:hidden" aria-label="Open administrator menu" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}><Menu /></Button>
            <div>
              <p className="text-xs font-bold uppercase text-brand-blue">{eyebrow}</p>
              <h1 className="font-display text-2xl font-bold text-brand-navy">{title}</h1>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={handleSignOut}><LogOut aria-hidden="true" /> <span className="hidden sm:inline">Sign out</span></Button>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9">{children}</main>
      </div>
    </div>
  );
}