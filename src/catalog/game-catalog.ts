import { PERKS } from '../data/perks';
import { TREES } from '../data/trees';
import { createCatalog, type Catalog } from './catalog';

export const createGameCatalog = (): Catalog => createCatalog({ trees: TREES, perks: PERKS });
