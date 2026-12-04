/**
 * Produktkatalogen. I en riktig butik skulle den komma från ett headless CMS
 * eller ett PIM-system; här ligger den i koden så att produktsidorna kan
 * förrenderas helt. Lagersaldo och ordrar ligger i databasen.
 *
 * Alla priser är i öre och inklusive moms.
 */

export type CategoryId = 'kaffe' | 'espresso' | 'utrustning' | 'tillbehor';
export type Roast = 'ljus' | 'mellan' | 'mork';
export type Badge = 'nyhet' | 'bastsaljare' | 'rea';

export interface Option {
  id: string;
  label: string;
  /** Pris för just den här storleken. Saknas för val som inte påverkar priset. */
  price?: number;
  /** Ordinarie pris när storleken är på rea. */
  compareAt?: number;
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface BagStyle {
  /** Påsens färg. */
  bag: string;
  /** Etikettens färg. */
  label: string;
  /** Färg på text och mönster. */
  ink: string;
}

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  /** Pris för produkter utan storlekar, i öre. */
  price: number;
  compareAt?: number;
  short: string;
  description: string;
  origin?: string;
  region?: string;
  process?: string;
  altitude?: string;
  roast?: Roast;
  notes?: string[];
  sizes?: Option[];
  grinds?: Option[];
  badges?: Badge[];
  /** Momssats: 12 % för livsmedel, 25 % för övrigt. */
  vatRate: 12 | 25;
  /** Används för att sortera på "populärast". Högre är mer sålt. */
  popularity: number;
  addedAt: string;
  style: BagStyle;
  /** Vilken bild som ritas för utrustning och tillbehör. */
  illustration?: 'press' | 'dripper' | 'grinder' | 'kettle' | 'mug' | 'filters' | 'scale' | 'giftcard';
  reviews: Review[];
}

export const CATEGORIES: { id: CategoryId; label: string; description: string }[] = [
  { id: 'kaffe', label: 'Bryggkaffe', description: 'Ljust och mellanrostat för filter, presskanna och pour over.' },
  { id: 'espresso', label: 'Espresso', description: 'Rostat för espresso, mjölkdrinkar och mokabryggare.' },
  { id: 'utrustning', label: 'Utrustning', description: 'Bryggare, kvarnar och vattenkokare.' },
  { id: 'tillbehor', label: 'Tillbehör', description: 'Filter, muggar, vågar och presentkort.' },
];

export const ROASTS: { id: Roast; label: string }[] = [
  { id: 'ljus', label: 'Ljusrost' },
  { id: 'mellan', label: 'Mellanrost' },
  { id: 'mork', label: 'Mörkrost' },
];

export const BADGE_LABELS: Record<Badge, string> = {
  nyhet: 'Nyhet',
  bastsaljare: 'Bästsäljare',
  rea: 'Rea',
};

const COFFEE_SIZES = (p250: number, p500: number, p1000: number): Option[] => [
  { id: '250g', label: '250 g', price: p250 },
  { id: '500g', label: '500 g', price: p500 },
  { id: '1kg', label: '1 kg', price: p1000 },
];

const FILTER_GRINDS: Option[] = [
  { id: 'hela', label: 'Hela bönor' },
  { id: 'filter', label: 'Bryggmalet' },
  { id: 'press', label: 'Grovmalet (presskanna)' },
];

const ESPRESSO_GRINDS: Option[] = [
  { id: 'hela', label: 'Hela bönor' },
  { id: 'espresso', label: 'Espressomalet' },
  { id: 'moka', label: 'Mokamalet' },
];

const kr = (n: number) => n * 100;

