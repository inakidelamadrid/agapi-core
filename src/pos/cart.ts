/**
 * Cart model for POS system
 * Pure TypeScript interface - no framework dependencies
 */

import { OrderItem } from "./order";
import { Product } from "./product";

export interface CartItem extends Omit<OrderItem, "id"> {
  id?: string; // Optional for items not yet saved
  product: Product;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount?: number;
  total: number;
  customerName?: string;
  customerContact?: string;
  notes?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}
