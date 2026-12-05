import type { WeaponLimitData } from '../data/weapon-limits';
import type { WeaponClass, WeaponKind } from '../data/weapons';

const CLASS_NAMES: Readonly<Record<WeaponClass, string>> = {
  pistol: 'pistol',
  revolver: 'revolver',
  smg: 'SMG',
  shotgun: 'shotgun',
  'assault-rifle': 'assault rifle',
  lmg: 'LMG',
  hmg: 'HMG',
  'precision-rifle': 'precision rifle',
  'sniper-rifle': 'sniper rifle',
  katana: 'katana',
  sword: 'sword',
  machete: 'machete',
  chainsword: 'chainsword',
  knife: 'knife',
  'one-handed-club': 'one-handed club',
  'two-handed-club': 'two-handed club',
  hammer: 'hammer',
  'throwing-knife': 'throwing knife',
  'throwing-axe': 'throwing axe',
};

const KIND_NAMES: Readonly<Record<WeaponKind, string>> = {
  power: 'Power weapon',
  smart: 'Smart weapon',
  tech: 'Tech weapon',
  blade: 'blade',
  blunt: 'blunt weapon',
  throwable: 'throwable weapon',
};

// The weapons a limit names, one each, such as ["shotgun", "LMG", "HMG"].
export const weaponNames = (limit: WeaponLimitData): string[] => [
  ...limit.classes.map((id) => CLASS_NAMES[id]),
  ...limit.kinds.map((id) => KIND_NAMES[id]),
];

// Why a perk does nothing for the build, such as "No shotgun, LMG or HMG in the build".
export function weaponGapText(limit: WeaponLimitData): string {
  const names = weaponNames(limit);
  const last = names.pop() ?? 'weapon';
  const list = names.length === 0 ? last : `${names.join(', ')} or ${last}`;
  return `No ${list} in the build`;
}
