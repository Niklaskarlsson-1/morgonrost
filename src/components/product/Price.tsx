import { formatPrice } from '@/lib/money';

/** Pris med ordinarie pris överstruket när varan är på rea. */
export function Price({ price, compareAt, from = false, size = 'md' }: { price: number; compareAt?: number; from?: boolean; size?: 'md' | 'lg' }) {
  const onSale = compareAt !== undefined && compareAt > price;
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${size === 'lg' ? 'text-2xl' : 'text-base'}`}>
      <span className={`font-mono font-medium ${onSale ? 'text-alert' : ''}`}>
        {from && <span className="text-[0.8em] font-normal">från </span>}
        {formatPrice(price)}
        {onSale && <span className="sr-only"> (rea)</span>}
      </span>
      {onSale && (
        <s className="text-[0.8em] text-muted">
          <span className="sr-only">Ordinarie pris </span>
          {formatPrice(compareAt)}
        </s>
      )}
    </span>
  );
}
