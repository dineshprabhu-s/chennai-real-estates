"use server";

import { revalidatePath } from "next/cache";
import { requireBroker } from "@/lib/auth/broker";
import { parseDealMoney } from "@/lib/deal-money";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { RecordDealInput } from "@/types/deal";

export async function loadDealPrefill(propertyId: string) {
  await requireBroker();
  if (typeof propertyId !== "string" || !propertyId.trim() || propertyId.length > 64) return { ok: false as const, message: "Select a valid property." };
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from("properties").select("price,brokerage_type,brokerage_value").eq("id", propertyId).maybeSingle();
  if (error || !data) return { ok: false as const, message: "Unable to load the property details." };
  return { ok: true as const, price: String(data.price), brokerageType: data.brokerage_type as string | null, brokerageValue: data.brokerage_value === null ? null : String(data.brokerage_value) };
}

export async function recordClosedDealAction(input: RecordDealInput) {
  await requireBroker();
  if (!input || typeof input !== "object" || typeof input.leadId !== "string" || !input.leadId.trim() || input.leadId.length > 64 || typeof input.receiptNumber !== "string" || input.receiptNumber.length > 200 || typeof input.notes !== "string" || input.notes.length > 2000) return { ok: false as const, message: "Review the deal details." };
  const deal = parseDealMoney(input.dealValue), due = parseDealMoney(input.brokerageDue), received = parseDealMoney(input.brokerageReceived);
  const date = typeof input.closingDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.closingDate) ? new Date(`${input.closingDate}T00:00:00Z`) : null;
  if (deal === null || deal <= BigInt(0) || due === null || received === null || received > due || !date || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== input.closingDate) return { ok: false as const, message: "Enter valid amounts and a valid closing date. Received brokerage cannot exceed the amount due." };
  try {
    const client = await createSupabaseServerClient();
    const { data, error } = await client.rpc("record_closed_deal", { p_lead_id: input.leadId, p_deal_value: input.dealValue, p_due: input.brokerageDue, p_received: input.brokerageReceived, p_date: input.closingDate, p_receipt: input.receiptNumber, p_notes: input.notes });
    if (error) return { ok: false as const, message: error.code === "23505" ? "A deal has already been recorded for this enquiry." : error.code === "P1002" ? "This sale property is already sold." : "Unable to record the deal. Check the enquiry and try again." };
    let warning = false;
    for (const path of ["/admin/dashboard", "/admin/leads", "/admin/properties", "/", "/properties", "/areas"]) {
      try { revalidatePath(path); } catch { warning = true; }
    }
    // Dynamic details may also contain the now-closed property.
    try { revalidatePath("/properties/[slug]", "page"); revalidatePath("/areas/[slug]", "page"); } catch { warning = true; }
    return { ok: true as const, id: String(data), ...(warning ? { warning: "Some pages may need refreshing." } : {}) };
  } catch {
    return { ok: false as const, message: "The result could not be confirmed. Check the enquiry before trying again." };
  }
}
