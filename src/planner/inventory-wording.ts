import type { BuildView } from '../build/build';
import type { Cyberware } from '../catalog/cyberware-catalog';
import type {
  QuickAccessSlot,
  Quickhack,
  Weapon,
  WeaponMod,
  WeaponSlot,
} from '../catalog/inventory-catalog';
import type {
  ArmQuickhackBlock,
  ArmQuickhackLock,
  ModBlock,
  QuickItemBlock,
  SlottedQuickhack,
  WeaponBlock,
} from '../build/loadout';
import { modSocketsOf } from '../build/mod-sockets';
import type { WeaponPart } from '../build/weapon-parts';
import type { ModSocketId } from '../data/inventory-slots';
import type { QuickhackTier } from '../data/quickhacks';
import type { ModSlotType, ModType } from '../data/weapon-mods';
import type { WeaponClass, WeaponKind, WeaponTier } from '../data/weapons';
import { ICONIC_MARK, quickhackTierLabel } from './cyberdeck-wording';

const CLASS_LABELS: Readonly<Record<WeaponClass, string>> = {
  pistol: 'Pistol',
  revolver: 'Revolver',
  smg: 'SMG',
  shotgun: 'Shotgun',
  'assault-rifle': 'Assault rifle',
  lmg: 'LMG',
  hmg: 'HMG',
  'precision-rifle': 'Precision rifle',
  'sniper-rifle': 'Sniper rifle',
  katana: 'Katana',
  sword: 'Sword',
  machete: 'Machete',
  chainsword: 'Chainsword',
  knife: 'Knife',
  'one-handed-club': 'One-handed club',
  'two-handed-club': 'Two-handed club',
  hammer: 'Hammer',
  'throwing-knife': 'Throwing knife',
  'throwing-axe': 'Throwing axe',
};

const KIND_LABELS: Readonly<Record<WeaponKind, string>> = {
  power: 'Power',
  smart: 'Smart',
  tech: 'Tech',
  blade: 'Blade',
  blunt: 'Blunt',
  throwable: 'Throwable',
};

const SOCKET_LABELS: Readonly<Record<ModSocketId, string>> = {
  scope: 'Scope',
  muzzle: 'Muzzle',
  'mod-1': 'Mod 1',
  'mod-2': 'Mod 2',
  'mod-3': 'Mod 3',
  'mod-4': 'Mod 4',
};

const MOD_TYPE_LABELS: Readonly<Record<ModSlotType, string>> = {
  scope: 'Scope',
  'sniper-scope': 'Sniper scope',
  muzzle: 'Muzzle',
  'weapon-mod': 'Weapon mod',
};

const MOD_KIND_LABELS: Readonly<Record<ModType, string>> = {
  'short-scope': 'Short scope',
  'long-scope': 'Long scope',
  'power-sniper-scope': 'Power sniper scope',
  'tech-sniper-scope': 'Tech sniper scope',
  silencer: 'Silencer',
  'handgun-muzzle-brake': 'Handgun muzzle brake',
  'rifle-muzzle-brake': 'Assault rifle and SMG muzzle brake',
  general: 'Mod for any weapon',
  ranged: 'Ranged weapon mod',
  melee: 'Melee weapon mod',
  power: 'Power weapon mod',
  smart: 'Smart weapon mod',
  tech: 'Tech weapon mod',
  blade: 'Blade mod',
  blunt: 'Blunt weapon mod',
  throwable: 'Throwable weapon mod',
  rifle: 'Assault rifle, SMG and LMG mod',
  handgun: 'Pistol and revolver mod',
  shotgun: 'Shotgun mod',
  sniper: 'Sniper and precision rifle mod',
};

export const weaponClassLabel = (id: WeaponClass): string => CLASS_LABELS[id];

export const weaponKindLabel = (id: WeaponKind): string => KIND_LABELS[id];

const iconicVersionText = ({ iconicOf }: Weapon): string =>
  iconicOf === null ? ICONIC_MARK : `${ICONIC_MARK} version of ${iconicOf.name}`;

