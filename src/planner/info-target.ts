import type { Perk, Tree } from '../catalog/catalog';

// What the info panel describes: the perk under the pointer or in focus, or the tree when none is.
export type InfoTarget =
  { readonly kind: 'tree'; readonly tree: Tree } | { readonly kind: 'perk'; readonly perk: Perk };

// Two targets name the same thing.
export const sameTarget = (a: InfoTarget, b: InfoTarget): boolean => {
  switch (a.kind) {
    case 'tree':
      return b.kind === 'tree' && b.tree.id === a.tree.id;
    case 'perk':
      return b.kind === 'perk' && b.perk.id === a.perk.id;
  }
};
