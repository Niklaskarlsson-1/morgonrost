'use client';

import { useEffect } from 'react';
import { cartActions } from './cart-store';

/** Körs när orderbekräftelsen visas efter ett köp: tömmer varukorgen och visar sidan från början. */
export function OrderPlaced() {
  useEffect(() => {
    cartActions.clear();
    // Köpknappen sitter långt ner på mobilen, och skrolläget följer annars med från kassan.
    window.scrollTo(0, 0);
  }, []);
  return null;
}
