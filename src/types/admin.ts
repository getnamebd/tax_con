export type QuotationStatus = "pending" | "send" | "reject";

export interface QuotationItem {
  id: string;
  clientName: string;
  companyName: string;
  email: string;
  serviceName: string;
  amount: string;
  date: string; // YYYY-MM-DD
  status: QuotationStatus;
  notes?: string;
}

export type ServiceType = "monthly" | "fixed" | "hourly";
export type ServiceStatus = "active" | "deactive";

export interface AdminServiceItem {
  id: string;
  name: string;
  shortInfo: string;
  fullInfo: string;
  price: string;
  whatsappNumber: string;
  type: ServiceType;
  status: ServiceStatus;
}

export interface AdminSettings {
  whatsappNumber: string;
  email: string;
}