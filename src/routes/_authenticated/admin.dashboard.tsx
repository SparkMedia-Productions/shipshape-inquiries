import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Inbox, Package, TrendingUp } from "lucide-react";

import { AdminShell } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminDashboardOptions } from "@/lib/admin-query-options";
import type { ShipmentStatus } from "@/lib/logistics-types";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Operations Overview | Mi-Express" },
      { name: "description", content: "Review shipment activity and current status totals in the Mi-Express administrator workspace." },
      { property: "og:title", content: "Operations Overview | Mi-Express" },
      { property: "og:description", content: "Mi-Express shipment operations overview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminDashboardOptions),
  component: AdminDashboardPage,
});

const metricCards = [
  { key: "total", label: "Total shipments", tone: "text-brand-blue" },
  { key: "pending", label: "Pending", tone: "text-status-pending" },
  { key: "cleared", label: "Cleared", tone: "text-status-cleared" },
  { key: "inTransit", label: "In transit", tone: "text-status-transit" },
  { key: "held", label: "Held by customs", tone: "text-status-held" },
  { key: "seized", label: "Seized", tone: "text-status-seized" },
  { key: "delivered", label: "Delivered", tone: "text-status-delivered" },
] as const;

const statusColor: Record<ShipmentStatus, string> = {
  Pending: "bg-status-pending/10 text-status-pending",
  Cleared: "bg-status-cleared/10 text-status-cleared",
  "In Transit": "bg-status-transit/10 text-status-transit",
  "Held by Customs": "bg-status-held/10 text-status-held",
  "Seized by Law Enforcement": "bg-status-seized/10 text-status-seized",
  Delivered: "bg-status-delivered/10 text-status-delivered",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

function AdminDashboardPage() {
  const { data } = useSuspenseQuery(adminDashboardOptions);

  return (
    <AdminShell title="Operations overview" eyebrow="Dashboard">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><p className="text-sm text-muted-foreground">A live view of shipment activity.</p><p className="mt-1 text-xs text-muted-foreground">No sample records are included.</p></div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline"><Link to="/admin/messages"><Inbox aria-hidden="true" /> Messages{data.unreadMessages > 0 && <span className="ml-1 inline-flex min-w-5 justify-center rounded-full bg-brand-orange px-1 text-xs font-bold text-brand-navy">{data.unreadMessages}</span>}</Link></Button>
          <Button asChild className="bg-brand-blue text-primary-foreground"><Link to="/admin/shipments"><Package aria-hidden="true" /> Manage shipments</Link></Button>
        </div>
      </div>

      <section className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-label="Shipment totals">
        {metricCards.map((metric) => (
          <article key={metric.key} className="border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-muted-foreground sm:text-sm">{metric.label}</p>{metric.key === "total" && <TrendingUp className="size-4 text-brand-orange" aria-hidden="true" />}</div>
            <p className={`mt-3 font-display text-4xl font-bold ${metric.tone}`}>{data.counts[metric.key]}</p>
          </article>
        ))}
      </section>

      <section className="mt-9 border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
          <div><p className="text-xs font-bold uppercase text-brand-blue">Recent activity</p><h2 className="mt-1 font-display text-2xl font-bold text-brand-navy">Latest shipments</h2></div>
          <Button asChild variant="link" className="px-0"><Link to="/admin/shipments">View all <ArrowRight aria-hidden="true" /></Link></Button>
        </div>
        {data.recentShipments.length === 0 ? (
          <div className="px-5 py-12 text-center"><Package className="mx-auto size-8 text-muted-foreground" aria-hidden="true" /><h3 className="mt-3 font-display text-2xl font-semibold text-brand-navy">No shipments yet</h3><p className="mt-1 text-sm text-muted-foreground">Create the first shipment to start using the operations dashboard.</p><Button asChild className="mt-5 bg-brand-blue text-primary-foreground"><Link to="/admin/shipments">Add a shipment</Link></Button></div>
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Tracking number</TableHead><TableHead>Receiver</TableHead><TableHead>Current location</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead></TableRow></TableHeader>
            <TableBody>{data.recentShipments.map((shipment) => <TableRow key={shipment.id}><TableCell className="font-semibold text-brand-blue">{shipment.tracking_number}</TableCell><TableCell>{shipment.receiver_name || "—"}</TableCell><TableCell>{shipment.current_location}</TableCell><TableCell><span className={`rounded-sm px-2 py-1 text-xs font-semibold ${statusColor[shipment.status]}`}>{shipment.status}</span></TableCell><TableCell>{formatDate(shipment.created_at)}</TableCell></TableRow>)}</TableBody>
          </Table>
        )}
      </section>
    </AdminShell>
  );
}