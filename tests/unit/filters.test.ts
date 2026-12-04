import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '@/lib/catalog';
import { DEFAULT_FILTERS, filtersToQuery, isOnSale, normalize, parseFilters, queryProducts, suggest } from '@/lib/filters';

describe('parseFilters', () => {
  it('läser både upprepade och kommaseparerade värden', () => {
    expect(parseFilters({ rost: ['ljus', 'mork'] }).roasts).toEqual(['ljus', 'mork']);
    expect(parseFilters({ rost: 'ljus,mork' }).roasts).toEqual(['ljus', 'mork']);
  });

  it('ignorerar okända värden i stället för att krascha', () => {
    const f = parseFilters({ kategori: 'bilar', sort: 'slumpa', sida: '-3', maxpris: 'mycket' });
    expect(f).toEqual(DEFAULT_FILTERS);
  });

  it('går fram och tillbaka mellan filter och URL', () => {
    const f = parseFilters({ kategori: 'kaffe', rost: 'ljus', sort: 'pris-stigande', q: 'etiopien' });
    expect(parseFilters(Object.fromEntries(new URLSearchParams(filtersToQuery(f))))).toEqual(f);
  });

  it('lämnar standardvärden utanför URL:en', () => {
    expect(filtersToQuery(DEFAULT_FILTERS)).toBe('');
  });
});

describe('queryProducts', () => {
  it('filtrerar på kategori och räknar fasetter', () => {
    const page = queryProducts(PRODUCTS, parseFilters({ kategori: 'espresso' }));
    expect(page.items.every((p) => p.category === 'espresso')).toBe(true);
    expect(page.total).toBe(PRODUCTS.filter((p) => p.category === 'espresso').length);
  });

  it('visar bara reavaror med rea=1', () => {
    const page = queryProducts(PRODUCTS, parseFilters({ rea: '1' }));
    expect(page.total).toBeGreaterThan(0);
    expect(page.items.every(isOnSale)).toBe(true);
  });

  it('sorterar på pris', () => {
    const page = queryProducts(PRODUCTS, parseFilters({ sort: 'pris-stigande' }));
    const prices = page.items.map((p) => p.sizes?.[0].price ?? p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe('sökning', () => {
  it('tar bort accenter men behåller å, ä och ö', () => {
    expect(normalize('Café CRÈME')).toBe('cafe creme');
    expect(normalize('Rött Äpple Å')).toBe('rött äpple å');
  });

  it('hittar kaffe på ursprung, även i blandningar', () => {
    const hits = suggest(PRODUCTS, 'ETIOPIEN');
    expect(hits.length).toBeGreaterThan(1);
    expect(hits[0].origin).toBe('Etiopien');
    expect(hits.every((p) => `${p.origin} ${p.region}`.includes('Etiopien'))).toBe(true);
  });

  it('kräver att alla ord matchar', () => {
    expect(suggest(PRODUCTS, 'etiopien presskanna-finns-inte')).toEqual([]);
  });

  it('ger inga förslag för en tom sökning', () => {
    expect(suggest(PRODUCTS, '   ')).toEqual([]);
  });
});
