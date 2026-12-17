// A number with its sign, such as "+6" or "-0.5". Zero reads as "+0", a negative zero too, so every
// list shows an amount that adds nothing the same way.
export const signed = (value: number): string => (value < 0 ? `${value}` : `+${value}`);
