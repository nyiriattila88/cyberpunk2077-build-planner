import { describe, expect, it } from 'vitest';
import { nameMatches } from './name-search';

describe('nameMatches', () => {
  it('finds the search anywhere in the name, whatever its case', () => {
    const found = ['Kerenzikov', 'kerenzikov', 'KERENZIKOV', 'Zik'].map((name) =>
      nameMatches(name, 'zik'),
    );

    expect(found).toEqual([true, true, true, true]);
  });

  it('finds a word inside a name, not only at its start, as ice in Self-ICE', () => {
    const found = ['self', 'ice', 'f-i'].map((query) => nameMatches('Self-ICE', query));

    expect(found).toEqual([true, true, true]);
  });

  it('ignores the spaces around the search but not those inside it', () => {
    const found = [
      nameMatches('Blood Pump', '  blood pump '),
      nameMatches('Blood Pump', 'bloodpump'),
    ];

    expect(found).toEqual([true, false]);
  });

  it('lets every name through an empty or blank search', () => {
    const found = [nameMatches('Overture', ''), nameMatches('Overture', '   ')];

    expect(found).toEqual([true, true]);
  });

  it('turns away a name that does not hold the search', () => {
    const found = nameMatches('Overture', 'lexington');

    expect(found).toBe(false);
  });
});
