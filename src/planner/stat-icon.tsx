import type { JSX } from 'react';
import type { WeaponStatKey } from './weapon-stats';

// A glyph on a 24 x 24 grid: its solid parts, where a shape inside another is a hole, and its strokes.
type Glyph = { readonly fill?: string; readonly line?: string };

// Our own drawings of the signs the wiki puts beside the numbers, such as a skull for the headshot
// bonus and a vest for the armor penetration, and a sign in the same style where it has none.
const GLYPHS: Readonly<Record<WeaponStatKey, Glyph>> = {
  damagePerHit: {
    fill: 'M12 2l2.6 7L19 5.5 17.6 11l5.4-.5-5 5.5-6 5-6-5-5-5.5 5.4.5L5 5.5 9.4 9zM12 8.5l-1.5 3.9-2.2-1.2.6 3.2 3.1 2.8 3.1-2.8.6-3.2-2.2 1.2z',
  },
  attacksPerSecond: {
    fill: 'M2 8.5c0-3 1-5 2.5-6.5 1.5 1.5 2.5 3.5 2.5 6.5V17h-5zM2 18.6h5V22h-5zM9.5 8.5c0-3 1-5 2.5-6.5 1.5 1.5 2.5 3.5 2.5 6.5V17h-5zM9.5 18.6h5V22h-5zM17 8.5c0-3 1-5 2.5-6.5 1.5 1.5 2.5 3.5 2.5 6.5V17h-5zM17 18.6h5V22h-5z',
  },
  reloadSeconds: {
    fill: 'M12.6 1.5l8.4 2.3-6.2 6z',
    line: 'M19.5 15.2A8 8 0 1 1 16.6 5.9',
  },
  magazineSize: {
    fill: 'M8.5 2H16l-4.5 20H4zM18 2h3l-4.5 20h-3z',
  },
  chargeSeconds: {
    fill: 'M10 1.5h4v3h-4zM9.5 15.5h5v3.3h-5zM9.5 11h5v3.3h-5z',
    line: 'M7 5.5h10V21H7z',
  },
  effectiveRange: {
    fill: 'M7.5 2h9L12 7zM22 7.5v9L17 12zM16.5 22h-9l4.5-5zM2 16.5v-9L7 12zM10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0z',
  },
  handling: {
    fill: 'M1.5 4h21v4.5h-4L7.5 20.5h-4zM6 8.5l.8 7.3 7-7.3z',
  },
  projectiles: {
    fill: 'M14.8 12a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0zM13.3 3.9a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0zM13.3 20.1a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0z',
    line: 'M2.5 12H12M3 9.5l8-4.6M3 14.5l8 4.6',
  },
  lockOnSeconds: {
    fill: 'M8.6 12a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z',
    line: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5',
  },
  hipTargets: {
    fill: 'M4.6 12a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0zM9.9 12a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0zM15.2 12a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0z',
    line: 'M6.5 5H2v14h4.5M17.5 5H22v14h-4.5',
  },
  aimingTargets: {
    fill: 'M7 12a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0zM12.8 12a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0z',
    line: 'M3.8 12a8.2 8.2 0 1 0 16.4 0a8.2 8.2 0 1 0 -16.4 0zM12 0.8v5.4M12 17.8v5.4',
  },
  staminaCost: {
    fill: 'M6.3 2.5h1.4c.9 0 1.5.6 1.5 1.5v6H4.8V4c0-.9.6-1.5 1.5-1.5zM11.2 1.5h1.2c.9 0 1.5.6 1.5 1.5v3.6h-4.2V3c0-.9.6-1.5 1.5-1.5zM15.9 2.5H17c.9 0 1.5.6 1.5 1.5v2.6h-4.1V4c0-.9.6-1.5 1.5-1.5zM20.4 4.5c.8.2 1.1.8 1.1 1.5v6.5c0 3-1.5 5-3.5 6.3V22H8.5v-3.2C6 17.3 4.8 15 4.8 12v-.6h8.4V9.8H9.7V8H17c1.2 0 2-.8 2-2V4.2z',
  },
  returnSeconds: {
    fill: 'M9.5 2v11L2.5 7.5z',
    line: 'M8 7.5h7.5a5.3 5.3 0 0 1 0 10.6H4',
  },
  headshotMultiplier: {
    fill: 'M12 2c-5.5 0-9 3.5-9 8.5 0 3 1 4.8 3 6V19c0 1.8 1.2 3 3 3h6c1.8 0 3-1.2 3-3v-2.5c2-1.2 3-3 3-6C21 5.5 17.5 2 12 2zM6.3 10l4.4 1.5-.8 2.9-3.3.1zM17.7 10l-4.4 1.5.8 2.9 3.3.1zM12 15.5l1.3 2.7h-2.6z',
  },
  critChance: {
    fill: 'M10.3 12a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0z',
    line: 'M5.2 12a6.8 6.8 0 1 0 13.6 0a6.8 6.8 0 1 0 -13.6 0zM12 1v6.5M12 16.5V23M1 12h6.5M16.5 12H23',
  },
  critDamage: {
    fill: 'M12 1L14.4 6.3L19.8 4.2L17.7 9.6L23 12L17.7 14.4L19.8 19.8L14.4 17.7L12 23L9.6 17.7L4.2 19.8L6.3 14.4L1 12L6.3 9.6L4.2 4.2L9.6 6.3zM10.6 6.8h2.8l-.6 6.4h-1.6zM10.6 15.9a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z',
  },
  armorPenetration: {
    fill: 'M2.5 3.5l4-1.5 1 3.5c.9 1.6 2.2 2.4 3.7 2.6V22H6.3l-1-8-2.6-3.5zM21.5 3.5l-4-1.5-1 3.5c-.9 1.6-2.2 2.4-3.7 2.6V22h4.9l1-8 2.6-3.5z',
  },
  weight: {
    fill: 'M6.5 9.5h11L21 22H3z',
    line: 'M9 5.4a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
  },
  bleedChance: {
    fill: 'M12 1.5c4 5.5 7.2 9.3 7.2 13.5a7.2 7.2 0 0 1-14.4 0c0-4.2 3.2-8 7.2-13.5zM7.5 14.5c0 2.7 1.7 4.6 4.2 5v-1.9c-1.4-.3-2.3-1.4-2.3-3.1z',
  },
  burnChance: {
    fill: 'M13.2 1.5c.8 4.5 6.3 6.7 6.3 13A7.5 7.5 0 0 1 12 22a7.5 7.5 0 0 1-7.5-7.5c0-3.7 2.3-5.7 3.2-8.5 1.2 1 1.9 2.2 2.1 3.6 2-1.9 3.5-4.5 3.4-8.1zM12.2 12.5c-.5 2.2-3 3-3 5.2a2.9 2.9 0 0 0 5.8 0c0-2.2-2.3-3-2.8-5.2z',
  },
  shockChance: {
    fill: 'M14.5 1.5L4.5 13.5h6L8.5 22.5l11-13h-6.5z',
  },
  poisonChance: {
    fill: 'M10 13a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    line: 'M15.2 4A4.8 4.8 0 1 1 8.8 4M18.2 20.3A4.8 4.8 0 1 1 21.4 14.7M2.6 14.7A4.8 4.8 0 1 1 5.8 20.3',
  },
  stunChance: {
    fill: 'M11 6L13.2 11.5L19.1 11.9L14.5 15.6L16 21.4L11 18.2L6 21.4L7.5 15.6L2.9 11.9L8.8 11.5zM19.5 1L20.5 3.6L23.3 3.8L21.1 5.5L21.9 8.2L19.5 6.7L17.1 8.2L17.9 5.5L15.7 3.8L18.5 3.6zM5 1L5.8 2.9L7.9 3.1L6.2 4.4L6.8 6.4L5 5.3L3.2 6.4L3.8 4.4L2.1 3.1L4.2 2.9z',
  },
  blindingChance: {
    fill: 'M9.4 12a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0z',
    line: 'M2 12c3-4.6 6.3-6.7 10-6.7S19 7.4 22 12c-3 4.6-6.3 6.7-10 6.7S5 16.6 2 12zM4 21.5l16-19',
  },
  empChance: {
    fill: 'M13.5 3.5L7 13.2h4.3l-1 7.3L17 10.8h-4.3z',
    line: 'M16.9 3.5A9.8 9.8 0 0 1 16.9 20.5M7.1 20.5A9.8 9.8 0 0 1 7.1 3.5',
  },
  quickhackChance: {
    fill: 'M9.5 9.5h5v5h-5z',
    line: 'M6 6h12v12H6zM9 6V2M15 6V2M9 22v-4M15 22v-4M6 9H2M6 15H2M22 9h-4M22 15h-4',
  },
  knockdownChance: {
    fill: 'M3.8 4.8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
    line: 'M2 21.5h20M9.5 8.5l5 6.5M10.5 10l6-3.5M14.5 15l6.5-.5M14 14.5l-5 3',
  },
  dismembermentChance: {
    fill: 'M12 0.7L12.8 4.1L19.3 3.3L17.7 6.5L23.1 10L19.9 11.4L21.8 17.6L18.4 16.6L15.9 22.6L13.9 19.7L8.1 22.6L8.5 19.1L2.2 17.6L4.8 15.2L0.9 10L4.4 9.8L4.7 3.3L7.6 5.5zM9.4 12a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0z',
  },
};

// The sign of a weapon's number, in the colour of the text around it. The label beside it says the
// same in words, so a screen reader skips it.
export function StatIcon({ stat }: { readonly stat: WeaponStatKey }): JSX.Element {
  const { fill, line } = GLYPHS[stat];
  return (
    <svg className="stat-icon" viewBox="0 0 24 24" aria-hidden="true">
      {fill !== undefined && <path d={fill} fill="currentColor" fillRule="evenodd" />}
      {line !== undefined && <path d={line} fill="none" stroke="currentColor" strokeWidth="2.2" />}
    </svg>
  );
}
