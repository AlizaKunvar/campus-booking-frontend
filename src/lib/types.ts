export type Role = "student" | "staff";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

// A = lab equipment
export interface Resource {
  id: string;
  name: string;
  description: string;
  category: string;
  availableQuantity: number | null;
  totalQuantity: number | null;
}

// B = loan
export interface Booking {
  id: string;
  resourceId: string;
  resourceName: string;
  quantity: number;
  status: BookingStatus;
  createdAt: string;
  optimistic?: boolean;
}

export interface PageMeta { page: number; limit: number; total: number; totalPages: number }
export interface Paginated<T> { data: T[]; meta: PageMeta }
