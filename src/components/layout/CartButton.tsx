'use client';

import Link from 'next/link';
import { priceCart } from '@/lib/cart';
import { useCartItems } from '../cart/cart-store';

export function CartButton() {
  const count = priceCart(useCartItems()).itemCount;
  return (
    <Link
      href="/varukorg"
      className="inline-flex items-center gap-3 rounded-[2px] px-3 py-2 text-sm font-medium hover:bg-sand"
      aria-label={count ? `Varukorg, ${count} ${count === 1 ? 'vara' : 'varor'}` : 'Varukorg, tom'}
    >
      <span className="relative">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 8Z" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
        <path d="M9 10V6.5a3 3 0 0 1 6 0V10" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-2 -right-2 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-cream" aria-hidden>
          {count}
        </span>
      )}
      </span>
      <span className="hidden sm:inline lg:hidden xl:inline">Varukorg</span>
    </Link>
  );
}
