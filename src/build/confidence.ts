import type { Confidence } from '../data/stats';

// A figure is only as sure as the least sure figure it is made of.
export const weakest = (...levels: readonly Confidence[]): Confidence =>
  levels.includes('guessed') ? 'guessed' : levels.includes('likely') ? 'likely' : 'verified';
