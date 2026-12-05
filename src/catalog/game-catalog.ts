import { CYBERWARE } from '../data/cyberware';
import { CYBERWARE_SLOTS, CYBERWARE_SYSTEMS } from '../data/cyberware-slots';
import { PERKS } from '../data/perks';
import { TREES } from '../data/trees';
import { createCatalog, type Catalog } from './catalog';

export const createGameCatalog = (): Catalog =>
  createCatalog({
    trees: TREES,
    perks: PERKS,
    cyberware: { systems: CYBERWARE_SYSTEMS, slots: CYBERWARE_SLOTS, items: CYBERWARE },
  });
