import { describe, expect, it } from 'vitest';
import { addItem, FREE_SHIPPING_FROM, lineKey, MAX_QTY, priceCart, sanitizeCart, setQty, type CartItem } from '@/lib/cart';
import { getProduct } from '@/lib/catalog';

const huila500: CartItem = { slug: 'huila-el-mirador', size: '500g', grind: 'hela', qty: 1 };
const kvarn: CartItem = { slug: 'handkvarn-precis', qty: 1 };

describe('ändra varukorgen', () => {
  it('slår ihop samma variant men håller isär olika malning', () => {
    let items = addItem([], huila500);
    items = addItem(items, { ...huila500, qty: 2 });
    items = addItem(items, { ...huila500, grind: 'filter' });
    expect(items).toHaveLength(2);
    expect(items[0].qty).toBe(3);
  });

  it('begränsar antalet till MAX_QTY', () => {
    const items = addItem([], { ...huila500, qty: 999 });
    expect(items[0].qty).toBe(MAX_QTY);
  });

  it('tar bort raden när antalet blir 0', () => {
    const items = setQty([huila500], lineKey(huila500), 0);
    expect(items).toEqual([]);
  });

  it('slänger rader som inte finns i katalogen eller saknar val', () => {
    const items = sanitizeCart([
      huila500,
      { slug: 'finns-inte', qty: 1 },
      { slug: 'huila-el-mirador', qty: 1 },
      { slug: 'huila-el-mirador', size: '500g', grind: 'hela', qty: 1.5 },
      'skräp',
      null,
    ]);
    expect(items).toEqual([huila500]);
  });

  it('ger tom varukorg för ogiltig data', () => {
    expect(sanitizeCart('inte en lista')).toEqual([]);
    expect(sanitizeCart({ slug: 'huila-el-mirador' })).toEqual([]);
  });
});

describe('priceCart', () => {
  it('använder storlekens pris', () => {
    const t = priceCart([{ ...huila500, qty: 2 }]);
    expect(t.subtotal).toBe(2 * 25900);
    expect(t.itemCount).toBe(2);
  });

  it('räknar moms per momssats: 12 % på kaffe, 25 % på utrustning och frakt', () => {
    const kvarnPris = getProduct('handkvarn-precis')!.price;
    const t = priceCart([huila500, kvarn], { shipping: 'express' });
    expect(t.vat).toEqual([
      { rate: 12, amount: Math.round((25900 * 12) / 112) },
      { rate: 25, amount: Math.round((kvarnPris * 25) / 125) + Math.round((12900 * 25) / 125) },
    ]);
    expect(t.total).toBe(25900 + kvarnPris + 12900);
  });

  it('drar rabattkoden per rad och tar hänsyn till den i momsen', () => {
    const t = priceCart([huila500], { discountCode: ' valkommen10 ' });
    expect(t.discountCode).toBe('VALKOMMEN10');
    expect(t.discount).toBe(2590);
    expect(t.total).toBe(25900 - 2590);
    expect(t.vat[0].amount).toBe(Math.round(((25900 - 2590) * 12) / 112));
  });

  it('ignorerar okända rabattkoder', () => {
    const t = priceCart([huila500], { discountCode: 'GRATIS' });
    expect(t.discount).toBe(0);
    expect(t.discountCode).toBeNull();
  });

  it('ger fri frakt till ombud från gränsen, räknat efter rabatt', () => {
    const tvaPasar = [{ ...huila500, qty: 2 }]; // 518 kr
    expect(priceCart(tvaPasar, { shipping: 'ombud' }).shipping).toBe(0);
    expect(priceCart(tvaPasar, { shipping: 'hem' }).shipping).toBe(7900);
    // Med 10 % rabatt blir varorna 466,20 kr, alltså under gränsen.
    const medRabatt = priceCart(tvaPasar, { shipping: 'ombud', discountCode: 'VALKOMMEN10' });
    expect(medRabatt.shipping).toBe(4900);
    expect(medRabatt.freeShippingLeft).toBe(FREE_SHIPPING_FROM - (51800 - 5180));
  });

  it('tar ingen frakt för en tom varukorg', () => {
    const t = priceCart([], { shipping: 'express' });
    expect(t.total).toBe(0);
    expect(t.vat).toEqual([]);
  });
});
