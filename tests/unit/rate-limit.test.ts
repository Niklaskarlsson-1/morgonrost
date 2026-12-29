import { describe, expect, it } from 'vitest';
import { clientAddress, LoginLimiter, MAX_PER_ACCOUNT, MAX_PER_CLIENT, WINDOW_MS } from '@/lib/rate-limit';

const fail = (l: LoginLimiter, client: string, account: string, times: number, now = 0) => {
  for (let i = 0; i < times; i++) l.recordFailure(client, account, now);
};

describe('inloggningsspärr', () => {
  it('spärrar efter för många misslyckade försök och släpper efter en stund', () => {
    const l = new LoginLimiter();
    fail(l, '1.1.1.1', 'a@x.se', MAX_PER_CLIENT - 1);
    expect(l.isBlocked('1.1.1.1', 'a@x.se', 0)).toBe(false);
    fail(l, '1.1.1.1', 'a@x.se', 1);
    expect(l.isBlocked('1.1.1.1', 'a@x.se', 0)).toBe(true);
    expect(l.isBlocked('1.1.1.1', 'a@x.se', WINDOW_MS)).toBe(false);
  });

  it('spärrar inte andra personer eller andra konton', () => {
    const l = new LoginLimiter();
    fail(l, '1.1.1.1', 'a@x.se', MAX_PER_CLIENT);
    expect(l.isBlocked('2.2.2.2', 'a@x.se', 0)).toBe(false);
    expect(l.isBlocked('1.1.1.1', 'b@x.se', 0)).toBe(false);
  });

  it('nollställs när inloggningen lyckas', () => {
    const l = new LoginLimiter();
    fail(l, '1.1.1.1', 'a@x.se', MAX_PER_CLIENT - 1);
    l.recordSuccess('1.1.1.1', 'a@x.se');
    fail(l, '1.1.1.1', 'a@x.se', 1);
    expect(l.isBlocked('1.1.1.1', 'a@x.se', 0)).toBe(false);
  });

  it('stoppar gissningar som sprids på många adresser', () => {
    const l = new LoginLimiter();
    for (let i = 0; i < MAX_PER_ACCOUNT; i++) l.recordFailure(`10.0.0.${i}`, 'a@x.se', 0);
    expect(l.isBlocked('9.9.9.9', 'a@x.se', 0)).toBe(true);
  });
});

describe('besökarens adress', () => {
  it('läser bara proxyns sidhuvud, aldrig x-forwarded-for som går att hitta på', () => {
    const headers = new Headers({ 'x-forwarded-for': '6.6.6.6, 1.1.1.1', 'cf-connecting-ip': '1.1.1.1' });
    expect(clientAddress(headers, 'CF-Connecting-IP')).toBe('1.1.1.1');
    expect(clientAddress(headers, '')).toBe('okänd');
  });
});
