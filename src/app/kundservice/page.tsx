import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SHIPPING_METHODS } from '@/lib/cart';
import { PAYMENT_METHODS } from '@/lib/checkout';
import { formatPrice } from '@/lib/money';

export const metadata: Metadata = {
  title: 'Kundservice',
  description: 'Frakt, öppet köp, betalning och kontakt.',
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
      <h1 className="mt-4 text-4xl">Kundservice</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Innehåll" className="h-fit lg:sticky lg:top-24">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block py-1.5 pr-3 font-medium text-accent hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-14">
          <Section id="frakt" title="Frakt och leverans">
            <p>Vi rostar på tisdagar och skickar kaffet på onsdagar. Utrustning och tillbehör skickas inom 1–2 vardagar. Leveranstiden räknas från att vi har skickat.</p>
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
              Du har 30 dagars öppet köp på oöppnade varor. Skicka tillbaka varan i originalförpackningen, så får du
              pengarna inom 5 vardagar efter att vi tagit emot den.
            </p>
            <p>
              En öppnad kaffepåse går inte att lämna tillbaka. Hör av dig om något är fel med den.
            </p>
          </Section>

          <Section id="betalning" title="Betalning">
            <ul className="list-disc space-y-1 pl-5">
              {PAYMENT_METHODS.map((m) => (
                <li key={m.id}>
                  <strong>{m.label}</strong>: {m.description}
                </li>
              ))}
            </ul>
            <p className="rounded-md bg-mist px-4 py-3 text-sm">
              Morgonrost är en demobutik byggd som portfolioprojekt. Inga riktiga betalningar görs och inga varor skickas.
            </p>
          </Section>

          <Section id="villkor" title="Köpvillkor">
            <p>
              Alla priser är i svenska kronor inklusive moms (6 % på kaffe, 25 % på utrustning och frakt). Avtalet gäller när du
              fått en orderbekräftelse. Vi sparar bara de personuppgifter som behövs för att leverera din order och hantera eventuella
              returer.
            </p>
          </Section>

          <Section id="kontakt" title="Kontakta oss">
            <p>Vi svarar vardagar 9–16, oftast samma dag.</p>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">E-post</dt>
                <dd className="font-semibold">kundservice@morgonrost.test</dd>
              </div>
              <div>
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
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-4 leading-relaxed">
      <h2 id={`${id}-title`} className="text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}
