import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { modEffectsAt, topModTier } from './mod-effects';

const { inventory } = createGameCatalog();

describe('mod effects', () => {
  it('gives an iconic mod its lines as text, without a tier', () => {
    const lines = modEffectsAt(inventory.mod('wallpuncher'), null);

    expect(lines).toEqual([
      [{ kind: 'text', text: 'Charges to 200% in the time a normal full charge takes' }],
      [{ kind: 'text', text: 'Armor penetration +100%' }],
      [{ kind: 'text', text: 'No penalty for shooting through cover' }],
    ]);
  });

  it('gives a tier the wiki skips the two numbers around it', () => {
    const [zoom] = modEffectsAt(inventory.mod('handyman'), '3');

    expect(zoom).toEqual([
      { kind: 'text', text: 'Zoom +' },
      { kind: 'range', low: 0.3, high: 0.5 },
    ]);
  });

  it('drops a penalty from the tier the wiki removes it at', () => {
    const at = (tier: '4' | '5') =>
      modEffectsAt(inventory.mod('rc-7-dybbuk'), tier).map((line) => line[0]);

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
