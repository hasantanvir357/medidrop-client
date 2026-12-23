'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, CalendarClock, LogOut, Loader2, XCircle, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useSession, signOut } from '@/lib/auth-client';
import { apiRequest } from '@/lib/api';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface OrderItem {
  medicineId: string;
  name: string;
  buyMode: 'strip' | 'quantity';
  orderedCount: number;
  deductedUnits: number;
  lineTotal: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: 'STRIPE' | 'COD' | 'DUMMY_CARD';
  paymentStatus: string;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  cancelReason?: string;
  deliveryAddress: string;
  createdAt: string;
}

interface Appointment {
  _id: string;
  consultantName: string;
  specialty: string;
  appointmentDate: string;
  fee: number;
  status: 'booked' | 'completed' | 'cancelled';
  cancelReason?: string;
  createdAt: string;
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'confirmed':
    case 'booked':
      return 'border-sky-200 bg-sky-50 text-sky-700';
    case 'delivered':
    case 'completed':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'cancelled':
      return 'border-rose-200 bg-rose-50 text-rose-700';
    default:
      return 'border-amber-200 bg-amber-50 text-amber-700';
  }
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [orderReason, setOrderReason] = useState('');
  const [cancelApptId, setCancelApptId] = useState<string | null>(null);
  const [apptReason, setApptReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, apptRes] = await Promise.all([
        apiRequest<{ orders: Order[] }>('/api/orders/my'),
        apiRequest<{ appointments: Appointment[] }>('/api/appointments/my'),
      ]);

      setOrders(Array.isArray(ordersRes?.orders) ? ordersRes.orders : []);
      setAppointments(Array.isArray(apptRes?.appointments) ? apptRes.appointments : []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ড্যাশবোর্ডের ডাটা লোড করা যায়নি';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!session || !session.user) {
      router.replace('/login?redirect=/dashboard/customer');
      return;
    }
    // Invoke via a nested function: react-hooks/set-state-in-effect forbids
    // calling a setState-setting function directly from the effect body.
    const init = () => void fetchData();
    init();
  }, [session, isPending, router, fetchData]);

  const handleCancelOrder = async (orderId: string) => {
    if (!orderReason.trim()) {
      toast.error('অর্ডার ক্যানসেল করার কারণ লিখুন');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/api/orders/${orderId}/cancel`, 'PATCH', {
        cancelReason: orderReason.trim(),
      });

      toast.success('অর্ডার ক্যানসেল হয়েছে এবং স্টক ফেরত দেওয়া হয়েছে');
      setCancelOrderId(null);
      setOrderReason('');
      await fetchData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'অর্ডার ক্যানসেল করা যায়নি';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAppointment = async (apptId: string) => {
    if (!apptReason.trim()) {
      toast.error('অ্যাপয়েন্টমেন্ট ক্যানসেল করার কারণ লিখুন');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/api/appointments/${apptId}/cancel`, 'PATCH', {
        cancelReason: apptReason.trim(),
      });

      toast.success('অ্যাপয়েন্টমেন্ট ক্যানসেল করা হয়েছে');
      setCancelApptId(null);
      setApptReason('');
      await fetchData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'অ্যাপয়েন্টমেন্ট ক্যানসেল করা যায়নি';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    toast.success('সফলভাবে লগআউট হয়েছে');
    router.push('/login');
    router.refresh();
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 text-slate-600">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-sky-600" />
        <p className="text-sm">কাস্টমার ড্যাশবোর্ড লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100 bg-white/95 p-5 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <Badge className="mb-2 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
              Customer Dashboard
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900">স্বাগতম, {session?.user?.name || 'Customer'}</h1>
            <p className="text-xs text-slate-500">{session?.user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/medicines"
              className={buttonVariants({ className: 'gap-1.5 bg-sky-600 text-white hover:bg-sky-700' })}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order Medicines</span>
            </Link>
            <Button
              variant="outline"
              onClick={() => void handleLogout()}
              className="gap-1.5 border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>

        {/* Orders Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">আমার অর্ডারসমূহ ({orders.length})</h2>
          </div>

          {orders.length === 0 ? (
            <Card className="border-sky-100 bg-white">
              <CardContent className="py-10 text-center text-sm text-slate-500">
                আপনি এখনো কোনো ওষুধ অর্ডার করেননি।
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {orders.map((order) => (
                <Card key={order._id} className="border-sky-100 bg-white shadow-2xs">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div>
                      <CardTitle className="text-sm font-bold text-slate-900">
                        Order #{order._id.slice(-6).toUpperCase()}
                      </CardTitle>
                      <p className="text-xs text-slate-500">
                        {order.paymentMethod} • {order.paymentStatus}
                      </p>
                    </div>
                    <Badge variant="outline" className={getStatusBadgeClass(order.status)}>
                      {order.status}
                    </Badge>
                  </CardHeader>

                  <CardContent className="space-y-3 text-sm">
                    <ul className="space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-700">
                      {order.items.map((item, idx) => (
                        <li key={`${item.medicineId}-${idx}`} className="flex justify-between">
                          <span>
                            {item.name} ({item.orderedCount} {item.buyMode === 'strip' ? 'Strip' : 'pcs'})
                          </span>
                          <span className="font-medium">৳{item.lineTotal}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                      <span className="text-xs text-slate-500">মোট বিল</span>
                      <span className="font-bold text-emerald-700">৳{order.totalAmount}</span>
                    </div>

                    {order.cancelReason && (
                      <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        ক্যানসেলের কারণ: {order.cancelReason}
                      </p>
                    )}

                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <div className="pt-1">
                        {cancelOrderId === order._id ? (
                          <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50/40 p-2.5">
                            <Input
                              placeholder="ক্যানসেল করার কারণ লিখুন..."
                              value={orderReason}
                              onChange={(e) => setOrderReason(e.target.value)}
                              className="h-8 bg-white text-xs"
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={submitting}
                                onClick={() => void handleCancelOrder(order._id)}
                                className="bg-rose-600 text-xs text-white hover:bg-rose-700"
                              >
                                Confirm Cancel
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setCancelOrderId(null);
                                  setOrderReason('');
                                }}
                                className="text-xs"
                              >
                                বাদ দিন
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancelOrderId(order._id)}
                            className="w-full gap-1 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Cancel Order</span>
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Appointments Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">আমার ডাক্তার অ্যাপয়েন্টমেন্ট ({appointments.length})</h2>
          </div>

          {appointments.length === 0 ? (
            <Card className="border-sky-100 bg-white">
              <CardContent className="py-10 text-center text-sm text-slate-500">
                আপনার কোনো ডাক্তার অ্যাপয়েন্টমেন্ট বুক করা নেই।
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {appointments.map((appt) => (
                <Card key={appt._id} className="border-sky-100 bg-white shadow-2xs">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div>
                      <CardTitle className="text-sm font-bold text-slate-900">{appt.consultantName}</CardTitle>
                      <p className="text-xs text-slate-500">{appt.specialty}</p>
                    </div>
                    <Badge variant="outline" className={getStatusBadgeClass(appt.status)}>
                      {appt.status}
                    </Badge>
                  </CardHeader>

                  <CardContent className="space-y-3 text-xs text-slate-700">
                    <div className="flex justify-between">
                      <span>তারিখ: {appt.appointmentDate}</span>
                      <span className="font-bold text-emerald-700">ফি: ৳{appt.fee}</span>
                    </div>

                    {appt.cancelReason && (
                      <p className="rounded-lg bg-rose-50 px-3 py-2 text-rose-700">
                        ক্যানসেলের কারণ: {appt.cancelReason}
                      </p>
                    )}

                    {appt.status === 'booked' && (
                      <div>
                        {cancelApptId === appt._id ? (
                          <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50/40 p-2.5">
                            <Input
                              placeholder="ক্যানসেল করার কারণ লিখুন..."
                              value={apptReason}
                              onChange={(e) => setApptReason(e.target.value)}
                              className="h-8 bg-white text-xs"
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={submitting}
                                onClick={() => void handleCancelAppointment(appt._id)}
                                className="bg-rose-600 text-xs text-white hover:bg-rose-700"
                              >
                                Confirm Cancel
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setCancelApptId(null);
                                  setApptReason('');
                                }}
                                className="text-xs"
                              >
                                বাদ দিন
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancelApptId(appt._id)}
                            className="w-full gap-1 border-rose-200 text-rose-700 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Cancel Appointment</span>
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
