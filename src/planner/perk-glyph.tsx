import type { JSX } from 'react';
import type { Perk } from '../catalog/catalog';
import { perkIconUrl } from './asset-urls';

// The perk's drawing, painted in the colour of whatever holds it through a mask of the white icon.
export function PerkGlyph({ perk }: { readonly perk: Perk }): JSX.Element {
  const mask = `url("${perkIconUrl(perk.id)}")`;
  return <span className="glyph" style={{ maskImage: mask, WebkitMaskImage: mask }} />;
}
