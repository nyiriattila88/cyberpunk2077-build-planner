import { describe, expect, it } from 'vitest';
import { createCatalog } from '../catalog/catalog';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import type { PerkId } from '../data/perks';
import { TREES } from '../data/trees';
import { Build } from './build';
import { maxedBuild, maxWithParents, raiseTo } from './build-fixtures';

const catalog = createGameCatalog();
const slot = (id: SlotId) => catalog.cyberware.slot(id);
const item = (id: CyberwareId) => catalog.cyberware.item(id);

// Technical Ability at 20 with the given perks maxed, and every perk they hang from.
const technician = (...perks: readonly PerkId[]): Build => {
  const build = maxedBuild(catalog);
  raiseTo(build, 'technical-ability', 20);
  for (const id of perks) maxWithParents(build, catalog.perk(id));
  return build;
};

const installed = (build: Build, id: SlotId) => {
  const found = build.installed(slot(id));
  return found === null ? null : [found.item.id, found.tier];
};

describe('Build cyberware slots', () => {
  it('installs an item at its highest tier in a slot of its own system', () => {
    const build = new Build(catalog);

    build.install(slot('nervous-system-1'), item('kerenzikov'));

    expect(installed(build, 'nervous-system-1')).toEqual(['kerenzikov', 'T5++']);
    expect(build.isEmpty()).toBe(false);
  });

  it('names the tier an install puts an item in at, the same for a one-tier tattoo', () => {
    const build = new Build(catalog);

    const tiers = [
      build.installTier(item('axolotl')),
      build.installTier(item('tattoo-johnnys-special')),
    ];

    expect(tiers).toEqual(['T5++', 'T1']);
  });

  it('keeps an item out of a slot of another system', () => {
    const build = new Build(catalog);

    build.install(slot('legs-1'), item('kerenzikov'));

    expect(build.installBlock(slot('legs-1'), item('kerenzikov'))).toEqual({ kind: 'wrong-slot' });
    expect(installed(build, 'legs-1')).toBeNull();
  });

  it('keeps an item out of a second slot while another slot holds it', () => {
    const build = new Build(catalog);
    build.install(slot('frontal-cortex-1'), item('ram-upgrade'));

    build.install(slot('frontal-cortex-2'), item('ram-upgrade'));

    expect(build.installBlock(slot('frontal-cortex-2'), item('ram-upgrade'))).toEqual({
      kind: 'installed',
      slot: slot('frontal-cortex-1'),
    });
    expect(installed(build, 'frontal-cortex-2')).toBeNull();
  });

  it('keeps an iconic item out of a second slot too', () => {
    const build = maxedBuild(catalog);
    build.install(slot('frontal-cortex-1'), item('axolotl'));

    build.install(slot('frontal-cortex-2'), item('axolotl'));

    expect(build.installBlock(slot('frontal-cortex-2'), item('axolotl'))).toEqual({
      kind: 'installed',
      slot: slot('frontal-cortex-1'),
    });
    expect(installed(build, 'frontal-cortex-2')).toBeNull();
  });

  it('keeps an item out while its iconic variant is installed, and the variant beside its plain item', () => {
    const iconicFirst = maxedBuild(catalog);
    iconicFirst.install(slot('frontal-cortex-1'), item('axolotl'));
    const plainFirst = maxedBuild(catalog);
    plainFirst.install(slot('nervous-system-1'), item('reflex-tuner'));

    iconicFirst.install(slot('frontal-cortex-2'), item('newton-module'));
    plainFirst.install(slot('nervous-system-2'), item('revulsor'));

    expect([
      iconicFirst.installBlock(slot('frontal-cortex-2'), item('newton-module')),
      plainFirst.installBlock(slot('nervous-system-2'), item('revulsor')),
      installed(iconicFirst, 'frontal-cortex-2'),
      installed(plainFirst, 'nervous-system-2'),
    ]).toEqual([
      { kind: 'excluded', by: item('axolotl'), slot: slot('frontal-cortex-1') },
      { kind: 'excluded', by: item('reflex-tuner'), slot: slot('nervous-system-1') },
      null,
      null,
    ]);
  });

  it('lets an iconic variant take the place of its plain item in the same slot', () => {
    const build = maxedBuild(catalog);
    build.install(slot('frontal-cortex-1'), item('newton-module'));

    build.install(slot('frontal-cortex-1'), item('axolotl'));

    expect(installed(build, 'frontal-cortex-1')?.[0]).toBe('axolotl');
  });

  it('keeps every other smart link out of the second Hands slot, whichever slot holds one', () => {
    const smartLinks = [
      'smart-link',
      'tattoo-johnnys-special',
      'tattoo-together-forever',
      'tattoo-tyger-claws-dermal-imprint',
    ] as const;
    const pairs = smartLinks.flatMap((held) =>
      smartLinks.filter((other) => other !== held).map((other) => [held, other] as const),
    );

    const outcomes = pairs.flatMap(([held, other]) =>
      (['hands-1', 'hands-2'] as const).map((heldIn) => {
        const otherIn = heldIn === 'hands-1' ? 'hands-2' : 'hands-1';
        const build = technician('ambidextrous');
        build.install(slot(heldIn), item(held));
        const block = build.installBlock(slot(otherIn), item(other));
        build.install(slot(otherIn), item(other));
        return [block, installed(build, otherIn)];
      }),
    );

    expect(pairs).toHaveLength(12);
    expect(outcomes).toEqual(
      pairs.flatMap(([held]) =>
        (['hands-1', 'hands-2'] as const).map((heldIn) => [
          { kind: 'excluded', by: item(held), slot: slot(heldIn) },
          null,
        ]),
      ),
    );
  });

  it('lets an item that is no smart link in beside one', () => {
    const build = technician('ambidextrous');
    build.install(slot('hands-1'), item('smart-link'));

    build.install(slot('hands-2'), item('ballistic-coprocessor'));

    expect(installed(build, 'hands-2')?.[0]).toBe('ballistic-coprocessor');
  });

  it('lets a smart link in once the one beside it is removed or replaced in its own slot', () => {
    const removed = technician('ambidextrous');
    removed.install(slot('hands-1'), item('smart-link'));
    const replaced = technician('ambidextrous');
    replaced.install(slot('hands-1'), item('smart-link'));

    removed.remove(slot('hands-1'));
    removed.install(slot('hands-2'), item('tattoo-johnnys-special'));
    replaced.install(slot('hands-1'), item('tattoo-together-forever'));

    expect([installed(removed, 'hands-2')?.[0], installed(replaced, 'hands-1')?.[0]]).toEqual([
      'tattoo-johnnys-special',
      'tattoo-together-forever',
    ]);
  });

  it('replaces the item a slot holds with another one', () => {
    const build = new Build(catalog);
    build.install(slot('arms-1'), item('mantis-blades'));

    build.install(slot('arms-1'), item('gorilla-arms'));

    expect(installed(build, 'arms-1')).toEqual(['gorilla-arms', 'T5++']);
  });

  it('removes the item from a slot', () => {
    const build = new Build(catalog);
    build.install(slot('arms-1'), item('mantis-blades'));

    build.remove(slot('arms-1'));

    expect(installed(build, 'arms-1')).toBeNull();
    expect(build.isEmpty()).toBe(true);
  });

  it('opens the second Hands slot with Ambidextrous and empties it when the perk goes', () => {
    const build = technician('license-to-chrome');
    const locked = build.installBlock(slot('hands-2'), item('smart-link'));
    maxWithParents(build, catalog.perk('ambidextrous'));
    build.install(slot('hands-2'), item('smart-link'));
    const before = installed(build, 'hands-2');

    build.removeLevel(catalog.perk('ambidextrous'));

    expect(locked).toEqual({ kind: 'slot-locked', perk: catalog.perk('ambidextrous'), level: 1 });
    expect(before).toEqual(['smart-link', 'T5++']);
    expect(installed(build, 'hands-2')).toBeNull();
  });

  it('opens the third Skeleton slot only at the third level of License to Chrome', () => {
    const build = technician('all-things-cyber');
    const licence = catalog.perk('license-to-chrome');
    build.addLevel(licence);
    build.addLevel(licence);
    const atTwo = build.slotLock(slot('skeleton-3'));

    build.addLevel(licence);

    expect(atTwo).toEqual({ perk: licence, level: 3 });
    expect(build.slotLock(slot('skeleton-3'))).toBeNull();
  });

  it('takes the faceplate in the second Face slot only, and nothing else there', () => {
    const build = new Build(catalog);
    const faceplate = item('behavioral-imprint-synced-faceplate');

    build.install(slot('face-1'), faceplate);
    build.install(slot('face-2'), item('kiroshi-sentry-optics'));
    build.install(slot('face-2'), faceplate);

    expect(installed(build, 'face-1')).toBeNull();
    expect(installed(build, 'face-2')).toEqual(['behavioral-imprint-synced-faceplate', 'T5++']);
  });

  it('installs Cellular Adapter only with Built Different and takes it back when the perk goes', () => {
    const build = technician('all-things-cyber');
    const adapter = item('cellular-adapter');
    const without = build.installBlock(slot('integumentary-system-1'), adapter);
    maxWithParents(build, catalog.perk('built-different'));
    build.install(slot('integumentary-system-1'), adapter);
    const before = installed(build, 'integumentary-system-1');

    build.removeLevel(catalog.perk('built-different'));

    expect(without).toEqual({
      kind: 'item-locked',
      perk: catalog.perk('built-different'),
      level: 1,
    });
    expect(before).toEqual(['cellular-adapter', 'T5++']);
    expect(installed(build, 'integumentary-system-1')).toBeNull();
  });

  it('lists the installed items in slot order, whatever order they went in', () => {
    const build = new Build(catalog);
    build.install(slot('legs-1'), item('reinforced-tendons'));
    build.install(slot('nervous-system-1'), item('kerenzikov'));
    build.install(slot('frontal-cortex-1'), item('ram-upgrade'));

    const ids = build.installedCyberware().map((each) => each.item.id);

    expect(ids).toEqual(['ram-upgrade', 'kerenzikov', 'reinforced-tendons']);
  });

  it('lists no installed item in a new build or after Remove all', () => {
    const build = new Build(catalog);
    const before = build.installedCyberware();
    build.install(slot('nervous-system-1'), item('kerenzikov'));

    build.removeAllCyberware();

    expect([before, build.installedCyberware()]).toEqual([[], []]);
    expect(build.isEmpty()).toBe(true);
  });
});

