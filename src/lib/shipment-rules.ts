import type { ShipmentStatus } from "@/lib/logistics-types";

export function requiresStatusReason(status: ShipmentStatus) {
  return status === "Held by Customs" || status === "Seized by Law Enforcement";
}

export function hasValidStatusReason(status: ShipmentStatus, reason: string | null | undefined) {
  return !requiresStatusReason(status) || Boolean(reason?.trim());
}