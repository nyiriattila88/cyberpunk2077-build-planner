import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { readOfficialPlannerLink } from './official-planner-link';

const catalog = createGameCatalog();
const PLANNER = 'https://www.cyberpunk.net/en/build-planner';

const read = (query: string) => readOfficialPlannerLink(catalog, `${PLANNER}?${query}`);

describe('readOfficialPlannerLink', () => {
  it('opens the planner start page with nothing bought', () => {
    const result = read('a=33333&b=&r=&i=&t=&c=&e=');

    expect([result?.build.attributePointsSpent(), result?.build.perkPointsSpent()]).toEqual([0, 0]);
    expect([result?.build.spentIn('relic'), result?.skipped]).toEqual([0, 0]);
  });

  // The official planner has no skills or shards, so a link means them all at their top.
  it('reads every skill at 60 and every shard', () => {
    const result = read('a=3456f');

    expect([result?.build.skill('engineer'), result?.build.perkShards()]).toEqual([60, 14]);
    expect(result?.build.shardCapacity()).toBe(74);
    expect(result?.build.name()).toBe('');
  });

  it('reads no cyberware, which the official planner does not have', () => {
    const result = read('a=3456f&t=11111');

    expect(catalog.cyberware.slots.map((slot) => result?.build.installed(slot))).toEqual(
      catalog.cyberware.slots.map(() => null),
    );
  });

  // The order of a, and the place of each perk in its tree's digits, as the official planner writes them.
  it('reads the attributes in its order and the Cool perks by their place', () => {
    const result = read('a=3456f&c=0100000000000020000000000000003');
    const levels = (['feline-footwork', 'double-trouble', 'ninjutsu'] as const).map(
      (id) => result?.build.level(catalog.perk(id)) ?? null,
    );
    const attributes = (
      ['body', 'reflexes', 'intelligence', 'technical-ability', 'cool'] as const
    ).map((id) => result?.build.attribute(id) ?? null);

    expect(attributes).toEqual([3, 4, 5, 6, 15]);
    expect(levels).toEqual([1, 2, 3]);
    expect(result?.skipped).toBe(0);
  });

  // The official planner gives a Relic milestone three levels of a point, so its digit is the points.
  it('reads the Relic tree from e, a milestone at 3 as its one level bought', () => {
    const result = read('a=33333&e=3');

    expect(result?.build.level(catalog.perk('emergency-cloaking'))).toBe(1);
    expect([result?.build.spentIn('relic'), result?.skipped]).toEqual([3, 0]);
  });

  it('reads a Relic milestone at 1 or 2 as not bought and counts it and the perk under it skipped', () => {
    const result = read('a=33333&e=21');
    const levels = (['emergency-cloaking', 'sensory-protocol'] as const).map((id) =>
      result?.build.level(catalog.perk(id)),
    );

    expect(levels).toEqual([0, 0]);
    expect(result?.skipped).toBe(3);
  });

  it('leaves out the levels the rules do not let in and counts them', () => {
    // Double Trouble has two levels of the nine asked for, and the first Cool perk needs Cool 4.
    const result = read(`a=3333f&c=${'01'.padEnd(14, '0')}9`);

    expect(result?.build.level(catalog.perk('double-trouble'))).toBe(2);
    expect(result?.build.level(catalog.perk('feline-footwork'))).toBe(1);
    expect(result?.skipped).toBe(7);

    expect(read('a=33333&c=1')?.skipped).toBe(1);
  });

  // a with too few or too many characters, a level outside 3 to 20, more levels than 81 in all.
  it('turns away a link the official planner would not read', () => {
    const queries = [
      'a=3333',
      'a=333333',
      'a=2333k',
      'a=3333l',
      'a=kkkkk',
      'a=33333&c=1x',
      `a=33333&e=${'0'.repeat(10)}`,
    ];

    expect(queries.map((query) => read(query))).toEqual(queries.map(() => null));
  });

  it('reads no other page and no build code', () => {
    const texts = [
      'https://example.com/en/build-planner?a=33333',
      'https://www.cyberpunk.net/en/news?a=33333',
      'ABCD',
    ];

    expect(texts.map((text) => readOfficialPlannerLink(catalog, text))).toEqual([null, null, null]);
  });
});
