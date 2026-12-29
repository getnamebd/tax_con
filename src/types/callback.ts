export type CallbackStatus =
  | "pending"
  | "contacted"
  | "completed"
  | "cancelled";

export interface CallbackItem {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  service: string;
  preferredTime: string | null;
  message: string | null;
  status: CallbackStatus;
  adminNote: string | null;
  contactedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CallbackPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}