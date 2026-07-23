// Mirrors backend/prisma/schema.prisma enums exactly — keep these in sync manually,
// since the mobile app doesn't (and shouldn't) depend on @prisma/client directly.

export type Role = 'CUSTOMER' | 'STAFF' | 'OWNER' | 'SUPER_ADMIN';

export type Availability = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export type OrderStatus =
  | 'NEW'
  | 'CONFIRMED'
  | 'PACKING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'NEW',
  'CONFIRMED',
  'PACKING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'New',
  CONFIRMED: 'Confirmed',
  PACKING: 'Packing',
  READY: 'Ready',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

// The single legal "next step" for the packing/fulfillment flow, per status.
// Cancellation is offered separately in the UI rather than folded into this list.
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  NEW: 'CONFIRMED',
  CONFIRMED: 'PACKING',
  PACKING: 'READY',
  READY: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

export interface User {
  id: string;
  phone: string | null;
  email: string | null;
  avatarUrl: string | null;
  name: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  description: string | null;
  imageUrl: string | null;
  unit: string;
  price: string; // Decimal serializes as string over JSON
  stock: number;
  lowStockAt: number;
  availability: Availability;
  isActive: boolean;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  landmark: string | null;
  lat: number | null;
  lng: number | null;
}

export interface OrderItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  user?: User;
  addressId: string;
  address: Address;
  status: OrderStatus;
  total: string;
  notes: string | null;
  scheduledFor: string | null;
  cancelReason: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface Supplier {
  id: string;
  name: string;
  phone: string | null;
}

export interface Purchase {
  id: string;
  supplierId: string;
  supplier?: Supplier;
  productId: string;
  product?: Product;
  quantity: number;
  cost: string;
  date: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// Matches the backend's global TransformInterceptor envelope: { success: true, data: T }
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}
