const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Reads the response body safely.
 * APIs sometimes answer with HTML or an empty body on errors, and calling
 * `res.json()` on those would throw a confusing JSON parse error.
 */
async function readBody(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    return null;
  }

  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Sends a JSON request to the MediDrop API and returns the parsed data.
 * Uses cookie-based auth (`credentials: 'include'`), matching the rest of the app.
 *
 * @example
 * const medicines = await apiRequest<Medicine[]>('/api/medicines');
 */
export async function apiRequest<T = unknown>(
  endpoint: string,
  method: string = 'GET',
  body?: unknown,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });

  const data = await readBody(res);

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
        ? data.message
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export interface CheckoutItemPayload {
  medicineId: string;
  buyMode: 'strip' | 'quantity';
  quantity: number;
}

export async function createStripePaymentIntent(items: CheckoutItemPayload[]) {
  const res = await fetch(`${API_BASE}/api/orders/create-stripe-intent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ items }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Stripe PaymentIntent তৈরি করা যায়নি');
  }

  return data as {
    success: boolean;
    amount: number;
    clientSecret: string;
    paymentIntentId: string;
  };
}

export async function confirmStripeOrder(payload: {
  items: CheckoutItemPayload[];
  deliveryAddress: string;
  paymentIntentId: string;
}) {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      ...payload,
      paymentMethod: 'STRIPE',
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Stripe অর্ডার কনফার্ম করা যায়নি');
  }

  return data;
}
