import { describe, expect, it } from 'vitest';
import { TIERS } from '../data/cyberware';
import { QUICKHACK_TIERS } from '../data/quickhacks';
import { WEAPON_TIERS } from '../data/weapons';
import { modRarity, tierRarity } from './tile-rarity';

describe('tierRarity', () => {
  it('gives the five rarities to the tiers 1 to 5 of a cyberware item', () => {
    const tiers = ['T1', 'T2', 'T3', 'T4', 'T5'];

    const rarities = tiers.map(tierRarity);

    expect(rarities).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary']);
  });

  it('gives a plus tier the rarity of its number', () => {
    const tiers = ['T1+', 'T4+', 'T5+', 'T5++'];

    const rarities = tiers.map(tierRarity);

    expect(rarities).toEqual(['common', 'epic', 'legendary', 'legendary']);
  });

  it('reads a weapon tier without its T', () => {
    const tiers = ['1', '2+', '3', '4+', '5++'];

    const rarities = tiers.map(tierRarity);

    expect(rarities).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary']);
  });

  it('makes a tier without a number legendary, as an iconic quickhack is', () => {
    const rarity = tierRarity('iconic');

    expect(rarity).toBe('legendary');
  });

  it('gives every tier the data has a rarity', () => {
    const tiers: readonly string[] = [...TIERS, ...WEAPON_TIERS, ...QUICKHACK_TIERS];

    const rarities = new Set(tiers.map(tierRarity));

    expect([...rarities].sort()).toEqual(['common', 'epic', 'legendary', 'rare', 'uncommon']);
  });
});

describe('modRarity', () => {
  it('colours a mod by its highest tier, not the one it starts at', () => {
    const rarity = modRarity({ tierList: ['4', '5'] });

    expect(rarity).toBe('legendary');
  });

  it('keeps a mod that tops out at tier 4 epic', () => {
    const rarity = modRarity({ tierList: ['2', '3', '4'] });

    expect(rarity).toBe('epic');
  });

  it('makes an iconic mod, which has no list of tiers, legendary', () => {
    const rarity = modRarity({ tierList: [] });

    expect(rarity).toBe('legendary');
  });
});