// A weapon's class and type, and which weapon an iconic one is a version of: "Pistol · Power · Iconic
// version of Unity".
export const weaponTypeText = (weapon: Weapon): string =>
  [
    weaponClassLabel(weapon.class),
    weaponKindLabel(weapon.kind),
    ...(weapon.iconic ? [iconicVersionText(weapon)] : []),
  ].join(' · ');

export const socketLabel = (id: ModSocketId): string => SOCKET_LABELS[id];

export const modTypeLabel = (type: ModSlotType): string => MOD_TYPE_LABELS[type];

// What stands for the open sockets of a weapon that has none, with or without a mod built into it.
export const noModsText = (parts: readonly WeaponPart[]): string =>
  parts.length === 0 ? 'Takes no mods' : 'Takes no other mods';

// What a weapon can be fitted with at a tier, its mod slots as one count: "Scope", "Muzzle", "2 mod
// slots". Empty for a weapon that takes no mods.
export function modSocketTexts(weapon: Weapon, tier: WeaponTier): readonly string[] {
  const types = modSocketsOf(weapon, tier).map(({ type }) => type);
  const slots = types.filter((type) => type === 'weapon-mod').length;
  return [
    ...types.filter((type) => type !== 'weapon-mod').map(modTypeLabel),
    ...(slots === 0 ? [] : [`${String(slots)} mod ${slots === 1 ? 'slot' : 'slots'}`]),
  ];
}

// A weapon or quick access item tier as the game writes it, such as T5++.
export const weaponTierLabel = (tier: WeaponTier): string => `T${tier}`;

// The game's names for the two weapons of a dual wielded slot (ADR 0030).
export const PRIMARY_WEAPON = 'Primary weapon';
export const SECONDARY_WEAPON = 'Secondary weapon';

// What a weapon slot's name reads from the build: whether its secondary weapon is held.
type WeaponHolder = Pick<BuildView, 'weapon'>;

// A slot of the wheel's own weapon is its primary only while the secondary holds a weapon too, so a
// slot without dual wielding keeps its plain name.
export const isPrimaryWeapon = (slot: WeaponSlot, build: WeaponHolder): boolean =>
  slot.second !== null && build.weapon(slot.second) !== null;

// "Weapon 2", the place on the weapon wheel that a slot shares with its secondary weapon.
export const wheelSlotName = (slot: WeaponSlot): string => `Weapon ${slot.number}`;

// "Weapon 2" for a slot of the wheel, "Weapon 2, secondary weapon" for its second weapon, and
// "Weapon 2, primary weapon" for the slot while the secondary holds a weapon.
export function weaponSlotName(slot: WeaponSlot, build: WeaponHolder): string {
  const wheel = wheelSlotName(slot);
  if (slot.main !== null) return `${wheel}, ${SECONDARY_WEAPON.toLowerCase()}`;
  return isPrimaryWeapon(slot, build) ? `${wheel}, ${PRIMARY_WEAPON.toLowerCase()}` : wheel;
}

// "Not with Severance on Weapon 1", for an item a playthrough gives in place of the one in the slot.
const notWith = (item: { readonly name: string }, slot: string): string =>
  `Not with ${item.name} on ${slot}`;

// The same for a cyberware item, whose list names a weapon by its place on the wheel.
export const notWithWeapon = (weapon: Weapon, slot: WeaponSlot): string =>
  notWith(weapon, wheelSlotName(slot));

// Why a weapon cannot go into the slot, or why the secondary is closed, in a few words.
export function weaponBlockReason(block: WeaponBlock, build: WeaponHolder): string {
  switch (block.kind) {
    case 'no-perk':
      return `Needs ${block.perk.name}`;
    case 'first-hand':
      return 'Needs a Power pistol or revolver as the primary weapon';
    case 'not-dual-wieldable':
      return 'Not a Power pistol or revolver';
    case 'in-use':
      return `Already on ${weaponSlotName(block.slot, build)}`;
    case 'excluded':
      return notWith(block.by, weaponSlotName(block.slot, build));
    case 'excluded-by-cyberware':
      return `Not with ${block.by.name}`;
  }
}

