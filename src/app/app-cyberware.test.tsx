import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { maxedBuild, maxWithParents, raiseTo } from '../build/build-fixtures';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import { ATTRIBUTE_RANGE } from '../data/character';
import { App } from './app';
import { pickUp, takesDrop } from './drag-onto';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

type Planner = {
  readonly user: UserEvent;
  readonly shown: readonly (string | null)[];
};

// Opens the planner on the Cyberware tab, with the address bar kept in memory.
const openCyberware = async (code = ''): Promise<Planner> => {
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
  await user.click(screen.getByRole('tab', { name: 'Cyberware' }));
  return { user, shown };
};

const slotButton = (name: RegExp): HTMLElement => screen.getByRole('button', { name });

const picker = (): HTMLElement => screen.getByRole('region', { name: /^Cyberware for / });

const decoded = (code: string | null | undefined) => (code ? codec.decode(code) : null);

// Technical Ability as high as the points go, Built Different and Cellular Adapter.
const adapterBuild = (): Build => {
  const build = new Build(catalog);
  raiseTo(build, 'technical-ability', ATTRIBUTE_RANGE.max);
  maxWithParents(build, catalog.perk('built-different'));
  build.install(
    catalog.cyberware.slot('integumentary-system-1'),
    catalog.cyberware.item('cellular-adapter'),
  );
  return build;
};

