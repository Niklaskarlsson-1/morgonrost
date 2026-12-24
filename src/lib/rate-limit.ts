/**
 * Spärr mot upprepade inloggningsförsök. Bara misslyckade försök räknas, så den som
 * loggar in rätt märker inget. Räknas på två sätt:
 *  - per adress och konto, så att en person inte kan gissa ett lösenord,
 *  - per konto med högre gräns, för gissningar som sprids på många adresser.
 *
 * Räknarna ligger i minnet. Det räcker så länge appen körs som en enda process;
 * med flera behövs en delad lagring, till exempel Redis eller databasen.
 */
export const WINDOW_MS = 15 * 60_000;
export const MAX_PER_CLIENT = 10;
export const MAX_PER_ACCOUNT = 100;
const MAX_KEYS = 10_000;

interface Counter {
  count: number;
  resetAt: number;
}

export class LoginLimiter {
  private readonly counters = new Map<string, Counter>();

  private count(key: string, now: number): number {
    const c = this.counters.get(key);
    return c && c.resetAt > now ? c.count : 0;
  }

  private add(key: string, now: number) {
    const c = this.counters.get(key);
    if (c && c.resetAt > now) {
      c.count++;
      return;
    }
    if (this.counters.size >= MAX_KEYS) this.prune(now);
    this.counters.set(key, { count: 1, resetAt: now + WINDOW_MS });
  }

  /** Tar bort gamla räknare, och de äldsta om det ändå är fullt, så att minnet inte kan fyllas. */
  private prune(now: number) {
    for (const [key, c] of this.counters) if (c.resetAt <= now) this.counters.delete(key);
    for (const key of this.counters.keys()) {
      if (this.counters.size < MAX_KEYS) break;
      this.counters.delete(key);
    }
  }

  isBlocked(client: string, account: string, now = Date.now()): boolean {
    return this.count(`${client}|${account}`, now) >= MAX_PER_CLIENT || this.count(account, now) >= MAX_PER_ACCOUNT;
  }

  recordFailure(client: string, account: string, now = Date.now()) {
    this.add(`${client}|${account}`, now);
    this.add(account, now);
  }

  recordSuccess(client: string, account: string) {
    this.counters.delete(`${client}|${account}`);
  }
}

export const loginLimiter = new LoginLimiter();

/** Besökarens adress enligt proxyn framför appen. */
export function clientAddress(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0].trim() || 'okänd';
}
