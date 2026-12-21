import { shownNumber } from './shown-number';

// A number with its sign, such as "+6" or "-0.5". Zero reads as "+0", a negative zero and a float's
// tail around zero too, so every list shows an amount that adds nothing the same way.
export const signed = (value: number): string => {
  const shown = shownNumber(value);
  return shown.startsWith('-') ? shown : `+${shown}`;
};
