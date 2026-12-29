import Link from 'next/link';
import { BADGE_LABELS, fromCompareAt, fromPrice, roastLabel, type Product } from '@/lib/catalog';
import { ProductImage } from '../ProductImage';
import { Price } from './Price';

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  return (
    <article className="group relative">
      <div className="relative overflow-hidden rounded-lg">
        <ProductImage
          product={product}
          decorative
          eager={eager}
          sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
          className="aspect-square w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.badges && (
          <ul className="absolute top-3 left-3 flex gap-1.5" aria-label="Märkning">
            {product.badges.map((b) => (
              <li key={b} className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${b === 'rea' ? 'bg-sale text-white' : 'bg-ink text-surface'}`}>
                {BADGE_LABELS[b]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <h3 className="mt-3 leading-snug">
        {/* Hela kortet blir klickbart genom länkens ::after. */}
        <Link
          href={`/produkt/${product.slug}`}
          className="after:absolute after:inset-0 after:rounded-lg group-hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
        >
          {product.name}
        </Link>
      </h3>
      {product.roast && (
        <p className="text-sm text-muted">
          {product.origin === 'Blend' ? product.region : product.origin}, {roastLabel(product.roast).toLowerCase()}
        </p>
      )}
      <p className="mt-1">
        <Price price={fromPrice(product)} compareAt={fromCompareAt(product)} from={Boolean(product.sizes)} />
      </p>
    </article>
  );
}

export function ProductGrid({ products, eager = 0 }: { products: Product[]; /** Antal bilder som laddas direkt. */ eager?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} eager={i < eager} />
        </li>
      ))}
    </ul>
  );
}
