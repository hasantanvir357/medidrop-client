'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, Stethoscope, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { apiRequest } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Consultant {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  fee: number;
  schedule: string;
}

const CONSULTANTS: Consultant[] = [
  {
    id: 'dr-rahman',
    name: 'Dr. Mahfuzur Rahman',
    specialty: 'General Medicine',
    experience: '10+ Years',
    fee: 500,
    schedule: 'Sat–Thu, 5:00 PM – 9:00 PM',
  },
  {
    id: 'dr-sultana',
    name: 'Dr. Farzana Sultana',
    specialty: 'Pediatrics',
    experience: '8+ Years',
    fee: 600,
    schedule: 'Sun–Thu, 4:00 PM – 8:00 PM',
  },
  {
    id: 'dr-islam',
    name: 'Dr. Tanvirul Islam',
    specialty: 'Cardiology',
    experience: '12+ Years',
    fee: 800,
    schedule: 'Mon–Fri, 6:00 PM – 9:30 PM',
  },
];

export default function ConsultantsPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleBook = async (consultant: Consultant) => {
    if (!session?.user) {
      toast.error('বুক করার আগে লগইন করুন');
      router.push('/login?redirect=/consultants');
      return;
    }

    if (!date) {
      toast.error('একটি তারিখ নির্বাচন করুন');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          consultantName: consultant.name,
          specialty: consultant.specialty,
          appointmentDate: date,
          fee: consultant.fee,
          notes: notes.trim(),
        }),
      });

      toast.success('অ্যাপয়েন্টমেন্ট সফলভাবে বুক হয়েছে');
      setSelectedId(null);
      setDate('');
      setNotes('');
      router.push('/dashboard/user');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'অ্যাপয়েন্টমেন্ট বুক করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 py-10">
      <main className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-sky-100 bg-white p-5">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Stethoscope className="h-6 w-6 text-sky-600" />
            <span>Doctor Consultations</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            আপনার পছন্দের ডাক্তার ও তারিখ বেছে সরাসরি অ্যাপয়েন্টমেন্ট বুক করুন।
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CONSULTANTS.map((doc) => {
            const isOpen = selectedId === doc.id;
            return (
              <Card key={doc.id} className="border-sky-100 bg-white">
                <CardHeader className="pb-2">
                  <Badge className="mb-1 w-fit bg-sky-50 text-sky-700 hover:bg-sky-50">{doc.specialty}</Badge>
                  <CardTitle className="text-base text-slate-900">{doc.name}</CardTitle>
                  <p className="text-xs text-slate-500">{doc.experience}</p>
                </CardHeader>

                <CardContent className="space-y-3 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{doc.schedule}</span>
                  </div>
                  <p className="text-sm font-bold text-emerald-700">ফি: ৳{doc.fee}</p>

                  {isOpen ? (
                    <div className="space-y-2 rounded-lg border border-sky-100 bg-sky-50/40 p-3">
                      <div>
                        <label className="mb-1 block font-medium text-slate-700">তারিখ</label>
                        <Input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="h-8 bg-white text-xs"
                        />
                      </div>
                      <Input
                        placeholder="সংক্ষিপ্ত সমস্যা (ঐচ্ছিক)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="h-8 bg-white text-xs"
                      />
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          disabled={submitting}
                          onClick={() => void handleBook(doc)}
                          className="flex-1 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                        >
                          {submitting ? 'Booking...' : 'Confirm'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedId(null);
                            setDate('');
                            setNotes('');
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
                      onClick={() => setSelectedId(doc.id)}
                      className="w-full gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                    >
                      <CalendarDays className="h-4 w-4" />
                      <span>Book Appointment</span>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
