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
    <footer className="no-print mt-24 bg-footer text-white [&_a:focus-visible]:outline-sky">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-md:col-span-2">
          <p className="text-2xl font-extrabold tracking-tight [font-stretch:112%]">Morgonrost</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
            Ett påhittat rosteri i Gamlestaden, Göteborg.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-base text-white">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/75 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <p className="container-page py-5 text-xs text-white/65">
          Morgonrost är ett portfolioprojekt. Butiken finns inte på riktigt och inga varor skickas.
        </p>
      </div>
    </footer>
  );
}
