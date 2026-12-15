/**
 * Produktbilder ritade som SVG. Butiken har inga fotografier, så varje
 * kaffepåse ritas med sina egna färger, namn och rostgrad. Bilderna är skarpa
 * i alla storlekar och väger nästan ingenting.
 */
import type { Product, Roast } from '@/lib/catalog';

export type ImageView = 'front' | 'back' | 'beans';

const ROAST_LEVEL: Record<Roast, number> = { ljus: 1, mellan: 2, mork: 3 };
const BEAN_COLORS: Record<Roast, [string, string]> = {
  ljus: ['#a8703f', '#8a5630'],
  mellan: ['#70432a', '#5a331f'],
  mork: ['#3f251a', '#2c1910'],
};

/** Delar upp namnet på rader som får plats på etiketten. */
function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last && (last + ' ' + word).length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines.slice(0, 3);
}

/** Enkel deterministisk slump, så att samma produkt alltid får samma bönor. */
function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function ProductImage({
  product,
  view = 'front',
  className,
  decorative = false,
}: {
  product: Product;
  view?: ImageView;
  className?: string;
  /** Sätt när namnet redan står bredvid bilden, så att skärmläsare inte läser det två gånger. */
  decorative?: boolean;
}) {
  const a11y = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img', 'aria-label': imageLabel(product, view) };
  return (
    // Bakgrunden sätts även på själva elementet, så att den fyller ytan när rutan inte är kvadratisk.
    <svg viewBox="0 0 400 400" className={className} style={{ background: backdrop(product) }} {...a11y}>
      <circle cx="200" cy="215" r="150" fill="#ffffff" opacity="0.35" />
      {view === 'beans' && product.roast ? (
        <Beans product={product} />
      ) : product.illustration ? (
        <Illustration product={product} />
      ) : view === 'back' ? (
        <Bag product={product} back />
      ) : (
        <Bag product={product} />
      )}
    </svg>
  );
}

export function imageLabel(product: Product, view: ImageView): string {
  if (view === 'beans') return `Rostade bönor av ${product.name}`;
  if (view === 'back') return `Baksidan av påsen ${product.name}`;
  return product.illustration ? product.name : `Kaffepåse ${product.name}`;
}

/** Vilka bilder produktsidan visar i galleriet. */
export function imageViews(product: Product): ImageView[] {
  if (product.illustration) return ['front'];
  return product.roast ? ['front', 'back', 'beans'] : ['front', 'back'];
}

function backdrop(p: Product): string {
  // En ljus ton av påsens färg som bakgrund.
  return `color-mix(in oklab, ${p.style.bag} 18%, #f6efe6)`;
}

