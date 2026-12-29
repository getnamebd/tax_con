export type ServiceCurrency = "USD" | "GBP";
export type ServiceType = "monthly" | "fixed" | "hourly";
export type SectionType =
  | "service"
  | "monthly_plan"
  | "per_hour_services"
  | "training_programs";
export type ServiceStatus = "active" | "inactive";

export interface CategoryItem {
  id: number;
  name: string;
  serviceCount?: number;
}

export interface AdminServiceItem {
  id: number;
  serviceName: string;
  price: number;
  comparePrice: number | null;
  currency: ServiceCurrency;
  description: string;
  imageUrl: string;
  whatsappNumber: string;
  serviceType: ServiceType;
  sectionType: SectionType;
  categoryId: number;
  categoryName: string;
  icon: string;
  status: ServiceStatus;
}

export interface ServiceFormPayload {
  serviceName: string;
  price: number;
  comparePrice: number | null;
  currency: ServiceCurrency;
  description: string;
  imageUrl: string;
  imageFile?: File | null;
  whatsappNumber: string;
  serviceType: ServiceType;
  sectionType: SectionType;
  categoryId: number;
  icon: string;
  status: ServiceStatus;
}