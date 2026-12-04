import type { Metadata } from 'next';
import { CartView } from '@/components/cart/CartView';

export const metadata: Metadata = {
  title: 'Varukorg',
  robots: { index: false },
};

export default function CartPage() {
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-4xl font-semibold">Varukorg</h1>
      <CartView />
    </div>
  );
}
