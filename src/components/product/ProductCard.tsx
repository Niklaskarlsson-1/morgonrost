import Link from 'next/link';
import { averageRating, BADGE_LABELS, fromCompareAt, fromPrice, roastLabel, type Product } from '@/lib/catalog';
import { ProductImage } from '../ProductImage';
import { Price } from './Price';
import { Stars } from './Stars';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const rating = averageRating(product);
  const meta = [product.origin, product.roast && roastLabel(product.roast)].filter(Boolean).join(' · ');
  return (
    <article className="group relative flex flex-col" data-priority={priority || undefined}>
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-sand">
        <ProductImage
          product={product}
          decorative
          className="aspect-square w-full transition duration-500 group-hover:scale-[1.04]"
        />
        {product.badges && (
          <ul className="absolute top-3 left-3 flex flex-wrap gap-1.5" aria-label="Märkning">
            {product.badges.map((b) => (
              <li
                key={b}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  b === 'rea' ? 'bg-alert text-white' : b === 'nyhet' ? 'bg-leaf text-white' : 'bg-paper text-espresso'
                }`}
              >
                {BADGE_LABELS[b]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-3 flex flex-1 flex-col gap-1">
        {meta && <p className="text-xs font-medium tracking-wide text-muted uppercase">{meta}</p>}
        <h3 className="font-sans text-base font-semibold leading-snug">
          {/* Hela kortet blir klickbart genom länkens ::after. */}
          <Link href={`/produkt/${product.slug}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)] focus-visible:outline-none group-has-[:focus-visible]:underline">
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-muted">{product.short}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <Price price={fromPrice(product)} compareAt={fromCompareAt(product)} from={Boolean(product.sizes)} />
          {rating !== null && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Stars rating={rating} className="size-3.5" />
              <span aria-hidden>({product.reviews.length})</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
