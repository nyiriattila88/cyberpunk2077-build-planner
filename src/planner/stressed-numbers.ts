import type { EffectPart } from '../catalog/effect-lines';
import { effectPartText } from './effect-line-text';

// A piece of a text: words, a number with its sign and unit sign, or a number the source gives only as
// the two ends of a range.
export type TextPiece = {
  readonly kind: 'words' | 'number' | 'range';
  readonly text: string;
};

// A number as a reader sees it: "+15%", "-0.7", "5 to 20%". Digits that belong to a name are none, such
// as those of XC-10, Mk.8 or T5, and neither is what a level, a tier or a patch is called.
const NUMBER =
  /(?<![\p{L}\d.-])(?<!\b(?:level|tier|patch) )[+-]?\d+(?:[.,]\d+)*(?:(?: to |-)\d+(?:\.\d+)?)?(?:%|x\b)?(?![\p{L}\d]|[.,]\d)/giu;

// The text of the parts cut at its numbers, so every description stresses them by one rule, whether a
// number is written into the words or comes from an item's tier.
export const stressedPieces = (parts: readonly EffectPart[]): readonly TextPiece[] => {
  const text = parts.map(effectPartText).join('');
  const ranges: { readonly from: number; readonly to: number }[] = [];
  let length = 0;
  for (const part of parts) {
    const from = length;
    length += effectPartText(part).length;
    if (part.kind === 'range') ranges.push({ from, to: length });
  }

  const pieces: TextPiece[] = [];
  let at = 0;
  for (const match of text.matchAll(NUMBER)) {
    const end = match.index + match[0].length;
    if (match.index > at) pieces.push({ kind: 'words', text: text.slice(at, match.index) });
    const inRange = ranges.some(({ from, to }) => from < end && to > match.index);
    pieces.push({ kind: inRange ? 'range' : 'number', text: match[0] });
    at = end;
  }
  if (at < text.length) pieces.push({ kind: 'words', text: text.slice(at) });
  return pieces;
};
