import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import { App } from './app';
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

const decoded = (code: string | null | undefined): Build | null =>
  code ? codec.decode(code) : null;

const deckBuild = (): Build => {
  const build = new Build(catalog);
  build.install(
    catalog.cyberware.slot('operating-system-1'),
    catalog.cyberware.item('arasaka-shadow'),
  );
  return build;
};

describe('App inventory', () => {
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
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Weapon class' }),
      'assault-rifle',
    );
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

  it('filters the weapon list by gun type together with the class and the search', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const list = picker(/^Weapons for Weapon 1/);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Weapon class' }), 'pistol');
    const type = screen.getByRole('combobox', { name: 'Weapon type' });
    const options = within(type)
      .getAllByRole('option')
      .map((option) => option.textContent);
    await user.selectOptions(type, 'smart');
    const smartPistols = [/^A-22B Chao/, /^Crimestopper/, /^3516/, /^Catahoula/].map(
      (name) => within(list).queryByRole('button', { name }) !== null,
    );
    await user.type(screen.getByRole('searchbox', { name: 'Search weapons' }), 'crime');

    expect(options).toEqual(['All types', 'Power', 'Smart', 'Tech']);
    expect(smartPistols).toEqual([true, true, false, false]);
    expect(within(list).queryByRole('button', { name: /^A-22B Chao/ })).toBeNull();
    expect(within(list).getByRole('button', { name: /^Crimestopper/ })).toBeInTheDocument();
  });

  it('offers only the types the class has and hides the type filter when that leaves no choice', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const classSelect = screen.getByRole('combobox', { name: 'Weapon class' });
    const typeOptions = (): (string | null)[] =>
      within(screen.getByRole('combobox', { name: 'Weapon type' }))
        .getAllByRole('option')
        .map((option) => option.textContent);

    await user.selectOptions(classSelect, 'revolver');
    const revolverTypes = typeOptions();
    await user.selectOptions(classSelect, 'hmg');
    const hmgFilter = screen.queryByRole('combobox', { name: 'Weapon type' });
    await user.selectOptions(classSelect, 'blade');

    expect(revolverTypes).toEqual(['All types', 'Power', 'Tech']);
    expect(hmgFilter).toBeNull();
    expect(screen.queryByRole('combobox', { name: 'Weapon type' })).toBeNull();
  });

  it('drops the gun type when a melee group is chosen', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const classSelect = screen.getByRole('combobox', { name: 'Weapon class' });
    await user.selectOptions(classSelect, 'pistol');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Weapon type' }), 'tech');

    await user.selectOptions(classSelect, 'blade');

    expect(
      within(picker(/^Weapons for Weapon 1/)).getByRole('button', { name: /^Byakko/ }),
    ).toBeInTheDocument();
  });

  it('groups the melee weapons as Blade, Blunt and Throwable, as the wiki does', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const classSelect = screen.getByRole('combobox', { name: 'Weapon class' });
    const group = (label: string): (string | null)[] =>
      within(within(classSelect).getByRole('group', { name: label }))
        .getAllByRole('option')
        .map((option) => option.textContent);

    await user.selectOptions(classSelect, 'throwable');
    const list = picker(/^Weapons for Weapon 1/);
    const thrown = [/^Fang/, /^Tomahawk/, /^Katana/].map(
      (name) => within(list).queryByRole('button', { name }) !== null,
    );

    expect(group('Melee')).toEqual(['Blade', 'Blunt', 'Throwable']);
    expect(group('Ranged')).toHaveLength(9);
    expect(thrown).toEqual([true, true, false]);
  });

  it('filters the weapon list to the iconic or the regular weapons', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const list = picker(/^Weapons for Weapon 1/);
    const iconic = screen.getByRole('combobox', { name: 'Iconic' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Weapon class' }), 'pistol');
    const shown = (): boolean[] =>
      [/^A-22B Chao/, /^Crimestopper/].map(
        (name) => within(list).queryByRole('button', { name }) !== null,
      );

    const both = shown();
    await user.selectOptions(iconic, 'iconic');
    const iconicOnly = shown();
    await user.selectOptions(iconic, 'regular');
    const regularOnly = shown();

    expect(both).toEqual([true, true]);
    expect(iconicOnly).toEqual([false, true]);
    expect(regularOnly).toEqual([true, false]);
  });

  it('names the class of an iconic weapon in the list and marks it Iconic under its name', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const list = picker(/^Weapons for Weapon 1/);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Weapon class' }), 'pistol');

    const crimestopper = within(list).getByRole('button', { name: /^Crimestopper/ });
    const chao = within(list).getByRole('button', { name: /^A-22B Chao/ });

    expect(crimestopper.querySelector('.inv-item-note')).toHaveTextContent('Pistol');
    expect(crimestopper.querySelector('.inv-item-iconic')).toHaveTextContent('Iconic');
    expect(chao.querySelector('.inv-item-note')).toHaveTextContent('Pistol');
    expect(chao.querySelector('.inv-item-iconic')).toBeNull();
  });

  it('shows the card of a weapon hovered in the weapon list beside it, with no details panel under the list', async () => {
    const { user } = await openTab('Inventory');
    await user.click(tile(/^Weapon 1: empty/));
    const list = picker(/^Weapons for Weapon 1/);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Weapon class' }), 'pistol');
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

    expect(within(detail).getByText('Hansen Armory', { exact: false })).toBeInTheDocument();
    expect(within(detail).getByText('Charge time').nextElementSibling).toHaveTextContent('1 s');
    expect(within(detail).getByText('Armor penetration').nextElementSibling).toHaveTextContent(
      '+75%',
    );
    expect(list('Iconic mod')).toHaveLength(2);
    expect(list('Iconic mod')[0]).toContain('+4% Movement Speed');
    expect(list('Intrinsic mod')).toEqual(['Fires in full auto when fully charged.']);
    expect(list('Notes')).toEqual(['BARGHEST family weapons get +25% Armor Penetration.']);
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

  it('shows no iconic mod block for a weapon that has none', async () => {
    const build = new Build(catalog);
    build.equipWeapon(inventory.weaponSlot('weapon-1'), inventory.weapon('katana'));
    await openTab('Inventory', codec.encode(build));

    const detail = screen.getByRole('region', { name: 'Weapon 1 detail' });

    expect(within(detail).queryByRole('list', { name: 'Iconic mod' })).toBeNull();
    expect(within(detail).getByRole('list', { name: 'Notes' })).toBeInTheDocument();
  });

  it('shows a mod at its top tier only, without writing the tier', async () => {
    const build = new Build(catalog);
    const slot = inventory.weaponSlot('weapon-1');
    build.equipWeapon(slot, inventory.weapon('m251s-ajax'));
    const { user } = await openTab('Inventory', codec.encode(build));

    await user.click(tile(/^Scope: empty/));
    const mods = picker(/^Mods for /);
    await user.hover(within(mods).getByRole('button', { name: /^Jue/ }));
    const details = within(mods).getByText('What it does').closest('.inv-mod');
    if (!(details instanceof HTMLElement)) throw new Error('No mod details');

    expect(details).toHaveTextContent('Zoom +1.3');
    expect(details).toHaveTextContent('Long scope');
    expect(details).not.toHaveTextContent('T5');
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
    expect(detail).toHaveTextContent('Installed on');
  });

  it('equips both quick access items, and a reload of the link restores them', async () => {
    const { user, shown } = await openTab('Inventory');

    await user.click(tile(/^Health item: empty/));
    await user.click(
      within(picker(/^Items for Health item/)).getByRole('button', { name: /^MaxDoc/ }),
    );
    await user.click(tile(/^Grenade: empty/));
    await user.click(
      within(picker(/^Items for Grenade/)).getByRole('button', { name: /^F-GX Frag Grenade/ }),
    );
    await user.click(
      within(screen.getByRole('group', { name: 'F-GX Frag Grenade tier' })).getByRole('button', {
        name: 'T3',
      }),
    );

    const restored = decoded(shown.at(-1));
    expect(restored?.quickItem(inventory.quickAccessSlot('health'))?.item.id).toBe('maxdoc');
    expect(restored?.quickItem(inventory.quickAccessSlot('grenade'))).toMatchObject({
      item: { id: 'f-gx-frag-grenade' },
      tier: '3',
    });
  });

  it('shows the grenade slot taken while Optical Camo is installed', async () => {
    const build = new Build(catalog);
    build.install(
      catalog.cyberware.slot('integumentary-system-1'),
      catalog.cyberware.item('optical-camo'),
    );
    await openTab('Inventory', codec.encode(build));

    expect(tile(/^Grenade:/)).toHaveAccessibleName('Grenade: Optical Camo takes the slot');
  });
});

describe('App cyberdeck', () => {
  it('greys out the Cyberdeck tab and Edit quickhacks without a cyberdeck and says why', async () => {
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
    expect(screen.getByRole('button', { name: 'Edit quickhacks' })).toBeDisabled();
  });

  it('passes over the greyed-out Cyberdeck tab with the arrow keys', async () => {
    const { user } = await openTab('Cyberware');

    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveFocus();
  });

  it('opens the Cyberdeck tab from Edit quickhacks on the Summary with a cyberdeck', async () => {
    const { user } = await openTab('Summary', codec.encode(deckBuild()));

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
      name: 'What it does at T3',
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
      .getByRole('heading', { name: 'What it does at Iconic' })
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

    expect(card('Quickhack slot 1: Overheat Iconic')).toHaveTextContent('Slot 1');
    expect(card('Weapon 1: M251s Ajax')).toHaveTextContent('M251s AjaxAssault rifle · Power');
    expect(
      within(screen.getByRole('list', { name: 'Mods on M251s Ajax' })).getAllByRole('group'),
    ).toEqual([card('Mod 1: Big Mag')]);
    expect(screen.getAllByText('Empty')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Edit inventory' }));
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveAttribute('aria-selected', 'true');
  });
});
