import type { WeaponSlot } from '../catalog/inventory-catalog';
import type { ModBlock, QuickItemBlock } from '../build/loadout';
import type { ModSocketId } from '../data/inventory-slots';
import type { ModSlotType } from '../data/weapon-mods';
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
