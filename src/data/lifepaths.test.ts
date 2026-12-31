import { describe, expect, it } from 'vitest';
import { LIFEPATHS } from './lifepaths';

// The loaders are never called, only the file names are read, and Vite expands the pattern at build time.
const PICTURES = Object.keys(import.meta.glob('../../public/images/lifepaths/*')).map(
  (path) => path.split('/').at(-1) ?? path,
);

describe('LIFEPATHS', () => {
  it('has the three lifepaths in the order of the game, each with the letter its links hold', () => {
    expect(LIFEPATHS.map(({ id, letter }) => [id, letter])).toEqual([
      ['nomad', 'n'],
      ['streetkid', 's'],
      ['corpo', 'c'],
    ]);
  });

  it('has exactly one picture for every lifepath', () => {
    expect(PICTURES.toSorted()).toEqual(LIFEPATHS.map(({ id }) => `${id}.webp`).toSorted());
  });
});
