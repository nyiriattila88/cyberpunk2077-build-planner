import type { EffectLineData, TierValue } from '../data/effect-lines';

// A piece of an effect line: our words, a number, or the two numbers around a tier the source skips.
export type EffectPart =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'value'; readonly value: number }
  | { readonly kind: 'range'; readonly low: number; readonly high: number };

export type EffectLine = readonly EffectPart[];

// The effect lines at each tier an item has.
export type TierEffects<T extends string> = ReadonlyMap<T, readonly EffectLine[]>;

const PLACEHOLDER = /\{(\w+)\}/g;

const partOf = (value: TierValue): EffectPart =>
  typeof value === 'number'
    ? { kind: 'value', value }
    : { kind: 'range', low: Math.min(...value), high: Math.max(...value) };

const isNumber = (value: number): boolean => Number.isFinite(value);

// The line's text cut at its placeholders, with the value of each at one of the line's tiers.
const resolveLine = <T extends string>(
  data: EffectLineData<T>,
  index: number,
  where: string,
): EffectLine => {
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

// Resolves an item's effect lines at every tier it has, and stops on a line whose tiers or values do
// not fit: a tier the item lacks, a placeholder without values, values without a placeholder, or a
// value list that misses or adds a tier.
export function resolveEffects<T extends string>(
  tierList: readonly T[],
  lines: readonly EffectLineData<T>[],
  owner: string,
): TierEffects<T> {
  const effects = new Map<T, EffectLine[]>(tierList.map((tier) => [tier, []]));
  lines.forEach((data, number) => {
    const where = `The effect line ${number + 1} of ${owner}`;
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
    if (to === tierList.length - 1 && values.some((list) => typeof list.at(-1) !== 'number')) {
      throw new Error(`${where} has no number at the top tier, which a skipped tier shows`);
    }
    tierList.slice(from, to + 1).forEach((tier, index) => {
      effects.get(tier)?.push(resolveLine(data, index, where));
    });
  });
  return effects;
}

// The effect lines of an item or a quickhack at one of its tiers.
export function effectsAt<T extends string>(
  owner: { readonly id: string; readonly effects: TierEffects<T> },
  tier: T,
): readonly EffectLine[] {
  const lines = owner.effects.get(tier);
  if (lines === undefined) throw new Error(`"${owner.id}" has no tier ${tier}`);
  return lines;
}

type TieredOwner<T extends string> = {
  readonly id: string;
  readonly tierList: readonly T[];
  readonly effects: TierEffects<T>;
};

// A tier's lines with every number the source gives, none of them only bracketed by its neighbours.
const isKnown = (lines: readonly EffectLine[]): boolean =>
  lines.every((line) => line.every((part) => part.kind !== 'range'));

// The tier whose lines to show for `tier`: the tier itself when the source gives each of its
// numbers, otherwise the item's top tier, where it always does.
export function knownEffectsTier<T extends string>(owner: TieredOwner<T>, tier: T): T {
  return isKnown(effectsAt(owner, tier)) ? tier : (owner.tierList.at(-1) ?? tier);
}

// Every tier the source gives each number of, from the lowest, with its lines. A tier it skips is
// left out rather than shown as the values around it.
export function knownEffects<T extends string>(
  owner: TieredOwner<T>,
): readonly { readonly tier: T; readonly lines: readonly EffectLine[] }[] {
  return owner.tierList.flatMap((tier) => {
    const lines = effectsAt(owner, tier);
    return isKnown(lines) ? [{ tier, lines }] : [];
  });
}
