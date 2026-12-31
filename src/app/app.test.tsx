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

const total = (label: string): string | null =>
  within(screen.getByRole('group', { name: 'Build totals' })).getByRole('button', {
    name: new RegExp(`^${label}`),
  }).textContent;

const openTab = (user: UserEvent, name: string): Promise<void> =>
  user.click(screen.getByRole('tab', { name }));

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
    await openTab(user, 'Attributes and Perks');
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

  it('names the perks each row of an attribute tree opens, from Rookie at 4 to Legend at 20', async () => {
    const { user } = openPlanner();

    await openTree(user, 'Body');

    expect(screen.getByTitle('Rookie perks open at 4')).toHaveTextContent('4Rookie');
    expect(screen.getByTitle('Pro perks open at 9')).toHaveTextContent('9Pro');
    expect(screen.getByTitle('Phenom perks open at 15')).toHaveTextContent('15Phenom');
    expect(screen.getByTitle('Legend perks open at 20')).toHaveTextContent('20Legend');
  });

  it('describes the perk under the pointer, with what it waits for', async () => {
    const { user } = openPlanner();
    await openTree(user, 'Body');

    await user.hover(perkTile('Painkiller', 0, 1));

    expect(screen.getByRole('heading', { name: 'Painkiller' })).toBeInTheDocument();
    expect(screen.getByText('Raise Body to 4 to unlock it.')).toBeInTheDocument();
  });

  it('opens a build from its link on the Summary tab', () => {
    openPlanner(PAINKILLER);

    expect(screen.getByRole('tab', { name: 'Summary', selected: true })).toBeVisible();
  });

  // Without cyberware or items a ~ code is the number of today behind a ~.
  it('opens a ~ code from a link shared before and puts the code of today into the address', () => {
    const { shown } = openPlanner(`~${PAINKILLER}`);

    expect(screen.getByRole('tab', { name: 'Summary', selected: true })).toBeVisible();
    expect(shown.at(-1)).toBe(PAINKILLER);
  });

  it('loads a pasted ~ code and a pasted link that holds one escaped', async () => {
    const { user, shown } = openPlanner();
    const field = screen.getByRole('textbox', { name: 'Paste a build code' });

    await user.type(field, `~${BODY_FOUR}{Enter}`);
    const afterCode = shown.at(-1);
    await user.type(field, `https://planner.test/?build=%7E${PAINKILLER}{Enter}`);

    expect([afterCode, shown.at(-1)]).toEqual([BODY_FOUR, PAINKILLER]);
  });

  it('goes to the Summary tab once a pasted code loads, and stays where it is on a bad one', async () => {
    const { user } = openPlanner();
    const field = screen.getByRole('textbox', { name: 'Paste a build code' });

    await user.type(field, 'not a code{Enter}');
    const afterBad = screen.getByRole('tab', { selected: true }).textContent;
    await user.clear(field);
    await user.type(field, `${PAINKILLER}{Enter}`);

    expect([afterBad, screen.getByRole('tab', { selected: true }).textContent]).toEqual([
      'Attributes and Perks',
      'Summary',
    ]);
  });

  it('loads a link of the official planner', async () => {
    const { user } = openPlanner();

    await user.type(
      screen.getByRole('textbox', { name: 'Paste a build code' }),
      'https://www.cyberpunk.net/en/build-planner?a=3333f&c=0100000000000020000000000000003{Enter}',
    );
    await openTab(user, 'Attributes and Perks');

    expect(attributeLevel('Cool')).toBe('15');
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent(
      'Build loaded from the official planner.',
    );
  });

  it('empties the build on Reset All', async () => {
    const { user, shown } = openPlanner(PAINKILLER);

    await user.click(screen.getByRole('button', { name: 'Reset All' }));
    await openTab(user, 'Attributes and Perks');

    expect(attributeLevel('Body')).toBe('3');
    expect(shown.at(-1)).toBeNull();
  });

  it('shows the totals above the tabs and where the perk points come from', async () => {
    const { user } = openPlanner(
      codeOf((build) => {
        build.maxSkills();
        build.raise('body');
        build.addLevel(catalog.perk('painkiller'));
      }),
    );

    await user.click(screen.getByRole('button', { name: /^Perk points/ }));

    expect([total('Attributes'), total('Perk points'), total('Relic')]).toEqual([
      'Attributes16/81',
      'Perk points1/83',
      'Relic0/15',
    ]);
    expect(total('Capacity')).toBe('Capacity0/290');
    expect(screen.getByLabelText('Perk points sources')).toHaveTextContent(
      'Levels 2 to 6059Skills, at levels 15 and 35+10Perk shards+14Perk points83',
    );
  });

  it('writes the cyberware capacity as a sum, each line with how it is earned', async () => {
    const { user } = openPlanner(
      codeOf((build) => {
        build.maxSkills();
      }),
    );

    await user.click(screen.getByRole('button', { name: /^Capacity/ }));

    const lines = within(screen.getByLabelText('Capacity sources'))
      .getAllByRole('term')
      .map((term) => [term.textContent, term.nextElementSibling?.textContent]);
    expect(lines).toEqual([
      ['Level 6024 at level 1 and 3 more for each level after it', '201'],
      ['Engineer skill5 at level 10 and 10 at level 30 of the skill', '+15'],
      ['Renaissance Punk perk4 for each attribute at 9 or higher, once the perk is bought', '+0'],
      ['Capacity shardsUp to 74 from the shards found, set on the Cyberware tab', '+74'],
      ['Chrome CompressorOnly while it is the installed operating system', '+0'],
      [
        'Edgerunner perk50 over the capacity once the perk is bought. Each point used over it costs 0.5% max health and adds 0.1% to the chance of Fury on each kill',
        '+0',
      ],
      ['Cyberware capacity', '290'],
    ]);
  });

  it('lowers a skill from its reward bar and takes its perk points off the total', async () => {
    const { user, shown } = openPlanner(
      codeOf((build) => {
        build.maxSkills();
      }),
    );
    await openTab(user, 'Skills');

    await user.click(screen.getByRole('button', { name: 'Solo 10: +10 health' }));

    expect(screen.getByRole('status', { name: 'Solo level' })).toHaveTextContent('10');
    expect(total('Perk points')).toBe('Perk points0/81');
    expect(shown.at(-1)).toBe(
      codeOf((build) => {
        build.maxSkills();
        build.setSkill('solo', 10);
      }),
    );
  });

  it('sets every skill to 60 on Max all', async () => {
    const { user } = openPlanner();
    await openTab(user, 'Skills');

    await user.click(screen.getByRole('button', { name: 'Max all' }));

    expect(screen.getByRole('status', { name: 'Engineer level' })).toHaveTextContent('60');
    expect(total('Perk points')).toBe('Perk points0/83');
  });

  it('lists every reward of a skill once its row is opened', async () => {
    const { user } = openPlanner();
    await openTab(user, 'Skills');

    const row = screen.getByRole('button', { name: /^Engineer/, expanded: false });
    await user.click(row);

    const rewards = document.getElementById(row.getAttribute('aria-controls') ?? '');
    expect(rewards).toHaveTextContent('+10 cyberware capacity');
  });

  it('shows a bought perk with its icon on the summary tree and its card on hover', async () => {
    const { user } = openPlanner(PAINKILLER);
    await openTab(user, 'Summary');
    const painkiller = within(screen.getByRole('group', { name: 'Body tree' })).getByRole('img', {
      name: /^Painkiller 1\//,
    });

    await user.hover(painkiller);
    const popup = screen.getByRole('tooltip');

    expect(painkiller.querySelector('image')?.getAttribute('href')).toMatch(/\/painkiller\.webp/);
    expect(within(popup).getByRole('heading', { name: 'Painkiller' })).toBeInTheDocument();
    expect(popup).toHaveTextContent(/Level 1\//);
  });

  it('opens a tree from the summary', async () => {
    const { user } = openPlanner();
    await openTab(user, 'Summary');

    await user.click(screen.getByRole('button', { name: 'Edit perks in Cool' }));

    expect(screen.getByRole('tab', { name: 'Attributes and Perks', selected: true })).toBeVisible();
    expect(perkTile('Ninjutsu', 0, 3)).toBeInTheDocument();
  });

  it('lowers the perk shards under a tree', async () => {
    const { user, shown } = openPlanner();
    await openTree(user, 'Body');

    await user.click(screen.getByRole('button', { name: 'Lower Perk shards' }));

    expect(total('Perk points')).toBe('Perk points0/72');
    expect(shown.at(-1)).toBe(
      codeOf((build) => {
        build.setPerkShards(13);
      }),
    );
  });

  it('names the build in the address, the page title and the share panel', async () => {
    const { user, shown } = openPlanner();

    await user.type(screen.getByRole('textbox', { name: 'Build name' }), 'Chrome  ninja ');

    expect(shown.at(-1)).toBe(
      codeOf((build) => {
        build.rename('Chrome ninja');
      }),
    );
    expect(document.title).toBe('Chrome ninja · Cyberpunk 2077 Build Planner');
    expect(screen.getByText('Chrome ninja', { selector: '.share-name' })).toBeInTheDocument();
  });

  it('opens an empty build when the address holds a code it cannot read', () => {
    openPlanner('!!');

    expect(attributeLevel('Body')).toBe('3');
    expect(screen.getByText(/could not be read/)).toBeInTheDocument();
  });
});
