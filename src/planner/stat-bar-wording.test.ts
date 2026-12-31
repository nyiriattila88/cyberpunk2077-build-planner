import { describe, expect, it } from 'vitest';
import { CAPACITY_SOURCES } from './stat-bar-wording';

describe('CAPACITY_SOURCES', () => {
  it('words each capacity source and how it is earned from the data, in the stat bar order', () => {
    expect(CAPACITY_SOURCES).toEqual([
      ['levels', { label: 'Level 60', note: '24 at level 1 and 3 more for each level after it' }],
      [
        'engineer',
        { label: 'Engineer skill', note: '5 at level 10 and 10 at level 30 of the skill' },
      ],
      [
        'renaissancePunk',
        {
          label: 'Renaissance Punk perk',
          note: '4 for each attribute at 9 or higher, once the perk is bought',
        },
      ],
      [
        'shards',
        {
          label: 'Capacity shards',
          note: 'Up to 74 from the shards found, set on the Cyberware tab',
        },
      ],
      [
        'chromeCompressor',
        { label: 'Chrome Compressor', note: 'Only while it is the installed operating system' },
      ],
      [
        'edgerunner',
        {
          label: 'Edgerunner perk',
          note: '50 over the capacity once the perk is bought. Each point used over it costs 0.5% max health and adds 0.1% to the chance of Fury on each kill',
        },
      ],
    ]);
  });
});
