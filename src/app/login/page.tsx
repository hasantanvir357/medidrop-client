import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Sign In — MediDrop',
  description: 'Sign in to your MediDrop account.',
};

export default function LoginPage() {
  return (
    <ComingSoon
      title="Sign In"
      description="Account authentication with JWT is not wired up yet. The full sign-in flow will live on this page."
    />
  );
}
