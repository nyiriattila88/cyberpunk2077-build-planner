import type { CyberwareId } from './cyberware';
import type { WeaponModId } from './weapon-mods';
import type { WeaponId } from './weapons';

// The weapons and cyberware of which one playthrough gives a single one.
export type WeaponChoiceData = {
  readonly weapons: readonly WeaponId[];
  readonly cyberware: readonly CyberwareId[];
};

// The mods of which one playthrough gives a single one. These four are each made from the working
// Chimera Core, and the story hands out one.
export const MOD_CHOICES: readonly (readonly WeaponModId[])[] = [
  ['hackatomy', 'severance', 'wallpuncher', 'firecracker'],
];

// The Cerberus leaves one component, which becomes Erebus or Militech Canto, and Pariah comes from the
// path of the story that never meets the Cerberus.
export const WEAPON_CHOICES: readonly WeaponChoiceData[] = [
  { weapons: ['erebus', 'pariah'], cyberware: ['militech-canto'] },
];
