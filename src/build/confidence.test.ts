import { describe, expect, it } from 'vitest';
import { weakest } from './confidence';

describe('weakest', () => {
  it('is verified when every figure is verified', () => {
    const level = weakest('verified', 'verified');

    expect(level).toBe('verified');
  });

  it('is likely when the least sure figure is likely', () => {
    const level = weakest('verified', 'likely', 'verified');

    expect(level).toBe('likely');
  });

  it('is guessed when any figure is guessed, whatever the others are', () => {
    const level = weakest('likely', 'guessed', 'verified');

    expect(level).toBe('guessed');
  });

  it('is verified for no figures at all', () => {
    const level = weakest();

    expect(level).toBe('verified');
  });
});
