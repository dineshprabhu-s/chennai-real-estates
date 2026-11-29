export type DealPaymentStatus = "paid" | "partially-paid" | "pending";

export interface RecordDealInput {
  leadId: string;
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
}
