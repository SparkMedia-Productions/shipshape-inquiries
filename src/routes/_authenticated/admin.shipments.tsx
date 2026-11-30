import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Package, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin-layout";
import { ShipmentForm, type ShipmentFormValues } from "@/components/shipment-form";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteAdminShipment, listAdminShipments, saveAdminShipment } from "@/lib/admin.functions";
import { adminDashboardOptions, adminShipmentsOptions, shipmentStatusOptions } from "@/lib/admin-query-options";
import { shipmentStatuses, type ShipmentStatus } from "@/lib/logistics-types";

export const Route = createFileRoute("/_authenticated/admin/shipments")({
  head: () => ({
    meta: [
      { title: "Manage Shipments | Mi-Express" },
      { name: "description", content: "Search, create, update and remove Mi-Express shipment records." },
      { property: "og:title", content: "Manage Shipments | Mi-Express" },
      { property: "og:description", content: "Administrator tools for persistent Mi-Express shipment records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminShipmentsOptions("", "all", 1)),
  component: AdminShipmentsPage,
});

const statusColor: Record<ShipmentStatus, string> = {
  Pending: "bg-status-pending/10 text-status-pending",
  Cleared: "bg-status-cleared/10 text-status-cleared",
  "In Transit": "bg-status-transit/10 text-status-transit",
  "Held by Customs": "bg-status-held/10 text-status-held",
  "Seized by Law Enforcement": "bg-status-seized/10 text-status-seized",
  Delivered: "bg-status-delivered/10 text-status-delivered",
};

function AdminShipmentsPage() {
  const [searchValue, setSearchValue] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ShipmentStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<"new" | string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<{ id: string; trackingNumber: string } | null>(null);
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(adminShipmentsOptions(search, status, page));
  const saveShipment = useServerFn(saveAdminShipment);
  const deleteShipment = useServerFn(deleteAdminShipment);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchValue.trim());
  }

  async function handleSave(values: ShipmentFormValues) {
    setSaving(true);
    setFormError("");
    try {
      const result = await saveShipment({ data: values });
      toast.success(values.id ? "Shipment updated." : `Shipment created: ${result?.tracking_number ?? "tracking number saved"}`);
      setEditing(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-shipments"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-history"] }),
      ]);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Shipment could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteShipment({ data: { id: deleting.id } });
      toast.success("Shipment deleted.");
      setDeleting(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-shipments"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-history"] }),
      ]);
    } catch {
      toast.error("Shipment could not be deleted.");
    }
  }

  return (
    <AdminShell title="Shipments" eyebrow="Operations">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-muted-foreground">{data.total} shipment{data.total === 1 ? "" : "s"} in the database.</p>
        <Button type="button" className="bg-brand-blue text-primary-foreground" onClick={() => { setFormError(""); setEditing("new"); }}><Plus aria-hidden="true" /> Add shipment</Button>
      </div>

      {editing !== null && (
        <section className="mt-6 border border-border border-t-4 border-t-brand-orange bg-card p-5 sm:p-7">
          <div className="mb-6"><p className="text-xs font-bold uppercase text-brand-blue">Shipment record</p><h2 className="mt-1 font-display text-3xl font-bold text-brand-navy">{editing === "new" ? "Create shipment" : "Edit shipment"}</h2></div>
          <ShipmentForm
            key={editing}
            shipment={editing === "new" ? null : data.rows.find((row) => row.id === editing) ?? null}
            onSave={handleSave}
            onCancel={() => { setEditing(null); setFormError(""); }}
            isSaving={saving}
            errorMessage={formError}
          />
        </section>
      )}

      <section className="mt-6 border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <form onSubmit={handleSearch} className="flex min-w-0 flex-1 gap-2">
            <label htmlFor="shipment-search" className="sr-only">Search tracking number or receiver</label>
            <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input id="shipment-search" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Tracking number or receiver" className="pl-9" /></div>
            <Button type="submit" variant="outline">Search</Button>
          </form>
          <Select value={status} onValueChange={(value) => { setStatus(shipmentStatuses.find((item) => item === value) ?? "all"); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-52" aria-label="Filter by shipment status"><SelectValue placeholder="All statuses" /></SelectTrigger>
            <SelectContent>{shipmentStatusOptions.map((item) => <SelectItem key={item} value={item}>{item === "all" ? "All statuses" : item}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {data.rows.length === 0 ? (
          <div className="px-5 py-12 text-center"><Package className="mx-auto size-8 text-muted-foreground" aria-hidden="true" /><h3 className="mt-3 font-display text-2xl font-semibold text-brand-navy">No matching shipments</h3><p className="mt-1 text-sm text-muted-foreground">Try another search or add a new shipment.</p></div>
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Tracking number</TableHead><TableHead>Receiver</TableHead><TableHead>Current location</TableHead><TableHead>Status</TableHead><TableHead>Charge</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
            <TableBody>{data.rows.map((row) => <TableRow key={row.id}><TableCell className="font-semibold text-brand-blue">{row.tracking_number}</TableCell><TableCell>{row.receiver_name || "—"}</TableCell><TableCell>{row.current_location}</TableCell><TableCell><span className={`rounded-sm px-2 py-1 text-xs font-semibold ${statusColor[row.status]}`}>{row.status}</span></TableCell><TableCell>{row.charge_amount.toFixed(2)}</TableCell><TableCell><div className="flex justify-end gap-1"><Button type="button" variant="outline" size="sm" onClick={() => { setFormError(""); setEditing(row.id); }}>Edit</Button><Button type="button" variant="ghost" size="icon" aria-label={`Delete ${row.tracking_number}`} onClick={() => setDeleting({ id: row.id, trackingNumber: row.tracking_number })}><Trash2 className="size-4 text-destructive" aria-hidden="true" /></Button></div></TableCell></TableRow>)}</TableBody>
          </Table>
        )}

        <div className="flex items-center justify-between border-t border-border px-4 py-3 sm:px-5">
          <p className="text-xs text-muted-foreground">Page {page} of {Math.max(1, Math.ceil(data.total / data.pageSize))}</p>
          <div className="flex gap-2"><Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button><Button type="button" variant="outline" size="sm" disabled={page * data.pageSize >= data.total} onClick={() => setPage((value) => value + 1)}>Next</Button></div>
        </div>
      </section>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete this shipment?</AlertDialogTitle><AlertDialogDescription>This removes shipment {deleting?.trackingNumber ?? ""} and its movement history. This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={(event) => { event.preventDefault(); void handleDelete(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete shipment</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminShell>
  );
}