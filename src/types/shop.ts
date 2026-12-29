export type ServiceCategory =
  | "All Services"
  | "Accounting"
  | "Bookkeeping"
  | "Payroll"
  | "VAT"
  | "Virtual Support";

export interface ShopServiceItem {
  id: string;
  title: string;
  description: string;
  category: Exclude<ServiceCategory, "All Services">;
  ukPrice: string;
  fsgPrice: string;
  numericPrice: number; // Sort korar jonno
  icon: "calculator" | "book" | "payroll" | "vat" | "pa" | "va";
  detailsHref: string;
  whatsappText: string;
}