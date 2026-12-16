// A number at one tier: exact, or the two values the source gives around a tier it skips.
export type TierValue = number | readonly [number, number];

// One effect of an item, in our own words. A `{name}` in the text stands for `values[name]`, which
// holds one value for every tier the line applies at: from `from` to `to`, by default every tier the
// item has. Each of `points` is one bonus of the line, listed under it on a line of its own, as the
// wiki lists what "When active:" gives, so a line never names several bonuses at once.
export type EffectLineData<T extends string> = {
  readonly text: string;
  readonly from?: T;
  readonly to?: T;
  readonly values?: Readonly<Record<string, readonly TierValue[]>>;
  readonly points?: readonly EffectLineData<T>[];
};
