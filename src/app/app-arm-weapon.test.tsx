import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import type { QuickhackId } from '../data/quickhacks';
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

// The bars in a panel or a card, each as its label and its value.
const barsIn = (container: HTMLElement): (string | undefined)[][] =>
  [...container.querySelectorAll('.pop-bars li')].map((bar) => [
    bar.querySelector('.stat-icon + span')?.textContent,
    bar.querySelector('b')?.textContent,
  ]);

const compareBox = (): HTMLElement =>
  within(armPicker()).getByRole('checkbox', { name: 'Compare' });

const comparison = (): HTMLElement => screen.getByRole('region', { name: 'Weapon comparison' });

const comparedNames = (): (string | null)[] =>
  [...comparison().querySelectorAll('.cmp-name')].map((name) => name.textContent);

const comparedValues = (label: string): (string | null)[] =>
  within(within(comparison()).getByRole('row', { name: new RegExp(`^${label}`) }))
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

const decodedArms = (code: string | null | undefined) =>
  (code ? codec.decode(code) : null)?.installed(arms) ?? null;

// A new build with a Monowire and Jailbreak, and the given quickhack in the Monowire.
const jailbroken = (quickhack: QuickhackId | null = null): Build => {
  const build = withArms('monowire');
  build.addLevel(catalog.perk('jailbreak'));
  if (quickhack !== null) build.slotArmQuickhack(catalog.inventory.quickhack(quickhack));
  return build;
};

const hackTile = (): HTMLElement => screen.getByRole('button', { name: /^Quickhack:/ });

const hackPicker = (): HTMLElement =>
  screen.getByRole('region', { name: 'Quickhacks for Arm cyberware' });

const hackEntry = (name: RegExp): HTMLElement => within(hackPicker()).getByRole('button', { name });

const decodedHack = (code: string | null | undefined): string | null =>
  (code ? codec.decode(code) : null)?.armQuickhack()?.quickhack.id ?? null;

const decodedHackTier = (code: string | null | undefined): string | null =>
  (code ? codec.decode(code) : null)?.armQuickhack()?.tier ?? null;

const closeHackPicker = (user: UserEvent): Promise<void> =>
  user.click(within(hackPicker()).getByRole('button', { name: /^Close/ }));

