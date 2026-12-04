/** Alla belopp i appen är heltal i öre, så att avrundningsfel inte kan uppstå. */

const whole = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK', maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK', minimumFractionDigits: 2 });

/** 14900 -> "149 kr", 14950 -> "149,50 kr". */
export function formatPrice(ore: number): string {
  return ore % 100 === 0 ? whole.format(ore / 100) : exact.format(ore / 100);
}

/** Momsen som ingår i ett pris inklusive moms. 112 kr med 12 % moms innehåller 12 kr moms. */
export function vatIncluded(gross: number, rate: number): number {
  return Math.round((gross * rate) / (100 + rate));
}
