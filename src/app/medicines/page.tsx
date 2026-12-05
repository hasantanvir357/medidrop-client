import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Medicines — MediDrop',
  description: 'Browse and order medicines for fast delivery.',
};

export default function MedicinesPage() {
  return (
    <ComingSoon
      title="Medicines"
      description="The medicine catalogue, search filters and cart are on the way. Until then you can explore our consultants or get in touch with the team."
    />
  );
}
