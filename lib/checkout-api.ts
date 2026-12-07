const API_BASE =
  process.env.NEXT_PUBLIC_STOREFRONT_API_URL?.replace(/\/$/, '') || 'http://localhost:5001';

export interface CheckoutAddressPayload {
  full_name: string;
  phone: string;
  email?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface CheckoutSessionData {
  id: string;
  status: string;
  mode: string;
  currency: string;
  expires_at: string;
  order_id?: string | null;
  order_number?: string | null;
  return_url?: string | null;
  store: {
    id: string;
    name: string;
    slug: string;
    logo?: string | null;
    currency: string;
    themePrimaryColor?: string | null;
    themeAccentColor?: string | null;
    contactEmail?: string | null;
    thankYouMessage?: string | null;
  };
  settings: {
    checkout_enabled: boolean;
    checkout_mode: string;
    allow_guest_checkout: boolean;
    require_phone: boolean;
    allow_cod: boolean;
    allow_coupons: boolean;
    require_shipping_address: boolean;
    require_billing_address: boolean;
  };
  customer: {
    id?: string | null;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
  };
  items: Array<{
    productId: string;
    variantId?: string;
    name: string;
    sku?: string;
    image?: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  shipping_address: CheckoutAddressPayload | null;
  billing_address: CheckoutAddressPayload | null;
  shipping_methods: Array<{
    id: string;
    name: string;
    amount: number;
    amount_minor: number;
    estimated_delivery?: string | null;
    is_selected: boolean;
  }>;
  applied_coupon: {
    code: string;
    discount_amount: number;
    discount_type: string;
  } | null;
  pricing: {
    subtotal: number;
    discount_total: number;
    shipping_total: number;
    tax_total: number;
    additional_charges: number;
    grand_total: number;
    currency: string;
  };
}

export interface PaymentMethodOption {
  id: string;
  gateway: string;
  label: string;
  description: string;
  available: boolean;
  reason?: string;
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1/storefront${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    cache: 'no-store',
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    const errMsg = json?.error?.message || `Request failed (${res.status})`;
    const err: any = new Error(errMsg);
    err.code = json?.error?.code || 'API_ERROR';
    err.status = res.status;
    throw err;
  }
  return json.data as T;
}

export const checkoutApi = {
  getSession(token: string) {
    return apiFetch<CheckoutSessionData>(`/checkout-sessions/${token}`);
  },
  updateCustomer(token: string, payload: { name: string; email: string; phone?: string }) {
    return apiFetch<CheckoutSessionData>(`/checkout-sessions/${token}/customer`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  updateAddress(
    token: string,
    payload: {
      shipping_address: CheckoutAddressPayload;
      billing_same_as_shipping: boolean;
      billing_address?: CheckoutAddressPayload;
    },
  ) {
    return apiFetch<CheckoutSessionData>(`/checkout-sessions/${token}/address`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  selectShipping(token: string, shipping_method_id: string) {
    return apiFetch<CheckoutSessionData>(`/checkout-sessions/${token}/shipping`, {
      method: 'POST',
      body: JSON.stringify({ shipping_method_id }),
    });
  },
  applyCoupon(token: string, coupon_code: string) {
    return apiFetch<CheckoutSessionData>(`/checkout-sessions/${token}/coupons`, {
      method: 'POST',
      body: JSON.stringify({ coupon_code }),
    });
  },
  removeCoupon(token: string, code: string) {
    return apiFetch<CheckoutSessionData>(
      `/checkout-sessions/${token}/coupons/${encodeURIComponent(code)}`,
      { method: 'DELETE' },
    );
  },
  getPaymentMethods(token: string) {
    return apiFetch<{
      currency: string;
      amount: number;
      methods: PaymentMethodOption[];
    }>(`/checkout-sessions/${token}/payment-methods`);
  },
  createPaymentAttempt(
    token: string,
    payload: { payment_method: string; idempotency_key: string },
  ) {
    return apiFetch<{
      payment_attempt_id: string;
      status: string;
      gateway: string;
      payment_method: string;
      order_number?: string | null;
      payment_details: Record<string, any>;
    }>(`/checkout-sessions/${token}/payment-attempts`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  verifyPaymentAttempt(
    token: string,
    attemptId: string,
    payload: {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      stripe_payment_intent_id?: string;
      simulated_success?: boolean;
    },
  ) {
    return apiFetch<{ status: string; order_number: string; order_id: string }>(
      `/checkout-sessions/${token}/payment-attempts/${attemptId}/verify`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },
  cancelSession(token: string) {
    return apiFetch<{ status: string }>(`/checkout-sessions/${token}/cancel`, {
      method: 'POST',
    });
  },
  getOrder(orderNumber: string, storeId?: string) {
    return apiFetch<any>(`/orders/${encodeURIComponent(orderNumber)}`, {
      headers: storeId ? { 'x-store-id': storeId } : undefined,
    });
  },
};

export function formatMoney(amount: number, currency: string = 'INR'): string {
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  } catch {
    return `${currency} ${(amount || 0).toFixed(2)}`;
  }
}
