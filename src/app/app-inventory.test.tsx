import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { WeaponId } from '../data/weapons';
import { App } from './app';
import { pickUp, takesDrop } from './drag-onto';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);
const { inventory } = catalog;

type Planner = {
  readonly user: UserEvent;
  readonly shown: readonly (string | null)[];
};

// Opens the planner on a tab, with the address bar kept in memory.
const openTab = async (tab: string, code = ''): Promise<Planner> => {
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
  await user.click(screen.getByRole('tab', { name: tab }));
  return { user, shown };
};

const tile = (name: RegExp): HTMLElement => screen.getByRole('button', { name });

const picker = (name: RegExp): HTMLElement => screen.getByRole('region', { name });

// The open list's row of filters. Queries stay inside it, since naming every button of a list of
// some 180 weapons is slow.
const filterRow = (): HTMLElement => {
  const row = document.querySelector<HTMLElement>('.inv-filters');
  if (row === null) throw new Error('The open list has no filters');
  return row;
};

// The button of a filter with several choices, named by the filter and what it holds.
const filterButton = (filter: string): HTMLElement =>
  within(filterRow()).getByRole('button', { name: new RegExp(`^${filter}:`) });

const boxLabels = (scope: HTMLElement): (string | undefined)[] =>
  within(scope)
    .getAllByRole('checkbox')
    .map((box) => box.closest('label')?.textContent);

// Clicks the named boxes of a filter with several choices, then closes its list.
const toggleIn = async (user: UserEvent, filter: string, labels: readonly string[]) => {
  await user.click(filterButton(filter));
  const list = screen.getByRole('dialog', { name: filter });
  for (const label of labels) await user.click(within(list).getByRole('checkbox', { name: label }));
  await user.keyboard('{Escape}');
};

// The boxes a filter offers.
const filterOptions = async (user: UserEvent, filter: string) => {
  await user.click(filterButton(filter));
  const labels = boxLabels(screen.getByRole('dialog', { name: filter }));
  await user.keyboard('{Escape}');
  return labels;
};

// Whether the weapon list shows each named weapon, read from the names the list shows.
const listed = (names: readonly RegExp[]): boolean[] => {
  const shown = [...picker(/^Weapons for Weapon 1/).querySelectorAll('.inv-item-name')].map(
    (name) => name.textContent,
  );
  return names.map((name) => shown.some((each) => name.test(each)));
};

// The weapon list's Compare box, which turns a click into a mark for comparison.
const compareBox = (): HTMLElement =>
  within(filterRow()).getByRole('checkbox', { name: 'Compare' });

const comparison = (): HTMLElement => screen.getByRole('region', { name: 'Weapon comparison' });

// The names of the compared weapons, left to right.
const comparedNames = (): (string | null)[] =>
  [...comparison().querySelectorAll('.cmp-name')].map((name) => name.textContent);

// Both values of one number in the comparison, the better one worded so.
const comparedValues = (label: string): (string | null)[] =>
  within(within(comparison()).getByRole('row', { name: new RegExp(`^${label}`) }))
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

// The class each side of a compared number carries, the better and the worse one.
const comparedStandings = (label: string): string[] =>
  within(within(comparison()).getByRole('row', { name: new RegExp(`^${label}`) }))
    .getAllByRole('cell')
    .map((cell) => cell.className);

// Clicks the named weapons in the weapon list of Weapon 1, in order.
const clickWeapons = async (
  user: UserEvent,
  names: readonly RegExp[],
  list = /^Weapons for Weapon 1/,
) => {
  for (const name of names) {
    await user.click(within(picker(list)).getByRole('button', { name }));
  }
};

const decoded = (code: string | null | undefined): Build | null =>
  code ? codec.decode(code) : null;

// A build with Double Trouble, its Cool raised to 9, and the given weapon in the first slot.
const dualBuild = (first: WeaponId): Build => {
  const build = new Build(catalog);
  while (build.attribute('cool') < 9) build.raise('cool');
  build.addLevel(catalog.perk('double-trouble'));
  build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon(first));
  return build;
};

const deckBuild = (deck: CyberwareId = 'arasaka-shadow'): Build => {
  const build = new Build(catalog);
  build.install(catalog.cyberware.slot('operating-system-1'), catalog.cyberware.item(deck));
  return build;
};