export const PRODUCTS: Product[] = [
  {
    slug: 'yirgacheffe-kochere',
    name: 'Yirgacheffe Kochere',
    category: 'kaffe',
    price: kr(149),
    short: 'Blommigt och ljust med toner av jasmin och citron.',
    description:
      'Tvättat kaffe från småbönder i Kochere, högt upp i södra Etiopien. Bönorna torkas på upphöjda bäddar, vilket ger en ren och tekänslig kopp. Vårt mest sålda bryggkaffe och en bra start för den som vill prova ljusrostat.',
    origin: 'Etiopien',
    region: 'Kochere, Yirgacheffe',
    process: 'Tvättad',
    altitude: '1 900–2 100 m',
    roast: 'ljus',
    notes: ['Jasmin', 'Citron', 'Bergamott'],
    sizes: COFFEE_SIZES(kr(149), kr(279), kr(519)),
    grinds: FILTER_GRINDS,
    badges: ['bastsaljare'],
    vatRate: 12,
    popularity: 98,
    addedAt: '2026-03-02',
    style: { bag: '#f2d7a6', label: '#fffaf0', ink: '#7a3b1d' },
    reviews: [
      { author: 'Sara L.', rating: 5, date: '2026-10-12', text: 'Smakar som te och blommor. Har köpt tre gånger nu.' },
      { author: 'Jonas', rating: 5, date: '2026-09-03', text: 'Perfekt i V60. Ljust men inte surt.' },
      { author: 'Mira', rating: 4, date: '2026-07-21', text: 'Gott, men lite för ljust för min smak i presskanna.' },
    ],
  },
  {
    slug: 'huila-el-mirador',
    name: 'Huila El Mirador',
    category: 'kaffe',
    price: kr(139),
    short: 'Rund och söt med karamell, röda äpplen och mjölkchoklad.',
    description:
      'Från kooperativet El Mirador i Huila, Colombia. Ett balanserat kaffe som passar i allt från bryggare till presskanna, och som smakar lika bra med lite mjölk.',
    origin: 'Colombia',
    region: 'Huila',
    process: 'Tvättad',
    altitude: '1 600–1 800 m',
    roast: 'mellan',
    notes: ['Karamell', 'Rött äpple', 'Mjölkchoklad'],
    sizes: COFFEE_SIZES(kr(139), kr(259), kr(479)),
    grinds: FILTER_GRINDS,
    badges: ['bastsaljare'],
    vatRate: 12,
    popularity: 95,
    addedAt: '2026-01-15',
    style: { bag: '#c96f4a', label: '#fff3e6', ink: '#5b2412' },
    reviews: [
      { author: 'Erik', rating: 5, date: '2026-11-02', text: 'Vardagskaffet hemma. Alla gillar det.' },
      { author: 'Linnea', rating: 4, date: '2026-08-17', text: 'Mjukt och gott, bra i bryggaren.' },
    ],
  },
  {
    slug: 'kirinyaga-karimikui',
    name: 'Kirinyaga Karimikui',
    category: 'kaffe',
    price: kr(169),
    short: 'Saftigt och komplext med svarta vinbär och grapefrukt.',
    description:
      'Klassiskt kenyanskt kaffe från tvättstationen Karimikui vid foten av Mount Kenya. Hög syra, mycket frukt och en lång eftersmak. För dig som gillar kaffe som smakar bär.',
    origin: 'Kenya',
    region: 'Kirinyaga',
    process: 'Tvättad',
    altitude: '1 700–1 900 m',
    roast: 'ljus',
    notes: ['Svarta vinbär', 'Grapefrukt', 'Rabarber'],
    sizes: COFFEE_SIZES(kr(169), kr(319), kr(599)),
    grinds: FILTER_GRINDS,
    vatRate: 12,
    popularity: 80,
    addedAt: '2026-05-20',
    style: { bag: '#5b3a6b', label: '#f6eefb', ink: '#3a1f47' },
    reviews: [
      { author: 'Hampus', rating: 5, date: '2026-10-30', text: 'Svarta vinbär på riktigt. Galet gott.' },
      { author: 'Petra', rating: 3, date: '2026-09-14', text: 'För syrligt för mig, men välgjort.' },
    ],
  },
  {
    slug: 'cerrado-fazenda-alegre',
    name: 'Cerrado Fazenda Alegre',
    category: 'kaffe',
    price: kr(119),
    compareAt: kr(139),
    short: 'Nötigt och chokladigt med låg syra. Snällt och mjukt.',
    description:
      'Naturligt processat kaffe från gården Alegre i Cerrado, Brasilien. Fylligt och sött med låg syra, som gör det lätt att tycka om. Just nu på rea.',
    origin: 'Brasilien',
    region: 'Cerrado Mineiro',
    process: 'Naturell',
    altitude: '1 100 m',
    roast: 'mellan',
    notes: ['Hasselnöt', 'Mörk choklad', 'Farinsocker'],
    sizes: [
      { id: '250g', label: '250 g', price: kr(119), compareAt: kr(139) },
      { id: '500g', label: '500 g', price: kr(219), compareAt: kr(259) },
      { id: '1kg', label: '1 kg', price: kr(399), compareAt: kr(479) },
    ],
    grinds: FILTER_GRINDS,
    badges: ['rea'],
    vatRate: 12,
    popularity: 88,
    addedAt: '2025-11-10',
    style: { bag: '#3f5c45', label: '#f1f6ee', ink: '#22352a' },
    reviews: [
      { author: 'Anders', rating: 4, date: '2026-10-05', text: 'Prisvärt och gott. Fungerar bra i bryggare på jobbet.' },
      { author: 'Klara', rating: 5, date: '2026-06-11', text: 'Mjukt och nötigt, precis som jag vill ha det.' },
    ],
  },
  {
    slug: 'huehuetenango-la-esperanza',
    name: 'Huehuetenango La Esperanza',
    category: 'kaffe',
    price: kr(155),
    short: 'Stenfrukt, honung och en mjuk kakaoton.',
    description:
      'Från familjen Villatoro på gården La Esperanza i Guatemalas högland. Sött och klart med persika och honung, och en lätt kakaoton när det svalnar.',
    origin: 'Guatemala',
    region: 'Huehuetenango',
    process: 'Tvättad',
    altitude: '1 750 m',
    roast: 'mellan',
    notes: ['Persika', 'Honung', 'Kakao'],
    sizes: COFFEE_SIZES(kr(155), kr(289), kr(539)),
    grinds: FILTER_GRINDS,
    badges: ['nyhet'],
    vatRate: 12,
    popularity: 64,
    addedAt: '2026-11-18',
    style: { bag: '#e3a33d', label: '#fff8e8', ink: '#6b3f0b' },
    reviews: [{ author: 'Oskar', rating: 5, date: '2026-11-25', text: 'Persika i koppen! Ny favorit.' }],
  },
  {
    slug: 'nyamasheke-gitesi',
    name: 'Nyamasheke Gitesi',
    category: 'kaffe',
    price: kr(165),
    short: 'Röda bär, tranbär och svart te.',
    description:
      'Kaffe från tvättstationen Gitesi vid Kivusjön i Rwanda. En ren och fruktig kopp med tranbär och en torr, teaktig avslutning.',
    origin: 'Rwanda',
    region: 'Nyamasheke',
    process: 'Tvättad',
    altitude: '1 800 m',
    roast: 'ljus',
    notes: ['Tranbär', 'Röda vinbär', 'Svart te'],
    sizes: COFFEE_SIZES(kr(165), kr(309), kr(579)),
    grinds: FILTER_GRINDS,
    badges: ['nyhet'],
    vatRate: 12,
    popularity: 52,
    addedAt: '2026-11-04',
    style: { bag: '#b8394a', label: '#fff0f2', ink: '#5c1520' },
    reviews: [],
  },
  {
    slug: 'sumatra-gayo',
    name: 'Sumatra Gayo',
    category: 'kaffe',
    price: kr(135),
    short: 'Mörkt och kryddigt med ceder, tobak och mörk choklad.',
    description:
      'Våtskalat kaffe från Gayo-höglandet på Sumatra. Tungt, jordigt och kryddigt med låg syra. Mörkrostat och perfekt i presskanna.',
    origin: 'Indonesien',
    region: 'Gayo, Aceh',
    process: 'Våtskalad',
    altitude: '1 400–1 600 m',
    roast: 'mork',
    notes: ['Ceder', 'Tobak', 'Mörk choklad'],
    sizes: COFFEE_SIZES(kr(135), kr(249), kr(459)),
    grinds: FILTER_GRINDS,
    vatRate: 12,
    popularity: 58,
    addedAt: '2025-09-01',
    style: { bag: '#2e2a27', label: '#efe7dc', ink: '#2e2a27' },
    reviews: [{ author: 'Magnus', rating: 4, date: '2026-04-09', text: 'Kraftigt och gott. Påminner om gammaldags mörkrost.' }],
  },
  {
    slug: 'morgonrost-husets',
    name: 'Husets Morgonrost',
    category: 'kaffe',
    price: kr(125),
    short: 'Vår egen blend. Choklad, nötter och en touch av bär.',
    description:
      'En blandning av Brasilien och Etiopien som vi rostar varje vecka. Gjord för att smaka gott varje morgon, oavsett hur du brygger.',
    origin: 'Blend',
    region: 'Brasilien och Etiopien',
    process: 'Naturell och tvättad',
    roast: 'mellan',
    notes: ['Mjölkchoklad', 'Mandel', 'Blåbär'],
    sizes: COFFEE_SIZES(kr(125), kr(235), kr(429)),
    grinds: FILTER_GRINDS,
    badges: ['bastsaljare'],
    vatRate: 12,
    popularity: 92,
    addedAt: '2025-06-01',
    style: { bag: '#1f3b57', label: '#fdf6ea', ink: '#1f3b57' },
    reviews: [
      { author: 'Emma', rating: 5, date: '2026-11-20', text: 'Det godaste "vanliga" kaffet jag druckit.' },
      { author: 'David', rating: 5, date: '2026-10-01', text: 'Prenumererar på den här. Alltid bra.' },
      { author: 'Nora', rating: 4, date: '2026-07-14', text: 'Gott och jämnt.' },
    ],
  },
  {
    slug: 'espresso-nattuggla',
    name: 'Espresso Nattuggla',
    category: 'espresso',
    price: kr(145),
    short: 'Klassisk espresso med mörk choklad, kola och hasselnöt.',
    description:
      'Vår mest sålda espresso. En blend av Brasilien och Colombia rostad lite mörkare för en fyllig kropp och söt crema. Fungerar utmärkt i cappuccino och latte.',
    origin: 'Blend',
    region: 'Brasilien och Colombia',
    process: 'Naturell och tvättad',
    roast: 'mork',
    notes: ['Mörk choklad', 'Kola', 'Hasselnöt'],
    sizes: COFFEE_SIZES(kr(145), kr(269), kr(499)),
    grinds: ESPRESSO_GRINDS,
    badges: ['bastsaljare'],
    vatRate: 12,
    popularity: 97,
    addedAt: '2025-04-12',
    style: { bag: '#141414', label: '#e9c46a', ink: '#141414' },
    reviews: [
      { author: 'Filip', rating: 5, date: '2026-11-11', text: 'Bästa espresso jag hittat för min Gaggia.' },
      { author: 'Ida', rating: 5, date: '2026-09-29', text: 'Fantastisk i flat white.' },
      { author: 'Hugo', rating: 4, date: '2026-05-03', text: 'Lätt att få till, förlåtande.' },
    ],
  },
  {
    slug: 'espresso-solsken',
    name: 'Espresso Solsken',
    category: 'espresso',
    price: kr(159),
    short: 'Ljus espresso med röda bär, apelsin och mjölkchoklad.',
    description:
      'En modern, ljusare espresso från Etiopien och Kenya. Livlig och fruktig som ren espresso, och smakar jordgubbsmjölk i en cortado.',
    origin: 'Blend',
    region: 'Etiopien och Kenya',
    process: 'Tvättad',
    roast: 'mellan',
    notes: ['Röda bär', 'Apelsin', 'Mjölkchoklad'],
    sizes: COFFEE_SIZES(kr(159), kr(299), kr(559)),
    grinds: ESPRESSO_GRINDS,
    vatRate: 12,
    popularity: 70,
    addedAt: '2026-02-20',
    style: { bag: '#f4b942', label: '#fffdf5', ink: '#7a4a00' },
    reviews: [{ author: 'Alice', rating: 4, date: '2026-08-08', text: 'Kul och fruktig, kräver lite justering av kvarnen.' }],
  },
  {
    slug: 'espresso-koffeinfri',
    name: 'Koffeinfri Espresso',
    category: 'espresso',
    price: kr(149),
    short: 'Koffeinfritt med vattenmetoden. Choklad och kanderad apelsin.',
    description:
      'Colombianskt kaffe som befriats från koffein med Swiss Water-metoden, helt utan kemikalier. Smakar som vanlig espresso, men du kan dricka det på kvällen.',
    origin: 'Colombia',
    region: 'Tolima',
    process: 'Tvättad, koffeinfri (vatten)',
    roast: 'mellan',
    notes: ['Choklad', 'Kanderad apelsin', 'Sirap'],
    sizes: COFFEE_SIZES(kr(149), kr(279), kr(519)),
    grinds: ESPRESSO_GRINDS,
    vatRate: 12,
    popularity: 45,
    addedAt: '2025-12-01',
    style: { bag: '#8aa1b1', label: '#f5f8fa', ink: '#2c3e4c' },
    reviews: [{ author: 'Lena', rating: 5, date: '2026-10-22', text: 'Äntligen en koffeinfri som smakar kaffe.' }],
  },
  {
    slug: 'presskanna-nord',
    name: 'Presskanna Nord 1 l',
    category: 'utrustning',
    price: kr(449),
    short: 'Presskanna i glas och rostfritt stål med dubbelt filter.',
    description:
      'En robust presskanna för fyra koppar. Det dubbla filtret håller sumpen borta från koppen, och glaset tål både diskmaskin och hett vatten.',
    vatRate: 25,
    popularity: 75,
    addedAt: '2025-08-15',
    style: { bag: '#d9d4cc', label: '#ffffff', ink: '#3b3631' },
    illustration: 'press',
    reviews: [{ author: 'Gustav', rating: 5, date: '2026-03-18', text: 'Stabil och lätt att diska. Inget slam i koppen.' }],
  },
  {
    slug: 'droppbryggare-v-02',
    name: 'Droppbryggare i keramik',
    category: 'utrustning',
    price: kr(299),
    short: 'Handgjord droppbryggare för pour over, 1–4 koppar.',
    description:
      'En droppbryggare i glaserad keramik från en verkstad i Småland. Spiralräfflorna ger ett jämnt flöde, och den håller värmen bra under bryggningen. Passar standardfilter storlek 02.',
    vatRate: 25,
    popularity: 72,
    addedAt: '2026-04-01',
    style: { bag: '#e8dccb', label: '#ffffff', ink: '#6b4f36' },
    illustration: 'dripper',
    badges: ['bastsaljare'],
    reviews: [
      { author: 'Maja', rating: 5, date: '2026-09-09', text: 'Så fin! Och kaffet blir jättegott.' },
      { author: 'Viktor', rating: 4, date: '2026-06-30', text: 'Fin, men lite tung.' },
    ],
  },
  {
    slug: 'handkvarn-precis',
    name: 'Handkvarn Precis',
    category: 'utrustning',
    price: kr(1295),
    compareAt: kr(1495),
    short: 'Handkvarn med stålkvarnar och 40 steg, från espresso till presskanna.',
    description:
      'En handkvarn med koniska kvarnar i rostfritt stål och 40 tydliga inställningar. Maler jämnt nog för espresso och tar 30 sekunder för en kopp bryggkaffe. Rymmer 25 gram.',
    vatRate: 25,
    popularity: 66,
    addedAt: '2026-01-30',
    style: { bag: '#3a3a3a', label: '#ffffff', ink: '#1d1d1d' },
    illustration: 'grinder',
    badges: ['rea'],
    reviews: [{ author: 'Johan', rating: 5, date: '2026-11-01', text: 'Bättre än min gamla elkvarn. Jämn malning.' }],
  },
  {
    slug: 'vattenkokare-svanhals',
    name: 'Vattenkokare med svanhals',
    category: 'utrustning',
    price: kr(895),
    short: 'Elkokare med temperaturval och smal pip för exakt hällning.',
    description:
      'En vattenkokare på 0,9 liter med svanhalspip och temperaturval i steg om en grad. Håller temperaturen i 30 minuter. Gör pour over enkelt.',
    vatRate: 25,
    popularity: 60,
    addedAt: '2026-10-10',
    style: { bag: '#2b2b2b', label: '#ffffff', ink: '#2b2b2b' },
    illustration: 'kettle',
    badges: ['nyhet'],
    reviews: [],
  },
  {
    slug: 'kaffevag-med-timer',
    name: 'Kaffevåg med timer',
    category: 'tillbehor',
    price: kr(349),
    short: 'Våg med 0,1 grams precision och inbyggd timer.',
    description:
      'Väg bönor och vatten och ta tid på bryggningen med samma våg. Laddas med USB-C och har en gummimatta som tål hett vatten.',
    vatRate: 25,
    popularity: 55,
    addedAt: '2025-10-20',
    style: { bag: '#1c1c1c', label: '#ffffff', ink: '#1c1c1c' },
    illustration: 'scale',
    reviews: [{ author: 'Tove', rating: 4, date: '2026-02-14', text: 'Gör exakt vad den ska.' }],
  },
  {
    slug: 'pappersfilter-02',
    name: 'Pappersfilter 02, 100 st',
    category: 'tillbehor',
    price: kr(59),
    short: 'Oblekta pappersfilter till droppbryggare storlek 02.',
    description: 'Oblekta filter i storlek 02 som passar vår droppbryggare och de flesta andra koniska bryggare. Skölj filtret med varmt vatten först.',
    vatRate: 25,
    popularity: 68,
    addedAt: '2025-05-05',
    style: { bag: '#e6d3b3', label: '#ffffff', ink: '#6b5030' },
    illustration: 'filters',
    reviews: [],
  },
  {
    slug: 'mugg-stengods',
    name: 'Mugg i stengods',
    category: 'tillbehor',
    price: kr(189),
    short: 'Handdrejad mugg på 30 cl med matt glasyr.',
    description: 'Varje mugg drejas för hand och blir lite unik. Rymmer 30 cl och tål diskmaskin.',
    vatRate: 25,
    popularity: 50,
    addedAt: '2026-09-01',
    style: { bag: '#9c6b4e', label: '#ffffff', ink: '#5a3a26' },
    illustration: 'mug',
    reviews: [{ author: 'Ebba', rating: 5, date: '2026-10-18', text: 'Så fin i handen.' }],
  },
  {
    slug: 'presentkort',
    name: 'Presentkort',
    category: 'tillbehor',
    price: kr(300),
    short: 'Ge bort gott kaffe. Gäller i ett år.',
    description: 'Ett digitalt presentkort som skickas via e-post och gäller på allt i butiken i ett år.',
    sizes: [
      { id: '300', label: '300 kr', price: kr(300) },
      { id: '500', label: '500 kr', price: kr(500) },
      { id: '1000', label: '1 000 kr', price: kr(1000) },
    ],
    vatRate: 25,
    popularity: 40,
    addedAt: '2025-11-25',
    style: { bag: '#c0622f', label: '#fff', ink: '#fff' },
    illustration: 'giftcard',
    reviews: [],
  },
];

