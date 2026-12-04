import { execSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { startLocalDb, urlFor } from '../../scripts/embedded.ts';

/**
 * Startar en tom PostgreSQL i en tillfällig mapp, kör migrationerna och ger
 * testerna adressen. Utvecklingsdatabasen rörs aldrig.
 */
export default async function setup(project: TestProject) {
  const opts = { port: 5436, database: 'morgonrost_test', dataDir: mkdtempSync(path.join(os.tmpdir(), 'morgonrost-test-')), persistent: false };
  const pg = await startLocalDb(opts);
  const url = urlFor(opts);
  execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: url }, stdio: 'ignore' });
  project.provide('databaseUrl', url);

  return async () => {
    await pg.stop();
    rmSync(opts.dataDir, { recursive: true, force: true });
  };
}

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}
