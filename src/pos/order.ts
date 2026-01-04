/**
 * Order model for POS system
 * Pure TypeScript interface - no framework dependencies
 */

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  notes?: string;
}

/**
 * Order interface representing a POS order
 *
 * Calculation logic:
 * - subtotal: Sum of all item.subtotal values
 * - tax: 16% of subtotal, but only when status is COMPLETED (0 otherwise)
 * - total: Same as subtotal (before tax)
 * - grandTotal: subtotal + tax - discount (final amount)
 *
 * For draft/pending/in_progress orders: tax = 0, grandTotal = subtotal - discount
 * For completed orders: tax = subtotal * 0.16, grandTotal = subtotal + tax - discount
 */
export interface Order {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  /** Sum of all item subtotals (before tax) */
  subtotal: number;
  /** Tax amount (16% of subtotal, only when status is COMPLETED, otherwise 0) */
  tax: number;
  /** Optional discount amount */
  discount?: number;
  /** Same as subtotal (before tax) */
  total: number;
  /** Final total including tax and discount: subtotal + tax - discount */
  grandTotal: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  customerName?: string;
  customerContact?: string;
  notes?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  completedAt?: Date | string;
}

export enum OrderStatus {
  DRAFT = "draft",
  PENDING = "pending",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export enum PaymentMethod {
  CASH = "cash",
  CARD = "card",
  MOBILE = "mobile",
  OTHER = "other",
}
