import type { JSX } from 'react';
import type { EffectPart } from '../catalog/effect-lines';
import { stressedPieces } from './stressed-numbers';

// The parts of a line with every number stressed. `rangeNote` says on hover why a number is a range.
export function StressedParts({
  parts,
  rangeNote,
}: {
  readonly parts: readonly EffectPart[];
  readonly rangeNote?: string | undefined;
}): JSX.Element {
  return (
    <>
      {stressedPieces(parts).map((piece, at) =>
        piece.kind === 'words' ? (
          piece.text
        ) : (
          <b
            key={at}
            className={piece.kind === 'range' ? 'effect-value range' : 'effect-value'}
            title={piece.kind === 'range' ? rangeNote : undefined}
          >
            {piece.text}
          </b>
        ),
      )}
    </>
  );
}

// A text of a description with every number in it stressed.
export function StressedText({ text }: { readonly text: string }): JSX.Element {
  return <StressedParts parts={[{ kind: 'text', text }]} />;
}
