import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Tables } from "@/integrations/supabase/types";
import { shipmentStatuses, type ShipmentStatus } from "@/lib/logistics-types";
import { hasValidStatusReason } from "@/lib/shipment-rules";

type CloudClient = SupabaseClient<Database>;
type ShipmentRow = Tables<"shipments">;

const shipmentInputSchema = z
  .object({
    id: z.string().uuid().optional(),
    trackingNumber: z.string().max(48).optional().default(""),
    senderName: z.string().max(120).optional().default(""),
    receiverName: z.string().max(120).optional().default(""),
    receiverEmail: z.union([z.email().max(254), z.literal("")]).optional().default(""),
    origin: z.string().trim().min(2).max(160),
    currentLocation: z.string().trim().min(2).max(160),
    destination: z.string().trim().min(2).max(160),
    contents: z.string().trim().min(2).max(1000),
    chargeAmount: z.number().finite().min(0),
    status: z.enum(shipmentStatuses),
    statusReason: z.string().max(2000).optional().default(""),
    estimatedDelivery: z.union([z.literal(""), z.iso.date()]).optional().default(""),
    additionalNotes: z.string().max(5000).optional().default(""),
    remarks: z.string().max(1000).optional().default(""),
  })
  .refine((value) => hasValidStatusReason(value.status, value.statusReason), {
    path: ["statusReason"],
    message: "An explanation is required for this status.",
  });

const listShipmentsSchema = z.object({
  search: z.string().trim().max(100).optional().default(""),
  status: z.union([z.enum(shipmentStatuses), z.literal("all")]).optional().default("all"),
  page: z.number().int().min(1).max(10000).optional().default(1),
});

const listHistorySchema = z.object({
  search: z.string().trim().max(100).optional().default(""),
  status: z.union([z.enum(shipmentStatuses), z.literal("all")]).optional().default("all"),
  fromDate: z.union([z.literal(""), z.iso.date()]).optional().default(""),
  throughDate: z.union([z.literal(""), z.iso.date()]).optional().default(""),
  page: z.number().int().min(1).max(10000).optional().default(1),
});

async function assertAdministrator(supabase: CloudClient, userId: string) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !isAdmin) throw new Error("Administrator access required.");
}

function safeSearchTerm(value: string) {
  return value.replace(/[,.()]/g, " ").trim();
}

async function countShipments(supabase: CloudClient, status?: ShipmentStatus) {
  let query = supabase.from("shipments").select("id", { count: "exact", head: true });
  if (status) query = query.eq("status", status);
  const { count, error } = await query;
  if (error) throw new Error("Shipment totals could not be loaded.");
  return count ?? 0;
}

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);

    const [total, pending, cleared, inTransit, held, seized, delivered, recentResult, unreadResult] = await Promise.all([
      countShipments(supabase),
      countShipments(supabase, "Pending"),
      countShipments(supabase, "Cleared"),
      countShipments(supabase, "In Transit"),
      countShipments(supabase, "Held by Customs"),
      countShipments(supabase, "Seized by Law Enforcement"),
      countShipments(supabase, "Delivered"),
      supabase
        .from("shipments")
        .select("id, tracking_number, receiver_name, current_location, status, created_at, charge_amount")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase.from("contact_messages").select("id", { count: "exact", head: true }).is("read_at", null),
    ]);

    if (recentResult.error || unreadResult.error) throw new Error("Dashboard information could not be loaded.");

    return {
      counts: { total, pending, cleared, inTransit, held, seized, delivered },
      recentShipments: recentResult.data ?? [],
      unreadMessages: unreadResult.count ?? 0,
    };
  });

export const listAdminShipments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => listShipmentsSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);
    const offset = (data.page - 1) * 25;
    let query = supabase
      .from("shipments")
      .select("id, tracking_number, sender_name, receiver_name, receiver_email, origin, current_location, destination, contents, charge_amount, status, status_reason, estimated_delivery, additional_notes, created_at, updated_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + 24);

    if (data.status !== "all") query = query.eq("status", data.status);
    const term = safeSearchTerm(data.search);
    if (term) query = query.or(`tracking_number.ilike.%${term}%,receiver_name.ilike.%${term}%`);

    const { data: rows, error, count } = await query;
    if (error) throw new Error("Shipments could not be loaded.");
    return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize: 25 };
  });

export const getAdminShipment = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }): Promise<ShipmentRow> => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);
    const { data: shipment, error } = await supabase.from("shipments").select("*").eq("id", data.id).maybeSingle();
    if (error || !shipment) throw new Error("Shipment not found.");
    return shipment;
  });

export const saveAdminShipment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => shipmentInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);

    const common = {
      _tracking_number: data.trackingNumber,
      _sender_name: data.senderName,
      _receiver_name: data.receiverName,
      _receiver_email: data.receiverEmail,
      _origin: data.origin,
      _current_location: data.currentLocation,
      _destination: data.destination,
      _contents: data.contents,
      _charge_amount: data.chargeAmount,
      _status: data.status,
      _status_reason: data.statusReason,
      _estimated_delivery: data.estimatedDelivery,
      _additional_notes: data.additionalNotes,
    };

    const result = data.id
      ? await supabase.rpc("admin_update_shipment_v2", { _id: data.id, ...common, _remarks: data.remarks })
      : await supabase.rpc("admin_create_shipment_v2", common);

    if (result.error) {
      if (result.error.code === "23505") throw new Error("That tracking number is already in use.");
      throw new Error("Shipment could not be saved. Check the information and try again.");
    }
    return result.data;
  });

export const deleteAdminShipment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);
    const { data: deleted, error } = await supabase.rpc("admin_delete_shipment", { _id: data.id });
    if (error || !deleted) throw new Error("Shipment could not be deleted.");
    return { success: true };
  });

export const listAdminHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => listHistorySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);
    const offset = (data.page - 1) * 25;
    let query = supabase
      .from("shipment_history")
      .select("id, tracking_number, location, status, remarks, created_at, updated_by", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + 24);

    if (data.status !== "all") query = query.eq("status", data.status);
    const term = safeSearchTerm(data.search);
    if (term) query = query.or(`tracking_number.ilike.%${term}%,location.ilike.%${term}%`);
    if (data.fromDate) query = query.gte("created_at", `${data.fromDate}T00:00:00.000Z`);
    if (data.throughDate) query = query.lte("created_at", `${data.throughDate}T23:59:59.999Z`);

    const { data: rows, error, count } = await query;
    if (error) throw new Error("Shipment activity could not be loaded.");
    return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize: 25 };
  });

export const listAdminContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);
    const { data: messages, error } = await supabase
      .from("contact_messages")
      .select("id, full_name, email, subject, message, created_at, read_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Contact messages could not be loaded.");
    return messages ?? [];
  });

export const setAdminContactMessageRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; read: boolean }) => z.object({ id: z.string().uuid(), read: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdministrator(supabase, userId);
    const { data: updated, error } = await supabase.rpc("mark_contact_message_read", {
      _id: data.id,
      _read: data.read,
    });
    if (error || !updated) throw new Error("Message status could not be updated.");
    return { success: true };
  });