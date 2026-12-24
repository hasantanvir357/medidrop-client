const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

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
