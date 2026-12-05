import type { LucideIcon } from 'lucide-react';
import {
  Clock,
  CreditCard,
  Globe,
  Headphones,
  ListChecks,
  Mail,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  Pill,
  Siren,
  Thermometer,
  Timer,
  Users,
  Zap,
} from 'lucide-react';

/**
 * All landing page copy lives here so the section components stay small and
 * easy to read. Editing a headline? It lives in this file.
 */

export type Item = {
  title: string;
  description: string;
  icon: LucideIcon;
};

/* 1. Hero ---------------------------------------------------------------- */

export const HERO = {
  badge: 'Medical Parcel & Courier Specialist',
  title: 'Fast, safe delivery for medicines & medical parcels',
  subtitle:
    'MediDrop moves prescriptions, pharmacy orders and temperature-sensitive medical parcels across the city — with live tracking, verified riders and support that actually answers.',
  primaryCta: { label: 'Order Medicines', href: '/medicines' },
  secondaryCta: { label: 'Explore Consultants', href: '/consultants' },
  highlights: [
    { icon: Clock, text: '24/7 dispatch & support' },
    { icon: Thermometer, text: 'Temperature-safe handling' },
    { icon: Navigation, text: 'Live order tracking' },
  ],
};

/* 2. Trusted by ---------------------------------------------------------- */

export const PARTNERS: string[] = [
  'CityCare Hospitals',
  'MedPoint Pharmacy',
  'HealthLine Diagnostics',
  'SwiftLog Couriers',
  'Wellness Clinics',
  'CarePlus Labs',
];

/* 3. Why choose us ------------------------------------------------------- */

export const FEATURES: Item[] = [
  {
    title: 'Experienced Riders',
    description:
      'Trained medical courier riders who know the city routes and handle every parcel with care.',
    icon: Users,
  },
  {
    title: 'Fast Delivery',
    description:
      'From dispatch to doorstep in record time, with priority handling for urgent orders.',
    icon: Zap,
  },
  {
    title: 'Easy Order Flow',
    description:
      'Pick your medicines, pay the way you like and track the order — three simple steps.',
    icon: ListChecks,
  },
  {
    title: 'Reliable Support',
    description:
      'Real humans on chat and phone for order updates, refunds and delivery questions.',
    icon: Headphones,
  },
];

/* 4. Services ------------------------------------------------------------ */

export const SERVICES: Item[] = [
  {
    title: 'Urgent / STAT Delivery',
    description: 'Critical medicines dispatched first with a dedicated express rider.',
    icon: Siren,
  },
  {
    title: 'Temperature-Sensitive Care',
    description: 'Insulated packaging keeps insulin, vaccines and syrups within safe limits.',
    icon: Thermometer,
  },
  {
    title: 'Timely Dispatch',
    description: 'Orders are picked, packed and handed to a rider within minutes of confirmation.',
    icon: Timer,
  },
  {
    title: 'Wide Coverage',
    description: 'City-wide delivery network covering pharmacies, clinics and homes.',
    icon: Globe,
  },
];

/* 5. How to order -------------------------------------------------------- */

export type Step = { step: string; title: string; description: string; icon: LucideIcon };

export const STEPS: Step[] = [
  {
    step: '01',
    title: 'Select Medicines',
    description: 'Search the catalogue and add the medicines you need to your cart.',
    icon: Pill,
  },
  {
    step: '02',
    title: 'Pay Your Way',
    description: 'Pay with Stripe, Cash on Delivery or the demo virtual card.',
    icon: CreditCard,
  },
  {
    step: '03',
    title: 'Track The Order',
    description: 'Follow your order live from packing to rider pickup.',
    icon: Navigation,
  },
  {
    step: '04',
    title: 'Doorstep Delivery',
    description: 'Receive your medical parcel safely at your door.',
    icon: PackageCheck,
  },
];

/* 6. Stats --------------------------------------------------------------- */

export type Stat = { value: string; label: string };

export const STATS: Stat[] = [
  { value: '12k+', label: 'Medicines delivered' },
  { value: '98%', label: 'On-time delivery rate' },
  { value: '350+', label: 'Verified partner riders' },
  { value: '4.9/5', label: 'Average patient rating' },
];

/* 7. Testimonials -------------------------------------------------------- */

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  rating: number;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Ordered my father’s blood pressure medicine late at night and it arrived in under an hour. The tracking update was spot on.',
    name: 'Nusrat Jahan',
    role: 'Patient, Dhanmondi',
    rating: 5,
  },
  {
    quote:
      'We use MediDrop for urgent prescription runs from our clinic. Riders are polite, careful and always on time.',
    name: 'Dr. Arif Mahmud',
    role: 'Consultant Physician',
    rating: 5,
  },
  {
    quote:
      'Cash on delivery made it easy for my mother to order without a card. Support answered every question on chat.',
    name: 'Shakib Rahman',
    role: 'Regular Customer',
    rating: 4,
  },
];

/* 8. FAQ ----------------------------------------------------------------- */

export type Faq = { question: string; answer: string };

export const FAQS: Faq[] = [
  {
    question: 'How do I order medicines?',
    answer:
      'Open the Medicines page, search for the medicine you need, add it to your cart and continue to checkout. You will receive a confirmation with your tracking link right away.',
  },
  {
    question: 'How fast is delivery?',
    answer:
      'Standard orders arrive the same day, usually within 2–4 hours. Urgent / STAT orders are dispatched first and typically arrive within 60 minutes.',
  },
  {
    question: 'Which payment methods do you accept?',
    answer:
      'You can pay with Stripe (card), Cash on Delivery, or the demo virtual card provided for testing the checkout flow.',
  },
  {
    question: 'Can I track my order?',
    answer:
      'Yes. Every order gets a live tracking view showing packing, rider pickup and doorstep delivery stages.',
  },
  {
    question: 'Can I cancel my order?',
    answer:
      'Orders can be cancelled free of charge before the rider is dispatched. After dispatch, a small handling fee may apply and medicines that have left the pharmacy cannot be returned for safety reasons.',
  },
  {
    question: 'Do you deliver temperature-sensitive medicines?',
    answer:
      'Yes. Insulated medical packaging is used for insulin, vaccines and other cold-chain items so they stay within a safe temperature range during transit.',
  },
];

/* 9. Contact ------------------------------------------------------------- */

export type ContactDetail = { label: string; value: string; icon: LucideIcon };

export const CONTACT_DETAILS: ContactDetail[] = [
  { label: 'Phone', value: '+880 1700 000 000', icon: Phone },
  { label: 'Email', value: 'support@medidrop.com', icon: Mail },
  { label: 'Office', value: 'Road 12, Dhanmondi, Dhaka 1209', icon: MapPin },
  { label: 'Support hours', value: 'Sat – Thu, 8:00 AM – 11:00 PM', icon: Clock },
];
