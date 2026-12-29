import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { ModTier, WeaponModId } from '../data/weapon-mods';
import { modEffectsAt, topModTier } from './mod-effects';

const { inventory } = createGameCatalog();

// The number of the mod's line that starts with the words, at the tier.
const numberAt = (id: WeaponModId, tier: ModTier, words: string): number | undefined => {
  const line = modEffectsAt(inventory.mod(id), tier).find(
    ({ parts }) => parts[0]?.kind === 'text' && parts[0].text.startsWith(words),
  );
  const part = line?.parts.find((piece) => piece.kind === 'value');
  return part?.kind === 'value' ? part.value : undefined;
};

describe('mod effects', () => {
  it('gives an iconic mod its lines as text, without a tier', () => {
    const lines = modEffectsAt(inventory.mod('wallpuncher'), null);

    expect(lines).toEqual([
      {
        parts: [{ kind: 'text', text: 'Charges to 200% in the time a normal full charge takes' }],
        points: [],
      },
      { parts: [{ kind: 'text', text: 'Armor penetration +100%' }], points: [] },
      { parts: [{ kind: 'text', text: 'No penalty for shooting through cover' }], points: [] },
    ]);
  });

  it('gives a tier no source has a number for the two numbers around it', () => {
    const ranges = modEffectsAt(inventory.mod('c-thru'), '3').flatMap((line) =>
      line.parts.filter((part) => part.kind === 'range'),
    );

    expect(ranges).toEqual([
      { kind: 'range', low: 15, high: 25 },
      { kind: 'range', low: 15, high: 25 },
    ]);
  });

  it('gives a tier the wiki skips the number gamestegy has for it', () => {
    const numbers = [
      numberAt('handyman', '2', 'Zoom'),
      numberAt('handyman', '2', 'Effective range'),
      numberAt(
        'airstrike',
        '3',
        'Midair attacks, Leap Attacks and Superhero Landings: Crit Damage',
      ),
      numberAt('cs-1-taipan', '2', 'Base damage -'),
      numberAt('cs-1-taipan', '3', 'Base damage -'),
    ];

    expect(numbers).toEqual([0.35, 12.5, 40, 15, 10]);
  });

  it('drops a penalty from the tier the wiki removes it at', () => {
    const at = (tier: '4' | '5') =>
      modEffectsAt(inventory.mod('rc-7-dybbuk'), tier).map((line) => line.parts[0]);

    expect(at('4')).toEqual([
      { kind: 'text', text: 'Crit Chance -' },
      { kind: 'text', text: 'Recoil direction -' },
    ]);
    expect(at('5')).toEqual([{ kind: 'text', text: 'Recoil direction -' }]);
  });

  it('caps a mod at the weapon tier without its plus signs', () => {
    const handyman = inventory.mod('handyman');

    expect([topModTier(handyman, '2+'), topModTier(handyman, '5++')]).toEqual(['2', '5']);
  });
});
