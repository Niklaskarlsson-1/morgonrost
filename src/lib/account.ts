import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Skriv en giltig e-postadress.'),
  password: z.string().min(1, 'Skriv ditt lösenord.'),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Skriv ditt namn.').max(80, 'Namnet får vara högst 80 tecken.'),
  email: z.string().trim().toLowerCase().email('Skriv en giltig e-postadress, t.ex. namn@exempel.se.'),
  password: z
    .string()
    .min(8, 'Lösenordet behöver minst 8 tecken.')
    .max(200, 'Lösenordet får vara högst 200 tecken.'),
});

export type AuthField = 'name' | 'email' | 'password';

export interface AuthState {
  message?: string;
  errors?: Partial<Record<AuthField, string>>;
  values?: { name?: string; email?: string };
}

/**
 * Var användaren skickas efter inloggning. Bara sökvägar på den egna sajten
 * tillåts, så att länken inte kan användas för att skicka vidare till en annan sida.
 */
export function safeRedirect(target: unknown, fallback = '/mina-sidor'): string {
  if (typeof target !== 'string' || !target.startsWith('/') || target.startsWith('//') || target.startsWith('/\\')) {
    return fallback;
  }
  return target;
}
