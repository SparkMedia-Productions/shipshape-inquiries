import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Mail, MailOpen } from "lucide-react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { adminContactMessagesOptions } from "@/lib/admin-query-options";
import { setAdminContactMessageRead } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/messages")({
  head: () => ({
    meta: [
      { title: "Contact Messages | Mi-Express" },
      { name: "description", content: "Review enquiries submitted through the Mi-Express contact form." },
      { property: "og:title", content: "Contact Messages | Mi-Express" },
      { property: "og:description", content: "A private inbox for Mi-Express contact enquiries." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminContactMessagesOptions),
  component: AdminMessagesPage,
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function AdminMessagesPage() {
  const { data: messages } = useSuspenseQuery(adminContactMessagesOptions);
  const queryClient = useQueryClient();
  const updateReadState = useServerFn(setAdminContactMessageRead);

  async function toggleRead(id: string, read: boolean) {
    try {
      await updateReadState({ data: { id, read } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-contact-messages"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      ]);
    } catch {
      toast.error("Message status could not be updated.");
    }
  }

  return (
    <AdminShell title="Contact messages" eyebrow="Inbox">
      <p className="text-sm text-muted-foreground">Recent enquiries received through the public contact form.</p>
      {messages.length === 0 ? (
        <section className="mt-6 border border-border bg-card px-5 py-14 text-center"><Mail className="mx-auto size-8 text-muted-foreground" aria-hidden="true" /><h2 className="mt-3 font-display text-2xl font-semibold text-brand-navy">No messages yet</h2><p className="mt-1 text-sm text-muted-foreground">New enquiries will appear here.</p></section>
      ) : (
        <div className="mt-6 space-y-3">
          {messages.map((message) => {
            const isRead = message.read_at !== null;
            return (
              <article key={message.id} className={`border bg-card p-5 sm:p-6 ${isRead ? "border-border" : "border-l-4 border-l-brand-orange border-y-border border-r-border"}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-2xl font-bold text-brand-navy">{message.subject}</h2><span className={`rounded-sm px-2 py-1 text-xs font-semibold ${isRead ? "bg-muted text-muted-foreground" : "bg-brand-orange/15 text-brand-navy"}`}>{isRead ? "Read" : "New"}</span></div>
                    <p className="mt-2 text-sm font-semibold">{message.full_name} <span className="font-normal text-muted-foreground">· {message.email}</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(message.created_at)}</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => void toggleRead(message.id, !isRead)}>{isRead ? <Mail aria-hidden="true" /> : <MailOpen aria-hidden="true" />}{isRead ? "Mark unread" : "Mark read"}</Button>
                </div>
                <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-foreground/85">{message.message}</p>
              </article>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}