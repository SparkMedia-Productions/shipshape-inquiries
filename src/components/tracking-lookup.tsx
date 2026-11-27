import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Clock3, MapPin, PackageCheck, Search, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lookupShipment } from "@/lib/logistics.functions";
import { shipmentStatuses, type ShipmentStatus, type TrackedShipment } from "@/lib/logistics-types";

const statusColors: Record<ShipmentStatus, string> = {
  Pending: "bg-status-pending/10 text-status-pending",
  Cleared: "bg-status-cleared/10 text-status-cleared",
  "In Transit": "bg-status-transit/10 text-status-transit",
  "Held by Customs": "bg-status-held/10 text-status-held",
  "Seized by Law Enforcement": "bg-status-seized/10 text-status-seized",
  Delivered: "bg-status-delivered/10 text-status-delivered",
};

function formatDate(value: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function ShipmentResult({ shipment }: { shipment: TrackedShipment }) {
  const isAlertStatus = shipment.status === "Held by Customs" || shipment.status === "Seized by Law Enforcement";
  const progressIndex = shipmentStatuses.indexOf(shipment.status);
  const history = [...shipment.history].reverse();

  return (
    <section className="mt-8 border-t border-border pt-7" aria-live="polite">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase text-muted-foreground">Tracking number</p>
          <h2 className="mt-1 break-all font-display text-3xl font-bold text-brand-navy">{shipment.trackingNumber}</h2>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-sm px-3 py-1.5 text-sm font-bold ${statusColors[shipment.status]}`}>
          <span className="size-2 rounded-full bg-current" />{shipment.status}
        </span>
      </div>

      {isAlertStatus && (
        <div className={`mt-6 flex gap-3 border-l-4 p-4 ${shipment.status === "Held by Customs" ? "border-status-held bg-status-held/10 text-status-held" : "border-status-seized bg-status-seized/10 text-status-seized"}`}>
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Shipment requires attention</p>
            <p className="mt-1 text-sm leading-6">{shipment.statusReason || "Please contact Mi-Express for an update."}</p>
          </div>
        </div>
      )}

      <div className="mt-7 grid gap-7 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {shipmentStatuses.map((status, index) => {
              const complete = index < progressIndex;
              const current = index === progressIndex;
              return (
                <div key={status} className={`min-h-20 border-t-2 pt-3 ${complete || current ? "border-brand-orange" : "border-border"}`}>
                  <span className={`inline-flex size-6 items-center justify-center rounded-full ${complete ? "bg-brand-blue text-primary-foreground" : current ? "bg-brand-orange text-brand-navy" : "bg-muted text-muted-foreground"}`}>
                    {complete ? <Check className="size-4" /> : <span className="size-1.5 rounded-full bg-current" />}
                  </span>
                  <p className={`mt-2 text-xs leading-4 ${current ? "font-bold text-brand-navy" : "text-muted-foreground"}`}>{status}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 border-y border-border py-4 text-sm">
            <div><p className="text-xs text-muted-foreground">Origin</p><p className="mt-1 font-semibold">{shipment.origin}</p></div>
            <ArrowRight className="size-4 text-brand-orange" aria-hidden="true" />
            <div><p className="text-xs text-muted-foreground">Current location</p><p className="mt-1 font-semibold">{shipment.currentLocation}</p></div>
            <ArrowRight className="size-4 text-brand-orange" aria-hidden="true" />
            <div><p className="text-xs text-muted-foreground">Destination</p><p className="mt-1 font-semibold">{shipment.destination}</p></div>
          </div>

          <div className="mt-6">
            <h3 className="font-display text-2xl font-bold text-brand-navy">Shipment movement</h3>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No movement updates have been recorded yet.</p>
            ) : (
              <ol className="mt-4 space-y-0">
                {history.map((entry, index) => (
                  <li key={`${entry.createdAt}-${index}`} className="relative grid grid-cols-[22px_1fr] gap-3 pb-5 last:pb-0">
                    {index < history.length - 1 && <span className="absolute left-[10px] top-5 h-full w-px bg-border" />}
                    <span className="relative z-10 mt-1 flex size-[22px] items-center justify-center rounded-full border border-brand-blue bg-card text-brand-blue">
                      <MapPin className="size-3" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{entry.location}</p>
                        <span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${statusColors[entry.status]}`}>{entry.status}</span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="size-3" aria-hidden="true" />{formatDate(entry.createdAt)}</p>
                      {entry.remarks && <p className="mt-2 text-sm text-muted-foreground">{entry.remarks}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <aside className="border-l border-border pl-0 lg:pl-7">
          <h3 className="font-display text-2xl font-bold text-brand-navy">Shipment details</h3>
          <dl className="mt-4 divide-y divide-border text-sm">
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Sender</dt><dd className="font-medium">{shipment.senderName || "Not provided"}</dd></div>
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Receiver</dt><dd className="font-medium">{shipment.receiverName || "Not provided"}</dd></div>
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Contents</dt><dd className="font-medium">{shipment.contents}</dd></div>
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Charge amount</dt><dd className="font-medium">{shipment.chargeAmount.toFixed(2)}</dd></div>
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Created</dt><dd className="font-medium">{formatDate(shipment.createdAt)}</dd></div>
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Last updated</dt><dd className="font-medium">{formatDate(shipment.updatedAt)}</dd></div>
            <div className="grid grid-cols-[8rem_1fr] gap-3 py-3"><dt className="text-muted-foreground">Estimated delivery</dt><dd className="font-medium">{shipment.estimatedDelivery ? formatDate(shipment.estimatedDelivery) : "Not available"}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

export function TrackingLookup({ embedded = false }: { embedded?: boolean }) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipment, setShipment] = useState<TrackedShipment | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const lookup = useServerFn(lookupShipment);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = trackingNumber.trim();
    setHasSearched(true);
    setShipment(null);
    setErrorMessage("");
    if (!query) {
      setErrorMessage("Enter a tracking number to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await lookup({ data: { trackingNumber: query } });
      setShipment(result.shipment);
    } catch {
      setErrorMessage("We couldn’t retrieve this shipment right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={embedded ? "w-full" : "w-full max-w-3xl"}>
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor={embedded ? "home-tracking-number" : "tracking-number"}>Tracking number</label>
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={embedded ? "home-tracking-number" : "tracking-number"}
            autoComplete="off"
            autoCapitalize="characters"
            value={trackingNumber}
            onChange={(event) => setTrackingNumber(event.target.value)}
            placeholder="Enter your tracking number"
            className="h-12 border-border bg-card pl-12 text-base"
            maxLength={48}
          />
        </div>
        <Button type="submit" size="lg" className="h-12 bg-brand-orange px-7 text-brand-navy shadow-none hover:bg-brand-orange/90" disabled={isLoading}>
          {isLoading ? "Checking…" : "Track shipment"}
          {!isLoading && <ArrowRight aria-hidden="true" />}
        </Button>
      </form>

      {errorMessage && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{errorMessage}</p>}
      {hasSearched && !isLoading && !errorMessage && !shipment && (
        <div className="mt-6 flex items-start gap-3 border-l-4 border-brand-orange bg-brand-orange/10 p-4" role="status">
          <PackageCheck className="mt-0.5 size-5 shrink-0 text-brand-navy" aria-hidden="true" />
          <div><p className="font-semibold text-brand-navy">Shipment not found</p><p className="mt-1 text-sm text-foreground/75">Check the tracking number and try again.</p></div>
        </div>
      )}
      {shipment && <ShipmentResult shipment={shipment} />}
    </div>
  );
}