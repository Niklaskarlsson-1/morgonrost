/**
 * Hur mycket som finns i lager från början. Används av seedningen och när
 * demobutiken fyller på sig själv, se refillStock i orders.ts.
 */
const START_QUANTITY = 40;

/** Några artiklar har lite eller inget i lager, så att det syns hur butiken hanterar det. */
const SPECIAL: Record<string, number> = {
  'nyamasheke-gitesi:1kg': 0,
  'kirinyaga-karimikui:250g': 3,
  'handkvarn-precis': 4,
  'vattenkokare-svanhals': 0,
};

export const startQuantity = (sku: string) => SPECIAL[sku] ?? START_QUANTITY;

/** Efter så här lång tid utan köp fylls en artikel på igen. */
export const REFILL_AFTER_MS = 24 * 60 * 60_000;
