import type { WeaponMod } from '../catalog/inventory-catalog';
import { MOD_SOCKETS, type ModSocketId } from '../data/inventory-slots';
import type { ModSlotType, ModTier } from '../data/weapon-mods';
import type { EquippedWeapon } from './loadout';
import { topModTier } from './mod-effects';
import { socketType } from './mod-sockets';

// A mod on a weapon: one the player fitted, a stock one the weapon came with that another can replace,
// or one built into it for good. A built-in one has no tier, since it adds none of the mod's bonuses.
export type WeaponPart = { readonly socket: ModSocketId; readonly mod: WeaponMod } & (
  | { readonly origin: 'fitted'; readonly tier: ModTier | null }
  | { readonly origin: 'stock'; readonly tier: ModTier }
  | { readonly origin: 'built-in' }
);

// A sniper rifle comes with its scope at tier 4 at most, the tier 5 one is a piece of its own.
const STOCK_TIER: ModTier = '4';

const OWN_SOCKETS: Readonly<Record<ModSlotType, ModSocketId | null>> = {
  scope: 'scope',
  'sniper-scope': 'scope',
  muzzle: 'muzzle',
  'weapon-mod': null,
};

// Everything on a weapon in socket order, with the mods it comes with where the player fitted no other.
export const weaponParts = (
  { weapon, tier, mods }: EquippedWeapon,
  catalogMods: readonly WeaponMod[],
): readonly WeaponPart[] =>
  MOD_SOCKETS.flatMap((socket): WeaponPart[] => {
    const fitted = mods[socket];
    if (fitted !== undefined) {
      return [{ socket, mod: fitted, origin: 'fitted', tier: topModTier(fitted, tier) }];
    }
    const own = catalogMods.find(
      (mod) => OWN_SOCKETS[mod.slot] === socket && mod.preinstalledOn.includes(weapon),
    );
    if (own === undefined) return [];
    return socketType(weapon, tier, socket) === null
      ? [{ socket, mod: own, origin: 'built-in' }]
      : [{ socket, mod: own, origin: 'stock', tier: STOCK_TIER }];
  });
