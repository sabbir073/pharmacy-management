export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  details?: unknown;
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProductListParams extends ListParams {
  categoryId?: string;
  supplierId?: string;
  lowStock?: boolean;
  expiringSoon?: boolean;
}

export interface SaleListParams extends ListParams {
  customerId?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PurchaseListParams extends ListParams {
  supplierId?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ReportParams {
  dateFrom?: string;
  dateTo?: string;
  period?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export interface DashboardMetrics {
  totalSales: number;
  totalEarnings: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockCount: number;
  expiringCount: number;
  recentSales: Array<{
    id: string;
    invoice_number: string;
    total_amount: number;
    sale_date: string;
    customer_name: string | null;
  }>;
  topProducts: Array<{
    product_id: string;
    product_name: string;
    total_sold: number;
    total_revenue: number;
  }>;
  salesByMonth: Array<{
    month: string;
    sales: number;
    expenses: number;
  }>;
}
