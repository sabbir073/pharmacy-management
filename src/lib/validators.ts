import { z } from 'zod/v4';

export const loginSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(1, 'Full name is required').max(255),
});

export const forgotPasswordSchema = z.object({
  email: z.email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(255),
  genericName: z.string().max(255).optional(),
  sku: z.string().min(1, 'SKU is required').max(100),
  categoryId: z.string().uuid().optional().nullable(),
  supplierId: z.string().uuid().optional().nullable(),
  description: z.string().optional(),
  unitPrice: z.number().positive('Unit price must be positive'),
  costPrice: z.number().positive('Cost price must be positive'),
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
  lowStockThreshold: z.number().int().min(0).default(10),
  expiryDate: z.string().optional().nullable(),
  manufactureDate: z.string().optional().nullable(),
  batchNumber: z.string().max(100).optional().nullable(),
  requiresPrescription: z.boolean().default(false),
  imageUrl: z.string().url().optional().nullable(),
});

export const updateProductSchema = createProductSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(255),
  description: z.string().optional(),
});

export const createSupplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required').max(255),
  email: z.email().optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  address: z.string().optional().nullable(),
  company: z.string().max(255).optional().nullable(),
});

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name is required').max(255),
  email: z.email().optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  address: z.string().optional().nullable(),
  dateOfBirth: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const createSaleSchema = z.object({
  customerId: z.string().uuid().optional().nullable(),
  paymentMethod: z.enum(['cash', 'card', 'mobile', 'insurance']),
  discountAmount: z.number().min(0).default(0),
  taxAmount: z.number().min(0).default(0),
  notes: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().positive('Quantity must be at least 1'),
    unitPrice: z.number().positive(),
    discount: z.number().min(0).default(0),
  })).min(1, 'At least one item is required'),
});

export const createPurchaseSchema = z.object({
  supplierId: z.string().uuid(),
  taxAmount: z.number().min(0).default(0),
  notes: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().positive('Quantity must be at least 1'),
    unitCost: z.number().positive(),
    expiryDate: z.string().optional().nullable(),
    batchNumber: z.string().max(100).optional().nullable(),
  })).min(1, 'At least one item is required'),
});

export const updatePurchaseStatusSchema = z.object({
  status: z.enum(['pending', 'ordered', 'received', 'cancelled']),
});

export const createUserSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(1).max(255),
  role: z.enum(['admin', 'pharmacist']),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(1).max(255).optional(),
  role: z.enum(['admin', 'pharmacist']).optional(),
  isActive: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});