describe('App inventory', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists the tabs in the game order with Cyberdeck and Inventory before Stats', async () => {
    await openTab('Summary');

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Summary',
      'Attributes and Perks',
      'Skills',
      'Cyberware',
      'Cyberdeck',
      'Inventory',
      'Stats',
    ]);
  });

  it('equips a weapon at its top tier with one click, with no tier to choose, and fits mods into the link', async () => {
    const { user, shown } = await openTab('Inventory');

    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Assault rifle']);
    await user.click(
      within(picker(/^Weapons for Weapon 1/)).getByRole('button', { name: /^M251s Ajax/ }),
    );
    const chips = screen.queryByRole('group', { name: 'M251s Ajax tier' });
    await user.click(tile(/^Scope: empty/));
    await user.click(within(picker(/^Mods for /)).getByRole('button', { name: /^Jue/ }));
    await user.click(tile(/^Mod 1: empty/));
    await user.click(within(picker(/^Mods for /)).getByRole('button', { name: /^Big Mag/ }));

    const restored = decoded(shown.at(-1))?.weapon(inventory.weaponSlot('weapon-1'));
    expect(chips).not.toBeInTheDocument();
    expect(tile(/^Weapon 1: M251s Ajax$/)).toBeInTheDocument();
    expect(restored?.weapon.id).toBe('m251s-ajax');
    expect(restored?.tier).toBe('5++');
    expect(restored?.mods.scope?.id).toBe('jue');
    expect(restored?.mods['mod-1']?.id).toBe('big-mag');
  });

  it('marks an iconic mod one weapon holds as one no other socket takes', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('nekomata'));
    build.fitMod(inventory.weaponSlot('weapon-1'), 'mod-1', inventory.mod('disjunctor'));
    const code = codec.encode(build);
    const { user, shown } = await openTab('Inventory', code);

    await user.click(tile(/^Mod 2: empty/));
    const disjunctor = within(picker(/^Mods for /)).getByRole('button', { name: /^Disjunctor/ });
    await user.click(disjunctor);

    expect(disjunctor).toHaveAttribute('aria-disabled', 'true');
    expect(disjunctor).toHaveTextContent('Already on Weapon 1');
    expect(shown.filter((each) => each !== code)).toEqual([]);
  });

  it('filters the weapon list by gun type together with the class and the search', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));

    await toggleIn(user, 'Weapon class', ['Pistol']);
    const options = await filterOptions(user, 'Weapon type');
    await toggleIn(user, 'Weapon type', ['Smart']);
    const smartPistols = listed([/^A-22B Chao/, /^Crimestopper/, /^3516/, /^Catahoula/]);
    await user.type(screen.getByRole('searchbox', { name: 'Search weapons' }), 'crime');

    expect(options).toEqual(['Power', 'Smart', 'Tech']);
    expect(smartPistols).toEqual([true, true, false, false]);
    expect(listed([/^A-22B Chao/, /^Crimestopper/])).toEqual([false, true]);
  });

  it('shows the weapons of both classes chosen and names them on the filter', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const unfiltered = filterButton('Weapon class').textContent;

    await toggleIn(user, 'Weapon class', ['Pistol', 'Revolver']);

    expect(unfiltered).toBe('All classes');
    expect(filterButton('Weapon class')).toHaveTextContent('Pistol, Revolver');
    expect(listed([/^Crimestopper/, /^Amnesty/, /^Coronation/, /^Pizdets/, /^Byakko/])).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it('shows the guns of both types chosen and none of the third', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    const unfiltered = filterButton('Weapon type').textContent;

    await toggleIn(user, 'Weapon type', ['Tech', 'Power']);

    expect(unfiltered).toBe('All types');
    expect(filterButton('Weapon type')).toHaveTextContent('Power, Tech');
    expect(listed([/^3516/, /^Catahoula/, /^A-22B Chao/, /^Crimestopper/])).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it('offers only the types the classes have and hides the type filter when that leaves no choice', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));

    await toggleIn(user, 'Weapon class', ['Revolver']);
    const revolverTypes = await filterOptions(user, 'Weapon type');
    await toggleIn(user, 'Weapon class', ['Revolver', 'HMG']);
    const hmgFilter = screen.queryByRole('button', { name: /^Weapon type:/ });
    await toggleIn(user, 'Weapon class', ['HMG', 'Blade']);

    expect(revolverTypes).toEqual(['Power', 'Tech']);
    expect(hmgFilter).toBeNull();
    expect(screen.queryByRole('button', { name: /^Weapon type:/ })).toBeNull();
  });

  it('forgets a chosen gun type once the classes have none, so it hides no gun chosen later', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await toggleIn(user, 'Weapon type', ['Tech']);
    await toggleIn(user, 'Weapon class', ['Pistol', 'Blade']);
    const blades = listed([/^Byakko/, /^Catahoula/]);

    await toggleIn(user, 'Weapon class', ['Pistol']);

    expect(blades).toEqual([true, false]);
    expect(filterButton('Weapon type')).toHaveTextContent('All types');
    expect(listed([/^Byakko/, /^Catahoula/, /^A-22B Chao/])).toEqual([true, true, true]);
  });

  it('groups the melee weapons as Blade, Blunt and Throwable, as the wiki does', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));

    await user.click(filterButton('Weapon class'));
    const list = screen.getByRole('dialog', { name: 'Weapon class' });
    const melee = boxLabels(within(list).getByRole('group', { name: 'Melee' }));
    const ranged = boxLabels(within(list).getByRole('group', { name: 'Ranged' }));
    await user.click(within(list).getByRole('checkbox', { name: 'Throwable' }));

    expect(melee).toEqual(['Blade', 'Blunt', 'Throwable']);
    expect(ranged).toHaveLength(9);
    expect(listed([/^Fang/, /^Tomahawk/, /^Katana/])).toEqual([true, true, false]);
  });

  it('narrows the weapon list to the iconic weapons with Iconic only, and back once it is cleared', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const iconicOnly = screen.getByRole('checkbox', { name: 'Iconic only' });
    await toggleIn(user, 'Weapon class', ['Pistol']);

    const both = listed([/^A-22B Chao/, /^Crimestopper/]);
    await user.click(iconicOnly);
    const iconic = listed([/^A-22B Chao/, /^Crimestopper/]);
    await user.click(iconicOnly);

    expect(both).toEqual([true, true]);
    expect(iconic).toEqual([false, true]);
    expect(listed([/^A-22B Chao/, /^Crimestopper/])).toEqual([true, true]);
  });

  it('shows the whole weapon list again once every filter is cleared', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const items = (): number =>
      picker(/^Weapons for Weapon 1/).querySelectorAll('.inv-items > li:not(.hint)').length;
    const iconicOnly = screen.getByRole('checkbox', { name: 'Iconic only' });
    const everything = items();
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await toggleIn(user, 'Weapon type', ['Tech']);
    await user.click(iconicOnly);
    const narrowed = items();

    await user.click(iconicOnly);
    await toggleIn(user, 'Weapon type', ['Tech']);
    await toggleIn(user, 'Weapon class', ['Pistol']);

    expect(everything).toBe(inventory.weapons.length);
    expect(narrowed).toBeLessThan(everything);
    expect(items()).toBe(everything);
    expect(filterButton('Weapon class')).toHaveTextContent('All classes');
  });

  it('marks an iconic weapon in the list Iconic alone, and names its original on its card', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const list = picker(/^Weapons for Weapon 1/);
    await toggleIn(user, 'Weapon class', ['Pistol']);

    const crimestopper = within(list).getByRole('button', { name: /^Crimestopper/ });
    const chao = within(list).getByRole('button', { name: /^A-22B Chao/ });

    expect(crimestopper.querySelector('.inv-item-note')).toHaveTextContent('Pistol');
    expect(crimestopper.querySelector('.inv-item-iconic')?.textContent).toBe('Iconic');
    expect(chao.querySelector('.inv-item-note')).toHaveTextContent('Pistol');
    expect(chao.querySelector('.inv-item-iconic')).toBeNull();

    await user.hover(crimestopper);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Iconic version of Kappa');
  });

  it('shows the card of a weapon hovered in the weapon list beside it, with no details panel under the list', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const list = picker(/^Weapons for Weapon 1/);
    await toggleIn(user, 'Weapon class', ['Pistol']);
    const crimestopper = within(list).getByRole('button', { name: /^Crimestopper/ });

    await user.hover(crimestopper);

    const card = screen.getByRole('tooltip');
    expect(within(card).getByRole('heading', { name: 'Crimestopper' })).toBeInTheDocument();
    expect(card).toHaveTextContent('Damage per hit36');
    expect(crimestopper).toHaveAttribute('aria-describedby', card.id);
    expect(list.querySelector('.inv-details')).toBeNull();
  });

  it('shows the card of a weapon in the weapon list when the keyboard focus reaches it', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const crimestopper = within(picker(/^Weapons for Weapon 1/)).getByRole('button', {
      name: /^Crimestopper/,
    });

    act(() => {
      crimestopper.focus();
    });

    expect(screen.getByRole('tooltip')).toHaveTextContent('Damage per hit36');
  });

  it('equips a weapon with a tap in the weapon list on a touch screen, without opening its card', async () => {
    const { user, shown } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const crimestopper = within(picker(/^Weapons for Weapon 1/)).getByRole('button', {
      name: /^Crimestopper/,
    });

    fireEvent.pointerDown(crimestopper, { pointerType: 'touch' });
    act(() => {
      crimestopper.focus();
    });
    const cardBeforeClick = screen.queryByRole('tooltip');
    fireEvent.click(crimestopper);

    const restored = decoded(shown.at(-1))?.weapon(inventory.weaponSlot('weapon-1'));
    expect(cardBeforeClick).toBeNull();
    expect(restored?.weapon.id).toBe('crimestopper');
    expect(screen.queryByRole('region', { name: /^Weapons for / })).toBeNull();
  });

  it('compares two weapons marked with Compare on side by side and marks the better value of each number', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await user.click(compareBox());

    await clickWeapons(user, [/^Crimestopper/]);
    const hint = comparison().textContent;
    await clickWeapons(user, [/^A-22B Chao/]);

    const crimestopper = within(picker(/^Weapons for Weapon 1/)).getByRole('button', {
      name: /^Crimestopper/,
    });
    expect(hint).toBe('Crimestopper is marked. Pick one more weapon to compare it with.');
    expect(crimestopper).toHaveAttribute('aria-pressed', 'true');
    expect(comparedNames()).toEqual(['Crimestopper', 'A-22B Chao']);
    expect(comparedValues('Damage per hit')).toEqual(['36(-8)', '44(+8)']);
    expect(comparedStandings('Damage per hit')).toEqual(['cmp-worse', 'cmp-better']);
    expect(comparedValues('Reload')).toEqual(['1.1 s(-0.3 s)', '1.4 s(+0.3 s)']);
    expect(comparedStandings('Reload')).toEqual(['cmp-better', 'cmp-worse']);
    expect(comparedValues('Headshot damage')).toEqual(['+85%', '+85%']);
    expect(tile(/^Weapon 1: empty/)).toBeInTheDocument();
  });

  it('compares a Burn chance with a weapon that has none as 0%, which loses, and leaves out the chances neither has', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Assault rifle']);
    await user.click(compareBox());

    await clickWeapons(user, [/^Psalm 11:6/, /^M251s Ajax/]);

    expect(comparedNames()).toEqual(['Psalm 11:6', 'M251s Ajax']);
    expect(comparedValues('Burn chance')).toEqual(['30%(+30%)', '0%(-30%)']);
    expect(comparedStandings('Burn chance')).toEqual(['cmp-better', 'cmp-worse']);
    expect(within(comparison()).queryByRole('row', { name: /^Bleed chance/ })).toBeNull();
  });

  it('replaces the weapon marked first when a third is marked, and unmarks a marked weapon on a second click', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await user.click(compareBox());

    await clickWeapons(user, [/^Crimestopper/, /^A-22B Chao/, /^Catahoula/]);
    const afterThird = comparedNames();
    const crimestopper = within(picker(/^Weapons for Weapon 1/)).getByRole('button', {
      name: /^Crimestopper/,
    });
    const crimestopperPressed = crimestopper.getAttribute('aria-pressed');
    await clickWeapons(user, [/^Catahoula/]);

    expect(afterThird).toEqual(['A-22B Chao', 'Catahoula']);
    expect(crimestopperPressed).toBe('false');
    expect(comparison()).toHaveTextContent('A-22B Chao is marked.');
  });

  it('starts Compare in a filled slot with its weapon marked and offers no Equip for it', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('crimestopper'));
    const { user } = await openTab('Inventory', codec.encode(build));
    await user.click(screen.getByRole('button', { name: 'Change weapon' }));
    await toggleIn(user, 'Weapon class', ['Pistol']);

    await user.click(compareBox());
    const hint = comparison().textContent;
    await clickWeapons(user, [/^A-22B Chao/]);

    const crimestopper = within(picker(/^Weapons for Weapon 1/)).getByRole('button', {
      name: /^Crimestopper/,
    });
    expect(hint).toBe('Crimestopper is marked. Pick one more weapon to compare it with.');
    expect(crimestopper).toHaveAttribute('aria-pressed', 'true');
    expect(comparedNames()).toEqual(['Crimestopper', 'A-22B Chao']);
    expect(within(comparison()).getByRole('button', { name: 'Equipped' })).toBeDisabled();
  });

  it('compares an iconic weapon another slot holds, with Equip disabled and the reason under it', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('crimestopper'));
    const { user } = await openTab('Inventory', codec.encode(build));
    await user.click(tile(/^Weapon 2: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    const list = /^Weapons for Weapon 2/;
    const greyed = within(picker(list))
      .getByRole('button', { name: /^Crimestopper/ })
      .querySelector('.inv-item-reason')?.textContent;

    await user.click(compareBox());
    await clickWeapons(user, [/^Crimestopper/, /^A-22B Chao/], list);

    expect(comparedNames()).toEqual(['Crimestopper', 'A-22B Chao']);
    expect(within(comparison()).getByRole('button', { name: 'Equip Crimestopper' })).toBeDisabled();
    expect(greyed).toBeTruthy();
    expect(comparison().querySelector('.cmp-reason')).toHaveTextContent(greyed ?? '');
    expect(within(comparison()).getByRole('button', { name: 'Equip A-22B Chao' })).toBeEnabled();
  });

  it('says what a compared number means when its label is pointed at', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await user.click(compareBox());
    await clickWeapons(user, [/^Crimestopper/, /^A-22B Chao/]);

    await user.hover(within(comparison()).getByRole('rowheader', { name: 'Reload' }));

    const explanation = screen.getByText(/^Seconds a reload takes/);
    expect(explanation.closest('[role="tooltip"]')).toHaveTextContent(/^Reload/);
  });

  it('greys Pariah and the Chimera mods out with what the build holds in their place', async () => {
    const build = new Build(catalog);
    const [first, second] = [inventory.weaponSlot('weapon-1'), inventory.weaponSlot('weapon-2')];
    build.equipWeapon(first, inventory.weapon('erebus'));
    build.equipWeapon(second, inventory.weapon('nekomata'));
    build.fitMod(second, 'mod-1', inventory.mod('wallpuncher'));
    build.equipWeapon(inventory.weaponSlot('weapon-3'), inventory.weapon('liberty'));
    const { user } = await openTab('Inventory', codec.encode(build));
    const reasonOf = (list: RegExp, name: RegExp) =>
      within(picker(list)).getByRole('button', { name }).querySelector('.inv-item-reason')
        ?.textContent;

    await user.click(tile(/^Weapon 3: Liberty/));
    await user.click(screen.getByRole('button', { name: 'Change weapon' }));
    const pariah = reasonOf(/^Weapons for Weapon 3/, /^Pariah/);
    await user.click(tile(/^Weapon 3: Liberty/));
    await user.click(tile(/^Mod 1: empty/));
    const firecracker = reasonOf(/^Mods for /, /^Firecracker/);

    expect([pariah, firecracker]).toEqual([
      'Not with Erebus on Weapon 1',
      'Not with Wallpuncher on Weapon 2',
    ]);
  });

  it('equips a compared weapon with its Equip button, closes the list and changes the build code', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('crimestopper'));
    const code = codec.encode(build);
    const { user, shown } = await openTab('Inventory', code);
    await user.click(screen.getByRole('button', { name: 'Change weapon' }));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await user.click(compareBox());
    await clickWeapons(user, [/^A-22B Chao/]);

    await user.click(within(comparison()).getByRole('button', { name: 'Equip A-22B Chao' }));

    const restored = decoded(shown.at(-1))?.weapon(inventory.weaponSlot('weapon-1'));
    expect(shown.at(-1)).not.toBe(code);
    expect(restored?.weapon.id).toBe('a-22b-chao');
    expect(screen.queryByRole('region', { name: /^Weapons for / })).toBeNull();
    expect(tile(/^Weapon 1: A-22B Chao$/)).toBeInTheDocument();
  });

  it('equips a weapon with a click again once Compare is cleared', async () => {
    const { user, shown } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    await toggleIn(user, 'Weapon class', ['Pistol']);
    await user.click(compareBox());
    await clickWeapons(user, [/^Crimestopper/]);

    await user.click(compareBox());
    const panel = screen.queryByRole('region', { name: 'Weapon comparison' });
    await clickWeapons(user, [/^A-22B Chao/]);

    expect(panel).toBeNull();
    expect(decoded(shown.at(-1))?.weapon(inventory.weaponSlot('weapon-1'))?.weapon.id).toBe(
      'a-22b-chao',
    );
  });

  it('keeps the details under the list in the mod and quick access pickers, with no card on hover', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('m251s-ajax'));
    const { user } = await openTab('Inventory', codec.encode(build));

    await user.click(tile(/^Scope: empty/));
    const mods = picker(/^Mods for /);
    await user.hover(within(mods).getByRole('button', { name: /^Jue/ }));
    const modCard = screen.queryByRole('tooltip');
    const modDetails = mods.querySelector('.inv-details')?.textContent;
    await user.click(tile(/^Health item: empty/));
    const items = picker(/^Items for Health item/);
    await user.hover(within(items).getByRole('button', { name: /^MaxDoc/ }));
    const itemCard = screen.queryByRole('tooltip');
    const itemDetails = items.querySelector('.inv-details')?.textContent;

    expect(modCard).toBeNull();
    expect(modDetails).toContain('Jue');
    expect(itemCard).toBeNull();
    expect(itemDetails).toContain('MaxDoc');
  });

  it("draws an iconic weapon's slot gold and leaves a regular weapon's slot red", async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('crimestopper'));
    build.equipWeapon(inventory.weaponSlot('weapon-2'), inventory.weapon('m251s-ajax'));

    await openTab('Inventory', codec.encode(build));

    expect(tile(/^Weapon 1: Crimestopper/).closest('.slot-tile')).toHaveClass('iconic');
    expect(tile(/^Weapon 2: /).closest('.slot-tile')).not.toHaveClass('iconic');
  });

  it('shows the equipped weapon with its stats, iconic mod, intrinsic mod and notes', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('catahoula'));
    await openTab('Inventory', codec.encode(build));

    const detail = screen.getByRole('region', { name: 'Weapon 1 detail' });
    const list = (name: string): string[] =>
      within(within(detail).getByRole('list', { name }))
        .getAllByRole('listitem')
        .map((item) => item.textContent);

    expect(
      within(detail).getByText('Pistol · Tech · Iconic version of HA-4 Grit'),
    ).toBeInTheDocument();
    expect(within(detail).getByText('Charge time').nextElementSibling).toHaveTextContent('1 s');
    expect(within(detail).getByText('Armor penetration').nextElementSibling).toHaveTextContent(
      '+75%',
    );
    expect(list('Iconic mod').slice(1)).toEqual([
      'Movement Speed +4%',
      'Armor Penetration +5%',
      'Damage rises with Movement Speed, by 25% at 10 m/s.',
    ]);
    expect(list('Intrinsic mod')).toEqual(['Fires in full auto when fully charged.']);
    expect(list('Characteristics')).toEqual(['Armor Penetration +25% at all times.']);
  });

  it('lists each effect a weapon fact names on a point of its own under it', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('apparition'));
    await openTab('Inventory', codec.encode(build));

    const detail = screen.getByRole('region', { name: 'Weapon 1 detail' });
    const iconic = within(detail).getByRole('list', { name: 'Iconic mod' });
    const [lowHealth] = iconic.querySelectorAll(':scope > li');
    const points = [...(lowHealth?.querySelectorAll('ul > li') ?? [])].map((li) => li.textContent);

    expect(lowHealth).toHaveTextContent(/^Below 25% Health:/);
    expect(points).toEqual(['Time between shots -40%', 'Damage +50%', 'Reload time -15%']);
  });

  it('shows a popup with the weapon while the pointer is on its slot, and hides it on Escape', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('catahoula'));
    const { user } = await openTab('Inventory', codec.encode(build));
    const slot = tile(/^Weapon 1: Catahoula/);

    await user.hover(slot);
    const popup = screen.getByRole('tooltip');
    const heading = within(popup).getByRole('heading').textContent;
    const describedBy = slot.getAttribute('aria-describedby');
    await user.keyboard('{Escape}');

    expect(heading).toBe('Catahoula');
    expect(popup).toHaveTextContent('Damage per hit61');
    expect(describedBy).toBe(popup.id);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it("lists a weapon's Burn chance in its detail and its popup, and no chance it does not have", async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('psalm-11-6'));
    const { user } = await openTab('Inventory', codec.encode(build));
    const detail = screen.getByRole('region', { name: 'Weapon 1 detail' });

    await user.hover(tile(/^Weapon 1: Psalm 11:6/));
    const popup = screen.getByRole('tooltip');

    expect(within(detail).getByText('Burn chance').nextElementSibling).toHaveTextContent('30%');
    expect(within(detail).queryByText('Bleed chance')).toBeNull();
    expect(popup).toHaveTextContent('Burn chance30%');
    expect(popup).not.toHaveTextContent('Shock chance');
  });

  it('shows no iconic mod block for a weapon that has none', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('katana'));
    await openTab('Inventory', codec.encode(build));

    const detail = screen.getByRole('region', { name: 'Weapon 1 detail' });

    expect(within(detail).queryByRole('list', { name: 'Iconic mod' })).toBeNull();
    expect(within(detail).getByRole('list', { name: 'Characteristics' })).toBeInTheDocument();
  });

  it('shows a mod at its top tier only and names that tier', async () => {
    const build = new Build(catalog);
    const slot = inventory.weaponSlot('weapon-1');
    build.equipWeapon(slot, inventory.weapon('m251s-ajax'));
    const { user } = await openTab('Inventory', codec.encode(build));

    await user.click(tile(/^Scope: empty/));
    const mods = picker(/^Mods for /);
    await user.hover(within(mods).getByRole('button', { name: /^Jue/ }));
    const details = within(mods).getByText('Effects').closest('.inv-mod');
    if (!(details instanceof HTMLElement)) throw new Error('No mod details');

    expect(details).toHaveTextContent('Zoom +1.3');
    expect(details).toHaveTextContent('Tier 5 · Long scope');
    expect(details).not.toHaveTextContent('Zoom +1.1');
    expect(details.querySelectorAll('.mod-tier')).toHaveLength(0);
  });

  it('lists the fitted mods under the weapon with their lines', async () => {
    const build = new Build(catalog);
    const slot = inventory.weaponSlot('weapon-1');
    build.equipWeapon(slot, inventory.weapon('m251s-ajax'));
    build.fitMod(slot, 'muzzle', inventory.mod('xc-10-strix'));
    await openTab('Inventory', codec.encode(build));

    const detail = screen.getByRole('region', { name: 'Weapon 1 detail' });

    expect(within(detail).getByText('Fitted mods')).toBeInTheDocument();
    expect(detail).toHaveTextContent('Base damage -10%');
  });

  it('shows the scope built into a weapon as a tile that opens no list and cannot be emptied', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('the-headsman'));
    const { user } = await openTab('Inventory', codec.encode(build));

    const scope = tile(/^Scope \u00b7 Built in: Kanetsugu$/);
    await user.click(scope);

    expect(scope).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('region', { name: /^Mods for / })).toBeNull();
    expect(screen.getByRole('button', { name: 'Kanetsugu cannot be removed' })).toBeDisabled();
    expect(screen.getByRole('region', { name: 'Weapon 1 detail' })).toHaveTextContent(
      'Takes no other mods',
    );
  });

  it('puts the scope a sniper rifle comes with back when the one fitted in its place is removed', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('nekomata'));
    const { user, shown } = await openTab('Inventory', codec.encode(build));

    await user.click(tile(/^Scope \u00b7 Default: E305 Prospecta$/));
    await user.click(within(picker(/^Mods for /)).getByRole('button', { name: /^Gaki/ }));
    const fitted = decoded(shown.at(-1))?.weapon(inventory.weaponSlot('weapon-1'))?.mods.scope?.id;
    await user.click(screen.getByRole('button', { name: 'Remove Gaki from Scope' }));

    expect(fitted).toBe('gaki');
    expect(tile(/^Scope \u00b7 Default: E305 Prospecta$/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'E305 Prospecta cannot be removed' })).toBeDisabled();
  });

  it('equips both quick access items at their top tier with no tier to choose, and a reload of the link restores them', async () => {
    const { user, shown } = await openTab('Inventory');

    await user.click(tile(/^Health item: empty/));
    await user.click(
      within(picker(/^Items for Health item/)).getByRole('button', { name: /^MaxDoc/ }),
    );
    await user.click(tile(/^Grenade: empty/));
    await user.click(
      within(picker(/^Items for Grenade/)).getByRole('button', { name: /^F-GX Frag Grenade/ }),
    );

    const restored = decoded(shown.at(-1));
    expect(screen.queryByRole('group', { name: / tier$/ })).not.toBeInTheDocument();
    expect(restored?.quickItem(inventory.quickAccessSlot('health'))?.item.id).toBe('maxdoc');
    expect(restored?.quickItem(inventory.quickAccessSlot('grenade'))).toMatchObject({
      item: { id: 'f-gx-frag-grenade' },
      tier: '5+',
    });
  });

  it('shows Optical Camo in the empty grenade slot while it is installed', async () => {
    const build = new Build(catalog);
    build.install(
      catalog.cyberware.slot('integumentary-system-1'),
      catalog.cyberware.item('optical-camo'),
    );
    await openTab('Inventory', codec.encode(build));

    expect(tile(/^Grenade:/)).toHaveAccessibleName('Grenade: Optical Camo, installed cyberware');
  });

  it('greys out every secondary weapon without Double Trouble with the reason, and opens nothing on a click', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('liberty'));
    const { user } = await openTab('Inventory', codec.encode(build));
    const seconds = [1, 2, 3].map((number) =>
      tile(new RegExp(`^Weapon ${number}, secondary weapon:`)),
    );

    await user.click(seconds[0] ?? document.body);

    expect(seconds.map((second) => second.getAttribute('aria-label'))).toEqual([
      'Weapon 1, secondary weapon: Needs Double Trouble',
      'Weapon 2, secondary weapon: Needs Double Trouble',
      'Weapon 3, secondary weapon: Needs Double Trouble',
    ]);
    expect(seconds.map((second) => second.getAttribute('aria-disabled'))).toEqual([
      'true',
      'true',
      'true',
    ]);
    expect(screen.getAllByText('Needs Double Trouble')).toHaveLength(3);
    expect(screen.queryByRole('region', { name: /^Weapons for / })).toBeNull();
  });

  it('names the primary weapon as the reason with Double Trouble while it is no Power pistol or revolver', async () => {
    await openTab('Inventory', codec.encode(dualBuild('m251s-ajax')));

    expect(tile(/^Weapon 1, secondary weapon:/)).toHaveAccessibleName(
      'Weapon 1, secondary weapon: Needs a Power pistol or revolver as the primary weapon',
    );
    expect(tile(/^Weapon 2, secondary weapon:/)).toHaveAttribute('aria-disabled', 'true');
  });

  it('opens the weapon list of a secondary weapon on the Power pistols and revolvers, and lets the filters go', async () => {
    const { user } = await openTab('Inventory', codec.encode(dualBuild('liberty')));
    await user.click(tile(/^Weapon 1, secondary weapon: empty$/));
    const preset = [filterButton('Weapon class'), filterButton('Weapon type')].map((button) =>
      button.getAttribute('aria-label'),
    );
    const shownPreset = listed([/^Liberty$/, /^Overture$/, /^Crimestopper/, /^M251s Ajax$/]);

    await toggleIn(user, 'Weapon class', ['Pistol', 'Revolver']);
    await toggleIn(user, 'Weapon type', ['Power']);

    expect(preset).toEqual(['Weapon class: Pistol, Revolver', 'Weapon type: Power']);
    expect(shownPreset).toEqual([true, true, false, false]);
    expect(filterButton('Weapon class')).toHaveAccessibleName('Weapon class: All classes');
    expect(listed([/^Crimestopper/, /^M251s Ajax$/])).toEqual([true, true]);
  });

  it('opens the weapon list of a slot of the wheel on every weapon', async () => {
    const { user } = await openTab('Inventory', codec.encode(dualBuild('liberty')));
    await user.click(tile(/^Weapon 2: empty$/));

    expect(
      [filterButton('Weapon class'), filterButton('Weapon type')].map((button) =>
        button.getAttribute('aria-label'),
      ),
    ).toEqual(['Weapon class: All classes', 'Weapon type: All types']);
  });

  it('marks the weapons a secondary weapon does not take with the reason and keeps them out on a click', async () => {
    const code = codec.encode(dualBuild('liberty'));
    const { user, shown } = await openTab('Inventory', code);
    await user.click(tile(/^Weapon 1, secondary weapon: empty$/));
    await toggleIn(user, 'Weapon type', ['Power']);
    const list = picker(/^Weapons for Weapon 1, secondary weapon$/);
    const crimestopper = within(list).getByRole('button', { name: /^Crimestopper/ });
    const liberty = within(list).getByRole('button', { name: /^Liberty/ });

    await user.click(crimestopper);

    expect(crimestopper).toHaveAttribute('aria-disabled', 'true');
    expect(crimestopper).toHaveTextContent('Not a Power pistol or revolver');
    expect(liberty).toHaveAttribute('aria-disabled', 'false');
    expect(shown.filter((each) => each !== code)).toEqual([]);
    expect(picker(/^Weapons for Weapon 1, secondary weapon$/)).toBeInTheDocument();
  });

  it('greys out the iconic weapon Weapon 1 holds in its secondary weapon list and in Weapon 2 list, and keeps it out on a click', async () => {
    const code = codec.encode(dualBuild('3516'));
    const { user, shown } = await openTab('Inventory', code);
    const iconic = (list: RegExp): HTMLElement =>
      within(picker(list)).getByRole('button', { name: /^3516/ });

    await user.click(tile(/^Weapon 1, secondary weapon: empty$/));
    const inSecondary = iconic(/^Weapons for Weapon 1, secondary weapon$/);
    await user.click(inSecondary);
    const secondaryState = [
      inSecondary.getAttribute('aria-disabled'),
      inSecondary.querySelector('.inv-item-reason')?.textContent,
    ];
    await user.keyboard('{Escape}');
    await user.click(tile(/^Weapon 2: empty$/));
    await user.type(screen.getByRole('searchbox', { name: 'Search weapons' }), '3516');
    const inWeapon2 = iconic(/^Weapons for Weapon 2$/);
    await user.click(inWeapon2);

    expect(secondaryState).toEqual(['true', 'Already on Weapon 1']);
    expect(inWeapon2).toHaveAttribute('aria-disabled', 'true');
    expect(inWeapon2.querySelector('.inv-item-reason')).toHaveTextContent('Already on Weapon 1');
    expect(shown.filter((each) => each !== code)).toEqual([]);
  });

  it('names the primary weapon that holds an iconic weapon in the secondary weapon list', async () => {
    const build = dualBuild('3516');
    build.equipWeapon(inventory.weaponSlot('weapon-1-second'), inventory.weapon('liberty'));
    const { user } = await openTab('Inventory', codec.encode(build));

    await user.click(tile(/^Weapon 1, secondary weapon: Liberty$/));
    await user.click(screen.getByRole('button', { name: 'Change weapon' }));
    const iconic = within(picker(/^Weapons for Weapon 1, secondary weapon$/)).getByRole('button', {
      name: /^3516/,
    });

    expect(iconic).toHaveAttribute('aria-disabled', 'true');
    expect(iconic.querySelector('.inv-item-reason')).toHaveTextContent(
      'Already on Weapon 1, primary weapon',
    );
  });

  it('puts a secondary pistol in with Double Trouble, then greys it once the primary goes', async () => {
    const { user, shown } = await openTab('Inventory', codec.encode(dualBuild('liberty')));
    const second = inventory.weaponSlot('weapon-1-second');

    await user.click(tile(/^Weapon 1, secondary weapon: empty$/));
    await user.click(
      within(picker(/^Weapons for Weapon 1, secondary weapon$/)).getByRole('button', {
        name: /^Overture/,
      }),
    );
    const equipped = decoded(shown.at(-1))?.weapon(second);
    const headings = within(
      screen.getByRole('region', { name: 'Weapon 1, secondary weapon detail' }),
    )
      .getAllByRole('heading')
      .map((heading) => heading.textContent);
    const filled = tile(/^Weapon 1, secondary weapon:/).getAttribute('aria-label');
    await user.click(tile(/^Remove Liberty from Weapon 1, primary weapon$/));

    expect(equipped).toMatchObject({ weapon: { id: 'overture' }, tier: '5++' });
    expect(headings).toContain('Overture');
    expect(filled).toBe('Weapon 1, secondary weapon: Overture');
    expect(decoded(shown.at(-1))?.weapon(second)).toBeNull();
    expect(tile(/^Weapon 1, secondary weapon:/)).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByRole('region', { name: 'Weapon 1, secondary weapon detail' }),
    ).toHaveTextContent('Needs a Power pistol or revolver as the primary weapon');
  });

  it('marks the weapon of a slot as its primary only while the secondary holds a weapon', async () => {
    const build = dualBuild('liberty');
    const { user } = await openTab('Inventory', codec.encode(build));
    const caption = (name: RegExp): string | null | undefined =>
      tile(name).closest('.inv-weapon')?.querySelector('.inv-weapon-caption')?.textContent;
    const single = [tile(/^Weapon 1:/).getAttribute('aria-label'), caption(/^Weapon 1:/)];

    await user.click(tile(/^Weapon 1, secondary weapon: empty$/));
    await user.click(
      within(picker(/^Weapons for Weapon 1, secondary weapon$/)).getByRole('button', {
        name: /^Overture/,
      }),
    );

    expect(single).toEqual(['Weapon 1: Liberty', 'Weapon 1Liberty']);
    expect(tile(/^Weapon 1, primary weapon:/)).toHaveAccessibleName(
      'Weapon 1, primary weapon: Liberty',
    );
    expect(caption(/^Weapon 1, primary weapon:/)).toBe('Weapon 1Primary weaponLiberty');
    expect(caption(/^Weapon 1, secondary weapon:/)).toBe('Secondary weaponOverture');
    expect(caption(/^Weapon 2:/)).toBe('Weapon 2Empty');
  });

  it('lists a dual wielded pair as its primary and secondary weapon on the Summary tab', async () => {
    const build = dualBuild('liberty');
    build.equipWeapon(inventory.weaponSlot('weapon-1-second'), inventory.weapon('overture'));
    await openTab('Summary', codec.encode(build));

    const slot = screen.getByRole('heading', { name: 'Weapon 1' }).closest('li');

    expect(slot).not.toBeNull();
    expect(
      within(slot ?? document.body)
        .getAllByRole('group')
        .map((card) => card.getAttribute('aria-label')),
    ).toEqual(['Weapon 1, primary weapon: Liberty', 'Weapon 1, secondary weapon: Overture']);
    expect(
      within(slot ?? document.body)
        .getAllByRole('heading')
        .map((heading) => heading.textContent),
    ).toEqual(['Weapon 1', 'Primary weapon', 'Secondary weapon']);
  });

  it('lists a slot without a secondary weapon under its plain name on the Summary tab', async () => {
    await openTab('Summary', codec.encode(dualBuild('liberty')));

    const slot = screen.getByRole('heading', { name: 'Weapon 1' }).closest('li');

    expect(
      within(slot ?? document.body)
        .getAllByRole('group')
        .map((card) => card.getAttribute('aria-label')),
    ).toEqual(['Weapon 1: Liberty']);
    expect(
      within(slot ?? document.body).queryByRole('heading', { name: 'Primary weapon' }),
    ).toBeNull();
  });

  it('scrolls the weapon a tap opens into sight when a phone stacks it under the tiles, not the tab opening', async () => {
    // jsdom lays nothing out, so every panel is put under the bottom of its 768 pixel screen.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 2000, 300, 500),
    );
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    const scrolledPanels = (): number =>
      scroll.mock.contexts.filter((panel) => panel === document.getElementById('inv-middle'))
        .length;
    const { user } = await openTab('Inventory');
    const onOpening = scrolledPanels();

    await user.click(tile(/^Weapon 2: empty/));

    expect(onOpening).toBe(0);
    expect(scrolledPanels()).toBe(1);
  });
  it('moves a weapon with its mods to another slot by dragging it, and shows it there', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('m251s-ajax'));
    build.fitMod(inventory.weaponSlot('weapon-1'), 'mod-1', inventory.mod('big-mag'));
    const { shown } = await openTab('Inventory', codec.encode(build));

    const drop = pickUp(tile(/^Weapon 1: M251s Ajax$/));
    const targets = [
      takesDrop(tile(/^Weapon 3: empty/)),
      takesDrop(tile(/^Weapon 1, secondary weapon/)),
    ];
    drop(tile(/^Weapon 3: empty/));

    expect(targets).toEqual([true, false]);
    expect(tile(/^Weapon 3: M251s Ajax$/)).toHaveAttribute('aria-expanded', 'true');
    const opened = decoded(shown.at(-1));
    expect(opened?.weapon(inventory.weaponSlot('weapon-3'))?.mods['mod-1']?.id).toBe('big-mag');
    expect(opened?.weapon(inventory.weaponSlot('weapon-1'))).toBeNull();
  });
});

