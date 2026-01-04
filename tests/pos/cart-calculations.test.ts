import { describe, it, expect } from "vitest";
import {
  calculateCartItemSubtotal,
  createCartItem,
  updateCartItemQuantity,
  calculateCartSubtotal,
  calculateCartTax,
  calculateCartTotal,
  calculateCartTotals,
  CART_TAX_RATE,
} from "../../src/pos/cart-calculations";
import {
  calculateOrderSubtotal,
  calculateOrderTax,
  calculateOrderGrandTotal,
  calculateOrderTotals,
  ORDER_TAX_RATE,
} from "../../src/pos/order-calculations";
import { Product } from "../../src/pos/product";
import { OrderItem, OrderStatus } from "../../src/pos/order";
import { CartItem } from "../../src/pos/cart";

describe("Cart Calculations", () => {
  describe("calculateCartItemSubtotal", () => {
    it("should calculate subtotal correctly", () => {
      expect(calculateCartItemSubtotal(2, 10.5)).toBe(21);
      expect(calculateCartItemSubtotal(3, 15.99)).toBe(47.97);
      expect(calculateCartItemSubtotal(1, 9.99)).toBe(9.99);
    });

    it("should round to 2 decimal places", () => {
      expect(calculateCartItemSubtotal(3, 10.333)).toBe(31.00);
      expect(calculateCartItemSubtotal(7, 1.115)).toBe(7.81);
    });

    it("should handle zero quantity", () => {
      expect(calculateCartItemSubtotal(0, 10.5)).toBe(0);
    });

    it("should handle zero price", () => {
      expect(calculateCartItemSubtotal(5, 0)).toBe(0);
    });
  });

  describe("createCartItem", () => {
    const mockProduct: Product = {
      id: "prod-1",
      name: "Test Product",
      price: 25.99,
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it("should create cart item with default quantity of 1", () => {
      const item = createCartItem(mockProduct);

      expect(item).toEqual({
        productId: "prod-1",
        productName: "Test Product",
        quantity: 1,
        unitPrice: 25.99,
        subtotal: 25.99,
        product: mockProduct,
      });
    });

    it("should create cart item with custom quantity", () => {
      const item = createCartItem(mockProduct, 3);

      expect(item.quantity).toBe(3);
      expect(item.subtotal).toBe(77.97);
    });

    it("should calculate subtotal correctly for large quantities", () => {
      const item = createCartItem(mockProduct, 10);

      expect(item.quantity).toBe(10);
      expect(item.subtotal).toBe(259.90);
    });
  });

  describe("updateCartItemQuantity", () => {
    const mockCartItem: CartItem = {
      productId: "prod-1",
      productName: "Test Product",
      quantity: 2,
      unitPrice: 15.50,
      subtotal: 31.00,
      product: {
        id: "prod-1",
        name: "Test Product",
        price: 15.50,
        isAvailable: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };

    it("should update quantity and recalculate subtotal", () => {
      const updated = updateCartItemQuantity(mockCartItem, 5);

      expect(updated.quantity).toBe(5);
      expect(updated.subtotal).toBe(77.50);
      expect(updated.productId).toBe("prod-1");
      expect(updated.unitPrice).toBe(15.50);
    });

    it("should preserve other item properties", () => {
      const updated = updateCartItemQuantity(mockCartItem, 3);

      expect(updated.productName).toBe("Test Product");
      expect(updated.product).toBe(mockCartItem.product);
    });

    it("should handle quantity of 0", () => {
      const updated = updateCartItemQuantity(mockCartItem, 0);

      expect(updated.quantity).toBe(0);
      expect(updated.subtotal).toBe(0);
    });
  });

  describe("calculateCartSubtotal", () => {
    const items: CartItem[] = [
      {
        productId: "prod-1",
        productName: "Product 1",
        quantity: 2,
        unitPrice: 10.00,
        subtotal: 20.00,
        product: {} as Product,
      },
      {
        productId: "prod-2",
        productName: "Product 2",
        quantity: 1,
        unitPrice: 15.50,
        subtotal: 15.50,
        product: {} as Product,
      },
      {
        productId: "prod-3",
        productName: "Product 3",
        quantity: 3,
        unitPrice: 7.99,
        subtotal: 23.97,
        product: {} as Product,
      },
    ];

    it("should calculate subtotal from multiple items", () => {
      expect(calculateCartSubtotal(items)).toBe(59.47);
    });

    it("should return 0 for empty array", () => {
      expect(calculateCartSubtotal([])).toBe(0);
    });

    it("should handle single item", () => {
      expect(calculateCartSubtotal([items[0]])).toBe(20.00);
    });

    it("should round to 2 decimal places", () => {
      const itemsWithRounding: CartItem[] = [
        { ...items[0], subtotal: 10.333 },
        { ...items[1], subtotal: 20.666 },
      ];
      expect(calculateCartSubtotal(itemsWithRounding)).toBe(31.00);
    });
  });

  describe("calculateCartTax", () => {
    it("should calculate 10% tax correctly", () => {
      expect(calculateCartTax(100)).toBe(10);
      expect(calculateCartTax(50)).toBe(5);
      expect(calculateCartTax(33.33)).toBe(3.33);
    });

    it("should use CART_TAX_RATE constant", () => {
      expect(CART_TAX_RATE).toBe(0.1);
    });

    it("should round to 2 decimal places", () => {
      expect(calculateCartTax(33.33)).toBe(3.33);
      expect(calculateCartTax(66.66)).toBe(6.67);
    });

    it("should return 0 for 0 subtotal", () => {
      expect(calculateCartTax(0)).toBe(0);
    });
  });

  describe("calculateCartTotal", () => {
    it("should calculate total with tax", () => {
      expect(calculateCartTotal(100, 10)).toBe(110);
      expect(calculateCartTotal(50, 5)).toBe(55);
    });

    it("should apply discount when provided", () => {
      expect(calculateCartTotal(100, 10, 5)).toBe(105);
      expect(calculateCartTotal(50, 5, 10)).toBe(45);
    });

    it("should default discount to 0 when not provided", () => {
      expect(calculateCartTotal(100, 10)).toBe(110);
    });

    it("should round to 2 decimal places", () => {
      expect(calculateCartTotal(33.33, 3.33, 1.11)).toBe(35.55);
    });

    it("should handle discount larger than subtotal + tax", () => {
      expect(calculateCartTotal(100, 10, 150)).toBe(-40);
    });
  });

  describe("calculateCartTotals", () => {
    const items: CartItem[] = [
      {
        productId: "prod-1",
        productName: "Product 1",
        quantity: 2,
        unitPrice: 50.00,
        subtotal: 100.00,
        product: {} as Product,
      },
      {
        productId: "prod-2",
        productName: "Product 2",
        quantity: 1,
        unitPrice: 30.00,
        subtotal: 30.00,
        product: {} as Product,
      },
    ];

    it("should calculate all totals correctly", () => {
      const totals = calculateCartTotals(items);

      expect(totals.subtotal).toBe(130);
      expect(totals.tax).toBe(13);
      expect(totals.total).toBe(143);
    });

    it("should apply discount when provided", () => {
      const totals = calculateCartTotals(items, 10);

      expect(totals.subtotal).toBe(130);
      expect(totals.tax).toBe(13);
      expect(totals.total).toBe(133);
    });

    it("should return zeros for empty cart", () => {
      const totals = calculateCartTotals([]);

      expect(totals.subtotal).toBe(0);
      expect(totals.tax).toBe(0);
      expect(totals.total).toBe(0);
    });

    it("should handle null/undefined items", () => {
      const totals = calculateCartTotals(null as any);

      expect(totals.subtotal).toBe(0);
      expect(totals.tax).toBe(0);
      expect(totals.total).toBe(0);
    });

    it("should default discount to 0 when not provided", () => {
      const totals = calculateCartTotals(items);

      expect(totals.total).toBe(143);
    });
  });
});

describe("Order Calculations", () => {
  describe("calculateOrderSubtotal", () => {
    const items: OrderItem[] = [
      {
        id: "item-1",
        productId: "prod-1",
        productName: "Product 1",
        quantity: 2,
        unitPrice: 25.00,
        subtotal: 50.00,
      },
      {
        id: "item-2",
        productId: "prod-2",
        productName: "Product 2",
        quantity: 3,
        unitPrice: 15.99,
        subtotal: 47.97,
      },
    ];

    it("should calculate subtotal from multiple items", () => {
      expect(calculateOrderSubtotal(items)).toBe(97.97);
    });

    it("should return 0 for empty array", () => {
      expect(calculateOrderSubtotal([])).toBe(0);
    });

    it("should handle single item", () => {
      expect(calculateOrderSubtotal([items[0]])).toBe(50.00);
    });

    it("should round to 2 decimal places", () => {
      const itemsWithRounding: OrderItem[] = [
        { ...items[0], subtotal: 33.333 },
        { ...items[1], subtotal: 66.666 },
      ];
      expect(calculateOrderSubtotal(itemsWithRounding)).toBe(100.00);
    });
  });

  describe("calculateOrderTax", () => {
    it("should calculate 16% tax for COMPLETED orders", () => {
      expect(calculateOrderTax(100, OrderStatus.COMPLETED)).toBe(16);
      expect(calculateOrderTax(50, OrderStatus.COMPLETED)).toBe(8);
      expect(calculateOrderTax(25.50, OrderStatus.COMPLETED)).toBe(4.08);
    });

    it("should return 0 tax for DRAFT orders", () => {
      expect(calculateOrderTax(100, OrderStatus.DRAFT)).toBe(0);
      expect(calculateOrderTax(50, OrderStatus.DRAFT)).toBe(0);
    });

    it("should return 0 tax for PENDING orders", () => {
      expect(calculateOrderTax(100, OrderStatus.PENDING)).toBe(0);
    });

    it("should return 0 tax for IN_PROGRESS orders", () => {
      expect(calculateOrderTax(100, OrderStatus.IN_PROGRESS)).toBe(0);
    });

    it("should return 0 tax for CANCELLED orders", () => {
      expect(calculateOrderTax(100, OrderStatus.CANCELLED)).toBe(0);
    });

    it("should use ORDER_TAX_RATE constant", () => {
      expect(ORDER_TAX_RATE).toBe(0.16);
    });

    it("should round to 2 decimal places", () => {
      expect(calculateOrderTax(33.33, OrderStatus.COMPLETED)).toBe(5.33);
      expect(calculateOrderTax(66.66, OrderStatus.COMPLETED)).toBe(10.67);
    });

    it("should return 0 for 0 subtotal", () => {
      expect(calculateOrderTax(0, OrderStatus.COMPLETED)).toBe(0);
    });
  });

  describe("calculateOrderGrandTotal", () => {
    it("should calculate grand total with tax", () => {
      expect(calculateOrderGrandTotal(100, 16)).toBe(116);
      expect(calculateOrderGrandTotal(50, 8)).toBe(58);
    });

    it("should apply discount when provided", () => {
      expect(calculateOrderGrandTotal(100, 16, 10)).toBe(106);
      expect(calculateOrderGrandTotal(50, 8, 5)).toBe(53);
    });

    it("should handle undefined discount", () => {
      expect(calculateOrderGrandTotal(100, 16, undefined)).toBe(116);
    });

    it("should default discount to 0 when not provided", () => {
      expect(calculateOrderGrandTotal(100, 16)).toBe(116);
    });

    it("should round to 2 decimal places", () => {
      expect(calculateOrderGrandTotal(33.33, 5.33, 2.22)).toBe(36.44);
    });

    it("should handle discount larger than subtotal + tax", () => {
      expect(calculateOrderGrandTotal(100, 16, 150)).toBe(-34);
    });
  });

  describe("calculateOrderTotals", () => {
    const items: OrderItem[] = [
      {
        id: "item-1",
        productId: "prod-1",
        productName: "Product 1",
        quantity: 2,
        unitPrice: 50.00,
        subtotal: 100.00,
      },
      {
        id: "item-2",
        productId: "prod-2",
        productName: "Product 2",
        quantity: 1,
        unitPrice: 50.00,
        subtotal: 50.00,
      },
    ];

    it("should calculate all totals for COMPLETED order", () => {
      const totals = calculateOrderTotals({
        items,
        status: OrderStatus.COMPLETED,
      });

      expect(totals.subtotal).toBe(150);
      expect(totals.tax).toBe(24);
      expect(totals.total).toBe(150);
      expect(totals.grandTotal).toBe(174);
    });

    it("should calculate totals for DRAFT order (no tax)", () => {
      const totals = calculateOrderTotals({
        items,
        status: OrderStatus.DRAFT,
      });

      expect(totals.subtotal).toBe(150);
      expect(totals.tax).toBe(0);
      expect(totals.total).toBe(150);
      expect(totals.grandTotal).toBe(150);
    });

    it("should default to DRAFT status when not provided", () => {
      const totals = calculateOrderTotals({ items });

      expect(totals.tax).toBe(0);
      expect(totals.grandTotal).toBe(150);
    });

    it("should apply discount when provided", () => {
      const totals = calculateOrderTotals({
        items,
        status: OrderStatus.COMPLETED,
        discount: 20,
      });

      expect(totals.subtotal).toBe(150);
      expect(totals.tax).toBe(24);
      expect(totals.total).toBe(150);
      expect(totals.grandTotal).toBe(154);
    });

    it("should return zeros for empty order", () => {
      const totals = calculateOrderTotals({ items: [] });

      expect(totals.subtotal).toBe(0);
      expect(totals.tax).toBe(0);
      expect(totals.total).toBe(0);
      expect(totals.grandTotal).toBe(0);
    });

    it("should handle order without items", () => {
      const totals = calculateOrderTotals({});

      expect(totals.subtotal).toBe(0);
      expect(totals.tax).toBe(0);
      expect(totals.total).toBe(0);
      expect(totals.grandTotal).toBe(0);
    });

    it("should handle all order statuses correctly", () => {
      const statuses = [
        { status: OrderStatus.DRAFT, expectedTax: 0 },
        { status: OrderStatus.PENDING, expectedTax: 0 },
        { status: OrderStatus.IN_PROGRESS, expectedTax: 0 },
        { status: OrderStatus.COMPLETED, expectedTax: 24 },
        { status: OrderStatus.CANCELLED, expectedTax: 0 },
      ];

      statuses.forEach(({ status, expectedTax }) => {
        const totals = calculateOrderTotals({ items, status });
        expect(totals.tax).toBe(expectedTax);
      });
    });
  });

  describe("Tax Rate Constants", () => {
    it("should have different tax rates for cart and order", () => {
      expect(CART_TAX_RATE).toBe(0.1);
      expect(ORDER_TAX_RATE).toBe(0.16);
      expect(CART_TAX_RATE).not.toBe(ORDER_TAX_RATE);
    });
  });
});
