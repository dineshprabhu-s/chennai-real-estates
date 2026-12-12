import { formatDealMoney, paiseToDecimal, parseDealMoney } from "@/lib/deal-money";
import type {
  DealFieldErrors,
  RecordDealInput,
  UpdateDealInput,
} from "@/types/deal";

type AmountError = "required" | "percent" | "negative" | "format";

export interface NormalizedDealAmount {
  /** Canonical decimal text with exactly two decimal places, or null on error. */
  value: string | null;
  paise: bigint | null;
  error: AmountError | null;
}

export interface DealAmountsInput {
  dealValue?: unknown;
  brokerageDue?: unknown;
  brokerageReceived?: unknown;
  closingDate?: unknown;
}

export interface ValidatedDealAmounts {
  dealValue: string;
  brokerageDue: string;
  brokerageReceived: string;
  closingDate: string;
}

export type DealAmountsValidationResult =
  | { ok: true; values: ValidatedDealAmounts }
  | { ok: false; message: string; fields: DealFieldErrors };

export interface ValidatedDealInput extends ValidatedDealAmounts {
  leadId: string;
  receiptNumber: string;
  notes: string;
}

export interface ValidatedDealUpdate extends ValidatedDealAmounts {
  dealId: string;
  receiptNumber: string;
  notes: string;
}

export type DealValidationResult =
  | { ok: true; values: ValidatedDealInput }
  | { ok: false; message: string; fields: DealFieldErrors };

export type DealUpdateValidationResult =
  | { ok: true; values: ValidatedDealUpdate }
  | { ok: false; message: string; fields: DealFieldErrors };

const AMOUNT_HINT = "Use digits with up to 2 decimal places. Commas and ₹ are accepted.";

/**
 * Accepts the amounts brokers naturally type (commas, ₹, surrounding spaces)
 * and returns canonical decimal text for the database. Percentages are
 * rejected because the due and received fields are rupee amounts.
 */
export function normalizeDealAmount(value: unknown): NormalizedDealAmount {
  if (typeof value !== "string" || value.trim().length === 0) {
    return { value: null, paise: null, error: "required" };
  }

  const trimmed = value.trim();
  if (trimmed.includes("%") || /\bpercent\b/i.test(trimmed)) {
    return { value: null, paise: null, error: "percent" };
  }

  let text = trimmed
    .replace(/₹/g, "")
    .replace(/rs\.?/gi, "")
    .replace(/[\s,]/g, "");

  if (text.startsWith("-")) return { value: null, paise: null, error: "negative" };
  if (text.startsWith("+")) text = text.slice(1);
  if (/^\.\d{1,2}$/.test(text)) text = `0${text}`;
  if (/^\d+\.$/.test(text)) text = text.slice(0, -1);

  const paise = parseDealMoney(text);
  if (paise === null) return { value: null, paise: null, error: "format" };
  return { value: paiseToDecimal(paise), paise, error: null };
}

function amountMessage(label: string, error: AmountError): string {
  if (error === "required") return `Enter the ${label}.`;
  if (error === "percent") return `Enter the ${label} in rupees, not as a percentage.`;
  if (error === "negative") return `The ${label} cannot be negative.`;
  return `Enter a valid ${label}. ${AMOUNT_HINT}`;
}

/** Returns the cross-field error only when both amounts are individually valid. */
export function getBrokerageComparisonError(
  due: unknown,
  received: unknown,
): string | null {
  const normalizedDue = normalizeDealAmount(due);
  const normalizedReceived = normalizeDealAmount(received);
  if (
    normalizedDue.error ||
    normalizedReceived.error ||
    normalizedDue.value === null ||
    normalizedReceived.value === null ||
    normalizedDue.paise === null ||
    normalizedReceived.paise === null ||
    normalizedReceived.paise <= normalizedDue.paise
  ) {
    return null;
  }

  return `Brokerage received cannot exceed the brokerage due of ${formatDealMoney(normalizedDue.value)}.`;
}

function validateClosingDate(value: unknown): {
  value: string | null;
  error: boolean;
} {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { value: null, error: true };
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (
    Number.isNaN(parsed.valueOf()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    return { value: null, error: true };
  }
  return { value, error: false };
}

/** Shared amount/date rules for recording and later editing a deal. */
export function validateDealAmounts(
  input: DealAmountsInput,
): DealAmountsValidationResult {
  const fields: DealFieldErrors = {};
  const deal = normalizeDealAmount(input.dealValue);
  const due = normalizeDealAmount(input.brokerageDue);
  const received = normalizeDealAmount(input.brokerageReceived);
  const date = validateClosingDate(input.closingDate);

  if (deal.error) fields.dealValue = amountMessage("final deal value", deal.error);
  else if (deal.paise === BigInt(0)) {
    fields.dealValue = "The final deal value must be greater than zero.";
  }
  if (due.error) fields.brokerageDue = amountMessage("brokerage due", due.error);
  if (received.error) {
    fields.brokerageReceived = amountMessage("brokerage received", received.error);
  }
  if (date.error) fields.closingDate = "Enter a valid closing date.";

  if (!fields.brokerageDue && !fields.brokerageReceived) {
    const comparison = getBrokerageComparisonError(due.value, received.value);
    if (comparison) fields.brokerageReceived = comparison;
  }

  if (Object.keys(fields).length > 0) {
    return { ok: false, message: "Review the highlighted deal details.", fields };
  }

  if (
    deal.value === null ||
    due.value === null ||
    received.value === null ||
    date.value === null
  ) {
    return { ok: false, message: "Review the highlighted deal details.", fields };
  }

  return {
    ok: true,
    values: {
      dealValue: deal.value,
      brokerageDue: due.value,
      brokerageReceived: received.value,
      closingDate: date.value,
    },
  };
}

export function validateDealInput(
  input: Partial<RecordDealInput> | null | undefined,
): DealValidationResult {
  if (!input || typeof input !== "object") {
    return { ok: false, message: "Review the deal details.", fields: {} };
  }

  const leadId = typeof input.leadId === "string" ? input.leadId.trim() : "";
  const receiptNumber =
    typeof input.receiptNumber === "string" ? input.receiptNumber.trim() : "";
  const notes = typeof input.notes === "string" ? input.notes.trim() : "";

  if (
    leadId.length === 0 ||
    leadId.length > 64 ||
    receiptNumber.length > 200 ||
    notes.length > 2000
  ) {
    return { ok: false, message: "Review the deal details.", fields: {} };
  }

  const amounts = validateDealAmounts(input);
  if (!amounts.ok) return amounts;

  return {
    ok: true,
    values: { leadId, ...amounts.values, receiptNumber, notes },
  };
}

export function validateDealUpdateInput(
  input: Partial<UpdateDealInput> | null | undefined,
): DealUpdateValidationResult {
  if (!input || typeof input !== "object") {
    return { ok: false, message: "Review the deal details.", fields: {} };
  }

  const dealId = typeof input.dealId === "string" ? input.dealId.trim() : "";
  const receiptNumber =
    typeof input.receiptNumber === "string" ? input.receiptNumber.trim() : "";
  const notes = typeof input.notes === "string" ? input.notes.trim() : "";

  if (
    !/^DEAL-[0-9]+$/.test(dealId) ||
    dealId.length > 64 ||
    receiptNumber.length > 200 ||
    notes.length > 2000
  ) {
    return { ok: false, message: "Review the deal details.", fields: {} };
  }

  const amounts = validateDealAmounts(input);
  if (!amounts.ok) return amounts;

  return {
    ok: true,
    values: { dealId, ...amounts.values, receiptNumber, notes },
  };
}
