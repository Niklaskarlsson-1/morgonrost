'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { checkoutSchema, fieldErrors, readCheckoutForm, type FieldErrors } from '@/lib/checkout';
import { prisma } from '@/lib/db';
import { createOrder, EmptyCartError, OutOfStockError } from '@/lib/orders';
import { clientAddress, MAX_ORDERS, orderCounter } from '@/lib/rate-limit';

export interface CheckoutState {
  errors?: FieldErrors;
  message?: string;
  /** Det kunden skrev, så att fälten inte töms när något är fel. */
  values?: Record<string, string>;
}

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const raw = readCheckoutForm(form);
  const values = Object.fromEntries(
    ['email', 'name', 'phone', 'street', 'postalCode', 'city', 'shipping', 'payment', 'discountCode'].map((k) => [
      k,
      String(form.get(k) ?? ''),
    ])
  );

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), message: 'Några uppgifter behöver rättas.', values };
  }

  const client = clientAddress(await headers());
  if (orderCounter.count(client) >= MAX_ORDERS) {
    return { message: 'Du har lagt många ordrar på kort tid. Vänta en kvart och försök igen.', values };
  }

  let token: string;
  try {
    const user = await getCurrentUser();
    const order = await createOrder(prisma, parsed.data, user?.id ?? null);
    token = order.publicToken;
    orderCounter.add(client);
  } catch (err) {
    if (err instanceof OutOfStockError) {
      return {
        message: `Det finns inte tillräckligt många i lager av: ${err.names.join(', ')}. Minska antalet i varukorgen och försök igen.`,
        values,
      };
    }
    if (err instanceof EmptyCartError) return { message: 'Varukorgen är tom.', values };
    console.error('Kunde inte lägga order', err);
    return { message: 'Något gick fel när ordern skulle läggas. Inget har dragits. Försök igen om en stund.', values };
  }

  // redirect() kastar internt, så det ligger utanför try/catch.
  redirect(`/order/${token}?ny=1`);
}
