"use server";

import { revalidatePath } from "next/cache";
import { requireBroker } from "@/lib/auth/broker";
import { dealSaveErrorMessage } from "@/lib/deal-errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateDealInput } from "@/lib/validation/deal";
import type { RecordDealInput } from "@/types/deal";

export async function loadDealPrefill(propertyId: string) {
  await requireBroker();
  const id = typeof propertyId === "string" ? propertyId.trim() : "";
  if (!id || id.length > 64) return { ok: false as const, message: "Select a valid property." };
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from("properties").select("price,brokerage,brokerage_type,brokerage_value").eq("id", id).maybeSingle();
  if (error || !data) return { ok: false as const, message: "Unable to load the property details." };
  return {
    ok: true as const,
    price: String(data.price),
    brokerageType: data.brokerage_type as string | null,
    brokerageValue: data.brokerage_value === null ? null : String(data.brokerage_value),
    brokerageText: typeof data.brokerage === "string" ? data.brokerage : "",
  };
}

export async function recordClosedDealAction(input: RecordDealInput) {
  await requireBroker();
  const validation = validateDealInput(input);
  if (!validation.ok) {
    return { ok: false as const, message: validation.message, fields: validation.fields };
  }
  try {
    const client = await createSupabaseServerClient();
    const { data, error } = await client.rpc("record_closed_deal", {
      p_lead_id: validation.values.leadId,
      p_deal_value: validation.values.dealValue,
      p_due: validation.values.brokerageDue,
      p_received: validation.values.brokerageReceived,
      p_date: validation.values.closingDate,
      p_receipt: validation.values.receiptNumber,
      p_notes: validation.values.notes,
    });
    if (error) {
      return { ok: false as const, message: dealSaveErrorMessage(error.code), fields: {} };
    }
    let warning = false;
    for (const path of ["/admin/dashboard", "/admin/leads", "/admin/properties", "/", "/properties", "/areas"]) {
      try { revalidatePath(path); } catch { warning = true; }
    }
    // Dynamic details may also contain the now-closed property.
    try { revalidatePath("/properties/[slug]", "page"); revalidatePath("/areas/[slug]", "page"); } catch { warning = true; }
    return { ok: true as const, id: String(data), ...(warning ? { warning: "Some pages may need refreshing." } : {}) };
  } catch {
    return { ok: false as const, message: "The result could not be confirmed. Check the enquiry before trying again.", fields: {} };
  }
}
