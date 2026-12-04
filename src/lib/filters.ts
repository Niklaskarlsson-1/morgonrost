/**
 * Filter, sökning, sortering och sidindelning för produktlistan. Alla val
 * ligger i URL:en (?kategori=kaffe&rost=ljus&sort=pris-stigande), så att en
 * filtrerad lista kan delas, bokmärkas och fungerar med bakåtknappen.
 */
import {
  averageRating,
  CATEGORIES,
  categoryLabel,
  fromPrice,
  ORIGINS,
  ROASTS,
  type CategoryId,
  type Product,
  type Roast,
} from './catalog';

export type SortId = 'populart' | 'nyheter' | 'pris-stigande' | 'pris-fallande' | 'betyg' | 'namn';

export const SORTS: { id: SortId; label: string }[] = [
  { id: 'populart', label: 'Populärast' },
  { id: 'nyheter', label: 'Nyheter' },
  { id: 'pris-stigande', label: 'Pris, lägst först' },
  { id: 'pris-fallande', label: 'Pris, högst först' },
  { id: 'betyg', label: 'Bäst betyg' },
  { id: 'namn', label: 'Namn A–Ö' },
];

export const PER_PAGE = 12;

/** Steg i prisfiltret, i kronor. */
export const PRICE_STEPS = [150, 300, 500, 1000];

export interface Filters {
  q: string;
  category: CategoryId | null;
  roasts: Roast[];
  origins: string[];
  maxPrice: number | null;
  onSale: boolean;
  sort: SortId;
  page: number;
}

export const DEFAULT_FILTERS: Filters = {
  q: '',
  category: null,
  roasts: [],
  origins: [],
  maxPrice: null,
  onSale: false,
  sort: 'populart',
  page: 1,
};

