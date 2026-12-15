import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import { SKILLS } from '../data/skills';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

type Planner = {
  readonly user: UserEvent;
  // Every build code the planner put into the address bar, null for an empty build.
  readonly shown: readonly (string | null)[];
};

// Opens the planner on the Skills tab, with the address bar kept in memory.
const openSkills = async (code = ''): Promise<Planner> => {
  const user = userEvent.setup();
  const shown: (string | null)[] = [];
  const address: BuildAddress = {
    code: () => code,
    linkTo: (shared) => `https://planner.test/${shared === null ? '' : `?build=${shared}`}`,
    show: (shared) => {
      shown.push(shared);
    },
  };
  render(<App catalog={catalog} codec={codec} address={address} />);
  await user.click(screen.getByRole('tab', { name: 'Skills' }));
  return { user, shown };
};

// The level each skill row shows, in the game's order.
const skillLevels = (): readonly (string | null)[] =>
  SKILLS.map((skill) => screen.getByRole('status', { name: `${skill.name} level` }).textContent);

const perkPoints = (): string | null =>
  within(screen.getByRole('group', { name: 'Build totals' })).getByRole('button', {
    name: /^Perk points/,
  }).textContent;

describe('App fresh build', () => {
  it('opens a page without a build with every skill at 1 and the perk points that gives', async () => {
    const { shown } = await openSkills();

    const levels = skillLevels();

    expect(levels).toEqual(['1', '1', '1', '1', '1']);
    expect(screen.getByRole('button', { name: 'Lower Solo level' })).toBeDisabled();
    expect(perkPoints()).toBe('Perk points0/73');
    expect(shown).toEqual([null]);
  });

  it('sets every skill back to 1 on Reset All', async () => {
    const maxed = new Build(catalog);
    maxed.maxSkills();
    maxed.raise('body');
    const { user, shown } = await openSkills(codec.encode(maxed));
    const opened = skillLevels();

    await user.click(screen.getByRole('button', { name: 'Reset All' }));

    expect(opened).toEqual(['60', '60', '60', '60', '60']);
    expect(skillLevels()).toEqual(['1', '1', '1', '1', '1']);
    expect(perkPoints()).toBe('Perk points0/73');
    expect(shown.at(-1)).toBeNull();
  });
});
