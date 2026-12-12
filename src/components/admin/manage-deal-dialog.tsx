"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import { updateBrokerDealAction } from "@/app/admin/(dashboard)/deals/actions";
import { AdminModal } from "@/components/admin/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDealMoney, paiseToDecimal } from "@/lib/deal-money";
import {
  getBrokerageComparisonError,
  normalizeDealAmount,
  validateDealUpdateInput,
} from "@/lib/validation/deal";
import type {
  Deal,
  DealField,
  DealFieldErrors,
  DealStats,
} from "@/types/deal";

const fieldOrder: DealField[] = [
  "dealValue",
  "brokerageDue",
  "brokerageReceived",
  "closingDate",
];

const amountHint = "Enter rupees. Commas and ₹ are accepted.";
const errorClass = "mt-1 block text-xs text-destructive";
const hintClass = "mt-1 block text-xs leading-relaxed text-muted-foreground";

export function ManageDealDialog({
  deal,
  onClose,
  onSaved,
}: {
  deal: Deal;
  onClose: () => void;
  onSaved: (deal: Deal, stats: DealStats, message: string) => void;
}) {
  const [dealValue, setDealValue] = useState(deal.dealValue);
  const [due, setDue] = useState(deal.brokerageDue);
  const [received, setReceived] = useState(deal.brokerageReceived);
  const [date, setDate] = useState(deal.closingDate);
  const [receipt, setReceipt] = useState(deal.receiptNumber ?? "");
  const [notes, setNotes] = useState(deal.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<DealFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const dealValueRef = useRef<HTMLInputElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);
  const receivedRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const normalizedDue = normalizeDealAmount(due);
  const normalizedReceived = normalizeDealAmount(received);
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
    if (busy.current) return;

    const validation = validateDealUpdateInput({
      dealId: deal.id,
      dealValue,
      brokerageDue: due,
      brokerageReceived: received,
      closingDate: date,
      receiptNumber: receipt,
      notes,
    });

    if (!validation.ok) {
      setError(validation.message);
      setFieldErrors(validation.fields);
      focusFirstInvalid(validation.fields);
      return;
    }

    busy.current = true;
    setSaving(true);
    setError(null);
    setFieldErrors({});

    try {
      const result = await updateBrokerDealAction({
        dealId: deal.id,
        dealValue,
        brokerageDue: due,
        brokerageReceived: received,
        closingDate: date,
        receiptNumber: receipt,
        notes,
      });

      if (!result.ok) {
        setError(result.message);
        setFieldErrors(result.fields ?? {});
        focusFirstInvalid(result.fields ?? {});
        return;
      }

      onSaved(
        result.deal,
        result.stats,
        `Deal ${result.deal.id} updated.${result.warning ? ` ${result.warning}` : ""}`,
      );
    } catch {
      setError("The update could not be confirmed. Refresh the deal before trying again.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <AdminModal
      open
      onClose={saving ? () => {} : onClose}
      title={`Manage ${deal.id}`}
      description="Update the agreed amounts, closing date, receipt reference or notes. The linked enquiry and property cannot be changed."
    >
      <form method="post" onSubmit={submit} className="space-y-4" noValidate>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
          <p>
            Customer: <span className="font-medium text-foreground">{deal.customerName}</span>
          </p>
          <p>
            Property: <span className="font-medium text-foreground">{deal.propertyTitle}</span>{" "}
            <span className="font-mono">({deal.propertyId})</span>
          </p>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            <Link
              href={`/admin/leads?lead=${encodeURIComponent(deal.leadId)}`}
              className="underline hover:text-foreground"
            >
              Open enquiry
            </Link>
            <Link
              href={`/admin/properties/${encodeURIComponent(deal.propertyId)}/edit`}
              className="underline hover:text-foreground"
            >
              Open property
            </Link>
          </p>
        </div>

        <div>
          <label className="block text-sm" htmlFor="manage-deal-value">
            Final deal value (₹)
          </label>
          <Input
            id="manage-deal-value"
            ref={dealValueRef}
            required
            inputMode="decimal"
            value={dealValue}
            aria-invalid={Boolean(fieldErrors.dealValue)}
            aria-describedby={
              fieldErrors.dealValue
                ? "manage-deal-value-hint manage-deal-value-error"
                : "manage-deal-value-hint"
            }
            onChange={(event) => {
              setDealValue(event.target.value);
              setFieldErrors((current) => ({ ...current, dealValue: undefined }));
            }}
          />
          <span id="manage-deal-value-hint" className={hintClass}>
            The agreed price of the property. {amountHint}
          </span>
          {fieldErrors.dealValue ? (
            <span id="manage-deal-value-error" role="alert" className={errorClass}>
              {fieldErrors.dealValue}
            </span>
          ) : null}
        </div>

        <div>
          <label className="block text-sm" htmlFor="manage-deal-brokerage-due">
            Brokerage due (₹)
          </label>
          <Input
            id="manage-deal-brokerage-due"
            ref={dueRef}
            required
            inputMode="decimal"
            value={due}
            aria-invalid={Boolean(fieldErrors.brokerageDue)}
            aria-describedby={
              fieldErrors.brokerageDue
                ? "manage-deal-brokerage-due-hint manage-deal-brokerage-due-error"
                : "manage-deal-brokerage-due-hint"
            }
            onChange={(event) => {
              setDue(event.target.value);
              setFieldErrors((current) => ({ ...current, brokerageDue: undefined }));
            }}
          />
          <span id="manage-deal-brokerage-due-hint" className={hintClass}>
            Your total fee for this deal, not part of the sale price. {amountHint}
          </span>
          {fieldErrors.brokerageDue ? (
            <span id="manage-deal-brokerage-due-error" role="alert" className={errorClass}>
              {fieldErrors.brokerageDue}
            </span>
          ) : null}
        </div>

        <div>
          <label className="block text-sm" htmlFor="manage-deal-brokerage-received">
            Brokerage received (₹)
          </label>
          <Input
            id="manage-deal-brokerage-received"
            ref={receivedRef}
            required
            inputMode="decimal"
            value={received}
            aria-invalid={Boolean(receivedError)}
            aria-describedby={
              receivedError
                ? "manage-deal-brokerage-received-hint manage-deal-brokerage-received-error"
                : "manage-deal-brokerage-received-hint"
            }
            onChange={(event) => {
              setReceived(event.target.value);
              setFieldErrors((current) => ({ ...current, brokerageReceived: undefined }));
            }}
          />
          <span id="manage-deal-brokerage-received-hint" className={hintClass}>
            How much of that fee has been collected so far. It cannot be more than the brokerage due.{" "}
            {amountHint}
          </span>
          {receivedError ? (
            <span id="manage-deal-brokerage-received-error" role="alert" className={errorClass}>
              {receivedError}
            </span>
          ) : null}
          {remaining !== null && paymentStatus ? (
            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
              Status: <strong className="font-medium text-foreground">{paymentStatus}</strong>
              {remaining > BigInt(0)
                ? ` · ${formatDealMoney(paiseToDecimal(remaining))} outstanding`
                : " · nothing outstanding"}
            </span>
          ) : null}
        </div>

        <div>
          <label className="block text-sm" htmlFor="manage-deal-receipt">
            Receipt / transaction reference
          </label>
          <Input
            id="manage-deal-receipt"
            maxLength={200}
            value={receipt}
            onChange={(event) => setReceipt(event.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm" htmlFor="manage-deal-closing-date">
            Closing date
          </label>
          <Input
            id="manage-deal-closing-date"
            ref={dateRef}
            type="date"
            required
            value={date}
            aria-invalid={Boolean(fieldErrors.closingDate)}
            aria-describedby={
              fieldErrors.closingDate ? "manage-deal-closing-date-error" : undefined
            }
            onChange={(event) => {
              setDate(event.target.value);
              setFieldErrors((current) => ({ ...current, closingDate: undefined }));
            }}
          />
          {fieldErrors.closingDate ? (
            <span id="manage-deal-closing-date-error" role="alert" className={errorClass}>
              {fieldErrors.closingDate}
            </span>
          ) : null}
        </div>

        <div>
          <label className="block text-sm" htmlFor="manage-deal-notes">
            Notes
          </label>
          <Textarea
            id="manage-deal-notes"
            maxLength={2000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}
