import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);
const arms = catalog.cyberware.slot('arms-1');

type Planner = {
  readonly user: UserEvent;
  readonly shown: readonly (string | null)[];
};

// Opens the planner on a tab with the build's code in the address, kept in memory.
const openTab = async (tab: string, build: Build): Promise<Planner> => {
  const user = userEvent.setup();
  const code = codec.encode(build);
  const shown: (string | null)[] = [];
  const address: BuildAddress = {
    code: () => code,
    linkTo: (shared) => `https://planner.test/${shared === null ? '' : `?build=${shared}`}`,
    show: (shared) => {
      shown.push(shared);
    },
  };
  render(<App catalog={catalog} codec={codec} address={address} />);
  await user.click(screen.getByRole('tab', { name: tab }));
  return { user, shown };
};

// A new build with the given item in the arms.
const withArms = (id: CyberwareId): Build => {
  const build = new Build(catalog);
  build.install(arms, catalog.cyberware.item(id));
  return build;
};

// A build without capacity shards whose other cyberware leaves 4 capacity, short of any arm item's 8.
const crowded = (): Build => {
  const build = new Build(catalog);
  build.setShardCapacity(0);
  const items: readonly (readonly [SlotId, CyberwareId])[] = [
    ['frontal-cortex-1', 'axolotl'],
    ['skeleton-1', 'epimorphic-skeleton'],
    ['frontal-cortex-2', 'cox-2-cybersomatic-optimizer'],
    ['frontal-cortex-3', 'quantum-tuner'],
    ['operating-system-1', 'arasaka-shadow'],
  ];
  for (const [slot, id] of items) {
    build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(id));
  }
  return build;
};

const armTile = (): HTMLElement => screen.getByRole('button', { name: /^Arm cyberware:/ });

// What the arm cyberware tile shows: its name, its picture's path, its caption and its remove control.
const armShown = () => {
  const place = armTile().closest('.inv-weapon');
  return {
    label: armTile().getAttribute('aria-label'),
    picture: place?.querySelector('img')?.getAttribute('src')?.split('?')[0] ?? null,
    caption: place?.querySelector('.inv-weapon-caption')?.textContent ?? null,
    remove:
      within(place instanceof HTMLElement ? place : document.body)
        .queryByRole('button', { name: /^Remove / })
        ?.getAttribute('aria-label') ?? null,
  };
};

const armPicker = (): HTMLElement =>
  screen.getByRole('region', { name: 'Weapons for Arm cyberware' });

// Each entry of the open arm weapon list: its text, whether it is installed and whether it is greyed.
const armEntries = (): (string | null)[][] =>
  within(armPicker())
    .getAllByRole('button')
    .filter((entry) => entry.classList.contains('inv-item'))
    .map((entry) => [
      entry.textContent,
      entry.getAttribute('aria-pressed'),
      entry.getAttribute('aria-disabled'),
    ]);

const armEntry = (name: RegExp): HTMLElement => within(armPicker()).getByRole('button', { name });

const decodedArms = (code: string | null | undefined) =>
  (code ? codec.decode(code) : null)?.installed(arms) ?? null;