describe('Build cyberware moves', () => {
  it('moves an item at its tier to an empty slot of its system', () => {
    const build = new Build(catalog);
    build.install(slot('frontal-cortex-1'), item('bioconductor'));

    build.moveCyberware(slot('frontal-cortex-1'), slot('frontal-cortex-3'));

    expect([installed(build, 'frontal-cortex-1'), installed(build, 'frontal-cortex-3')]).toEqual([
      null,
      ['bioconductor', 'T5++'],
    ]);
  });

  it('swaps two items of a system, and keeps the capacity and armor', () => {
    const build = new Build(catalog);
    build.install(slot('skeleton-1'), item('bionic-joints'));
    build.install(slot('skeleton-2'), item('titanium-bones'));
    const before = [build.capacityUsed(), build.cyberwareArmor()];

    build.moveCyberware(slot('skeleton-2'), slot('skeleton-1'));

    expect([installed(build, 'skeleton-1')?.[0], installed(build, 'skeleton-2')?.[0]]).toEqual([
      'titanium-bones',
      'bionic-joints',
    ]);
    expect([build.capacityUsed(), build.cyberwareArmor()]).toEqual(before);
  });

  it('moves nothing to another system, a locked slot, the slot itself or from an empty one', () => {
    const build = new Build(catalog);
    build.install(slot('frontal-cortex-1'), item('bioconductor'));
    build.install(slot('hands-1'), item('ballistic-coprocessor'));

    const moves = [
      build.canMoveCyberware(slot('frontal-cortex-1'), slot('skeleton-1')),
      build.canMoveCyberware(slot('hands-1'), slot('hands-2')),
      build.canMoveCyberware(slot('frontal-cortex-1'), slot('frontal-cortex-1')),
      build.canMoveCyberware(slot('frontal-cortex-2'), slot('frontal-cortex-3')),
    ];
    build.moveCyberware(slot('hands-1'), slot('hands-2'));

    expect(moves).toEqual([false, false, false, false]);
    expect(installed(build, 'hands-1')?.[0]).toBe('ballistic-coprocessor');
  });

  it('keeps the faceplate in its own slot and every other item out of it, also in a swap', () => {
    const [face, faceplate] = [slot('face-1'), slot('face-2')];
    const both = new Build(catalog);
    both.install(face, item('kiroshi-clairvoyant-optics'));
    both.install(faceplate, item('behavioral-imprint-synced-faceplate'));
    const [plateAlone, opticsAlone] = [new Build(catalog), new Build(catalog)];
    plateAlone.install(faceplate, item('behavioral-imprint-synced-faceplate'));
    opticsAlone.install(face, item('kiroshi-clairvoyant-optics'));

    const moves = [
      both.canMoveCyberware(face, faceplate),
      both.canMoveCyberware(faceplate, face),
      plateAlone.canMoveCyberware(faceplate, face),
      opticsAlone.canMoveCyberware(face, faceplate),
    ];

    expect(moves).toEqual([false, false, false, false]);
    expect(installed(both, 'face-2')?.[0]).toBe('behavioral-imprint-synced-faceplate');
  });
});

