'use server';

import { Prisma } from '@prisma/client';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { endSession, startSession } from '@/lib/auth';
import { loginSchema, safeRedirect, signupSchema, type AuthField, type AuthState } from '@/lib/account';
import { prisma } from '@/lib/db';
import { DUMMY_HASH, hashPassword, verifyPassword } from '@/lib/password';
import { clientAddress, loginLimiter, MAX_SIGNUPS, signupCounter } from '@/lib/rate-limit';
import type { ZodError } from 'zod';

function errorsOf(error: ZodError): AuthState['errors'] {
  const errors: AuthState['errors'] = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as AuthField;
    errors[field] ??= issue.message;
  }
  return errors;
}

export async function login(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({ email: form.get('email'), password: form.get('password') });
  const email = String(form.get('email') ?? '');
  if (!parsed.success) return { errors: errorsOf(parsed.error), values: { email } };

  const client = clientAddress(await headers());
  if (loginLimiter.isBlocked(client, parsed.data.email)) {
    return { message: 'För många försök. Vänta en kvart och försök igen.', values: { email } };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // Jämför mot en hash även när kontot inte finns, så att svarstiden inte avslöjar vilka e-postadresser som har konto.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    loginLimiter.recordFailure(client, parsed.data.email);
    return { message: 'Fel e-post eller lösenord.', values: { email } };
  }

  loginLimiter.recordSuccess(client, parsed.data.email);
  await startSession(user.id);
  redirect(safeRedirect(form.get('till')));
}

export async function signup(_prev: AuthState, form: FormData): Promise<AuthState> {
  const values = { name: String(form.get('name') ?? ''), email: String(form.get('email') ?? '') };
  const parsed = signupSchema.safeParse({ ...values, password: form.get('password') });
  if (!parsed.success) return { errors: errorsOf(parsed.error), values };

  const client = clientAddress(await headers());
  if (signupCounter.count(client) >= MAX_SIGNUPS) {
    return { message: 'För många nya konton på kort tid. Vänta en kvart och försök igen.', values };
  }

  // Databasen avgör om adressen är upptagen. En kontroll i förväg skulle missa två som registrerar sig samtidigt.
  let userId: string;
  try {
    const user = await prisma.user.create({
      data: { name: parsed.data.name, email: parsed.data.email, passwordHash: await hashPassword(parsed.data.password) },
    });
    userId = user.id;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return { errors: { email: 'Det finns redan ett konto med den e-postadressen. Logga in i stället.' }, values };
    }
    throw err;
  }
  signupCounter.add(client);
  await startSession(userId);
  redirect(safeRedirect(form.get('till')));
}

export async function logout() {
  await endSession();
  redirect('/');
}
