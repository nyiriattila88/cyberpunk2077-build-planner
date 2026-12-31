import { describe, expect, it } from 'vitest';
import { createCatalog } from '../catalog/catalog';
import { createGameCatalog, GAME_INVENTORY, GAME_SOURCES } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import type { ModSocketId, WeaponSlotId } from '../data/inventory-slots';
import type { PerkId } from '../data/perks';
import type { QuickAccessItemId } from '../data/quick-access';
import type { QuickhackId, QuickhackTier } from '../data/quickhacks';
import { SKILLS } from '../data/skills';
import type { AttributeId } from '../data/trees';
import type { WeaponModId } from '../data/weapon-mods';
import type { WeaponId } from '../data/weapons';
import { Build } from './build';
import { maxedBuild, maxWithParents } from './build-fixtures';
import { createBuildCodec } from './build-code';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);
// The planner up to 0.7.30, which let the items a playthrough gives in place of each other in together.
const lenientCatalog = createCatalog({
  ...GAME_SOURCES,
  inventory: { ...GAME_INVENTORY, modChoices: [], weaponChoices: [] },
});
const slot = (id: SlotId) => catalog.cyberware.slot(id);
const item = (id: CyberwareId) => catalog.cyberware.item(id);
const weaponSlot = (id: WeaponSlotId) => catalog.inventory.weaponSlot(id);
const OS = slot('operating-system-1');

const ATTRIBUTES: readonly AttributeId[] = [
  'body',
  'reflexes',
  'technical-ability',
  'intelligence',
  'cool',
];

// A seeded generator, so a failing build can be reproduced. It reads the state's high bits, as the
// low bits of this generator repeat within a few steps: the lowest alone alternates.
const random = (seed: number) => {
  let state = seed;
  return (below: number): number => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return Math.floor((state / 2147483648) * below);
  };
};

const pick = <T>(roll: (below: number) => number, items: readonly T[]): T => {
  const item = items[roll(items.length)];
  if (item === undefined) throw new Error('Picked from an empty list');
  return item;
};

// Whatever a player could click together: skills and shards, attribute levels, perk levels, and a
// few taken back.
const randomBuild = (seed: number): Build => {
  const roll = random(seed);
  const build = maxedBuild(catalog);
  for (const skill of SKILLS) if (roll(3) === 0) build.setSkill(skill.id, 1 + roll(60));
  if (roll(3) === 0) build.setPerkShards(roll(15));
  if (roll(3) === 0) build.setShardCapacity(roll(75));
  for (let step = 0; step < 70; step++) build.raise(pick(roll, ATTRIBUTES));
  for (let step = 0; step < 400; step++) build.addLevel(pick(roll, catalog.perks));
  for (let step = 0; step < 5; step++) build.removeLevel(pick(roll, catalog.perks));
  for (const cyberwareSlot of catalog.cyberware.slots) {
    if (roll(2) === 0) continue;
    build.install(cyberwareSlot, pick(roll, catalog.cyberware.system(cyberwareSlot.system).items));
  }
  const { inventory } = catalog;
  for (const each of inventory.weaponSlots) {
    if (roll(2) === 0) continue;
    build.equipWeapon(each, pick(roll, inventory.weapons));
    for (const socket of build.modSockets(each)) {
      if (roll(2) === 0) build.fitMod(each, socket.id, pick(roll, inventory.mods));
    }
  }
  for (let index = 0; index < build.quickhackSlots(); index++) {
    build.slotQuickhack(index, pick(roll, inventory.quickhacks));
    const tiers = build.quickhack(index)?.quickhack.tierList ?? [];
    if (tiers.length > 0) build.setQuickhackTier(index, pick(roll, tiers));
  }
  for (const each of inventory.quickAccessSlots) build.equipQuickItem(each, pick(roll, each.items));
  if (roll(2) === 0) {
    build.install(slot('arms-1'), item('monowire'));
    build.addLevel(catalog.perk('jailbreak'));
    build.slotArmQuickhack(
      pick(
        roll,
        inventory.quickhacks.filter((each) => each.category === 'control'),
      ),
    );
    const tiers = build.armQuickhack()?.quickhack.tierList ?? [];
    if (tiers.length > 0) build.setArmQuickhackTier(pick(roll, tiers));
  }
  return build;
};

// Every slot open and filled: Technical Ability 20 with the perks that open the slots and the
// Cellular Adapter. A Ballistic Coprocessor sits beside Together Forever, as no smart link goes in
// beside another.
const loadedBuild = (): Build => {
  const build = maxedBuild(catalog);
  for (let level = 3; level < 20; level++) build.raise('technical-ability');
  for (const id of ['ambidextrous', 'built-different', 'edgerunner'] as const) {
    maxWithParents(build, catalog.perk(id));
  }
  const loadout: readonly (readonly [SlotId, CyberwareId])[] = [
    ['operating-system-1', 'chrome-compressor'],
    ['frontal-cortex-1', 'ram-upgrade'],
    ['frontal-cortex-2', 'mechatronic-core'],
    ['frontal-cortex-3', 'self-ice'],
    ['arms-1', 'toxic-projectile-launch-system'],
    ['skeleton-1', 'bionic-joints'],
    ['skeleton-2', 'titanium-bones'],
    ['skeleton-3', 'universal-booster'],
    ['nervous-system-1', 'kerenzikov'],
    ['nervous-system-2', 'reflex-tuner'],
    ['nervous-system-3', 'visual-cortex-support'],
    ['integumentary-system-1', 'cellular-adapter'],
    ['integumentary-system-2', 'subdermal-armor'],
    ['integumentary-system-3', 'optical-camo'],
    ['face-1', 'kiroshi-the-oracle-optics'],
    ['face-2', 'behavioral-imprint-synced-faceplate'],
    ['hands-1', 'ballistic-coprocessor'],
    ['hands-2', 'tattoo-together-forever'],
    ['circulatory-system-1', 'biomonitor'],
    ['circulatory-system-2', 'blood-pump'],
    ['circulatory-system-3', 'second-heart'],
    ['legs-1', 'reinforced-tendons'],
  ];
  for (const [id, cyberware] of loadout) build.install(slot(id), item(cyberware));
  return build;
};

type ArmedWeapon = readonly [
  WeaponSlotId,
  WeaponId,
  readonly (readonly [ModSocketId, WeaponModId])[],
];

// Every slot filled, cyberware, weapons, mods, quickhacks and quick access items: the loaded build with
// a cyberdeck for Chrome Compressor, no cyberware in the combat gadget slot and a Bounce Back in place
// of its Blood Pump.
const armedBuild = (): Build => {
  const build = loadedBuild();
  build.install(slot('integumentary-system-3'), item('proxishield'));
  build.install(slot('arms-1'), item('mantis-blades'));
  build.install(OS, item('arasaka-shadow'));
  const weapons: readonly ArmedWeapon[] = [
    [
      'weapon-1',
      'm251s-ajax',
      [
        ['scope', 'jue'],
        ['muzzle', 'rc-7-strigoi'],
        ['mod-1', 'big-mag'],
        ['mod-2', 'better-half'],
      ],
    ],
    [
      'weapon-2',
      'coronation',
      [
        ['mod-1', 'pinpoint'],
        ['mod-2', 'zenith'],
        ['mod-3', 'parallax'],
        ['mod-4', 'spinetickler'],
      ],
    ],
    [
      'weapon-3',
      'nekomata',
      [
        ['scope', 'e305-prospecta'],
        ['mod-1', 'spinetickler'],
        ['mod-2', 'stabilizer'],
      ],
    ],
  ];
  for (const [id, weapon, mods] of weapons) {
    build.equipWeapon(weaponSlot(id), catalog.inventory.weapon(weapon));
    for (const [socket, mod] of mods)
      build.fitMod(weaponSlot(id), socket, catalog.inventory.mod(mod));
  }
  const quickhacks: readonly (readonly [QuickhackId, QuickhackTier])[] = [
    ['overheat', 'iconic'],
    ['short-circuit', '3'],
    ['contagion', '5'],
    ['synapse-burnout', '2'],
    ['ping', 'iconic'],
    ['memory-wipe', '4'],
    ['cyberpsychosis', '4'],
    ['system-collapse', 'iconic'],
  ];
  quickhacks.forEach(([id, tier], index) => {
    build.slotQuickhack(index, catalog.inventory.quickhack(id));
    build.setQuickhackTier(index, tier);
  });
  const items: readonly (readonly ['health' | 'grenade', QuickAccessItemId])[] = [
    ['health', 'bounce-back'],
    ['grenade', 'emp-grenade'],
  ];
  for (const [id, quickItem] of items) {
    const quickSlot = catalog.inventory.quickAccessSlot(id);
    const found = quickSlot.items.find((each) => each.id === quickItem);
    if (found !== undefined) build.equipQuickItem(quickSlot, found);
  }
  return build;
};

// The armed build with Clutch Padding in place of the Blood Pump, pinned while the Blood Pump kept a
// health item out of its slot.
const filledBuild = (): Build => {
  const build = armedBuild();
  build.install(slot('circulatory-system-2'), item('clutch-padding'));
  return build;
};

// Optical Camo and a Projectile Launch System installed, the launcher chosen for the grenade slot.
const launcherBuild = (): Build => {
  const build = maxedBuild(catalog);
  build.install(slot('integumentary-system-1'), item('optical-camo'));
  build.install(slot('arms-1'), item('projectile-launch-system'));
  build.chooseQuickSlotTaker(
    catalog.inventory.quickAccessSlot('grenade'),
    item('projectile-launch-system'),
  );
  return build;
};

// The small build with a Liberty behind a silencer and a MaxDoc, pinned with the inventory.
const smallArmedBuild = (): Build => {
  const build = smallBuild();
  build.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('liberty'));
  build.fitMod(weaponSlot('weapon-1'), 'muzzle', catalog.inventory.mod('cs-1-taipan'));
  const health = catalog.inventory.quickAccessSlot('health');
  const maxdoc = health.items.find((each) => each.id === 'maxdoc');
  if (maxdoc !== undefined) build.equipQuickItem(health, maxdoc);
  return build;
};

