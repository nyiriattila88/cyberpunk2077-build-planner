import { describe, expect, it } from 'vitest';
import { signed } from './signed-number';

describe('signed', () => {
  it('puts a plus before a gain and before zero, and keeps the minus of a loss', () => {
    const texts = [6, 0.5, 0, -0, -23].map(signed);

    expect(texts).toEqual(['+6', '+0.5', '+0', '+0', '-23']);
  });

  it('keeps every real decimal and drops only the tail float arithmetic leaves', () => {
    const texts = [1.25, 0.1 + 0.2, 0.1 + 0.2 - 0.3, -0.0275].map(signed);

    expect(texts).toEqual(['+1.25', '+0.3', '+0', '-0.0275']);
  });
});
