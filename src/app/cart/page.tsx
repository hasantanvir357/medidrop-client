'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, ShoppingBag, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCart, type CartItem } from '@/components/CartContext';
import { apiRequest } from '@/lib/api';
import StripeCheckoutBox from '@/components/StripeCheckoutBox';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/** Highest quantity the line's purchase mode allows given available stock. */
function maxQuantity(item: CartItem): number {
  const stock = Math.max(0, Math.floor(item.stock));
  if (item.buyMode === 'strip') {
    const perStrip = Math.max(1, Math.floor(item.unitsPerStrip));
    return Math.floor(stock / perStrip);
  }
  return stock;
}

export default function CartPage() {
  const router = useRouter();
  const { items, subtotal, hydrated, updateQuantity, removeItem, clearCart, toCheckoutPayload } = useCart();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'STRIPE'>('COD');
  const [placingCod, setPlacingCod] = useState(false);

  const handleCodOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      toast.error('ডেলিভারি ঠিকানা দিন');
      return;
    }
    if (items.length === 0) {
      toast.error('কার্ট খালি');
      return;
    }

    setPlacingCod(true);
    try {
      // apiRequest(endpoint, method, body) — the body is the third argument.
      await apiRequest('/api/orders', 'POST', {
        items: toCheckoutPayload(),
        deliveryAddress: deliveryAddress.trim(),
        paymentMethod: 'COD',
      });
      clearCart();
      toast.success('Cash on Delivery অর্ডার সম্পন্ন হয়েছে');
      router.push('/dashboard/user');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'অর্ডার প্লেস করা যায়নি');
    } finally {
      setPlacingCod(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Your Cart</h1>
          <Link href="/medicines" className="inline-flex items-center gap-1.5 text-sm text-sky-700 hover:underline">
            <ArrowLeft className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {!hydrated ? (
          <Card className="border-sky-100 bg-white">
            <CardContent className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
              <span>Loading cart...</span>
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card className="border-sky-100 bg-white">
            <CardContent className="space-y-4 py-12 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
              <p className="text-sm text-slate-600">আপনার কার্টে কোনো ওষুধ নেই।</p>
              <Link
                href="/medicines"
                className={buttonVariants({ className: 'bg-sky-600 text-white hover:bg-sky-700' })}
              >
                Browse Medicines
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              {items.map((item) => (
                <Card key={`${item.medicineId}-${item.buyMode}`} className="border-sky-100 bg-white">
                  <CardContent className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.buyMode === 'strip' ? `Strip (${item.unitsPerStrip} pcs)` : 'Single Unit'} • ৳
                        {item.unitPrice}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item.medicineId, item.buyMode, item.quantity - 1)}
                      >
                        -
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={item.quantity >= maxQuantity(item)}
                        onClick={() => updateQuantity(item.medicineId, item.buyMode, item.quantity + 1)}
                      >
                        +
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => removeItem(item.medicineId, item.buyMode)}
                        className="text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="h-fit border-sky-100 bg-white">
              <CardHeader>
                <CardTitle className="text-base">Checkout</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-bold text-emerald-700">৳{subtotal.toFixed(2)}</span>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Delivery Address</label>
                  <Input
                    required
                    placeholder="বাড়ি/রোড, এলাকা, শহর"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={paymentMethod === 'COD' ? 'default' : 'outline'}
                    onClick={() => setPaymentMethod('COD')}
                    className={paymentMethod === 'COD' ? 'bg-sky-600 text-white' : ''}
                  >
                    COD
                  </Button>
                  <Button
                    type="button"
                    variant={paymentMethod === 'STRIPE' ? 'default' : 'outline'}
                    onClick={() => setPaymentMethod('STRIPE')}
                    className={paymentMethod === 'STRIPE' ? 'bg-emerald-600 text-white' : ''}
                  >
                    Stripe
                  </Button>
                </div>

                {paymentMethod === 'COD' ? (
                  <form onSubmit={handleCodOrder}>
                    <Button
                      type="submit"
                      disabled={placingCod}
                      className="w-full bg-sky-600 text-white hover:bg-sky-700"
                    >
                      {placingCod ? 'Placing Order...' : 'Confirm COD Order'}
                    </Button>
                  </form>
                ) : (
                  <StripeCheckoutBox
                    items={toCheckoutPayload()}
                    deliveryAddress={deliveryAddress}
                    onSuccess={() => {
                      clearCart();
                      router.push('/dashboard/user');
                      router.refresh();
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
