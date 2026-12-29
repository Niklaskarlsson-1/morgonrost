import type { Roast } from '@/lib/catalog';

/** Solens höjd över horisonten, samma som i påsarnas tryck. */
const SUN_Y: Record<Roast, number> = { ljus: 15, mellan: 27, mork: 36 };

/** Märket för rostgrad: ju högre sol, desto ljusare rost. Rostgraden ska också stå i text bredvid. */
export function RoastSun({ roast, className = 'h-8 w-10' }: { roast: Roast; className?: string }) {
  return (
    <svg viewBox="0 0 50 40" className={`shrink-0 rounded-sm ${className}`} aria-hidden>
      <rect width="50" height="40" className="fill-sky" />
      <circle cx="25" cy={SUN_Y[roast]} r="11" className="fill-sun" />
      <rect y="29" width="50" height="11" className="fill-accent" />
    </svg>
  );
}
