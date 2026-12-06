import type { WeaponMod, WeaponSlot } from '../catalog/inventory-catalog';
import type { ModBlock, QuickItemBlock } from '../build/loadout';
import type { ModSocketId } from '../data/inventory-slots';
import { MOD_TIERS, type ModSlotType, type ModTier, type ModType } from '../data/weapon-mods';
import type { WeaponClass, WeaponKind, WeaponTier } from '../data/weapons';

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

export const socketLabel = (id: ModSocketId): string => SOCKET_LABELS[id];

export const modTypeLabel = (type: ModSlotType): string => MOD_TYPE_LABELS[type];

// A weapon or quick access item tier as the game writes it, such as T5++.
export const weaponTierLabel = (tier: WeaponTier): string => `T${tier}`;

// A weapon's or item's tiers as a range, or its one tier: "T2 to T5++".
export const weaponTierRange = (tiers: {
  readonly min: WeaponTier;
  readonly max: WeaponTier;
}): string =>
  tiers.min === tiers.max
    ? weaponTierLabel(tiers.min)
    : `${weaponTierLabel(tiers.min)} to ${weaponTierLabel(tiers.max)}`;

// "Weapon 2" for an equipped slot, "Alternative 1" for the one swapped in.
export const weaponSlotName = (slot: WeaponSlot): string =>
  `${slot.group === 'equipped' ? 'Weapon' : 'Alternative'} ${slot.number}`;

export const socketOpensText = (tier: WeaponTier): string => `Opens at ${weaponTierLabel(tier)}`;

// Why a mod cannot go into the socket, in a few words for the mod's button.
export function modBlockReason(block: ModBlock): string {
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
  }
}

// Why an item cannot go into a quick access slot.
export function quickItemBlockReason(block: QuickItemBlock): string {
  switch (block.kind) {
    case 'wrong-slot':
      return 'Not for this slot';
    case 'gadget':
      return `${block.cyberware.name} takes the slot`;
  }
}

// The wiki's type of a scope, muzzle or mod, such as "Short scope" or "Blade mod".
export const modKindLabel = (type: ModType): string => MOD_KIND_LABELS[type];

const modTierLabel = (tier: ModTier): string => `T${tier}`;

// The tiers a mod comes in, "T1 to T5" or one tier, or that an iconic mod has none.
export const modTiersText = (mod: WeaponMod): string => {
  const first = mod.tierList[0];
  const last = mod.tierList.at(-1);
  if (first === undefined || last === undefined) return 'Iconic, no tier';
  return first === last ? modTierLabel(first) : `${modTierLabel(first)} to ${modTierLabel(last)}`;
};

// The weapons a mod fits, from its classes and kinds: "Pistol, Revolver" or "Power: Sniper rifle".
export function modFitsText(mod: WeaponMod): string {
  const { classes, kinds } = mod.accepts;
  const kindText = kinds.map(weaponKindLabel).join(' or ');
  const classText = classes.map(weaponClassLabel).join(', ');
  if (classes.length === 0 && kinds.length === 0) return 'Any weapon';
  if (classes.length === 0) return `${kindText} weapons`;
  if (kinds.length === 0) return classText;
  return `${kindText}: ${classText}`;
}

// Beside a range in a mod's effect line: the wiki states no number for that tier.
export const MOD_BETWEEN_TIERS = 'The wiki gives no number for this tier, only the tiers around it';

// Under the heading when the wiki gives no number at the chosen tier and the lines are the top's.
export const modTopTierNote = (tier: ModTier, top: ModTier): string =>
  `The wiki gives no numbers at ${modTierLabel(tier)}, these are at ${modTierLabel(top)}.`;

// Above a mod's effect lines: the tier they are at, and whether the weapon takes that tier.
export function modEffectsHeading(tier: ModTier | null, weaponTop: ModTier | null): string {
  if (tier === null) return 'Effect';
  if (weaponTop === null || MOD_TIERS.indexOf(weaponTop) < MOD_TIERS.indexOf(tier)) {
    return `At ${modTierLabel(tier)}, needs a ${modTierLabel(tier)} weapon`;
  }
  return `At ${modTierLabel(tier)}`;
}

// The labels of a mod's details.
export const MOD_LABELS = {
  fits: 'Fits',
  installedOn: 'Installed on',
  note: 'Note',
  phantomLiberty: 'Phantom Liberty',
  fitted: 'Fitted mods',
} as const;

// The weapons whose wiki page says they come with the mod installed.
export const preinstalledText = (mod: WeaponMod): string =>
  mod.preinstalledOn.map((weapon) => weapon.name).join(', ');
