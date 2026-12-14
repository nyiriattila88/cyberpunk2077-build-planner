import { describe, expect, it } from 'vitest';
import { QUICK_ACCESS_ITEMS } from './quick-access';
import { QUICKHACK_TIERS, QUICKHACKS } from './quickhacks';
import { WEAPON_MODS } from './weapon-mods';
import {
  WEAPON_TIERS,
  WEAPONS as WEAPON_ENTRIES,
  type WeaponData,
  type WeaponTier,
} from './weapons';

// The data keeps its literal types, the checks below compare across the entries.
const WEAPONS: readonly WeaponData[] = WEAPON_ENTRIES;

// The loaders are never called, only the file names are read, and Vite expands the pattern at build time.
const imageIds = (files: Record<string, unknown>): string[] =>
  Object.keys(files).map((path) => /([^/]+)\.webp$/.exec(path)?.[1] ?? path);

const WEAPON_IMAGES = imageIds(import.meta.glob('../../public/images/weapons/*.webp'));
const MOD_IMAGES = imageIds(import.meta.glob('../../public/images/mods/*.webp'));
const QUICKHACK_IMAGES = imageIds(import.meta.glob('../../public/images/quickhacks/*.webp'));
const ITEM_IMAGES = imageIds(import.meta.glob('../../public/images/items/*.webp'));

const tierIndex = (tier: WeaponTier): number => WEAPON_TIERS.indexOf(tier);
const ids = (entries: readonly { readonly id: string }[]): string[] => entries.map((e) => e.id);
const sorted = (values: readonly string[]): string[] => [...values].sort();

const fits = (
  accepts: { readonly classes: readonly string[]; readonly kinds: readonly string[] },
  weapon: WeaponData,
): boolean =>
  (accepts.classes.length === 0 || accepts.classes.includes(weapon.class)) &&
  (accepts.kinds.length === 0 || accepts.kinds.includes(weapon.kind));

describe('weapons', () => {
  it('has a unique id for every weapon', () => {
    expect(new Set(ids(WEAPONS)).size).toBe(WEAPONS.length);
  });

  it('keeps every tier range in order and inside the known tiers', () => {
    const broken = WEAPONS.filter(
      (weapon) =>
        tierIndex(weapon.tiers.min) < 0 ||
        tierIndex(weapon.tiers.max) < 0 ||
        tierIndex(weapon.tiers.min) > tierIndex(weapon.tiers.max),
    );

    expect(ids(broken)).toEqual([]);
  });

  it('gives iconic mod lines to the iconic weapons, with the two exceptions the wiki makes', () => {
    const regularWithMod = WEAPONS.filter(
      (weapon) => !weapon.iconic && weapon.iconicMod.length > 0,
    );
    const iconicWithout = WEAPONS.filter(
      (weapon) => weapon.iconic && weapon.iconicMod.length === 0,
    );

    // Pizdets is an iconic variant on the wiki, but its quality field is empty, see inventory-data.md.
    expect(ids(regularWithMod)).toEqual(['pizdets']);
    // The wiki has no iconic text for these three.
    expect(ids(iconicWithout)).toEqual(['skippy', 'psalm-11-6', 'caretakers-spade']);
  });

  it('keeps the stats a damage calculation reads above zero', () => {
    const wrong = WEAPONS.filter(
      (weapon) => weapon.attacksPerSecond <= 0 || weapon.damagePerHit < 0,
    );

    expect(ids(wrong)).toEqual([]);
  });

  it('gives only ranged weapons attachments and a power, smart or tech kind', () => {
    const melee = ['blade', 'blunt', 'throwable'];
    const wrong = WEAPONS.filter(
      (weapon) => melee.includes(weapon.kind) && weapon.attachments.length > 0,
    );

    expect(ids(wrong)).toEqual([]);
  });
});

