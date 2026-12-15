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

// Opens the planner on a tab with the build's code in the address, kept in memory.
const openTab = async (tab: string, build: Build): Promise<UserEvent> => {
  const user = userEvent.setup();
  const code = codec.encode(build);
  const address: BuildAddress = {
    code: () => code,
    linkTo: (shared) => `https://planner.test/${shared === null ? '' : `?build=${shared}`}`,
    show: () => undefined,
  };
  render(<App catalog={catalog} codec={codec} address={address} />);
  await user.click(screen.getByRole('tab', { name: tab }));
  return user;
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

describe('App quick access slot taken by cyberware', () => {
  it('shows the Projectile Launch System in the grenade slot with its name and picture', async () => {
    const build = withCyberware('arms-1', 'projectile-launch-system');

    await openTab('Inventory', build);
    const grenade = shownIn('Grenade');

    expect(grenade).toEqual({
      label: 'Grenade: Projectile Launch System takes the slot',
      picture: '/images/cyberware/projectile-launch-system.webp',
      caption: 'GrenadeProjectile Launch System',
      remove: null,
    });
  });

  it('shows Optical Camo in the grenade slot with its name and picture', async () => {
    const build = withCyberware('integumentary-system-1', 'optical-camo');

    await openTab('Inventory', build);
    const grenade = shownIn('Grenade');

    expect(grenade).toEqual({
      label: 'Grenade: Optical Camo takes the slot',
      picture: '/images/cyberware/optical-camo.webp',
      caption: 'GrenadeOptical Camo',
      remove: null,
    });
  });

  it('shows the Blood Pump in the health item slot and leaves the grenade slot empty', async () => {
    const build = withCyberware('circulatory-system-1', 'blood-pump');

    await openTab('Inventory', build);

    expect([shownIn('Health item'), shownIn('Grenade')]).toEqual([
      {
        label: 'Health item: Blood Pump takes the slot',
        picture: '/images/cyberware/blood-pump.webp',
        caption: 'Health itemBlood Pump',
        remove: null,
      },
      { label: 'Grenade: empty', picture: null, caption: 'GrenadeEmpty', remove: null },
    ]);
  });

  it("shows the taking cyberware's card while the pointer is on the slot", async () => {
    const user = await openTab('Inventory', withCyberware('circulatory-system-1', 'blood-pump'));

    await user.hover(tile(/^Health item:/));
    const card = screen.getByRole('tooltip');

    expect(within(card).getByRole('heading', { name: 'Blood Pump' })).toBeInTheDocument();
    expect(card).toHaveTextContent('Cyberware capacity');
  });

  it('opens the picker of a taken slot with every item refused and the reason beside it', async () => {
    const user = await openTab('Inventory', withCyberware('circulatory-system-1', 'blood-pump'));

    await user.click(tile(/^Health item:/));
    const entries = within(screen.getByRole('region', { name: /^Items for Health item/ }))
      .getAllByRole('button')
      .filter((entry) => entry.classList.contains('inv-item'));

    expect(
      entries.map((entry) => [entry.getAttribute('aria-disabled'), entry.textContent]),
    ).toEqual([
      ['true', expect.stringContaining('Blood Pump takes the slot')],
      ['true', expect.stringContaining('Blood Pump takes the slot')],
    ]);
  });

  it('shows both slots empty without cyberware that takes them', async () => {
    const build = withCyberware('circulatory-system-1', 'biomonitor');

    await openTab('Inventory', build);

    expect([shownIn('Health item'), shownIn('Grenade')]).toEqual([
      { label: 'Health item: empty', picture: null, caption: 'Health itemEmpty', remove: null },
      { label: 'Grenade: empty', picture: null, caption: 'GrenadeEmpty', remove: null },
    ]);
  });

  it('lists the taking cyberware in the quick access part of the Summary', async () => {
    const build = withCyberware('circulatory-system-1', 'blood-pump');
    build.install(
      catalog.cyberware.slot('arms-1'),
      catalog.cyberware.item('projectile-launch-system'),
    );

    await openTab('Summary', build);
    const entry = (name: string): HTMLElement => screen.getByRole('group', { name });

    expect([
      entry('Health item: Blood Pump').querySelector('img')?.getAttribute('src')?.split('?')[0],
      entry('Grenade: Projectile Launch System').textContent,
    ]).toEqual(['/images/cyberware/blood-pump.webp', 'Projectile Launch SystemGrenade']);
  });
});
