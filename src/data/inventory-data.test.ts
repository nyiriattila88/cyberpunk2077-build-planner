import { describe, expect, it } from 'vitest';
import { CYBERWARE } from './cyberware';
import { CYBERWARE_EFFECTS } from './cyberware-effects';
import { QUICK_ACCESS_ITEMS } from './quick-access';
import { QUICKHACK_TIERS, QUICKHACKS } from './quickhacks';
import { WEAPON_MODS } from './weapon-mods';
import {
  WEAPON_TIERS,
  WEAPONS as WEAPON_ENTRIES,
  type StatusEffect,
  type WeaponModBonus,
  type WeaponData,
  type WeaponTier,
} from './weapons';

// The data keeps its literal types, the checks below compare across the entries.
const WEAPONS: readonly WeaponData[] = WEAPON_ENTRIES;
const ARM_WEAPONS = CYBERWARE.flatMap((item) =>
  'armWeapon' in item ? [{ id: item.id, armWeapon: item.armWeapon }] : [],
);

// The loaders are never called, only the file names are read, and Vite expands the pattern at build time.
const imageIds = (files: Record<string, unknown>): string[] =>
  Object.keys(files).map((path) => /([^/]+)\.webp$/.exec(path)?.[1] ?? path);

const WEAPON_IMAGES = imageIds(import.meta.glob('../../public/images/weapons/*.webp'));
const ARM_WEAPON_IMAGES = imageIds(import.meta.glob('../../public/images/arm-weapons/*.webp'));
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

  it('gives iconic mod lines to the iconic weapons, with the exceptions the wiki makes', () => {
    const regularWithMod = WEAPONS.filter(
      (weapon) => !weapon.iconic && weapon.iconicMod.length > 0,
    );
    const iconicWithout = WEAPONS.filter(
      (weapon) => weapon.iconic && weapon.iconicMod.length === 0,
    );

    expect(ids(regularWithMod)).toEqual([]);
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

  it('names the plain weapon behind every iconic one but those that are one of a kind', () => {
    const ownKind = WEAPONS.filter((weapon) => weapon.iconic && weapon.iconicOf === undefined);

    expect(ids(ownKind)).toEqual([
      '3516',
      'erebus',
      'hercules-3ax',
      'osprey',
      'rasetsu',
      'gwynbleidd',
      'sihil',
      'butchers-cleaver',
      'bfc-9000',
      'cottonmouth',
      'sir-john-phallustiff',
      'tinker-bell',
      'caretakers-spade',
      'sasquatchs-hammer',
    ]);
  });

  it('gives every Smart weapon, and no other, its targets from the hip and while aiming', () => {
    const targets = Object.fromEntries(
      WEAPONS.flatMap(({ id, lockedTargets }) =>
        lockedTargets === undefined ? [] : [[id, [lockedTargets.hip, lockedTargets.aiming]]],
      ),
    );
    const smart = WEAPONS.filter(({ kind }) => kind === 'smart');

    expect(targets).toEqual({
      ...Object.fromEntries(smart.map(({ id }) => [id, [3, 1]])),
      kappa: [3, 2],
      crimestopper: [3, 3],
      'prototype-shingen-mark-v': [3, 3],
      genjiroh: [4, 4],
      'divided-we-stand': [5, 5],
      'ba-xing-chong': [6, 6],
      ashura: [1, 1],
      yasha: [1, 1],
      // Its rounds track a target only while it is aimed.
      'hercules-3ax': [0, 1],
    });
  });

  // The chances at the top tier, what the weapon type has and what the weapon's own mod adds, and no
  // other weapon has one.
  it.each<[StatusEffect, Readonly<Record<string, number>>]>([
    [
      'bleed',
      {
        cheetah: 20,
        'plan-b': 20,
        'bloody-maria': 30,
        'black-unicorn': 20,
        byakko: 30,
        'cocktail-stick': 30,
        'jinchu-maru': 20,
        katana: 20,
        satori: 30,
        gwynbleidd: 20,
        sihil: 20,
        kukri: 20,
        machete: 20,
        razor: 20,
        'cut-o-matic': 20,
        'cut-o-matic-x-mod2': 20,
        'butchers-cleaver': 40,
        'murphys-law': 20,
        'baby-boomer': 20,
        'baseball-bat-x-mod2': 30,
        'gold-plated-baseball-bat': 100,
        'blue-fang': 20,
        'boar-carver': 20,
        'chefs-knife': 40,
        fang: 30,
        headhunter: 20,
        kaiken: 20,
        knife: 20,
        nehan: 30,
        'neurotoxin-knife': 20,
        punknife: 20,
        stinger: 25,
        claw: 20,
        'claw-x-mod2': 20,
        tomahawk: 20,
      },
    ],
    [
      'burn',
      {
        scorch: 20,
        'comrades-hammer': 40,
        laika: 66,
        taigan: 40,
        'prototype-shingen-mark-v': 30,
        alabai: 10,
        dezerter: 20,
        sovereign: 6,
        'psalm-11-6': 30,
        borzaya: 50,
        ofive: 40,
        errata: 30,
        volkodav: 33,
        'cut-o-matic-x-mod2': 30,
      },
    ],
    [
      'shock',
      {
        genjiroh: 20,
        archangel: 20,
        fenrir: 20,
        yinglong: 20,
        order: 10,
        sparky: 30,
        scalpel: 30,
        tsumetogi: 25,
        cottonmouth: 25,
        'electric-baton-alpha': 20,
        'electric-baton-beta': 20,
        'electric-baton-gamma': 25,
        'murphys-law': 25,
        'tinker-bell': 30,
        agaou: 30,
      },
    ],
    [
      'poison',
      {
        'divided-we-stand': 20,
        'widow-maker': 20,
        cottonmouth: 25,
        'hercules-3ax': 20,
        'blue-fang': 50,
        'neurotoxin-knife': 50,
        stinger: 25,
      },
    ],
    [
      'stun',
      {
        'bfc-9000': 20,
        'bunker-crowbar': 20,
        cottonmouth: 20,
        crowbar: 20,
        'electric-baton-alpha': 20,
        'electric-baton-beta': 20,
        'electric-baton-gamma': 20,
        'murphys-law': 20,
        'sir-john-phallustiff': 20,
        'steel-pipe': 20,
        'tinker-bell': 20,
        'tire-iron': 20,
        'baby-boomer': 20,
        'baseball-bat': 20,
        'baseball-bat-x-mod2': 20,
        'gold-plated-baseball-bat': 25,
        kanabo: 20,
        'caretakers-spade': 20,
        hammer: 20,
        'sasquatchs-hammer': 20,
      },
    ],
    ['blinding', { ambition: 15 }],
    ['emp', { yinglong: 6.6 }],
    ['quickhack', { crimestopper: 8, 'gris-gris': 2, erebus: 5, fenrir: 10 }],
  ])('gives the %s chance to the weapons that always have it', (effect, expected) => {
    const chances = Object.fromEntries(
      WEAPONS.flatMap((weapon) => {
        const percent = weapon.statusChances?.[effect];
        return percent === undefined ? [] : [[weapon.id, percent]];
      }),
    );

    expect(chances).toEqual(expected);
  });

  // The bonuses read on 2026-12-31, and no other weapon has one.
  it.each<[WeaponModBonus, Readonly<Record<string, number>>]>([
    ['critChance', { kongou: 10 }],
    [
      'critDamage',
      {
        cheetah: 50,
        crimestopper: 50,
        ogou: 50,
        pride: 100,
        rook: 50,
        amnesty: 50,
        'comrades-hammer': 50,
        'ol-reliable': 50,
        rosco: 50,
        raiju: 33,
        'the-headsman': 50,
        prejudice: 100,
        hypercritical: 100,
        ofive: 50,
      },
    ],
    [
      'knockdownChance',
      { 'bloody-maria': 10, 'the-headsman': -20, 'moron-labe': 10, 'wild-dog': 100 },
    ],
    [
      'dismembermentChance',
      {
        catahoula: 100,
        chesapeake: 100,
        amstaff: 100,
        chinook: 100,
        'pit-bull': 100,
        foxhound: 100,
        rosco: 100,
        rasetsu: 100,
        cheetah: 50,
        'dying-night': 200,
        'bald-eagle': 200,
        'doom-doom': 200,
        fenrir: 200,
        'wild-dog': 200,
        buzzsaw: 300,
        'ba-xing-chong': 300,
        dezerter: 300,
        'moron-labe': 300,
        osprey: 300,
        sovereign: 400,
        'bloody-maria': 500,
        guts: 500,
        order: 500,
        hypercritical: 500,
        ofive: 500,
        ogou: 800,
      },
    ],
  ])('gives the %s bonus to the weapons whose mod always adds it', (bonus, expected) => {
    const bonuses = Object.fromEntries(
      WEAPONS.flatMap((weapon) => {
        const percent = weapon.modBonuses?.[bonus];
        return percent === undefined ? [] : [[weapon.id, percent]];
      }),
    );

    expect(bonuses).toEqual(expected);
  });

  it('writes the same status chance and magazine size in the text as on the bars', () => {
    const different = WEAPONS.flatMap((weapon) =>
      [...weapon.iconicMod, ...weapon.intrinsicMod, ...weapon.notes]
        .filter((line) => typeof line === 'string')
        .filter((line) => {
          const [, effect, percent] =
            /^(Bleed|Burn|Shock|Poison|Stun) chance (\d+)%/.exec(line) ?? [];
          const [, rounds] = /^Magazine size (\d+)/.exec(line) ?? [];
          const chance = effect?.toLowerCase() as StatusEffect | undefined;
          return (
            (chance !== undefined && weapon.statusChances?.[chance] !== Number(percent)) ||
            (rounds !== undefined && weapon.magazineSize !== Number(rounds))
          );
        })
        .map((line) => `${weapon.id}: ${line}`),
    );

    expect(different).toEqual([]);
  });
});

