import type { NextConfig } from "next";

/**
 * Säkerhetshuvuden på alla svar. Skript inuti sidan måste tillåtas eftersom Next lägger
 * sådana i förrenderade sidor, och en nonce skulle kräva att varje sida renderas per
 * besök. Policyn stoppar ändå skript och anrop till andra domäner och inbäddning av sidan.
 */
const dev = process.env.NODE_ENV === 'development';
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];

const nextConfig: NextConfig = {
  headers: async () => [
    { source: '/:path*', headers: securityHeaders },
    { source: '/bilder/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
  ],
  images: { loader: 'custom', loaderFile: './src/lib/image-loader.ts', imageSizes: [160], deviceSizes: [480, 960] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
