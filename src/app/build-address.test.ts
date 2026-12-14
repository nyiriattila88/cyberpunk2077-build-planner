import { describe, expect, it } from 'vitest';
import { buildCodeIn, linkToBuild } from './build-address';

const PAGE = 'https://nyiriattila88.github.io/cyberpunk2077-build-planner/';

describe('buildCodeIn', () => {
  it('takes the build parameter of a shared link', () => {
    const code = buildCodeIn(`${PAGE}?build=BdtLTzYg_s7Micg`);

    expect(code).toBe('BdtLTzYg_s7Micg');
  });

  it('finds no code in a plain page address or in the hash of one', () => {
    const codes = [PAGE, `${PAGE}#BdtLTzYg_s7Micg`].map(buildCodeIn);

    expect(codes).toEqual(['', '']);
  });

  it('keeps pasted text that is not a link, without the surrounding spaces', () => {
    const code = buildCodeIn('  BdtLTzYg_s7Micg \n');

    expect(code).toBe('BdtLTzYg_s7Micg');
  });
});

describe('linkToBuild', () => {
  it('writes the mark of a code unescaped, in place of the code the page had, without the hash', () => {
    const link = linkToBuild(`${PAGE}?build=.A&lang=en#top`, '~QcIw.U29sbw');

    expect(link).toBe(`${PAGE}?build=~QcIw.U29sbw&lang=en`);
    expect(buildCodeIn(link)).toBe('~QcIw.U29sbw');
  });

  it('leaves the build parameter out for an empty build', () => {
    const link = linkToBuild(`${PAGE}?build=~QcIw`, null);

    expect(link).toBe(PAGE);
  });
});
