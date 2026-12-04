import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import { CartDrawerProvider } from '@/components/cart/CartDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SITE_URL } from '@/lib/site';
import './globals.css';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' });
const fraunces = Fraunces({ variable: '--font-fraunces', subsets: ['latin'], display: 'swap', axes: ['opsz'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Morgonrost – nyrostat kaffe online', template: '%s | Morgonrost' },
  description:
    'Specialkaffe rostat varje vecka. Bryggkaffe, espresso och utrustning med fri frakt till ombud över 499 kr.',
  openGraph: { siteName: 'Morgonrost', locale: 'sv_SE', type: 'website' },
};

export const viewport: Viewport = {
  themeColor: '#2a1d15',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="sv" className={`${inter.variable} ${fraunces.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only-focusable fixed top-2 left-2 z-50 rounded-full bg-espresso px-4 py-2 text-sm font-semibold text-cream"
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
