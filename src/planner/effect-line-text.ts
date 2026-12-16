import type { EffectLine, EffectPart } from '../catalog/effect-lines';
import type { TierValue } from '../data/effect-lines';

// A piece of an effect line as text: a range reads as its two ends.
export const effectPartText = (part: EffectPart): string => {
  switch (part.kind) {
    case 'text':
      return part.text;
    case 'value':
      return String(part.value);
    case 'range':
      return `${part.low} to ${part.high}`;
  }
};

// A per-tier value as text: a pair reads as its two ends.
export const tierValueText = (value: TierValue): string =>
  typeof value === 'number' ? String(value) : `${value[0]} to ${value[1]}`;

// An effect line as plain text, for a tooltip or a name, its points after it.
export const effectLineText = (line: EffectLine): string =>
  [line.parts.map(effectPartText).join(''), ...line.points.map(effectLineText)].join(' ');
