/**
 * Order calculation utilities
 * Provides functions for calculating order subtotal, tax, and grand total
 */

import { Order, OrderItem, OrderStatus } from "./order";

/**
 * Tax rate constant: 16%
 */
export const ORDER_TAX_RATE = 0.16;

/**
 * Calculates the subtotal from order items
 * @param items - Array of order items
 * @returns Subtotal (sum of all item subtotals)
 */
export function calculateOrderSubtotal(items: OrderItem[]): number {
  return (
    Math.round(items.reduce((sum, item) => sum + item.subtotal, 0) * 100) / 100
  );
}

/**
 * Calculates the tax amount based on subtotal and order status
 * Tax is only applied when order status is COMPLETED (16% of subtotal)
 * @param subtotal - Order subtotal
 * @param status - Order status
 * @returns Tax amount (0 if status is not COMPLETED, otherwise 16% of subtotal)
 */
export function calculateOrderTax(
  subtotal: number,
  status: OrderStatus
): number {
  if (status === OrderStatus.COMPLETED) {
    return Math.round(subtotal * ORDER_TAX_RATE * 100) / 100;
  }
  return 0;
}

/**
 * Calculates the grand total including tax and discount
 * @param subtotal - Order subtotal
 * @param tax - Tax amount
 * @param discount - Optional discount amount (default: 0)
 * @returns Grand total (subtotal + tax - discount)
 */
export function calculateOrderGrandTotal(
  subtotal: number,
  tax: number,
  discount?: number
): number {
  const discountAmount = discount ?? 0;
  return Math.round((subtotal + tax - discountAmount) * 100) / 100;
}

/**
 * Calculates all order totals from a partial order
 * @param order - Partial order with items and status
 * @returns Object with calculated subtotal, tax, total, and grandTotal
 */
export function calculateOrderTotals(order: Partial<Order>): {
  subtotal: number;
  tax: number;
  total: number;
  grandTotal: number;
} {
  if (!order.items || order.items.length === 0) {
    return {
      subtotal: 0,
      tax: 0,
      total: 0,
      grandTotal: 0,
    };
  }

  const subtotal = calculateOrderSubtotal(order.items);
  const status = order.status ?? OrderStatus.DRAFT;
  const tax = calculateOrderTax(subtotal, status);
  const total = subtotal; // total equals subtotal (before tax)
  const grandTotal = calculateOrderGrandTotal(subtotal, tax, order.discount);

  return {
    subtotal,
    tax,
    total,
    grandTotal,
  };
}
