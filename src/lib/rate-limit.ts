/**
 * Räknare med tidsgräns. De ligger i minnet, vilket räcker så länge appen körs som en
 * enda process. Med flera behövs en delad lagring, till exempel Redis eller databasen.
 */
export const WINDOW_MS = 15 * 60_000;
const MAX_KEYS = 10_000;

interface Counter {
  count: number;
  resetAt: number;
}

export class WindowCounter {
  private readonly counters = new Map<string, Counter>();

  count(key: string, now = Date.now()): number {
    const c = this.counters.get(key);
    return c && c.resetAt > now ? c.count : 0;
  }

  add(key: string, now = Date.now()) {
    const c = this.counters.get(key);
    if (c && c.resetAt > now) {
      c.count++;
      return;
    }
    if (this.counters.size >= MAX_KEYS) this.prune(now);
    this.counters.set(key, { count: 1, resetAt: now + WINDOW_MS });
  }

  delete(key: string) {
    this.counters.delete(key);
  }

  /** Tar bort gamla räknare, och de äldsta om det ändå är fullt, så att minnet inte kan fyllas. */
  private prune(now: number) {
    for (const [key, c] of this.counters) if (c.resetAt <= now) this.counters.delete(key);
    for (const key of this.counters.keys()) {
      if (this.counters.size < MAX_KEYS) break;
      this.counters.delete(key);
    }
  }
}

export const MAX_PER_CLIENT = 10;
export const MAX_PER_ACCOUNT = 100;

/**
 * Spärr mot upprepade inloggningsförsök. Bara misslyckade försök räknas, så den som
 * loggar in rätt märker inget. Räknas på två sätt:
 *  - per adress och konto, så att en person inte kan gissa ett lösenord,
 *  - per konto med högre gräns, för gissningar som sprids på många adresser.
 */
export class LoginLimiter {
  private readonly failures = new WindowCounter();

  isBlocked(client: string, account: string, now = Date.now()): boolean {
    return (
      this.failures.count(`${client}|${account}`, now) >= MAX_PER_CLIENT || this.failures.count(account, now) >= MAX_PER_ACCOUNT
    );
  }

  recordFailure(client: string, account: string, now = Date.now()) {
    this.failures.add(`${client}|${account}`, now);
    this.failures.add(account, now);
  }

  recordSuccess(client: string, account: string) {
    this.failures.delete(`${client}|${account}`);
  }
}

export const loginLimiter = new LoginLimiter();

/** Ordrar och nya konton per adress. Hindrar att någon tömmer lagret eller fyller databasen med ett skript. */
export const MAX_ORDERS = 10;
export const MAX_SIGNUPS = 10;
export const orderCounter = new WindowCounter();
export const signupCounter = new WindowCounter();

/**
 * Besökarens adress. Proxyn framför appen skriver den i ett sidhuvud som pekas ut av
 * CLIENT_IP_HEADER (se render.yaml). x-forwarded-for duger inte, för den som anropar
 * kan själv lägga in en påhittad adress först i listan.
 */
export function clientAddress(headers: Headers, header = process.env.CLIENT_IP_HEADER): string {
  return (header && headers.get(header)?.trim()) || 'okänd';
}