describe('weapon mods', () => {
  it('has a unique id for every mod', () => {
    expect(new Set(ids(WEAPON_MODS)).size).toBe(WEAPON_MODS.length);
  });

  it('fits at least one weapon, and one that has the slot it goes into', () => {
    const homeless = WEAPON_MODS.filter(
      (mod) =>
        !WEAPONS.some(
          (weapon) =>
            fits(mod.accepts, weapon) &&
            (mod.slot === 'weapon-mod' || weapon.attachments.includes(mod.slot)),
        ),
    );

    expect(ids(homeless)).toEqual([]);
  });

  it('has a tier for every mod except the iconic ones', () => {
    const wrong = WEAPON_MODS.filter((mod) => mod.iconic !== (mod.minTier === null));

    expect(ids(wrong)).toEqual([]);
  });

  it('gives every mod its lines, every mod with tiers a top tier and numbers per tier', () => {
    const tiered = WEAPON_MODS.filter((mod) => mod.maxTier !== null);
    const withNumbers = tiered.filter((mod) => mod.lines.some((line) => 'values' in line));

    expect([WEAPON_MODS.every((mod) => mod.lines.length > 0), tiered.length]).toEqual([true, 67]);
    expect(withNumbers.length).toBe(67);
  });

  it('keeps the stat ranges the wiki corrected on 2026-12-05', () => {
    const stats = (id: string) => WEAPON_MODS.find((mod) => mod.id === id)?.stats;

    expect([
      stats('xc-10-strix'),
      stats('tsx-tocororo'),
      stats('kanetsugu'),
      stats('so-21-saika'),
      stats('silencio'),
      stats('pax'),
      stats('condenser'),
    ]).toEqual([
      { damage: [-20, -10] },
      { damage: [-20, -10], critChance: [0, 10] },
      { critChance: [3, 5], critDamage: [0, 10] },
      { critChance: [3, 5], critDamage: [0, 5] },
      { critChance: [20, 100], critDamage: [0, 50] },
      { damage: [-10, 0] },
      { damage: [-20, -10] },
    ]);
  });

  it('marks the four Chimera mods as Phantom Liberty and Disjunctor as not', () => {
    const phantomLiberty = WEAPON_MODS.filter((mod) => mod.phantomLiberty).map((mod) => mod.id);

    expect(phantomLiberty).toEqual(['severance', 'firecracker', 'hackatomy', 'wallpuncher']);
  });

  it('offers a mod for every attachment slot a weapon has', () => {
    const bare = WEAPONS.flatMap((weapon) =>
      weapon.attachments
        .filter(
          (slot) => !WEAPON_MODS.some((mod) => mod.slot === slot && fits(mod.accepts, weapon)),
        )
        .map((slot) => `${weapon.id}:${slot}`),
    );

    expect(bare).toEqual([]);
  });
});

describe('quickhacks', () => {
  it('has a unique id for every quickhack', () => {
    expect(new Set(ids(QUICKHACKS)).size).toBe(QUICKHACKS.length);
  });

  it('prices every tier from the lowest one up to 5, and the iconic variant when there is one', () => {
    const wrong = QUICKHACKS.filter((quickhack) => {
      const first = QUICKHACK_TIERS.indexOf(quickhack.minTier);
      const expected = QUICKHACK_TIERS.filter(
        (tier, index) => index >= first && (tier !== 'iconic' || quickhack.iconicVariant),
      );
      return sorted(Object.keys(quickhack.ramCost)).join() !== sorted(expected).join();
    });

    expect(ids(wrong)).toEqual([]);
  });
});

describe('quick access items', () => {
  it('has a unique id for every item', () => {
    expect(new Set(ids(QUICK_ACCESS_ITEMS)).size).toBe(QUICK_ACCESS_ITEMS.length);
  });

  it('keeps every tier range in order and inside the known tiers', () => {
    const broken = QUICK_ACCESS_ITEMS.filter(
      (item) =>
        tierIndex(item.tiers.min) < 0 ||
        tierIndex(item.tiers.max) < 0 ||
        tierIndex(item.tiers.min) > tierIndex(item.tiers.max),
    );

    expect(ids(broken)).toEqual([]);
  });

  it('names the tier of a number in an effect rather than giving a range between two', () => {
    const ranged = QUICK_ACCESS_ITEMS.filter((item) => /\d\s+to\s+[-+]?\d/.test(item.effect));

    expect(ids(ranged)).toEqual([]);
  });
});

describe('images', () => {
  it.each([
    ['weapons', WEAPONS, WEAPON_IMAGES],
    ['scopes, muzzles and weapon mods', WEAPON_MODS, MOD_IMAGES],
    ['quickhacks', QUICKHACKS, QUICKHACK_IMAGES],
    ['quick access items', QUICK_ACCESS_ITEMS, ITEM_IMAGES],
  ] as const)('has exactly one image file for every one of the %s', (_name, entries, files) => {
    expect(sorted(files)).toEqual(sorted(ids(entries)));
  });
});
