import type { JSX } from 'react';
import type { Perk } from '../catalog/catalog';
import { perkIconUrl } from './asset-urls';

type PerkGlyphProps = {
  readonly perk: Perk;
  // The box of the drawing, or the whole of whatever holds it when left out.
  readonly size?: { readonly width: number; readonly height: number };
};

// The perk's drawing, painted in the colour of whatever holds it through a mask of the white icon.
export function PerkGlyph({ perk, size }: PerkGlyphProps): JSX.Element {
  const mask = `url("${perkIconUrl(perk.id)}")`;
  return <span className="glyph" style={{ ...size, maskImage: mask, WebkitMaskImage: mask }} />;
}
