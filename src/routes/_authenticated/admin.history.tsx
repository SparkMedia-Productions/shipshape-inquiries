import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { AdminShell } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminHistoryOptions, shipmentStatusOptions } from "@/lib/admin-query-options";
import { shipmentStatuses, type ShipmentStatus } from "@/lib/logistics-types";

export const Route = createFileRoute("/_authenticated/admin/history")({
  head: () => ({
    meta: [
      { title: "Shipment History | Mi-Express" },
      { name: "description", content: "Search and review previous shipment locations, status changes and administrator remarks." },
      { property: "og:title", content: "Shipment History | Mi-Express" },
      { property: "og:description", content: "A searchable history of recorded Mi-Express shipment activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminHistoryOptions("", "all", "", "", 1)),
  component: AdminHistoryPage,
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function AdminHistoryPage() {
  const [searchValue, setSearchValue] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ShipmentStatus | "all">("all");
  const [fromDraft, setFromDraft] = useState("");
  const [throughDraft, setThroughDraft] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [throughDate, setThroughDate] = useState("");
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(adminHistoryOptions(search, status, fromDate, throughDate, page));

  function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchValue.trim());
    setFromDate(fromDraft);
    setThroughDate(throughDraft);
  }

  return (
    <AdminShell title="Shipment history" eyebrow="Operations">
      <p className="text-sm text-muted-foreground">{data.total} recorded shipment update{data.total === 1 ? "" : "s"}, newest first.</p>
      <section className="mt-6 border border-border bg-card">
        <form onSubmit={handleFilter} className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_190px_160px_160px_auto] sm:p-5">
          <div className="relative"><label htmlFor="history-search" className="sr-only">Search tracking number or location</label><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input id="history-search" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Tracking number or location" className="pl-9" /></div>
          <Select value={status} onValueChange={(value) => { setStatus(shipmentStatuses.find((item) => item === value) ?? "all"); setPage(1); }}><SelectTrigger aria-label="Filter history by status"><SelectValue /></SelectTrigger><SelectContent>{shipmentStatusOptions.map((item) => <SelectItem key={item} value={item}>{item === "all" ? "All statuses" : item}</SelectItem>)}</SelectContent></Select>
          <div className="grid gap-1"><label htmlFor="history-from" className="text-xs font-semibold text-muted-foreground">From</label><Input id="history-from" type="date" value={fromDraft} onChange={(event) => setFromDraft(event.target.value)} /></div>
          <div className="grid gap-1"><label htmlFor="history-through" className="text-xs font-semibold text-muted-foreground">Through</label><Input id="history-through" type="date" value={throughDraft} onChange={(event) => setThroughDraft(event.target.value)} /></div>
          <Button type="submit" variant="outline" className="self-end">Apply filters</Button>
        </form>
        {data.rows.length === 0 ? <div className="px-5 py-12 text-center"><h2 className="font-display text-2xl font-semibold text-brand-navy">No matching activity</h2><p className="mt-1 text-sm text-muted-foreground">Movement history appears here as shipments are created and updated.</p></div> : (
          <Table><TableHeader><TableRow><TableHead>Date and time</TableHead><TableHead>Tracking number</TableHead><TableHead>Location</TableHead><TableHead>Status</TableHead><TableHead>Remarks</TableHead></TableRow></TableHeader><TableBody>{data.rows.map((row) => <TableRow key={row.id}><TableCell className="whitespace-nowrap">{formatDate(row.created_at)}</TableCell><TableCell className="font-semibold text-brand-blue">{row.tracking_number}</TableCell><TableCell>{row.location}</TableCell><TableCell>{row.status}</TableCell><TableCell className="max-w-[22rem]">{row.remarks || "—"}</TableCell></TableRow>)}</TableBody></Table>
        )}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 sm:px-5"><p className="text-xs text-muted-foreground">Page {page} of {Math.max(1, Math.ceil(data.total / data.pageSize))}</p><div className="flex gap-2"><Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button><Button type="button" variant="outline" size="sm" disabled={page * data.pageSize >= data.total} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>
      </section>
    </AdminShell>
  );
}