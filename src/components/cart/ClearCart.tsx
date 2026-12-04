'use client';

import { useEffect } from 'react';
import { cartActions } from './cart-store';

/** Tömmer varukorgen när orderbekräftelsen visas för första gången. */
export function ClearCart() {
  useEffect(() => {
    cartActions.clear();
  }, []);
  return null;
}
