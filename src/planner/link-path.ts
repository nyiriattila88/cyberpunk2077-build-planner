import type { Perk } from '../catalog/catalog';
import { toView } from './geometry';

// The cable from a required perk to the perk it opens, run at right angles so it meets the tiles at
// their sides: a perk's cable runs across into its milestone, a master perk's runs up from the one
// below it, and a cable that starts at a small perk runs across first, clear of its neighbours.
export function linkPath(parent: Perk, child: Perk): string {
  const [px, py] = toView(parent.position);
  const [cx, cy] = toView(child.position);
  if (parent.kind === 'perk') return `M${px},${py} H${cx} V${cy}`;
  if (child.kind === 'perk') return `M${cx},${cy} H${px} V${py}`;
  return `M${px},${py} V${cy} H${cx}`;
}
