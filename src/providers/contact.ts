/**
 * Contact model for Providers Directory
 * Pure TypeScript interface - no framework dependencies
 */

export interface Contact {
  id: string;
  providerId: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  title?: string;
  department?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  fax?: string;
  isPrimary: boolean;
  notes?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}
