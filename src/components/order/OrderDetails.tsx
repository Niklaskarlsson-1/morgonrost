import type { Order, OrderItem } from '@prisma/client';
import Link from 'next/link';
import { getProduct } from '@/lib/catalog';
import { formatPrice } from '@/lib/money';
import { ProductImage } from '../ProductImage';

export const STATUS_LABELS: Record<Order['status'], string> = {
  PAID: 'Betald',
  SHIPPED: 'Skickad',
  CANCELLED: 'Avbruten',
};

export function formatDate(d: Date) {
  return new Intl.DateTimeFormat('sv-SE', { dateStyle: 'long', timeZone: 'Europe/Stockholm' }).format(d);
}

/** Visar en sparad order. Används av både orderbekräftelsen och Mina sidor. */
export function OrderDetails({ order }: { order: Order & { items: OrderItem[] } }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
      <section aria-labelledby="items-title">
        <h2 id="items-title" className="mb-4 text-xl">
          Varor
        </h2>
        <ul className="divide-y divide-line border-y border-line">
          {order.items.map((item) => {
            const product = getProduct(item.slug);
            return (
              <li key={item.id} className="flex items-center gap-4 py-4">
                {product && <ProductImage product={product} decorative className="size-16 shrink-0 rounded-md" />}
                <div className="min-w-0 flex-1">
                  {product ? (
                    <Link href={`/produkt/${item.slug}`} className="font-medium hover:underline">
                      {item.name}
                    </Link>
                  ) : (
                    <span className="font-medium">{item.name}</span>
                  )}
                  {item.variant && <p className="text-sm text-muted">{item.variant}</p>}
                  <p className="text-sm text-muted">
                    {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <p className="font-medium">{formatPrice(item.unitPrice * item.quantity)}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="space-y-10">
        <section aria-labelledby="sum-title">
          <h2 id="sum-title" className="mb-4 text-xl">
            Summa
          </h2>
          <dl className="space-y-2 text-sm">
            <Row label="Varor" value={formatPrice(order.subtotal)} />
            {order.discount > 0 && <Row label={`Rabatt (${order.discountCode})`} value={`−${formatPrice(order.discount)}`} />}
            <Row label="Frakt" value={order.shipping === 0 ? 'Gratis' : formatPrice(order.shipping)} />
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Totalt</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
            <Row label="Varav moms" value={formatPrice(order.vat)} small />
          </dl>
        </section>

        <section aria-labelledby="delivery-title" className="space-y-4 text-sm">
          <h2 id="delivery-title" className="text-xl">
            Leverans och betalning
          </h2>
          <div>
            <h3 className="">Levereras till</h3>
            <address className="text-muted not-italic">
              {order.name}
              <br />
              {order.street}
              <br />
              {order.postalCode} {order.city}
            </address>
          </div>
          <div>
            <h3 className="">Leveranssätt</h3>
            <p className="text-muted">{order.shippingMethod}</p>
          </div>
          <div>
            <h3 className="">Betalsätt</h3>
            <p className="text-muted">{order.paymentMethod} (demo)</p>
          </div>
        </section>
      </div>
    </div>
  );
}

function Row({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className={`flex justify-between ${small ? 'text-xs text-muted' : ''}`}>
      <dt className={small ? '' : 'text-muted'}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
