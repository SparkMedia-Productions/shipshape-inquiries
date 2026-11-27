export const shipmentStatuses = [
  "Pending",
  "Cleared",
  "In Transit",
  "Held by Customs",
  "Seized by Law Enforcement",
  "Delivered",
] as const;

export type ShipmentStatus = (typeof shipmentStatuses)[number];

export interface ShipmentHistoryEntry {
  location: string;
  status: ShipmentStatus;
  remarks: string | null;
  createdAt: string;
}

export interface TrackedShipment {
  trackingNumber: string;
  senderName: string | null;
  receiverName: string | null;
  contents: string;
  origin: string;
  currentLocation: string;
  destination: string;
  chargeAmount: number;
  status: ShipmentStatus;
  statusReason: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  updatedAt: string;
  history: ShipmentHistoryEntry[];
}

export interface ContactMessageInput {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}