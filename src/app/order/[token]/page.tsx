import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ClearCart } from '@/components/cart/ClearCart';
import { formatDate, OrderDetails, STATUS_LABELS } from '@/components/order/OrderDetails';
import { prisma } from '@/lib/db';

export const metadata: Metadata = {
  title: 'Orderbekräftelse',
  robots: { index: false },
};

export default function OrderPage({ params, searchParams }: PageProps<'/order/[token]'>) {
  return (
    <div className="container-page py-10">
      <Suspense fallback={<div className="skeleton h-96 w-full" aria-busy="true" aria-label="Laddar ordern" />}>
        {Promise.all([params, searchParams]).then(([{ token }, sp]) => (
          <OrderContent token={token} isNew={sp.ny === '1'} />
        ))}
      </Suspense>
    </div>
  );
}

async function OrderContent({ token, isNew }: { token: string; isNew: boolean }) {
  // Ordern nås via en lång slumpad länk, så gästkunder kan se sin order utan konto.
  const order = await prisma.order.findUnique({ where: { publicToken: token }, include: { items: true } });
  if (!order) notFound();

  return (
    <>
      {isNew && <ClearCart />}
      <div className="mb-10 text-center">
        {isNew && (
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-leaf text-2xl text-cream" aria-hidden>
            ✓
          </div>
        )}
        <p className="eyebrow">Order #{order.number}</p>
        <h1 className="mt-2 text-4xl font-semibold">{isNew ? 'Tack för din beställning!' : 'Din order'}</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          {isNew ? (
            <>
              En bekräftelse har skickats till <strong className="text-espresso">{order.email}</strong>. Vi rostar och packar
              inom 1–2 vardagar.
            </>
          ) : (
            <>
              Lagd {formatDate(order.createdAt)} · Status: {STATUS_LABELS[order.status]}
            </>
          )}
        </p>
        <p className="mt-2 text-xs text-muted">(Demobutik: inget mejl skickas och ingen betalning har gjorts.)</p>
      </div>

      <OrderDetails order={order} />

      <div className="mt-10 text-center">
        <Link href="/produkter" className="btn-primary">
          Fortsätt handla
        </Link>
      </div>
    </>
  );
}
