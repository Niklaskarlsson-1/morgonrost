'use client';

import { MAX_QTY } from '@/lib/cart';

export function QtyStepper({ qty, onChange, label }: { qty: number; onChange: (qty: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center rounded-[2px] border border-line bg-white" role="group" aria-label={`Antal ${label}`}>
      <button
        type="button"
        className="grid size-9 place-items-center rounded-[2px] hover:bg-sand"
        onClick={() => onChange(qty - 1)}
        aria-label={qty === 1 ? `Ta bort ${label}` : `Minska antal ${label}`}
      >
        −
      </button>
      <span className="w-7 text-center text-sm font-semibold" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        className="grid size-9 place-items-center rounded-[2px] hover:bg-sand disabled:opacity-40"
        onClick={() => onChange(qty + 1)}
        disabled={qty >= MAX_QTY}
        aria-label={`Öka antal ${label}`}
      >
        +
      </button>
    </div>
  );
}
