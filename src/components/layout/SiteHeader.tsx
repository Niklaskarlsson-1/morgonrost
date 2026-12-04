import Link from 'next/link';
import { Suspense } from 'react';
import { getCurrentUser } from '@/lib/auth';
import { CartButton } from './CartButton';
import { MobileNav } from './MobileNav';
import { NAV_LINKS } from './nav';
import { SearchBox } from './SearchBox';

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/75">
      <div className="bg-espresso py-2 text-center text-xs font-medium text-cream sm:text-sm">
        Fri frakt till ombud över 499 kr · Nyrostat varje tisdag
      </div>
      <div className="container-page flex h-16 items-center gap-3 lg:h-[72px] lg:gap-6">
        <MobileNav />
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight sm:text-2xl">
          <Logo />
          Morgonrost
        </Link>
        <nav aria-label="Huvudmeny" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-full px-3 py-2 text-sm font-medium hover:bg-sand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SearchBox className="ml-auto hidden w-full max-w-xs md:block xl:max-w-sm" />
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Suspense fallback={<AccountLinkView signedIn={false} />}>
            <AccountLink />
          </Suspense>
          <CartButton />
        </div>
      </div>
    </header>
  );
}

async function AccountLink() {
  const user = await getCurrentUser();
  return <AccountLinkView signedIn={Boolean(user)} name={user?.name.split(' ')[0]} />;
}

function AccountLinkView({ signedIn, name }: { signedIn: boolean; name?: string }) {
  return (
    <Link
      href={signedIn ? '/mina-sidor' : '/logga-in'}
      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium hover:bg-sand"
      aria-label={signedIn ? 'Mina sidor' : 'Logga in'}
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" fill="none" />
        <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      <span className="hidden sm:inline">{signedIn ? (name ?? 'Mina sidor') : 'Logga in'}</span>
    </Link>
  );
}

export function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="16" fill="#a94a22" />
      <ellipse cx="16" cy="16" rx="7" ry="10" fill="#fffdf9" transform="rotate(30 16 16)" />
      <path d="M12.5 8.5 Q19 16 19.5 23.5" stroke="#a94a22" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
