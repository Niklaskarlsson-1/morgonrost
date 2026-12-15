'use client';

import Link from 'next/link';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { lineKey, priceCart, resolveLine, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/money';
import { ProductImage } from '../ProductImage';
import { cartActions, useCartItems } from './cart-store';
import { FreeShippingBar } from './FreeShippingBar';

interface DrawerContext {
  /** Lägger till i korgen och visar panelen med det som lades till. */
  addToCart: (item: CartItem) => void;
}

const Ctx = createContext<DrawerContext | null>(null);

export function useAddToCart() {
  const ctx = use(Ctx);
  if (!ctx) throw new Error('useAddToCart måste användas inom CartDrawerProvider');
  return ctx.addToCart;
}

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [added, setAdded] = useState<CartItem | null>(null);

  const addToCart = useCallback((item: CartItem) => {
    cartActions.add(item);
    setAdded(item);
    dialog.current?.showModal();
  }, []);

  const value = useMemo(() => ({ addToCart }), [addToCart]);

  return (
    <Ctx value={value}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="drawer-title"
        className="no-print fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-md bg-paper p-0 text-espresso shadow-[var(--shadow-pop)] backdrop:bg-espresso/40 backdrop:animate-fade-in open:animate-slide-in"
        onClick={(e) => {
          // Klick på bakgrunden (utanför panelen) stänger den.
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <DrawerBody added={added} onClose={() => dialog.current?.close()} />
      </dialog>
    </Ctx>
  );
}

function DrawerBody({ added, onClose }: { added: CartItem | null; onClose: () => void }) {
  const items = useCartItems();
  const totals = priceCart(items);
  const addedLine = added ? resolveLine(added) : null;
  const current = addedLine ? totals.lines.find((l) => l.key === lineKey(added!)) : null;

  // Stäng panelen om korgen töms i en annan flik.
  useEffect(() => {
    if (items.length === 0) onClose();
  }, [items.length, onClose]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 id="drawer-title" className="flex items-center gap-2 text-lg font-semibold">
          <CheckIcon /> Tillagd i varukorgen
        </h2>
        <button type="button" onClick={onClose} className="rounded-[2px] p-2 hover:bg-sand" aria-label="Stäng">
          <CloseIcon />
        </button>
      </div>

      {addedLine && (
        <div className="flex gap-4 border-b border-line px-5 py-5">
          <ProductImage product={addedLine.product} className="size-20 shrink-0 rounded-[2px]" decorative />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{addedLine.product.name}</p>
            {addedLine.variant && <p className="text-sm text-muted">{addedLine.variant}</p>}
            <p className="mt-1 text-sm">
              {current ? `${current.qty} st i korgen · ` : ''}
              <span className="font-semibold">{formatPrice(addedLine.unitPrice)}</span>
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4 px-5 py-5">
        <div className="flex justify-between text-sm">
          <span className="text-muted">
            Varukorgen ({totals.itemCount} {totals.itemCount === 1 ? 'vara' : 'varor'})
          </span>
          <span className="font-semibold">{formatPrice(totals.subtotal)}</span>
        </div>
        <FreeShippingBar left={totals.freeShippingLeft} />
      </div>

      <div className="mt-auto space-y-3 border-t border-line px-5 py-5">
        <Link href="/kassa" className="btn-accent w-full" onClick={onClose}>
          Till kassan
        </Link>
        <Link href="/varukorg" className="btn-ghost w-full" onClick={onClose}>
          Visa varukorgen
        </Link>
        <button type="button" className="w-full py-2 text-sm font-medium text-muted underline-offset-4 hover:underline" onClick={onClose}>
          Fortsätt handla
        </button>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-leaf" aria-hidden>
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="m7 12.5 3.2 3.2L17 9" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
