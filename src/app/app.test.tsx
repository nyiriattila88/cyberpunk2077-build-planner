import { render, screen } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

// The code of the build an empty one becomes after the change.
const codeOf = (change: (build: Build) => void): string => {
  const build = new Build(catalog);
  change(build);
  return codec.encode(build);
};

const BODY_FOUR = codeOf((build) => {
  build.raise('body');
});

const PAINKILLER = codeOf((build) => {
  build.raise('body');
  build.addLevel(catalog.perk('painkiller'));
});

type Planner = {
  readonly user: UserEvent;
  // Every build code the planner put into the address bar, null for an empty build.
  readonly shown: readonly (string | null)[];
};

// Opens the planner on an address bar kept in memory, the way the browser opens a page address.
const openPlanner = (code = ''): Planner => {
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
  return { user, shown };
};

const perkTile = (name: string, level: number, levels: number): HTMLElement =>
  screen.getByRole('button', { name: `${name}, level ${level} of ${levels}` });

const openTree = (user: UserEvent, name: string): Promise<void> =>
  user.click(screen.getByRole('button', { name: `Open the ${name} tree` }));

const attributeLevel = (name: string): string | null =>
  screen.getByRole('status', { name: `${name} level` }).textContent;

describe('App', () => {
  it('opens on the attribute screen and opens a tree from its card, then goes back', async () => {
    const { user } = openPlanner();
    const onOpen = screen.queryByRole('button', { name: /^Painkiller,/ });

    await openTree(user, 'Relic');
    const opened = screen.queryByRole('button', { name: /^Emergency Cloaking,/ }) !== null;
    await user.click(screen.getByRole('button', { name: '← All attributes' }));

    expect(onOpen).not.toBeInTheDocument();
    expect(opened).toBe(true);
    expect(screen.getByRole('button', { name: 'Open the Body tree' })).toBeInTheDocument();
  });

  it('raises an attribute from its card on the attribute screen', async () => {
    const { user, shown } = openPlanner();

    await user.click(screen.getByRole('button', { name: 'Raise Body' }));

    expect(attributeLevel('Body')).toBe('4');
    expect(shown.at(-1)).toBe(BODY_FOUR);
  });

  it('buys a perk level once the attribute reaches its row and puts the build into the address', async () => {
    const { user, shown } = openPlanner();
    await openTree(user, 'Body');

    await user.click(perkTile('Painkiller', 0, 1));
    // Only the empty build the page opened with.
    const whileLocked = [...shown];
    await user.click(screen.getByRole('button', { name: 'Raise Body' }));
    await user.click(perkTile('Painkiller', 0, 1));

    expect(whileLocked).toEqual([null]);
    expect(perkTile('Painkiller', 1, 1)).toBeInTheDocument();
    expect(shown.at(-1)).toBe(PAINKILLER);
  });

  it('takes a level back on a right-click', async () => {
    const { user, shown } = openPlanner(PAINKILLER);
    await openTree(user, 'Body');

    await user.pointer({ keys: '[MouseRight]', target: perkTile('Painkiller', 1, 1) });

    expect(perkTile('Painkiller', 0, 1)).toBeInTheDocument();
    expect(shown.at(-1)).toBe(BODY_FOUR);
  });

  it('shows the tree picked in the attribute bar', async () => {
    const { user } = openPlanner();
    await openTree(user, 'Body');

    await user.click(screen.getByRole('button', { name: /^Cool/, pressed: false }));

    expect(perkTile('Ninjutsu', 0, 3)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Painkiller,/ })).not.toBeInTheDocument();
  });

  it('describes the perk under the pointer, with what it waits for', async () => {
    const { user } = openPlanner();
    await openTree(user, 'Body');

    await user.hover(perkTile('Painkiller', 0, 1));

    expect(screen.getByRole('heading', { name: 'Painkiller' })).toBeInTheDocument();
    expect(screen.getByText('Raise Body to 4 to unlock it.')).toBeInTheDocument();
  });

  it('loads a link of the official planner', async () => {
    const { user } = openPlanner();

    await user.type(
      screen.getByRole('textbox', { name: 'Paste a build code' }),
      'https://www.cyberpunk.net/en/build-planner?a=3333f&c=0100000000000020000000000000003{Enter}',
    );

    expect(attributeLevel('Cool')).toBe('15');
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent(
      'Build loaded from the official planner.',
    );
  });

  it('empties the build on Reset All', async () => {
    const { user, shown } = openPlanner(PAINKILLER);

    await user.click(screen.getByRole('button', { name: 'Reset All' }));

    expect(attributeLevel('Body')).toBe('3');
    expect(shown.at(-1)).toBeNull();
  });

  it('opens an empty build when the address holds a code it cannot read', () => {
    openPlanner('!!');

    expect(attributeLevel('Body')).toBe('3');
    expect(screen.getByText(/could not be read/)).toBeInTheDocument();
  });
});