// The small armed build with an Overture beside its Liberty, a Pinpoint on the Overture.
const dualArmedBuild = (): Build => {
  const build = smallArmedBuild();
  const second = weaponSlot('weapon-1-second');
  build.equipWeapon(second, catalog.inventory.weapon('overture'));
  build.fitMod(second, 'mod-1', catalog.inventory.mod('pinpoint'));
  return build;
};

// The small armed build with a Weapon Glitch in its Monowire, which Jailbreak opens, or without it.
const monowireBuild = (quickhack: QuickhackId | null = 'weapon-glitch'): Build => {
  const build = smallArmedBuild();
  build.install(slot('arms-1'), item('monowire'));
  build.addLevel(catalog.perk('jailbreak'));
  if (quickhack !== null) build.slotArmQuickhack(catalog.inventory.quickhack(quickhack));
  return build;
};

// Every attribute point and every perk and Relic point spent, with as many perk shards as given.
const fullBuild = (perkShards = 14): Build => {
  const build = maxedBuild(catalog);
  build.setPerkShards(perkShards);
  for (const id of ['body', 'reflexes', 'technical-ability', 'cool'] as const) {
    for (let level = 3; level < 20; level++) build.raise(id);
  }
  for (let pass = 0; pass < 3; pass++) {
    for (const perk of catalog.perks) build.addLevel(perk);
  }
  return build;
};

// The full build pinned before skills and shards joined the code, when there were 80 perk points:
// what 11 perk shards give, with every shard back afterwards.
const pinnedFullBuild = (): Build => {
  const build = fullBuild(11);
  build.setPerkShards(14);
  return build;
};

// The build of the screenshot that put Double Trouble and Ninjutsu right.
const smallBuild = (): Build => {
  const build = maxedBuild(catalog);
  for (let level = 3; level < 15; level++) build.raise('cool');
  for (const id of ['feline-footwork', 'double-trouble', 'ninjutsu'] as const) {
    const perk = catalog.perk(id);
    while (build.canAddLevel(perk)) build.addLevel(perk);
  }
  return build;
};

// The code's own arithmetic, to write a code the planner would never write. A code of today has no
// mark, a `..`, `~` or `.` code has one before its number.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const valueOf = (code: string): bigint =>
  Array.from(code.replace(/^(?:\.\.|[~.])/, '')).reduce(
    (value, char) => value * 64n + BigInt(ALPHABET.indexOf(char)),
    0n,
  );
const codeOf = (value: bigint, mark = ''): string => {
  let code = '';
  for (let rest = value; code === '' || rest > 0n; rest /= 64n) {
    code = (ALPHABET[Number(rest % 64n)] ?? '') + code;
  }
  return `${mark}${code}`;
};
// Cool is the fifth attribute digit, and each attribute digit has 18 values.
const COOL_DIGIT = 18n ** 4n;
// A perk's digit after the five attributes and the perks before it, each of radix the points it can
// take plus one: its levels times what a level costs.
const perkDigits = (perks: typeof catalog.perks): bigint =>
  perks.reduce((weight, perk) => weight * BigInt(perk.levels * perk.cost + 1), 18n ** 5n);
const perkDigit = (id: PerkId): bigint =>
  perkDigits(catalog.perks.slice(0, catalog.perks.indexOf(catalog.perk(id))));
// The first skill digit comes after the five attributes and every perk.
const FIRST_SKILL_DIGIT = perkDigits(catalog.perks);
// The radix of the tier digit after each cyberware item, weapon and quick access item: 11 in a `~`
// or `.` code, and 1, a digit that takes no room, in a code of today, which has none. Every digit up
// to the cyberware is in the same place in every layout.
const TIERED = 11n;
const UNTIERED = 1n;
// The first slot's item digit comes after the five skills, the perk shards and the shard capacity.
// Each slot then has an item digit of 32 values and its tier digit.
const FIRST_SLOT_DIGIT = FIRST_SKILL_DIGIT * 60n ** 5n * 15n * 75n;
const itemDigit = (id: SlotId, tier = UNTIERED): bigint =>
  FIRST_SLOT_DIGIT * (32n * tier) ** BigInt(catalog.cyberware.slots.indexOf(slot(id)));
const tierDigit = (id: SlotId): bigint => itemDigit(id, TIERED) * 32n;
// The inventory comes after the 22 slots. Each weapon slot has a weapon digit of 256 values, its
// tier digit, a scope and a muzzle digit of 32 and four mod digits of 64.
const firstWeaponDigit = (tier: bigint): bigint => FIRST_SLOT_DIGIT * (32n * tier) ** 22n;
const weaponSlotDigits = (tier: bigint): bigint => 256n * tier * 32n * 32n * 64n ** 4n;
const weaponDigit = (id: WeaponSlotId, tier = UNTIERED): bigint =>
  firstWeaponDigit(tier) *
  weaponSlotDigits(tier) ** BigInt(catalog.inventory.weaponSlots.indexOf(weaponSlot(id)));
// Then, after the three weapon slots, per cyberdeck slot a quickhack digit of 32 and a tier digit of
// 6, then the health item and the grenade, each with an item digit of 32 and its tier digit.
const quickhackDigit = (index: number, tier = UNTIERED): bigint =>
  firstWeaponDigit(tier) * weaponSlotDigits(tier) ** 3n * 192n ** BigInt(index);

// Codes the planner wrote in the `.` layout, before the alternative weapons left the build. Shared
// links carry them, so each must keep opening the same build.
const LEGACY = {
  small: '.QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  // Written before the skills and shards joined the code.
  full: '.r1ABqNEW91VdbM3gAAPdOu5q4-lV15H0HvUBg0iX',
  // The loaded build, written before the inventory joined the code.
  loaded: '.DjOelvFO8KODdieA3pg43KEXgFlmKm9dcTR6myYWLQgAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
  smallArmed:
    '.BlsY_qCSgtNcCo3WNALqMcn7_bYH-EgAAAAAAAAAAAAAAAAAAAAAADTbHMzr9cyMyVKa6F2qKcRh1hTLAAAAAAAAAAAAAAAAAAQcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  // The armed build with three alternatives as well: a Kyubi X-MOD2 at tier 3 with a scope, a muzzle
  // and two mods, a Katana at 5++ with two mods and a Carnage at tier 3 with one.
  armed:
    '.WJaAcNGVbt2bIXqPn4EvGOj7ENlGgZR3jb5kOF02yLGJvfoRRXUlg-btyUoVbSKzknk_4ogtqnKBypR1jZzGNhZgU0yvM9ZvxnwDIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
} as const;

// Codes the planner wrote while a cyberware item's, a weapon's and a quick access item's tier could
// be chosen, with tiers below the top. Shared links carry them, so each must keep opening, with
// every item at its top.
const LOWERED_TIERS = {
  // The loaded build with its operating system at T3+, its nervous system at T2 and its legs at T4.
  loaded: '~DjOelvFO8KODdieA3pg43KEXgFlmKm9dcTR6myYWLQgAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
  // The small armed build with its Liberty at tier 2.
  smallArmed:
    '~E4804EV2tKT6KhiAVjOrM3lQ8jlpgADTbHMzr9cyMyVKa6F2qKcRh1hTLAAAAAAAAAAAAAAAAAAQcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  // The armed build with its Ajax at tier 4, the loaded build's lowered cyberware, its Bounce Back
  // at T5 and its EMP Grenade at T3.
  armed:
    '~BEJ59mwrWDpa7vQDakRwB2gFnHxuWxBP-pUYB7FyKzknk_4ogtqnKBypR1jZzGNhZgU0yvM9ZvxnwDIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
  // The filled build with its Bounce Back at T5 and its EMP Grenade at T3.
  filled:
    '~BEJ59mwrWDpa7vQDakRwB2gFnHxuWxBP-pSBqrdocDIimu0mfApB_JLWbR0rsYzqvKz3AwE9ZvxnwDIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
} as const;
// The loaded build as the planner wrote it in the `~` layout, before the inventory joined the code.
const WRITTEN_LOADED =
  '~ImADTFVKgoUxUutPTJJYMxvqsfvgRGsfRRP14VkrcgAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE';
// Codes the planner writes today, with no mark and no tier digits. The named one is the small build
// with the name of the accents and emoji test below.
const WRITTEN = {
  empty: 'fv3gmhHktXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  small: 'QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  loaded: 'F1DMo0NzxN-BVFU4OiHQceW9kPWf8gAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
  filled:
    '5sMG9vRjl4ijH1Nh6PSV9Pj-HZWnffLEZHsdWjaaYhHLw2whLFj6ekiMozZkjIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
  dualArmed:
    'Ha5a1c_7j-HFrT1YHgcgAAAAAAAAAAAAAABF8isG7Nn1mUOTAAAAAAAAAAAAAAAAAAQcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  launcher:
    'EzSNgL3TKX3lKcwAAAAAAAAAAAAAAAAAAAAAAAAAACLhGsEWmHj_7nzdbIwgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  monowire:
    '33rLq4mZKKGwcgAAAAAAAAAAAAAABF8isG7Nn1mUOTAAAEXCNYIjYaJ5kQcItKW0NPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  named: 'QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA.w4FydsOtenTFsXLFkSBuaW5qYSDwn6W3',
} as const;
// The codes of the monowire build with a Weapon Glitch in its Monowire, at its top tier and at tier 3.
const WRITTEN_ARM_QUICKHACK = {
  iconic:
    '*CnnBjApzLeeURVgAAAAAAAAAAAAAADR1sbW_BAELW0ykAAAEXCNYIjYaJ5kQcItKW0NPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
  tier3:
    '*CnnBjApzLeeURVgAAAAAAAAAAAAAADR2gvxfimswQrlUAAAEXCNYIjYaJ5kQcItKW0NPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
} as const;
// The code 0.7.26 wrote for the monowire build with a Weapon Glitch in its Monowire, at its top tier.
const WRITTEN_TOP_ARM_QUICKHACK =
  '..b71l1cTMlFDYOQAAAAAAAAAAAAAAAi-VtFq-8eLkRDEAAAEXCNYIjYaJ5kQcItKW0NPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA';