type SearchParams = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : v.split(','));
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Läser filtren från URL:en. Okända värden ignoreras i stället för att ge fel. */
export function parseFilters(sp: SearchParams): Filters {
  const category = first(sp.kategori);
  const sort = first(sp.sort);
  const maxPrice = Number(first(sp.maxpris));
  const page = Number(first(sp.sida));
  return {
    q: (first(sp.q) ?? '').trim().slice(0, 80),
    category: CATEGORIES.some((c) => c.id === category) ? (category as CategoryId) : null,
    roasts: list(sp.rost).filter((r): r is Roast => ROASTS.some((x) => x.id === r)),
    origins: list(sp.ursprung).filter((o) => ORIGINS.includes(o)),
    maxPrice: PRICE_STEPS.includes(maxPrice) ? maxPrice : null,
    onSale: first(sp.rea) === '1',
    sort: SORTS.some((s) => s.id === sort) ? (sort as SortId) : 'populart',
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** Bygger en query-sträng med ändringar. Standardvärden lämnas utanför så att URL:en hålls kort. */
export function filtersToQuery(f: Filters, changes: Partial<Filters> = {}): string {
  // Ändras något annat än sidan börjar man om på sida 1.
  const next: Filters = { ...f, ...changes, page: 'page' in changes ? (changes.page ?? 1) : 1 };
  const params = new URLSearchParams();
  if (next.q) params.set('q', next.q);
  if (next.category) params.set('kategori', next.category);
  if (next.roasts.length) params.set('rost', next.roasts.join(','));
  if (next.origins.length) params.set('ursprung', next.origins.join(','));
  if (next.maxPrice) params.set('maxpris', String(next.maxPrice));
  if (next.onSale) params.set('rea', '1');
  if (next.sort !== 'populart') params.set('sort', next.sort);
  if (next.page > 1) params.set('sida', String(next.page));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function toggle<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}

export function isOnSale(p: Product): boolean {
  return p.compareAt !== undefined || Boolean(p.sizes?.some((s) => s.compareAt !== undefined));
}

// --- Sökning ----------------------------------------------------------------

/** Gemener och utan accenter, men å, ä och ö behålls eftersom de är egna bokstäver på svenska. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[åäö]/g, (c) => ({ å: '\u0001', ä: '\u0002', ö: '\u0003' })[c]!)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0001\u0002\u0003]/g, (c) => ({ '\u0001': 'å', '\u0002': 'ä', '\u0003': 'ö' })[c]!);
}

/**
 * Poäng för hur väl en produkt matchar sökningen, 0 om den inte matchar.
 * Alla ord i sökningen måste finnas någonstans; träffar i namnet väger tyngst.
 */
export function searchScore(p: Product, query: string): number {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return 1;
  const name = normalize(p.name);
  const rest = normalize(
    [p.origin, p.region, p.process, ...(p.notes ?? []), categoryLabel(p.category), p.short].filter(Boolean).join(' ')
  );
  let score = 0;
  for (const w of words) {
    if (name.startsWith(w) || name.includes(` ${w}`)) score += 10;
    else if (name.includes(w)) score += 6;
    else if (rest.includes(w)) score += 2;
    else return 0;
  }
  return score;
}

// --- Filtrering och sortering ----------------------------------------------

type Facet = 'category' | 'roasts' | 'origins' | 'maxPrice' | 'onSale';

function matches(p: Product, f: Filters, skip?: Facet): boolean {
  if (f.q && searchScore(p, f.q) === 0) return false;
  if (skip !== 'category' && f.category && p.category !== f.category) return false;
  if (skip !== 'roasts' && f.roasts.length && (!p.roast || !f.roasts.includes(p.roast))) return false;
  if (skip !== 'origins' && f.origins.length && (!p.origin || !f.origins.includes(p.origin))) return false;
  if (skip !== 'maxPrice' && f.maxPrice && fromPrice(p) > f.maxPrice * 100) return false;
  if (skip !== 'onSale' && f.onSale && !isOnSale(p)) return false;
  return true;
}

function compare(sort: SortId, q: string) {
  return (a: Product, b: Product): number => {
    // Med en sökning och standardsortering hamnar bästa träffen först.
    if (q && sort === 'populart') {
      const diff = searchScore(b, q) - searchScore(a, q);
      if (diff) return diff;
    }
    switch (sort) {
      case 'nyheter':
        return b.addedAt.localeCompare(a.addedAt);
      case 'pris-stigande':
        return fromPrice(a) - fromPrice(b) || a.name.localeCompare(b.name, 'sv');
      case 'pris-fallande':
        return fromPrice(b) - fromPrice(a) || a.name.localeCompare(b.name, 'sv');
      case 'betyg':
        return (averageRating(b) ?? 0) - (averageRating(a) ?? 0) || b.reviews.length - a.reviews.length;
      case 'namn':
        return a.name.localeCompare(b.name, 'sv');
      default:
        return b.popularity - a.popularity;
    }
  };
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
  /** Antal träffar per val, räknat med alla andra filter, så att man ser vad ett val ger. */
  counts: {
    categories: Record<string, number>;
    roasts: Record<string, number>;
    origins: Record<string, number>;
    onSale: number;
  };
}

function countBy(products: Product[], key: (p: Product) => string | undefined): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of products) {
    const k = key(p);
    if (k) counts[k] = (counts[k] ?? 0) + 1;
  }
  return counts;
}

export function queryProducts(products: Product[], f: Filters): ProductPage {
  const matching = products.filter((p) => matches(p, f)).sort(compare(f.sort, f.q));
  const pageCount = Math.max(1, Math.ceil(matching.length / PER_PAGE));
  const page = Math.min(f.page, pageCount);
  return {
    items: matching.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    total: matching.length,
    page,
    pageCount,
    counts: {
      categories: countBy(products.filter((p) => matches(p, f, 'category')), (p) => p.category),
      roasts: countBy(products.filter((p) => matches(p, f, 'roasts')), (p) => p.roast),
      origins: countBy(products.filter((p) => matches(p, f, 'origins')), (p) => p.origin),
      onSale: products.filter((p) => matches(p, f, 'onSale') && isOnSale(p)).length,
    },
  };
}

/** Förslag i sökrutan: de bästa träffarna på namn, ursprung och smak. */
export function suggest(products: Product[], q: string, limit = 6): Product[] {
  if (!q.trim()) return [];
  return products
    .map((p) => ({ p, score: searchScore(p, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.popularity - a.p.popularity)
    .slice(0, limit)
    .map((x) => x.p);
}
