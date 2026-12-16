import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

const JAILBREAK = (() => {
  const build = new Build(catalog);
  build.addLevel(catalog.perk('jailbreak'));
  return codec.encode(build);
})();

type Planner = {
  readonly user: UserEvent;
  // Every build code the planner put into the address bar, null for an empty build.
  readonly shown: readonly (string | null)[];
};

// Opens the planner on the Relic tree, with the address bar kept in memory.
const openRelicTree = async (code = ''): Promise<Planner> => {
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
  // A build from a link opens on its Summary.
  await user.click(screen.getByRole('tab', { name: 'Attributes and Perks' }));
  await user.click(screen.getByRole('button', { name: 'Open the Relic tree' }));
  return { user, shown };
};

const jailbreakTile = (level: number): HTMLElement =>
  screen.getByRole('button', { name: `Jailbreak, level ${String(level)} of 1` });

const relicTotal = (): string | null =>
  within(screen.getByRole('group', { name: 'Build totals' })).getByRole('button', {
    name: /^Relic/,
  }).textContent;

const info = (): HTMLElement => screen.getByRole('complementary');

describe('App Relic milestones', () => {
  it('buys Jailbreak whole on a click, 3 Relic points for its one level', async () => {
    const { user, shown } = await openRelicTree();

    await user.click(jailbreakTile(0));

    expect(jailbreakTile(1)).toBeInTheDocument();
    expect(relicTotal()).toBe('Relic3/15');
    expect(within(info()).getByText('Level 1/1')).toBeInTheDocument();
    expect(within(info()).getByText('Costs 3 Relic points at once.')).toBeInTheDocument();
    expect(shown.at(-1)).toBe(JAILBREAK);
  });

  it('buys nothing more on a second click of a bought Jailbreak', async () => {
    const { user } = await openRelicTree(JAILBREAK);

    await user.click(jailbreakTile(1));

    expect(jailbreakTile(1)).toBeInTheDocument();
    expect(relicTotal()).toBe('Relic3/15');
  });

  it('gives the 3 Relic points back when Jailbreak is taken back with a right-click', async () => {
    const { user, shown } = await openRelicTree(JAILBREAK);

    await user.pointer({ keys: '[MouseRight]', target: jailbreakTile(1) });

    expect(jailbreakTile(0)).toBeInTheDocument();
    expect(relicTotal()).toBe('Relic0/15');
    expect(shown.at(-1)).toBeNull();
  });
});
