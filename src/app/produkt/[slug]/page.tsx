import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { BuyBox, StockLoaded } from '@/components/product/BuyBox';
import { Gallery } from '@/components/product/Gallery';
import { ProductGrid } from '@/components/product/ProductCard';
import { Stars } from '@/components/product/Stars';
import {
  averageRating,
  BADGE_LABELS,
  categoryLabel,
  fromPrice,
  getProduct,
  PRODUCTS,
  roastLabel,
  stockSku,
  type Product,
} from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';
import { getStock } from '@/lib/stock';

// Alla produktsidor förrenderas vid bygget. Bara lagersaldot hämtas per besök.
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/produkt/[slug]'>): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.short,
    alternates: { canonical: `/produkt/${product.slug}` },
    openGraph: { title: product.name, description: product.short, type: 'website' },
  };
}

const BREW_TIPS: Record<Product['category'], string[]> = {
  kaffe: [
    '60–65 gram kaffe per liter vatten.',
    'Vattnet ska vara 92–96 °C, alltså strax under kokpunkten.',
    'Bryggtid 3–4 minuter i droppbryggare och 4 minuter i presskanna.',
  ],
  espresso: [
    '18 gram kaffe ger ungefär 36 gram espresso.',
    'Sikta på 25–30 sekunder. Går det fortare, mal finare.',
    'Låt bönorna vila en vecka efter rostdatum för bäst crema.',
  ],
  utrustning: ['Skölj med varmt vatten före första användningen.', 'Diska utan doft- och färgämnen för att inte påverka smaken.'],
  tillbehor: ['Se produktbeskrivningen för skötselråd.'],
};

export default function ProductPage({ params }: PageProps<'/produkt/[slug]'>) {
  // Vid direkta besök är sidan redan förrenderad. Vid navigering inom sajten
  // visas skelettet tills sidan för just den här produkten har kommit.
  return (
    <Suspense fallback={<ProductSkeleton />}>
      {params.then(({ slug }) => (
        <ProductContent slug={slug} />
      ))}
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-page py-8" aria-busy="true" aria-label="Laddar produkten">
      <div className="skeleton h-4 w-56" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="skeleton aspect-square w-full rounded-[var(--radius-card)]" />
        <div className="space-y-4">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-12 w-3/4" />
          <div className="skeleton h-5 w-full" />
          <div className="skeleton mt-8 h-8 w-24" />
          <div className="skeleton h-11 w-64" />
          <div className="skeleton h-12 w-full rounded-[2px]" />
        </div>
      </div>
    </div>
  );
}