describe('arm weapons', () => {
  it.each(ARM_WEAPONS)(
    'gives $id the status chance its effect line has at the top tier',
    (item) => {
      const EFFECT_WORDS = {
        bleed: 'to cause bleeding',
        burn: 'to burn',
        shock: 'to shock',
        poison: 'to poison',
      } as const;
      const line = CYBERWARE_EFFECTS[item.id].find(({ text }) => text.includes('{chance}% chance'));
      const [effect] = Object.entries(EFFECT_WORDS)
        .filter(([, words]) => line?.text.includes(words))
        .map(([id]) => id);

      expect(item.armWeapon.statusChances).toEqual({
        [String(effect)]: line?.values?.chance?.at(-1),
      });
    },
  );

  it('gives every variant the numbers of its family', () => {
    const numbers = ARM_WEAPONS.map(({ id, armWeapon }) => [
      /gorilla-arms|mantis-blades|monowire/.exec(id)?.[0],
      [
        armWeapon.damagePerHit,
        armWeapon.attacksPerSecond,
        armWeapon.effectiveRange,
        armWeapon.staminaCost,
        armWeapon.armorPenetration,
      ].join(' '),
    ]);

    expect(new Set(numbers.map((entry) => entry.join(': ')))).toEqual(
      new Set([
        'gorilla-arms: 140 2.1 1.5 9.6 25',
        'mantis-blades: 120 2.7 2 5.6 25',
        'monowire: 96 2.1 10 6.4 50',
      ]),
    );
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

  it('words every effect at the highest tier, without a range or another tier', () => {
    const ranged = QUICK_ACCESS_ITEMS.filter((item) =>
      item.effects.some((effect) => /\d\s*(to|-)\s*\d|tier/i.test(effect)),
    );

    expect(ids(ranged)).toEqual([]);
  });
});

describe('images', () => {
  it.each([
    ['weapons', WEAPONS, WEAPON_IMAGES],
    ['arm weapons', ARM_WEAPONS, ARM_WEAPON_IMAGES],
    ['scopes, muzzles and weapon mods', WEAPON_MODS, MOD_IMAGES],
    ['quickhacks', QUICKHACKS, QUICKHACK_IMAGES],
    ['quick access items', QUICK_ACCESS_ITEMS, ITEM_IMAGES],
  ] as const)('has exactly one image file for every one of the %s', (_name, entries, files) => {
    expect(sorted(files)).toEqual(sorted(ids(entries)));
  });
});
