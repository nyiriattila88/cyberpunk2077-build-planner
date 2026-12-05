import type { WeaponClass, WeaponKind } from './weapons';

// A weapon matches when its class or its kind is listed.
export type WeaponLimitData = {
  readonly classes: readonly WeaponClass[];
  readonly kinds: readonly WeaponKind[];
};

// The weapons each "Only affects" line of src/data/perks.ts limits its perk to, by the line's exact
// text. The catalog refuses a perk whose line is not here. docs/inventory-perk-classes.md lists the
// perks of each line.
export const WEAPON_LIMITS: Readonly<Record<string, WeaponLimitData>> = {
  'Only affects Shotguns, LMGs and HMGs': { classes: ['shotgun', 'lmg', 'hmg'], kinds: [] },
  'Only affects Shotguns': { classes: ['shotgun'], kinds: [] },
  'Only affects LMGs': { classes: ['lmg'], kinds: [] },
  'Only affects Assault Rifles and SMGs': { classes: ['assault-rifle', 'smg'], kinds: [] },
  'Only affects Assault Rifles': { classes: ['assault-rifle'], kinds: [] },
  'Only affects SMGs': { classes: ['smg'], kinds: [] },
  'Only affects Pistols, Revolvers, Precision Rifles and Sniper Rifles': {
    classes: ['pistol', 'revolver', 'precision-rifle', 'sniper-rifle'],
    kinds: [],
  },
  'Only affects Revolvers, Precision Rifles and Sniper Rifles': {
    classes: ['revolver', 'precision-rifle', 'sniper-rifle'],
    kinds: [],
  },
  'Only affects Pistols': { classes: ['pistol'], kinds: [] },
  'Only affects Blunt Weapons': { classes: [], kinds: ['blunt'] },
  'Only affects Blades': { classes: [], kinds: ['blade'] },
  'Only affects throwable weapons': { classes: [], kinds: ['throwable'] },
  'Only affects Tech weapons': { classes: [], kinds: ['tech'] },
  'Only affects Smart weapons': { classes: [], kinds: ['smart'] },
};
