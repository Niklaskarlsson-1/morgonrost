import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { BuyBox, StockLoaded } from '@/components/product/BuyBox';
import { Gallery } from '@/components/product/Gallery';
import { ProductGrid } from '@/components/product/ProductCard';
import { RoastSun } from '@/components/product/RoastSun';
import { Stars } from '@/components/product/Stars';
import {
  averageRating,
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
    <div className="container-page py-8" role="status" aria-busy="true" aria-label="Laddar produkten">
      <div className="skeleton h-4 w-56" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="skeleton aspect-square w-full rounded-lg" />
        <div className="space-y-4">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-12 w-3/4" />
          <div className="skeleton h-5 w-full" />
          <div className="skeleton mt-8 h-8 w-24" />
          <div className="skeleton h-11 w-64" />
          <div className="skeleton h-12 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}

function ProductContent({ slug }: { slug: string }) {
  const product = getProduct(slug);
  if (!product) notFound();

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
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Gallery product={product} />
        </div>

        <div>
          <h1 className="text-4xl sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-lg text-muted">{product.short}</p>
          {product.roast && (
            <p className="mt-5 flex items-center gap-3">
              <RoastSun roast={product.roast} />
              <span>
                {roastLabel(product.roast)} från {product.origin === 'Blend' ? product.region : product.origin}
              </span>
            </p>
          )}

          <div className="mt-8 border-t border-line pt-8">
            {/* Lagret är det enda som hämtas per besök. Utan saldo går det ändå att handla. */}
            <BuyBox product={product}>
              <Suspense fallback={null}>
                <CurrentStock product={product} />
              </Suspense>
            </BuyBox>
          </div>

          <p className="mt-6 text-sm text-muted">
            {product.roast && 'Rostas på tisdag och skickas på onsdag. '}Fri frakt till ombud från 499 kr.
          </p>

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
                        <dd className="font-medium text-ink">{v}</dd>
                      </div>
                    ))}
                </dl>
              </Details>
            )}
            <Details title={product.roast ? 'Bryggtips' : 'Skötselråd'}>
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
          <h2 id="related-title" className="text-3xl">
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
  if (rating === null) return null;
  return (
    <section className="mt-20 grid gap-6 lg:grid-cols-[17rem_1fr] lg:gap-12" aria-labelledby="reviews-title">
      <div>
        <h2 id="reviews-title" className="text-3xl">
          Recensioner
        </h2>
        <p className="mt-3 flex items-center gap-2">
          <Stars rating={rating} />
          {rating.toLocaleString('sv-SE', { maximumFractionDigits: 1 })} av 5
        </p>
        <p className="mt-2 text-sm text-muted">Påhittade, precis som butiken.</p>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {product.reviews.map((r) => (
          <li key={r.author + r.date} className="py-5">
            <p className="text-lg">{r.text}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              <Stars rating={r.rating} className="size-3.5" />
              <span>{r.author}</span>
              <time dateTime={r.date}>
                {new Date(r.date).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' })}
              </time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Strukturerad data så att sökmotorer kan visa priset. Betygen är påhittade och hör inte hemma där. */
function ProductJsonLd({ product }: { product: Product }) {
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
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify kan inte skapa en </script>-tagg av katalogens text, men < ersätts ändå för säkerhets skull.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
