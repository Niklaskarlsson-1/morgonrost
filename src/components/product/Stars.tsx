/** Fem stjärnor där den sista fylls delvis, t.ex. 4,3 av 5. */
export function Stars({ rating, className = 'size-4' }: { rating: number; className?: string }) {
  const label = `Betyg ${rating.toLocaleString('sv-SE', { maximumFractionDigits: 1 })} av 5`;
  return (
    <span className="inline-flex text-star" role="img" aria-label={label}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <svg key={i} viewBox="0 0 20 20" className={className} aria-hidden>
            <defs>
              <linearGradient id={`star-${i}-${Math.round(fill * 100)}`}>
                <stop offset={fill} stopColor="currentColor" />
                <stop offset={fill} stopColor="var(--color-star-empty)" />
              </linearGradient>
            </defs>
            <path
              d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8L10 1.5z"
              fill={`url(#star-${i}-${Math.round(fill * 100)})`}
            />
          </svg>
        );
      })}
    </span>
  );
}
