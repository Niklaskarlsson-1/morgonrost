import Image from 'next/image';
import type { Product } from '@/lib/catalog';

export type ImageView = 'front' | 'back' | 'beans';

/** Produktbild. Bilderna är 3D-renderingar som görs i Blender, se scripts/bilder. */
export function ProductImage({
  product,
  view = 'front',
  sizes = '96px',
  className = '',
  decorative = false,
  eager = false,
}: {
  product: Product;
  view?: ImageView;
  /** Hur bred bilden är på skärmen, så att webbläsaren kan välja rätt fil. */
  sizes?: string;
  className?: string;
  /** Sätt när namnet redan står bredvid bilden, så att skärmläsare inte läser det två gånger. */
  decorative?: boolean;
  /** Sätt på bilder som syns direkt när sidan öppnas. */
  eager?: boolean;
}) {
  return (
    <Image
      src={view === 'beans' ? `bonor-${product.roast}` : `${product.slug}-${view}`}
      alt={decorative ? '' : imageLabel(product, view)}
      width={960}
      height={960}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      className={`bg-mist object-cover dark:brightness-90 ${className}`}
    />
  );
}

export function imageLabel(product: Product, view: ImageView): string {
  if (view === 'beans') return `Rostade bönor av ${product.name}`;
  if (view === 'back') return `Baksidan av påsen ${product.name}`;
  return product.roast ? `Kaffepåse ${product.name}` : product.name;
}

/** Vilka bilder produktsidan visar i galleriet. */
export function imageViews(product: Product): ImageView[] {
  return product.roast ? ['front', 'back', 'beans'] : ['front'];
}
