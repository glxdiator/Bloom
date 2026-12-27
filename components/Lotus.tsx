import type { CSSProperties } from 'react';

const PETAL = 'M0 0 C-48 -60 -42 -152 0 -200 C42 -152 48 -60 0 0 Z';

// Back to front. delay drives the staggered opening: front first, then middle, then back.
const PETALS = [
  { to: 'rotate(-62deg) scale(.74)', fill: '#B7C8E2', o: 1, delay: 500 },
  { to: 'rotate(62deg) scale(.74)', fill: '#B7C8E2', o: 1, delay: 500 },
  { to: 'rotate(-33deg) scale(.88)', fill: '#7F9DCB', o: 0.92, delay: 250 },
  { to: 'rotate(33deg) scale(.88)', fill: '#7F9DCB', o: 0.92, delay: 250 },
  { to: 'rotate(0deg)', fill: '#4A6FA5', o: 0.95, delay: 0 },
];

/** The Bloom lotus mark. `opening` plays the signature petal animation once. */
export function Lotus({ opening = false, className = '' }: { opening?: boolean; className?: string }) {
  return (
    <svg viewBox="70 96 372 314" aria-hidden="true" className={`${opening ? 'lotus-open' : ''} ${className}`}>
      <g transform="translate(256 310)">
        {PETALS.map((p, i) => (
          <path
            key={i}
            d={PETAL}
            fill={p.fill}
            className="petal"
            style={{ '--to': p.to, '--o': p.o, animationDelay: `${p.delay}ms` } as CSSProperties}
          />
        ))}
        <g className="lotus-late">
          <circle cy="-6" r="9" fill="#E3C17A" />
          <path d="M-132 34 Q0 78 132 34" fill="none" stroke="#B7C8E2" strokeWidth="10" strokeLinecap="round" />
          <path d="M-78 66 Q0 92 78 66" fill="none" stroke="#D6E1F0" strokeWidth="8" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
