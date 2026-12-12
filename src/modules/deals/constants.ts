import type { DealPaymentStatus, DealSort } from "@/types/deal";

export const dealPaymentStatusLabels: Record<DealPaymentStatus, string> = {
  paid: "Paid",
  "partially-paid": "Partially paid",
  pending: "Pending",
};

export const dealPaymentStatusOptions: Array<{
  value: DealPaymentStatus | "all";
  label: string;
}> = [
  { value: "all", label: "All payment statuses" },
  { value: "pending", label: "Pending" },
  { value: "partially-paid", label: "Partially paid" },
  { value: "paid", label: "Paid" },
];

export const dealSortOptions: Array<{ value: DealSort; label: string }> = [
  { value: "recent", label: "Newest closing date" },
  { value: "oldest", label: "Oldest closing date" },
  { value: "value-high", label: "Highest deal value" },
  { value: "received-high", label: "Highest brokerage received" },
];
