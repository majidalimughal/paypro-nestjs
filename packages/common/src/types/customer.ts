/**
 * Normalized customer resource shared across providers.
 */
export interface Customer {
  id: string;
  merchantCustomerId?: string;
  email?: string;
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  metadata?: Record<string, string>;
  clientSecret?: string;
  createdAt?: string;
  updatedAt?: string;
  provider: string;
  raw?: unknown;
}

/**
 * Input for creating a customer.
 */
export interface CreateCustomerInput {
  merchantCustomerId?: string;
  email?: string;
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  metadata?: Record<string, string>;
}

/**
 * Input for updating a customer.
 */
export interface UpdateCustomerInput {
  email?: string;
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  metadata?: Record<string, string>;
}

/**
 * Query parameters for listing customers.
 */
export interface ListCustomersQuery {
  pageSize?: number;
  pageNum?: number;
  cursor?: string;
  email?: string;
  merchantCustomerId?: string;
}
