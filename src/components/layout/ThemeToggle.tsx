'use client';

import { THEME_KEY } from '@/lib/theme';

/** Byter mellan ljust och mörkt. Den som inte har valt själv följer datorns inställning. */
function toggleTheme() {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const next = (root.dataset.theme ?? system) === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    if (next === system) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, next);
  } catch {
    // Blockerad lagring: valet gäller då bara tills sidan laddas om.
  }
}

/** Båda ikonerna finns i sidan och CSS visar rätt en, så servern behöver inte veta vilket läge som gäller. */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-md p-2 hover:bg-mist"
      aria-label="Byt mellan ljust och mörkt läge"
      title="Byt mellan ljust och mörkt läge"
    >
      <svg viewBox="0 0 24 24" className="size-5 dark:hidden" aria-hidden>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 24 24" className="hidden size-5 dark:block" aria-hidden>
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" fill="none" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}
