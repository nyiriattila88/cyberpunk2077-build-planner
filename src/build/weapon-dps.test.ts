import { describe, expect, it } from 'vitest';
import type { Perk } from '../catalog/catalog';
import { createGameCatalog } from '../catalog/game-catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import { ATTRIBUTE_RANGE } from '../data/character';
import type { WeaponSlotId } from '../data/inventory-slots';
import { isAttribute } from '../data/trees';
import { ESTIMATED_BASE_DPS, WEAPON_BASE_DPS } from '../data/weapon-base-dps';
import type { WeaponId, WeaponTier } from '../data/weapons';
import { Build } from './build';
import { maxWithParents, raiseTo } from './build-fixtures';
import { weaponBaseDps, weaponDpsBreakdowns, type WeaponDpsBreakdown } from './weapon-dps';

const catalog = createGameCatalog();
const { inventory } = catalog;

// A perk at its last level with every perk it hangs from, its attribute as high as the points go.
const maxWithAttribute = (build: Build, perk: Perk): void => {
  if (isAttribute(perk.tree)) raiseTo(build, perk.tree, ATTRIBUTE_RANGE.max);
  maxWithParents(build, perk);
};

const install = (build: Build, slot: SlotId, item: CyberwareId): void => {
  build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(item));
};

// The weapon at its top tier, where the build keeps it.
const armed = (id: WeaponId, slot: WeaponSlotId = 'weapon-1'): Build => {
  const build = new Build(catalog);
  build.equipWeapon(inventory.weaponSlot(slot), inventory.weapon(id));
  return build;
};

const first = (build: Build): WeaponDpsBreakdown => {
  const [breakdown] = weaponDpsBreakdowns(build, catalog);
  if (breakdown === undefined) throw new Error('No weapon DPS');
  return breakdown;
};

// Every attribute at 3: crit chance 5 + 3 x 0.5, crit damage 50 + 3 x 1.25.
const EMPTY_CRIT = 1 + (6.5 * 53.75) / 10000;

describe('weaponBaseDps', () => {
  it('gives Overture the base DPS gamestegy shows at tiers 1, 3, 5 and 5++', () => {
    const tiers: readonly WeaponTier[] = ['1', '3', '5', '5++'];

    const dps = tiers.map((tier) => weaponBaseDps(inventory.weapon('overture'), tier)?.amount);

    expect(dps).toEqual([40, 74, 136, expect.closeTo(171.9, 1)]);
  });

  it('gives the Ajax at tier 5+ the figure gamestegy shows, as likely', () => {
    const dps = weaponBaseDps(inventory.weapon('m251s-ajax'), '5+');

    expect(dps?.amount).toBeCloseTo(223.23, 2);
    expect(dps?.confidence).toBe('likely');
  });

  it('puts a plus tier gamestegy lacks halfway by ratio between its neighbours, as a guess', () => {
    const dps = weaponBaseDps(inventory.weapon('overture'), '3+');

    expect(dps).toEqual({
      amount: 40 * Math.sqrt(1.85 * 2.57),
      confidence: 'guessed',
      origin: { kind: 'gamestegy' },
      betweenTiers: true,
    });
  });

  it('estimates a weapon gamestegy does not list from the wiki, as a guess', () => {
    const dps = weaponBaseDps(inventory.weapon('mk-31-hmg'), '5');

    expect(dps).toEqual({
      amount: 105.23 * 3.4,
      confidence: 'guessed',
      origin: { kind: 'calibrated', against: 'lmg' },
      betweenTiers: false,
    });
  });

  // The estimate is the wiki's damage times attack speed, times the median ratio of gamestegy's base
  // to that product among the weapons of the calibration class.
  it.each(Object.keys(ESTIMATED_BASE_DPS) as WeaponId[])(
    'keeps the %s estimate at its calibration class median',
    (id) => {
      const estimate = ESTIMATED_BASE_DPS[id];
      const wikiDps = (weapon: Weapon) => weapon.damagePerHit * weapon.attacksPerSecond;
      const ratios = inventory.weapons
        .filter((weapon) => weapon.class === estimate?.calibration)
        .flatMap((weapon) => {
          const listed = WEAPON_BASE_DPS[weapon.id];
          return listed === undefined || listed === 0 ? [] : [listed / wikiDps(weapon)];
        })
        .sort((a, b) => a - b);
      const middle = ratios.length / 2;
      const median =
        ratios.length % 2 === 1
          ? (ratios[Math.floor(middle)] ?? 0)
          : ((ratios[middle - 1] ?? 0) + (ratios[middle] ?? 0)) / 2;

      const expected = wikiDps(inventory.weapon(id)) * median;

      expect(estimate?.amount).toBeCloseTo(expected, 2);
    },
  );
});

