import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SignupForm } from '@/components/account/AuthForms';
import { AuthFormSkeleton, AuthLayout } from '@/components/account/AuthLayout';
import { safeRedirect } from '@/lib/account';
import { getCurrentUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Skapa konto',
  robots: { index: false },
};

export default function SignupPage({ searchParams }: PageProps<'/skapa-konto'>) {
  return (
    <AuthLayout title="Skapa konto" intro="Med ett konto sparas dina ordrar och dina uppgifter fylls i automatiskt i kassan.">
      <Suspense fallback={<AuthFormSkeleton />}>
        {searchParams.then(async (sp) => {
          const next = typeof sp.till === 'string' ? safeRedirect(sp.till) : undefined;
          if (await getCurrentUser()) redirect(next ?? '/mina-sidor');
          return <SignupForm next={next} />;
        })}
      </Suspense>
    </AuthLayout>
  );
}
