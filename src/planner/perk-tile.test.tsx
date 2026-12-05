import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import type { Perk } from '../catalog/catalog';
import { createGameCatalog } from '../catalog/game-catalog';
import { isAttribute } from '../data/trees';
import { PerkTile } from './perk-tile';

const catalog = createGameCatalog();
const ripAndTear = catalog.perk('rip-and-tear');

// A build with Rip and Tear, a perk for shotguns, and every perk it hangs from.
const shotgunner = (): Build => {
  const build = new Build(catalog);
  const maxWithParents = (perk: Perk): void => {
    for (const parent of perk.requires) maxWithParents(parent);
    while (build.canAddLevel(perk)) build.addLevel(perk);
  };
  if (isAttribute(ripAndTear.tree)) {
    while (build.attribute(ripAndTear.tree) < ripAndTear.attributeLevel)
      build.raise(ripAndTear.tree);
  }
  maxWithParents(ripAndTear);
  return build;
};

const tile = (build: Build) => (
  <PerkTile
    perk={ripAndTear}
    build={build}
    selected={false}
    onGive={() => undefined}
    onTakeBack={() => undefined}
    onShow={() => undefined}
  />
);

describe('PerkTile weapon warning', () => {
  it('marks a perk the build has no weapon for, and drops the mark once a shotgun is carried', () => {
    const build = shotgunner();
    const { rerender } = render(tile(build));
    const warned = screen.getByRole('button').getAttribute('aria-label');
    const markedBefore = document.querySelector('.tile-warning')?.getAttribute('title');

    const armed = build.clone();
    armed.equipWeapon(
      catalog.inventory.weaponSlot('alternative-1'),
      catalog.inventory.weapon('carnage'),
    );
    rerender(tile(armed));

    expect(warned).toBe('Rip and Tear, level 1 of 1. No shotgun in the build');
    expect(markedBefore).toBe('No shotgun in the build');
    expect(screen.getByRole('button')).toHaveAccessibleName('Rip and Tear, level 1 of 1');
    expect(document.querySelector('.tile-warning')).toBeNull();
  });
});
