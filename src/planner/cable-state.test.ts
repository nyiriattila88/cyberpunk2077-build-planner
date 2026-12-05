import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createGameCatalog } from '../catalog/game-catalog';
import type { Perk } from '../catalog/catalog';
import type { PerkId } from '../data/perks';
import { isAttribute } from '../data/trees';
import { cableState, type CableState } from './cable-state';
import { tileState } from './tile-state';

const catalog = createGameCatalog();

// Raises the attribute to the perk's row and maxes the perk, its parents first.
const maxOut = (build: Build, perk: Perk): void => {
  perk.requires.forEach((parent) => {
    maxOut(build, parent);
  });
  if (isAttribute(perk.tree)) {
    while (build.attribute(perk.tree) < perk.attributeLevel) build.raise(perk.tree);
  }
  while (build.canAddLevel(perk)) build.addLevel(perk);
};

// The state of the cable from a parent into a perk, once the given perks are maxed.
const cableInto = (child: PerkId, parent: PerkId, maxed: readonly PerkId[]): CableState => {
  const build = new Build(catalog);
  maxed.forEach((id) => {
    maxOut(build, catalog.perk(id));
  });
  return cableState(tileState(build, catalog.perk(child)), build.isMaxed(catalog.perk(parent)));
};

describe('cableState', () => {
  it('lights the cable once the perk it runs into has a level, invested or maxed', () => {
    expect([cableState('invested', true), cableState('maxed', true)]).toEqual(['maxed', 'maxed']);
  });

  it('keeps the cable dark below the attribute row, even when its parent is maxed', () => {
    expect(cableState('locked', true)).toBe('not-connected');
  });

  it('opens the cable from a maxed parent into a perk still waiting for another parent', () => {
    expect([cableState('not-connected', true), cableState('not-connected', false)]).toEqual([
      'available',
      'not-connected',
    ]);
  });

  it('opens the cable into a perk that can be bought', () => {
    expect(cableState('available', true)).toBe('available');
  });
});

describe('cableState on the game data', () => {
  it('opens only the cable from Gundancer while Air Kerenzikov still waits for Aerial Acrobat', () => {
    const fromGundancer = cableInto('air-kerenzikov', 'gundancer', ['gundancer']);
    const fromAcrobat = cableInto('air-kerenzikov', 'aerial-acrobat', ['gundancer']);

    expect([fromGundancer, fromAcrobat]).toEqual(['available', 'not-connected']);
  });

  it('lights both cables into Air Kerenzikov once it is bought', () => {
    const states = (['gundancer', 'aerial-acrobat'] as const).map((parent) =>
      cableInto('air-kerenzikov', parent, ['air-kerenzikov']),
    );

    expect(states).toEqual(['maxed', 'maxed']);
  });
});
