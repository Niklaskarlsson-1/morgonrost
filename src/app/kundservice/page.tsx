import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SHIPPING_METHODS } from '@/lib/cart';
import { PAYMENT_METHODS } from '@/lib/checkout';
import { formatPrice } from '@/lib/money';

export const metadata: Metadata = {
  title: 'Kundservice',
  description: 'Frakt, öppet köp, betalning och kontakt. Allt du behöver veta om att handla hos Morgonrost.',
  alternates: { canonical: '/kundservice' },
};

const SECTIONS = [
  { id: 'frakt', label: 'Frakt och leverans' },
  { id: 'returer', label: 'Öppet köp och returer' },
  { id: 'betalning', label: 'Betalning' },
  { id: 'villkor', label: 'Köpvillkor' },
  { id: 'kontakt', label: 'Kontakta oss' },
];

export default function CustomerServicePage() {
  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ label: 'Hem', href: '/' }, { label: 'Kundservice' }]} />
      <h1 className="mt-4 text-4xl font-semibold">Kundservice</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Här hittar du svar på de vanligaste frågorna. Hittar du inte det du letar efter är du välkommen att höra av dig.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Innehåll" className="h-fit lg:sticky lg:top-32">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-[2px] px-3 py-2 text-sm font-medium hover:bg-sand">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-14">
          <Section id="frakt" title="Frakt och leverans">
            <p>Vi rostar måndag till torsdag och skickar inom 1–2 vardagar, så kaffet är aldrig mer än några dagar gammalt när det når dig.</p>
            <table className="mt-4 w-full text-left text-sm">
              <caption className="sr-only">Leveranssätt och priser</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="py-2 font-medium">Leveranssätt</th>
                  <th scope="col" className="py-2 font-medium">Leveranstid</th>
                  <th scope="col" className="py-2 text-right font-medium">Pris</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SHIPPING_METHODS.map((m) => (
                  <tr key={m.id}>
                    <th scope="row" className="py-3 font-semibold">{m.label}</th>
                    <td className="py-3">{m.description}</td>
                    <td className="py-3 text-right">
                      {formatPrice(m.price)}
                      {m.freeFrom && <span className="block text-xs text-leaf">Gratis från {formatPrice(m.freeFrom)}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <Section id="returer" title="Öppet köp och returer">
            <p>
              Utrustning och tillbehör har 30 dagars öppet köp. Returnera produkten oanvänd i originalförpackningen så får du
              tillbaka pengarna inom 5 vardagar efter att vi tagit emot den.
            </p>
            <p>
              Kaffe är ett livsmedel och omfattas inte av ångerrätten när förpackningen är bruten. Tycker du ändå inte om ett kaffe? Hör av dig, så hittar vi en lösning.
            </p>
          </Section>

          <Section id="betalning" title="Betalning">
            <ul className="list-disc space-y-1 pl-5">
              {PAYMENT_METHODS.map((m) => (
                <li key={m.id}>
                  <strong>{m.label}</strong> – {m.description}
                </li>
              ))}
            </ul>
            <p className="rounded-[2px] bg-sand px-4 py-3 text-sm">
              Morgonrost är en demobutik byggd som portfolioprojekt. Inga riktiga betalningar görs och inga varor skickas.
            </p>
          </Section>

          <Section id="villkor" title="Köpvillkor">
            <p>
              Alla priser är i svenska kronor inklusive moms (12 % på kaffe, 25 % på utrustning och frakt). Avtalet gäller när du
              fått en orderbekräftelse. Vi sparar bara de personuppgifter som behövs för att leverera din order och hantera eventuella
              returer.
            </p>
          </Section>

          <Section id="kontakt" title="Kontakta oss">
            <p>Vi svarar vardagar 9–16, oftast samma dag.</p>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <dt className="text-sm text-muted">E-post</dt>
                <dd className="font-semibold">kundservice@morgonrost.test</dd>
              </div>
              <div className="card p-5">
                <dt className="text-sm text-muted">Rosteriet</dt>
                <dd className="font-semibold">Kaffegatan 1, 411 06 Göteborg</dd>
              </div>
            </dl>
            <p>
              Har du en order? Ange ordernumret, så går det fortare. Inloggad hittar du dina ordrar på{' '}
              <Link href="/mina-sidor" className="underline">
                Mina sidor
              </Link>
              .
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32 space-y-4 leading-relaxed">
      <h2 id={`${id}-title`} className="text-2xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}
