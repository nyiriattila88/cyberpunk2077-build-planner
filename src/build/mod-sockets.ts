import type { Weapon } from '../catalog/inventory-catalog';
import {
  MOD_SLOT_SOCKETS,
  MOD_SOCKETS,
  SCALING_MOD_SLOTS,
  type ModSocketId,
} from '../data/inventory-slots';
import type { ModSlotType } from '../data/weapon-mods';
import type { WeaponTier } from '../data/weapons';

// A place for a mod on a weapon that is open at its tier, and the kind of mod it takes.
export type ModSocket = { readonly id: ModSocketId; readonly type: ModSlotType };

// The kind of mod a socket of the weapon takes at a tier, or null when the weapon has no such socket or
// the tier leaves it closed.
export function socketType(
  weapon: Weapon,
  tier: WeaponTier,
  socket: ModSocketId,
): ModSlotType | null {
  if (socket === 'scope') return weapon.attachments.find((slot) => slot !== 'muzzle') ?? null;
  if (socket === 'muzzle') return weapon.attachments.includes('muzzle') ? 'muzzle' : null;
  const { count, scalesWithTier } = weapon.modSlots;
  const open = scalesWithTier ? Math.min(count, SCALING_MOD_SLOTS[tier]) : count;
  return MOD_SLOT_SOCKETS.indexOf(socket) < open ? 'weapon-mod' : null;
}

// The sockets a weapon has at a tier, in code order.
export const modSocketsOf = (weapon: Weapon, tier: WeaponTier): readonly ModSocket[] =>
  MOD_SOCKETS.flatMap((id) => {
    const type = socketType(weapon, tier, id);
    return type === null ? [] : [{ id, type }];
  });
