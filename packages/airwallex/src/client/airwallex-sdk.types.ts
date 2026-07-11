/**
 * Minimal SDK surface used by PayPro.
 * Keeps the adapter testable without coupling every call site to SDK internals.
 */
export interface AirwallexSdkClient {
  paymentAcceptance: {
    paymentIntents: {
      create: (body: Record<string, unknown>, requestOptions?: AirwallexRequestOptions) => Promise<unknown>;
      getById: (id: string, requestOptions?: AirwallexRequestOptions) => Promise<unknown>;
      confirm: (
        id: string,
        body: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
      capture: (
        id: string,
        body: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
      cancel: (
        id: string,
        body: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
      getList: (
        query?: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
    };
    customers: {
      create: (body: Record<string, unknown>, requestOptions?: AirwallexRequestOptions) => Promise<unknown>;
      getById: (id: string, requestOptions?: AirwallexRequestOptions) => Promise<unknown>;
      update: (
        id: string,
        body: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
      getList: (
        query?: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
    };
    refunds: {
      create: (body: Record<string, unknown>, requestOptions?: AirwallexRequestOptions) => Promise<unknown>;
      getById: (id: string, requestOptions?: AirwallexRequestOptions) => Promise<unknown>;
      getList: (
        query?: Record<string, unknown>,
        requestOptions?: AirwallexRequestOptions,
      ) => Promise<unknown>;
    };
  };
}

export interface AirwallexRequestOptions {
  headers?: Record<string, string>;
  timeout?: number;
}
