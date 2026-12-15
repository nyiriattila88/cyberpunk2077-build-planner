import type { JSX } from 'react';

// A small gold star on an iconic item's picture. The word Iconic is always written beside it, so the
// star carries no name of its own.
export function IconicMark(): JSX.Element {
  return (
    <svg className="iconic-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7.3L12 17.8l-6.3 3.7 1.7-7.3L2 9.5l7.1-.6z" />
    </svg>
  );
}
