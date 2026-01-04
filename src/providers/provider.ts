/**
 * Provider model for Providers Directory
 * Pure TypeScript interface - no framework dependencies
 */

import { Address } from "./address";
import { Contact } from "./contact";

export interface Provider {
  id: string;
  name: string;
  businessName?: string;
  taxId?: string;
  description?: string;
  website?: string;
  logoUrl?: string;
  status: ProviderStatus;
  rating?: number;
  tags?: string[];
  contacts: Contact[];
  addresses: Address[];
  paymentTerms?: string;
  notes?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export enum ProviderStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING = "pending",
  SUSPENDED = "suspended",
}