function Bag({ product, back = false }: { product: Product; back?: boolean }) {
  const { bag, label, ink } = product.style;
  const nameLines = wrap(product.name, 13);
  const level = product.roast ? ROAST_LEVEL[product.roast] : 0;
  return (
    <g>
      {/* Skugga */}
      <ellipse cx="200" cy="356" rx="104" ry="12" fill="#2a1d15" opacity="0.14" />
      {/* Påse */}
      <path
        d="M128 86 L272 86 L292 330 Q292 350 272 350 L128 350 Q108 350 108 330 Z"
        fill={bag}
      />
      <path d="M128 86 L272 86 L292 330 Q292 350 272 350 L200 350 L200 86 Z" fill="#000" opacity="0.06" />
      {/* Försluten överkant */}
      <rect x="124" y="62" width="152" height="30" rx="4" fill={bag} />
      <rect x="124" y="62" width="152" height="30" rx="4" fill="#000" opacity="0.12" />
      {Array.from({ length: 18 }, (_, i) => (
        <line key={i} x1={130 + i * 8} y1="66" x2={130 + i * 8} y2="88" stroke="#000" strokeOpacity="0.12" strokeWidth="2" />
      ))}
      {/* Ventil */}
      <circle cx="200" cy="116" r="7" fill="#000" opacity="0.18" />
      <circle cx="200" cy="116" r="3" fill="#fff" opacity="0.4" />

      {/* Etikett */}
      <rect x="138" y="142" width="124" height={back ? 168 : 158} rx="10" fill={label} />
      {back ? (
        <g fill={ink} fontFamily="var(--font-plex-mono), system-ui, sans-serif">
          <text x="150" y="166" fontSize="9" fontWeight="700" letterSpacing="1.5">
            SMAKNOTER
          </text>
          {(product.notes ?? []).map((n, i) => (
            <text key={n} x="150" y={184 + i * 15} fontSize="11">
              · {n}
            </text>
          ))}
          <line x1="150" y1="236" x2="250" y2="236" stroke={ink} strokeOpacity="0.25" />
          {[
            ['Ursprung', product.origin],
            ['Process', product.process?.split(',')[0]],
            ['Höjd', product.altitude],
          ]
            .filter(([, v]) => v)
            .map(([k, v], i) => (
              <g key={k}>
                <text x="150" y={254 + i * 18} fontSize="8" opacity="0.7">
                  {k}
                </text>
                <text x="250" y={254 + i * 18} fontSize="9" fontWeight="600" textAnchor="end">
                  {v!.length > 16 ? `${v!.slice(0, 15)}…` : v}
                </text>
              </g>
            ))}
        </g>
      ) : (
        <g fill={ink} textAnchor="middle">
          <text x="200" y="166" fontSize="9" fontWeight="700" letterSpacing="3" fontFamily="var(--font-plex-mono), system-ui, sans-serif">
            MORGONROST
          </text>
          <line x1="176" y1="174" x2="224" y2="174" stroke={ink} strokeOpacity="0.35" />
          {nameLines.map((line, i) => (
            <text
              key={i}
              x="200"
              y={200 + i * 21 + (3 - nameLines.length) * 8}
              fontSize="18"
              fontWeight="600"
              fontFamily="var(--font-archivo), system-ui, sans-serif"
            >
              {line}
            </text>
          ))}
          <text x="200" y="268" fontSize="10" opacity="0.8" fontFamily="var(--font-plex-mono), system-ui, sans-serif">
            {product.origin ?? ''}
          </text>
          {level > 0 && (
            <g>
              {[0, 1, 2].map((i) => (
                <ellipse
                  key={i}
                  cx={184 + i * 16}
                  cy="284"
                  rx="5"
                  ry="7"
                  fill={i < level ? ink : 'none'}
                  stroke={ink}
                  strokeWidth="1.5"
                  transform={`rotate(25 ${184 + i * 16} 284)`}
                />
              ))}
            </g>
          )}
        </g>
      )}
    </g>
  );
}

