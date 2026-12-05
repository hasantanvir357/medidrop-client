import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Consultants — MediDrop',
  description: 'Find and book medical consultants near you.',
};

export default function ConsultantsPage() {
  return (
    <ComingSoon
      title="Consultants"
      description="Profiles, availability and appointment booking for medical consultants are being prepared. Reach out to us if you would like early access."
    />
  );
}
