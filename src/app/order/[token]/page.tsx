import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { OrderPlaced } from '@/components/cart/OrderPlaced';
import { formatDate, OrderDetails, STATUS_LABELS } from '@/components/order/OrderDetails';
import { prisma } from '@/lib/db';

export const metadata: Metadata = {
  title: 'Orderbekräftelse',
  robots: { index: false },
};

export default function OrderPage({ params, searchParams }: PageProps<'/order/[token]'>) {
  return (
    <div className="container-page py-10">
      <Suspense fallback={<div className="skeleton h-96 w-full" role="status" aria-busy="true" aria-label="Laddar ordern" />}>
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
      {isNew && <OrderPlaced />}
      <div className="mb-10">
        <h1 className="text-4xl sm:text-5xl">{isNew ? 'Tack för din beställning!' : `Order #${order.number}`}</h1>
        <p className="mt-4 max-w-xl text-muted">
          {isNew
            ? `Order #${order.number}. Spara länken till den här sidan om du vill se ordern igen.`
            : `Lagd ${formatDate(order.createdAt)}. Status: ${STATUS_LABELS[order.status].toLowerCase()}.`}{' '}
          Det här är en demobutik, så ingen betalning har gjorts och inget skickas.
        </p>
      </div>

      <OrderDetails order={order} />

      <div className="mt-10">
        <Link href="/produkter" className="btn-primary">
          Fortsätt handla
        </Link>
      </div>
    </>
  );
}
