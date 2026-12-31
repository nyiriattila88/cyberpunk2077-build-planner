import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import type { LifepathId } from '../data/lifepaths';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

const codeWith = (lifepath: LifepathId): string => {
  const build = new Build(catalog);
  build.chooseLifepath(lifepath);
  return codec.encode(build);
};

type Planner = { readonly user: UserEvent; readonly shown: readonly (string | null)[] };

const openPlanner = (code = ''): Planner => {
  const shown: (string | null)[] = [];
  const address: BuildAddress = {
    code: () => code,
    linkTo: (shared) => `https://planner.test/${shared === null ? '' : `?build=${shared}`}`,
    show: (shared) => {
      shown.push(shared);
    },
  };
  render(<App catalog={catalog} codec={codec} address={address} />);
  return { user: userEvent.setup(), shown };
};

const buttons = (): readonly HTMLElement[] =>
  within(screen.getByRole('group', { name: 'Lifepath' })).getAllByRole('button');

const button = (name: string): HTMLElement =>
  within(screen.getByRole('group', { name: 'Lifepath' })).getByRole('button', { name });

const chosen = (): readonly (string | null)[] =>
  buttons()
    .filter((each) => each.getAttribute('aria-pressed') === 'true')
    .map((each) => each.textContent);

describe('Lifepath', () => {
  it('offers the three lifepaths with their pictures and none chosen in an empty planner', () => {
    openPlanner();

    expect(buttons().map((each) => each.textContent)).toEqual(['Nomad', 'Streetkid', 'Corpo']);
    expect(buttons().map((each) => /lifepaths\/[a-z]+\.webp/.exec(each.innerHTML)?.[0])).toEqual([
      'lifepaths/nomad.webp',
      'lifepaths/streetkid.webp',
      'lifepaths/corpo.webp',
    ]);
    expect(chosen()).toEqual([]);
  });

  it('chooses one at a time and puts it into the address', async () => {
    const { user, shown } = openPlanner();

    await user.click(button('Nomad'));
    const first = chosen();
    await user.click(button('Corpo'));

    expect([first, chosen()]).toEqual([['Nomad'], ['Corpo']]);
    expect(shown).toEqual([null, codeWith('nomad'), codeWith('corpo')]);
  });

  it('takes the lifepath out on a click on the chosen one', async () => {
    const { user, shown } = openPlanner(codeWith('streetkid'));
    const opened = chosen();

    await user.click(button('Streetkid'));

    expect([opened, chosen()]).toEqual([['Streetkid'], []]);
    expect(shown.at(-1)).toBeNull();
  });

  it('keeps the lifepath in sight on every tab', async () => {
    const { user } = openPlanner(codeWith('nomad'));
    const seen: (readonly (string | null)[])[] = [];

    for (const name of ['Summary', 'Attributes and Perks', 'Skills', 'Cyberware', 'Stats']) {
      await user.click(screen.getByRole('tab', { name }));
      seen.push(chosen());
    }

    expect(seen).toEqual(seen.map(() => ['Nomad']));
  });

  it('takes the lifepath out on Reset All', async () => {
    const { user, shown } = openPlanner(codeWith('corpo'));

    await user.click(screen.getByRole('button', { name: 'Reset All' }));

    expect(chosen()).toEqual([]);
    expect(shown.at(-1)).toBeNull();
  });

  it('says on hover where the story starts, its side job and that no stat changes', async () => {
    const { user } = openPlanner();

    await user.hover(button('Corpo'));

    const card = screen.getByRole('tooltip');
    expect(within(card).getByRole('heading', { name: 'Corpo' })).toBeInTheDocument();
    expect(card).toHaveTextContent('V works in counterintelligence at Arasaka');
    expect(card).toHaveTextContent('Side job: War Pigs');
    expect(card).toHaveTextContent('It changes no attribute, perk or stat.');
  });
});
