import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  dpsBaseRule,
  dpsPercentWords,
  dpsSituationWords,
  signedValue,
  situationText,
  sourceName,
  sourceRule,
  statValue,
} from './stats-wording';

const catalog = createGameCatalog();

describe('statValue and signedValue', () => {
  it('shows a total at its real precision and drops only a float tail', () => {
    expect(statValue(381.20775, '')).toBe('381.20775');
    expect(statValue(1.8000000000000003, '%')).toBe('1.8%');
  });

  it('signs an amount and shows a negative zero as +0', () => {
    expect([signedValue(6, ''), signedValue(-23, '%'), signedValue(-0, '%')]).toEqual([
      '+6',
      '-23%',
      '+0%',
    ]);
  });

  it('keeps a small negative amount and signs a float tail around zero as +0', () => {
    expect([signedValue(-0.04, '%'), signedValue(0.1 + 0.2 - 0.3, '%')]).toEqual(['-0.04%', '+0%']);
  });
});

describe('sourceRule', () => {
  it('words the level row with its value at level 1 and what a level adds', () => {
    const source = { kind: 'level', level: 60, atLevelOne: 100, perLevel: 5 } as const;

    expect([sourceName(catalog, source), sourceRule(catalog, source, '')]).toEqual([
      'Level 60',
      '100 at level 1, +5 each level after',
    ]);
  });

  it('words the base row as what every character starts with', () => {
    const source = { kind: 'level', level: 60, atLevelOne: 100, perLevel: 0 } as const;

    expect([sourceName(catalog, source), sourceRule(catalog, source, '')]).toEqual([
      'Base',
      'What every character starts with',
    ]);
  });

  it('words an attribute by its level and what a point or a step of points adds', () => {
    const body = {
      kind: 'attribute',
      attribute: 'body',
      points: 20,
      perPoint: 2,
      everyPoints: 1,
    } as const;
    const intelligence = {
      kind: 'attribute',
      attribute: 'intelligence',
      points: 12,
      perPoint: 1,
      everyPoints: 4,
    } as const;

    expect([
      sourceName(catalog, body),
      sourceRule(catalog, body, ''),
      sourceRule(catalog, intelligence, ''),
    ]).toEqual([
      'Body',
      'Attribute, level 20, +2 per point',
      'Attribute, level 12, +1 per 4 points',
    ]);
  });

  it('words a per point value with its real decimals, not rounded to one', () => {
    const cool = {
      kind: 'attribute',
      attribute: 'cool',
      points: 3,
      perPoint: 1.25,
      everyPoints: 1,
    } as const;

    const rule = sourceRule(catalog, cool, '%');

    expect(rule).toBe('Attribute, level 3, +1.25% per point');
  });

  it('words a skill without a reward for the stat by its level alone', () => {
    const source = { kind: 'skill', skill: 'solo', level: 5, steps: [] } as const;

    expect([sourceName(catalog, source), sourceRule(catalog, source, '')]).toEqual([
      'Solo',
      'Skill, level 5',
    ]);
  });

  it('words a skill with each reward it counts', () => {
    const source = {
      kind: 'skill',
      skill: 'solo',
      level: 60,
      steps: [
        { level: 10, amount: 10 },
        { level: 30, amount: 15 },
      ],
    } as const;

    expect(sourceRule(catalog, source, '')).toBe(
      'Skill, level 60, +10 at level 10, +15 at level 30',
    );
  });

  it('words a perk that is not taken and the overrun of one that is', () => {
    const rush = catalog.perk('adrenaline-rush');
    const edgerunner = catalog.perk('edgerunner');

    const notTaken = sourceRule(
      catalog,
      { kind: 'perk', perk: rush, level: 0, rule: { kind: 'level', needs: 1, amount: 35 } },
      '',
    );
    const overrun = sourceRule(
      catalog,
      {
        kind: 'perk',
        perk: edgerunner,
        level: 1,
        rule: { kind: 'overrun', points: 46, perPoint: 0.5 },
      },
      '',
    );

    expect([notTaken, overrun]).toEqual([
      'Perk, not taken, +35 from level 1',
      'Perk, 46 over capacity, -0.5% each',
    ]);
  });

  it('words a taken perk with one level by its amount alone', () => {
    const source = {
      kind: 'perk',
      perk: catalog.perk('juggernaut'),
      level: 1,
      rule: { kind: 'level', needs: 1, amount: 10 },
    } as const;

    expect([sourceName(catalog, source), sourceRule(catalog, source, '%')]).toEqual([
      'Juggernaut',
      'Perk, +10%',
    ]);
  });

  it('words a taken perk with more levels by its level of all and the level its amount needs', () => {
    const source = {
      kind: 'perk',
      perk: catalog.perk('adrenaline-rush'),
      level: 2,
      rule: { kind: 'level', needs: 2, amount: 35 },
    } as const;

    expect(sourceRule(catalog, source, '')).toBe('Perk, level 2 of 3, +35 from level 2');
  });

  it('words the overrun of a perk that is not taken by what each point over capacity costs', () => {
    const source = {
      kind: 'perk',
      perk: catalog.perk('edgerunner'),
      level: 0,
      rule: { kind: 'overrun', points: 0, perPoint: 0.5 },
    } as const;

    expect(sourceRule(catalog, source, '')).toBe(
      'Perk, not taken, -0.5% for each point over capacity',
    );
  });

  it('words the armor of a cyberware item and an effect no perk raises', () => {
    const item = catalog.cyberware.item('dense-marrow');

    const armor = sourceRule(
      catalog,
      { kind: 'cyberware', item, tier: 'T5', rule: { kind: 'armor' } },
      '',
    );
    const effect = sourceRule(
      catalog,
      { kind: 'cyberware', item, tier: 'T5', rule: { kind: 'effect', boostedBy: null } },
      '%',
    );

    expect([armor, effect]).toEqual(['Cyberware, its own armor', 'Cyberware']);
  });

  it('words gear by its own name', () => {
    const source = { kind: 'gear', name: 'Ballistic vest' } as const;

    expect([sourceName(catalog, source), sourceRule(catalog, source, '')]).toEqual([
      'Ballistic vest',
      'Gear',
    ]);
  });

  it('words an attunement and an effect raised by License to Chrome', () => {
    const item = catalog.cyberware.item('epimorphic-skeleton');

    const attunement = sourceRule(
      catalog,
      {
        kind: 'cyberware',
        item,
        tier: 'T5++',
        rule: { kind: 'attunement', attribute: 'body', points: 3, perPoint: 0.5 },
      },
      '',
    );
    const effect = sourceRule(
      catalog,
      {
        kind: 'cyberware',
        item,
        tier: 'T5++',
        rule: { kind: 'effect', boostedBy: catalog.perk('license-to-chrome') },
      },
      '%',
    );

    expect([attunement, effect]).toEqual([
      'Cyberware, attunement +0.5 per Body point',
      'Cyberware, raised by License to Chrome',
    ]);
  });
});