export const socketOpensText = (tier: WeaponTier): string => `Opens at ${weaponTierLabel(tier)}`;

// Why a mod cannot go into the socket, in a few words for the mod's button.
export function modBlockReason(block: ModBlock, build: WeaponHolder): string {
  switch (block.kind) {
    case 'no-weapon':
      return 'No weapon in the slot';
    case 'closed':
      return 'The weapon has no such slot';
    case 'wrong-socket':
      return 'Not for this slot';
    case 'wrong-weapon':
      return 'Not for this weapon';
    case 'tier':
      return `Needs a ${weaponTierLabel(block.minTier)} weapon`;
    case 'in-use':
      return `Already on ${weaponSlotName(block.slot, build)}`;
    case 'excluded':
      return notWith(block.by, weaponSlotName(block.slot, build));
  }
}

const QUICK_ITEM_BLOCK_REASONS: Readonly<Record<QuickItemBlock['kind'], string>> = {
  'wrong-slot': 'Not for this slot',
};

// Why an item cannot go into a quick access slot.
export const quickItemBlockReason = (block: QuickItemBlock): string =>
  QUICK_ITEM_BLOCK_REASONS[block.kind];

// Beside a cyberware that a quick access slot or the arm cyberware place shows, since it is installed
// on the Cyberware tab rather than carried.
export const INSTALLED_CYBERWARE_NOTE = 'Installed cyberware';

const installedLabel = (place: string, cyberware: Cyberware): string =>
  `${place}: ${cyberware.name}, installed cyberware`;

// A quick access slot showing a cyberware: "Grenade: Optical Camo, installed cyberware".
export const quickTakerLabel = (slot: QuickAccessSlot, cyberware: Cyberware): string =>
  installedLabel(slot.name, cyberware);

// The weapon wheel's fourth place, which shows the arm weapon installed in the arms (ADR 0031).
export const ARM_WEAPON = {
  slot: 'Arm cyberware',
  picker: 'Weapons for Arm cyberware',
  detail: 'Arm cyberware detail',
  empty: 'Empty',
  emptyHint: 'This slot is empty.',
  pick: 'Pick an arm weapon',
  change: 'Change arm weapon',
} as const;

// Why a compared weapon cannot be equipped from a list: its place is another slot than the list's.
export const OTHER_SLOT = {
  weapon: 'Goes in a weapon slot',
  armWeapon: 'Goes in the arm cyberware slot',
} as const;

// "Arm cyberware: Mantis Blades, installed cyberware", or "Arm cyberware: empty" without one.
export const armWeaponTileLabel = (cyberware: Cyberware | null): string =>
  cyberware === null ? `${ARM_WEAPON.slot}: empty` : installedLabel(ARM_WEAPON.slot, cyberware);

export const armWeaponRemoveLabel = (cyberware: Cyberware): string =>
  `Remove ${cyberware.name} from ${ARM_WEAPON.slot}`;

export const armWeaponSummaryLabel = (cyberware: Cyberware): string =>
  `${ARM_WEAPON.slot}: ${cyberware.name}`;

// The quickhack slot of an arm weapon that has one, a Monowire (ADR 0033).
export const ARM_QUICKHACK_SLOT = {
  name: 'Quickhack',
  empty: 'Empty',
  picker: 'Quickhacks for Arm cyberware',
  pickerTitle: 'Arm cyberware: Quickhack',
} as const;

// Why a quickhack cannot go into the arm weapon, or why its slot is closed, in a few words.
export function armQuickhackBlockReason(block: ArmQuickhackBlock): string {
  switch (block.kind) {
    case 'no-slot':
      return 'The arm weapon has no quickhack slot';
    case 'no-perk':
      return `Needs ${block.perk.name}`;
    case 'wrong-category':
      return 'Not a Control quickhack';
  }
}

