import { describe, expect, it } from 'vitest';
import { CYBERWARE, type CyberwareData } from './cyberware';
import { WEAPON_MODS, type WeaponModData } from './weapon-mods';
import { WEAPONS, type WeaponData } from './weapons';

// Numbers a patch changed or our earlier sources had wrong, pinned to the game's own v2.5 records
// (ADR 0041).
const cyberware = (id: string) =>
  (CYBERWARE as readonly CyberwareData[]).find((it) => it.id === id);
const weapon = (id: string) => (WEAPONS as readonly WeaponData[]).find((it) => it.id === id);
const mod = (id: string) => (WEAPON_MODS as readonly WeaponModData[]).find((it) => it.id === id);

describe("the data against the game's own records", () => {
  it('attunes Shock-n-Awe to Tech weapon damage, as Update 2.1 changed it', () => {
    expect(cyberware('shock-n-awe')?.attunement).toEqual({
      attribute: 'technical-ability',
      bonuses: [{ stat: 'tech-weapon-damage', perPoint: 0.1 }],
    });
  });

  it('gives Nano-Plating a tenth of a percent of crit chance for each point of Reflexes', () => {
    expect(cyberware('nano-plating')?.attunement).toEqual({
      attribute: 'reflexes',
      bonuses: [{ stat: 'crit-chance', perPoint: 0.1 }],
    });
  });

  it('charges 6 capacity for Leeroy Ligament System', () => {
    expect(cyberware('leeroy-ligament-system')?.capacity).toBe(6);
  });

  it('raises the RAM and the buffer of the Militech Canto with its tier', () => {
    expect(cyberware('militech-canto')).toMatchObject({
      ram: [7, 8, 8, 9, 9, 10, 11],
      buffer: [2, 3, 3, 4, 4, 4, 4],
    });
  });

  it.each([
    ['m-76e-omaha', 1.5],
    ['jke-x2-kenshin', 1.5],
    ['ticon', 1.5],
    ['kolac', 2],
    ['kappa', 0.85],
  ])('gives %s the headshot multiplier %d', (id, multiplier) => {
    expect(weapon(id)?.headshotMultiplier).toBe(multiplier);
  });

  it('turns the crit chance penalty of RC-7 Strigoi into a bonus at T5 and keeps that of Varkolak', () => {
    const crit = (id: string) =>
      mod(id)
        ?.lines.filter((line) => line.text.startsWith('Crit Chance'))
        .map((line) => [line.text, line.values?.critChance?.at(-1)]);

    expect([crit('rc-7-strigoi'), crit('rc-7-varkolak')]).toEqual([
      [
        ['Crit Chance -{critChance}%', 3],
        ['Crit Chance +{critChance}%', 10],
      ],
      [['Crit Chance -{critChance}%', 3]],
    ]);
  });
});
