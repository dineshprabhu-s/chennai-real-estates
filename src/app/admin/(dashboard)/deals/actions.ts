"use server";

import { revalidatePath } from "next/cache";

import { requireBroker } from "@/lib/auth/broker";
import { dealUpdateErrorMessage } from "@/lib/deal-errors";
import {
  getBrokerDealById,
  getBrokerDealPage,
  getBrokerDealStats,
} from "@/lib/supabase/queries/broker-deals";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateDealUpdateInput } from "@/lib/validation/deal";
import type { DealPageFilters, UpdateDealInput } from "@/types/deal";

export async function loadBrokerDealPage(filters: DealPageFilters) {
  await requireBroker();

  try {
    return { ok: true as const, data: await getBrokerDealPage(filters) };
  } catch {
    return {
      ok: false as const,
      message: "Unable to load deals. Please try again.",
    };
  }
}

export async function updateBrokerDealAction(input: UpdateDealInput) {
  await requireBroker();

  const validation = validateDealUpdateInput(input);
  if (!validation.ok) {
    return { ok: false as const, message: validation.message, fields: validation.fields };
  }

  try {
    const client = await createSupabaseServerClient();
    const { error } = await client.rpc("update_closed_deal", {
      p_deal_id: validation.values.dealId,
      p_deal_value: validation.values.dealValue,
      p_due: validation.values.brokerageDue,
      p_received: validation.values.brokerageReceived,
      p_date: validation.values.closingDate,
      p_receipt: validation.values.receiptNumber,
      p_notes: validation.values.notes,
    });

    if (error) {
      return {
        ok: false as const,
        message: dealUpdateErrorMessage(error.code),
        fields: {},
      };
    }

    const [deal, stats] = await Promise.all([
      getBrokerDealById(validation.values.dealId),
      getBrokerDealStats(),
    ]);

    if (!deal) {
      return {
        ok: false as const,
        message: "The deal was saved but could not be reloaded. Refresh the page.",
        fields: {},
      };
    }

    let warning = false;
    for (const path of ["/admin/dashboard", "/admin/deals", "/admin/leads"]) {
      try {
        revalidatePath(path);
      } catch {
        warning = true;
      }
    }

    return {
      ok: true as const,
      deal,
      stats,
      ...(warning ? { warning: "Some pages may need refreshing." } : {}),
    };
  } catch {
    return {
      ok: false as const,
      message: "The update could not be confirmed. Refresh the deal before trying again.",
      fields: {},
    };
  }
}
