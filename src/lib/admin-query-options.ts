import { queryOptions } from "@tanstack/react-query";

import {
  getAdminDashboard,
  listAdminContactMessages,
  listAdminHistory,
  listAdminShipments,
} from "@/lib/admin.functions";
import { shipmentStatuses, type ShipmentStatus } from "@/lib/logistics-types";

export const adminDashboardOptions = queryOptions({
  queryKey: ["admin-dashboard"],
  queryFn: () => getAdminDashboard(),
});

export function adminShipmentsOptions(search: string, status: ShipmentStatus | "all", page: number) {
  return queryOptions({
    queryKey: ["admin-shipments", search, status, page],
    queryFn: () => listAdminShipments({ data: { search, status, page } }),
  });
}

export function adminHistoryOptions(
  search: string,
  status: ShipmentStatus | "all",
  fromDate: string,
  throughDate: string,
  page: number,
) {
  return queryOptions({
    queryKey: ["admin-history", search, status, fromDate, throughDate, page],
    queryFn: () => listAdminHistory({ data: { search, status, fromDate, throughDate, page } }),
  });
}

export const adminContactMessagesOptions = queryOptions({
  queryKey: ["admin-contact-messages"],
  queryFn: () => listAdminContactMessages(),
});

export const shipmentStatusOptions = ["all", ...shipmentStatuses] as const;