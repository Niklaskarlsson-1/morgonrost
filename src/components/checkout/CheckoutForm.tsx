'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react';
import { placeOrder, type CheckoutState } from '@/app/kassa/actions';
import { findDiscount, priceCart, SHIPPING_METHODS, shippingPrice, type ShippingId } from '@/lib/cart';
import { checkoutSchema, fieldErrors, PAYMENT_METHODS, readCheckoutForm, type CheckoutField, type FieldErrors } from '@/lib/checkout';
import { formatPrice } from '@/lib/money';
import { ProductImage } from '../ProductImage';
import { useCartItems, useCartReady } from '../cart/cart-store';

const FIELD_ORDER: CheckoutField[] = ['email', 'phone', 'name', 'street', 'postalCode', 'city', 'shipping', 'payment', 'terms', 'items'];

export function CheckoutForm({ defaults }: { defaults: { email?: string; name?: string } }) {
  const ready = useCartReady();
  const items = useCartItems();
  const summaryRef = useRef<HTMLDivElement>(null);

  const [shipping, setShipping] = useState<ShippingId>('ombud');
  const [code, setCode] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [codeMessage, setCodeMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Formuläret valideras först i webbläsaren med samma schema som servern använder.
  // Är något fel skickas ingenting; annars anropas server action:en.
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(async (prev, form) => {
    const parsed = checkoutSchema.safeParse(readCheckoutForm(form));
    if (!parsed.success) {
      return { errors: fieldErrors(parsed.error), message: 'Några uppgifter behöver rättas.', values: valuesOf(form) };
    }
    return placeOrder(prev, form);
  }, {});

  // Nytt svar från servern ersätter felen. Görs under renderingen i stället för i en effect,
  // så att React inte behöver rendera två gånger.
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    setErrors(state.errors ?? {});
  }

  useEffect(() => {
    if (state.message) summaryRef.current?.focus();
  }, [state]);

  const totals = priceCart(items, { shipping, discountCode: appliedCode });
  const goods = totals.subtotal - totals.discount;
  const v = state.values ?? {};

  if (!ready) return <CheckoutSkeleton />;
  if (totals.lines.length === 0) {
    return (
      <div className="card px-6 py-16 text-center">
        <p className="font-display text-2xl font-semibold">Varukorgen är tom</p>
        <p className="mt-2 text-muted">Lägg något i varukorgen innan du går till kassan.</p>
        <Link href="/produkter" className="btn-primary mt-6">
          Till produkterna
        </Link>
      </div>
    );
  }

  /** Validerar ett fält när man lämnar det, men bara om det redan har ett värde eller ett fel. */
  function validateField(name: string, value: string) {
    const field = name as CheckoutField;
    if (!(field in checkoutSchema.shape) || field === 'items' || field === 'terms') return;
    if (!value && !errors[field]) return;
    const result = checkoutSchema.shape[field].safeParse(value);
    setErrors((e) => ({ ...e, [field]: result.success ? undefined : result.error.issues[0].message }));
  }

  const errorList = FIELD_ORDER.filter((f) => errors[f]);

  return (
    <form
      action={formAction}
      noValidate
      className="grid gap-10 lg:grid-cols-[1fr_400px]"
      onBlur={(e) => {
        const t = e.target as unknown as HTMLInputElement;
        if (t.name && t.type !== 'radio' && t.type !== 'checkbox') validateField(t.name, t.value);
      }}
    >
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <input type="hidden" name="discountCode" value={appliedCode} />

      <div className="space-y-10">
        {state.message && (
          <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-[2px] border-2 border-alert bg-[#fdf1ef] p-5">
            <p className="font-semibold text-alert">{state.message}</p>
            {errorList.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {errorList.map((f) => (
                  <li key={f}>
                    <a href={`#${f}`} className="underline">
                      {errors[f]}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <Section number={1} title="Kontaktuppgifter">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="email" label="E-post" type="email" autoComplete="email" defaultValue={v.email ?? defaults.email} error={errors.email} hint="Orderbekräftelsen skickas hit." />
            <Field name="phone" label="Mobilnummer" type="tel" autoComplete="tel" defaultValue={v.phone} error={errors.phone} hint="För avisering om leveransen." />
          </div>
        </Section>

        <Section number={2} title="Leveransadress">
          <div className="grid gap-4 sm:grid-cols-6">
            <Field className="sm:col-span-6" name="name" label="För- och efternamn" autoComplete="name" defaultValue={v.name ?? defaults.name} error={errors.name} />
            <Field className="sm:col-span-6" name="street" label="Gatuadress" autoComplete="street-address" defaultValue={v.street} error={errors.street} />
            <Field className="sm:col-span-2" name="postalCode" label="Postnummer" inputMode="numeric" autoComplete="postal-code" defaultValue={v.postalCode} error={errors.postalCode} />
            <Field className="sm:col-span-4" name="city" label="Ort" autoComplete="address-level2" defaultValue={v.city} error={errors.city} />
          </div>
        </Section>

        <Section number={3} title="Leveranssätt">
          <fieldset id="shipping" aria-describedby={errors.shipping ? 'shipping-error' : undefined}>
            <legend className="sr-only">Välj leveranssätt</legend>
            <div className="space-y-3">
              {SHIPPING_METHODS.map((m) => {
                const price = shippingPrice(m, goods);
                return (
                  <RadioCard
                    key={m.id}
                    name="shipping"
                    value={m.id}
                    checked={shipping === m.id}
                    onChange={() => setShipping(m.id)}
                    title={m.label}
                    description={m.description}
                    aside={price === 0 ? <span className="font-semibold text-leaf">Gratis</span> : formatPrice(price)}
                  />
                );
              })}
            </div>
          </fieldset>
        </Section>

        <Section number={4} title="Betalning">
          <fieldset id="payment" aria-describedby={errors.payment ? 'payment-error' : 'payment-note'}>
            <legend className="sr-only">Välj betalsätt</legend>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((m, i) => (
                <RadioCard key={m.id} name="payment" value={m.id} defaultChecked={(v.payment || 'kort') === m.id || (!v.payment && i === 0)} title={m.label} description={m.description} />
              ))}
            </div>
            {errors.payment && (
              <p id="payment-error" className="field-error">
                {errors.payment}
              </p>
            )}
            <p id="payment-note" className="mt-3 rounded-[2px] bg-sand px-4 py-3 text-sm text-muted">
              Det här är en demobutik. Ingen betalning görs och inga kortuppgifter efterfrågas.
            </p>
          </fieldset>
        </Section>
      </div>

      <aside className="h-fit lg:sticky lg:top-32" aria-labelledby="order-summary-title">
        <div className="card space-y-5 p-6">
          <h2 id="order-summary-title" className="text-xl font-semibold">
            Din order
          </h2>
          <ul className="space-y-4">
            {totals.lines.map((l) => (
              <li key={l.key} className="flex gap-3">
                <span className="relative shrink-0">
                  <ProductImage product={l.product} decorative className="size-14 rounded-[2px]" />
                  <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-espresso text-[11px] font-bold text-cream">
                    {l.qty}
                  </span>
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-medium">{l.product.name}</span>
                  <span className="block text-muted">{l.variant}</span>
                </span>
                <span className="text-sm font-medium">{formatPrice(l.total)}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-line pt-4">
            <label htmlFor="code" className="field-label">
              Rabattkod
            </label>
            <div className="flex gap-2">
              <input
                id="code"
                className="field-input uppercase"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                aria-describedby="code-message"
                autoComplete="off"
              />
              <button
                type="button"
                className="btn-ghost shrink-0 px-4"
                onClick={() => {
                  const found = findDiscount(code);
                  setAppliedCode(found ? found.code : '');
                  setCodeMessage(found ? `${found.label} är tillagd.` : code.trim() ? 'Koden finns inte eller har gått ut.' : null);
                }}
              >
                Använd
              </button>
            </div>
            <p id="code-message" className={`mt-1.5 text-sm ${appliedCode ? 'text-leaf' : 'text-alert'}`} aria-live="polite">
              {codeMessage}
            </p>
            <p className="mt-1 text-xs text-muted">Testa koden VALKOMMEN10.</p>
          </div>

          <dl className="space-y-2 border-t border-line pt-4 text-sm">
            <Row label="Varor" value={formatPrice(totals.subtotal)} />
            {totals.discount > 0 && <Row label={`Rabatt (${totals.discountCode})`} value={`−${formatPrice(totals.discount)}`} highlight />}
            <Row label="Frakt" value={totals.shipping === 0 ? 'Gratis' : formatPrice(totals.shipping)} />
            <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
              <dt>Att betala</dt>
              <dd>{formatPrice(totals.total)}</dd>
            </div>
            {totals.vat.map((x) => (
              <Row key={x.rate} label={`Varav moms ${x.rate} %`} value={formatPrice(x.amount)} small />
            ))}
          </dl>

          <div>
            <label className="flex items-start gap-3 text-sm">
              <input
                id="terms"
                type="checkbox"
                name="terms"
                className="mt-0.5 size-4 accent-espresso"
                aria-invalid={Boolean(errors.terms)}
                aria-describedby={errors.terms ? 'terms-error' : undefined}
                onChange={() => setErrors((e) => ({ ...e, terms: undefined }))}
              />
              <span>
                Jag godkänner <Link href="/kundservice#villkor" className="underline" target="_blank">köpvillkoren</Link> och har läst
                om hur personuppgifter hanteras.
              </span>
            </label>
            {errors.terms && (
              <p id="terms-error" className="field-error">
                {errors.terms}
              </p>
            )}
          </div>

          <button type="submit" className="btn-accent w-full py-4 text-base" disabled={pending}>
            {pending ? 'Lägger ordern…' : `Slutför köp · ${formatPrice(totals.total)}`}
          </button>
        </div>
      </aside>
    </form>
  );
}

function valuesOf(form: FormData): Record<string, string> {
  return Object.fromEntries(['email', 'name', 'phone', 'street', 'postalCode', 'city', 'shipping', 'payment'].map((k) => [k, String(form.get(k) ?? '')]));
}

function Section({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`section-${number}`}>
      <h2 id={`section-${number}`} className="mb-5 flex items-center gap-3 text-2xl font-semibold">
        <span className="grid size-8 place-items-center rounded-full bg-espresso font-sans text-sm text-cream" aria-hidden>
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  name,
  label,
  error,
  hint,
  className = '',
  ...input
}: {
  name: CheckoutField;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const describedBy = [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input id={name} name={name} className="field-input" aria-invalid={Boolean(error)} aria-describedby={describedBy} required {...input} />
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function RadioCard({
  title,
  description,
  aside,
  ...input
}: { title: string; description: string; aside?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-[2px] border border-line bg-white px-5 py-4 transition hover:border-espresso has-[:checked]:border-espresso has-[:checked]:ring-1 has-[:checked]:ring-espresso">
      <input type="radio" className="size-4 accent-espresso" {...input} />
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted">{description}</span>
      </span>
      {aside && <span className="text-sm">{aside}</span>}
    </label>
  );
}

function Row({ label, value, highlight, small }: { label: string; value: string; highlight?: boolean; small?: boolean }) {
  return (
    <div className={`flex justify-between ${small ? 'text-xs text-muted' : ''}`}>
      <dt className={small ? '' : 'text-muted'}>{label}</dt>
      <dd className={highlight ? 'font-semibold text-leaf' : ''}>{value}</dd>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_400px]" aria-busy="true" aria-label="Laddar kassan">
      <div className="space-y-6">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-40 w-full" />
        ))}
      </div>
      <div className="skeleton h-96 w-full" />
    </div>
  );
}
