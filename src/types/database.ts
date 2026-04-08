export interface User {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: 'admin' | 'pharmacist';
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  company: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  generic_name: string | null;
  sku: string;
  category_id: string | null;
  supplier_id: string | null;
  description: string | null;
  unit_price: number;
  cost_price: number;
  quantity: number;
  low_stock_threshold: number;
  expiry_date: string | null;
  manufacture_date: string | null;
  batch_number: string | null;
  requires_prescription: boolean;
  is_active: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  category_name?: string;
  supplier_name?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  invoice_number: string;
  customer_id: string | null;
  user_id: string | null;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_method: 'cash' | 'card' | 'mobile' | 'insurance';
  payment_status: 'paid' | 'pending' | 'partial' | 'refunded';
  notes: string | null;
  sale_date: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  customer_name?: string;
  user_name?: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total: number;
  created_at: string;
  // Joined fields
  product_name?: string;
  product_sku?: string;
}

export interface Purchase {
  id: string;
  reference_number: string;
  supplier_id: string | null;
  user_id: string | null;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  status: 'pending' | 'ordered' | 'received' | 'cancelled';
  notes: string | null;
  order_date: string;
  received_date: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  supplier_name?: string;
  user_name?: string;
}

export interface PurchaseItem {
  id: string;
  purchase_id: string;
  product_id: string;
  quantity: number;
  unit_cost: number;
  total: number;
  expiry_date: string | null;
  batch_number: string | null;
  created_at: string;
  // Joined fields
  product_name?: string;
  product_sku?: string;
}

export interface Invoice {
  id: string;
  sale_id: string;
  invoice_number: string;
  pdf_url: string | null;
  generated_at: string;
}

export interface EmailLog {
  id: string;
  recipient: string;
  subject: string;
  template: string;
  status: 'sent' | 'failed' | 'pending';
  error_message: string | null;
  sent_at: string;
}

export interface PasswordResetToken {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: string;
  created_at: string;
}
