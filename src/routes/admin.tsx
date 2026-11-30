import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

import { MiExpressLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administrator Sign In | Mi-Express" },
      { name: "description", content: "Sign in to the Mi-Express administrator workspace." },
      { property: "og:title", content: "Administrator Sign In | Mi-Express" },
      { property: "og:description", content: "Secure access to Mi-Express shipment operations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminSignInPage,
});

function AdminSignInPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        toast.error("The email or password could not be verified.");
        return;
      }

      const { data: hasAdminRole, error: roleError } = await supabase.rpc("has_role", {
        _user_id: data.user.id,
        _role: "admin",
      });
      if (roleError) {
        await supabase.auth.signOut();
        toast.error("Administrator access could not be verified.");
        return;
      }

      if (!hasAdminRole) {
        const { error: claimError } = await supabase.rpc("claim_first_admin");
        if (claimError) {
          await supabase.auth.signOut();
          toast.error("This account is not authorized for administrator access.");
          return;
        }
      }

      toast.success("Administrator access verified.");
      await navigate({ to: "/admin/dashboard" });
    } catch {
      toast.error("Sign in is temporarily unavailable. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-brand-wash lg:grid-cols-[1fr_0.85fr]">
      <section className="relative hidden overflow-hidden bg-brand-navy p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-y-0 right-0 w-1 bg-brand-orange" />
        <Link to="/" aria-label="Mi-Express home"><MiExpressLogo inverse /></Link>
        <div className="max-w-xl pb-16">
          <p className="text-xs font-bold uppercase text-brand-orange">Administrator workspace</p>
          <h1 className="mt-4 font-display text-6xl font-bold leading-[0.94]">Keep every shipment moving.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-primary-foreground/75">Manage shipment records, review movement history and keep customers up to date.</p>
        </div>
        <p className="text-sm text-primary-foreground/60">Mi-Express · Moving Your World Closer</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-[430px]">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" aria-hidden="true" /> Back to Mi-Express</Link>
          <div className="mt-10 lg:hidden"><MiExpressLogo /></div>
          <div className="mt-8 border-t-4 border-brand-orange bg-card p-6 shadow-[var(--shadow-harbor)] sm:p-8">
            <div className="flex size-11 items-center justify-center bg-secondary text-primary"><LockKeyhole className="size-5" aria-hidden="true" /></div>
            <p className="mt-6 text-xs font-bold uppercase text-brand-blue">Administrator access</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-brand-navy">Sign in</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Use your authorized Mi-Express administrator account.</p>
            <form className="mt-7 grid gap-5" onSubmit={handleSubmit}>
              <div className="grid gap-2"><label htmlFor="admin-email" className="text-sm font-semibold">Email address</label><Input id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} /></div>
              <div className="grid gap-2"><label htmlFor="admin-password" className="text-sm font-semibold">Password</label><Input id="admin-password" name="password" type="password" autoComplete="current-password" required /></div>
              <Button type="submit" size="lg" className="mt-1 h-12 bg-brand-blue text-primary-foreground" disabled={isSubmitting}>{isSubmitting ? "Verifying…" : "Sign in securely"}</Button>
            </form>
            <p className="mt-5 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Administrator accounts are managed by the project owner. Public account creation is disabled.</p>
          </div>
        </div>
      </section>
    </main>
  );
}