// The planner wrote the loaded build and the builds made from it with Smart Link, the sixth Hands
// item, in the first Hands slot beside Together Forever, which the game does not allow. These codes
// open without the tattoo since, and the same code with the first Hands item, Ballistic Coprocessor,
// in place of Smart Link is what the loaded build is now.
const withCoprocessor = (written: string): string =>
  codeOf(valueOf(written) - 5n * itemDigit('hands-1', TIERED), written.charAt(0));
// An item's digit: its place among its system's items from 1, or 0 for none.
const itemNumber = (id: CyberwareId | null): bigint => {
  if (id === null) return 0n;
  const found = item(id);
  return BigInt(catalog.cyberware.system(found.system).items.indexOf(found) + 1);
};
// The loaded build's `~` code with the given items in its two Hands slots, both of which it opens.
const handsCode = (first: CyberwareId | null, second: CyberwareId | null): string =>
  codeOf(
    valueOf(withCoprocessor(WRITTEN_LOADED)) +
      (itemNumber(first) - itemNumber('ballistic-coprocessor')) * itemDigit('hands-1', TIERED) +
      (itemNumber(second) - itemNumber('tattoo-together-forever')) * itemDigit('hands-2', TIERED),
    '~',
  );
// The `~` code of a build with nothing but the given items in its first two Frontal Cortex slots.
const cortexCode = (first: CyberwareId | null, second: CyberwareId | null): string =>
  codeOf(
    itemNumber(first) * itemDigit('frontal-cortex-1', TIERED) +
      itemNumber(second) * itemDigit('frontal-cortex-2', TIERED),
    '~',
  );
const opened = (code: string): string | null => {
  const decoded = codec.decode(code);
  return decoded && codec.encode(decoded);
};
// The code of a build with a digit put between the cyberware and the weapons behind the mark.
const codeWithDigit = (build: Build, mark: string, digit: bigint, radix: bigint): string => {
  const value = valueOf(codec.encode(build));
  const weapons = firstWeaponDigit(UNTIERED);
  return codeOf((value % weapons) + weapons * (digit + radix * (value / weapons)), mark);
};
// The `*` layout puts the arm weapon's quickhack there, of 32 values, and its tier, of 6, counted down
// from its highest. The `..` layout of 0.7.26 puts the quickhack alone.
const armQuickhackCode = (build: Build, digit: bigint, tier = 0n): string =>
  codeWithDigit(build, '*', digit + 32n * tier, 32n * 6n);
const topArmQuickhackCode = (build: Build, digit: bigint): string =>
  codeWithDigit(build, '..', digit, 32n);
const quickhackNumber = (id: QuickhackId): bigint =>
  BigInt(catalog.inventory.quickhacks.indexOf(catalog.inventory.quickhack(id)) + 1);
// The health item's digits come after the eight quickhack slots, then the grenade's.
const grenadeDigit = (tier = UNTIERED): bigint => quickhackDigit(8, tier) * 32n * tier;
const GRENADE_TIER = grenadeDigit(TIERED) * 32n;
// After the grenade's tier digit come the three second hands, each with a weapon slot's digits.
const secondWeaponDigit = (id: WeaponSlotId, tier = UNTIERED): bigint =>
  grenadeDigit(tier) *
  32n *
  tier *
  weaponSlotDigits(tier) ** BigInt(catalog.inventory.secondWeaponSlots.indexOf(weaponSlot(id)));
const weaponNumber = (id: WeaponId): bigint =>
  BigInt(catalog.inventory.weapons.indexOf(catalog.inventory.weapon(id)) + 1);
// The small armed build's pinned code in each layout, and the place it can hold a weapon in after
// Weapon 1: its secondary weapon, or Weapon 2 in a `.` code, which has no secondary weapons.
const SMALL_ARMED_LAYOUTS = [
  {
    mark: '',
    value: valueOf(WRITTEN.dualArmed) % secondWeaponDigit('weapon-1-second'),
    tier: UNTIERED,
    later: 'weapon-1-second',
    laterDigit: secondWeaponDigit('weapon-1-second'),
  },
  {
    mark: '~',
    value: valueOf(LOWERED_TIERS.smallArmed),
    tier: TIERED,
    later: 'weapon-1-second',
    laterDigit: secondWeaponDigit('weapon-1-second', TIERED),
  },
  {
    mark: '.',
    value: valueOf(LEGACY.smallArmed),
    tier: TIERED,
    later: 'weapon-2',
    laterDigit: weaponDigit('weapon-2', TIERED),
  },
] as const;
type SmallArmedLayout = (typeof SMALL_ARMED_LAYOUTS)[number];
// The small armed build's code in the layout with the first weapon in place of its Liberty, the
// silencer kept, and the later weapon, if any, in the later place with a Pinpoint in its first mod
// slot. A weapon slot's tier, scope and muzzle digits come between the weapon and that mod digit.
const smallArmedWith = (
  layout: SmallArmedLayout,
  first: WeaponId,
  later: WeaponId | null,
  laterTierDigit = 0n,
): string => {
  const { mark, value, tier, laterDigit } = layout;
  const weaponMods = catalog.inventory.mods.filter((mod) => mod.slot === 'weapon-mod');
  const pinpoint = BigInt(weaponMods.indexOf(catalog.inventory.mod('pinpoint')) + 1);
  const laterPlace =
    later === null
      ? 0n
      : laterDigit * (weaponNumber(later) + 256n * (laterTierDigit + tier * 32n * 32n * pinpoint));
  const firstWeapon =
    (weaponNumber(first) - weaponNumber('liberty')) * weaponDigit('weapon-1', tier);
  return codeOf(value + firstWeapon + laterPlace, mark);
};

