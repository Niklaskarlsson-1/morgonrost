import Link from 'next/link';
import { ProductImage } from '@/components/ProductImage';
import { ProductGrid } from '@/components/product/ProductCard';
import { CATEGORIES, fromPrice, getProduct, PRODUCTS, roastLabel } from '@/lib/catalog';
import { formatPrice } from '@/lib/money';

// Startsidan bygger bara på katalogen, så den förrenderas helt vid bygget.

const bestsellers = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
const newest = [...PRODUCTS].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 4);
const featured = getProduct('huehuetenango-la-esperanza')!;
/** Allt kaffe som rostas just nu, som på tavlan i rosteriet. */
const roastList = PRODUCTS.filter((p) => p.roast).sort((a, b) => a.name.localeCompare(b.name, 'sv'));

function SectionHead({ id, title, href, linkText }: { id: string; title: string; href?: string; linkText?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t-2 border-espresso pt-3">
      <h2 id={id} className="text-3xl uppercase sm:text-4xl">
        {title}
      </h2>
      {href && (
        <Link href={href} className="font-mono text-sm underline underline-offset-4 hover:text-accent">
          {linkText}
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="container-page grid gap-12 pt-12 pb-16 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:pt-16">
        <div>
          <p className="eyebrow">Rosteri i Göteborg</p>
          <h1 className="mt-4 text-6xl leading-[0.98] uppercase sm:text-7xl xl:text-8xl">
            Rostat på tisdag. Hemma hos dig på fredag.
          </h1>
          <p className="mt-6 max-w-md text-lg text-roast">
            Vi rostar runt 60 kilo i veckan, i små satser på en gammal Giesen. Kaffet köper vi direkt från ett tiotal
            gårdar, de flesta har vi handlat med i flera år.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="/produkter?kategori=kaffe" className="btn-primary">
              Handla kaffe
            </Link>
            <Link href="/produkter?kategori=espresso" className="text-sm font-semibold underline underline-offset-4 hover:text-accent">
              Eller espresso
            </Link>
          </div>
        </div>

        <div aria-labelledby="roastlist-title">
          <div className="flex items-baseline justify-between border-b-2 border-espresso pb-2">
            <h2 id="roastlist-title" className="text-2xl uppercase">
              Rostlistan
            </h2>
            <p className="font-mono text-xs text-muted">{roastList.length} sorter just nu</p>
          </div>
          <ul>
            {roastList.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link
                  href={`/produkt/${p.slug}`}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2.5 hover:bg-paper sm:grid-cols-[1fr_auto_auto]"
                >
                  <span className="font-semibold group-hover:underline">{p.name}</span>
                  <span className="hidden whitespace-nowrap font-mono text-xs text-muted sm:block">
                    {[p.origin, p.roast && roastLabel(p.roast)].filter(Boolean).join(' · ')}
                  </span>
                  <span className="font-mono text-sm">{formatPrice(fromPrice(p))}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-10" aria-labelledby="bestsellers-title">
        <SectionHead id="bestsellers-title" title="Mest sålda" href="/produkter" linkText="Hela sortimentet" />
        <div className="mt-8">
          <ProductGrid products={bestsellers} />
        </div>
      </section>

      <section className="container-page py-14" aria-labelledby="featured-title">
        <div className="grid grid-cols-1 border-2 border-espresso md:grid-cols-2">
          <ProductImage product={featured} view="beans" decorative className="aspect-[4/3] h-full w-full md:aspect-auto" />
          <div className="flex flex-col justify-center bg-paper p-8 sm:p-12 md:border-l-2 md:border-espresso">
            <p className="eyebrow">Månadens kaffe</p>
            <h2 id="featured-title" className="mt-3 text-4xl break-words uppercase sm:text-5xl">
              {featured.name}
            </h2>
            <p className="mt-4 text-roast">
              Familjen Villatoro odlar på 1 750 meters höjd i Guatemalas högland. Det svala klimatet gör att bären mognar
              långsamt. I koppen blir det persika och honung.
            </p>
            <p className="mt-4 font-mono text-sm text-muted">{featured.notes!.join(' / ')}</p>
            <Link href={`/produkt/${featured.slug}`} className="btn-primary mt-8 self-start">
              Till kaffet
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-10" aria-labelledby="new-title">
        <SectionHead id="new-title" title="Nytt" href="/produkter?sort=nyheter" linkText="Alla nyheter" />
        <div className="mt-8">
          <ProductGrid products={newest} />
        </div>
      </section>

      <section className="container-page py-10" aria-labelledby="categories-title">
        <SectionHead id="categories-title" title="Sortimentet" />
        <ul className="mt-6 grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <li key={c.id} className="border-r border-b border-line">
              <Link href={`/produkter?kategori=${c.id}`} className="group block h-full p-5 hover:bg-paper">
                <span className="block text-xl font-extrabold uppercase [font-stretch:78%] group-hover:underline">
                  {c.label} →
                </span>
                <span className="mt-1 block text-sm text-muted">{c.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
