'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { CloseIcon } from '../cart/CartDrawer';
import { NAV_LINKS } from './nav';
import { SearchBox } from './SearchBox';

/** Meny för mobil, som en panel från vänster. <dialog> sköter fokus och Escape. */
export function MobileNav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        className="rounded-[2px] p-2 hover:bg-sand lg:hidden"
        aria-label="Öppna menyn"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label="Meny"
        className="fixed inset-y-0 left-0 m-0 h-full max-h-none w-[85%] max-w-sm bg-paper p-0 text-espresso backdrop:bg-espresso/40"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-display text-xl font-semibold">Morgonrost</span>
          <button type="button" onClick={close} className="rounded-[2px] p-2 hover:bg-sand" aria-label="Stäng menyn">
            <CloseIcon />
          </button>
        </div>
        <div className="p-5">
          <SearchBox onNavigate={close} />
          <nav aria-label="Kategorier" className="mt-6">
            <ul className="space-y-1">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={close} className="block rounded-[2px] px-3 py-3 text-lg font-medium hover:bg-sand">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/mina-sidor" onClick={close} className="block rounded-[2px] px-3 py-3 text-lg font-medium hover:bg-sand">
                  Mina sidor
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
