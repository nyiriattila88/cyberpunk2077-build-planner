import type { WeaponSlotId, ModSocketId } from '../data/inventory-slots';
import type { QuickAccessType } from '../data/inventory-slots';

// The element ids the Inventory tab puts the focus back on when a picker closes.
export const weaponTileId = (slot: WeaponSlotId): string => `inv-weapon-${slot}`;

export const socketTileId = (socket: ModSocketId): string => `inv-socket-${socket}`;

export const quickTileId = (slot: QuickAccessType): string => `inv-quick-${slot}`;

export const ARM_WEAPON_TILE_ID = 'inv-arm-weapon';

export const ARM_QUICKHACK_TILE_ID = 'inv-arm-quickhack';

export const PICK_WEAPON_ID = 'inv-pick-weapon';
