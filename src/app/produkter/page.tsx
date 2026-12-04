import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FilterForm, SortSelect } from '@/components/listing/FilterForm';
import { ProductGrid } from '@/components/product/ProductCard';
import { CATEGORIES, categoryLabel, ORIGINS, PRODUCTS, ROASTS } from '@/lib/catalog';
import { filtersToQuery, parseFilters, PRICE_STEPS, queryProducts, SORTS, toggle, type Filters } from '@/lib/filters';

export const metadata: Metadata = {
  title: 'Alla produkter',
  description: 'Bryggkaffe, espresso, utrustning och tillbehör. Filtrera på rostgrad, ursprung och pris.',
  alternates: { canonical: '/produkter' },
};

export default function ProductsPage({ searchParams }: PageProps<'/produkter'>) {
  return (
    <div className="container-page py-8">
      {/* Filtren ligger i URL:en, så listan renderas per besök. Skalet runt omkring är statiskt. */}
      <Suspense fallback={<ListingSkeleton />}>
        <Listing searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Listing({ searchParams }: Pick<PageProps<'/produkter'>, 'searchParams'>) {
  const f = parseFilters(await searchParams);
  const result = queryProducts(PRODUCTS, f);
  const category = CATEGORIES.find((c) => c.id === f.category);
  const title = f.q ? `Sökresultat för ”${f.q}”` : f.onSale && !category ? 'Rea' : (category?.label ?? 'Alla produkter');
  const activeCount = f.roasts.length + f.origins.length + (f.maxPrice ? 1 : 0) + (f.onSale ? 1 : 0) + (f.category ? 1 : 0);

  return (
    <>
      <Breadcrumbs
        items={[{ label: 'Hem', href: '/' }, ...(category ? [{ label: 'Produkter', href: '/produkter' }] : []), { label: title }]}
      />
      <header className="mt-4 mb-8">
        <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
        {category && !f.q && <p className="mt-3 max-w-xl text-muted">{category.description}</p>}
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <aside>
          <FilterForm activeCount={activeCount}>
            {f.q && <input type="hidden" name="q" value={f.q} />}
            <div className="space-y-7">
              <FilterGroup legend="Kategori">
                <Choice type="radio" name="kategori" value="" label="Alla" checked={!f.category} />
                {CATEGORIES.map((c) => (
                  <Choice
                    key={c.id}
                    type="radio"
                    name="kategori"
                    value={c.id}
                    label={c.label}
                    count={result.counts.categories[c.id] ?? 0}
                    checked={f.category === c.id}
                  />
                ))}
              </FilterGroup>

              {(!f.category || f.category === 'kaffe' || f.category === 'espresso') && (
                <>
                  <FilterGroup legend="Rostgrad">
                    {ROASTS.map((r) => (
                      <Choice
                        key={r.id}
                        type="checkbox"
                        name="rost"
                        value={r.id}
                        label={r.label}
                        count={result.counts.roasts[r.id] ?? 0}
                        checked={f.roasts.includes(r.id)}
                      />
                    ))}
                  </FilterGroup>
                  <FilterGroup legend="Ursprung">
                    {ORIGINS.map((o) => (
                      <Choice
                        key={o}
                        type="checkbox"
                        name="ursprung"
                        value={o}
                        label={o}
                        count={result.counts.origins[o] ?? 0}
                        checked={f.origins.includes(o)}
                      />
                    ))}
                  </FilterGroup>
                </>
              )}

              <FilterGroup legend="Pris">
                <Choice type="radio" name="maxpris" value="" label="Alla priser" checked={!f.maxPrice} />
                {PRICE_STEPS.map((p) => (
                  <Choice key={p} type="radio" name="maxpris" value={String(p)} label={`Upp till ${p} kr`} checked={f.maxPrice === p} />
                ))}
              </FilterGroup>

              <FilterGroup legend="Erbjudanden">
                <Choice type="checkbox" name="rea" value="1" label="Bara rea" count={result.counts.onSale} checked={f.onSale} />
              </FilterGroup>
            </div>
          </FilterForm>
        </aside>

        <section aria-labelledby="results-heading">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 id="results-heading" className="font-sans text-sm font-medium text-muted" aria-live="polite">
              {result.total} {result.total === 1 ? 'produkt' : 'produkter'}
            </h2>
            <SortSelect value={f.sort} options={SORTS} />
          </div>

          <ActiveFilters f={f} />

          {result.items.length > 0 ? (
            <ProductGrid products={result.items} />
          ) : (
            <div className="card px-6 py-14 text-center">
              <p className="font-display text-2xl font-semibold">Inga produkter matchar</p>
              <p className="mt-2 text-muted">Prova att ta bort några filter eller sök på något annat.</p>
              <Link href="/produkter" className="btn-primary mt-6">
                Visa alla produkter
              </Link>
            </div>
          )}

          {result.pageCount > 1 && <Pagination f={f} page={result.page} pageCount={result.pageCount} />}
        </section>
      </div>
    </>
  );
}

function FilterGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">{legend}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function Choice({
  type,
  name,
  value,
  label,
  count,
  checked,
}: {
  type: 'radio' | 'checkbox';
  name: string;
  value: string;
  label: string;
  count?: number;
  checked: boolean;
}) {
  const empty = count === 0 && !checked;
  return (
    <label className={`flex cursor-pointer items-center gap-2.5 text-sm ${empty ? 'opacity-45' : ''}`}>
      <input
        type={type}
        name={name}
        value={value}
        defaultChecked={checked}
        // key gör att rutan följer URL:en när man navigerar fram och tillbaka.
        key={String(checked)}
        disabled={empty}
        className="size-4 accent-espresso"
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </label>
  );
}

