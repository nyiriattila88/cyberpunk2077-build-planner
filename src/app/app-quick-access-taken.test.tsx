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

// A new build with one cyberware item installed.
const withCyberware = (slot: SlotId, id: CyberwareId): Build => {
  const build = new Build(catalog);
  build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(id));
  return build;
};

const tile = (name: RegExp): HTMLElement => screen.getByRole('button', { name });

// What a quick access tile shows: its picture's path, its caption and whether it can be emptied.
const shownIn = (slot: string) => {
  const button = tile(new RegExp(`^${slot}:`));
  const place = button.closest('li');
  return {
    label: button.getAttribute('aria-label'),
    picture: place?.querySelector('img')?.getAttribute('src')?.split('?')[0] ?? null,
    caption: place?.querySelector('.inv-quick-caption')?.textContent ?? null,
    remove: within(place ?? document.body).queryByRole('button', { name: /^Remove / }),
  };
};

// The entries of a quick access slot's open picker.
const pickerEntries = (slot: string): HTMLElement[] =>
  within(screen.getByRole('region', { name: `Items for ${slot}` }))
    .getAllByRole('button')
    .filter((entry) => entry.classList.contains('inv-item'));

const entry = (slot: string, name: RegExp): HTMLElement =>
  within(screen.getByRole('region', { name: `Items for ${slot}` })).getByRole('button', { name });

