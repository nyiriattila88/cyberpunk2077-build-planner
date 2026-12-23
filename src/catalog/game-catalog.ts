import { CYBERWARE } from '../data/cyberware';
import { CYBERWARE_EFFECTS } from '../data/cyberware-effects';
import { CYBERWARE_SLOTS, CYBERWARE_SYSTEMS } from '../data/cyberware-slots';
import { QUICK_ACCESS_SLOTS, WEAPON_SLOTS } from '../data/inventory-slots';
import { PERKS } from '../data/perks';
import { MOD_CHOICES, WEAPON_CHOICES } from '../data/playthrough-choices';
import { QUICK_ACCESS_ITEMS } from '../data/quick-access';
import { QUICKHACK_EFFECTS } from '../data/quickhack-effects';
import { QUICKHACKS } from '../data/quickhacks';
import { TREES } from '../data/trees';
import { WEAPON_DAMAGE_BONUSES } from '../data/weapon-damage-bonuses';
import { WEAPON_LIMITS } from '../data/weapon-limits';
import { WEAPON_MODS } from '../data/weapon-mods';
import { WEAPONS } from '../data/weapons';
import { createCatalog, type Catalog, type CatalogSources } from './catalog';
import type { InventorySources } from './inventory-catalog';

export const GAME_INVENTORY: InventorySources = {
  weapons: WEAPONS,
  mods: WEAPON_MODS,
  quickhacks: QUICKHACKS,
  quickAccessItems: QUICK_ACCESS_ITEMS,
  weaponSlots: WEAPON_SLOTS,
  quickAccessSlots: QUICK_ACCESS_SLOTS,
  quickhackEffects: QUICKHACK_EFFECTS,
  modChoices: MOD_CHOICES,
  weaponChoices: WEAPON_CHOICES,
};

export const GAME_SOURCES: CatalogSources = {
  trees: TREES,
  perks: PERKS,
  cyberware: {
    systems: CYBERWARE_SYSTEMS,
    slots: CYBERWARE_SLOTS,
    items: CYBERWARE,
    effects: CYBERWARE_EFFECTS,
  },
  inventory: GAME_INVENTORY,
  weaponLimits: WEAPON_LIMITS,
  weaponDamageBonuses: WEAPON_DAMAGE_BONUSES,
};

export const createGameCatalog = (): Catalog => createCatalog(GAME_SOURCES);