// True when the first element comes before the second in the page.
const comesBefore = (first: Element, second: Element): boolean =>
  (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe('App cyberware', () => {
  it('installs an item at its highest tier from the slot it opens, and writes it into the link', async () => {
    const { user, shown } = await openCyberware();

    await user.click(slotButton(/^Nervous System slot 1: empty/));
    await user.click(within(picker()).getByRole('button', { name: /^Kerenzikov/ }));

    expect(slotButton(/^Nervous System slot 1: Kerenzikov$/)).toBeInTheDocument();
    expect(decoded(shown.at(-1))?.installed(catalog.cyberware.slot('nervous-system-1'))).toEqual({
      item: catalog.cyberware.item('kerenzikov'),
      tier: 'T5++',
    });
  });

  it('takes the item out with a second click in the list and with the control on the slot', async () => {
    const { user } = await openCyberware();
    await user.click(slotButton(/^Arms: empty/));
    await user.click(within(picker()).getByRole('button', { name: /^Mantis Blades/ }));

    await user.click(within(picker()).getByRole('button', { name: /^Mantis Blades/ }));
    const afterSecondClick = screen.queryByRole('button', { name: /^Arms: Mantis Blades/ });
    await user.click(within(picker()).getByRole('button', { name: /^Gorilla Arms/ }));
    await user.click(screen.getByRole('button', { name: 'Remove Gorilla Arms from Arms' }));

    expect(afterSecondClick).not.toBeInTheDocument();
    expect(slotButton(/^Arms: empty/)).toBeInTheDocument();
  });

  it('offers no tier to choose for an installed item, which stays at its top tier', async () => {
    const { user, shown } = await openCyberware();
    await user.click(slotButton(/^Nervous System slot 1: empty/));

    await user.click(within(picker()).getByRole('button', { name: /^Kerenzikov/ }));

    expect(screen.queryByRole('group', { name: /tier$/ })).not.toBeInTheDocument();
    expect(decoded(shown.at(-1))?.installed(catalog.cyberware.slot('nervous-system-1'))?.tier).toBe(
      'T5++',
    );
  });

  it('narrows the items of a slot to the attributes chosen in the attunement filter', async () => {
    const { user } = await openCyberware();
    await user.click(slotButton(/^Nervous System slot 1: empty/));
    const filter = within(picker()).getByRole('button', { name: /^Attunement:/ });
    const unfiltered = filter.textContent;
    await user.click(filter);
    const list = screen.getByRole('dialog', { name: 'Attunement' });
    const offered = within(list)
      .getAllByRole('checkbox')
      .map((box) => box.closest('label')?.textContent);

    await user.click(within(list).getByRole('checkbox', { name: 'Reflexes' }));
    await user.keyboard('{Escape}');

    expect(unfiltered).toBe('All attunements');
    expect(offered).toEqual(['Reflexes', 'Cool']);
    expect(picker()).toBeInTheDocument();
    expect(
      [...picker().querySelectorAll('.cw-item-name')].map((name) => name.firstChild?.textContent),
    ).toEqual(['Adreno-trigger', 'Kerenzikov', 'NeoFiber', 'Stabber']);
  });

  it('closes the list with Escape and puts the focus back on the slot', async () => {
    const { user } = await openCyberware();
    await user.click(slotButton(/^Legs: empty/));
    await user.click(within(picker()).getByRole('searchbox'));

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('region', { name: /^Cyberware for / })).not.toBeInTheDocument();
    expect(slotButton(/^Legs: empty/)).toHaveFocus();
  });

  it('shows why a locked slot is locked and opens no list for it', async () => {
    const { user } = await openCyberware();
    const locked = slotButton(/^Hands slot 2: locked/);

    await user.click(locked);

    expect(locked).toHaveAttribute('aria-disabled', 'true');
    expect(locked).toHaveAccessibleName('Hands slot 2: locked, needs Ambidextrous');
    expect(screen.getByRole('region', { name: 'Hands' })).toHaveTextContent('Needs Ambidextrous');
    expect(screen.queryByRole('region', { name: /^Cyberware for / })).not.toBeInTheDocument();
  });

  it('shows what an installed item does at its top tier', async () => {
    const build = new Build(catalog);
    const slot = catalog.cyberware.slot('frontal-cortex-1');
    build.install(slot, catalog.cyberware.item('bioconductor'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Frontal Cortex slot 1: Bioconductor$/));
    const heading = within(picker()).getByRole('heading', { name: 'Effects' });

    expect(heading.nextElementSibling).toHaveTextContent(
      'Quickhacks can crit, with +35% crit chance.',
    );
    expect(within(picker()).getByText('Cyberware capacity').nextElementSibling).toHaveTextContent(
      /^\d+$/,
    );
  });

  it('lists each bonus of a line on a point of its own under it, as the wiki does', async () => {
    const build = new Build(catalog);
    const slot = catalog.cyberware.slot('operating-system-1');
    build.install(slot, catalog.cyberware.item('militech-apogee'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Operating System: Militech Apogee/));
    const effects = picker().querySelector('.effect-lines');
    const active = [...(effects?.querySelectorAll(':scope > li') ?? [])].find((li) =>
      li.textContent.startsWith('While active:'),
    );
    const points = [...(active?.querySelectorAll('.effect-points > li') ?? [])].map(
      (li) => li.textContent,
    );

    expect(points).toEqual([
      'Time runs 85% slower for everyone but you',
      '+20% headshot damage',
      '+20% crit chance',
      '+20% crit damage',
    ]);
  });

  it('shows the capacity All Things Cyber leaves with the full cost beside it', async () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'technical-ability', ATTRIBUTE_RANGE.max);
    maxWithParents(build, catalog.perk('all-things-cyber'));
    build.install(catalog.cyberware.slot('skeleton-1'), catalog.cyberware.item('para-bellum'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Skeleton slot 1: Para Bellum$/));

    expect(within(picker()).getByText('Cyberware capacity').nextElementSibling).toHaveTextContent(
      /^20 \(25 without All Things Cyber\)$/,
    );
  });

  it("lists a regular installed item's Cyberware capacity above its Effects heading", async () => {
    const build = new Build(catalog);
    const slot = catalog.cyberware.slot('frontal-cortex-1');
    build.install(slot, catalog.cyberware.item('bioconductor'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Frontal Cortex slot 1: Bioconductor$/));
    const capacity = within(picker()).getByText('Cyberware capacity');
    const heading = within(picker()).getByRole('heading', { name: 'Effects' });

    expect(comesBefore(capacity, heading)).toBe(true);
  });

  it("lists an installed cyberdeck's numbers, Buffer size 4 last, above Effects that name no buffer", async () => {
    const build = new Build(catalog);
    const slot = catalog.cyberware.slot('operating-system-1');
    build.install(slot, catalog.cyberware.item('arasaka-shadow'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Operating System: Arasaka Shadow$/));
    const terms = Array.from(picker().querySelectorAll('.cw-details dt'));
    const heading = within(picker()).getByRole('heading', { name: 'Effects' });

    expect(terms.map((term) => term.textContent)).toEqual([
      'Cyberware capacity',
      'Quickhack slots',
      'RAM',
      'Buffer size',
    ]);
    expect(terms.at(-1)?.nextElementSibling).toHaveTextContent(/^4$/);
    expect(terms.every((term) => comesBefore(term, heading))).toBe(true);
    expect(heading.nextElementSibling).toHaveTextContent('Quickhacks enemies and devices');
    expect(heading.nextElementSibling).not.toHaveTextContent('Breach Protocol buffer');
  });

  it('marks an iconic item in the list, on its gold slot and in its details, and no other', async () => {
    const build = new Build(catalog);
    const slot = catalog.cyberware.slot('integumentary-system-1');
    build.install(slot, catalog.cyberware.item('chitin'));
    build.install(catalog.cyberware.slot('frontal-cortex-1'), catalog.cyberware.item('ex-disk'));
    const { user } = await openCyberware(codec.encode(build));

    const tile = slotButton(/^Integumentary System slot 1: Chitin, Iconic$/);
    expect(tile.closest('.slot-tile')).toHaveClass('iconic');
    expect(slotButton(/^Frontal Cortex slot 1: Ex-Disk$/).closest('.slot-tile')).not.toHaveClass(
      'iconic',
    );
    await user.click(tile);
    const chitin = within(picker()).getByRole('button', { name: /^Chitin/ });
    const countershell = within(picker()).getByRole('button', { name: /^Countershell/ });

    expect(chitin).toHaveTextContent('Iconic');
    expect(picker().querySelector('.cw-iconic')).toHaveTextContent('Iconic');
    expect(countershell).not.toHaveTextContent('Iconic');
  });

  it('shows an attuned item with its attribute icon, name and what each point adds', async () => {
    const build = new Build(catalog);
    const slot = catalog.cyberware.slot('frontal-cortex-1');
    build.install(slot, catalog.cyberware.item('camillo-ram-manager'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Frontal Cortex slot 1: Camillo RAM Manager/));
    const attunement = picker().querySelector('.cw-attunement');

    expect(attunement).toHaveTextContent(
      'Intelligence Attuned-2 s cooldown of this cyberware per attribute point',
    );
    expect(attunement?.querySelector('img')?.getAttribute('src')).toMatch(
      /images\/attributes\/intelligence\.png(\?|$)/,
    );
  });

  it('shows each bonus of an attunement with several on a line of its own, and no effect line', async () => {
    const { user } = await openCyberware(codec.encode(adapterBuild()));

    await user.click(slotButton(/^Integumentary System slot 1: Cellular Adapter/));
    const attunement = picker().querySelector('.cw-attunement');

    expect(attunement).toHaveTextContent(
      'Technical Ability Attuned' +
        '+1% explosion resistance per attribute point' +
        '+0.5% tech weapon damage per attribute point' +
        '+0.5% health item recharge speed per attribute point' +
        '+0.5% grenade recharge speed per attribute point',
    );
    expect(attunement?.querySelectorAll('br')).toHaveLength(4);
    expect(picker()).not.toHaveTextContent('Each Technical Ability point:');
  });

  it('sums the attunements of the installed items under their attribute and follows a raised attribute', async () => {
    const build = new Build(catalog);
    build.install(catalog.cyberware.slot('nervous-system-1'), catalog.cyberware.item('kerenzikov'));
    build.install(catalog.cyberware.slot('legs-1'), catalog.cyberware.item('reinforced-tendons'));
    const { user } = await openCyberware(codec.encode(build));
    const summary = (): HTMLElement => screen.getByRole('region', { name: 'Attunements' });
    const lines = (group: string): (string | null)[] =>
      within(within(summary()).getByRole('region', { name: group }))
        .getAllByRole('listitem')
        .map((line) => line.textContent);
    const reflexes = lines('Reflexes');
    const total = lines('Total');

    await user.click(screen.getByRole('tab', { name: 'Attributes and Perks' }));
    await user.click(screen.getByRole('button', { name: 'Raise Reflexes' }));
    await user.click(screen.getByRole('tab', { name: 'Cyberware' }));

    expect(reflexes).toEqual([
      'Kerenzikov+0.3% crit chance',
      'Reinforced Tendons+0.3% crit chance',
    ]);
    expect(total).toEqual(['+0.6% crit chance']);
    expect(lines('Total')).toEqual(['+0.8% crit chance']);
  });

  it('names an item with several attunement bonuses once, each bonus under it, with no calculation', async () => {
    const build = adapterBuild();
    const points = build.attribute('technical-ability');
    await openCyberware(codec.encode(build));

    const technical = within(
      within(screen.getByRole('region', { name: 'Attunements' })).getByRole('region', {
        name: 'Technical Ability',
      }),
    ).getAllByRole('listitem');

    expect(technical.map((line) => line.textContent)).toEqual([
      'Cellular Adapter' +
        `+${points}% explosion resistance` +
        `+${points / 2}% tech weapon damage` +
        `+${points / 2}% health item recharge speed` +
        `+${points / 2}% grenade recharge speed`,
    ]);
    expect(technical[0]?.querySelectorAll('.cw-attunement-amount')).toHaveLength(4);
  });

  it("lists an item's own cooldown in the attunement total with the item's name", async () => {
    const build = new Build(catalog);
    build.install(catalog.cyberware.slot('nervous-system-1'), catalog.cyberware.item('kerenzikov'));
    build.install(
      catalog.cyberware.slot('frontal-cortex-1'),
      catalog.cyberware.item('camillo-ram-manager'),
    );
    await openCyberware(codec.encode(build));

    const summary = screen.getByRole('region', { name: 'Attunements' });
    const total = within(within(summary).getByRole('region', { name: 'Total' }))
      .getAllByRole('listitem')
      .map((line) => line.textContent);

    expect(total).toEqual([
      '-6 s cooldown of this cyberware Camillo RAM Manager',
      '+0.3% crit chance',
    ]);
  });

  it('says so in the attunement summary when no attuned cyberware is installed', async () => {
    await openCyberware();

    const summary = screen.getByRole('region', { name: 'Attunements' });

    expect(summary).toHaveTextContent('No attuned cyberware is installed.');
    expect(within(summary).queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('shows what an item in the list does at the tier an install gives it, with its armor there', async () => {
    const { user } = await openCyberware();
    await user.click(slotButton(/^Integumentary System slot 1: empty/));

    await user.hover(within(picker()).getByRole('button', { name: /^ProxiShield/ }));
    const heading = within(picker()).getByRole('heading', { name: 'Effects' });

    expect(heading.nextElementSibling).toHaveTextContent(
      'An enemy attacking from 3 m deals 20% less damage, fading to none at 6 m.',
    );
    expect(within(picker()).getByText('Armor').nextElementSibling).toHaveTextContent(
      String(catalog.cyberware.item('proxishield').armor?.at(-1)),
    );
  });

  it('marks the plain item of an installed iconic variant as one the game does not take beside it', async () => {
    const build = new Build(catalog);
    build.install(catalog.cyberware.slot('frontal-cortex-1'), catalog.cyberware.item('axolotl'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Frontal Cortex slot 2: empty/));
    const newton = within(picker()).getByRole('button', { name: /^Newton Module/ });

    expect(newton).toHaveAttribute('aria-disabled', 'true');
    expect(newton).toHaveTextContent('Not with Axolotl');
  });

  it('marks Militech Canto as one a playthrough gives in place of the Erebus the build holds', async () => {
    const build = new Build(catalog);
    build.equipWeapon(catalog.inventory.weaponSlot('weapon-1'), catalog.inventory.weapon('erebus'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Operating System: empty/));

    expect(within(picker()).getByRole('button', { name: /^Militech Canto/ })).toHaveTextContent(
      'Not with Erebus on Weapon 1',
    );
  });

  it('marks the smart link tattoos in the second Hands slot as ones the game does not take beside Smart Link', async () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'technical-ability', ATTRIBUTE_RANGE.max);
    maxWithParents(build, catalog.perk('ambidextrous'));
    build.install(catalog.cyberware.slot('hands-1'), catalog.cyberware.item('smart-link'));
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Hands slot 2: empty/));
    const tattoos = within(picker()).getAllByRole('button', { name: /^Tattoo: / });
    const coprocessor = within(picker()).getByRole('button', { name: /^Ballistic Coprocessor/ });

    expect(tattoos).toHaveLength(3);
    for (const tattoo of tattoos) {
      expect(tattoo).toHaveAttribute('aria-disabled', 'true');
      expect(tattoo).toHaveTextContent('Not with Smart Link');
    }
    expect(coprocessor).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('marks an item the capacity cannot take with how much is missing', async () => {
    const build = new Build(catalog);
    build.maxSkills();
    build.setShardCapacity(0);
    for (const [slot, item] of [
      ['frontal-cortex-1', 'axolotl'],
      ['frontal-cortex-2', 'cox-2-cybersomatic-optimizer'],
      ['frontal-cortex-3', 'quantum-tuner'],
      ['skeleton-1', 'epimorphic-skeleton'],
    ] as const) {
      build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(item));
    }
    const { user } = await openCyberware(codec.encode(build));

    await user.click(slotButton(/^Skeleton slot 2: empty/));
    const rareBird = within(picker()).getByRole('button', { name: /^Rara Avis/ });
    await user.click(rareBird);

    expect(rareBird).toHaveAttribute('aria-disabled', 'true');
    expect(rareBird).toHaveTextContent('12 capacity short');
    expect(screen.getByRole('meter', { name: 'Capacity used' })).toHaveAttribute(
      'aria-valuenow',
      '183',
    );
  });

  it('shows the Cyberware screen in small on the Summary tab and goes to it from there', async () => {
    const build = new Build(catalog);
    build.install(catalog.cyberware.slot('arms-1'), catalog.cyberware.item('monowire'));
    const { user } = await openCyberware(codec.encode(build));
    await user.click(screen.getByRole('tab', { name: 'Summary' }));
    const summary = within(screen.getByRole('region', { name: 'Summary' }));

    const monowire = summary.getByRole('group', { name: 'Arms: Monowire' });

    expect(summary.getByRole('group', { name: 'Arms' })).toContainElement(monowire);
    expect(monowire).not.toHaveTextContent('T5');
    expect(summary.getAllByRole('img', { name: /: (empty|locked)$/ })).toHaveLength(
      catalog.cyberware.slots.length - 1,
    );
    await user.click(screen.getByRole('button', { name: 'Edit cyberware' }));
    expect(screen.getByRole('tab', { name: 'Cyberware' })).toHaveAttribute('aria-selected', 'true');
  });
  it('moves an item to another slot of its system by dragging it, and writes a new code', async () => {
    const build = new Build(catalog);
    build.install(
      catalog.cyberware.slot('frontal-cortex-1'),
      catalog.cyberware.item('bioconductor'),
    );
    const { shown } = await openCyberware(codec.encode(build));

    const drop = pickUp(slotButton(/^Frontal Cortex slot 1: Bioconductor/));
    const targets = [
      takesDrop(slotButton(/^Frontal Cortex slot 3: empty/)),
      takesDrop(slotButton(/^Skeleton slot 1: empty/)),
    ];
    drop(slotButton(/^Frontal Cortex slot 3: empty/));

    expect(targets).toEqual([true, false]);
    expect(slotButton(/^Frontal Cortex slot 3: Bioconductor/)).toBeInTheDocument();
    const opened = decoded(shown.at(-1));
    expect(opened?.installed(catalog.cyberware.slot('frontal-cortex-3'))?.item.id).toBe(
      'bioconductor',
    );
    expect(opened?.installed(catalog.cyberware.slot('frontal-cortex-1'))).toBeNull();
  });
});
