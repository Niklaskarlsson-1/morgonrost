import Link from 'next/link';

const COLUMNS = [
  {
    title: 'Sortiment',
    links: [
      { href: '/produkter?kategori=kaffe', label: 'Bryggkaffe' },
      { href: '/produkter?kategori=espresso', label: 'Espresso' },
      { href: '/produkter?kategori=utrustning', label: 'Utrustning' },
      { href: '/produkter?sort=nyheter', label: 'Nyheter' },
    ],
  },
  {
    title: 'Kundservice',
    links: [
      { href: '/kundservice#frakt', label: 'Frakt och leverans' },
      { href: '/kundservice#returer', label: 'Öppet köp och returer' },
      { href: '/kundservice#betalning', label: 'Betalning' },
      { href: '/kundservice#kontakt', label: 'Kontakta oss' },
    ],
  },
  {
    title: 'Konto',
    links: [
      { href: '/mina-sidor', label: 'Mina sidor' },
      { href: '/logga-in', label: 'Logga in' },
      { href: '/skapa-konto', label: 'Skapa konto' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="no-print mt-24 bg-espresso text-cream">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="font-display text-3xl font-extrabold uppercase [font-stretch:75%]">Morgonrost</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
            Rosteri i Gamlestaden, Göteborg. En Giesen på 15 kilo, två personer och en hylla med säckar från
            gårdar vi har besökt.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-mono text-xs font-medium tracking-wide text-cream/60 uppercase [font-stretch:100%]">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream/75 hover:text-cream hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-cream/15">
        <p className="container-page py-5 text-xs text-cream/65">
          Morgonrost är ett portfolioprojekt. Butiken finns inte på riktigt och inga varor skickas.
        </p>
      </div>
    </footer>
  );
}
