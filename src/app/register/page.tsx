import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Sign Up — MediDrop',
  description: 'Create a new MediDrop account.',
};

export default function RegisterPage() {
  return (
    <ComingSoon
      title="Sign Up"
      description="Registration with patient and delivery profiles is coming soon. Create your account here once it launches."
    />
  );
}
