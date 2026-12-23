// The value in hundredths, without the tail float arithmetic leaves, so 14.405 rounds up as it reads.
const hundredths = (value: number): number => Math.round(Number((value * 100).toFixed(4)));

// A number as the planner shows it, with two decimals at most: 1.25 stays 1.25, and a negative zero
// reads as 0.
export const shownNumber = (value: number): string =>
  String((Math.sign(value) * hundredths(Math.abs(value))) / 100 + 0);