describe('Build arm weapon', () => {
  const arms = slot('arms-1');
  const armWeaponOf = (build: Build) => {
    const found = build.armWeapon();
    return found === null ? null : [found.item.id, found.tier];
  };

  it('holds no arm weapon in a new build', () => {
    expect(new Build(catalog).armWeapon()).toBeNull();
  });

  it('gives the Gorilla Arms, Mantis Blades or Monowire in the arms at its top tier', () => {
    const builds = (['gorilla-arms', 'maxtac-mantis-blades', 'toxic-monowire'] as const).map(
      (id) => {
        const build = new Build(catalog);
        build.install(arms, item(id));
        return armWeaponOf(build);
      },
    );

    expect(builds).toEqual([
      ['gorilla-arms', 'T5++'],
      ['maxtac-mantis-blades', 'T5++'],
      ['toxic-monowire', 'T5++'],
    ]);
  });

  it('holds none while the arms hold a Projectile Launch System', () => {
    const build = new Build(catalog);

    build.install(arms, item('thermal-projectile-launch-system'));

    expect(installed(build, 'arms-1')).toEqual(['thermal-projectile-launch-system', 'T5++']);
    expect(build.armWeapon()).toBeNull();
  });

  it('puts an arm weapon in place of the Projectile Launch System, which leaves the grenade slot', () => {
    const build = new Build(catalog);
    const grenade = catalog.inventory.quickAccessSlot('grenade');
    build.install(arms, item('projectile-launch-system'));
    const before = build.quickSlotTaker(grenade)?.item.id;

    build.install(arms, item('mantis-blades'));

    expect([before, armWeaponOf(build), build.quickSlotTaker(grenade)]).toEqual([
      'projectile-launch-system',
      ['mantis-blades', 'T5++'],
      null,
    ]);
  });

  it('holds none once the arm weapon is taken out', () => {
    const build = new Build(catalog);
    build.install(arms, item('monowire'));

    build.remove(arms);

    expect(build.armWeapon()).toBeNull();
  });

  it('holds none in a catalog without the arm weapon slot', () => {
    const build = new Build(createCatalog({ trees: TREES, perks: [] }));

    expect(build.armWeapon()).toBeNull();
  });
});

