"use client";

import { useEffect, useRef, useState } from "react";
import { loadDealPrefill, recordClosedDealAction } from "@/app/admin/(dashboard)/leads/deal-actions";
import { AdminModal } from "@/components/admin/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { suggestBrokerage } from "@/lib/deal-money";
import type { BrokerLead } from "@/lib/supabase/broker.types";

export function RecordDealDialog({ lead, onClose, onSaved }: { lead: BrokerLead; onClose: () => void; onSaved: (message: string) => void }) {
  const [dealValue, setDealValue] = useState("");
  const [dueOverride, setDueOverride] = useState<string | null>(null);
  const [brokerage, setBrokerage] = useState<{ type: string | null; value: string | null }>({ type: null, value: null });
  const due = dueOverride ?? suggestBrokerage(dealValue, brokerage.type, brokerage.value);
  const [received, setReceived] = useState("0");
  const [date, setDate] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));
  const [receipt, setReceipt] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(lead.propertyId));
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    let cancelled = false;
    if (!lead.propertyId) return;
    loadDealPrefill(lead.propertyId).then((result) => {
      if (cancelled) return;
      if (!result.ok) { setError(result.message); return; }
      setDealValue(result.price);
      setBrokerage({ type: result.brokerageType, value: result.brokerageValue });
    }).catch(() => { if (!cancelled) setError("Unable to load property details."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [lead]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lead || busy.current) return;
    busy.current = true; setSaving(true); setError(null);
    try {
      const result = await recordClosedDealAction({ leadId: lead.id, dealValue, brokerageDue: due, brokerageReceived: received, closingDate: date, receiptNumber: receipt, notes });
      if (!result.ok) setError(result.message);
      else onSaved(`Deal ${result.id} recorded.${result.warning ? ` ${result.warning}` : ""}`);
    } catch { setError("The result could not be confirmed. Check the enquiry before trying again."); }
    finally { busy.current = false; setSaving(false); }
  }

  return <AdminModal open onClose={saving ? () => {} : onClose} title="Record closed deal" description="Record the agreed price and brokerage for this enquiry.">
    <form method="post" onSubmit={submit} className="space-y-4">
      {!lead.propertyId ? <p role="alert">This enquiry has no linked property.</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      {loading ? <p className="text-sm">Loading property details…</p> : null}
      <label className="block text-sm">Final deal value (₹)<Input required inputMode="decimal" value={dealValue} onChange={(event) => setDealValue(event.target.value)} /></label>
      <label className="block text-sm">Brokerage due (₹)<Input required inputMode="decimal" value={due} onChange={(event) => setDueOverride(event.target.value)} /></label>
      <label className="block text-sm">Brokerage received (₹)<Input required inputMode="decimal" value={received} onChange={(event) => setReceived(event.target.value)} /></label>
      <label className="block text-sm">Receipt / transaction reference<Input maxLength={200} value={receipt} onChange={(event) => setReceipt(event.target.value)} /></label>
      <label className="block text-sm">Closing date<Input type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <label className="block text-sm">Notes<Textarea maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
      <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button><Button type="submit" disabled={loading || saving || !lead?.propertyId}>{saving ? "Saving…" : "Record deal"}</Button></div>
    </form>
  </AdminModal>;
}
