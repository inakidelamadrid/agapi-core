/**
 * Cart calculation utilities
 * Provides functions for calculating cart item and cart totals
 *
 * Note: Cart tax rate (10%) differs from Order tax rate (16%)
 * - Cart: Always applies 10% tax
 * - Order: Only applies 16% tax when status is COMPLETED
 */

import { CartItem } from "./cart";
import { Product } from "./product";

/**
 * Tax rate constant for cart: 10%
 * Note: Different from ORDER_TAX_RATE (16%) which only applies to completed orders
 */
export const CART_TAX_RATE = 0.1;

/**
 * Calculate item subtotal from quantity and unit price
 * Rounds to 2 decimal places to avoid floating point errors
 * @param quantity - Item quantity
 * @param unitPrice - Price per unit
 * @returns Subtotal amount rounded to 2 decimal places
 */
export function calculateCartItemSubtotal(
  quantity: number,
  unitPrice: number
): number {
  return Math.round(quantity * unitPrice * 100) / 100;
}

/**
 * Create a new cart item from product and quantity
 * @param product - Product to add to cart
 * @param quantity - Quantity to add (default: 1)
 * @returns New cart item with calculated subtotal
 */
export function createCartItem(
  product: Product,
  quantity: number = 1
): CartItem {
  const subtotal = calculateCartItemSubtotal(quantity, product.price);
  return {
    productId: product.id,
    productName: product.name,
    quantity,
    unitPrice: product.price,
    subtotal,
    product,
  };
}

/**
 * Update cart item quantity and recalculate subtotal
 * Returns a new cart item with updated quantity and subtotal
 * @param item - Existing cart item
 * @param newQuantity - New quantity value
 * @returns New cart item with updated quantity and subtotal
 */
export function updateCartItemQuantity(
  item: CartItem,
  newQuantity: number
): CartItem {
  const subtotal = calculateCartItemSubtotal(newQuantity, item.unitPrice);
  return {
    ...item,
    quantity: newQuantity,
    subtotal,
  };
}

/**
 * Calculate cart subtotal from all items
 * @param items - Array of cart items
 * @returns Subtotal (sum of all item subtotals) rounded to 2 decimal places
 */
export function calculateCartSubtotal(items: CartItem[]): number {
  return (
    Math.round(items.reduce((sum, item) => sum + item.subtotal, 0) * 100) / 100
  );
}

/**
 * Calculate cart tax from subtotal
 * Cart always uses 10% tax (unlike orders which only tax when completed)
 * @param subtotal - Cart subtotal
 * @returns Tax amount (10% of subtotal) rounded to 2 decimal places
 */
export function calculateCartTax(subtotal: number): number {
  return Math.round(subtotal * CART_TAX_RATE * 100) / 100;
}

/**
 * Calculate cart total including tax and discount
 * @param subtotal - Cart subtotal
 * @param tax - Tax amount
 * @param discount - Optional discount amount (default: 0)
 * @returns Total amount (subtotal + tax - discount) rounded to 2 decimal places
 */
export function calculateCartTotal(
  subtotal: number,
  tax: number,
  discount: number = 0
): number {
  return Math.round((subtotal + tax - discount) * 100) / 100;
}

/**
 * Calculate all cart totals from items and discount
 * Convenience function for recalculating cart state
 * @param items - Array of cart items
 * @param discount - Optional discount amount (default: 0)
 * @returns Object with calculated subtotal, tax, and total
 */
export function calculateCartTotals(
  items: CartItem[],
  discount: number = 0
): { subtotal: number; tax: number; total: number } {
  if (!items || items.length === 0) {
    return {
      subtotal: 0,
      tax: 0,
      total: 0,
    };
  }

  const subtotal = calculateCartSubtotal(items);
  const tax = calculateCartTax(subtotal);
  const total = calculateCartTotal(subtotal, tax, discount);

  return {
    subtotal,
    tax,
    total,
  };
}