function ActiveFilters({ f }: { f: Filters }) {
  const chips: { label: string; href: string }[] = [
    ...(f.category ? [{ label: categoryLabel(f.category), href: filtersToQuery(f, { category: null }) }] : []),
    ...f.roasts.map((r) => ({ label: ROASTS.find((x) => x.id === r)!.label, href: filtersToQuery(f, { roasts: toggle(f.roasts, r) }) })),
    ...f.origins.map((o) => ({ label: o, href: filtersToQuery(f, { origins: toggle(f.origins, o) }) })),
    ...(f.maxPrice ? [{ label: `Upp till ${f.maxPrice} kr`, href: filtersToQuery(f, { maxPrice: null }) }] : []),
    ...(f.onSale ? [{ label: 'Rea', href: filtersToQuery(f, { onSale: false }) }] : []),
    ...(f.q ? [{ label: `”${f.q}”`, href: filtersToQuery(f, { q: '' }) }] : []),
  ];
  if (chips.length === 0) return null;
  return (
    <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label="Valda filter">
      {chips.map((c) => (
        <li key={c.label}>
          <Link href={`/produkter${c.href}`} className="chip" scroll={false}>
            {c.label}
            <span aria-hidden>×</span>
            <span className="sr-only">(ta bort filtret)</span>
          </Link>
        </li>
      ))}
      <li>
        <Link href="/produkter" className="ml-1 text-sm font-medium text-accent hover:underline" scroll={false}>
          Rensa alla
        </Link>
      </li>
    </ul>
  );
}

function Pagination({ f, page, pageCount }: { f: Filters; page: number; pageCount: number }) {
  return (
    <nav aria-label="Sidor" className="mt-12 flex items-center justify-center gap-2">
      {page > 1 && (
        <Link href={`/produkter${filtersToQuery(f, { page: page - 1 })}`} className="chip">
          ← Föregående
        </Link>
      )}
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={`/produkter${filtersToQuery(f, { page: p })}`}
          className="chip min-w-10 justify-center"
          aria-current={p === page ? 'page' : undefined}
          aria-label={`Sida ${p}`}
        >
          {p}
        </Link>
      ))}
      {page < pageCount && (
        <Link href={`/produkter${filtersToQuery(f, { page: page + 1 })}`} className="chip">
          Nästa →
        </Link>
      )}
    </nav>
  );
}

function ListingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Laddar produkter">
      <div className="skeleton h-4 w-40" />
      <div className="skeleton mt-6 h-12 w-64" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <div className="hidden space-y-3 lg:block">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="skeleton h-4 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}>
              <div className="skeleton aspect-square w-full rounded-[var(--radius-card)]" />
              <div className="skeleton mt-3 h-4 w-3/4" />
              <div className="skeleton mt-2 h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