function ProductContent({ slug }: { slug: string }) {
  const product = getProduct(slug);
  if (!product) notFound();

  const rating = averageRating(product);
  const related = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  return (
    <div className="container-page py-8">
      <ProductJsonLd product={product} />
      <Breadcrumbs
        items={[
          { label: 'Hem', href: '/' },
          { label: categoryLabel(product.category), href: `/produkter?kategori=${product.category}` },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Gallery product={product} />

        <div>
          {product.badges && (
            <p className="mb-3 flex gap-2">
              {product.badges.map((b) => (
                <span key={b} className="rounded-[2px] bg-sand px-2.5 py-1 text-xs font-semibold">
                  {BADGE_LABELS[b]}
                </span>
              ))}
            </p>
          )}
          {product.origin && (
            <p className="eyebrow">
              {[product.origin, product.roast && roastLabel(product.roast)].filter(Boolean).join(' · ')}
            </p>
          )}
          <h1 className="mt-2 text-4xl leading-tight font-semibold sm:text-5xl">{product.name}</h1>
          {rating !== null && (
            <a href="#recensioner" className="mt-3 inline-flex items-center gap-2 text-sm text-muted hover:text-espresso">
              <Stars rating={rating} />
              <span>
                {rating.toLocaleString('sv-SE', { maximumFractionDigits: 1 })} ({product.reviews.length}{' '}
                {product.reviews.length === 1 ? 'recension' : 'recensioner'})
              </span>
            </a>
          )}
          <p className="mt-4 text-lg text-muted">{product.short}</p>

          {product.notes && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Smaknoter">
              {product.notes.map((n) => (
                <li key={n} className="rounded-[2px] border border-line bg-paper px-3 py-1 text-sm">
                  {n}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 border-t border-line pt-8">
            {/* Lagret är det enda som hämtas per besök. Utan saldo går det ändå att handla. */}
            <BuyBox product={product}>
              <Suspense fallback={null}>
                <CurrentStock product={product} />
              </Suspense>
            </BuyBox>
          </div>

          <ul className="mt-8 space-y-2 text-sm text-muted">
            <li>✓ Fri frakt till ombud över 499 kr</li>
            <li>✓ 30 dagars öppet köp</li>
            {product.vatRate === 12 && <li>✓ Rostas på tisdagar och skickas inom fem dagar</li>}
          </ul>

          <div className="mt-8 divide-y divide-line border-y border-line">
            <Details title="Om produkten" open>
              <p>{product.description}</p>
            </Details>
            {product.origin && (
              <Details title="Ursprung och process">
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                  {[
                    ['Land', product.origin],
                    ['Region', product.region],
                    ['Process', product.process],
                    ['Höjd', product.altitude],
                    ['Rostgrad', product.roast && roastLabel(product.roast)],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-muted">{k}</dt>
                        <dd className="font-medium text-espresso">{v}</dd>
                      </div>
                    ))}
                </dl>
              </Details>
            )}
            <Details title={product.vatRate === 12 ? 'Bryggtips' : 'Skötselråd'}>
              <ul className="list-disc space-y-1 pl-5">
                {BREW_TIPS[product.category].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Details>
            <Details title="Frakt och retur">
              <p>
                Vi skickar med PostNord till ombud eller hem till dig. Frakten till ombud är gratis när du handlar för
                minst 499 kr. Du har 30 dagars öppet köp på oöppnade varor.
              </p>
            </Details>
          </div>
        </div>
      </div>

      <Reviews product={product} />

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="related-title">
          <h2 id="related-title" className="text-3xl font-semibold">
            Du kanske också gillar
          </h2>
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}

async function CurrentStock({ product }: { product: Product }) {
  const skus = product.sizes ? product.sizes.map((s) => stockSku(product.slug, s.id)) : [stockSku(product.slug)];
  return <StockLoaded stock={await getStock(skus)} />;
}

function Details({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-4" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <svg viewBox="0 0 20 20" className="size-5 transition group-open:rotate-180" aria-hidden>
          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="mt-3 text-sm leading-relaxed text-muted">{children}</div>
    </details>
  );
}

function Reviews({ product }: { product: Product }) {
  const rating = averageRating(product);
  const counts = [5, 4, 3, 2, 1].map((stars) => ({ stars, n: product.reviews.filter((r) => r.rating === stars).length }));
  return (
    <section id="recensioner" className="mt-20 scroll-mt-28" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="text-3xl font-semibold">
        Recensioner
      </h2>
      {rating === null ? (
        <p className="mt-4 text-muted">Inga recensioner än. Bli först att tycka till efter ditt köp!</p>
      ) : (
        <div className="mt-8 grid gap-10 md:grid-cols-[280px_1fr]">
          <div>
            <p className="font-display text-5xl font-semibold">{rating.toLocaleString('sv-SE', { maximumFractionDigits: 1 })}</p>
            <Stars rating={rating} className="size-5" />
            <p className="mt-1 text-sm text-muted">
              Baserat på {product.reviews.length} {product.reviews.length === 1 ? 'recension' : 'recensioner'}
            </p>
            <ul className="mt-5 space-y-1.5">
              {counts.map(({ stars, n }) => (
                <li key={stars} className="flex items-center gap-2 text-sm">
                  <span className="w-12 text-muted">{stars} stj.</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-[2px] bg-sand" aria-hidden>
                    <span className="block h-full rounded-[2px] bg-[#c98a1b]" style={{ width: `${(n / product.reviews.length) * 100}%` }} />
                  </span>
                  <span className="w-4 text-right text-muted">{n}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="divide-y divide-line">
            {product.reviews.map((r) => (
              <li key={r.author + r.date} className="py-5 first:pt-0">
                <div className="flex items-center justify-between gap-4">
                  <Stars rating={r.rating} />
                  <time dateTime={r.date} className="text-sm text-muted">
                    {new Date(r.date).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </time>
                </div>
                <p className="mt-2">{r.text}</p>
                <p className="mt-2 text-sm font-medium text-muted">{r.author} · Verifierat köp</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** Strukturerad data så att Google kan visa pris och betyg i sökresultaten. */
function ProductJsonLd({ product }: { product: Product }) {
  const rating = averageRating(product);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    url: `${SITE_URL}/produkt/${product.slug}`,
    brand: { '@type': 'Brand', name: 'Morgonrost' },
    category: categoryLabel(product.category),
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'SEK',
      lowPrice: (fromPrice(product) / 100).toFixed(2),
      highPrice: (Math.max(...(product.sizes?.map((s) => s.price ?? 0) ?? [product.price])) / 100).toFixed(2),
      offerCount: product.sizes?.length ?? 1,
    },
    ...(rating !== null && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.toFixed(1), reviewCount: product.reviews.length },
    }),
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify kan inte skapa en </script>-tagg av katalogens text, men < ersätts ändå för säkerhets skull.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
