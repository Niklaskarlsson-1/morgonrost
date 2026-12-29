'use client';

import { createContext, use, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { MAX_QTY, type CartItem } from '@/lib/cart';
import { stockSku, type Option, type Product } from '@/lib/catalog';
import { useAddToCart } from '../cart/CartDrawer';
import { Price } from './Price';

const LOW_STOCK = 5;

/** Svarar inte databasen inom den här tiden läggs varan i korgen ändå. Kassan kontrollerar alltid lagret. */
const STOCK_TIMEOUT_MS = 5000;

type Stock = Record<string, number>;

const StockContext = createContext<(stock: Stock) => void>(() => {});

/** Lämnar över lagersaldot till köprutan när servern har hämtat det. */
export function StockLoaded({ stock }: { stock: Stock }) {
  const onStock = use(StockContext);
  useEffect(() => onStock(stock), [onStock, stock]);
  return null;
}

/**
 * Val av storlek, malning och antal, och knappen för att lägga i varukorgen.
 * Lagersaldot kommer efteråt genom children. Den som klickar innan dess får vänta tills
 * saldot är känt, så att en slutsåld vara aldrig hamnar i korgen. Rutan byts aldrig ut,
 * så varken klick eller val går förlorade.
 */
export function BuyBox({ product, children }: { product: Product; children: ReactNode }) {
  const [stock, setStock] = useState<Stock | null>(null);
  const [waiting, setWaiting] = useState(false);
  const pending = useRef<{ item: CartItem; timer: number } | null>(null);
  const addToCart = useAddToCart();
  const qtyId = useId();

  /** Tar fram köpet som väntar på lagersaldot, om det finns något. */
  const takePending = useCallback(() => {
    const item = pending.current?.item;
    window.clearTimeout(pending.current?.timer);
    pending.current = null;
    setWaiting(false);
    return item;
  }, []);

  const onStock = useCallback(
    (loaded: Stock) => {
      setStock(loaded);
      const item = takePending();
      const inStock = item ? (loaded[stockSku(item.slug, item.size)] ?? 0) : 0;
      if (item && inStock > 0) addToCart({ ...item, qty: Math.min(item.qty, inStock) });
    },
    [addToCart, takePending]
  );

  // Lämnar kunden sidan ska inget läggas i korgen i efterhand.
  useEffect(() => () => window.clearTimeout(pending.current?.timer), []);

  function add(item: CartItem) {
    if (stock) return addToCart(item);
    if (pending.current) return;
    setWaiting(true);
    const timer = window.setTimeout(() => {
      const late = takePending();
      if (late) addToCart(late);
    }, STOCK_TIMEOUT_MS);
    pending.current = { item, timer };
  }

  const available = (size?: Option) => (stock ? (stock[stockSku(product.slug, size?.id)] ?? 0) : null);
  const firstInStock = product.sizes?.find((s) => (available(s) ?? 1) > 0) ?? product.sizes?.[0];

  const [chosenSize, setSize] = useState<Option>();
  const size = chosenSize ?? firstInStock;
  const [grind, setGrind] = useState(product.grinds?.[0]);
  const [qty, setQty] = useState(1);

  const left = available(size);
  const soldOut = left === 0;
  const maxQty = Math.max(1, Math.min(MAX_QTY, left ?? MAX_QTY));
  const price = size?.price ?? product.price;
  const compareAt = size ? size.compareAt : product.compareAt;

  function buy() {
    if (soldOut) return;
    setSize(size);
    add({ slug: product.slug, size: size?.id, grind: grind?.id, qty: Math.min(qty, maxQty) });
    setQty(1);
  }

  /**
   * Den som klickar innan sidans JavaScript har laddat: React sparar klicket och kör det
   * här när sidan är klar. Då finns valen bara i formuläret, inte i komponentens state.
   */
  function buyEarly(form: FormData) {
    const early = product.sizes?.find((s) => s.id === form.get('size')) ?? size;
    const chosenGrind = product.grinds?.find((g) => g.id === form.get('grind')) ?? grind;
    setSize(early);
    setGrind(chosenGrind);
    if (available(early) === 0) return;
    add({ slug: product.slug, size: early?.id, grind: chosenGrind?.id, qty: 1 });
  }

  return (
    <form
      className="space-y-6"
      action={buyEarly}
      onSubmit={(e) => {
        // Hindrar att action körs, så att React inte nollställer valen efter köpet.
        e.preventDefault();
        buy();
      }}
    >
      <div>
        <Price price={price} compareAt={compareAt} size="lg" />
        <p className="mt-1 text-sm text-muted">Inklusive moms</p>
      </div>

      {product.sizes && (
        <OptionGroup
          legend={product.category === 'tillbehor' ? 'Belopp' : 'Storlek'}
          name="size"
          options={product.sizes}
          value={size?.id}
          onChange={(o) => {
            setSize(o);
            setQty(1);
          }}
          disabledNote={(o) => (available(o) === 0 ? 'Slut' : undefined)}
        />
      )}

      {product.grinds && <OptionGroup legend="Malning" name="grind" options={product.grinds} value={grind?.id} onChange={setGrind} />}

      <StockStatus left={left} />
      <StockContext value={onStock}>{children}</StockContext>

      <div className="flex gap-3">
        <div className="flex items-center rounded-md border border-line bg-surface">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md text-lg hover:bg-mist disabled:opacity-40"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || soldOut}
            aria-label="Minska antal"
          >
            −
          </button>
          <label htmlFor={qtyId} className="sr-only">
            Antal
          </label>
          <input
            id={qtyId}
            type="number"
            inputMode="numeric"
            min={1}
            max={maxQty}
            value={qty}
            disabled={soldOut}
            onChange={(e) => setQty(Math.max(1, Math.min(maxQty, Number(e.target.value) || 1)))}
            className="w-10 [appearance:textfield] bg-transparent text-center font-semibold [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md text-lg hover:bg-mist disabled:opacity-40"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={qty >= maxQty || soldOut}
            aria-label="Öka antal"
          >
            +
          </button>
        </div>
        <button type="submit" className="btn-primary flex-1 py-3.5 text-base" disabled={soldOut}>
          {soldOut ? 'Slut i lager' : waiting ? 'Kontrollerar lagret…' : 'Lägg i varukorgen'}
        </button>
      </div>
    </form>
  );
}

function OptionGroup({
  legend,
  name,
  options,
  value,
  onChange,
  disabledNote,
}: {
  legend: string;
  name: string;
  options: Option[];
  value?: string;
  onChange: (o: Option) => void;
  disabledNote?: (o: Option) => string | undefined;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">
        {legend}: <span className="font-normal text-muted">{options.find((o) => o.id === value)?.label}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const note = disabledNote?.(o);
          return (
            <label
              key={o.id}
              className="relative cursor-pointer rounded-md border border-line bg-surface px-4 py-2.5 text-sm font-medium transition hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-surface has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={value === o.id}
                onChange={() => onChange(o)}
                className="sr-only"
              />
              {o.label}
              {note && <span className="ml-1.5 text-xs opacity-75">({note})</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function StockStatus({ left }: { left: number | null }) {
  const [dot, text] =
    left === null
      ? ['bg-line', 'Kontrollerar lagersaldo…']
      : left === 0
        ? ['bg-alert', 'Slut i lager just nu.']
        : left <= LOW_STOCK
          ? ['bg-star', `Bara ${left} kvar i lager.`]
          : ['bg-leaf', 'I lager.'];
  return (
    <p className="flex items-center gap-2 text-sm" aria-live="polite">
      <span className={`size-2.5 shrink-0 rounded-full ${dot}`} aria-hidden />
      {text}
    </p>
  );
}
