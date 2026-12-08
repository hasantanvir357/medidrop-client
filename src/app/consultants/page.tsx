'use client';

import React, { useMemo, useState } from 'react';
import { Stethoscope, Search, Clock, Award, CalendarCheck, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Consultant {
  id: string;
  name: string;
  qualifications: string;
  specialty: string;
  hospital: string;
  experienceYears: number;
  availability: string;
  fee: number;
  bio: string;
}

const SPECIALTIES = [
  'All',
  'Medicine & Fever',
  'Cardiology & BP',
  'Diabetes & Endocrine',
  'Gastroenterology & Liver',
] as const;

const CONSULTANTS: Consultant[] = [
  {
    id: 'doc-1',
    name: 'Dr. Farhana Rahman',
    qualifications: 'MBBS, FCPS (Medicine)',
    specialty: 'Medicine & Fever',
    hospital: 'Dhaka Medical & Care Clinic',
    experienceYears: 9,
    availability: 'Sun – Thu • 5:00 PM – 9:00 PM',
    fee: 600,
    bio: 'Experienced in acute fevers, seasonal infections, and general internal medicine guidance.',
  },
  {
    id: 'doc-2',
    name: 'Dr. Tariqul Islam',
    qualifications: 'MBBS, MD (Cardiology)',
    specialty: 'Cardiology & BP',
    hospital: 'National Heart & Wellness Center',
    experienceYears: 12,
    availability: 'Sat – Wed • 6:00 PM – 9:30 PM',
    fee: 800,
    bio: 'Focuses on hypertension control, preventive heart care, and long-term blood pressure monitoring.',
  },
  {
    id: 'doc-3',
    name: 'Dr. Nusrat Jahan',
    qualifications: 'MBBS, DEM (Endocrinology)',
    specialty: 'Diabetes & Endocrine',
    hospital: 'CarePlus Diabetes & Thyroid Hub',
    experienceYears: 8,
    availability: 'Sun, Tue, Thu • 4:00 PM – 8:00 PM',
    fee: 700,
    bio: 'Specializes in Type 2 diabetes care, insulin/oral therapy guidance, and metabolic health.',
  },
  {
    id: 'doc-4',
    name: 'Dr. Mahmudul Hasan',
    qualifications: 'MBBS, FCPS (Gastroenterology)',
    specialty: 'Gastroenterology & Liver',
    hospital: 'Medilife Liver & Digestive Care',
    experienceYears: 11,
    availability: 'Mon – Thu • 5:30 PM – 8:30 PM',
    fee: 750,
    bio: 'Provides consultation for jaundice recovery, liver care, acid reflux, and digestive wellness.',
  },
  {
    id: 'doc-5',
    name: 'Dr. Sabina Yasmin',
    qualifications: 'MBBS, BCS (Health), MPH',
    specialty: 'Medicine & Fever',
    hospital: 'City General Health Point',
    experienceYears: 7,
    availability: 'Sat – Thu • 10:00 AM – 2:00 PM',
    fee: 500,
    bio: 'Accessible primary care consultations for fever, allergy/cold symptoms, and safe medicine use.',
  },
  {
    id: 'doc-6',
    name: 'Dr. Rafiqul Alam',
    qualifications: 'MBBS, FCPS (Cardiology)',
    specialty: 'Cardiology & BP',
    hospital: 'Metro Cardiac & Diagnostic Center',
    experienceYears: 14,
    availability: 'Sun, Mon, Wed • 6:30 PM – 9:00 PM',
    fee: 900,
    bio: 'Senior cardiac specialist focusing on cholesterol management, blood pressure, and heart risk care.',
  },
];

export default function ConsultantsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All');

  const filteredConsultants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return CONSULTANTS.filter((doc) => {
      const matchesSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;

      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.qualifications.toLowerCase().includes(q) ||
        doc.hospital.toLowerCase().includes(q);

      return matchesSpecialty && matchesSearch;
    });
  }, [searchQuery, selectedSpecialty]);

  const handleBookConsultation = (doc: Consultant) => {
    toast.success(`Consultation request noted for ${doc.name}`, {
      description: `${doc.specialty} • Fee: ৳${doc.fee} (${doc.availability})`,
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
          <Stethoscope className="h-3.5 w-3.5 text-emerald-600" />
          <span>MediDrop Medical Consultants</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Connect With Verified Specialists</h1>
        <p className="text-sm text-slate-600">
          Browse doctors by specialty, check visiting hours, and request a consultation before ordering care medicines.
        </p>
      </div>

      {/* Filter & Search Box */}
      <div className="mb-8 space-y-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search doctor name, specialty, degree, or clinic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-sky-200 pl-9 focus-visible:ring-sky-500"
            />
          </div>
          {(searchQuery.trim() || selectedSpecialty !== 'All') && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setSelectedSpecialty('All');
              }}
            >
              Reset
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SPECIALTIES.map((specialty) => {
            const isActive = selectedSpecialty === specialty;
            return (
              <button
                key={specialty}
                type="button"
                onClick={() => setSelectedSpecialty(specialty)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {specialty}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-slate-500">
            Showing <strong className="text-slate-800">{filteredConsultants.length}</strong> consultants
          </span>
        </div>
      </div>

      {/* Consultants Grid */}
      {filteredConsultants.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-800">No matching consultants found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try another doctor name or switch back to &ldquo;All&rdquo; specialties.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredConsultants.map((doc) => (
            <Card
              key={doc.id}
              className="flex flex-col justify-between border-sky-100 bg-white shadow-2xs transition hover:border-sky-300 hover:shadow-md"
            >
              <CardHeader className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-50">
                    {doc.specialty}
                  </Badge>
                  <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 gap-1">
                    <Award className="h-3 w-3" />
                    <span>{doc.experienceYears}+ yrs</span>
                  </Badge>
                </div>

                <div>
                  <CardTitle className="text-lg font-bold text-slate-900">{doc.name}</CardTitle>
                  <p className="text-xs font-medium text-sky-700">{doc.qualifications}</p>
                </div>

                <div className="space-y-1 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{doc.hospital}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{doc.availability}</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-slate-600">{doc.bio}</p>
              </CardContent>

              <CardFooter className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <span className="block text-xs text-slate-500">Consultation Fee</span>
                  <span className="text-xl font-bold text-emerald-700">৳{doc.fee}</span>
                </div>
                <Button
                  onClick={() => handleBookConsultation(doc)}
                  className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                >
                  <CalendarCheck className="h-4 w-4" />
                  <span>Book Consultation</span>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
