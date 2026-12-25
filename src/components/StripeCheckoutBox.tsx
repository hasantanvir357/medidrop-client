'use client';

import React, { useState } from 'react';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { toast } from 'sonner';
import { CheckoutItemPayload, confirmStripeOrder, createStripePaymentIntent } from '@/lib/api';
import { Button } from '@/components/ui/button';

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface CheckoutFormProps {
  items: CheckoutItemPayload[];
  deliveryAddress: string;
  onSuccess?: () => void;
}

function StripeCheckoutForm({ items, deliveryAddress, onSuccess }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);

  const handlePay = async () => {
    if (!deliveryAddress.trim()) {
      toast.error('ডেলিভারি ঠিকানা দিন');
      return;
    }
    if (!stripe || !elements) {
      toast.error('Stripe এখনো লোড হয়নি');
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      toast.error('কার্ড ইনপুট পাওয়া যায়নি');
      return;
    }

    setPaying(true);
    try {
      const intentRes = await createStripePaymentIntent(items);
      const result = await stripe.confirmCardPayment(intentRes.clientSecret, {
        payment_method: { card: cardElement },
      });

      if (result.error) {
        toast.error(result.error.message || 'কার্ড পেমেন্ট ব্যর্থ হয়েছে');
        return;
      }

      if (result.paymentIntent?.status === 'succeeded') {
        await confirmStripeOrder({
          items,
          deliveryAddress: deliveryAddress.trim(),
          paymentIntentId: result.paymentIntent.id,
        });
        toast.success('পেমেন্ট ও অর্ডার সফলভাবে সম্পন্ন হয়েছে');
        onSuccess?.();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Stripe চেকআউটে সমস্যা হয়েছে');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-sky-100 bg-white p-4">
      <div className="rounded-lg border border-slate-200 p-3">
        <CardElement options={{ hidePostalCode: true }} />
      </div>
      <Button
        type="button"
        disabled={paying || !stripe}
        onClick={() => void handlePay()}
        className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
      >
        {paying ? 'Processing Payment...' : 'Pay with Stripe'}
      </Button>
    </div>
  );
}

export default function StripeCheckoutBox(props: CheckoutFormProps) {
  if (!stripePromise) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` সেট করা নেই।
      </p>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <StripeCheckoutForm {...props} />
    </Elements>
  );
}