function Bean({ x, y, r, rot, fill, line }: { x: number; y: number; r: number; rot: number; fill: string; line: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse rx={r} ry={r * 1.35} fill={fill} />
      <ellipse cx={-r * 0.3} cy={-r * 0.45} rx={r * 0.45} ry={r * 0.6} fill="#fff" opacity="0.14" />
      <path d={`M0 ${-r * 1.15} Q ${r * 0.45} 0 0 ${r * 1.15}`} stroke={line} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Beans({ product }: { product: Product }) {
  const [fill, line] = BEAN_COLORS[product.roast!];
  const rand = seeded(product.slug);
  const beans = Array.from({ length: 46 }, () => ({
    x: 30 + rand() * 340,
    y: 40 + rand() * 330,
    r: 13 + rand() * 7,
    rot: rand() * 360,
  })).sort((a, b) => a.y - b.y);
  return (
    <g>
      {beans.map((b, i) => (
        <Bean key={i} {...b} fill={fill} line={line} />
      ))}
    </g>
  );
}

function Illustration({ product }: { product: Product }) {
  const { bag, ink } = product.style;
  const shadow = <ellipse cx="200" cy="350" rx="110" ry="12" fill="#2a1d15" opacity="0.14" />;
  switch (product.illustration) {
    case 'press':
      return (
        <g>
          {shadow}
          <rect x="140" y="120" width="120" height="226" rx="10" fill="#cfe3ea" opacity="0.75" />
          <rect x="146" y="200" width="108" height="140" rx="6" fill="#5a331f" />
          <rect x="132" y="108" width="136" height="20" rx="6" fill={ink} />
          <rect x="196" y="60" width="8" height="52" fill={ink} />
          <circle cx="200" cy="56" r="12" fill={ink} />
          <path d="M260 150 Q306 150 306 200 Q306 260 260 270" stroke={ink} strokeWidth="14" fill="none" strokeLinecap="round" />
          <rect x="136" y="334" width="128" height="14" rx="5" fill={ink} />
        </g>
      );
    case 'dripper':
      return (
        <g>
          {shadow}
          <path d="M150 260 L250 260 L246 340 Q246 348 238 348 L162 348 Q154 348 154 340 Z" fill="#fff" stroke="#d8cbbb" strokeWidth="3" />
          <path d="M110 120 L290 120 L232 250 L168 250 Z" fill={bag} />
          <path d="M110 120 L290 120 L232 250 L200 250 L200 120 Z" fill="#000" opacity="0.06" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${140 + i * 40} 132 Q 200 200 ${190 + i * 6} 244`} stroke={ink} strokeOpacity="0.25" strokeWidth="3" fill="none" />
          ))}
          <rect x="150" y="248" width="100" height="14" rx="5" fill={ink} opacity="0.85" />
          <path d="M290 140 Q330 150 312 190" stroke={bag} strokeWidth="12" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'grinder':
      return (
        <g>
          {shadow}
          <rect x="160" y="130" width="80" height="216" rx="18" fill={bag} />
          <rect x="160" y="230" width="80" height="12" fill="#000" opacity="0.25" />
          <rect x="166" y="138" width="14" height="200" rx="7" fill="#fff" opacity="0.12" />
          <rect x="190" y="84" width="20" height="50" rx="4" fill="#9a9a9a" />
          <path d="M200 92 L300 66" stroke="#9a9a9a" strokeWidth="10" strokeLinecap="round" />
          <circle cx="306" cy="64" r="16" fill="#7b5a3c" />
        </g>
      );
    case 'kettle':
      return (
        <g>
          {shadow}
          <path d="M130 190 Q130 150 170 150 L230 150 Q270 150 270 190 L280 330 Q280 346 264 346 L136 346 Q120 346 120 330 Z" fill={bag} />
          <path d="M130 196 Q90 210 84 150 L70 120" stroke={bag} strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d="M270 190 Q320 200 316 260 Q312 300 276 300" stroke={bag} strokeWidth="14" fill="none" strokeLinecap="round" />
          <rect x="178" y="136" width="44" height="16" rx="6" fill="#7b5a3c" />
          <rect x="112" y="340" width="176" height="12" rx="5" fill="#111" />
          <rect x="140" y="200" width="12" height="120" rx="6" fill="#fff" opacity="0.1" />
        </g>
      );
    case 'mug':
      return (
        <g>
          {shadow}
          <path d="M130 170 L270 170 L262 330 Q260 346 244 346 L156 346 Q140 346 138 330 Z" fill={bag} />
          <path d="M130 170 L270 170 L267 210 L133 210 Z" fill="#fff" opacity="0.18" />
          <path d="M268 200 Q320 204 316 250 Q312 292 262 290" stroke={bag} strokeWidth="16" fill="none" />
          <ellipse cx="200" cy="170" rx="70" ry="12" fill="#3a2215" />
          <path d="M180 140 Q170 120 184 104 M210 146 Q198 120 214 100" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'filters':
      return (
        <g>
          {shadow}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${120 + i * 6} ${150 + i * 14} L${280 - i * 6} ${150 + i * 14} L${236 - i * 2} ${330} L${164 + i * 2} ${330} Z`} fill={bag} stroke="#c9b28e" strokeWidth="2" />
          ))}
          <path d="M150 210 L250 210" stroke="#c9b28e" strokeWidth="2" strokeDasharray="6 6" />
        </g>
      );
    case 'scale':
      return (
        <g>
          {shadow}
          <rect x="90" y="230" width="220" height="110" rx="16" fill={bag} />
          <rect x="104" y="238" width="192" height="68" rx="10" fill="#2f2f2f" />
          <rect x="150" y="314" width="100" height="18" rx="5" fill="#0d0d0d" />
          <text x="200" y="328" fill="#7fe3a1" fontSize="14" textAnchor="middle" fontFamily="ui-monospace, monospace">
            18.0g 0:32
          </text>
        </g>
      );
    case 'giftcard':
      return (
        <g>
          <ellipse cx="200" cy="320" rx="130" ry="12" fill="#2a1d15" opacity="0.14" />
          <g transform="rotate(-6 200 220)">
            <rect x="70" y="130" width="260" height="170" rx="16" fill={bag} />
            <circle cx="290" cy="170" r="26" fill="#fff" opacity="0.15" />
            <text x="96" y="176" fill="#fff" fontSize="12" fontWeight="700" letterSpacing="3" fontFamily="var(--font-plex-mono), system-ui">
              MORGONROST
            </text>
            <text x="96" y="236" fill="#fff" fontSize="30" fontFamily="var(--font-archivo), system-ui, sans-serif">
              Presentkort
            </text>
            <text x="96" y="272" fill="#fff" fontSize="12" opacity="0.85" fontFamily="var(--font-plex-mono), system-ui">
              Gott kaffe, i ett år framåt
            </text>
          </g>
        </g>
      );
    default:
      return null;
  }
}
