import type { JSX, ReactNode } from 'react';
import { usePopup } from './popup';

// An item of the Summary that opens its card beside it on hover, on focus and on a tap. The card is
// rendered beside the item, not in it, so a tap on the card does not reach the item.
export function SummaryEntry({
  label,
  className,
  popup,
  children,
}: {
  // The item's accessible name: what it is and what it holds.
  readonly label: string;
  readonly className: string;
  readonly popup: () => ReactNode;
  readonly children: ReactNode;
}): JSX.Element {
  const { trigger, popup: card } = usePopup(popup);
  return (
    <>
      <div {...trigger} className={className} role="group" aria-label={label} tabIndex={0}>
        {children}
      </div>
      {card}
    </>
  );
}
