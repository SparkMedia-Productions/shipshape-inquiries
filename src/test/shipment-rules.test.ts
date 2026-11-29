import { describe, expect, it } from "vitest";

import { shipmentStatuses } from "@/lib/logistics-types";
import { hasValidStatusReason, requiresStatusReason } from "@/lib/shipment-rules";

describe("Mi-Express shipment rules", () => {
  it("keeps the six requested shipment statuses", () => {
    expect(shipmentStatuses).toEqual([
      "Pending",
      "Cleared",
      "In Transit",
      "Held by Customs",
      "Seized by Law Enforcement",
      "Delivered",
    ]);
  });

  it("requires explanations for customs holds and law-enforcement seizures", () => {
    expect(requiresStatusReason("Held by Customs")).toBe(true);
    expect(requiresStatusReason("Seized by Law Enforcement")).toBe(true);
    expect(hasValidStatusReason("Held by Customs", " ")).toBe(false);
    expect(hasValidStatusReason("Seized by Law Enforcement", "Investigation")).toBe(true);
  });

  it("allows the other shipment statuses without an explanation", () => {
    for (const status of ["Pending", "Cleared", "In Transit", "Delivered"] as const) {
      expect(hasValidStatusReason(status, "")).toBe(true);
    }
  });
});