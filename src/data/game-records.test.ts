import { describe, expect, it } from 'vitest';
import { CYBERWARE, type CyberwareData } from './cyberware';
import { PERKS, type PerkData } from './perks';
import { WEAPON_MODS, type WeaponModData } from './weapon-mods';
import { WEAPONS, type WeaponData } from './weapons';

// Numbers a patch changed or our earlier sources had wrong, pinned to the game's own v2.5 records
// (ADR 0041).
const cyberware = (id: string) =>
  (CYBERWARE as readonly CyberwareData[]).find((it) => it.id === id);
const weapon = (id: string) => (WEAPONS as readonly WeaponData[]).find((it) => it.id === id);
const mod = (id: string) => (WEAPON_MODS as readonly WeaponModData[]).find((it) => it.id === id);

const perk = (id: string) => (PERKS as readonly PerkData[]).find((it) => it.id === id);
const firesExplosives = ({ iconicMod, intrinsicMod, notes }: WeaponData): boolean =>
  /explosive (round|projectile|charge)|packed with explosives/.test(
    JSON.stringify([iconicMod, intrinsicMod, notes]),
  );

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

  it('gives Blue Fang what it inherits from Neurotoxin Knife', () => {
    const [original, iconic] = [weapon('neurotoxin-knife'), weapon('blue-fang')];

    expect(iconic?.iconicOf).toBe('neurotoxin-knife');
    expect(iconic?.statusChances).toEqual({ bleed: 20, poison: 50 });
    expect(iconic?.statusChances).toEqual(original?.statusChances);
    expect(original?.notes).toEqual(expect.arrayContaining([...(iconic?.notes ?? ['none'])]));
  });

  it('gives the shorter draw and holster time to the three weapons whose records have it', () => {
    const quick = (WEAPONS as readonly WeaponData[]).filter(({ notes }) =>
      notes.includes('Draw and holster time -15%.'),
    );

    expect(quick.map(({ id }) => id).toSorted()).toEqual(['headhunter', 'punknife', 'sovereign']);
  });

  // 20% at the top tier for a blade, 20% to stun for a blunt weapon and 10% for a gun, then the mod's.
  it.each([
    ['byakko', { bleed: 20 + 10 }],
    ['tsumetogi', { shock: 20 + 5 }],
    ['gold-plated-baseball-bat', { bleed: 20 + 80, stun: 20 + 5 }],
    ['cheetah', { bleed: 10 + 10 }],
    ['comrades-hammer', { burn: 10 + 30 }],
  ])("adds the iconic mod's chance of %s to the one its type has", (id, chances) => {
    expect(weapon(id)?.statusChances).toEqual(chances);
  });

  it('slows V by the same 15% with every heavy weapon', () => {
    const heavy = (WEAPONS as readonly WeaponData[]).flatMap(({ id, intrinsicMod }) =>
      intrinsicMod.flatMap((line) =>
        typeof line !== 'string' && /heavy weapon/i.test(line.text) ? [{ id, line }] : [],
      ),
    );
    const other = heavy.filter(
      ({ line }) =>
        line.points[0] !== 'Movement speed -15%' || line.points[1] !== 'Jump height -15%',
    );

    expect(heavy.length).toBeGreaterThan(10);
    expect(other).toEqual([]);
  });

  it('says of every weapon with explosive rounds that they cannot ricochet, and of Firecracker', () => {
    const explosive = (WEAPONS as readonly WeaponData[]).filter(firesExplosives);

    const silent = explosive.filter(({ notes }) => !notes.includes('Rounds cannot ricochet.'));

    expect(explosive.length).toBeGreaterThan(15);
    expect(silent.map(({ id }) => id)).toEqual([]);
    expect(mod('firecracker')?.lines).toContainEqual({ text: 'Rounds no longer ricochet' });
  });

  it.each<[string, string]>([
    ['neurotoxin', 'Applies Blinding'],
    ['keep-em-comin', '+40 Stamina'],
    ['deadeye', '+20% headshot damage'],
    ['quick-draw', '+50% Stamina when swapping during combat.'],
  ])('gives the perk %s what its record does, not what the official planner says', (id, line) => {
    expect(JSON.stringify(perk(id)?.description)).toContain(line);
  });

  it.each<[string, string]>([
    ['bald-eagle', 'reload time -22.5%'],
    ['problem-solver', 'Attack speed +33.3%'],
    ['mox', 'Reload time -20%'],
    ['sasquatchs-hammer', 'Attack speed -34%'],
    ['comrades-hammer', 'Damage +160%'],
    ['pariah', '100% more damage'],
    ['mancinella', '150% more damage'],
    ['pizdets', '+121.5% damage'],
    ['tsumetogi', 'Damage +50%'],
    ['sovereign', 'for 5 seconds, stacking up to 6 times'],
    ['cheetah', '22.5% more damage'],
    ['ambition', '25% more headshot damage'],
    ['order', 'Charging above 65%'],
    ['3516', '700% more Quick Melee Damage'],
  ])('gives %s the number of its record', (id, text) => {
    const { iconicMod, intrinsicMod, notes } = weapon(id) ?? {};

    expect(JSON.stringify([iconicMod, intrinsicMod, notes])).toContain(text);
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
