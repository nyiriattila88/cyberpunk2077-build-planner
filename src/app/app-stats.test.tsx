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

type Planner = {
  readonly user: UserEvent;
  readonly shown: readonly (string | null)[];
};

// Opens the planner on the Stats tab, with the address bar kept in memory.
const openStats = async (code = ''): Promise<Planner> => {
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
  await user.click(screen.getByRole('tab', { name: 'Stats' }));
  return { user, shown };
};

const statButton = (name: RegExp): HTMLElement => screen.getByRole('button', { name });

describe('App stats', () => {
  it('puts Stats last among the tabs', async () => {
    await openStats();

    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent);

    expect(tabs.at(-1)).toBe('Stats');
  });

  it('opens Health to its rows, the percentages and the total, without touching the address', async () => {
    const build = new Build(catalog);
    build.install(
      catalog.cyberware.slot('skeleton-1'),
      catalog.cyberware.item('epimorphic-skeleton'),
    );
    const { user, shown } = await openStats(codec.encode(build));
    const before = shown.length;

    await user.click(statButton(/^Health \d/));
    const breakdown = within(screen.getByRole('region', { name: 'Where Health comes from' }));

    expect(statButton(/^Health \d/)).toHaveAttribute('aria-expanded', 'true');
    expect(breakdown.getByText('Level 60')).toBeInTheDocument();
    expect(breakdown.getByText('Before the percentages')).toBeInTheDocument();
    expect(breakdown.getByText('+13%')).toBeInTheDocument();
    expect(breakdown.getByText('Adrenaline Rush')).toBeInTheDocument();
    expect(shown.length).toBe(before);
  });

  it('opens and closes every stat with one toggle', async () => {
    const { user } = await openStats();

    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    const opened = screen
      .getAllByRole('button', { expanded: true })
      .filter((button) => button.classList.contains('st-head'));
    await user.click(screen.getByRole('button', { name: 'Collapse all' }));

    expect(opened).toHaveLength(12);
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0);
  });

  it('shows a stat with the equipped weapon beside the total of V, and where it comes from', async () => {
    const build = new Build(catalog);
    const { inventory } = catalog;
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('cheetah'));
    const { user } = await openStats(codec.encode(build));

    await user.click(statButton(/^Crit Damage 53\.75%, estimated, 103\.75% with Cheetah$/));
    const damage = within(screen.getByRole('region', { name: 'Where Crit Damage comes from' }));

    expect(damage.getByText('With Cheetah in hand')).toBeInTheDocument();
    expect(damage.getByText('Total with Cheetah')).toBeInTheDocument();
    expect(damage.getByText('103.75%')).toBeInTheDocument();
  });

  it("lists the Crit Chance of the weapon's own mod among the situations", async () => {
    const build = new Build(catalog);
    const { inventory } = catalog;
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('cheetah'));
    const { user } = await openStats(codec.encode(build));

    await user.click(statButton(/^Crit Chance 6\.5%, estimated$/));
    const chance = within(screen.getByRole('region', { name: 'Where Crit Chance comes from' }));

    expect(chance.getByText('+33%')).toBeInTheDocument();
    expect(
      chance.getByText('up to this within 10 m, more the closer the target'),
    ).toBeInTheDocument();
  });

  // Every skill at 60, so Shinobi 60 is there.
  it('lists a situational source apart and keeps it out of the total', async () => {
    const build = new Build(catalog);
    build.maxSkills();
    const { user } = await openStats(codec.encode(build));

    await user.click(statButton(/^Crit Chance \d/));

    expect(screen.getByText('Only in some situations')).toBeInTheDocument();
    expect(screen.getByText('while Sandevistan is active')).toBeInTheDocument();
    expect(statButton(/^Crit Chance 6\.5%/)).toBeInTheDocument();
  });
});
