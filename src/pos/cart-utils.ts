/**
 * Cart item utilities
 * Helper functions for cart item array manipulation
 * All operations are immutable (return new arrays)
 */

import { CartItem } from "./cart";
import { Product } from "./product";

import { createCartItem, updateCartItemQuantity } from "./cart-calculations";

/**
 * Find item in cart by product ID
 * @param items - Array of cart items
 * @param productId - Product ID to search for
 * @returns Cart item if found, undefined otherwise
 */
export function findCartItem(
  items: CartItem[],
  productId: string
): CartItem | undefined {
  return items.find((item) => item.productId === productId);
}

/**
 * Get quantity for a product from cart items
 * @param items - Array of cart items
 * @param productId - Product ID to get quantity for
 * @returns Quantity if item exists, 0 otherwise
 */
export function getCartItemQuantity(
  items: CartItem[],
  productId: string
): number {
  const item = findCartItem(items, productId);
  return item?.quantity ?? 0;
}

/**
 * Add product to cart items (or increment if exists)
 * Returns new items array (immutable operation)
 * @param items - Current cart items array
 * @param product - Product to add
 * @returns New items array with product added or incremented
 */
export function addProductToCart(
  items: CartItem[],
  product: Product
): CartItem[] {
  const existingItem = findCartItem(items, product.id);

  if (existingItem) {
    // Increment quantity
    const updatedItem = updateCartItemQuantity(
      existingItem,
      existingItem.quantity + 1
    );
    return items.map((item) =>
      item.productId === product.id ? updatedItem : item
    );
  } else {
    // Add new item
    return [...items, createCartItem(product, 1)];
  }
}

/**
 * Remove product from cart items (decrement or remove if quantity = 1)
 * Returns new items array (immutable operation)
 * @param items - Current cart items array
 * @param productId - Product ID to remove
 * @returns New items array with product decremented or removed
 */
export function removeProductFromCart(
  items: CartItem[],
  productId: string
): CartItem[] {
  const existingItem = findCartItem(items, productId);

  if (!existingItem) {
    return items;
  }

  if (existingItem.quantity > 1) {
    // Decrement quantity
    const updatedItem = updateCartItemQuantity(
      existingItem,
      existingItem.quantity - 1
    );
    return items.map((item) =>
      item.productId === productId ? updatedItem : item
    );
  } else {
    // Remove item completely
    return items.filter((item) => item.productId !== productId);
  }
}

/**
 * Delete item completely from cart
 * Returns new items array (immutable operation)
 * @param items - Current cart items array
 * @param productId - Product ID to delete
 * @returns New items array without the deleted item
 */
export function deleteCartItem(
  items: CartItem[],
  productId: string
): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}
