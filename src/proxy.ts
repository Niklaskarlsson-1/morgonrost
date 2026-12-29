import { NextResponse, type NextRequest } from 'next/server';
import { getProduct } from './lib/catalog';

/**
 * Produktsidor strömmas, så när sidan själv märker att produkten saknas har
 * statuskoden redan skickats. Här kontrolleras det innan renderingen, så att
 * sökmotorer får en riktig 404 för produkter som inte finns.
 */
export function proxy(request: NextRequest) {
  // Slugarna är bara a–z, siffror och bindestreck, så adressen behöver aldrig avkodas.
  const slug = request.nextUrl.pathname.split('/')[2] ?? '';
  if (!getProduct(slug)) {
    return NextResponse.rewrite(new URL('/produkten-finns-inte', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: '/produkt/:slug',
};