describe('situationText', () => {
  it('names the weapons after the situation, each in the plural', () => {
    const throwable = { classes: [], kinds: ['throwable'] } as const;

    expect(situationText('for 6 s', throwable)).toBe('for 6 s, throwable weapons only');
  });

  it('lists several weapons with the last joined by and', () => {
    const shotguns = { classes: ['shotgun', 'lmg', 'hmg'], kinds: [] } as const;

    expect(situationText(null, shotguns)).toBe('shotguns, LMGs and HMGs only');
  });

  it('keeps a situation without a weapon limit as it is', () => {
    expect(situationText('crouched', null)).toBe('crouched');
  });

  it('writes a knife in the plural as knives, the classes before the kinds', () => {
    const limit = { classes: ['knife', 'throwing-knife'], kinds: ['blunt'] } as const;

    expect(situationText(null, limit)).toBe('knives, throwing knives and blunt weapons only');
  });

  it('gives no text without a situation or a weapon limit', () => {
    expect(situationText(null, null)).toBe('');
  });
});

describe('weapon DPS wording', () => {
  it('says a plus tier gamestegy lacks is placed between its neighbours', () => {
    const gamestegy = { kind: 'gamestegy' } as const;

    const rules = [
      dpsBaseRule('5', { origin: gamestegy, betweenTiers: false }),
      dpsBaseRule('3+', { origin: gamestegy, betweenTiers: true }),
    ];

    expect(rules).toEqual([
      "Tier 5, gamestegy's DPS before any bonus or crit",
      'Tier 3+, which gamestegy lacks, halfway between the tiers around it',
    ]);
  });

  it('says an estimated base comes from the wiki, calibrated on the class it names', () => {
    const origin = { kind: 'calibrated', against: 'lmg' } as const;

    const rules = [
      dpsBaseRule('5', { origin, betweenTiers: false }),
      dpsBaseRule('4+', { origin, betweenTiers: true }),
    ];

    expect(rules).toEqual([
      "Tier 5, estimated from the wiki's damage and attack speed, calibrated on gamestegy's LMGs",
      "Tier 4+, estimated from the wiki's damage and attack speed, calibrated on gamestegy's LMGs, halfway between the tiers gamestegy has",
    ]);
  });

  it('words the crit row with both stats and the extra only this weapon gets', () => {
    const stabber = catalog.cyberware.item('stabber');
    const source = {
      kind: 'cyberware',
      item: stabber,
      tier: 'T5',
      rule: { kind: 'effect', boostedBy: null },
    } as const;
    const row = {
      kind: 'crit',
      chance: 26.8,
      damage: 53.75,
      extras: [{ source, stat: 'crit-chance', amount: 20 }],
      amount: 14.405,
      confidence: 'likely',
    } as const;

    expect(dpsPercentWords(catalog, row)).toEqual([
      'Crits',
      'Crit Chance 26.8% x Crit Damage 53.75%, with Stabber +20% Crit Chance',
    ]);
  });

  it('words the crit row with both stats alone when no extra comes with the weapon', () => {
    const row = {
      kind: 'crit',
      chance: 25,
      damage: 50,
      extras: [],
      amount: 12.5,
      confidence: 'likely',
    } as const;

    expect(dpsPercentWords(catalog, row)).toEqual(['Crits', 'Crit Chance 25% x Crit Damage 50%']);
  });

  it('words a bonus row by its source, then its stat and the rule of the source', () => {
    const row = {
      kind: 'bonus',
      source: {
        kind: 'perk',
        perk: catalog.perk('juggernaut'),
        level: 1,
        rule: { kind: 'level', needs: 1, amount: 10 },
      },
      stat: 'attack-speed',
      amount: 10,
      confidence: 'verified',
    } as const;

    expect(dpsPercentWords(catalog, row)).toEqual(['Juggernaut', 'Attack speed, Perk, +10%']);
  });

  it('words the headshot multiplier of the weapon and the headshot damage of V apart', () => {
    const rows = [
      dpsSituationWords(catalog, { kind: 'weapon-headshot', amount: 100, confidence: 'likely' }),
      dpsSituationWords(catalog, { kind: 'headshot-stat', amount: 25, confidence: 'verified' }),
    ];

    expect(rows).toEqual([
      ['The weapon itself', 'Headshot and weak spot multiplier, it comes with the weapon'],
      ['Headshot Damage', "V's own, on headshots and weak spots"],
    ]);
  });

  it('words a bonus without a situation by its stat alone', () => {
    const row = {
      kind: 'bonus',
      source: { kind: 'gear', name: 'Ballistic vest' },
      stat: 'crit-damage',
      amount: null,
      when: null,
      confidence: 'guessed',
    } as const;

    expect(dpsSituationWords(catalog, row)).toEqual(['Ballistic vest', 'Crit Damage']);
  });

  it('words a bonus that waits for its situation with its stat and the situation', () => {
    const perk = catalog.perk('juggernaut');
    const row = {
      kind: 'bonus',
      source: { kind: 'perk', perk, level: 1, rule: { kind: 'level', needs: 1, amount: 10 } },
      stat: 'damage',
      amount: 10,
      when: 'while Adrenaline Rush is active',
      confidence: 'verified',
    } as const;

    expect(dpsSituationWords(catalog, row)).toEqual([
      'Juggernaut',
      'Damage, while Adrenaline Rush is active',
    ]);
  });
});
