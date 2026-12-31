import { describe, expect, it } from 'vitest';
import { CYBERWARE, type CyberwareData, type CyberwareId } from '../data/cyberware';
import { CYBERWARE_EFFECTS } from '../data/cyberware-effects';
import { CYBERWARE_SLOTS, CYBERWARE_SYSTEMS } from '../data/cyberware-slots';
import { QUICK_ACCESS_SLOTS, type QuickAccessSlotData } from '../data/inventory-slots';
import { PERKS } from '../data/perks';
import { QUICK_ACCESS_ITEMS, type QuickAccessItemData } from '../data/quick-access';
import { QUICKHACKS, type QuickhackData } from '../data/quickhacks';
import { TREES } from '../data/trees';
import { WEAPON_LIMITS, type WeaponLimitData } from '../data/weapon-limits';
import { WEAPON_MODS, type WeaponModData } from '../data/weapon-mods';
import { WEAPONS, type WeaponData } from '../data/weapons';
import { createCatalog } from './catalog';
import { effectsAt, plainLine, type EffectLine } from './effect-lines';
import { createGameCatalog, GAME_INVENTORY } from './game-catalog';
import type { InventorySources } from './inventory-catalog';

const catalog = createGameCatalog();

// The game data with one part replaced, built when the test calls it.
const withChange =
  (change: {
    readonly inventory?: Partial<InventorySources>;
    readonly cyberware?: readonly CyberwareData[];
    readonly weaponLimits?: Readonly<Record<string, WeaponLimitData>>;
  }) =>
  () =>
    createCatalog({
      trees: TREES,
      perks: PERKS,
      cyberware: {
        systems: CYBERWARE_SYSTEMS,
        slots: CYBERWARE_SLOTS,
        items: change.cyberware ?? CYBERWARE,
        effects: CYBERWARE_EFFECTS,
      },
      inventory: { ...GAME_INVENTORY, ...change.inventory },
      weaponLimits: change.weaponLimits ?? WEAPON_LIMITS,
    });

const weaponsWith = (id: string, change: Partial<WeaponData>): readonly WeaponData[] =>
  WEAPONS.map((weapon): WeaponData => (weapon.id === id ? { ...weapon, ...change } : weapon));

// An effect line as text, a skipped tier as its two neighbours.
const lineText = (line: EffectLine): string =>
  [
    line.parts
      .map((part) => {
        if (part.kind === 'text') return part.text;
        return part.kind === 'value' ? String(part.value) : `${part.low} to ${part.high}`;
      })
      .join(''),
    ...line.points.map(lineText),
  ].join(' / ');

const modsWith = (id: string, change: Partial<WeaponModData>): readonly WeaponModData[] =>
  WEAPON_MODS.map((mod): WeaponModData => (mod.id === id ? { ...mod, ...change } : mod));

const quickhacksWith = (id: string, change: Partial<QuickhackData>): readonly QuickhackData[] =>
  QUICKHACKS.map((hack): QuickhackData => (hack.id === id ? { ...hack, ...change } : hack));

