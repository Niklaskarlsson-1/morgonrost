import { FREE_SHIPPING_FROM } from '@/lib/cart';
import { formatPrice } from '@/lib/money';

/** Visar hur mycket som saknas till fri frakt, med en stapel. */
export function FreeShippingBar({ left }: { left: number }) {
  const progress = Math.round(((FREE_SHIPPING_FROM - left) / FREE_SHIPPING_FROM) * 100);
  return (
    <div>
      <p className="text-sm" aria-live="polite">
        {left > 0 ? (
          <>
            Handla för <strong>{formatPrice(left)}</strong> till för fri frakt till ombud.
          </>
        ) : (
          <strong className="text-leaf">Du har fri frakt till ombud!</strong>
        )}
      </p>
      <div
        className="mt-2 h-2 overflow-hidden rounded-[2px] bg-sand"
        role="progressbar"
        aria-label="Kvar till fri frakt"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="h-full rounded-[2px] bg-leaf transition-[width] duration-500" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
