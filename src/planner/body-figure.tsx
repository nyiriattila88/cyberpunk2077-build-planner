import type { JSX } from 'react';

// A plain outline of a body for the middle of the cyberware screen, drawn for this planner.
export function BodyFigure(): JSX.Element {
  return (
    <svg className="cw-figure" viewBox="0 0 200 420" aria-hidden="true">
      <circle cx="100" cy="42" r="26" />
      <path d="M88 70 h24 v14 h-24 z" />
      <path d="M58 88 Q100 78 142 88 L150 200 Q100 214 50 200 Z" />
      <path d="M56 92 L30 200 L40 204 L66 120 Z" />
      <path d="M144 92 L170 200 L160 204 L134 120 Z" />
      <path d="M30 204 l-6 30 h16 l4 -30 z" />
      <path d="M170 204 l6 30 h-16 l-4 -30 z" />
      <path d="M54 206 Q100 218 146 206 L138 260 H62 Z" />
      <path d="M64 264 H98 L92 400 H70 Z" />
      <path d="M102 264 H136 L130 400 H108 Z" />
      <path d="M68 402 h26 v10 h-30 z" />
      <path d="M106 402 h26 l4 10 h-30 z" />
      <path className="cw-figure-line" d="M100 92 V200 M74 120 H126 M74 150 H126" />
    </svg>
  );
}
