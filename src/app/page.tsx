import Link from 'next/link';
import { ProductImage } from '@/components/ProductImage';
import { ProductGrid } from '@/components/product/ProductCard';
import { CATEGORIES, getProduct, PRODUCTS } from '@/lib/catalog';

// Startsidan bygger bara på katalogen, så den förrenderas helt vid bygget.

const bestsellers = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
const newest = [...PRODUCTS].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 4);
const featured = getProduct('huehuetenango-la-esperanza')!;
const heroBags = ['yirgacheffe-kochere', 'espresso-nattuggla', 'huila-el-mirador'].map((s) => getProduct(s)!);

const CATEGORY_IMAGES: Record<string, string> = {
  kaffe: 'kirinyaga-karimikui',
  espresso: 'espresso-solsken',
  utrustning: 'droppbryggare-v-02',
  tillbehor: 'mugg-stengods',
};

const USPS = [
  { title: 'Nyrostat varje tisdag', text: 'Bönorna lämnar rosteriet inom fem dagar.' },
  { title: 'Fri frakt över 499 kr', text: 'Till ombud i hela Sverige.' },
  { title: '30 dagars öppet köp', text: 'Gillar du inte kaffet byter vi det.' },
  { title: 'Direkthandel', text: 'Vi köper direkt från gårdarna.' },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_top_right,#f3dcc7,transparent_60%)]">
        <div className="container-page grid items-center gap-10 py-14 md:grid-cols-2 md:py-20 lg:py-24">
          <div className="animate-rise">
            <p className="eyebrow">Specialkaffe från Göteborg</p>
            <h1 className="mt-4 text-5xl leading-[1.02] font-semibold text-balance sm:text-6xl lg:text-7xl">
              Kaffe som är värt att vakna för.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted">
              Vi rostar små partier från gårdar vi känner, varje vecka. Hitta ditt nya favoritkaffe, eller grejerna
              som gör det ännu godare.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/produkter?kategori=kaffe" className="btn-primary">
                Handla kaffe
              </Link>
              <Link href="/produkter?sort=nyheter" className="btn-ghost">
                Se nyheterna
              </Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[5/4] w-full max-w-lg" aria-hidden>
            {heroBags.map((p, i) => (
              <div
                key={p.slug}
                className={`absolute overflow-hidden rounded-[2rem] shadow-[var(--shadow-pop)] ${
                  ['top-[12%] left-0 w-[48%] -rotate-6', 'top-0 left-[28%] z-10 w-[50%]', 'top-[16%] right-0 w-[46%] rotate-6'][i]
                }`}
              >
                <ProductImage product={p} decorative className="aspect-[4/5] w-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Därför Morgonrost" className="border-b border-line bg-paper">
        <ul className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {USPS.map((u) => (
            <li key={u.title} className="flex gap-3">
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-sand text-accent" aria-hidden>
                <svg viewBox="0 0 20 20" className="size-4">
                  <path d="m4 10.5 3.5 3.5L16 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>
                <span className="block text-sm font-semibold">{u.title}</span>
                <span className="block text-sm text-muted">{u.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page py-16" aria-labelledby="categories-title">
        <h2 id="categories-title" className="text-3xl font-semibold">
          Handla efter kategori
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link href={`/produkter?kategori=${c.id}`} className="group block overflow-hidden rounded-[var(--radius-card)] bg-sand">
                <ProductImage
                  product={getProduct(CATEGORY_IMAGES[c.id])!}
                  decorative
                  className="aspect-[4/3] w-full transition duration-500 group-hover:scale-[1.04]"
                />
                <span className="block bg-paper px-4 py-3">
                  <span className="block font-semibold group-hover:underline">{c.label}</span>
                  <span className="mt-0.5 line-clamp-1 block text-sm text-muted">{c.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page py-8" aria-labelledby="bestsellers-title">
        <div className="flex items-end justify-between gap-4">
          <h2 id="bestsellers-title" className="text-3xl font-semibold">
            Mest sålda
          </h2>
          <Link href="/produkter" className="text-sm font-semibold text-accent hover:underline">
            Se alla produkter
          </Link>
        </div>
        <div className="mt-8">
          <ProductGrid products={bestsellers} />
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="featured-title">
        <div className="grid overflow-hidden rounded-[2rem] bg-espresso text-cream md:grid-cols-2">
          <ProductImage product={featured} view="beans" decorative className="aspect-[4/3] h-full w-full md:aspect-auto" />
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#f0b48e] uppercase">Månadens kaffe</p>
            <h2 id="featured-title" className="mt-3 text-4xl font-semibold">
              {featured.name}
            </h2>
            <p className="mt-4 text-cream/80">
              Familjen Villatoro odlar kaffe på 1 750 meters höjd i Guatemalas högland. Den svala luften gör att
              bären mognar långsamt och blir söta, med persika och honung i koppen.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Smaknoter">
              {featured.notes!.map((n) => (
                <li key={n} className="rounded-full border border-cream/25 px-3 py-1 text-sm">
                  {n}
                </li>
              ))}
            </ul>
            <Link href={`/produkt/${featured.slug}`} className="btn mt-8 self-start bg-cream text-espresso hover:bg-white">
              Läs mer och köp
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-8" aria-labelledby="new-title">
        <div className="flex items-end justify-between gap-4">
          <h2 id="new-title" className="text-3xl font-semibold">
            Nytt i sortimentet
          </h2>
          <Link href="/produkter?sort=nyheter" className="text-sm font-semibold text-accent hover:underline">
            Alla nyheter
          </Link>
        </div>
        <div className="mt-8">
          <ProductGrid products={newest} />
        </div>
      </section>
    </>
  );
}
