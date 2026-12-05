import type { EffectLine, EffectPart } from '../catalog/effect-lines';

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

// An effect line as plain text, for a tooltip or a name.
export const effectLineText = (line: EffectLine): string => line.map(effectPartText).join('');