describe('weaponDpsBreakdowns', () => {
  it('lists only the slots that hold a weapon, in slot order', () => {
    const build = armed('overture', 'weapon-3');
    build.equipWeapon(inventory.weaponSlot('weapon-2'), inventory.weapon('m251s-ajax'));

    const slots = weaponDpsBreakdowns(build, catalog).map((breakdown) => breakdown.slot.id);

    expect(slots).toEqual(['weapon-2', 'weapon-3']);
  });

  it('multiplies the base by the crit expectation of V crit chance and crit damage', () => {
    const breakdown = first(armed('overture'));

    expect(breakdown.percentages).toEqual([
      expect.objectContaining({ kind: 'crit', chance: 6.5, damage: 53.75, extras: [] }),
    ]);
    expect(breakdown.total).toBeCloseTo(40 * 4.2976 * EMPTY_CRIT, 10);
    expect(breakdown.estimated).toBe(true);
  });

  it('applies an always-on percentage before the crit expectation', () => {
    const build = armed('hammer');
    maxWithAttribute(build, catalog.perk('quake'));

    const breakdown = first(build);

    expect(breakdown.percentages.map((row) => [row.kind, row.amount])).toEqual([
      ['bonus', 20],
      ['crit', expect.any(Number)],
    ]);
    const base = weaponBaseDps(inventory.weapon('hammer'), '5++')?.amount ?? 0;
    expect(breakdown.total).toBeCloseTo(base * 1.2 * EMPTY_CRIT, 10);
  });

  it('applies two percentages one after the other, not added together', () => {
    const build = armed('hammer');
    maxWithAttribute(build, catalog.perk('quake'));
    install(build, 'circulatory-system-1', 'heal-on-kill');

    const breakdown = first(build);

    const base = weaponBaseDps(inventory.weapon('hammer'), '5++')?.amount ?? 0;
    expect(breakdown.total).toBeCloseTo(base * 1.0015 * 1.2 * EMPTY_CRIT, 10);
  });

  it('leaves a bonus that waits for its situation out of the total', () => {
    const build = armed('overture');
    maxWithAttribute(build, catalog.perk('juggernaut'));

    const breakdown = first(build);

    expect(breakdown.total).toBeCloseTo(40 * 4.2976 * EMPTY_CRIT, 10);
    expect(breakdown.situational).toContainEqual(
      expect.objectContaining({
        kind: 'bonus',
        stat: 'damage',
        amount: 10,
        when: 'while Adrenaline Rush is active',
      }),
    );
  });

  it("adds the bonus of an attunement that reaches the weapon, Cellular Adapter's to a Tech gun", () => {
    const tech = armed('nekomata');
    const power = armed('overture');
    for (const build of [tech, power]) {
      maxWithAttribute(build, catalog.perk('built-different'));
      install(build, 'integumentary-system-1', 'cellular-adapter');
    }
    const adapter = catalog.cyberware.item('cellular-adapter');
    const fromAdapter = (build: Build) =>
      first(build).percentages.filter(
        (row) =>
          row.kind === 'bonus' && row.source.kind === 'cyberware' && row.source.item === adapter,
      );

    expect(fromAdapter(tech).map((row) => row.amount)).toEqual([
      tech.attribute('technical-ability') * 0.5,
    ]);
    expect(fromAdapter(power)).toEqual([]);
  });

  it('drops a bonus for weapons of another class', () => {
    const build = armed('overture');
    maxWithAttribute(build, catalog.perk('quake'));

    const breakdown = first(build);

    expect(breakdown.percentages.map((row) => row.kind)).toEqual(['crit']);
  });

  // Every skill at 60, so Solo 45 and Shinobi 45 are there.
  it('lists the melee skill rewards on a melee weapon and leaves them off a gun', () => {
    const melee = (id: WeaponId) => {
      const build = armed(id);
      build.maxSkills();
      return first(build)
        .situational.filter((row) => row.kind === 'bonus' && row.source.kind === 'skill')
        .map((row) => (row.kind === 'bonus' ? row.when : null));
    };

    const byWeapon = [melee('black-unicorn'), melee('knife'), melee('overture')];

    expect(byWeapon).toEqual([
      ['fast melee attacks', 'strong attacks'],
      ['fast melee attacks', 'strong attacks'],
      [],
    ]);
  });

  it('keeps a Blades perk off a thrown knife, which is a throwable weapon', () => {
    const build = armed('knife');
    maxWithAttribute(build, catalog.perk('finisher-bladerunner'));

    const breakdown = first(build);

    expect(breakdown.percentages.map((row) => row.kind)).toEqual(['crit']);
  });

  it('adds a crit bonus limited to the weapon class into its crit chance', () => {
    const build = armed('black-unicorn');
    install(build, 'nervous-system-1', 'stabber');

    const crit = first(build).percentages.find((row) => row.kind === 'crit');

    expect(crit).toEqual(
      expect.objectContaining({
        // V's 6.5 and Stabber's own Reflexes attunement 0.3, then its +20 for blades.
        chance: 26.8,
        extras: [expect.objectContaining({ stat: 'crit-chance', amount: 20 })],
      }),
    );
  });

  it("counts the weapon's own Crit Damage in its crit row", () => {
    const crit = first(armed('cheetah')).percentages.find((row) => row.kind === 'crit');

    expect(crit).toEqual(
      expect.objectContaining({
        chance: 6.5,
        damage: 103.75,
        extras: [expect.objectContaining({ stat: 'crit-damage', amount: 50 })],
      }),
    );
  });

  it("lists the weapon's own Crit Chance that waits for a close target apart", () => {
    expect(first(armed('cheetah')).situational).toContainEqual(
      expect.objectContaining({ kind: 'bonus', stat: 'crit-chance', amount: 33 }),
    );
  });

  it('counts the damage and attack speed a mod changes at all times', () => {
    const build = armed('hammer');
    build.fitMod(inventory.weaponSlot('weapon-1'), 'mod-1', inventory.mod('k-o'));

    const breakdown = first(build);

    expect(breakdown.percentages.map((row) => row.amount)).toEqual([25, -20, expect.any(Number)]);
    const base = weaponBaseDps(inventory.weapon('hammer'), '5++')?.amount ?? 0;
    expect(breakdown.total).toBeCloseTo(base * 1.25 * 0.8 * EMPTY_CRIT, 10);
  });

  // Every skill at 60, so V's own bonus is Headhunter's 10 and 15.
  it('lists the weapon headshot multiplier and V own headshot bonus apart', () => {
    const build = armed('overture');
    build.maxSkills();

    const breakdown = first(build);

    expect(breakdown.situational.slice(0, 2)).toEqual([
      { kind: 'weapon-headshot', amount: 200, confidence: 'verified' },
      expect.objectContaining({ kind: 'headshot-stat', amount: 25 }),
    ]);
  });

  it('gives an estimated total, marked estimated, for a weapon gamestegy does not list', () => {
    const breakdown = first(armed('slaught-o-matic'));

    expect(breakdown.total).toBeCloseTo(10.36 * 4.2976 * EMPTY_CRIT, 10);
    expect(breakdown.estimated).toBe(true);
  });
});
