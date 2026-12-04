'use client';

/**
 * Varukorgen sparas i localStorage, så att produktsidorna kan vara helt
 * statiska och ändå visa rätt antal i korgen. Ändringar i en flik syns direkt
 * i andra flikar via "storage"-händelsen.
 */
import { useSyncExternalStore } from 'react';
import { addItem, removeItem, sanitizeCart, setQty, type CartItem } from '@/lib/cart';

const KEY = 'morgonrost.cart.v1';
const EMPTY: CartItem[] = [];

let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  if (cache) return cache;
  try {
    cache = sanitizeCart(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Privat läge eller fullt lagringsutrymme: korgen fungerar ändå tills fliken stängs.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const cartActions = {
  add: (item: CartItem) => write(addItem(read(), item)),
  setQty: (key: string, qty: number) => write(setQty(read(), key, qty)),
  remove: (key: string) => write(removeItem(read(), key)),
  clear: () => write([]),
};

/** Varukorgens innehåll. På servern och under första renderingen är den tom. */
export function useCartItems(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Om webbläsarens varukorg har lästs in, för att inte visa "tom korg" under laddningen. */
export function useCartReady(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

const noopSubscribe = () => () => {};
