export type DealPaymentStatus = "paid" | "partially-paid" | "pending";

export type DealSort = "recent" | "oldest" | "value-high" | "received-high";

export interface DealPageFilters {
  page: number;
  query: string;
  status: DealPaymentStatus | "all";
  sort: DealSort;
}

export interface DealStats {
  totalDeals: number;
  lifetimeReceived: string;
  monthReceived: string;
  pendingBrokerage: string;
  pendingDeals: number;
}

export type DealField =
  | "dealValue"
  | "brokerageDue"
  | "brokerageReceived"
  | "closingDate";

export type DealFieldErrors = Partial<Record<DealField, string>>;

export interface RecordDealInput {
  leadId: string;
  dealValue: string;
  brokerageDue: string;
  brokerageReceived: string;
  closingDate: string;
  receiptNumber: string;
  notes: string;
}

export interface UpdateDealInput {
  dealId: string;
  dealValue: string;
  brokerageDue: string;
  brokerageReceived: string;
  closingDate: string;
  receiptNumber: string;
  notes: string;
}

export interface Deal {
  id: string;
  leadId: string;
  customerId: string | null;
  propertyId: string;
  propertyTitle: string;
  customerName: string;
  dealValue: string;
  brokerageDue: string;
  brokerageReceived: string;
  paymentStatus: DealPaymentStatus;
  closingDate: string;
  receiptNumber: string | null;
  notes: string | null;
}

export interface DealPage {
  deals: Deal[];
  page: number;
  pageSize: number;
  matchingTotal: number;
  total: number;
}
