import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Dashboard — MediDrop',
  description: 'Manage your MediDrop orders and profile.',
};

export default function DashboardPage() {
  return (
    <ComingSoon
      title="Dashboard"
      description="Order history, live tracking and account settings will appear here after sign-in."
    />
  );
}
