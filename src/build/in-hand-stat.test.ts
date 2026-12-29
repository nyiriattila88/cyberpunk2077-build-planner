import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { InHandStatId } from '../data/in-hand-stats';
import type { ModSocketId, WeaponSlotId } from '../data/inventory-slots';
import type { StatId } from '../data/stats';
import type { WeaponModId } from '../data/weapon-mods';
import type { WeaponId } from '../data/weapons';
import { Build } from './build';
import { inHandStats, type InHandStat } from './in-hand-stat';
import { statBreakdown, type SituationalRow, type StatRow } from './stat-breakdown';

const catalog = createGameCatalog();
const { inventory } = catalog;

const equip = (build: Build, slot: WeaponSlotId, id: WeaponId): void => {
  build.equipWeapon(inventory.weaponSlot(slot), inventory.weapon(id));
};

const fit = (build: Build, slot: WeaponSlotId, socket: ModSocketId, id: WeaponModId): void => {
  build.fitMod(inventory.weaponSlot(slot), socket, inventory.mod(id));
};

const armed = (id: WeaponId): Build => {
  const build = new Build(catalog);
  equip(build, 'weapon-1', id);
  return build;
};

const inHand = (build: Build, id: StatId): readonly InHandStat[] =>
  inHandStats(build, catalog, statBreakdown(build, catalog, id));

const first = (build: Build, id: InHandStatId): InHandStat => {
  const [stat] = inHand(build, id);
  if (stat === undefined) throw new Error('No weapon in hand');
  return stat;
};

// What a row comes from and what it adds, so a test reads like the tab.
const words = ({ source, amount }: StatRow | SituationalRow): readonly [string, number | null] => {
  if (source.kind === 'weapon') return [source.weapon.id, amount];
  if (source.kind === 'weapon-mod') return [`${source.mod.id} on ${source.weapon.id}`, amount];
  return [source.kind === 'cyberware' ? source.item.id : source.kind, amount];
};

// Every attribute at 3: V's own crit chance is 6.5% and crit damage 53.75%.
describe('inHandStats', () => {
  it("adds Cheetah's Crit Damage to V's own", () => {
    const damage = first(armed('cheetah'), 'crit-damage');

    expect(damage.rows.map(words)).toEqual([['cheetah', 50]]);
    expect(damage.total).toBe(103.75);
  });

  it("keeps the Crit Chance that grows as Cheetah's target comes closer out of the total", () => {
    const chance = first(armed('cheetah'), 'crit-chance');

    expect([chance.total, chance.rows]).toEqual([6.5, []]);
    expect(chance.situational).toEqual([
      expect.objectContaining({
        amount: 33,
        when: 'up to this within 10 m, more the closer the target',
      }),
    ]);
  });

  it('gives each equipped weapon its own total, in slot order', () => {
    const build = armed('cheetah');
    equip(build, 'weapon-2', 'overture');
    equip(build, 'weapon-3', 'hypercritical');

    const totals = inHand(build, 'crit-damage').map(({ weapon, total }) => [weapon.id, total]);

    expect(totals).toEqual([
      ['cheetah', 103.75],
      ['overture', 53.75],
      ['hypercritical', 153.75],
    ]);
  });

  it('adds the headshot multiplier of the weapon to the bonus of V', () => {
    const build = armed('overture');
    build.maxSkills();

    expect(first(build, 'headshot-damage').total).toBe(225);
  });

  it('adds nothing to headshots for a weapon without a multiplier', () => {
    const headshot = first(armed('comrades-hammer'), 'headshot-damage');

    expect([headshot.rows, headshot.situational]).toEqual([[], []]);
  });

  it('adds what a fitted mod gives at all times', () => {
    const build = armed('overture');
    fit(build, 'weapon-1', 'scope', 'kanetsugu');

    const chance = first(build, 'crit-chance');
    const damage = first(build, 'crit-damage');

    expect(chance.rows.map(words)).toEqual([['kanetsugu on overture', 5]]);
    expect([chance.total, damage.total]).toEqual([11.5, 63.75]);
  });

  it('lists apart what a fitted mod gives in some situations', () => {
    const build = armed('katana');
    fit(build, 'weapon-1', 'mod-1', 'silencio');

    const chance = first(build, 'crit-chance');

    expect([chance.total, chance.rows]).toEqual([6.5, []]);
    expect(chance.situational.map(words)).toEqual([['silencio on katana', 100]]);
  });

  it('counts cyberware limited to the kind of the weapon', () => {
    const build = armed('black-unicorn');
    build.install(catalog.cyberware.slot('nervous-system-1'), catalog.cyberware.item('stabber'));

    const chance = first(build, 'crit-chance');

    expect(chance.rows.map(words)).toEqual([['stabber', 20]]);
    expect(chance.total).toBeCloseTo(26.8, 10);
  });

  it.each([
    ['rc-7-varkolak', -3, 3.5],
    ['rc-7-strigoi', 10, 16.5],
  ] as const)("adds the crit chance %s changes, %d%%, to V's", (muzzle, change, total) => {
    const build = armed('d5-copperhead');
    fit(build, 'weapon-1', 'muzzle', muzzle);

    const chance = first(build, 'crit-chance');

    expect(chance.rows.map(words)).toEqual([[`${muzzle} on d5-copperhead`, change]]);
    expect(chance.total).toBeCloseTo(total, 10);
  });

  it('lists two of the same weapon once, and twice when their mods differ', () => {
    const build = armed('katana');
    equip(build, 'weapon-2', 'katana');
    const same = inHand(build, 'crit-chance').length;
    fit(build, 'weapon-2', 'mod-1', 'silencio');

    expect([same, inHand(build, 'crit-chance').length]).toEqual([1, 2]);
  });

  it('changes no stat a weapon has no part in', () => {
    const [health] = inHand(armed('cheetah'), 'health');

    expect(health?.rows).toEqual([]);
  });
});