describe('App arm cyberware in the weapon row', () => {
  it('shows the arm cyberware place empty after Weapon 3 and its secondary weapon', async () => {
    await openTab('Inventory', new Build(catalog));
    const tiles = within(screen.getByRole('region', { name: 'Weapons' }))
      .getAllByRole('button')
      .filter((each) => each.classList.contains('slot-tile-button'))
      .map((each) => each.getAttribute('aria-label'));

    expect(tiles.slice(-3)).toEqual([
      'Weapon 3: empty',
      'Weapon 3, secondary weapon: Needs Double Trouble',
      'Arm cyberware: empty',
    ]);
    expect(armShown()).toEqual({
      label: 'Arm cyberware: empty',
      picture: null,
      caption: 'Arm cyberwareEmpty',
      remove: null,
    });
  });

  it('lists every arm weapon and no Projectile Launch System, each free in a new build', async () => {
    const { user } = await openTab('Inventory', new Build(catalog));

    await user.click(armTile());

    expect(armEntries()).toEqual(
      catalog.cyberware.armWeapons.map((item) => [`${item.name}8 capacity`, 'false', 'false']),
    );
    expect(within(armPicker()).queryByRole('button', { name: /Projectile Launch System/ })).toBe(
      null,
    );
  });

  it('installs the picked arm weapon, shown on the tile, on the Cyberware tab and in the link', async () => {
    const { user, shown } = await openTab('Inventory', new Build(catalog));
    await user.click(armTile());

    await user.click(armEntry(/^Mantis Blades/));
    const tile = armShown();
    const detail = screen.getByRole('region', { name: 'Arm cyberware detail' });

    expect(tile).toEqual({
      label: 'Arm cyberware: Mantis Blades, installed cyberware',
      picture: '/images/cyberware/mantis-blades.webp',
      caption: 'Arm cyberwareMantis BladesInstalled cyberware',
      remove: 'Remove Mantis Blades from Arm cyberware',
    });
    expect(within(detail).getByRole('heading', { name: 'Mantis Blades' })).toBeInTheDocument();
    expect(detail).toHaveTextContent('Cyberware capacity');
    expect(within(detail).getByRole('button', { name: 'Change arm weapon' })).toBeInTheDocument();
    expect(decodedArms(shown.at(-1))).toEqual({
      item: catalog.cyberware.item('mantis-blades'),
      tier: 'T5++',
    });
    await user.click(screen.getByRole('tab', { name: 'Cyberware' }));
    expect(screen.getByRole('button', { name: /^Arms: Mantis Blades/ })).toBeInTheDocument();
  });

  it('greys every arm weapon with the capacity it lacks, and a click on one installs nothing', async () => {
    const build = crowded();
    const { user } = await openTab('Inventory', build);
    await user.click(armTile());

    await user.click(armEntry(/^Gorilla Arms/));

    expect(build.capacity() - build.capacityUsed()).toBe(4);
    expect(armEntries()).toEqual(
      catalog.cyberware.armWeapons.map((item) => [
        `${item.name}8 capacity4 capacity short`,
        'false',
        'true',
      ]),
    );
    expect(armShown().label).toBe('Arm cyberware: empty');
  });

  it('takes the arm weapon out with the control on its tile, on the Cyberware tab and in the link', async () => {
    const { user, shown } = await openTab('Inventory', withArms('mantis-blades'));

    await user.click(
      screen.getByRole('button', { name: 'Remove Mantis Blades from Arm cyberware' }),
    );

    expect(armShown().label).toBe('Arm cyberware: empty');
    expect(decodedArms(shown.at(-1))).toBeNull();
    await user.click(screen.getByRole('tab', { name: 'Cyberware' }));
    expect(screen.getByRole('button', { name: /^Arms: empty/ })).toBeInTheDocument();
  });

  it('takes the arm weapon out with a second click on it in the list', async () => {
    const { user } = await openTab('Inventory', withArms('gorilla-arms'));
    await user.click(armTile());
    await user.click(screen.getByRole('button', { name: 'Change arm weapon' }));
    const pressed = armEntry(/^Gorilla Arms/).getAttribute('aria-pressed');

    await user.click(armEntry(/^Gorilla Arms/));

    expect(pressed).toBe('true');
    expect(armShown().label).toBe('Arm cyberware: empty');
  });

  it('shows the place empty beside a Projectile Launch System, and a weapon picked there replaces it', async () => {
    const { user, shown } = await openTab('Inventory', withArms('projectile-launch-system'));
    const before = armShown().label;
    const grenadeBefore = screen
      .getByRole('button', { name: /^Grenade:/ })
      .getAttribute('aria-label');
    await user.click(armTile());

    await user.click(armEntry(/^Thermal Mantis Blades/));

    expect([before, grenadeBefore]).toEqual([
      'Arm cyberware: empty',
      'Grenade: Projectile Launch System, installed cyberware',
    ]);
    expect(armShown().label).toBe('Arm cyberware: Thermal Mantis Blades, installed cyberware');
    expect(screen.getByRole('button', { name: /^Grenade:/ })).toHaveAccessibleName(
      'Grenade: empty',
    );
    expect(decodedArms(shown.at(-1))?.item.id).toBe('thermal-mantis-blades');
  });

  it("shows the arm weapon's card while the pointer is on its tile", async () => {
    const { user } = await openTab('Inventory', withArms('monowire'));

    await user.hover(armTile());
    const card = screen.getByRole('tooltip');

    expect(within(card).getByRole('heading', { name: 'Monowire' })).toBeInTheDocument();
    expect(card).toHaveTextContent('Cyberware capacity');
  });

  it('gives the focus back to the empty tile when its list closes', async () => {
    const { user } = await openTab('Inventory', new Build(catalog));
    await user.click(armTile());

    await user.keyboard('{Escape}');

    expect(armTile()).toHaveFocus();
  });

  it('gives the focus back to the change button when a filled place closes its list', async () => {
    const { user } = await openTab('Inventory', withArms('monowire'));
    await user.click(armTile());
    await user.click(screen.getByRole('button', { name: 'Change arm weapon' }));

    await user.click(within(armPicker()).getByRole('button', { name: 'Close' }));

    expect(screen.getByRole('button', { name: 'Change arm weapon' })).toHaveFocus();
  });

  it('lists the arm weapon after the weapons on the Summary with its card', async () => {
    await openTab('Summary', withArms('toxic-gorilla-arms'));
    const card = screen.getByRole('group', { name: 'Arm cyberware: Toxic Gorilla Arms' });
    const place = card.closest('li');

    expect(place?.querySelector('h4')?.textContent).toBe('Arm cyberware');
    expect(place?.previousElementSibling?.querySelector('h4')?.textContent).toBe('Weapon 3');
    expect(card.querySelector('img')?.getAttribute('src')?.split('?')[0]).toBe(
      '/images/cyberware/toxic-gorilla-arms.webp',
    );
    expect(card).toHaveTextContent('Toxic Gorilla ArmsInstalled cyberware');
  });

  it('lists no arm weapon on the Summary while the arms hold a launcher', async () => {
    await openTab('Summary', withArms('projectile-launch-system'));

    expect(screen.queryByRole('group', { name: /^Arm cyberware:/ })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Arm cyberware' })).toBeNull();
  });
});