// "Quickhack: Weapon Glitch T3", "Quickhack: empty" or "Quickhack: Needs Jailbreak".
export function armQuickhackTileLabel(
  lock: ArmQuickhackLock | null,
  slotted: SlottedQuickhack | null,
): string {
  let held = 'empty';
  if (lock !== null) held = armQuickhackBlockReason(lock);
  else if (slotted !== null) {
    held = `${slotted.quickhack.name} ${quickhackTierLabel(slotted.tier)}`;
  }
  return `${ARM_QUICKHACK_SLOT.name}: ${held}`;
}

// Where the quickhack sits, for the Summary, with a tier below the iconic variant: "Quickhack T3".
export const armQuickhackNote = (tier: QuickhackTier): string =>
  tier === 'iconic'
    ? ARM_QUICKHACK_SLOT.name
    : `${ARM_QUICKHACK_SLOT.name} ${quickhackTierLabel(tier)}`;

export const armQuickhackRemoveLabel = (quickhack: Quickhack): string =>
  `Remove ${quickhack.name} from ${ARM_WEAPON.slot}`;

// The capacity an item takes, beside it in a list: "8 capacity".
export const capacityNote = (cost: number): string => `${cost} capacity`;

// The wiki's type of a scope, muzzle or mod, such as "Short scope" or "Blade mod".
export const modKindLabel = (type: ModType): string => MOD_KIND_LABELS[type];

// Any one of the names: "Blade", "Blade or Blunt" or "Blade, Blunt or Throwable".
const anyOf = (names: readonly string[]): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1) ?? ''}`;

// The weapons a mod fits, from its classes and kinds: "Pistol, Revolver" or "Power: Sniper rifle",
// and those of a kind that refuse it: "Blade or Throwable weapons, except Claw x-MOD2".
export function modFitsText(mod: WeaponMod): string {
  const { classes, kinds, except } = mod.accepts;
  const kindText = anyOf(kinds.map(weaponKindLabel));
  const classText = classes.map(weaponClassLabel).join(', ');
  const exceptText =
    except.length === 0 ? '' : `, except ${except.map(({ name }) => name).join(', ')}`;
  if (classes.length === 0 && kinds.length === 0) return `Any weapon${exceptText}`;
  if (classes.length === 0) return `${kindText} weapons${exceptText}`;
  if (kinds.length === 0) return `${classText}${exceptText}`;
  return `${kindText}: ${classText}${exceptText}`;
}

// The labels of a mod's details.
export const MOD_LABELS = {
  effect: 'Effects',
  iconic: 'Iconic',
  fits: 'Fits',
  note: 'Note',
  phantomLiberty: 'Phantom Liberty',
  fitted: 'Fitted mods',
  takes: 'Takes',
  builtIn: 'Built in',
  stock: 'Default',
} as const;

// Beside a mod's name in a list: only an iconic mod, which is a named piece, has a word for it.
export const modIconicText = (mod: WeaponMod): string => (mod.iconic ? MOD_LABELS.iconic : '');

// The socket of a mod on a weapon, with a word for one that came with the weapon.
export function partSocketText({ socket, origin }: WeaponPart): string {
  if (origin === 'fitted') return socketLabel(socket);
  const word = origin === 'stock' ? MOD_LABELS.stock : MOD_LABELS.builtIn;
  return `${socketLabel(socket)} \u00b7 ${word}`;
}

// What to know about a mod that is part of its weapon.
export const builtInFacts = (mod: WeaponMod): readonly string[] => [
  'Part of the weapon, so it cannot be removed.',
  `Adds none of the bonuses it has as a ${modTypeLabel(mod.slot).toLowerCase()} fitted by hand.`,
];

// Why the slot of a stock mod cannot be emptied.
export const stockModNote = (mod: WeaponMod): string =>
  `Stays until another ${modTypeLabel(mod.slot).toLowerCase()} takes its place.`;
