import Link from 'next/link';
import { ProductImage } from '@/components/ProductImage';
import { ProductGrid } from '@/components/product/ProductCard';
import { RoastSun } from '@/components/product/RoastSun';
import { fromPrice, getProduct, PRODUCTS, ROASTS } from '@/lib/catalog';
import { imageUrl } from '@/lib/image-loader';
import { formatPrice } from '@/lib/money';

// Startsidan bygger bara på katalogen, så den förrenderas helt vid bygget.

const featured = getProduct('huehuetenango-la-esperanza')!;
const equipment = PRODUCTS.filter((p) => p.category === 'utrustning');

const ROAST_NOTES = {
  ljus: 'Frukt, bär och blommor. Bäst som bryggkaffe.',
  mellan: 'Sött och runt. Passar de flesta bryggare.',
  mork: 'Choklad och kryddor. Tål mjölk.',
};

const WEEK = [
  { day: 'Måndag', text: 'Sista dagen att beställa till veckans rostning.' },
  { day: 'Tisdag', text: 'Vi rostar.' },
  { day: 'Onsdag', text: 'Påsarna packas och skickas.' },
  { day: 'Fredag', text: 'Kaffet finns hos ditt ombud.' },
];

export default function Home() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-sky dark:bg-dusk">
        {/* Dag i ljust läge och kväll i mörkt. */}
        <HeroImage version="" className="dark:hidden" alt="Kaffepåsar i starka färger med en soluppgång på varje, i lågt morgonljus." />
        <HeroImage version="-kvall" className="hidden dark:block" alt="Kaffepåsar i starka färger med en soluppgång på varje, i varmt kvällsljus." />
        <div className="container-page absolute inset-x-0 top-0 pt-9 md:top-1/2 md:-translate-y-1/2 md:pt-0">
          <h1 className="max-w-[9.5em] text-[2.6rem] leading-[1.02] md:text-[clamp(2.1rem,4.3vw,4rem)]">
            Rostat på tisdag, hemma på fredag.
          </h1>
          <div className="mt-6 md:mt-8">
            <Link href="#kaffe" className="btn-primary px-6 focus-visible:outline-night dark:bg-white dark:text-night dark:hover:bg-sky dark:focus-visible:outline-white">
              Välj ditt kaffe
            </Link>
          </div>
        </div>
      </section>

      <section id="kaffe" className="container-page scroll-mt-20 py-16 lg:py-24" aria-labelledby="coffee-title">
        <h2 id="coffee-title" className="max-w-2xl text-3xl sm:text-4xl">
          Ju högre sol på påsen, desto ljusare rost
        </h2>
        <div className="mt-10 space-y-14 lg:mt-14">
          {ROASTS.map((roast) => (
            <section key={roast.id} aria-labelledby={`rost-${roast.id}`} className="grid gap-5 lg:grid-cols-[17rem_1fr] lg:gap-12">
              <div className="flex items-start gap-4 lg:block">
                <RoastSun roast={roast.id} className="h-14 w-[4.4rem] lg:h-24 lg:w-[7.5rem]" />
                <div className="lg:mt-4">
                  <h3 id={`rost-${roast.id}`} className="text-xl">
                    {roast.label}
                  </h3>
                  <p className="mt-1 max-w-60 text-sm text-muted">{ROAST_NOTES[roast.id]}</p>
                </div>
              </div>
              <ul>
                {PRODUCTS.filter((p) => p.roast === roast.id).map((p) => (
                  <li key={p.slug} className="border-t border-line last:border-b">
                    <Link href={`/produkt/${p.slug}`} className="group flex items-center gap-4 py-2.5 sm:gap-6">
                      <ProductImage product={p} decorative sizes="80px" className="size-16 rounded-md sm:size-20" />
                      <span className="min-w-0 flex-1 sm:grid sm:grid-cols-2 sm:items-center sm:gap-6">
                        <span className="block font-semibold group-hover:underline sm:text-lg">{p.name}</span>
                        <span className="block text-sm text-muted">{p.notes!.join(', ')}</span>
                      </span>
                      <span className="text-right whitespace-nowrap">{formatPrice(fromPrice(p))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className="bg-dusk text-white" aria-labelledby="week-title">
        <div className="container-page grid gap-10 py-14 lg:grid-cols-[17rem_1fr] lg:gap-12 lg:py-20">
          <h2 id="week-title" className="text-3xl">
            Så går veckan till
          </h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WEEK.map(({ day, text }) => (
              <li key={day}>
                <h3 className="text-lg text-sun">{day}</h3>
                <p className="mt-1 max-w-56">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page grid items-center gap-8 py-16 md:grid-cols-2 lg:gap-16 lg:py-24" aria-labelledby="featured-title">
        <ProductImage product={featured} decorative sizes="(min-width: 768px) 50vw, 100vw" className="aspect-square w-full rounded-lg" />
        <div>
          <h2 id="featured-title" className="text-3xl sm:text-4xl lg:text-5xl">
            Månadens kaffe är {featured.name}
          </h2>
          <p className="mt-5 max-w-md text-lg text-muted">
            Familjen Villatoro odlar på 1 750 meters höjd i Guatemalas högland. Det svala klimatet gör att bären mognar
            långsamt. I koppen blir det persika och honung.
          </p>
          <Link href={`/produkt/${featured.slug}`} className="btn-primary mt-8">
            Till kaffet, {formatPrice(fromPrice(featured))}
          </Link>
        </div>
      </section>

      <section className="container-page pb-8" aria-labelledby="equipment-title">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="equipment-title" className="text-3xl">
            Till bryggningen
          </h2>
          <Link href="/produkter?kategori=tillbehor" className="font-medium text-link underline underline-offset-4">
            Filter, muggar och vågar
          </Link>
        </div>
        <ProductGrid products={equipment} />
      </section>
    </>
  );
}

/**
 * Dator och mobil får olika beskärning. Rubriken ligger på den tomma ytan i båda.
 * Med loading="lazy" hämtar webbläsaren bara den version som syns, inte den som CSS döljer.
 */
function HeroImage({ version, className, alt }: { version: '' | '-kvall'; className: string; alt: string }) {
  const wide = `hero${version}`;
  return (
    <picture className={className}>
      <source media="(min-width: 768px)" srcSet={`${imageUrl(wide, 1200)} 1200w, ${imageUrl(wide, 2400)} 2400w`} sizes="100vw" width={2400} height={1160} />
      <img
        src={imageUrl(`hero-mobil${version}`, 1000)}
        alt={alt}
        width={1000}
        height={1560}
        loading="lazy"
        fetchPriority="high"
        className="h-[34rem] w-full object-cover object-bottom md:h-[min(46vw,52rem)] md:object-[50%_85%]"
      />
    </picture>
  );
}