const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));

export function getProduct(slug: string): Product | undefined {
  return BY_SLUG.get(slug);
}

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function roastLabel(id: Roast): string {
  return ROASTS.find((r) => r.id === id)?.label ?? id;
}

/** Lägsta pris, för "från 139 kr" i listor och för prisfiltret. */
export function fromPrice(p: Product): number {
  return p.sizes ? Math.min(...p.sizes.map((s) => s.price ?? p.price)) : p.price;
}

/** Ordinarie pris för det lägsta priset, om produkten är på rea. */
export function fromCompareAt(p: Product): number | undefined {
  if (!p.sizes) return p.compareAt;
  const cheapest = p.sizes.reduce((a, b) => ((a.price ?? 0) <= (b.price ?? 0) ? a : b));
  return cheapest.compareAt;
}

export function averageRating(p: Product): number | null {
  if (p.reviews.length === 0) return null;
  return p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length;
}

/** Ursprungsländer som finns i sortimentet, för filtret. */
export const ORIGINS = [...new Set(PRODUCTS.map((p) => p.origin).filter((o): o is string => Boolean(o)))].sort((a, b) =>
  a.localeCompare(b, 'sv')
);

/**
 * Lagret hålls per artikel: produkt plus storlek. Malningsgraden påverkar inte
 * lagret, eftersom bönorna mals när ordern packas.
 */
export function stockSku(slug: string, size?: string): string {
  return size ? `${slug}:${size}` : slug;
}

export function allStockSkus(): string[] {
  return PRODUCTS.flatMap((p) => (p.sizes ? p.sizes.map((s) => stockSku(p.slug, s.id)) : [stockSku(p.slug)]));
}
