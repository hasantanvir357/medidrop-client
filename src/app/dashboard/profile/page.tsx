import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Profile — MediDrop',
  description: 'Manage your MediDrop profile.',
};

export default function ProfilePage() {
  return (
    <ComingSoon
      title="Profile"
      description="Personal details, saved addresses and delivery preferences will be editable on this page."
    />
  );
}
