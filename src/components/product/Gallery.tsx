'use client';

import { useState } from 'react';
import type { Product } from '@/lib/catalog';
import { imageLabel, imageViews, ProductImage } from '../ProductImage';

/** Bildgalleri med miniatyrer. */
export function Gallery({ product }: { product: Product }) {
  const views = imageViews(product);
  const [current, setCurrent] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {views.length > 1 && (
        <ul className="flex gap-3 md:flex-col" aria-label="Produktbilder">
          {views.map((v, i) => (
            <li key={v}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-pressed={i === current}
                aria-label={`Visa bild ${i + 1} av ${views.length}: ${imageLabel(product, v)}`}
                className="block overflow-hidden rounded-md border-2 border-transparent transition aria-pressed:border-ink"
              >
                <ProductImage product={product} view={v} decorative sizes="80px" className="size-16 md:size-20" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex-1 overflow-hidden rounded-lg">
        <ProductImage key={views[current]} product={product} view={views[current]} eager sizes="(min-width: 1024px) 600px, 100vw" className="aspect-square w-full" />
      </div>
    </div>
  );
}
