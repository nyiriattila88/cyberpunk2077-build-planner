import { describe, expect, it } from 'vitest';
import { buildCodeIn } from './build-address';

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
