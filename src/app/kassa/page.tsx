import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CheckoutForm, CheckoutSkeleton } from '@/components/checkout/CheckoutForm';
import { getCurrentUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Kassa',
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-semibold">Kassa</h1>
        <Link href="/varukorg" className="text-sm font-medium text-accent hover:underline">
          ← Tillbaka till varukorgen
        </Link>
      </div>
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutWithUser />
      </Suspense>
    </div>
  );
}

/** Inloggade kunder får namn och e-post ifyllda. */
async function CheckoutWithUser() {
  const user = await getCurrentUser();
  return (
    <>
      {!user && (
        <p className="mb-8 rounded-[2px] bg-sand px-5 py-4 text-sm">
          Har du ett konto?{' '}
          <Link href="/logga-in?till=/kassa" className="font-semibold underline">
            Logga in
          </Link>{' '}
          så sparas ordern på Mina sidor. Du kan också handla som gäst.
        </p>
      )}
      <CheckoutForm defaults={{ email: user?.email, name: user?.name }} />
    </>
  );
}
