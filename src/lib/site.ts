/** Sajtens publika adress, för kanoniska länkar, sitemap och delningsbilder. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.SITE_URL ?? process.env.RENDER_EXTERNAL_URL ?? (vercel ? `https://${vercel}` : 'http://localhost:3000');
