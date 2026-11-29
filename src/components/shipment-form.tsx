import { useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/integrations/supabase/types";
import { shipmentStatuses, type ShipmentStatus } from "@/lib/logistics-types";
import { requiresStatusReason } from "@/lib/shipment-rules";

const formValueSchema = z.object({
  id: z.string().uuid().optional(),
  trackingNumber: z.string(),
  senderName: z.string(),
  receiverName: z.string(),
  receiverEmail: z.string(),
  origin: z.string(),
  currentLocation: z.string(),
  destination: z.string(),
  contents: z.string(),
  chargeAmount: z.number(),
  status: z.enum(shipmentStatuses),
  statusReason: z.string(),
  estimatedDelivery: z.string(),
  additionalNotes: z.string(),
  remarks: z.string(),
});

export type ShipmentFormValues = z.infer<typeof formValueSchema>;

interface ShipmentFormProps {
  shipment?: Tables<"shipments"> | null;
  onSave: (values: ShipmentFormValues) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
  errorMessage: string;
}

export function ShipmentForm({ shipment, onSave, onCancel, isSaving, errorMessage }: ShipmentFormProps) {
  const [status, setStatus] = useState<ShipmentStatus>(shipment?.status ?? "Pending");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = formValueSchema.parse({
      id: shipment?.id,
      trackingNumber: String(formData.get("trackingNumber") ?? ""),
      senderName: String(formData.get("senderName") ?? ""),
      receiverName: String(formData.get("receiverName") ?? ""),
      receiverEmail: String(formData.get("receiverEmail") ?? ""),
      origin: String(formData.get("origin") ?? ""),
      currentLocation: String(formData.get("currentLocation") ?? ""),
      destination: String(formData.get("destination") ?? ""),
      contents: String(formData.get("contents") ?? ""),
      chargeAmount: Number(formData.get("chargeAmount")),
      status,
      statusReason: String(formData.get("statusReason") ?? ""),
      estimatedDelivery: String(formData.get("estimatedDelivery") ?? ""),
      additionalNotes: String(formData.get("additionalNotes") ?? ""),
      remarks: String(formData.get("remarks") ?? ""),
    });
    await onSave(values);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="grid gap-2"><label htmlFor="shipment-tracking" className="text-sm font-semibold">Tracking number <span className="font-normal text-muted-foreground">(optional)</span></label><Input id="shipment-tracking" name="trackingNumber" maxLength={48} defaultValue={shipment?.tracking_number ?? ""} placeholder="Leave blank to generate automatically" /></div>
        <div className="grid gap-2"><label htmlFor="shipment-sender" className="text-sm font-semibold">Sender name</label><Input id="shipment-sender" name="senderName" maxLength={120} defaultValue={shipment?.sender_name ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-receiver" className="text-sm font-semibold">Receiver name</label><Input id="shipment-receiver" name="receiverName" maxLength={120} defaultValue={shipment?.receiver_name ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-email" className="text-sm font-semibold">Receiver email</label><Input id="shipment-email" name="receiverEmail" type="email" maxLength={254} defaultValue={shipment?.receiver_email ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-origin" className="text-sm font-semibold">Origin location</label><Input id="shipment-origin" name="origin" required minLength={2} maxLength={160} defaultValue={shipment?.origin ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-current-location" className="text-sm font-semibold">Current location</label><Input id="shipment-current-location" name="currentLocation" required minLength={2} maxLength={160} defaultValue={shipment?.current_location ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-destination" className="text-sm font-semibold">Destination</label><Input id="shipment-destination" name="destination" required minLength={2} maxLength={160} defaultValue={shipment?.destination ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-contents" className="text-sm font-semibold">Shipment contents</label><Input id="shipment-contents" name="contents" required minLength={2} maxLength={1000} defaultValue={shipment?.contents ?? ""} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-charge" className="text-sm font-semibold">Charge amount</label><Input id="shipment-charge" name="chargeAmount" type="number" min="0" step="0.01" required defaultValue={shipment?.charge_amount ?? 0} /></div>
        <div className="grid gap-2"><label htmlFor="shipment-status" className="text-sm font-semibold">Shipment status</label><Select value={status} onValueChange={(value) => { const next = shipmentStatuses.find((item) => item === value); if (next) setStatus(next); }}><SelectTrigger id="shipment-status"><SelectValue /></SelectTrigger><SelectContent>{shipmentStatuses.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div>
        <div className="grid gap-2"><label htmlFor="shipment-delivery" className="text-sm font-semibold">Estimated delivery</label><Input id="shipment-delivery" name="estimatedDelivery" type="date" defaultValue={shipment?.estimated_delivery ?? ""} /></div>
      </div>

      {requiresStatusReason(status) && (
        <div className="grid gap-2 border-l-4 border-status-held bg-status-held/10 p-4">
          <label htmlFor="shipment-reason" className="text-sm font-bold">Customs / seizure explanation <span aria-hidden="true">*</span></label>
          <Textarea id="shipment-reason" name="statusReason" required maxLength={2000} defaultValue={shipment?.status_reason ?? ""} placeholder="Enter the reason shown to the customer" rows={3} />
        </div>
      )}

      {shipment && <div className="grid gap-2"><label htmlFor="shipment-remarks" className="text-sm font-semibold">Update remarks <span className="font-normal text-muted-foreground">(optional)</span></label><Textarea id="shipment-remarks" name="remarks" maxLength={1000} placeholder="Add a note to this activity record" rows={2} /></div>}
      <div className="grid gap-2"><label htmlFor="shipment-notes" className="text-sm font-semibold">Additional notes <span className="font-normal text-muted-foreground">(optional)</span></label><Textarea id="shipment-notes" name="additionalNotes" maxLength={5000} defaultValue={shipment?.additional_notes ?? ""} rows={3} /></div>

      {errorMessage && <p role="alert" className="text-sm font-medium text-destructive">{errorMessage}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" className="bg-brand-blue text-primary-foreground" disabled={isSaving}>{isSaving ? "Saving…" : shipment ? "Save changes" : "Create shipment"}</Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
      </div>
    </form>
  );
}