describe('App cyberdeck', () => {
  it('greys out the Cyberdeck tab without a cyberdeck, says why and leaves the quickhacks off the Summary', async () => {
    const build = new Build(catalog);
    build.install(
      catalog.cyberware.slot('operating-system-1'),
      catalog.cyberware.item('dynalar-sandevistan'),
    );
    const { user } = await openTab('Summary', codec.encode(build));
    const tab = screen.getByRole('tab', { name: 'Cyberdeck' });

    await user.click(tab);

    expect(tab).toHaveAttribute('aria-selected', 'false');
    expect(tab).toHaveAttribute('aria-disabled', 'true');
    expect(tab).toHaveAttribute(
      'title',
      'Dynalar Sandevistan is no cyberdeck, so there are no quickhack slots.',
    );
    expect(screen.queryByRole('heading', { name: 'Quickhacks' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit quickhacks' })).not.toBeInTheDocument();
  });

  it('passes over the greyed-out Cyberdeck tab with the arrow keys', async () => {
    const { user } = await openTab('Cyberware');

    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveFocus();
  });

  it('leaves the quickhacks off the Summary while the cyberdeck holds none', async () => {
    await openTab('Summary', codec.encode(deckBuild()));

    expect(screen.queryByRole('heading', { name: 'Quickhacks' })).not.toBeInTheDocument();
  });

  it('shows Blackwall Gateway in the last slot of the Militech Canto with nothing to take out or set', async () => {
    const { user } = await openTab('Cyberdeck', codec.encode(deckBuild('militech-canto')));

    const builtIn = tile(/^Quickhack slot 5: Blackwall Gateway T5, built in$/);
    await user.click(builtIn);
    const list = within(picker(/^Quickhacks for Quickhack slot 5/));

    expect(screen.getAllByRole('button', { name: /^Quickhack slot \d: empty/ })).toHaveLength(4);
    expect(screen.queryByRole('button', { name: /^Remove Blackwall/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove all quickhacks' })).toBeDisabled();
    const only = list.getByRole('button', { name: /^Blackwall Gateway/ });
    expect(only).toHaveAttribute('aria-disabled', 'true');
    expect(only).toHaveTextContent('Built into the cyberdeck');
    expect(list.queryByRole('button', { name: /^Ping/ })).not.toBeInTheDocument();
    expect(list.queryByRole('group', { name: /tier/i })).not.toBeInTheDocument();
  });

  it('says in the other slots of the Militech Canto where Blackwall Gateway is, and takes the rest out', async () => {
    const build = deckBuild('militech-canto');
    build.slotQuickhack(0, inventory.quickhack('ping'));
    const { user, shown } = await openTab('Cyberdeck', codec.encode(build));

    await user.click(tile(/^Quickhack slot 2: empty/));
    const gateway = within(picker(/^Quickhacks for Quickhack slot 2/)).getByRole('button', {
      name: /^Blackwall Gateway/,
    });
    const reason = gateway.textContent;
    await user.click(screen.getByRole('button', { name: 'Remove all quickhacks' }));

    expect(reason).toContain('In slot 5');
    expect(decoded(shown.at(-1))?.quickhack(0)).toBeNull();
    expect(tile(/^Quickhack slot 5: Blackwall Gateway/)).toBeInTheDocument();
  });

  it('lists Blackwall Gateway on the Summary of a build with nothing but the Militech Canto', async () => {
    await openTab('Summary', codec.encode(deckBuild('militech-canto')));

    expect(screen.getByRole('list', { name: 'Quickhack slots' })).toHaveTextContent(
      'Blackwall Gateway12 RAM',
    );
  });

  it('opens the Cyberdeck tab from Edit quickhacks on the Summary with a quickhack', async () => {
    const build = deckBuild();
    build.slotQuickhack(0, inventory.quickhack('ping'));
    const { user } = await openTab('Summary', codec.encode(build));

    await user.click(screen.getByRole('button', { name: 'Edit quickhacks' }));

    expect(screen.getByRole('tab', { name: 'Cyberdeck' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Cyberdeck' })).toHaveAttribute(
      'aria-disabled',
      'false',
    );
  });

  it('says there are no quickhack slots when the cyberdeck goes while the tab is open', async () => {
    const { user } = await openTab('Cyberdeck', codec.encode(deckBuild()));

    await user.click(screen.getByRole('button', { name: 'Reset All' }));

    expect(screen.getByRole('region', { name: 'Operating System' })).toHaveTextContent(
      'No operating system is installed, so there are no quickhack slots.',
    );
    expect(screen.queryByRole('region', { name: 'Quickhacks' })).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Install a cyberdeck on the Cyberware tab' }),
    );
    expect(screen.getByRole('tab', { name: 'Cyberware' })).toHaveAttribute('aria-selected', 'true');
  });

  it('slots a quickhack with one click, shows its RAM and sets its tier into the link', async () => {
    const { user, shown } = await openTab('Cyberdeck', codec.encode(deckBuild()));

    expect(screen.getAllByRole('button', { name: /^Quickhack slot \d: empty/ })).toHaveLength(8);
    await user.click(tile(/^Quickhack slot 2: empty/));
    const overheat = within(picker(/^Quickhacks for Quickhack slot 2/)).getByRole('button', {
      name: /^Overheat/,
    });
    await user.click(overheat);
    await user.click(
      within(screen.getByRole('group', { name: 'Overheat tier' })).getByRole('button', {
        name: 'T3',
      }),
    );

    expect(overheat).toHaveTextContent('6 RAM');
    expect(tile(/^Quickhack slot 2: Overheat T3/)).toBeInTheDocument();
    expect(decoded(shown.at(-1))?.quickhack(1)).toMatchObject({
      quickhack: { id: 'overheat' },
      tier: '3',
    });
  });

  it('shows what the slotted quickhack does at its tier, with every figure of that tier', async () => {
    const build = deckBuild();
    build.slotQuickhack(0, inventory.quickhack('overheat'));
    build.setQuickhackTier(0, '3');
    const { user } = await openTab('Cyberdeck', codec.encode(build));

    await user.click(tile(/^Quickhack slot 1: Overheat/));
    const heading = within(picker(/^Quickhacks for /)).getByRole('heading', {
      name: 'Effects at T3',
    });
    const figures = heading.parentElement?.querySelector('dl');

    expect(heading.nextElementSibling).toHaveTextContent('Every hit on the target adds 0.5 s');
    expect(heading.nextElementSibling).not.toHaveTextContent('Melts');
    expect(figures?.textContent).toBe('CategoryCombatRAM6Upload time2 sDuration5 sTraceability30');
  });

  it('marks the line the iconic variant raises when the quickhack is iconic', async () => {
    const build = deckBuild();
    build.slotQuickhack(0, inventory.quickhack('overheat'));
    const { user } = await openTab('Cyberdeck', codec.encode(build));

    await user.click(tile(/^Quickhack slot 1: Overheat/));
    const lines = within(picker(/^Quickhacks for /))
      .getByRole('heading', { name: 'Effects at Iconic' })
      .nextElementSibling?.querySelectorAll('li');

    expect([...(lines ?? [])].filter((line) => line.textContent.startsWith('Iconic'))).toHaveLength(
      1,
    );
    expect(lines?.[4]).toHaveTextContent('IconicHits on the target add Thermal damage worth 20%');
  });

  it("shows the deck's RAM at its tier on the Operating System card", async () => {
    await openTab('Cyberdeck', codec.encode(deckBuild()));

    expect(screen.getByRole('region', { name: 'Operating System' })).toHaveTextContent('Max RAM 9');
  });

  it('marks a quickhack slotted already with the slot it is in', async () => {
    const build = deckBuild();
    build.slotQuickhack(0, inventory.quickhack('overheat'));
    const { user } = await openTab('Cyberdeck', codec.encode(build));

    await user.click(tile(/^Quickhack slot 3: empty/));
    const overheat = within(picker(/^Quickhacks for /)).getByRole('button', { name: /^Overheat/ });

    expect(overheat).toHaveAttribute('aria-disabled', 'true');
    expect(overheat).toHaveTextContent('In slot 1');
  });

  it('narrows the quickhack list to the categories chosen and shows every quickhack once none is', async () => {
    const { user } = await openTab('Cyberdeck', codec.encode(deckBuild()));
    await user.click(tile(/^Quickhack slot 1: empty/));
    const names = (): (string | null)[] =>
      [...picker(/^Quickhacks for /).querySelectorAll('.inv-item-name')].map(
        (name) => name.textContent,
      );
    const all = names();

    const options = await filterOptions(user, 'Category');
    await toggleIn(user, 'Category', ['Covert', 'Combat']);
    const chosen = names();
    const summary = filterButton('Category').textContent;
    await toggleIn(user, 'Category', ['Covert', 'Combat']);

    expect(options).toEqual(['Combat', 'Control', 'Covert', 'Ultimate']);
    expect(summary).toBe('Combat, Covert');
    expect(chosen).toEqual(expect.arrayContaining(['Overheat', 'Contagion', 'Ping', 'Bait']));
    expect(chosen).not.toContain('Cyberware Malfunction');
    expect(chosen).not.toContain('Suicide');
    expect(chosen).toHaveLength(9);
    expect(names()).toEqual(all);
    expect(all).toHaveLength(inventory.quickhacks.length);
  });

  it('shows a weapon card on the Summary that opens the weapon popup on focus', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-2'), inventory.weapon('catahoula'));
    await openTab('Summary', codec.encode(build));
    const card = screen.getByRole('group', { name: /^Weapon 2: Catahoula$/ });

    act(() => {
      card.focus();
    });
    const popup = screen.getByRole('tooltip');

    expect(card).toHaveAttribute('tabindex', '0');
    expect(card).toHaveAttribute('aria-describedby', popup.id);
    expect(within(popup).getByRole('heading', { name: 'Catahoula' })).toBeInTheDocument();
    expect(within(popup).getByRole('list', { name: 'Iconic mod' })).toBeInTheDocument();
  });

  it('lists the quickhacks and the inventory on the Summary tab', async () => {
    const build = deckBuild();
    build.slotQuickhack(0, inventory.quickhack('overheat'));
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('m251s-ajax'));
    build.fitMod(inventory.weaponSlot('weapon-1'), 'mod-1', inventory.mod('big-mag'));
    const { user } = await openTab('Summary', codec.encode(build));
    const card = (name: string): HTMLElement => screen.getByRole('group', { name });

    const hack = card('Quickhack slot 1: Overheat Iconic');

    expect(
      within(screen.getByRole('list', { name: 'Quickhack slots' })).getAllByRole('group'),
    ).toHaveLength(build.quickhackSlots());
    expect(hack).toHaveTextContent(/^Overheat\d+ RAM$/);
    expect(hack.querySelector('.slot-tile.iconic')).not.toBeNull();
    expect(card('Quickhack slot 2: empty').textContent).toBe('');
    expect(card('Weapon 1: M251s Ajax')).toHaveTextContent('M251s AjaxAssault rifle · Power');
    expect(
      within(screen.getByRole('list', { name: 'Mods on M251s Ajax' })).getAllByRole('group'),
    ).toEqual([card('Mod 1: Big Mag')]);
    expect(screen.getAllByText('Empty')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Edit inventory' }));
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveAttribute('aria-selected', 'true');
  });

  it('lists the scope and muzzle built into a weapon under it on the summary', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('rook'));
    await openTab('Summary', codec.encode(build));

    const mods = within(screen.getByRole('list', { name: 'Mods on Rook' })).getAllByRole('group');

    expect(mods.map((mod) => mod.textContent)).toEqual([
      'Mk.2x GrandstandScope \u00b7 Built in',
      'XC-10 StrixMuzzle \u00b7 Built in',
    ]);
  });
});
