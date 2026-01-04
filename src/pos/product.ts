/**
 * Product model for POS system
 * Pure TypeScript interface - no framework dependencies
 */

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  cost?: number;
  category?: string;
  categoryId?: string;
  imageUrl?: string;
  isAvailable: boolean;
  trackedByInventory?: boolean;
  stock?: number;
  unit?: string;
  taxRate?: number;
  tags?: string[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  displayOrder?: number;
}
