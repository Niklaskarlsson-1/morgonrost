'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { fromPrice, PRODUCTS } from '@/lib/catalog';
import { suggest } from '@/lib/filters';
import { formatPrice } from '@/lib/money';
import { ProductImage } from '../ProductImage';

/**
 * Sökruta med förslag medan man skriver, byggd enligt WAI-ARIA:s mönster för
 * combobox: piltangenter väljer förslag, Enter öppnar och Escape stänger.
 */
export function SearchBox({ className = '', autoFocus = false, onNavigate }: { className?: string; autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-list`;
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const results = suggest(PRODUCTS, q);
  const showList = open && q.trim().length > 0;

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    onNavigate?.();
    router.push(href);
  }

  function submit() {
    const query = q.trim();
    if (active >= 0 && results[active]) go(`/produkt/${results[active].slug}`);
    else if (query) go(`/produkter?q=${encodeURIComponent(query)}`);
  }

  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor={`${id}-input`} className="sr-only">
        Sök produkter
      </label>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden>
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        ref={input}
        id={`${id}-input`}
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${id}-opt-${active}` : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        enterKeyHint="search"
        placeholder="Sök kaffe, ursprung eller smak…"
        className="w-full rounded-[2px] border border-line bg-white py-2.5 pr-4 pl-10 text-sm placeholder:text-muted/80 focus:border-espresso focus:outline-none focus:ring-2 focus:ring-espresso/15"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, -1));
          } else if (e.key === 'Escape') {
            setOpen(false);
            setActive(-1);
          }
        }}
      />
      {showList && (
        <div className="absolute top-full right-0 left-0 z-40 mt-2 overflow-hidden rounded-[2px] border border-line bg-paper shadow-[var(--shadow-pop)] animate-rise">
          {results.length > 0 ? (
            <ul id={listId} role="listbox" aria-label="Sökförslag">
              {results.map((p, i) => (
                <li
                  key={p.slug}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${i === active ? 'bg-sand' : 'hover:bg-sand/60'}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(`/produkt/${p.slug}`)}
                  onMouseEnter={() => setActive(i)}
                >
                  <ProductImage product={p} className="size-10 shrink-0 rounded-[2px]" decorative />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.name}</span>
                    <span className="block truncate text-xs text-muted">{p.origin ?? p.short}</span>
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(fromPrice(p))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p id={listId} className="px-4 py-3 text-sm text-muted">
              Inga produkter matchar ”{q.trim()}”.
            </p>
          )}
          <Link
            href={`/produkter?q=${encodeURIComponent(q.trim())}`}
            className="block border-t border-line px-4 py-2.5 text-sm font-medium text-accent hover:bg-sand/60"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
          >
            Visa alla resultat för ”{q.trim()}”
          </Link>
        </div>
      )}
    </form>
  );
}
