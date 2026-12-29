import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { formatDate, STATUS_LABELS } from '@/components/order/OrderDetails';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { formatPrice } from '@/lib/money';
import { logout } from '../konto-actions';

export const metadata: Metadata = {
  title: 'Mina sidor',
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <div className="container-page py-10">
      <Suspense
        fallback={
          <>
            <h1 className="mb-10 text-4xl">Mina sidor</h1>
            <div className="skeleton h-96 w-full" role="status" aria-busy="true" aria-label="Laddar ordrarna" />
          </>
        }
      >
        <AccountContent />
      </Suspense>
    </div>
  );
}

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect('/logga-in?till=/mina-sidor');

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { items: { select: { quantity: true } } },
  });

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Hej {user.name.split(' ')[0]}!</h1>
          <p className="mt-2 text-muted">Inloggad som {user.email}</p>
        </div>
        <form action={logout}>
          <button type="submit" className="btn-ghost">
            Logga ut
          </button>
        </form>
      </div>

      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="mb-4 text-2xl">
          Mina ordrar
        </h2>
        {orders.length === 0 ? (
          <div>
            <p className="text-muted">Du har inga ordrar än.</p>
            <Link href="/produkter" className="btn-primary mt-5">
              Till produkterna
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto border-y border-line">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Dina ordrar, senaste först</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="py-3 pr-5 font-medium">Order</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Datum</th>
                  <th scope="col" className="py-3 pr-5 font-medium max-sm:hidden">Varor</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Status</th>
                  <th scope="col" className="py-3 pl-2 text-right font-medium">Summa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <th scope="row" className="py-4 pr-5 font-semibold">
                      <Link href={`/order/${o.publicToken}`} className="underline-offset-4 hover:underline">
                        #{o.number}
                      </Link>
                    </th>
                    <td className="py-4 pr-5">{formatDate(o.createdAt)}</td>
                    <td className="py-4 pr-5 max-sm:hidden">{o.items.reduce((s, i) => s + i.quantity, 0)} st</td>
                    <td className="py-4 pr-5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-4 pl-2 text-right font-medium">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function StatusBadge({ status }: { status: keyof typeof STATUS_LABELS }) {
  const colors = { PAID: 'bg-mist text-ink', SHIPPED: 'bg-leaf-tint text-leaf', CANCELLED: 'bg-alert-tint text-alert' };
  return <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${colors[status]}`}>{STATUS_LABELS[status]}</span>;
}