describe('Build cyberware tiers', () => {
  it('keeps an installed item at its top tier', () => {
    const build = new Build(catalog);

    build.install(slot('nervous-system-1'), item('kerenzikov'));

    expect(installed(build, 'nervous-system-1')).toEqual(['kerenzikov', 'T5++']);
  });

  it('adds the armor of every installed item at its top tier', () => {
    const build = new Build(catalog);
    build.install(slot('skeleton-1'), item('bionic-joints'));

    build.install(slot('integumentary-system-1'), item('subdermal-armor'));

    expect(build.cyberwareArmor()).toBe(130 + 55);
  });

  it('adds no armor to Bionic Joints with License to Chrome level 3', () => {
    const build = technician('license-to-chrome');
    build.install(slot('skeleton-1'), item('bionic-joints'));

    expect(build.cyberwareArmor()).toBe(130);
  });
});

describe('Build cyberware capacity', () => {
  it('uses the capacity of every installed item', () => {
    const build = new Build(catalog);
    build.install(slot('frontal-cortex-1'), item('axolotl'));
    build.install(slot('skeleton-1'), item('bionic-joints'));

    expect(build.capacityUsed()).toBe(48 + 8);
  });

  it('cuts the cost in the Integumentary System and Skeleton by a fifth with All Things Cyber', () => {
    const build = technician();
    build.install(slot('skeleton-1'), item('bionic-joints'));
    build.install(slot('integumentary-system-1'), item('optical-camo'));
    build.install(slot('frontal-cortex-1'), item('axolotl'));
    const allThingsCyber = catalog.perk('all-things-cyber');
    build.addLevel(allThingsCyber);
    const atOne = build.capacityUsed();

    build.addLevel(allThingsCyber);

    expect(atOne).toBe(8 + 20 + 48);
    expect(build.capacityUsed()).toBe(6 + 16 + 48);
  });

  it('refuses an item the capacity left cannot take', () => {
    const build = maxedBuild(catalog);
    build.setShardCapacity(0);
    for (const [id, cyberware] of [
      ['frontal-cortex-1', 'axolotl'],
      ['frontal-cortex-2', 'cox-2-cybersomatic-optimizer'],
      ['frontal-cortex-3', 'quantum-tuner'],
      ['skeleton-1', 'epimorphic-skeleton'],
    ] as const) {
      build.install(slot(id), item(cyberware));
    }
    const left = build.capacity() - build.capacityUsed();

    build.install(slot('skeleton-2'), item('rara-avis'));

    expect([build.capacity(), build.capacityUsed(), left]).toEqual([216, 183, 33]);
    expect(build.installBlock(slot('skeleton-2'), item('rara-avis'))).toEqual({
      kind: 'capacity',
      short: 12,
    });
    expect(installed(build, 'skeleton-2')).toBeNull();
  });

  it('lets Edgerunner go 50 over the capacity at half a percent of max health and a tenth of Fury chance a point', () => {
    const build = technician('edgerunner');
    build.setShardCapacity(0);
    const withoutOverrun = build.capacity() - 50;
    for (const [id, cyberware] of [
      ['operating-system-1', 'militech-apogee'],
      ['frontal-cortex-1', 'axolotl'],
      ['frontal-cortex-2', 'cox-2-cybersomatic-optimizer'],
      ['frontal-cortex-3', 'quantum-tuner'],
      ['skeleton-1', 'epimorphic-skeleton'],
      ['skeleton-2', 'rara-avis'],
    ] as const) {
      build.install(slot(id), item(cyberware));
    }

    // All Things Cyber, on the way to Edgerunner, makes the two Skeleton items 32 and 36.
    expect([build.capacityUsed(), withoutOverrun]).toEqual([255, 216]);
    expect(build.capacityOverrun()).toBe(39);
    expect(build.maxHealthPenalty()).toBe(19.5);
    expect(build.furyChance()).toBeCloseTo(3.9);
  });

  it('adds Chrome Compressor at its tier and takes back what no longer fits when it goes', () => {
    const build = maxedBuild(catalog);
    build.setShardCapacity(0);
    build.install(slot('operating-system-1'), item('chrome-compressor'));
    const withCompressor = build.capacity();
    for (const [id, cyberware] of [
      ['frontal-cortex-1', 'axolotl'],
      ['frontal-cortex-2', 'cox-2-cybersomatic-optimizer'],
      ['frontal-cortex-3', 'quantum-tuner'],
      ['skeleton-1', 'epimorphic-skeleton'],
      ['skeleton-2', 'rara-avis'],
      ['nervous-system-1', 'revulsor'],
    ] as const) {
      build.install(slot(id), item(cyberware));
    }

    build.remove(slot('operating-system-1'));

    expect([withCompressor, build.capacitySources().chromeCompressor]).toEqual([286, 0]);
    expect([installed(build, 'nervous-system-1'), installed(build, 'skeleton-2')]).toEqual([
      null,
      null,
    ]);
    expect(installed(build, 'skeleton-1')).toEqual(['epimorphic-skeleton', 'T5++']);
  });

  it('takes back the last installed cyberware in slot order when the shards go', () => {
    const build = new Build(catalog);
    build.install(slot('frontal-cortex-1'), item('axolotl'));
    build.install(slot('frontal-cortex-2'), item('cox-2-cybersomatic-optimizer'));
    build.install(slot('frontal-cortex-3'), item('quantum-tuner'));
    build.install(slot('skeleton-1'), item('epimorphic-skeleton'));
    build.install(slot('skeleton-2'), item('rara-avis'));
    build.install(slot('legs-1'), item('lynx-paws'));

    build.setShardCapacity(0);

    expect(build.capacityUsed()).toBeLessThanOrEqual(build.capacity());
    expect([installed(build, 'legs-1'), installed(build, 'skeleton-2')]).toEqual([null, null]);
    expect(installed(build, 'skeleton-1')).toEqual(['epimorphic-skeleton', 'T5++']);
  });

  it('copies the cyberware with the build and leaves the original alone', () => {
    const build = new Build(catalog);
    build.install(slot('arms-1'), item('monowire'));
    const copy = build.clone();

    copy.remove(slot('arms-1'));

    expect(installed(build, 'arms-1')).toEqual(['monowire', 'T5++']);
    expect(installed(copy, 'arms-1')).toBeNull();
  });
});
