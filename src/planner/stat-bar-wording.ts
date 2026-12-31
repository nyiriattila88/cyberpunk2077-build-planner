import type { CapacitySources } from '../build/build';
import { BUDGETS } from '../data/character';
import { CAPACITY_PERKS, CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import { SKILLS, type SkillReward } from '../data/skills';

type SourceWords = { readonly label: string; readonly note: string };

const listed = (parts: readonly string[]): string =>
  parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1) ?? ''}`;

const engineerRewards: readonly SkillReward[] =
  SKILLS.find((skill) => skill.id === 'engineer')?.rewards ?? [];

const engineerCapacity = (): string =>
  listed(
    engineerRewards.flatMap((reward) =>
      reward.capacity === undefined ? [] : [`${reward.capacity} at level ${reward.level}`],
    ),
  );

const { renaissancePunk, edgerunner } = CAPACITY_PERKS;

// Each line of the cyberware capacity and how it is earned, in the order the stat bar lists them.
export const CAPACITY_SOURCES: readonly (readonly [keyof CapacitySources, SourceWords])[] = [
  [
    'levels',
    {
      label: `Level ${BUDGETS.phantomLiberty.levelCap}`,
      note: `${CYBERWARE_CAPACITY.atLevelOne} at level 1 and ${CYBERWARE_CAPACITY.perLevel} more for each level after it`,
    },
  ],
  ['engineer', { label: 'Engineer skill', note: `${engineerCapacity()} of the skill` }],
  [
    'renaissancePunk',
    {
      label: 'Renaissance Punk perk',
      note: `${renaissancePunk.perAttribute} for each attribute at ${renaissancePunk.atLevel} or higher, once the perk is bought`,
    },
  ],
  [
    'shards',
    {
      label: 'Capacity shards',
      note: `Up to ${CYBERWARE_CAPACITY.shards.max} from the shards found, set on the Cyberware tab`,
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
      note: `${edgerunner.bonus} over the capacity once the perk is bought. Each point used over it costs ${edgerunner.healthPenaltyPerPoint}% max health and adds ${edgerunner.furyChancePerPoint}% to the chance of Fury on each kill`,
    },
  ],
];
