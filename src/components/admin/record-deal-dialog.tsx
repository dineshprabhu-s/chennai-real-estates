"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { loadDealPrefill, recordClosedDealAction } from "@/app/admin/(dashboard)/leads/deal-actions";
import { AdminModal } from "@/components/admin/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDealMoney, paiseToDecimal, suggestBrokerage } from "@/lib/deal-money";
import {
  getBrokerageComparisonError,
  normalizeDealAmount,
  validateDealInput,
} from "@/lib/validation/deal";
import type { BrokerLead } from "@/lib/supabase/broker.types";
import type { DealField, DealFieldErrors } from "@/types/deal";

const fieldOrder: DealField[] = [
  "dealValue",
  "brokerageDue",
  "brokerageReceived",
  "closingDate",
];

const amountHint = "Enter rupees. Commas and ₹ are accepted.";
const errorClass = "mt-1 block text-xs text-destructive";
const hintClass = "mt-1 block text-xs leading-relaxed text-muted-foreground";

export function RecordDealDialog({ lead, onClose, onSaved }: { lead: BrokerLead; onClose: () => void; onSaved: (message: string) => void }) {
  const [dealValue, setDealValue] = useState("");
  const normalizedDealValue = normalizeDealAmount(dealValue);
  const [dueOverride, setDueOverride] = useState<string | null>(null);
  const [brokerage, setBrokerage] = useState<{ type: string | null; value: string | null }>({ type: null, value: null });
  const [brokerageText, setBrokerageText] = useState("");
  const due = dueOverride ?? suggestBrokerage(normalizedDealValue.value ?? dealValue, brokerage.type, brokerage.value);
  const [received, setReceived] = useState("0");
  const [date, setDate] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));
  const [receipt, setReceipt] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<DealFieldErrors>({});
  const [loading, setLoading] = useState(Boolean(lead.propertyId));
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const dealValueRef = useRef<HTMLInputElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);
  const receivedRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    if (!lead.propertyId) return;
    loadDealPrefill(lead.propertyId).then((result) => {
      if (cancelled) return;
      if (!result.ok) { setError(result.message); return; }
      setDealValue(result.price);
      setBrokerage({ type: result.brokerageType, value: result.brokerageValue });
      setBrokerageText(result.brokerageText);
    }).catch(() => { if (!cancelled) setError("Unable to load property details."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [lead]);

  const normalizedDue = normalizeDealAmount(due);
  const normalizedReceived = normalizeDealAmount(received);

  const suggestedBrokerage = useMemo(
    () => (normalizedDealValue.value ? suggestBrokerage(normalizedDealValue.value, brokerage.type, brokerage.value) : ""),
    [normalizedDealValue.value, brokerage.type, brokerage.value],
  );

  const brokerageTerms = useMemo(() => {
    if (brokerage.type === "percentage" && brokerage.value) {
      const suggestion = suggestedBrokerage ? formatDealMoney(suggestedBrokerage) : null;
      return `Listing terms: ${brokerage.value}% of the deal value${suggestion ? ` — suggested ${suggestion}` : ""}.`;
    }
    if (brokerage.type === "fixed" && brokerage.value) {
      return `Listing terms: fixed ${formatDealMoney(brokerage.value)}.`;
    }
    if (brokerage.type === "none") {
      return "The listing records no brokerage for this property.";
    }
    if (brokerageText) {
      return `Listing terms: ${brokerageText}. Enter the rupee amount agreed.`;
    }
    return "No brokerage terms are recorded for this property. Enter the rupee amount agreed.";
  }, [brokerage, brokerageText, suggestedBrokerage]);

  const comparisonError = getBrokerageComparisonError(due, received);
  const remaining =
    normalizedDue.paise !== null &&
    normalizedReceived.paise !== null &&
    normalizedReceived.paise <= normalizedDue.paise
      ? normalizedDue.paise - normalizedReceived.paise
      : null;
  const paymentStatus =
    remaining === null
      ? null
      : remaining === BigInt(0)
        ? "Paid"
        : normalizedReceived.paise! > BigInt(0)
          ? "Partially paid"
          : "Pending";

  const receivedError =
    fieldErrors.brokerageReceived ?? comparisonError ?? undefined;

  function focusFirstInvalid(fields: DealFieldErrors) {
    const first = fieldOrder.find((field) => fields[field]);
    const refs: Record<DealField, React.RefObject<HTMLInputElement | null>> = {
      dealValue: dealValueRef,
      brokerageDue: dueRef,
      brokerageReceived: receivedRef,
      closingDate: dateRef,
    };
    if (first) refs[first].current?.focus();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lead || busy.current) return;
    const validation = validateDealInput({ leadId: lead.id, dealValue, brokerageDue: due, brokerageReceived: received, closingDate: date, receiptNumber: receipt, notes });
    if (!validation.ok) {
      setError(validation.message);
      setFieldErrors(validation.fields);
      focusFirstInvalid(validation.fields);
      return;
    }
    busy.current = true; setSaving(true); setError(null); setFieldErrors({});
    try {
      const result = await recordClosedDealAction({ leadId: lead.id, dealValue, brokerageDue: due, brokerageReceived: received, closingDate: date, receiptNumber: receipt, notes });
      if (!result.ok) {
        setError(result.message);
        setFieldErrors(result.fields ?? {});
        focusFirstInvalid(result.fields ?? {});
      } else onSaved(`Deal ${result.id} recorded.${result.warning ? ` ${result.warning}` : ""}`);
    } catch { setError("The result could not be confirmed. Check the enquiry before trying again."); }
    finally { busy.current = false; setSaving(false); }
  }

  return <AdminModal open onClose={saving ? () => {} : onClose} title="Record closed deal" description="Record the agreed price and brokerage for this enquiry.">
    <form method="post" onSubmit={submit} className="space-y-4" noValidate>
      {!lead.propertyId ? <p role="alert">This enquiry has no linked property.</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      {loading ? <p className="text-sm">Loading property details…</p> : null}

      <div>
        <label className="block text-sm" htmlFor="deal-value">Final deal value (₹)</label>
        <Input id="deal-value" ref={dealValueRef} required inputMode="decimal" value={dealValue} aria-invalid={Boolean(fieldErrors.dealValue)} aria-describedby={fieldErrors.dealValue ? "deal-value-hint deal-value-error" : "deal-value-hint"} onChange={(event) => { setDealValue(event.target.value); setFieldErrors((current) => ({ ...current, dealValue: undefined })); }} />
        <span id="deal-value-hint" className={hintClass}>The agreed price of the property. {amountHint}</span>
        {fieldErrors.dealValue ? <span id="deal-value-error" role="alert" className={errorClass}>{fieldErrors.dealValue}</span> : null}
      </div>

      <div>
        <label className="block text-sm" htmlFor="deal-brokerage-due">Brokerage due (₹)</label>
        <Input id="deal-brokerage-due" ref={dueRef} required inputMode="decimal" value={due} aria-invalid={Boolean(fieldErrors.brokerageDue)} aria-describedby={fieldErrors.brokerageDue ? "deal-brokerage-due-hint deal-brokerage-due-error" : "deal-brokerage-due-hint"} onChange={(event) => { setDueOverride(event.target.value); setFieldErrors((current) => ({ ...current, brokerageDue: undefined })); }} />
        <span id="deal-brokerage-due-hint" className={hintClass}>Your total fee for this deal, not part of the sale price. {brokerageTerms} {amountHint}</span>
        {fieldErrors.brokerageDue ? <span id="deal-brokerage-due-error" role="alert" className={errorClass}>{fieldErrors.brokerageDue}</span> : null}
      </div>

      <div>
        <label className="block text-sm" htmlFor="deal-brokerage-received">Brokerage received (₹)</label>
        <Input id="deal-brokerage-received" ref={receivedRef} required inputMode="decimal" value={received} aria-invalid={Boolean(receivedError)} aria-describedby={receivedError ? "deal-brokerage-received-hint deal-brokerage-received-error" : "deal-brokerage-received-hint"} onChange={(event) => { setReceived(event.target.value); setFieldErrors((current) => ({ ...current, brokerageReceived: undefined })); }} />
        <span id="deal-brokerage-received-hint" className={hintClass}>How much of that fee has been collected so far. It cannot be more than the brokerage due. {amountHint}</span>
        {receivedError ? <span id="deal-brokerage-received-error" role="alert" className={errorClass}>{receivedError}</span> : null}
        {remaining !== null && paymentStatus ? (
          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
            Status: <strong className="font-medium text-foreground">{paymentStatus}</strong>
            {remaining > BigInt(0) ? ` · ${formatDealMoney(paiseToDecimal(remaining))} outstanding` : " · nothing outstanding"}
          </span>
        ) : null}
      </div>

      <div>
        <label className="block text-sm" htmlFor="deal-receipt">Receipt / transaction reference</label>
        <Input id="deal-receipt" maxLength={200} value={receipt} onChange={(event) => setReceipt(event.target.value)} />
      </div>

      <div>
        <label className="block text-sm" htmlFor="deal-closing-date">Closing date</label>
        <Input id="deal-closing-date" ref={dateRef} type="date" required value={date} aria-invalid={Boolean(fieldErrors.closingDate)} aria-describedby={fieldErrors.closingDate ? "deal-closing-date-error" : undefined} onChange={(event) => { setDate(event.target.value); setFieldErrors((current) => ({ ...current, closingDate: undefined })); }} />
        {fieldErrors.closingDate ? <span id="deal-closing-date-error" role="alert" className={errorClass}>{fieldErrors.closingDate}</span> : null}
      </div>

      <div>
        <label className="block text-sm" htmlFor="deal-notes">Notes</label>
        <Textarea id="deal-notes" maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </div>

      <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button><Button type="submit" disabled={loading || saving || !lead?.propertyId}>{saving ? "Saving…" : "Record deal"}</Button></div>
    </form>
  </AdminModal>;
}
