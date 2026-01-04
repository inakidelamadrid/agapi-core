import { describe, it, expect } from "vitest";
import {
  findCartItem,
  getCartItemQuantity,
  addProductToCart,
  removeProductFromCart,
  deleteCartItem,
} from "../../src/pos/cart-utils";
import { CartItem } from "../../src/pos/cart";
import { Product } from "../../src/pos/product";

// Helper function to create a mock product
function createMockProduct(id: string, name: string, price: number): Product {
  return {
    id,
    name,
    price,
    isAvailable: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// Helper function to create a mock cart item
function createMockCartItem(
  productId: string,
  productName: string,
  quantity: number,
  unitPrice: number
): CartItem {
  const subtotal = Math.round(quantity * unitPrice * 100) / 100;
  return {
    productId,
    productName,
    quantity,
    unitPrice,
    subtotal,
    product: createMockProduct(productId, productName, unitPrice),
  };
}

describe("cart-utils", () => {
  describe("findCartItem", () => {
    it("should find an item by product ID", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
        createMockCartItem("prod-2", "Product 2", 1, 20.0),
      ];

      const result = findCartItem(items, "prod-1");

      expect(result).toBeDefined();
      expect(result?.productId).toBe("prod-1");
      expect(result?.quantity).toBe(2);
    });

    it("should return undefined if item is not found", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];

      const result = findCartItem(items, "prod-999");

      expect(result).toBeUndefined();
    });

    it("should return undefined for empty cart", () => {
      const result = findCartItem([], "prod-1");

      expect(result).toBeUndefined();
    });

    it("should find the correct item when multiple items exist", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 1, 10.0),
        createMockCartItem("prod-2", "Product 2", 2, 20.0),
        createMockCartItem("prod-3", "Product 3", 3, 30.0),
      ];

      const result = findCartItem(items, "prod-2");

      expect(result?.productId).toBe("prod-2");
      expect(result?.quantity).toBe(2);
    });
  });

  describe("getCartItemQuantity", () => {
    it("should return the quantity of an existing item", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 5, 10.0),
        createMockCartItem("prod-2", "Product 2", 3, 20.0),
      ];

      const quantity = getCartItemQuantity(items, "prod-1");

      expect(quantity).toBe(5);
    });

    it("should return 0 if item is not found", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];

      const quantity = getCartItemQuantity(items, "prod-999");

      expect(quantity).toBe(0);
    });

    it("should return 0 for empty cart", () => {
      const quantity = getCartItemQuantity([], "prod-1");

      expect(quantity).toBe(0);
    });

    it("should handle items with quantity of 1", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 1, 10.0),
      ];

      const quantity = getCartItemQuantity(items, "prod-1");

      expect(quantity).toBe(1);
    });
  });

  describe("addProductToCart", () => {
    it("should add a new product to an empty cart", () => {
      const items: CartItem[] = [];
      const product = createMockProduct("prod-1", "Product 1", 10.0);

      const result = addProductToCart(items, product);

      expect(result).toHaveLength(1);
      expect(result[0].productId).toBe("prod-1");
      expect(result[0].quantity).toBe(1);
      expect(result[0].unitPrice).toBe(10.0);
      expect(result[0].subtotal).toBe(10.0);
    });

    it("should add a new product to existing cart", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];
      const product = createMockProduct("prod-2", "Product 2", 20.0);

      const result = addProductToCart(items, product);

      expect(result).toHaveLength(2);
      expect(result[1].productId).toBe("prod-2");
      expect(result[1].quantity).toBe(1);
    });

    it("should increment quantity if product already exists", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];
      const product = createMockProduct("prod-1", "Product 1", 10.0);

      const result = addProductToCart(items, product);

      expect(result).toHaveLength(1);
      expect(result[0].quantity).toBe(3);
      expect(result[0].subtotal).toBe(30.0);
    });

    it("should not mutate the original items array", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];
      const originalLength = items.length;
      const originalQuantity = items[0].quantity;
      const product = createMockProduct("prod-1", "Product 1", 10.0);

      addProductToCart(items, product);

      expect(items).toHaveLength(originalLength);
      expect(items[0].quantity).toBe(originalQuantity);
    });

    it("should correctly calculate subtotal when incrementing", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 1, 15.99),
      ];
      const product = createMockProduct("prod-1", "Product 1", 15.99);

      const result = addProductToCart(items, product);

      expect(result[0].quantity).toBe(2);
      expect(result[0].subtotal).toBe(31.98);
    });
  });

  describe("removeProductFromCart", () => {
    it("should decrement quantity if item has quantity > 1", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 3, 10.0),
      ];

      const result = removeProductFromCart(items, "prod-1");

      expect(result).toHaveLength(1);
      expect(result[0].quantity).toBe(2);
      expect(result[0].subtotal).toBe(20.0);
    });

    it("should remove item completely if quantity is 1", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 1, 10.0),
        createMockCartItem("prod-2", "Product 2", 2, 20.0),
      ];

      const result = removeProductFromCart(items, "prod-1");

      expect(result).toHaveLength(1);
      expect(result[0].productId).toBe("prod-2");
    });

    it("should return unchanged array if product not found", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];

      const result = removeProductFromCart(items, "prod-999");

      expect(result).toHaveLength(1);
      expect(result[0].productId).toBe("prod-1");
      expect(result[0].quantity).toBe(2);
    });

    it("should return empty array if removing last item with quantity 1", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 1, 10.0),
      ];

      const result = removeProductFromCart(items, "prod-1");

      expect(result).toHaveLength(0);
    });

    it("should not mutate the original items array", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 3, 10.0),
      ];
      const originalQuantity = items[0].quantity;

      removeProductFromCart(items, "prod-1");

      expect(items[0].quantity).toBe(originalQuantity);
    });

    it("should correctly recalculate subtotal when decrementing", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 4, 12.5),
      ];

      const result = removeProductFromCart(items, "prod-1");

      expect(result[0].quantity).toBe(3);
      expect(result[0].subtotal).toBe(37.5);
    });

    it("should only affect the specified item when multiple items exist", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
        createMockCartItem("prod-2", "Product 2", 3, 20.0),
        createMockCartItem("prod-3", "Product 3", 1, 30.0),
      ];

      const result = removeProductFromCart(items, "prod-2");

      expect(result).toHaveLength(3);
      expect(result[0].productId).toBe("prod-1");
      expect(result[0].quantity).toBe(2);
      expect(result[1].productId).toBe("prod-2");
      expect(result[1].quantity).toBe(2);
      expect(result[2].productId).toBe("prod-3");
      expect(result[2].quantity).toBe(1);
    });
  });

  describe("deleteCartItem", () => {
    it("should delete item completely regardless of quantity", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 5, 10.0),
        createMockCartItem("prod-2", "Product 2", 2, 20.0),
      ];

      const result = deleteCartItem(items, "prod-1");

      expect(result).toHaveLength(1);
      expect(result[0].productId).toBe("prod-2");
    });

    it("should return empty array when deleting last item", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 3, 10.0),
      ];

      const result = deleteCartItem(items, "prod-1");

      expect(result).toHaveLength(0);
    });

    it("should return unchanged array if item not found", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];

      const result = deleteCartItem(items, "prod-999");

      expect(result).toHaveLength(1);
      expect(result[0].productId).toBe("prod-1");
    });

    it("should not mutate the original items array", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
        createMockCartItem("prod-2", "Product 2", 3, 20.0),
      ];
      const originalLength = items.length;

      deleteCartItem(items, "prod-1");

      expect(items).toHaveLength(originalLength);
    });

    it("should delete correct item when multiple items exist", () => {
      const items: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 1, 10.0),
        createMockCartItem("prod-2", "Product 2", 2, 20.0),
        createMockCartItem("prod-3", "Product 3", 3, 30.0),
      ];

      const result = deleteCartItem(items, "prod-2");

      expect(result).toHaveLength(2);
      expect(result[0].productId).toBe("prod-1");
      expect(result[1].productId).toBe("prod-3");
    });

    it("should handle empty cart gracefully", () => {
      const result = deleteCartItem([], "prod-1");

      expect(result).toHaveLength(0);
    });
  });

  describe("integration scenarios", () => {
    it("should handle complete cart flow: add, increment, decrement, delete", () => {
      let items: CartItem[] = [];
      const product1 = createMockProduct("prod-1", "Product 1", 10.0);
      const product2 = createMockProduct("prod-2", "Product 2", 20.0);

      // Add first product
      items = addProductToCart(items, product1);
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(1);

      // Add same product (increment)
      items = addProductToCart(items, product1);
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);

      // Add different product
      items = addProductToCart(items, product2);
      expect(items).toHaveLength(2);

      // Remove first product (decrement)
      items = removeProductFromCart(items, "prod-1");
      expect(items).toHaveLength(2);
      expect(items[0].quantity).toBe(1);

      // Delete second product completely
      items = deleteCartItem(items, "prod-2");
      expect(items).toHaveLength(1);
      expect(items[0].productId).toBe("prod-1");

      // Remove last unit of first product
      items = removeProductFromCart(items, "prod-1");
      expect(items).toHaveLength(0);
    });

    it("should maintain immutability throughout operations", () => {
      const initialItems: CartItem[] = [
        createMockCartItem("prod-1", "Product 1", 2, 10.0),
      ];
      const product = createMockProduct("prod-2", "Product 2", 20.0);

      const afterAdd = addProductToCart(initialItems, product);
      const afterRemove = removeProductFromCart(afterAdd, "prod-1");
      const afterDelete = deleteCartItem(afterRemove, "prod-2");

      // Original array should be unchanged
      expect(initialItems).toHaveLength(1);
      expect(initialItems[0].quantity).toBe(2);

      // Each operation should have created new arrays
      expect(afterAdd).not.toBe(initialItems);
      expect(afterRemove).not.toBe(afterAdd);
      expect(afterDelete).not.toBe(afterRemove);
    });
  });
});
