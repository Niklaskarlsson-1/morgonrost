import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import { CartDrawerProvider } from '@/components/cart/CartDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SITE_URL } from '@/lib/site';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

const archivo = Archivo({ variable: '--font-archivo', subsets: ['latin'], display: 'swap', axes: ['wdth'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Morgonrost – nyrostat kaffe online', template: '%s | Morgonrost' },
  description:
    'Kaffe som rostas varje tisdag. Bryggkaffe, espresso och utrustning med fri frakt till ombud över 499 kr.',
  openGraph: { siteName: 'Morgonrost', locale: 'sv_SE', type: 'website' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="sv" className={`${archivo.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only-focusable fixed top-2 left-2 z-50 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-surface"
        >
          Hoppa till innehållet
        </a>
        <CartDrawerProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </CartDrawerProvider>
      </body>
    </html>
  );
}
