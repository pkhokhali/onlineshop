export type Role =
  | "owner"
  | "manager"
  | "sales"
  | "inventory"
  | "delivery"
  | "accountant"
  | "marketing"
  | "customer";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: Role;
  phone: string;
  avatar: string | null;
  is_active: boolean;
  is_email_verified: boolean;
  capabilities: string[];
  date_joined: string;
}

export interface Paginated<T> {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type OrderStatus =
  | "draft"
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled"
  | "returned";

export interface OrderListItem {
  id: number;
  order_number: string;
  customer: number;
  customer_name: string;
  status: OrderStatus;
  channel: string;
  total: string;
  is_cod: boolean;
  is_paid: boolean;
  item_count: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  variant: number;
  product_name: string;
  sku: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface Payment {
  id: number;
  order: number;
  method: string;
  status: string;
  amount: string;
  transaction_id: string;
  paid_at: string | null;
  created_at: string;
}

export interface OrderHistory {
  id: number;
  from_status: string;
  to_status: string;
  changed_by_name: string | null;
  note: string;
  created_at: string;
}

export interface OrderDetail extends OrderListItem {
  shipping_name: string;
  shipping_phone: string;
  shipping_province: string;
  shipping_district: string;
  shipping_municipality: string;
  shipping_ward: string;
  shipping_street: string;
  subtotal: string;
  discount: string;
  delivery_charge: string;
  tax: string;
  notes: string;
  items: OrderItem[];
  payments: Payment[];
  history: OrderHistory[];
  amount_paid: string;
}

export interface ProductListItem {
  id: number;
  name: string;
  slug: string;
  status: "draft" | "published" | "archived";
  category: number | null;
  category_name: string | null;
  brand: number | null;
  brand_name: string | null;
  price: string | null;
  stock_on_hand: number;
  primary_image: string | null;
  created_at: string;
}

export interface Variant {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  price: string;
  wholesale_price: string;
  cost_price: string;
  is_active: boolean;
  stock_on_hand: number;
}

export interface CustomerTag {
  id: number;
  name: string;
  color: string;
}

export interface CustomerListItem {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  segment: string;
  tags: CustomerTag[];
  loyalty_points: number;
  is_active: boolean;
  created_at: string;
}

export interface StockLevel {
  id: number;
  variant: number;
  variant_sku: string;
  variant_name: string;
  warehouse: number;
  warehouse_name: string;
  quantity: number;
}

export interface DashboardData {
  revenue_30d: string;
  orders_today: number;
  pending_fulfillment: number;
  low_stock_count: number;
  total_customers: number;
  total_products: number;
  revenue_by_day: { day: string; revenue: number; orders: number }[];
  orders_by_status: { status: OrderStatus; count: number }[];
}
