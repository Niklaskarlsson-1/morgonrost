import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LoginForm } from '@/components/account/AuthForms';
import { AuthFormSkeleton, AuthLayout } from '@/components/account/AuthLayout';
import { safeRedirect } from '@/lib/account';
import { getCurrentUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Logga in',
  robots: { index: false },
};

export default function LoginPage({ searchParams }: PageProps<'/logga-in'>) {
  return (
    <AuthLayout title="Logga in" intro="Se dina ordrar och handla snabbare nästa gång.">
      <Suspense fallback={<AuthFormSkeleton />}>
        {searchParams.then(async (sp) => {
          const next = typeof sp.till === 'string' ? safeRedirect(sp.till) : undefined;
          if (await getCurrentUser()) redirect(next ?? '/mina-sidor');
          return (
            <>
              <p className="mb-6 rounded-[2px] bg-sand px-4 py-3 text-sm">
                Demokonto: <strong>demo@morgonrost.test</strong> / <strong>kaffe1234</strong>
              </p>
              <LoginForm next={next} />
            </>
          );
        })}
      </Suspense>
    </AuthLayout>
  );
}
