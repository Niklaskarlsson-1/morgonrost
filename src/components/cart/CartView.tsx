'use client';

import Link from 'next/link';
import { priceCart } from '@/lib/cart';
import { formatPrice } from '@/lib/money';
import { Price } from '../product/Price';
import { ProductImage } from '../ProductImage';
import { cartActions, useCartItems, useCartReady } from './cart-store';
import { FreeShippingBar } from './FreeShippingBar';
import { QtyStepper } from './QtyStepper';

export function CartView() {
  const ready = useCartReady();
  const totals = priceCart(useCartItems());

  if (!ready) {
    return <div className="skeleton h-64 w-full" aria-busy="true" aria-label="Laddar varukorgen" />;
  }

  if (totals.lines.length === 0) {
    return (
      <div className="card px-6 py-16 text-center">
        <p className="font-display text-2xl font-semibold">Varukorgen är tom</p>
        <p className="mt-2 text-muted">Hitta något gott att lägga i den.</p>
        <Link href="/produkter" className="btn-primary mt-6">
          Börja handla
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-line border-y border-line" aria-label="Varor i varukorgen">
        {totals.lines.map((l) => (
          <li key={l.key} className="flex gap-4 py-5 sm:gap-6">
            <Link href={`/produkt/${l.product.slug}`} className="shrink-0" tabIndex={-1} aria-hidden>
              <ProductImage product={l.product} decorative className="size-24 rounded-[2px] sm:size-28" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <div className="min-w-0">
                  <Link href={`/produkt/${l.product.slug}`} className="font-semibold hover:underline">
                    {l.product.name}
                  </Link>
                  {l.variant && <p className="text-sm text-muted">{l.variant}</p>}
                  <p className="mt-1 text-sm">
                    <Price price={l.unitPrice} compareAt={l.compareAt} />
                  </p>
                </div>
                <p className="font-semibold whitespace-nowrap">{formatPrice(l.total)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-4 pt-3">
                <QtyStepper qty={l.qty} label={l.product.name} onChange={(q) => cartActions.setQty(l.key, q)} />
                <button
                  type="button"
                  className="text-sm text-muted underline-offset-4 hover:text-alert hover:underline"
                  onClick={() => cartActions.remove(l.key)}
                >
                  Ta bort<span className="sr-only"> {l.product.name}</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-32" aria-labelledby="summary-title">
        <h2 id="summary-title" className="text-xl font-semibold">
          Sammanfattning
        </h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Varor ({totals.itemCount} st)</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Frakt</dt>
            <dd>{totals.freeShippingLeft === 0 ? 'Fri till ombud' : 'Väljs i kassan'}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
            <dt>Totalt</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
          <div className="flex justify-between text-xs text-muted">
            <dt>Varav moms</dt>
            <dd>{formatPrice(totals.vat.reduce((s, v) => s + v.amount, 0))}</dd>
          </div>
        </dl>
        <FreeShippingBar left={totals.freeShippingLeft} />
        <Link href="/kassa" className="btn-accent w-full py-3.5 text-base">
          Gå till kassan
        </Link>
        <p className="text-center text-xs text-muted">Rabattkoder anges i kassan.</p>
      </aside>
    </div>
  );
}
