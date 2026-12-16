import type { EffectLineData, TierValue } from '../data/effect-lines';

// A piece of an effect line: our words, a number, or the two numbers around a tier the source skips.
export type EffectPart =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'value'; readonly value: number }
  | { readonly kind: 'range'; readonly low: number; readonly high: number };

// A line of an effect at one tier, and the bonuses listed under it.
export type EffectLine = {
  readonly parts: readonly EffectPart[];
  readonly points: readonly EffectLine[];
};

// The effect lines at each tier an item has.
export type TierEffects<T extends string> = ReadonlyMap<T, readonly EffectLine[]>;

const PLACEHOLDER = /\{(\w+)\}/g;

const partOf = (value: TierValue): EffectPart =>
  typeof value === 'number'
    ? { kind: 'value', value }
    : { kind: 'range', low: Math.min(...value), high: Math.max(...value) };

const isNumber = (value: number): boolean => Number.isFinite(value);

// The line's text cut at its placeholders, with the value of each at one of the line's tiers.
const resolveParts = <T extends string>(
  data: EffectLineData<T>,
  index: number,
  where: string,
): readonly EffectPart[] => {
  const parts: EffectPart[] = [];
  let at = 0;
  for (const match of data.text.matchAll(PLACEHOLDER)) {
    if (match.index > at) parts.push({ kind: 'text', text: data.text.slice(at, match.index) });
    const value = data.values?.[match[1] ?? '']?.[index];
    if (value === undefined) throw new Error(`${where} has no value for {${match[1]}}`);
    parts.push(partOf(value));
    at = match.index + match[0].length;
  }
  if (at < data.text.length) parts.push({ kind: 'text', text: data.text.slice(at) });
  return parts;
};

// The lines at each of the tiers, a line's points over the tiers of the line, so a point can apply
// at no tier its line lacks. Only a list that reaches the item's top tier must have a number there.
const resolveLines = <T extends string>(
  tierList: readonly T[],
  lines: readonly EffectLineData<T>[],
  owner: string,
  { label, reachesTop }: { readonly label: string; readonly reachesTop: boolean },
): ReadonlyMap<T, readonly EffectLine[]> => {
  const effects = new Map<T, EffectLine[]>(tierList.map((tier) => [tier, []]));
  lines.forEach((data, number) => {
    const where = `${label} ${number + 1} of ${owner}`;
    const from = data.from === undefined ? 0 : tierList.indexOf(data.from);
    const to = data.to === undefined ? tierList.length - 1 : tierList.indexOf(data.to);
    if (from < 0 || to < 0 || from > to) {
      throw new Error(`${where} applies at tiers ${owner} does not have`);
    }
    const holes = new Set([...data.text.matchAll(PLACEHOLDER)].map((match) => match[1]));
    for (const [name, values] of Object.entries(data.values ?? {})) {
      if (!holes.has(name)) throw new Error(`${where} has values for {${name}} but no place`);
      if (values.length !== to - from + 1) {
        throw new Error(
          `${where} has ${values.length} values of {${name}} for ${to - from + 1} tiers`,
        );
      }
      if (!values.every((value) => (typeof value === 'number' ? [value] : value).every(isNumber))) {
        throw new Error(`${where} has a value of {${name}} that is not a number`);
      }
    }
    const values = Object.values(data.values ?? {});
    const top = reachesTop && to === tierList.length - 1;
    if (top && values.some((list) => typeof list.at(-1) !== 'number')) {
      throw new Error(`${where} has no number at the top tier, where the build keeps the item`);
    }
    const own = tierList.slice(from, to + 1);
    const points = resolveLines(own, data.points ?? [], where.replace(/^The/, 'the'), {
      label: 'The point',
      reachesTop: top,
    });
    own.forEach((tier, index) => {
      effects.get(tier)?.push({
        parts: resolveParts(data, index, where),
        points: points.get(tier) ?? [],
      });
    });
  });
  return effects;
};

// Resolves an item's effect lines at every tier it has, and stops on a line or a point whose tiers or
// values do not fit: a tier the item or the line lacks, a placeholder without values, values without
// a placeholder, or a value list that misses or adds a tier.
export function resolveEffects<T extends string>(
  tierList: readonly T[],
  lines: readonly EffectLineData<T>[],
  owner: string,
): TierEffects<T> {
  return resolveLines(tierList, lines, owner, { label: 'The effect line', reachesTop: true });
}

// A line as its text alone, with its points: an iconic mod has no tier and carries its numbers in
// its words.
export const plainLine = <T extends string>(data: EffectLineData<T>): EffectLine => ({
  parts: [{ kind: 'text', text: data.text }],
  points: (data.points ?? []).map(plainLine),
});

// The effect lines of an item or a quickhack at one of its tiers.
export function effectsAt<T extends string>(
  owner: { readonly id: string; readonly effects: TierEffects<T> },
  tier: T,
): readonly EffectLine[] {
  const lines = owner.effects.get(tier);
  if (lines === undefined) throw new Error(`"${owner.id}" has no tier ${tier}`);
  return lines;
}
