import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { PageIntro, PublicLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactMessage } from "@/lib/logistics.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Mi-Express | Shipping Enquiries" },
      { name: "description", content: "Send a shipping question or enquiry to the Mi-Express team." },
      { property: "og:title", content: "Contact Mi-Express | Shipping Enquiries" },
      { property: "og:description", content: "Send a message to the Mi-Express team about your shipping needs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitMessage = useServerFn(submitContactMessage);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const data = {
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    setIsSubmitting(true);
    try {
      await submitMessage({ data });
      form.reset();
      toast.success("Your message has been sent to Mi-Express.");
    } catch {
      toast.error("We couldn’t send your message. Please check the form and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PublicLayout>
      <main>
        <PageIntro eyebrow="Contact" title="How can we help?" description="Send a message about a shipment or ask us about the services you need." />
        <section className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[0.7fr_1.3fr] lg:px-10">
          <div className="border-l-4 border-brand-orange pl-6">
            <h2 className="font-display text-3xl font-bold text-brand-navy">Send us a message</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Share a few details and the Mi-Express team will have your enquiry on record.</p>
          </div>
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2"><label className="text-sm font-semibold" htmlFor="contact-name">Full name</label><Input id="contact-name" name="fullName" required minLength={2} maxLength={120} autoComplete="name" /></div>
              <div className="grid gap-2"><label className="text-sm font-semibold" htmlFor="contact-email">Email address</label><Input id="contact-email" name="email" type="email" required maxLength={254} autoComplete="email" /></div>
            </div>
            <div className="grid gap-2"><label className="text-sm font-semibold" htmlFor="contact-subject">Subject</label><Input id="contact-subject" name="subject" required minLength={3} maxLength={160} /></div>
            <div className="grid gap-2"><label className="text-sm font-semibold" htmlFor="contact-message">Message</label><Textarea id="contact-message" name="message" required minLength={10} maxLength={5000} rows={6} /></div>
            <div><Button type="submit" size="lg" className="bg-brand-blue text-primary-foreground" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send message"}</Button></div>
          </form>
        </section>
      </main>
    </PublicLayout>
  );
}