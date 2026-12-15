import type { JSX } from 'react';
import type { Tree } from '../catalog/catalog';
import { attributePointLines } from './attribute-wording';

// The card beside a card of the attribute screen: the tree's name, our summary of it and what each
// point of its attribute adds.
export function AttributeCard({ tree }: { readonly tree: Tree }): JSX.Element {
  return (
    <div className="pop-attribute">
      <h4>{tree.name}</h4>
      <p>{tree.summary}</p>
      {attributePointLines(tree.id).map((line) => (
        <p key={line} className="pop-attribute-point">
          {line}
        </p>
      ))}
    </div>
  );
}