describe('App arm cyberware quickhack', () => {
  it('shows the slot of a Monowire locked without Jailbreak, and a click on it opens no list', async () => {
    const { user } = await openTab('Inventory', withArms('monowire'));
    await user.click(armTile());

    await user.click(hackTile());

    expect(hackTile()).toHaveAccessibleName('Quickhack: Needs Jailbreak');
    expect(hackTile()).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('region', { name: 'Quickhacks for Arm cyberware' })).toBeNull();
  });

  it('shows no quickhack slot for the Gorilla Arms, with Jailbreak too', async () => {
    const build = withArms('gorilla-arms');
    build.addLevel(catalog.perk('jailbreak'));
    const { user } = await openTab('Inventory', build);

    await user.click(armTile());

    expect(screen.getByRole('button', { name: 'Change arm weapon' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Quickhack:/ })).toBeNull();
  });

  it('lists the four Control quickhacks alone', async () => {
    const { user } = await openTab('Inventory', jailbroken());
    await user.click(armTile());

    await user.click(hackTile());

    expect(
      within(hackPicker())
        .getAllByRole('button')
        .filter((entry) => entry.classList.contains('inv-item'))
        .map((entry) => entry.textContent),
    ).toEqual(['Reboot Optics', 'Cyberware Malfunction', 'Cripple Movement', 'Weapon Glitch']);
  });

  it('puts the clicked quickhack in, shown with what it does and in the link, and gives the focus back', async () => {
    const { user, shown } = await openTab('Inventory', jailbroken());
    await user.click(armTile());
    await user.click(hackTile());

    await user.click(hackEntry(/^Weapon Glitch/));
    await closeHackPicker(user);
    const detail = screen.getByRole('region', { name: 'Arm cyberware detail' });

    expect(hackTile()).toHaveAccessibleName('Quickhack: Weapon Glitch Iconic');
    expect(hackTile()).toHaveFocus();
    expect(hackTile().closest('.slot-tile')).toHaveClass('iconic');
    expect(within(detail).getByRole('heading', { name: 'Weapon Glitch' })).toBeInTheDocument();
    expect(detail).toHaveTextContent('RAM0');
    expect(decodedHack(shown.at(-1))).toBe('weapon-glitch');
  });

  it('sets the tier in the list, which stays open, and shows it on the tile, its detail and in the link', async () => {
    const { user, shown } = await openTab('Inventory', jailbroken());
    await user.click(armTile());
    await user.click(hackTile());
    const before = screen.queryByRole('group', { name: 'Weapon Glitch tier' });
    await user.click(hackEntry(/^Weapon Glitch/));
    const chips = within(within(hackPicker()).getByRole('group', { name: 'Weapon Glitch tier' }));
    const pressed = () =>
      chips
        .getAllByRole('button', { pressed: true })
        .map((chip) => chip.textContent)
        .join();
    const picked = [pressed(), decodedHackTier(shown.at(-1))];

    await user.click(chips.getByRole('button', { name: 'T3' }));
    const lowered = [pressed(), decodedHackTier(shown.at(-1))];
    await closeHackPicker(user);

    expect(before).toBeNull();
    expect(picked).toEqual(['Iconic', 'iconic']);
    expect(lowered).toEqual(['T3', '3']);
    expect(hackTile()).toHaveAccessibleName('Quickhack: Weapon Glitch T3');
    expect(hackTile().closest('.slot-tile')).not.toHaveClass('iconic');
    expect(
      within(screen.getByRole('region', { name: 'Arm cyberware detail' })).getByRole('heading', {
        name: 'Effects at T3',
      }),
    ).toBeInTheDocument();
  });

  it('takes the quickhack out with the control on its tile or a second click in the list', async () => {
    const { user, shown } = await openTab('Inventory', jailbroken('weapon-glitch'));
    await user.click(armTile());
    await user.click(
      screen.getByRole('button', { name: 'Remove Weapon Glitch from Arm cyberware' }),
    );
    const removed = [hackTile().getAttribute('aria-label'), decodedHack(shown.at(-1))];
    await user.click(hackTile());
    await user.click(hackEntry(/^Reboot Optics/));
    const replaced = decodedHack(shown.at(-1));

    await user.click(hackEntry(/^Reboot Optics/));
    await closeHackPicker(user);

    expect(removed).toEqual(['Quickhack: empty', null]);
    expect(replaced).toBe('reboot-optics');
    expect([hackTile().getAttribute('aria-label'), decodedHack(shown.at(-1))]).toEqual([
      'Quickhack: empty',
      null,
    ]);
  });

  it('closes the quickhack list when the Monowire is taken out while it is open', async () => {
    const { user } = await openTab('Inventory', jailbroken());
    await user.click(armTile());
    await user.click(hackTile());

    await user.click(screen.getByRole('button', { name: 'Remove Monowire from Arm cyberware' }));

    expect(screen.queryByRole('region', { name: 'Quickhacks for Arm cyberware' })).toBeNull();
    expect(screen.getByRole('region', { name: 'Arm cyberware detail' })).toBeInTheDocument();
  });

  it("lists the quickhack on the arm weapon's card", async () => {
    const { user } = await openTab('Inventory', jailbroken('cripple-movement'));

    await user.hover(armTile());

    expect(screen.getByRole('tooltip')).toHaveTextContent(/Quickhack.*Cripple Movement/);
  });

  it('lists the quickhack under the arm weapon on the Summary, and none without one', async () => {
    const build = jailbroken('cripple-movement');
    build.setArmQuickhackTier('4');
    await openTab('Summary', build);
    const list = screen.getByRole('list', { name: 'Quickhack on Monowire' });
    const entry = within(list).getByRole('group', { name: 'Quickhack: Cripple Movement T4' });

    expect(entry).toHaveTextContent('Cripple MovementQuickhack T4');
    expect(list.closest('li')?.querySelector('h4')?.textContent).toBe('Arm cyberware');
  });

  it('lists no quickhack under the arm weapon on the Summary while its slot is empty', async () => {
    await openTab('Summary', jailbroken());

    expect(screen.getByRole('group', { name: 'Arm cyberware: Monowire' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Quickhack on Monowire' })).toBeNull();
  });
});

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
      picture: '/images/arm-weapons/mantis-blades.webp',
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

  it('compares two arm weapons marked with Compare on, their numbers, effects and attunement', async () => {
    const { user, shown } = await openTab('Inventory', new Build(catalog));
    const before = [...shown];
    await user.click(armTile());
    await user.click(compareBox());
    const hint = comparison().textContent;

    await user.click(armEntry(/^Gorilla Arms/));
    await user.click(armEntry(/^Toxic Monowire/));

    expect(hint).toBe('Pick two weapons to compare them, guns, melee and arm weapons alike.');
    expect(comparedNames()).toEqual(['Gorilla Arms', 'Toxic Monowire']);
    expect(comparedValues('Damage per hit')).toEqual(['140(+44)', '96(-44)']);
    expect(comparedValues('Attacks per second')).toEqual(['2.1', '2.1']);
    expect(comparedValues('Bleed chance')).toEqual(['20%(+20%)', '0%(-20%)']);
    expect(comparedValues('Poison chance')).toEqual(['0%(-20%)', '20%(+20%)']);
    expect(comparison()).toHaveTextContent('+6 Body in attribute checks.');
    expect(comparison()).toHaveTextContent('Technical Ability Attuned');
    expect(shown).toEqual(before);
  });

  it('compares the installed arm weapon with a weapon of the wheel, which this slot does not take', async () => {
    const { user, shown } = await openTab('Inventory', withArms('mantis-blades'));
    const before = [...shown];
    await user.click(armTile());
    await user.click(screen.getByRole('button', { name: 'Change arm weapon' }));
    await user.click(compareBox());

    await user.type(within(armPicker()).getByRole('searchbox', { name: 'Search weapons' }), 'kata');
    await user.click(armEntry(/^Katana/));

    expect(comparedNames()).toEqual(['Mantis Blades', 'Katana']);
    expect(comparison()).toHaveTextContent('Arm cyberware · Blade');
    expect(within(comparison()).getByRole('button', { name: 'Equip Katana' })).toBeDisabled();
    expect(comparison()).toHaveTextContent('Goes in a weapon slot');
    expect(shown).toEqual(before);
  });

  it("lists the arm weapons in a weapon slot's comparison, narrowed to them by their class", async () => {
    const { user } = await openTab('Inventory', withArms('monowire'));
    await user.click(screen.getByRole('button', { name: /^Weapon 1: empty/ }));
    const list = screen.getByRole('region', { name: 'Weapons for Weapon 1' });
    const names = () =>
      [...list.querySelectorAll('.inv-item-name')].map((name) => name.firstChild?.textContent);
    const offered = names().includes('Monowire');

    await user.click(within(list).getByRole('checkbox', { name: 'Compare' }));
    await user.click(within(list).getByRole('button', { name: /^Weapon class/ }));
    await user.click(screen.getByRole('checkbox', { name: 'Arm cyberware' }));
    await user.keyboard('{Escape}');
    const narrowed = names();
    await user.click(within(list).getByRole('button', { name: /^Monowire/ }));
    await user.click(within(list).getByRole('button', { name: /^Gorilla Arms/ }));

    expect(offered).toBe(false);
    expect(narrowed).toEqual(catalog.cyberware.armWeapons.map(({ name }) => name));
    expect(comparedNames()).toEqual(['Monowire', 'Gorilla Arms']);
    expect(within(comparison()).getByRole('button', { name: 'Equipped' })).toBeDisabled();
    expect(comparison()).toHaveTextContent('Goes in the arm cyberware slot');

    await user.click(within(list).getByRole('checkbox', { name: 'Compare' }));

    expect(names()).toContain('Katana');
    expect(names()).not.toContain('Monowire');
  });

  it('lists the Gorilla Arms among the Blunt weapons of a comparison, and no other arm weapon', async () => {
    const { user } = await openTab('Inventory', withArms('gorilla-arms'));
    await user.click(armTile());
    await user.click(screen.getByRole('button', { name: 'Change arm weapon' }));
    await user.click(compareBox());

    await user.click(within(armPicker()).getByRole('button', { name: /^Weapon class/ }));
    await user.click(screen.getByRole('checkbox', { name: 'Blunt' }));
    await user.keyboard('{Escape}');

    const names = [...armPicker().querySelectorAll('.inv-item-name')].map(
      (name) => name.firstChild?.textContent,
    );
    expect(names).toEqual(expect.arrayContaining(['Gorilla Arms', 'Baseball Bat']));
    expect(names).not.toContain('Mantis Blades');
    expect(names).not.toContain('Monowire');
  });

  it('starts Compare with the installed arm weapon and installs the other one with its Equip button', async () => {
    const { user, shown } = await openTab('Inventory', withArms('mantis-blades'));
    await user.click(armTile());
    await user.click(screen.getByRole('button', { name: 'Change arm weapon' }));
    await user.click(compareBox());

    await user.click(armEntry(/^Monowire/));
    const names = comparedNames();
    const held = within(comparison()).getByRole('button', { name: 'Equipped' });
    await user.click(within(comparison()).getByRole('button', { name: 'Equip Monowire' }));

    expect(names).toEqual(['Mantis Blades', 'Monowire']);
    expect(held).toBeDisabled();
    expect(armShown().label).toBe('Arm cyberware: Monowire, installed cyberware');
    expect(decodedArms(shown.at(-1))?.item.id).toBe('monowire');
    expect(screen.queryByRole('region', { name: 'Weapons for Arm cyberware' })).toBeNull();
  });

  it('compares arm weapons the build has no capacity for, with Equip disabled and the reason under it', async () => {
    const { user } = await openTab('Inventory', crowded());
    await user.click(armTile());
    await user.click(compareBox());

    await user.click(armEntry(/^Gorilla Arms/));
    await user.click(armEntry(/^Mantis Blades/));

    expect(comparedNames()).toEqual(['Gorilla Arms', 'Mantis Blades']);
    expect(within(comparison()).getByRole('button', { name: 'Equip Gorilla Arms' })).toBeDisabled();
    expect(within(comparison()).getAllByText('4 capacity short')).toHaveLength(2);
  });

  it("shows the arm weapon's numbers as bars in its detail and in the list", async () => {
    const { user } = await openTab('Inventory', withArms('toxic-mantis-blades'));

    await user.click(armTile());
    const detail = barsIn(screen.getByRole('region', { name: 'Arm cyberware detail' }));
    await user.click(screen.getByRole('button', { name: 'Change arm weapon' }));
    await user.hover(armEntry(/^Gorilla Arms/));

    expect(detail).toEqual([
      ['Damage per hit', '120'],
      ['Attacks per second', '2.7'],
      ['Effective range', '2'],
      ['Stamina cost', '5.6'],
      ['Armor penetration', '+25%'],
      ['Poison chance', '20%'],
    ]);
    expect(barsIn(armPicker())).toEqual([
      ['Damage per hit', '140'],
      ['Attacks per second', '2.1'],
      ['Effective range', '1.5'],
      ['Stamina cost', '9.6'],
      ['Armor penetration', '+25%'],
      ['Bleed chance', '20%'],
    ]);
  });

  it("measures an arm weapon's bars against every weapon, as a weapon's own bars are", async () => {
    const { user } = await openTab('Inventory', withArms('monowire'));

    await user.click(armTile());
    const detail = screen.getByRole('region', { name: 'Arm cyberware detail' });
    const lengths = [...detail.querySelectorAll<HTMLElement>('.pop-bar span')].map((bar) =>
      Math.round(Number.parseFloat(bar.style.width)),
    );

    expect(lengths).toEqual([7, 11, 11, 40, 50, 20]);
  });

  it("shows the arm weapon's card with all its numbers while the pointer is on its tile", async () => {
    const { user } = await openTab('Inventory', withArms('monowire'));

    await user.hover(armTile());
    const card = screen.getByRole('tooltip');

    expect(within(card).getByRole('heading', { name: 'Monowire' })).toBeInTheDocument();
    expect(card).toHaveTextContent('Cyberware capacity');
    expect(barsIn(card)).toEqual([
      ['Damage per hit', '96'],
      ['Attacks per second', '2.1'],
      ['Effective range', '10'],
      ['Stamina cost', '6.4'],
      ['Armor penetration', '+50%'],
      ['Bleed chance', '20%'],
    ]);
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
      '/images/arm-weapons/toxic-gorilla-arms.webp',
    );
    expect(card).toHaveTextContent('Toxic Gorilla ArmsInstalled cyberware');
  });

  it('lists no arm weapon on the Summary while the arms hold a launcher', async () => {
    await openTab('Summary', withArms('projectile-launch-system'));

    expect(screen.queryByRole('group', { name: /^Arm cyberware:/ })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Arm cyberware' })).toBeNull();
  });
});
