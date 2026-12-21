// Six decimals keep every digit the data and its products carry, and cut the tail float arithmetic
// leaves, such as 0.30000000000000004. A negative zero reads as 0.
const DECIMALS = 6;

// A number as the planner shows it, at its real precision: 1.25 stays 1.25, never 1.3.
export const shownNumber = (value: number): string => String(Number(value.toFixed(DECIMALS)) + 0);
