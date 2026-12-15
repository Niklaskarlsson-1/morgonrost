'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type ReactNode } from 'react';

/**
 * Filtren är ett vanligt GET-formulär med riktiga kryssrutor och radioknappar,
 * så de fungerar även utan JavaScript (då via knappen). Med JavaScript
 * uppdateras listan direkt när något ändras, och URL:en hålls kort och läsbar.
 */
export function FilterForm({ children, activeCount }: { children: ReactNode; activeCount: number }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function apply() {
    const data = new FormData(form.current!);
    const grouped = new Map<string, string[]>();
    for (const [key, value] of data) {
      if (typeof value !== 'string' || !value || (key === 'sort' && value === 'populart')) continue;
      grouped.set(key, [...(grouped.get(key) ?? []), value]);
    }
    const params = new URLSearchParams([...grouped].map(([k, v]) => [k, v.join(',')]));
    const query = params.toString();
    startTransition(() => router.push(`/produkter${query ? `?${query}` : ''}`, { scroll: false }));
  }

  return (
    <div>
      <button
        type="button"
        className="btn-ghost w-full lg:hidden"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
          <path d="M3 5h14M6 10h8M8.5 15h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        Filtrera{activeCount > 0 && ` (${activeCount})`}
      </button>
      <form
        ref={form}
        id="filters"
        method="get"
        action="/produkter"
        aria-label="Filter"
        aria-busy={pending}
        className={`${open ? 'mt-4 block' : 'hidden'} transition-opacity lg:mt-0 lg:block ${pending ? 'opacity-60' : ''}`}
        onChange={apply}
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        {children}
        <noscript>
          <button type="submit" className="btn-primary mt-4 w-full">
            Visa produkter
          </button>
        </noscript>
      </form>
    </div>
  );
}

/** Sorteringsmenyn hör till filterformuläret via form-attributet, fast den står ovanför listan. */
export function SortSelect({ value, options }: { value: string; options: { id: string; label: string }[] }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Sortera</span>
      <select
        name="sort"
        form="filters"
        defaultValue={value}
        key={value}
        className="rounded-[2px] border border-line bg-white py-2 pr-8 pl-3 text-sm font-medium focus:border-espresso focus:outline-none"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