describe('App quick access slot with installed cyberware', () => {
  it('shows the Projectile Launch System in the empty grenade slot with its name and picture', async () => {
    const build = withCyberware('arms-1', 'projectile-launch-system');

    await openTab('Inventory', build);
    const grenade = shownIn('Grenade');

    expect(grenade).toEqual({
      label: 'Grenade: Projectile Launch System, installed cyberware',
      picture: '/images/cyberware/projectile-launch-system.webp',
      caption: 'GrenadeProjectile Launch System',
      remove: null,
    });
  });

  it('shows Optical Camo in the empty grenade slot with its name and picture', async () => {
    const build = withCyberware('integumentary-system-1', 'optical-camo');

    await openTab('Inventory', build);
    const grenade = shownIn('Grenade');

    expect(grenade).toEqual({
      label: 'Grenade: Optical Camo, installed cyberware',
      picture: '/images/cyberware/optical-camo.webp',
      caption: 'GrenadeOptical Camo',
      remove: null,
    });
  });

  it('shows the Blood Pump in the empty health item slot and leaves the grenade slot empty', async () => {
    const build = withCyberware('circulatory-system-1', 'blood-pump');

    await openTab('Inventory', build);

    expect([shownIn('Health item'), shownIn('Grenade')]).toEqual([
      {
        label: 'Health item: Blood Pump, installed cyberware',
        picture: '/images/cyberware/blood-pump.webp',
        caption: 'Health itemBlood Pump',
        remove: null,
      },
      { label: 'Grenade: empty', picture: null, caption: 'GrenadeEmpty', remove: null },
    ]);
  });

  it("shows the installed cyberware's card while the pointer is on the slot", async () => {
    const { user } = await openTab(
      'Inventory',
      withCyberware('circulatory-system-1', 'blood-pump'),
    );

    await user.hover(tile(/^Health item:/));
    const card = screen.getByRole('tooltip');

    expect(within(card).getByRole('heading', { name: 'Blood Pump' })).toBeInTheDocument();
    expect(card).toHaveTextContent('Cyberware capacity');
  });

  it('lists the Blood Pump first in the health item picker, shown, then every item free to pick', async () => {
    const { user } = await openTab(
      'Inventory',
      withCyberware('circulatory-system-1', 'blood-pump'),
    );

    await user.click(tile(/^Health item:/));
    const entries = pickerEntries('Health item');

    expect(
      entries.map((each) => [
        each.textContent,
        each.getAttribute('aria-pressed'),
        each.getAttribute('aria-disabled'),
      ]),
    ).toEqual([
      ['Blood PumpInstalled cyberware', 'true', 'false'],
      ['MaxDocT5+', 'false', 'false'],
      ['Bounce BackT5++', 'false', 'false'],
    ]);
  });

  it('puts a grenade over the installed launcher, and a reload of the link keeps the grenade', async () => {
    const { user, shown } = await openTab(
      'Inventory',
      withCyberware('arms-1', 'projectile-launch-system'),
    );

    await user.click(tile(/^Grenade:/));
    await user.click(entry('Grenade', /^F-GX Frag Grenade/));
    const grenade = shownIn('Grenade');

    expect([grenade.label, grenade.picture, grenade.remove !== null]).toEqual([
      'Grenade: F-GX Frag Grenade T5+',
      '/images/items/f-gx-frag-grenade.webp',
      true,
    ]);
    const restored = codec.decode(shown.at(-1) ?? '');
    expect(restored?.quickItem(catalog.inventory.quickAccessSlot('grenade'))?.item.id).toBe(
      'f-gx-frag-grenade',
    );
  });

  it('puts the launcher back in place of the grenade when it is picked in the list', async () => {
    const build = withCyberware('arms-1', 'projectile-launch-system');
    const grenadeSlot = catalog.inventory.quickAccessSlot('grenade');
    const frag = grenadeSlot.items.find((each) => each.id === 'f-gx-frag-grenade');
    if (frag !== undefined) build.equipQuickItem(grenadeSlot, frag);
    const { user } = await openTab('Inventory', build);

    await user.click(tile(/^Grenade:/));
    await user.click(entry('Grenade', /^Projectile Launch System/));

    expect(shownIn('Grenade')).toMatchObject({
      label: 'Grenade: Projectile Launch System, installed cyberware',
      remove: null,
    });
  });

  it('shows the chosen launcher over Optical Camo, and a reload of the link keeps it', async () => {
    const build = withCyberware('integumentary-system-1', 'optical-camo');
    build.install(
      catalog.cyberware.slot('arms-1'),
      catalog.cyberware.item('projectile-launch-system'),
    );
    const { user, shown } = await openTab('Inventory', build);

    await user.click(tile(/^Grenade:/));
    await user.click(entry('Grenade', /^Projectile Launch System/));

    expect(shownIn('Grenade').label).toBe('Grenade: Projectile Launch System, installed cyberware');
    const restored = codec.decode(shown.at(-1) ?? '');
    expect(restored?.quickSlotTaker(catalog.inventory.quickAccessSlot('grenade'))?.item.id).toBe(
      'projectile-launch-system',
    );
  });

  it('returns the grenade slot to the launcher when the grenade is removed', async () => {
    const build = withCyberware('arms-1', 'projectile-launch-system');
    const grenadeSlot = catalog.inventory.quickAccessSlot('grenade');
    const frag = grenadeSlot.items.find((each) => each.id === 'f-gx-frag-grenade');
    if (frag !== undefined) build.equipQuickItem(grenadeSlot, frag);
    const { user } = await openTab('Inventory', build);

    await user.click(screen.getByRole('button', { name: 'Remove F-GX Frag Grenade from Grenade' }));

    expect(shownIn('Grenade')).toMatchObject({
      label: 'Grenade: Projectile Launch System, installed cyberware',
      remove: null,
    });
  });

  it('shows both slots empty without cyberware that they hold', async () => {
    const build = withCyberware('circulatory-system-1', 'biomonitor');

    await openTab('Inventory', build);

    expect([shownIn('Health item'), shownIn('Grenade')]).toEqual([
      { label: 'Health item: empty', picture: null, caption: 'Health itemEmpty', remove: null },
      { label: 'Grenade: empty', picture: null, caption: 'GrenadeEmpty', remove: null },
    ]);
  });

  it('lists the installed cyberware in the quick access part of the Summary', async () => {
    const build = withCyberware('circulatory-system-1', 'blood-pump');
    build.install(
      catalog.cyberware.slot('arms-1'),
      catalog.cyberware.item('projectile-launch-system'),
    );

    await openTab('Summary', build);
    const summaryEntry = (name: string): HTMLElement => screen.getByRole('group', { name });

    expect([
      summaryEntry('Health item: Blood Pump')
        .querySelector('img')
        ?.getAttribute('src')
        ?.split('?')[0],
      summaryEntry('Grenade: Projectile Launch System').textContent,
    ]).toEqual(['/images/cyberware/blood-pump.webp', 'Projectile Launch SystemGrenade']);
  });

  it('lists the item that is in place of the installed cyberware in the Summary', async () => {
    const build = withCyberware('circulatory-system-1', 'blood-pump');
    const health = catalog.inventory.quickAccessSlot('health');
    const maxdoc = health.items.find((each) => each.id === 'maxdoc');
    if (maxdoc !== undefined) build.equipQuickItem(health, maxdoc);

    await openTab('Summary', build);

    expect(screen.getByRole('group', { name: 'Health item: MaxDoc T5+' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Health item: Blood Pump' })).toBeNull();
  });
});
