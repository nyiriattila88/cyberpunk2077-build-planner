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
  it('rounds a total to one decimal for display only', () => {
    expect(statValue(381.20775, '')).toBe('381.2');
    expect(statValue(1.8000000000000003, '%')).toBe('1.8%');
  });

  it('signs an amount and shows a negative zero as +0', () => {
    expect([signedValue(6, ''), signedValue(-23, '%'), signedValue(-0, '%')]).toEqual([
      '+6',
      '-23%',
      '+0%',
    ]);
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
      'Cyberware, T5++, attunement +0.5 per Body point',
      'Cyberware, T5++, raised by License to Chrome',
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
      'Crit Chance 26.8% x Crit Damage 53.8%, with Stabber +20% Crit Chance',
    ]);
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