describe('createBuildCodec', () => {
  it('writes a build with every skill at 60 and nothing else as A, and opens the ~A it wrote before as it', () => {
    expect([codec.encode(maxedBuild(catalog)), opened('~A')]).toEqual(['A', 'A']);
  });

  // Shared links carry these. A data change that alters them breaks every link already out there.
  it('writes the codes of today with no mark', () => {
    const named = smallBuild();
    named.rename('Árvíztűrő ninja \u{1F977}');

    const codes = {
      empty: codec.encode(new Build(catalog)),
      small: codec.encode(smallBuild()),
      loaded: codec.encode(loadedBuild()),
      filled: codec.encode(filledBuild()),
      dualArmed: codec.encode(dualArmedBuild()),
      launcher: codec.encode(launcherBuild()),
      monowire: codec.encode(monowireBuild(null)),
      named: codec.encode(named),
    };

    expect(codes).toEqual(WRITTEN);
    expect(Object.values(codes).map(opened)).toEqual(Object.values(WRITTEN));
  });

  // Its tier digits sit where a code of today has the next slot's item, so the same number cannot
  // stand without its mark.
  it('refuses the number of a ~ code with cyberware or items written with no mark', () => {
    const codes = [
      withCoprocessor(WRITTEN_LOADED),
      withCoprocessor(LOWERED_TIERS.filled),
      LOWERED_TIERS.smallArmed,
    ];

    const decoded = codes.map((code) => codec.decode(code.slice(1)));

    expect(codes.map(opened)).not.toContain(null);
    expect(decoded).toEqual([null, null, null]);
  });

  it('refuses trailing text after a code of today', () => {
    const code = WRITTEN.filled;
    const inputs = [
      `${code}~`,
      `${code}.`,
      `${code}!`,
      `${code} `,
      `${code}.U29sbw.`,
      `${code}.U29sbw~`,
      `${code}${'A'.repeat(200)}`,
    ];

    expect(codec.decode(code)).not.toBeNull();
    expect(inputs.map((input) => codec.decode(input))).toEqual(inputs.map(() => null));
  });

  it('writes a quickhack in the arm weapon and its tier after the cyberware behind a * mark, and reads them back', () => {
    const glitch = catalog.inventory.quickhack('weapon-glitch');

    for (const [fromTop, tier] of glitch.tierList.toReversed().entries()) {
      const build = monowireBuild();
      build.setArmQuickhackTier(tier);
      const code = codec.encode(build);
      const decoded = codec.decode(code);

      expect(code).toBe(
        armQuickhackCode(monowireBuild(null), quickhackNumber('weapon-glitch'), BigInt(fromTop)),
      );
      expect(decoded?.armQuickhack()).toEqual({ quickhack: glitch, tier, ram: 0 });
      expect(decoded?.weapon(weaponSlot('weapon-1'))?.weapon.id).toBe('liberty');
      expect(opened(code)).toBe(code);
    }
  });

  it('writes the pinned code of a quickhack in the arm weapon at a chosen tier', () => {
    const build = monowireBuild();
    build.setArmQuickhackTier('3');

    expect([codec.encode(monowireBuild()), codec.encode(build)]).toEqual([
      WRITTEN_ARM_QUICKHACK.iconic,
      WRITTEN_ARM_QUICKHACK.tier3,
    ]);
  });

  it('opens a .. code of 0.7.26 with the quickhack at its top tier, and writes it behind * from then on', () => {
    const code = WRITTEN_TOP_ARM_QUICKHACK;

    const decoded = codec.decode(code);

    expect(code).toBe(topArmQuickhackCode(monowireBuild(null), quickhackNumber('weapon-glitch')));
    expect(decoded?.armQuickhack()?.quickhack.id).toBe('weapon-glitch');
    expect(decoded?.armQuickhack()?.tier).toBe('iconic');
    expect(opened(code)).toBe(codec.encode(monowireBuild()));
    expect(opened(`${code}.U29sbw`)).toBe(`${codec.encode(monowireBuild())}.U29sbw`);
  });

  it('writes the build with no mark again once the quickhack is out of the arm weapon', () => {
    const build = monowireBuild();

    build.removeArmQuickhack();

    expect(codec.encode(build)).toBe(WRITTEN.monowire);
  });

  it('reads back a named build with a quickhack in its arm weapon', () => {
    const build = monowireBuild();
    build.rename('Solo');

    const code = codec.encode(build);

    expect(code).toBe(`${codec.encode(monowireBuild())}.U29sbw`);
    expect(codec.decode(code)?.name()).toBe('Solo');
    expect(opened(code)).toBe(code);
  });

  // Without a quickhack the build has its code of today, so a * or .. code of it is a second spelling.
  it('refuses a * or .. code with no quickhack, one of another category or one past the list', () => {
    const digits = [0n, quickhackNumber('overheat'), quickhackNumber('ping'), 31n];

    const decoded = [armQuickhackCode, topArmQuickhackCode].flatMap((codeWith) =>
      digits.map((digit) => codec.decode(codeWith(monowireBuild(null), digit))),
    );

    expect(decoded).toEqual(decoded.map(() => null));
  });

  // Weapon Glitch comes in five tiers from tier 2, Reboot Optics in six from tier 1.
  it('refuses a * code with a tier the quickhack does not come in', () => {
    const lowest = (id: QuickhackId): Build | null =>
      codec.decode(armQuickhackCode(monowireBuild(null), quickhackNumber(id), 5n));

    expect(lowest('weapon-glitch')).toBeNull();
    expect(lowest('reboot-optics')?.armQuickhack()?.tier).toBe('1');
  });

  it('refuses a * or .. code of a build without Jailbreak or without a Monowire', () => {
    const unperked = monowireBuild(null);
    unperked.removeLevel(catalog.perk('jailbreak'));
    const blades = monowireBuild(null);
    blades.install(slot('arms-1'), item('mantis-blades'));

    for (const codeWith of [armQuickhackCode, topArmQuickhackCode]) {
      const decoded = [monowireBuild(null), unperked, blades].map((build) =>
        codec.decode(codeWith(build, quickhackNumber('weapon-glitch'))),
      );

      expect(decoded[0]?.armQuickhack()?.quickhack.id).toBe('weapon-glitch');
      expect(decoded.slice(1)).toEqual([null, null]);
    }
  });

  // Takes 2.5 s on its own, so the 5 s default failed it whenever the machine was busy.
  it('reads back every random build exactly', () => {
    let armQuickhacks = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const build = randomBuild(seed);

      const code = codec.encode(build);
      const decoded = codec.decode(code);

      expect(decoded === null ? null : codec.encode(decoded), `seed ${seed}`).toBe(code);
      if (code.startsWith('*')) armQuickhacks++;
    }
    expect(armQuickhacks).toBeGreaterThan(50);
  }, 20_000);

  it('writes a build with every point spent in under a hundred characters', () => {
    const build = fullBuild();

    const code = codec.encode(build);

    expect(build.perkPointsLeft()).toBe(0);
    expect(code.length).toBeLessThan(100);
    expect(codec.decode(code) && codec.encode(codec.decode(code) ?? build)).toBe(code);
  });

  it('rejects text that is not a whole build code', () => {
    const inputs = [
      '',
      '.',
      '..',
      '...',
      '~',
      'not a code',
      '.!',
      '..!',
      '~!',
      '!A',
      '~~A',
      '..A',
      '...A',
      '.~A',
      '~.A',
      `.${'z'.repeat(200)}`,
      `..${'z'.repeat(200)}`,
      `~${'z'.repeat(200)}`,
      'z'.repeat(200),
    ];

    expect(inputs.map((input) => codec.decode(input))).toEqual(inputs.map(() => null));
  });

  it('rejects a code whose perk levels the rules do not let in', () => {
    const code = codec.encode(smallBuild());
    // The same perks with Cool back at 3, where Ninjutsu and the rest stay closed.
    const withoutCool = codeOf(valueOf(code) - 12n * COOL_DIGIT);

    expect(codec.decode(code)?.level(catalog.perk('ninjutsu'))).toBe(3);
    expect(codec.decode(withoutCool)).toBeNull();
  });

  it('writes a bought Relic milestone as its 3 points and reads it back bought', () => {
    const build = maxedBuild(catalog);
    build.addLevel(catalog.perk('jailbreak'));
    build.addLevel(catalog.perk('spatial-mapping'));

    const code = codec.encode(build);
    const decoded = codec.decode(code);

    expect((valueOf(code) / perkDigit('jailbreak')) % 4n).toBe(3n);
    expect([decoded?.level(catalog.perk('jailbreak')), decoded?.spentIn('relic')]).toEqual([1, 4]);
    expect(decoded && codec.encode(decoded)).toBe(code);
  });

  // A code written while a Relic milestone had three levels of a point can hold one or two.
  it('opens a Relic milestone digit of 1 or 2 in a ~ or . code with the milestone not bought', () => {
    const codes = ['~', '.'].flatMap((mark) =>
      [1n, 2n].map((points) => codeOf(points * perkDigit('jailbreak'), mark)),
    );

    const decoded = codes.map((code) => codec.decode(code));

    expect(decoded.map((build) => build?.level(catalog.perk('jailbreak')))).toEqual([0, 0, 0, 0]);
    expect(decoded.map((build) => build && codec.encode(build))).toEqual(['A', 'A', 'A', 'A']);
  });

  // No planner wrote a code of today while a milestone had three levels.
  it('refuses a Relic milestone digit of 1 or 2 in a code of today', () => {
    const codes = [1n, 2n].map((points) => codeOf(points * perkDigit('jailbreak')));

    expect(codes.map((code) => codec.decode(code))).toEqual([null, null]);
  });

  // A perk below a milestone needed it at 3 then too, so no code the planner wrote holds this.
  it('rejects a code with a perk under a Relic milestone digit of 1 or 2', () => {
    const codes = ['~', ''].map((mark) =>
      codeOf(2n * perkDigit('jailbreak') + perkDigit('spatial-mapping'), mark),
    );

    expect(codes.map((code) => codec.decode(code))).toEqual([null, null]);
  });

  // Shared links carry these. A data change that alters them breaks every link already out there.
  it('opens the ~ codes it wrote before as the same builds and writes them with no mark', () => {
    const codes = [
      '~QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
      '~r1ABqNEW91VdbM3gAAPdOu5q4-lV15H0HvUBg0iX',
      withCoprocessor(WRITTEN_LOADED),
      '~QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA.w4FydsOtenTFsXLFkSBuaW5qYSDwn6W3',
    ];

    const written = codes.map(opened);

    expect(written).toEqual([
      WRITTEN.small,
      codec.encode(pinnedFullBuild()),
      WRITTEN.loaded,
      WRITTEN.named,
    ]);
    expect(written.map((code) => code && opened(code))).toEqual(written);
  });

  it('opens every code it wrote with Smart Link beside Together Forever without the tattoo, and moves nothing else', () => {
    const written = [
      LEGACY.loaded,
      LEGACY.armed,
      LOWERED_TIERS.loaded,
      LOWERED_TIERS.armed,
      LOWERED_TIERS.filled,
      WRITTEN_LOADED,
    ];
    const tattoo = itemNumber('tattoo-together-forever') * itemDigit('hands-2', TIERED);

    const decoded = written.map((code) => codec.decode(code));
    // The same codes with the second Hands slot empty, which the rules take as they are.
    const emptied = written.map((code) => opened(codeOf(valueOf(code) - tattoo, code.charAt(0))));

    expect(
      written.map((code) =>
        (['hands-1', 'hands-2'] as const).map(
          (id) => (valueOf(code) / itemDigit(id, TIERED)) % 32n,
        ),
      ),
    ).toEqual(written.map(() => [6n, 8n]));
    expect(
      decoded.map((build) =>
        (['hands-1', 'hands-2'] as const).map((id) => build?.installed(slot(id))?.item.id ?? null),
      ),
    ).toEqual(written.map(() => ['smart-link', null]));
    expect(decoded.map((build) => build && codec.encode(build))).toEqual(emptied);
    expect(emptied).not.toContain(null);
  });

  it("opens a ~ code holding two items that exclude each other with the earlier slot's item, and keeps an item beside one it does not exclude", () => {
    const codes = [
      [handsCode('smart-link', 'tattoo-together-forever'), handsCode('smart-link', null)],
      [
        handsCode('tattoo-johnnys-special', 'smart-link'),
        handsCode('tattoo-johnnys-special', null),
      ],
      [
        handsCode('tattoo-tyger-claws-dermal-imprint', 'tattoo-johnnys-special'),
        handsCode('tattoo-tyger-claws-dermal-imprint', null),
      ],
      [cortexCode('axolotl', 'newton-module'), cortexCode('axolotl', null)],
      [cortexCode('newton-module', 'axolotl'), cortexCode('newton-module', null)],
      [
        handsCode('handle-wrap', 'tattoo-together-forever'),
        handsCode('handle-wrap', 'tattoo-together-forever'),
      ],
      [cortexCode('axolotl', 'ram-upgrade'), cortexCode('axolotl', 'ram-upgrade')],
    ] as const;

    const kept = codes.map(([, each]) => opened(each));

    expect(codes.map(([written]) => opened(written))).toEqual(kept);
    expect(kept).not.toContain(null);
  });

  it('refuses a code of today holding two items that exclude each other', () => {
    const loaded = valueOf(WRITTEN.loaded);
    const hands = (first: CyberwareId, second: CyberwareId): string =>
      codeOf(
        loaded +
          (itemNumber(first) - itemNumber('ballistic-coprocessor')) * itemDigit('hands-1') +
          (itemNumber(second) - itemNumber('tattoo-together-forever')) * itemDigit('hands-2'),
      );
    const cortex = (first: CyberwareId, second: CyberwareId): string =>
      codeOf(
        itemNumber(first) * itemDigit('frontal-cortex-1') +
          itemNumber(second) * itemDigit('frontal-cortex-2'),
      );
    const codes = [
      hands('smart-link', 'tattoo-together-forever'),
      cortex('axolotl', 'newton-module'),
      hands('handle-wrap', 'tattoo-together-forever'),
      cortex('axolotl', 'ram-upgrade'),
    ];

    expect(codes.map((code) => codec.decode(code) !== null)).toEqual([false, false, true, true]);
  });

  it('leaves out an excluded item at a lower tier, and refuses a tier digit past its tiers', () => {
    const lowered = (id: CyberwareId, tier: bigint): string =>
      codeOf(valueOf(handsCode('smart-link', id)) + tier * tierDigit('hands-2'), '~');

    // Tyger Claws Dermal Imprint has eleven tiers, Johnny's Special one.
    const codes = [
      lowered('tattoo-tyger-claws-dermal-imprint', 3n),
      lowered('tattoo-johnnys-special', 0n),
      lowered('tattoo-johnnys-special', 1n),
    ];

    expect(codes.map(opened)).toEqual([
      opened(handsCode('smart-link', null)),
      opened(handsCode('smart-link', null)),
      null,
    ]);
    expect(opened(handsCode('smart-link', null))).not.toBeNull();
  });

  it('opens a code written with lower tiers with every cyberware item, weapon and quick item at its top', () => {
    const codes = [
      withCoprocessor(LOWERED_TIERS.loaded),
      LOWERED_TIERS.smallArmed,
      withCoprocessor(LOWERED_TIERS.armed),
      withCoprocessor(LOWERED_TIERS.filled),
    ];

    const decoded = codes.map((code) => codec.decode(code));

    expect(decoded.map((build) => build && codec.encode(build))).toEqual([
      codec.encode(loadedBuild()),
      codec.encode(smallArmedBuild()),
      codec.encode(armedBuild()),
      codec.encode(filledBuild()),
    ]);
    expect(decoded[0]?.installed(slot('nervous-system-1'))?.tier).toBe('T5++');
    expect(decoded[1]?.weapon(weaponSlot('weapon-1'))?.tier).toBe('5++');
    expect(
      [decoded[2], decoded[3]].map((build) =>
        catalog.inventory.quickAccessSlots.map((each) => build?.quickItem(each)?.tier),
      ),
    ).toEqual([
      ['5++', '5+'],
      ['5++', '5+'],
    ]);
  });

  it('reads the . codes it wrote before as the same builds', () => {
    const codes = [LEGACY.small, LEGACY.full, withCoprocessor(LEGACY.loaded)];

    const read = codes.map((code) => {
      const decoded = codec.decode(code);
      return decoded === null ? null : codec.encode(decoded);
    });

    expect(read).toEqual([
      codec.encode(smallBuild()),
      codec.encode(pinnedFullBuild()),
      codec.encode(loadedBuild()),
    ]);
  });

  it('writes the number of a . code without cyberware, weapons, quickhacks and items with no mark', () => {
    const codes = [smallBuild(), pinnedFullBuild()].map((build) => codec.encode(build));

    expect(codes.map((code) => `.${code}`)).toEqual([LEGACY.small, LEGACY.full]);
  });

  it('rejects a . code whose perk levels the rules do not let in', () => {
    // The small build with Cool back at 3, where Ninjutsu and the rest stay closed.
    const withoutCool = codeOf(valueOf(LEGACY.small) - 12n * COOL_DIGIT, '.');

    expect(codec.decode(LEGACY.small)?.level(catalog.perk('ninjutsu'))).toBe(3);
    expect(codec.decode(withoutCool)).toBeNull();
  });

  it('reads a code written before the skills with every skill at 60 and every shard', () => {
    const decoded = codec.decode(LEGACY.full);

    expect(SKILLS.map((skill) => decoded?.skill(skill.id))).toEqual([60, 60, 60, 60, 60]);
    expect([decoded?.perkShards(), decoded?.shardCapacity()]).toEqual([14, 74]);
    expect([decoded?.perkPointsSpent(), decoded?.perkPointsLeft()]).toEqual([80, 3]);
  });

  it('reads a code whose skill digits are zero with every skill at 60 and every perk it holds', () => {
    const codes = ['~A', codec.encode(fullBuild())];

    const decoded = codes.map((code) => codec.decode(code));

    expect(codes.map((code) => (valueOf(code) / FIRST_SKILL_DIGIT) % 60n ** 5n)).toEqual([0n, 0n]);
    expect(decoded.map((build) => SKILLS.map((skill) => build?.skill(skill.id)))).toEqual([
      [60, 60, 60, 60, 60],
      [60, 60, 60, 60, 60],
    ]);
    expect(decoded.map((build) => build?.perkPointsSpent())).toEqual([0, 83]);
  });

  it('writes a new build with 59 in every skill digit and reads it back with every skill at 1', () => {
    const code = codec.encode(new Build(catalog));

    const decoded = codec.decode(code);

    // 60 - 1 in each of the five skill digits, and 0 in every other digit.
    expect(valueOf(code)).toBe(FIRST_SKILL_DIGIT * (60n ** 5n - 1n));
    expect(SKILLS.map((skill) => decoded?.skill(skill.id))).toEqual([1, 1, 1, 1, 1]);
    expect([decoded?.isEmpty(), decoded && codec.encode(decoded)]).toEqual([true, code]);
  });

  it('reads back a build with lowered skills and shards', () => {
    const build = smallBuild();
    build.setSkill('headhunter', 14);
    build.setSkill('engineer', 1);
    build.setPerkShards(3);
    build.setShardCapacity(20);

    const decoded = codec.decode(codec.encode(build));

    expect(SKILLS.map((skill) => decoded?.skill(skill.id))).toEqual([14, 60, 60, 60, 1]);
    expect([decoded?.perkShards(), decoded?.shardCapacity()]).toEqual([3, 20]);
    expect(decoded && codec.encode(decoded)).toBe(codec.encode(build));
  });

  it('rejects a code whose perks need more perk points than its skills give', () => {
    const code = codec.encode(fullBuild());
    // The same perks with Headhunter at 14, two perk points short.
    const lowerHeadhunter = codeOf(valueOf(code) + 46n * FIRST_SKILL_DIGIT);

    expect(codec.decode(code)?.perkPointsLeft()).toBe(0);
    expect(codec.decode(lowerHeadhunter)).toBeNull();
  });

  it('reads every code written before the cyberware with every slot empty', () => {
    const codes = [LEGACY.small, LEGACY.full];

    const slots = codes.map((code) => {
      const decoded = codec.decode(code);
      return catalog.cyberware.slots.filter((cyberwareSlot) => decoded?.installed(cyberwareSlot));
    });

    expect(slots).toEqual([[], []]);
  });

  it('reads back a build with every slot filled', () => {
    const build = loadedBuild();

    const code = codec.encode(build);
    const decoded = codec.decode(code);

    expect(catalog.cyberware.slots.filter((s) => build.installed(s) === null)).toEqual([]);
    expect(decoded?.installed(slot('nervous-system-1'))?.tier).toBe('T5++');
    expect(decoded && codec.encode(decoded)).toBe(code);
    expect(code.length).toBeLessThan(140);
  });

  it('opens the lowest tier of an item in a ~ code as its top and rejects a tier the item does not have', () => {
    const build = maxedBuild(catalog);
    build.install(slot('nervous-system-1'), item('kerenzikov'));
    const code = itemNumber('kerenzikov') * itemDigit('nervous-system-1', TIERED);
    // Kerenzikov has nine tiers, T2 to T5++, so its tier digit stops at 8.
    const lowest = codeOf(code + 8n * tierDigit('nervous-system-1'), '~');
    const belowLowest = codeOf(code + 9n * tierDigit('nervous-system-1'), '~');

    expect(codec.decode(lowest)?.installed(slot('nervous-system-1'))?.tier).toBe('T5++');
    expect(opened(lowest)).toBe(codec.encode(build));
    expect(codec.decode(belowLowest)).toBeNull();
  });

  it('rejects a code with an item in a slot the build has not opened', () => {
    // Smart Link, the sixth Hands item, in the second Hands slot without Ambidextrous.
    const codes = [
      codeOf(6n * itemDigit('hands-2')),
      codeOf(6n * itemDigit('hands-2', TIERED), '~'),
    ];

    expect(catalog.cyberware.system('hands').items.indexOf(item('smart-link'))).toBe(5);
    expect(codes.map((code) => codec.decode(code))).toEqual([null, null]);
  });

  it('rejects a code with an item past the end of its system', () => {
    const legs = BigInt(catalog.cyberware.system('legs').items.length);
    const codes = (count: bigint): readonly string[] => [
      codeOf(count * itemDigit('legs-1')),
      codeOf(count * itemDigit('legs-1', TIERED), '~'),
    ];

    expect(codes(legs).map((code) => codec.decode(code) !== null)).toEqual([true, true]);
    expect(codes(legs + 1n).map((code) => codec.decode(code))).toEqual([null, null]);
  });

  it('reads every code written before the inventory with an empty loadout', () => {
    const decoded = codec.decode(withCoprocessor(LEGACY.loaded));

    expect([decoded?.isInventoryEmpty(), decoded?.capacityUsed()]).toEqual([
      true,
      loadedBuild().capacityUsed(),
    ]);
  });

  // Shared links carry these. A data change that alters them breaks every link already out there.
  it('opens the ~ inventory code it wrote before as the same build', () => {
    expect(
      opened(
        '~E4804EV2tKT6KhiAVjOrM3lQ8jlpgADOufi0VdlV7mc9oBC3LcMLKbRDLAAAAAAAAAAAAAAAAAAQcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
      ),
    ).toBe(codec.encode(smallArmedBuild()));
  });

  it('reads the . inventory code it wrote before as the same build', () => {
    const decoded = codec.decode(LEGACY.smallArmed);

    expect(decoded && codec.encode(decoded)).toBe(codec.encode(smallArmedBuild()));
  });

  it('reads a . code with alternative weapons as the same build without them', () => {
    const decoded = codec.decode(withCoprocessor(LEGACY.armed));
    const { weaponSlots } = catalog.inventory;

    expect(weaponSlots.map((each) => decoded?.weapon(each)?.weapon.id)).toEqual([
      'm251s-ajax',
      'coronation',
      'nekomata',
    ]);
    expect(decoded?.quickhack(7)?.quickhack.id).toBe('system-collapse');
    expect(decoded && codec.encode(decoded)).toBe(codec.encode(armedBuild()));
  });

  it('reads back a build with every slot, weapon, mod socket and quickhack slot filled', () => {
    const build = filledBuild();
    const { weaponSlots } = catalog.inventory;

    const code = codec.encode(build);
    const decoded = codec.decode(code);

    expect(catalog.cyberware.slots.filter((each) => build.installed(each) === null)).toEqual([]);
    expect(weaponSlots.map((each) => Object.keys(build.weapon(each)?.mods ?? {}).length)).toEqual([
      4, 4, 3,
    ]);
    expect(Array.from({ length: 8 }, (_, index) => build.quickhack(index) !== null)).toEqual(
      Array.from({ length: 8 }, () => true),
    );
    expect(catalog.inventory.quickAccessSlots.map((each) => build.quickItem(each)?.tier)).toEqual([
      '5++',
      '5+',
    ]);
    expect(decoded && codec.encode(decoded)).toBe(code);
    expect([
      code,
      opened(
        withCoprocessor(
          '~18pu86f_-e4EYeT7nzBKW9o2L1GfhP-pSBqrdocDIimu0mfApB_JLWbR0rsYzqvKz3AwE9ZvxnwDIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
        ),
      ),
    ]).toEqual([WRITTEN.filled, WRITTEN.filled]);
    expect(code.length).toBe(97);
  });

  it('reads back the full build with a Bounce Back in place of its Blood Pump, the health item kept', () => {
    const health = catalog.inventory.quickAccessSlot('health');
    // Written with the Bounce Back at T5 and the EMP Grenade at T3, which open at their top.
    const written = withCoprocessor(
      '~BEJ59mwrWDpa7vQDakRwB2gFnHxuWxBP-pSBqrdoYb2lNaMgX-bkKjXuFwIx9tHqvKz3AwE9ZvxnwDIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
    );
    const atTop = withCoprocessor(
      '~18pu86f_-e4EYeT7nzBKW9o2L1GfhP-pSBqrdoYb2lNaMgX-bkKjXuFwIx9tHqvKz3AwE9ZvxnwDIAAAAAAAAAAAAPb2Nu37aCAAAAAAAAAAABWE',
    );

    const decoded = [written, atTop].map((code) => codec.decode(code));

    expect(
      decoded.map((build) => [build?.quickItem(health)?.item.id, build?.quickSlotTaker(health)]),
    ).toEqual([
      ['bounce-back', null],
      ['bounce-back', null],
    ]);
    expect(decoded.map((build) => build && codec.encode(build))).toEqual([
      codec.encode(armedBuild()),
      codec.encode(armedBuild()),
    ]);
  });

  it('rejects a code with a mod the weapon does not take', () => {
    const build = new Build(catalog);
    build.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('m251s-ajax'));
    const code = codec.encode(build);
    // The scope digit sits after the weapon digit. The first scope is a short scope, which an assault
    // rifle does not take, the eighth a long one.
    const scope = weaponDigit('weapon-1') * 256n;

    expect(
      codec.decode(codeOf(valueOf(code) + 8n * scope))?.weapon(weaponSlot('weapon-1'))?.mods,
    ).toEqual({ scope: catalog.inventory.mod('mk-2x-grandstand') });
    expect(codec.decode(codeOf(valueOf(code) + 1n * scope))).toBeNull();
  });

  it('rejects a code with an iconic mod in two sockets', () => {
    const build = new Build(catalog);
    build.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('nekomata'));
    build.fitMod(weaponSlot('weapon-1'), 'mod-1', catalog.inventory.mod('disjunctor'));
    const code = codec.encode(build);
    // The second mod digit follows the weapon, scope, muzzle and first mod digits.
    const secondMod = weaponDigit('weapon-1') * 256n * 32n * 32n * 64n;
    const weaponMods = catalog.inventory.mods.filter((mod) => mod.slot === 'weapon-mod');
    const number = (id: WeaponModId) =>
      BigInt(weaponMods.indexOf(catalog.inventory.mod(id)) + 1) * secondMod;

    expect(
      codec.decode(codeOf(valueOf(code) + number('wallpuncher')))?.weapon(weaponSlot('weapon-1'))
        ?.mods['mod-2']?.id,
    ).toBe('wallpuncher');
    expect(codec.decode(codeOf(valueOf(code) + number('disjunctor')))).toBeNull();
  });

  it('rejects a code with a weapon past the end of the list, or a ~ code with a tier it does not have', () => {
    const weapons = BigInt(catalog.inventory.weapons.length);
    const guts = weaponNumber('guts') * weaponDigit('weapon-2', TIERED);
    // An iconic weapon runs from 1 to 5+, ten tiers, so its tier digit stops at 9.
    const tier = weaponDigit('weapon-2', TIERED) * 256n;

    expect(codec.decode(codeOf(weapons * weaponDigit('weapon-2')))).not.toBeNull();
    expect(codec.decode(codeOf((weapons + 1n) * weaponDigit('weapon-2')))).toBeNull();
    expect(codec.decode(codeOf(guts + 9n * tier, '~'))?.weapon(weaponSlot('weapon-2'))?.tier).toBe(
      '5+',
    );
    expect(codec.decode(codeOf(guts + 10n * tier, '~'))).toBeNull();
  });

  // Shared links carry it. The second hands come last, so under them the code is the small armed
  // build's own number.
  it('writes a second weapon after the quick access items and reads it back in its hand', () => {
    const second = weaponSlot('weapon-1-second');
    const digit = secondWeaponDigit('weapon-1-second');

    const code = codec.encode(dualArmedBuild());
    const decoded = codec.decode(code);

    expect(decoded?.weapon(weaponSlot('weapon-1'))?.weapon.id).toBe('liberty');
    expect(decoded?.weapon(second)).toMatchObject({
      weapon: { id: 'overture' },
      tier: '5++',
      mods: { 'mod-1': { id: 'pinpoint' } },
    });
    expect(decoded && codec.encode(decoded)).toBe(code);
    expect([valueOf(code) % digit, (valueOf(code) / digit) % 256n]).toEqual([
      valueOf(codec.encode(smallArmedBuild())),
      weaponNumber('overture'),
    ]);
    expect([
      code,
      opened(
        '~NgZWZ44Bz_66Mb4S8cSsxX-3HUB4ox2XR1pgADOufi0VdlV7mc9oBC3LcMLKbRDLAAAAAAAAAAAAAAAAAAQcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
      ),
    ]).toEqual([WRITTEN.dualArmed, WRITTEN.dualArmed]);
  });

  it('rejects a code with a second weapon and no Double Trouble or no pistol or revolver first', () => {
    const overture = weaponNumber('overture') * secondWeaponDigit('weapon-1-second');
    const withoutPerk = maxedBuild(catalog);
    withoutPerk.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('liberty'));
    const rifle = smallBuild();
    rifle.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('m251s-ajax'));

    const decoded = [smallArmedBuild(), withoutPerk, rifle].map((build) =>
      codec.decode(codeOf(valueOf(codec.encode(build)) + overture)),
    );

    expect(decoded[0]?.weapon(weaponSlot('weapon-1-second'))?.weapon.id).toBe('overture');
    expect(decoded.slice(1)).toEqual([null, null]);
  });

  // Planners up to 0.7.13 let an iconic weapon into two places, and their links are out there.
  // Lexington X-MOD2 is an iconic Power pistol with a muzzle and two mod slots.
  it('opens a code of every layout holding an iconic weapon twice with the later place left out, its tier and mods too', () => {
    const twice = SMALL_ARMED_LAYOUTS.map((layout) =>
      smallArmedWith(
        layout,
        'lexington-x-mod2',
        'lexington-x-mod2',
        layout.tier === TIERED ? 3n : 0n,
      ),
    );
    const once = SMALL_ARMED_LAYOUTS.map((layout) =>
      smallArmedWith(layout, 'lexington-x-mod2', null),
    );
    const expected = smallArmedBuild();
    expected.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('lexington-x-mod2'));
    expected.fitMod(weaponSlot('weapon-1'), 'muzzle', catalog.inventory.mod('cs-1-taipan'));
    const places = [...catalog.inventory.weaponSlots, ...catalog.inventory.secondWeaponSlots];

    const decoded = twice.map((code) => codec.decode(code));

    expect(
      decoded.map((build) => places.map((each) => build?.weapon(each)?.weapon.id ?? null)),
    ).toEqual(twice.map(() => ['lexington-x-mod2', null, null, null, null, null]));
    expect(decoded.map((build) => build && codec.encode(build))).toEqual(
      twice.map(() => codec.encode(expected)),
    );
    expect(once.map(opened)).toEqual(once.map(() => codec.encode(expected)));
    expect(once[0]).toBe(codec.encode(expected));
  });

  // Planners up to 0.7.30 let these in together, and their links are out there. The earlier digit wins.
  it('opens a code of every layout holding Erebus and Pariah with the later one left out', () => {
    const muzzles = catalog.inventory.mods.filter((mod) => mod.slot === 'muzzle');
    const silencer = BigInt(muzzles.indexOf(catalog.inventory.mod('cs-1-taipan')) + 1);
    // Weapon 1's Liberty with its silencer makes room for the first weapon, and Weapon 2 holds the other.
    const pair = ({ mark, value, tier }: SmallArmedLayout, first: WeaponId, second: WeaponId) =>
      codeOf(
        value +
          (weaponNumber(first) - weaponNumber('liberty') - 256n * tier * 32n * silencer) *
            weaponDigit('weapon-1', tier) +
          weaponNumber(second) * weaponDigit('weapon-2', tier),
        mark,
      );
    const holding = (first: WeaponId, second: WeaponId | null): string => {
      const build = smallArmedBuild();
      build.removeMod(weaponSlot('weapon-1'), 'muzzle');
      build.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon(first));
      if (second !== null)
        build.equipWeapon(weaponSlot('weapon-2'), catalog.inventory.weapon(second));
      return codec.encode(build);
    };

    const decoded = SMALL_ARMED_LAYOUTS.map((layout) => [
      opened(pair(layout, 'erebus', 'pariah')),
      opened(pair(layout, 'pariah', 'erebus')),
      opened(pair(layout, 'erebus', 'liberty')),
    ]);

    expect(decoded).toEqual(
      SMALL_ARMED_LAYOUTS.map(() => [
        holding('erebus', null),
        holding('pariah', null),
        holding('erebus', 'liberty'),
      ]),
    );
  });

  it('opens a code holding Militech Canto and Erebus or Pariah with the weapons left out', () => {
    const withWeapons = (ids: readonly WeaponId[], from = catalog): Build => {
      const build = new Build(from);
      build.install(
        from.cyberware.slot('operating-system-1'),
        from.cyberware.item('militech-canto'),
      );
      from.inventory.weaponSlots.forEach((each, index) => {
        const id = ids[index];
        if (id !== undefined) build.equipWeapon(each, from.inventory.weapon(id));
      });
      return build;
    };
    const written = createBuildCodec(lenientCatalog).encode(
      withWeapons(['erebus', 'liberty', 'pariah'], lenientCatalog),
    );

    const decoded = codec.decode(written);

    expect(decoded?.installed(OS)?.item.id).toBe('militech-canto');
    expect(
      catalog.inventory.weaponSlots.map((each) => decoded?.weapon(each)?.weapon.id ?? null),
    ).toEqual([null, 'liberty', null]);
  });

  // Written by planner 0.7.34, which let any quickhack into every slot of the Militech Canto and
  // Blackwall Gateway into any of them. The Contagion in them is at tier 3, so its tier shows too.
  it.each([
    {
      holding: 'no quickhack',
      code: 'BFxDF5pcnqDGXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      slots: [null, null, null, null],
    },
    {
      holding: 'Blackwall Gateway in the first slot and four more, the fifth of which moves there',
      code: 'BvDSRwXLdQJgsZhDBAAAAAAAAAAAAAAAAAAAAAAAAAAABFxDF5pcnqDGXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      slots: ['short-circuit iconic', 'ping iconic', 'overheat iconic', 'contagion 3'],
    },
    {
      holding: 'five others, the fifth of which has no room left',
      code: 'DdTI7TogTLzG23KOQgAAAAAAAAAAAAAAAAAAAAAAAAAABFxDF5pcnqDGXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      slots: ['ping iconic', 'overheat iconic', 'contagion 3', 'short-circuit iconic'],
    },
    {
      holding: 'three others with gaps, the last of which moves to the first gap at its tier',
      code: 'BESRTK2WHDTwAcGLowgAAAAAAAAAAAAAAAAAAAAAAAAAABFxDF5pcnqDGXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      slots: ['ping iconic', 'contagion 3', 'overheat iconic', null],
    },
    {
      holding: 'Blackwall Gateway in the last slot',
      code: 'MbLDsEORX-aHhXKOQgAAAAAAAAAAAAAAAAAAAAAAAAAABFxDF5pcnqDGXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      slots: ['ping iconic', 'overheat iconic', 'contagion 3', 'short-circuit iconic'],
    },
  ])('opens an old Militech Canto code holding $holding', ({ code, slots }) => {
    const decoded = codec.decode(code);

    const held = Array.from({ length: 5 }, (_, index) => {
      const slotted = decoded?.quickhack(index) ?? null;
      return slotted === null ? null : `${slotted.quickhack.id} ${slotted.tier}`;
    });
    expect(held).toEqual([...slots, 'blackwall-gateway 5']);
    expect(decoded && opened(codec.encode(decoded))).toBe(decoded && codec.encode(decoded));
  });

  it('writes nothing for the quickhack the Militech Canto holds for good', () => {
    const build = new Build(catalog);
    build.install(OS, item('militech-canto'));

    expect(codec.encode(build)).toBe('BFxDF5pcnqDGXagAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  });

  it('refuses a Militech Canto code with a quickhack past its last slot or a tier it does not have', () => {
    const build = new Build(catalog);
    build.install(OS, item('militech-canto'));
    const canto = valueOf(codec.encode(build));
    const gateway = BigInt(
      catalog.inventory.quickhacks.indexOf(catalog.inventory.quickhack('blackwall-gateway')) + 1,
    );
    const opens = (value: bigint): boolean => codec.decode(codeOf(canto + value)) !== null;

    // Blackwall Gateway has three tiers, so its tier digit stops at 2.
    expect([
      opens(quickhackDigit(4)),
      opens(quickhackDigit(5)),
      opens(quickhackDigit(0) * (gateway + 2n * 32n)),
      opens(quickhackDigit(0) * (gateway + 3n * 32n)),
    ]).toEqual([true, false, true, false]);
  });

  it('opens a code holding several Chimera mods with the first one kept and the rest of the mods', () => {
    const build = new Build(lenientCatalog);
    const { inventory } = lenientCatalog;
    const fitted = [
      ['weapon-1', 'nekomata', ['wallpuncher', 'disjunctor']],
      ['weapon-2', 'liberty', ['firecracker', 'pinpoint']],
      ['weapon-3', 'katana', ['severance']],
    ] as const;
    for (const [place, weapon, mods] of fitted) {
      build.equipWeapon(inventory.weaponSlot(place), inventory.weapon(weapon));
      mods.forEach((mod, index) => {
        const socket = index === 0 ? 'mod-1' : 'mod-2';
        build.fitMod(inventory.weaponSlot(place), socket, inventory.mod(mod));
      });
    }

    const decoded = codec.decode(createBuildCodec(lenientCatalog).encode(build));

    expect(
      fitted.map(([place]) =>
        Object.entries(decoded?.weapon(weaponSlot(place))?.mods ?? {}).map(([socket, mod]) => [
          socket,
          mod.id,
        ]),
      ),
    ).toEqual([
      [
        ['mod-1', 'wallpuncher'],
        ['mod-2', 'disjunctor'],
      ],
      [['mod-2', 'pinpoint']],
      [],
    ]);
    expect(decoded && opened(codec.encode(decoded))).toBe(decoded && codec.encode(decoded));
  });

  it('keeps a weapon that is not iconic in both places of a code of every layout', () => {
    const codes = SMALL_ARMED_LAYOUTS.map((layout) => smallArmedWith(layout, 'liberty', 'liberty'));
    const expected = SMALL_ARMED_LAYOUTS.map(({ later }) => {
      const build = smallArmedBuild();
      build.equipWeapon(weaponSlot(later), catalog.inventory.weapon('liberty'));
      build.fitMod(weaponSlot(later), 'mod-1', catalog.inventory.mod('pinpoint'));
      return codec.encode(build);
    });

    expect(codes.map(opened)).toEqual(expected);
    expect(codes[0]).toBe(expected[0]);
  });

  it('refuses a left-out iconic weapon with a mod it does not take or a tier it does not have', () => {
    const [today, tilde] = SMALL_ARMED_LAYOUTS;
    const lexington = (layout: SmallArmedLayout, tierDigit = 0n): bigint =>
      valueOf(smallArmedWith(layout, 'lexington-x-mod2', 'lexington-x-mod2', tierDigit));
    // Lexington X-MOD2 has no scope, and its ten tiers end the tier digit at 9.
    const scope = (layout: SmallArmedLayout): bigint => layout.laterDigit * 256n * layout.tier;
    const codes = [
      codeOf(lexington(today) + scope(today)),
      codeOf(lexington(tilde) + scope(tilde), '~'),
      codeOf(lexington(tilde, 9n), '~'),
      codeOf(lexington(tilde, 10n), '~'),
    ];

    expect(codes.map((code) => codec.decode(code) !== null)).toEqual([false, false, true, false]);
  });

  it('rejects a code with a quickhack and no cyberdeck', () => {
    const build = new Build(catalog);
    build.install(OS, item('arasaka-shadow'));
    const withDeck = codec.encode(build);

    expect(
      codec.decode(codeOf(valueOf(withDeck) + quickhackDigit(7)))?.quickhack(7)?.quickhack.id,
    ).toBe('overheat');
    expect(codec.decode(codeOf(quickhackDigit(0)))).toBeNull();
  });

  it('opens a code with a grenade while Optical Camo is installed with the grenade', () => {
    const build = new Build(catalog);
    build.install(slot('integumentary-system-3'), item('optical-camo'));
    const withGrenade = codeOf(valueOf(codec.encode(build)) + grenadeDigit());
    const grenade = catalog.inventory.quickAccessSlot('grenade');

    const decoded = codec.decode(withGrenade);

    expect([
      decoded?.quickItem(grenade)?.item.id,
      decoded?.quickItem(grenade)?.tier,
      decoded?.quickSlotTaker(grenade),
    ]).toEqual(['char-incendiary-grenade', '5+', null]);
    expect(decoded && codec.encode(decoded)).toBe(withGrenade);
  });

  it('opens a grenade below its top tier in a ~ code at the top, writes it there and rejects a tier past its tiers', () => {
    // The CHAR Incendiary Grenade, the first grenade, runs from tier 2 to 5+, so its tier digit
    // stops at 7.
    const atTop = codeOf(grenadeDigit());
    const lowest = codeOf(grenadeDigit(TIERED) + 7n * GRENADE_TIER, '~');
    const belowLowest = codeOf(grenadeDigit(TIERED) + 8n * GRENADE_TIER, '~');
    const grenade = catalog.inventory.quickAccessSlot('grenade');

    const decoded = codec.decode(lowest);

    expect(decoded?.quickItem(grenade)).toMatchObject({
      item: { id: 'char-incendiary-grenade' },
      tier: '5+',
    });
    expect(decoded && codec.encode(decoded)).toBe(atTop);
    expect(codec.decode(belowLowest)).toBeNull();
  });

  // Shared links carry it. The launcher's digit is past the nine grenades: 10 for Optical Camo, 11 for
  // the Projectile Launch System.
  it('writes a chosen launcher past the grenades and reads it back chosen', () => {
    const grenade = catalog.inventory.quickAccessSlot('grenade');
    const shownCamo = launcherBuild();
    shownCamo.chooseQuickSlotTaker(grenade, item('optical-camo'));

    const code = codec.encode(launcherBuild());
    const decoded = codec.decode(code);

    expect(decoded?.quickSlotTaker(grenade)?.item.id).toBe('projectile-launch-system');
    expect(valueOf(code) - valueOf(codec.encode(shownCamo))).toBe(11n * grenadeDigit());
    expect(decoded && codec.encode(decoded)).toBe(code);
    expect([
      code,
      opened(
        '~En1f_AGqNsP0e8spUXzX1qiuhPpFuwAAAAAAAAAAAAAAAAAAAAJDQIpTKWNMOJb1mopAzOM-fIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      ),
    ]).toEqual([WRITTEN.launcher, WRITTEN.launcher]);
  });

  it('rejects a taker digit for the taker shown without a choice, one not installed, past the takers or with a tier', () => {
    const { items, takenBy } = catalog.inventory.quickAccessSlot('grenade');
    // Optical Camo and the Projectile Launch System installed, the code of today and the ~ code.
    const both = (tier: bigint): bigint =>
      itemNumber('optical-camo') * itemDigit('integumentary-system-1', tier) +
      itemNumber('projectile-launch-system') * itemDigit('arms-1', tier);
    const taker = (index: number, tier = UNTIERED): bigint =>
      BigInt(items.length + 1 + index) * grenadeDigit(tier);

    expect([
      codec.decode(codeOf(both(UNTIERED) + taker(1))),
      codec.decode(codeOf(both(UNTIERED) + taker(0))),
      codec.decode(codeOf(both(UNTIERED) + taker(2))),
      codec.decode(codeOf(both(UNTIERED) + taker(takenBy.length))),
      codec.decode(codeOf(both(TIERED) + taker(1, TIERED), '~')),
      codec.decode(codeOf(both(TIERED) + taker(1, TIERED) + GRENADE_TIER, '~')),
      codec.decode(codeOf(both(TIERED) + GRENADE_TIER, '~')),
    ]).toEqual([expect.any(Build), null, null, null, expect.any(Build), null, null]);
  });

  it('reads back a named build, accents and an emoji included', () => {
    const build = smallBuild();
    build.rename('Árvíztűrő ninja \u{1F977}');

    const code = codec.encode(build);
    const decoded = codec.decode(code);

    expect(code.split('.')).toHaveLength(2);
    expect(code.startsWith(`${codec.encode(smallBuild())}.`)).toBe(true);
    expect(decoded?.name()).toBe('Árvíztűrő ninja \u{1F977}');
    expect(decoded && codec.encode(decoded)).toBe(code);
  });

  it.each([
    ['nomad', 'n'],
    ['streetkid', 's'],
    ['corpo', 'c'],
  ] as const)('writes the lifepath %s as .%s after the number and reads it back', (id, letter) => {
    const build = smallBuild();
    build.chooseLifepath(id);

    const code = codec.encode(build);

    expect(code).toBe(`${WRITTEN.small}.${letter}`);
    expect(codec.decode(code)?.lifepath()).toBe(id);
    expect(opened(code)).toBe(code);
  });

  it('writes the lifepath before the name, with a quickhack in the arm weapon too', () => {
    const builds = [smallBuild(), monowireBuild()];
    for (const build of builds) {
      build.chooseLifepath('corpo');
      build.rename('Solo');
    }

    const codes = builds.map((build) => codec.encode(build));

    expect(codes).toEqual([
      `${WRITTEN.small}.c.U29sbw`,
      `${WRITTEN_ARM_QUICKHACK.iconic}.c.U29sbw`,
    ]);
    expect(codes.map(opened)).toEqual(codes);
    expect(codes.map((code) => codec.decode(code)?.lifepath())).toEqual(['corpo', 'corpo']);
    expect(codes.map((code) => codec.decode(code)?.name())).toEqual(['Solo', 'Solo']);
  });

  it('opens every code written before the lifepath without one', () => {
    const codes = [
      ...Object.values(WRITTEN),
      ...Object.values(WRITTEN_ARM_QUICKHACK),
      WRITTEN_TOP_ARM_QUICKHACK,
      WRITTEN_LOADED,
      ...Object.values(LOWERED_TIERS),
      ...Object.values(LEGACY),
    ];

    expect(codes.map((code) => codec.decode(code)?.lifepath())).toEqual(codes.map(() => null));
  });

  // The shortest name is two characters of base64url, so a letter cannot be read as one.
  it('keeps a name of the same single letter apart from the lifepath', () => {
    const build = smallBuild();
    build.rename('n');

    const code = codec.encode(build);

    expect(code).toBe(`${WRITTEN.small}.bg`);
    expect([codec.decode(code)?.name(), codec.decode(code)?.lifepath()]).toEqual(['n', null]);
  });

  it('rejects a lifepath that is not one known letter right after the number', () => {
    const { small } = WRITTEN;
    const inputs = [
      // a letter of no lifepath, and one in the other case
      `${small}.x`,
      `${small}.N`,
      // twice, behind the name, and with an empty name
      `${small}.n.n`,
      `${small}.U29sbw.n`,
      `${small}.n.`,
      // behind an empty segment
      `${small}..n`,
      // two names after it
      `${small}.n.U29sbw.U29sbw`,
      // in the layouts that are read and never written
      `~${small}.n`,
      `${LEGACY.small}.n`,
      `${WRITTEN_TOP_ARM_QUICKHACK}.n`,
    ];

    expect(codec.decode(`${small}.n`)).not.toBeNull();
    expect(inputs.map((input) => codec.decode(input))).toEqual(inputs.map(() => null));
  });

  it('reads a code without a name segment as a build without a name', () => {
    const codes = [LEGACY.small, codec.encode(smallBuild())];

    expect(codes.map((code) => codec.decode(code)?.name())).toEqual(['', '']);
  });

  it('reads a named . code with its name and writes it with the same name segment', () => {
    const build = smallBuild();
    build.rename('Solo');
    const segment = codec.encode(build).split('.')[1] ?? '';

    const decoded = codec.decode(`${LEGACY.small}.${segment}`);

    expect(decoded?.name()).toBe('Solo');
    expect(decoded && codec.encode(decoded)).toBe(`${LEGACY.small.slice(1)}.${segment}`);
  });

  it('reads back a name typed with a control character between a letter and its mark', () => {
    const build = new Build(catalog);
    build.rename('e\u0000\u0301 Solo');

    const decoded = codec.decode(codec.encode(build));

    expect(decoded?.name()).toBe('\u00E9 Solo');
  });

  it('reads back a name of 60 code points', () => {
    const build = new Build(catalog);
    build.rename('\u{1F916}'.repeat(60));

    const decoded = codec.decode(codec.encode(build));

    expect(decoded?.name()).toBe('\u{1F916}'.repeat(60));
  });

  it('rejects a name segment that is not one name written the one way', () => {
    const number = codec.encode(smallBuild());
    const named = (name: string): string => {
      const build = smallBuild();
      build.rename(name);
      return codec.encode(build);
    };
    const segment = (name: string): string => named(name).split('.')[1] ?? '';
    const inputs = [
      // empty
      `${number}.`,
      // not base64url
      `${number}.Ab+c`,
      // the same bytes with padding, and with stray low bits in the last character
      `${number}.${segment('Ab')}=`,
      `${number}.QWJ`,
      // not UTF-8: a lone continuation byte
      `${number}.gA`,
      // "a  b", a name that is not in its one spelling
      `${number}.YSAgYg`,
      // 61 code points
      `${number}.${segment('a'.repeat(60))}YQ`,
      // a third segment
      `${named('Solo')}.${segment('Solo')}`,
      // the name behind a ~ in place of the ., in a code of today and in a ~ code
      `${number}~${segment('Solo')}`,
      `~${number}~${segment('Solo')}`,
    ];

    expect(inputs.map((input) => codec.decode(input))).toEqual(inputs.map(() => null));
  });

  // Every digit the walk reads is zero, so without the digit past them it would be the build of A.
  it('rejects a code whose number runs past its last digit', () => {
    const past = [
      codeOf(secondWeaponDigit('weapon-1-second') * weaponSlotDigits(UNTIERED) ** 3n),
      codeOf(secondWeaponDigit('weapon-1-second', TIERED) * weaponSlotDigits(TIERED) ** 3n, '~'),
    ];

    const decoded = past.map((code) => codec.decode(code));

    expect(decoded).toEqual([null, null]);
  });

  it('writes a moved item or weapon as a new code that opens with it in its new slot', () => {
    const build = new Build(catalog);
    build.install(slot('frontal-cortex-1'), item('bioconductor'));
    build.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('katana'));
    const before = codec.encode(build);

    build.moveCyberware(slot('frontal-cortex-1'), slot('frontal-cortex-2'));
    build.moveWeapon(weaponSlot('weapon-1'), weaponSlot('weapon-3'));
    const opened = codec.decode(codec.encode(build));

    expect(codec.encode(build)).not.toBe(before);
    expect(opened?.installed(slot('frontal-cortex-2'))?.item.id).toBe('bioconductor');
    expect(opened?.weapon(weaponSlot('weapon-3'))?.weapon.id).toBe('katana');
    expect([
      opened?.installed(slot('frontal-cortex-1')),
      opened?.weapon(weaponSlot('weapon-1')),
    ]).toEqual([null, null]);
  });

  it('rejects a second spelling of a build', () => {
    expect(['AA', '~AA', '.AA'].map((code) => codec.decode(code))).toEqual([null, null, null]);
    expect(['A', '~A', '.A'].map(opened)).toEqual(['A', 'A', 'A']);
  });
});
