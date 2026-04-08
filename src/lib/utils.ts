import dayjs from 'dayjs';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(date: string | Date, format: string = 'MMM DD, YYYY'): string {
  return dayjs(date).format(format);
}

export function formatDateTime(date: string | Date): string {
  return dayjs(date).format('MMM DD, YYYY hh:mm A');
}

export function generateInvoiceNumber(): string {
  const date = dayjs().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${date}-${random}`;
}

export function generateReferenceNumber(): string {
  const date = dayjs().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `PO-${date}-${random}`;
}

export function getStockStatus(quantity: number, threshold: number): 'in_stock' | 'low_stock' | 'out_of_stock' {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= threshold) return 'low_stock';
  return 'in_stock';
}

export function getStockStatusColor(status: 'in_stock' | 'low_stock' | 'out_of_stock'): string {
  switch (status) {
    case 'in_stock': return 'green';
    case 'low_stock': return 'orange';
    case 'out_of_stock': return 'red';
  }
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'paid': return 'green';
    case 'pending': return 'orange';
    case 'partial': return 'blue';
    case 'refunded': return 'red';
    default: return 'default';
  }
}

export function getPurchaseStatusColor(status: string): string {
  switch (status) {
    case 'pending': return 'orange';
    case 'ordered': return 'blue';
    case 'received': return 'green';
    case 'cancelled': return 'red';
    default: return 'default';
  }
}

export function parsePaginationParams(searchParams: URLSearchParams) {
  return {
    page: Math.max(1, parseInt(searchParams.get('page') || '1')),
    limit: Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20'))),
    search: searchParams.get('search') || undefined,
    sortBy: searchParams.get('sortBy') || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
  };
}

export function calculateTotalPages(total: number, limit: number): number {
  return Math.ceil(total / limit);
}
