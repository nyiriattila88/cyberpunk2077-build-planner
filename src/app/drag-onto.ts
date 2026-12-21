import { fireEvent } from '@testing-library/react';

// The tile around a slot's button, which takes the drag.
const tileOf = (button: HTMLElement): HTMLElement => {
  const found = button.closest<HTMLElement>('.slot-tile');
  if (found === null) throw new Error(`${button.getAttribute('aria-label') ?? ''} is no slot tile`);
  return found;
};

// Picks up a slot's tile as a mouse does and hands back the drop, so a test can look at the tiles
// while the item is on the move.
export const pickUp = (button: HTMLElement): ((onto: HTMLElement) => void) => {
  const dataTransfer = { setData: () => undefined, effectAllowed: 'none', dropEffect: 'none' };
  const source = tileOf(button);
  fireEvent.dragStart(source, { dataTransfer });
  return (onto) => {
    const target = tileOf(onto);
    fireEvent.dragEnter(target, { dataTransfer });
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });
    fireEvent.dragEnd(source, { dataTransfer });
  };
};

// Whether the item on the move may land on the slot, as its tile shows.
export const takesDrop = (button: HTMLElement): boolean =>
  tileOf(button).classList.contains('drop-target');