describe('createGameCatalog inventory', () => {
  it('holds the weapons, mods, quickhacks, slots and the cyberware that takes each quick slot', () => {
    const { inventory } = catalog;

    expect([
      inventory.weapons.length,
      inventory.mods.length,
      inventory.quickhacks.length,
      inventory.weaponSlots.map((slot) => `${slot.id} ${slot.number}`),
      inventory.quickAccessSlots.map((slot) => [
        slot.id,
        slot.items.length,
        slot.takenBy.map((item) => item.id),
      ]),
    ]).toEqual([
      189,
      72,
      18,
      ['weapon-1 1', 'weapon-2 2', 'weapon-3 3'],
      [
        ['health', 2, ['blood-pump']],
        [
          'grenade',
          9,
          [
            'optical-camo',
            'projectile-launch-system',
            'electrifying-projectile-launch-system',
            'thermal-projectile-launch-system',
            'toxic-projectile-launch-system',
          ],
        ],
      ],
    ]);
  });

  it('gives every weapon slot a second hand of its number, each linked to the other and found by id', () => {
    const { weaponSlots, secondWeaponSlots, weaponSlot } = catalog.inventory;

    expect(
      secondWeaponSlots.map((slot) => [slot.id, slot.number, slot.main?.id, slot.second]),
    ).toEqual([
      ['weapon-1-second', 1, 'weapon-1', null],
      ['weapon-2-second', 2, 'weapon-2', null],
      ['weapon-3-second', 3, 'weapon-3', null],
    ]);
    expect(weaponSlots.map((slot) => [slot.main, slot.second])).toEqual(
      secondWeaponSlots.map((second) => [null, second]),
    );
    expect(weaponSlot('weapon-2-second')).toBe(secondWeaponSlots[1]);
  });

  it('refuses a second hand that shares the id of a weapon slot', () => {
    const weaponSlots = [
      { id: 'weapon-1', second: 'weapon-2' },
      { id: 'weapon-2', second: 'weapon-2-second' },
    ];

    expect(withChange({ inventory: { weaponSlots } })).toThrow(
      'Two weapon slots share the id "weapon-2"',
    );
  });

  it('lists a quickhack tier for every RAM cost and builds Blackwall Gateway into Militech Canto', () => {
    const overheat = catalog.inventory.quickhack('overheat');
    const gateway = catalog.inventory.quickhack('blackwall-gateway');

    expect(overheat.tierList).toEqual(['1', '2', '3', '4', '5', 'iconic']);
    expect([gateway.tierList, gateway.builtInto?.id]).toEqual([['3', '4', '5'], 'militech-canto']);
  });

  it('gives every perk with an "Only affects" line its weapon limit', () => {
    const limited = catalog.perks.filter((perk) => perk.affects !== null);

    expect(limited.every((perk) => perk.weaponLimit !== null)).toBe(true);
    expect(catalog.perk('rip-and-tear').weaponLimit).toEqual({ classes: ['shotgun'], kinds: [] });
    expect(catalog.perk('feline-footwork').weaponLimit).toBeNull();
  });

  it('refuses a weapon with more mod slots than a build code holds', () => {
    const weapons = weaponsWith('coronation', { modSlots: { count: 5, scalesWithTier: false } });

    expect(withChange({ inventory: { weapons } })).toThrow(
      'more mod slots than a build code holds',
    );
  });

  it('refuses a weapon with a scope slot and a sniper scope slot', () => {
    const weapons = weaponsWith('overture', { attachments: ['scope', 'sniper-scope'] });

    expect(withChange({ inventory: { weapons } })).toThrow('two slots for one attachment');
  });

  it('refuses a weapon whose tiers run backwards', () => {
    const weapons = weaponsWith('overture', { tiers: { min: '5', max: '2' } });

    expect(withChange({ inventory: { weapons } })).toThrow('tiers the wrong way round');
  });

  it.each([0, -10, 100.5])('refuses a weapon with a %d% status chance', (percent) => {
    const weapons = weaponsWith('overture', { statusChances: { shock: 20, burn: percent } });

    expect(withChange({ inventory: { weapons } })).toThrow(
      `The weapon "overture" has a burn chance of ${String(percent)}%`,
    );
  });

  it('takes a status chance of 100%', () => {
    const weapons = weaponsWith('overture', { statusChances: { bleed: 100 } });

    expect(withChange({ inventory: { weapons } })).not.toThrow();
  });

  it('joins an iconic weapon to the plain one it is a version of, and leaves the others alone', () => {
    const { weapon } = catalog.inventory;

    expect(weapon('blue-fang').iconicOf).toBe(weapon('neurotoxin-knife'));
    expect(weapon('neurotoxin-knife').iconicOf).toBeNull();
    expect(weapon('cottonmouth')).toMatchObject({ iconic: true, iconicOf: null });
  });

  it.each([
    ['liberty', 'overture', 'has an original but is not iconic'],
    ['pride', 'plan-b', 'is iconic of "plan-b", no plain weapon'],
    ['pride', 'overture', 'is iconic of "overture", no plain weapon of its class and type'],
    ['pride', 'ticon', 'is iconic of "ticon", no plain weapon of its class and type'],
    ['pride', 'no-such-gun', 'is iconic of "no-such-gun", no plain weapon'],
  ])('refuses %s as a version of %s', (id, iconicOf, reason) => {
    const weapons = weaponsWith(id, { iconicOf });

    expect(withChange({ inventory: { weapons } })).toThrow(`The weapon "${id}" ${reason}`);
  });

  it('gives a mod its tiers, its lines at each tier and the weapons it comes installed on', () => {
    const kanetsugu = catalog.inventory.mod('kanetsugu');
    const lines = (tier: '4' | '5') => effectsAt(kanetsugu, tier).map(lineText);

    expect(kanetsugu.tierList).toEqual(['4', '5']);
    expect(lines('4')).toEqual(['Zoom +0.3', 'Effective range +10%', 'Crit Chance +3%']);
    expect(lines('5')).toEqual([
      'Zoom +0.35',
      'Effective range +12.5%',
      'Crit Chance +5%',
      'Crit Damage +10%',
    ]);
    expect(kanetsugu.preinstalledOn.map((weapon) => weapon.id)).toEqual([
      'achilles-x-mod2',
      'the-headsman',
    ]);
  });

  it('gives an iconic mod no tier and no lines by tier', () => {
    const firecracker = catalog.inventory.mod('firecracker');

    expect([firecracker.tierList, firecracker.effects.size, firecracker.lines.length]).toEqual([
      [],
      0,
      4,
    ]);
  });

  it('says what each Chimera mod does part by part, and drops an effect a higher tier replaces', () => {
    const lines = (id: 'hackatomy' | 'firecracker') =>
      catalog.inventory.mod(id).lines.map((line) => lineText(plainLine(line)));
    const parallax = catalog.inventory.mod('parallax');
    const at = (tier: '4' | '5') =>
      effectsAt(parallax, tier)
        .map(lineText)
        .filter((line) => /sway|range/i.test(line));

    expect(lines('hackatomy').join(' / ')).toMatch(
      /Head: Reboot Optics.*Torso: Cyberware Malfunction.*Arms: Weapon Glitch.*Legs: Cripple Movement/,
    );
    expect(lines('firecracker')).toContain('Burn chance +5%');
    expect(at('4')).toEqual([
      'While aiming, effective range +35%',
      'While aiming, weapon sway -50%',
    ]);
    expect(at('5')).toEqual([
      'While aiming, no damage drop-off at long range',
      'While aiming, no weapon sway',
    ]);
  });

  it('tells each mod and weapon what a playthrough gives in its place, and the others nothing', () => {
    const { inventory } = catalog;

    expect(inventory.mod('firecracker').excludes).toEqual([
      'hackatomy',
      'severance',
      'wallpuncher',
    ]);
    expect(inventory.mod('disjunctor').excludes).toEqual([]);
    expect([
      inventory.weapon('erebus').excludes,
      inventory.weapon('pariah').excludes,
      inventory.weapon('liberty').excludes,
    ]).toEqual([
      { weapons: ['pariah'], cyberware: ['militech-canto'] },
      { weapons: ['erebus'], cyberware: ['militech-canto'] },
      { weapons: [], cyberware: [] },
    ]);
  });

  it('refuses a choice that names an unknown item, has nothing to choose from or shares an item', () => {
    const mods = (...modChoices: readonly (readonly string[])[]) =>
      withChange({ inventory: { modChoices: modChoices as InventorySources['modChoices'] } });
    const weapons = (choice: { weapons: readonly string[]; cyberware: readonly string[] }) =>
      withChange({
        inventory: { weaponChoices: [choice] as InventorySources['weaponChoices'] },
      });

    expect(mods(['severance', 'no-such-mod'])).toThrow('no-such-mod');
    expect(mods(['severance'])).toThrow('The choice of "severance" has nothing to choose from');
    expect(mods(['severance', 'hackatomy'], ['hackatomy', 'firecracker'])).toThrow(
      'The item "hackatomy" is in two choices',
    );
    expect(weapons({ weapons: ['erebus', 'no-such-weapon'], cyberware: [] })).toThrow(
      'no-such-weapon',
    );
    expect(weapons({ weapons: ['erebus'], cyberware: ['no-such-deck'] })).toThrow('no-such-deck');
  });

  it('refuses a mod whose type belongs to another slot', () => {
    const mods = modsWith('jue', { type: 'silencer' });

    expect(withChange({ inventory: { mods } })).toThrow('a type of another slot');
  });

  it('refuses an iconic mod with a tier and a plain mod without one', () => {
    const iconic = modsWith('firecracker', { minTier: '1', maxTier: '5' });
    const plain = modsWith('jue', { maxTier: null });

    expect(withChange({ inventory: { mods: iconic } })).toThrow('a tier when iconic or none');
    expect(withChange({ inventory: { mods: plain } })).toThrow('a tier when iconic or none');
  });

  it('refuses an iconic mod line with numbers by tier', () => {
    const mods = modsWith('severance', { lines: [{ text: 'Hits {x}', values: { x: [1] } }] });

    expect(withChange({ inventory: { mods } })).toThrow('is iconic but has a line by tier');
  });

  it('refuses a mod line with a value for each tier but one', () => {
    const mods = modsWith('jue', { lines: [{ text: 'Zoom +{zoom}', values: { zoom: [1.1] } }] });

    expect(withChange({ inventory: { mods } })).toThrow('1 values of {zoom} for 2 tiers');
  });

  it('refuses a mod installed on a weapon that does not exist', () => {
    const mods = modsWith('jue', { preinstalledOn: ['no-such-weapon'] });

    expect(withChange({ inventory: { mods } })).toThrow('No weapon "no-such-weapon"');
  });

  it('refuses a mod that leaves out a weapon that does not exist', () => {
    const accepts = { classes: [], kinds: ['blade'], except: ['no-such-weapon'] } as const;
    const mods = modsWith('jue', { accepts });

    expect(withChange({ inventory: { mods } })).toThrow('No weapon "no-such-weapon"');
  });

  it('refuses a mod stat range upside down', () => {
    const mods = modsWith('jue', { stats: { critChance: [5, 3] } });

    expect(withChange({ inventory: { mods } })).toThrow('its critChance upside down');
  });

  it('refuses a quickhack with a RAM cost for a tier it does not come in', () => {
    const quickhacks = quickhacksWith('ping', { minTier: '2' });

    expect(withChange({ inventory: { quickhacks } })).toThrow('RAM cost for other tiers');
  });

  it('refuses a quickhack built into cyberware that is no cyberdeck', () => {
    const quickhacks = quickhacksWith('blackwall-gateway', { builtInto: 'chrome-compressor' });

    expect(withChange({ inventory: { quickhacks } })).toThrow('which is no cyberdeck');
  });

  it('refuses a quick access slot taken by cyberware that does not exist', () => {
    const quickAccessSlots = QUICK_ACCESS_SLOTS.map((slot): QuickAccessSlotData =>
      slot.id === 'grenade'
        ? { ...slot, takenBy: ['optical-camo', 'cloaking-cape' as CyberwareId] }
        : slot,
    );

    expect(withChange({ inventory: { quickAccessSlots } })).toThrow('No cyberware "cloaking-cape"');
  });

  it('refuses a cyberdeck with more quickhack slots than a build code holds', () => {
    const cyberware = CYBERWARE.map((item): CyberwareData =>
      item.id === 'netwatch-netdriver' ? { ...item, quickhackSlots: [8, 8, 9] } : item,
    );

    expect(withChange({ cyberware })).toThrow('holds more quickhacks than a code');
  });

  it('refuses quickhack slots that do not match the cyberdeck tiers', () => {
    const cyberware = CYBERWARE.map((item): CyberwareData =>
      item.id === 'netwatch-netdriver' ? { ...item, quickhackSlots: [8, 8] } : item,
    );

    expect(withChange({ cyberware })).toThrow('2 quickhack slot values for 3 tiers');
  });

  it('refuses a perk whose "Only affects" line has no weapon limit', () => {
    const weaponLimits = { ...WEAPON_LIMITS };
    delete weaponLimits['Only affects LMGs'];

    expect(withChange({ weaponLimits })).toThrow(
      'The perk "onslaught" affects "Only affects LMGs"',
    );
  });

  it('refuses a weapon limit that no weapon matches', () => {
    const weaponLimits = { ...WEAPON_LIMITS, 'Only affects LMGs': { classes: [], kinds: [] } };

    expect(withChange({ weaponLimits })).toThrow('No weapon matches "Only affects LMGs"');
  });

  it('refuses a weapon with two muzzle slots', () => {
    const weapons = weaponsWith('overture', { attachments: ['muzzle', 'muzzle'] });

    expect(withChange({ inventory: { weapons } })).toThrow(
      'The weapon "overture" has two slots for one attachment',
    );
  });

  it('refuses a mod without an effect line', () => {
    const mods = modsWith('jue', { lines: [] });

    expect(withChange({ inventory: { mods } })).toThrow('The mod "jue" has no effect line');
  });

  it('refuses a mod whose tiers run backwards', () => {
    const mods = modsWith('jue', { minTier: '5', maxTier: '4' });

    expect(withChange({ inventory: { mods } })).toThrow(
      'The mod "jue" has its tiers the wrong way round',
    );
  });

  it('refuses an iconic mod line that starts or ends at a tier', () => {
    const from = modsWith('severance', { lines: [{ text: 'Hits harder.', from: '4' }] });
    const to = modsWith('severance', { lines: [{ text: 'Hits harder.', to: '4' }] });
    const refusal = 'The mod "severance" is iconic but has a line by tier: Hits harder.';

    expect(withChange({ inventory: { mods: from } })).toThrow(refusal);
    expect(withChange({ inventory: { mods: to } })).toThrow(refusal);
  });

  it('refuses a quickhack whose lowest tier comes after tier 5', () => {
    const quickhacks = quickhacksWith('ping', { minTier: 'iconic' });

    expect(withChange({ inventory: { quickhacks } })).toThrow(
      'The quickhack "ping" has its tiers the wrong way round',
    );
  });

  it('refuses a quickhack with a RAM cost per tier where one tier is not its own', () => {
    const quickhacks = quickhacksWith('ping', {
      iconicVariant: false,
      ramCost: { '2': 4, '3': 5, '4': 5, '5': 7, iconic: 4 },
    });

    expect(withChange({ inventory: { quickhacks } })).toThrow(
      'The quickhack "ping" has a RAM cost for other tiers than it comes in',
    );
  });

  it('refuses a quick access item whose tiers run backwards', () => {
    const quickAccessItems = QUICK_ACCESS_ITEMS.map((item): QuickAccessItemData =>
      item.id === 'maxdoc' ? { ...item, tiers: { min: '5', max: '2' } } : item,
    );

    expect(withChange({ inventory: { quickAccessItems } })).toThrow(
      'The item "maxdoc" has its tiers the wrong way round',
    );
  });

  it('refuses a quick access slot that takes no item', () => {
    const quickAccessItems = QUICK_ACCESS_ITEMS.filter((item) => item.type !== 'health');

    expect(withChange({ inventory: { quickAccessItems } })).toThrow(
      'The quick access slot "health" takes no item',
    );
  });

  it.each<[string, Partial<InventorySources>, string]>([
    [
      'weapons',
      { weapons: [...WEAPONS, ...WEAPONS.filter((weapon) => weapon.id === 'overture')] },
      'Two weapons share the id "overture"',
    ],
    [
      'mods',
      { mods: [...WEAPON_MODS, ...WEAPON_MODS.filter((mod) => mod.id === 'jue')] },
      'Two weapon mods share the id "jue"',
    ],
    [
      'quickhacks',
      { quickhacks: [...QUICKHACKS, ...QUICKHACKS.filter((hack) => hack.id === 'ping')] },
      'Two quickhacks share the id "ping"',
    ],
    [
      'quick access items',
      {
        quickAccessItems: [
          ...QUICK_ACCESS_ITEMS,
          ...QUICK_ACCESS_ITEMS.filter((item) => item.id === 'maxdoc'),
        ],
      },
      'Two quick access items share the id "maxdoc"',
    ],
    [
      'quick access slots',
      {
        quickAccessSlots: [
          ...QUICK_ACCESS_SLOTS,
          ...QUICK_ACCESS_SLOTS.filter((slot) => slot.id === 'health'),
        ],
      },
      'Two quick access slots share the id "health"',
    ],
  ])('refuses two %s with one id', (_what, inventory, refusal) => {
    expect(withChange({ inventory })).toThrow(refusal);
  });
});
