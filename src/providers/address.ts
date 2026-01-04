/**
 * Address model for Providers Directory
 * Pure TypeScript interface - no framework dependencies
 */

export interface Address {
  id: string;
  providerId: string;
  type: AddressType;
  street: string;
  streetNumber?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isPrimary: boolean;
  notes?: string;
  latitude?: number;
  longitude?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export enum AddressType {
  BILLING = "billing",
  SHIPPING = "shipping",
  WAREHOUSE = "warehouse",
  OFFICE = "office",
  OTHER = "other",
}
