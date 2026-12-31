import { render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Build } from '../build/build';
import { createBuildCodec } from '../build/build-code';
import { maxedBuild, maxWithParents, raiseTo } from '../build/build-fixtures';
import { createGameCatalog } from '../catalog/game-catalog';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

// A build with Edgerunner, 39 points over the capacity, or with nothing over it.
const edgerunner = ({ over }: { readonly over: boolean }): Build => {
  const build = maxedBuild(catalog);
  raiseTo(build, 'technical-ability', 20);
  maxWithParents(build, catalog.perk('edgerunner'));
  build.setShardCapacity(0);
  if (!over) return build;
  for (const [slot, item] of [
    ['operating-system-1', 'militech-apogee'],
    ['frontal-cortex-1', 'axolotl'],
    ['frontal-cortex-2', 'cox-2-cybersomatic-optimizer'],
    ['frontal-cortex-3', 'quantum-tuner'],
    ['skeleton-1', 'epimorphic-skeleton'],
    ['skeleton-2', 'rara-avis'],
  ] as const) {
    build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(item));
  }
  return build;
};

const openTab = async (name: string, build: Build): Promise<UserEvent> => {
  const address: BuildAddress = {
    code: () => codec.encode(build),
    linkTo: (code) => `https://planner.test/${code ?? ''}`,
    show: () => undefined,
  };
  render(<App catalog={catalog} codec={codec} address={address} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('tab', { name }));
  return user;
};

describe("Edgerunner's overrun", () => {
  it('shows beside the max health it costs how likely a kill is to start Fury', async () => {
    await openTab('Cyberware', edgerunner({ over: true }));

    const capacity = within(screen.getByRole('region', { name: 'Capacity' }));
    expect(capacity.getByText('39 over with Edgerunner: -19.5% max health')).toBeInTheDocument();
    expect(capacity.getByText('3.9% chance of Fury on each kill')).toBeInTheDocument();
  });

  it('says nothing of Fury while the cyberware fits the capacity', async () => {
    await openTab('Cyberware', edgerunner({ over: false }));

    const capacity = screen.getByRole('region', { name: 'Capacity' });
    expect(capacity).toHaveTextContent('left');
    expect(capacity).not.toHaveTextContent('Fury');
  });

  it("gives the chance on the Stats tab, in the health's row and in what waits for Fury", async () => {
    const user = await openTab('Stats', edgerunner({ over: true }));

    await user.click(screen.getByRole('button', { name: /^Health \d/ }));
    await user.click(screen.getByRole('button', { name: /^Crit Chance \d/ }));

    expect(
      screen.getByText(
        'Perk, 39 over capacity, -0.5% each, for a 3.9% chance of Fury on each kill',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('in Fury, a 3.9% chance on each kill')).toBeInTheDocument();
  });

  it("puts what the overrun comes to on the perk's card on the Summary", async () => {
    const user = await openTab('Summary', edgerunner({ over: true }));

    await user.hover(screen.getByRole('img', { name: /^Edgerunner/ }));

    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'Now 39 over capacity: -19.5% max health, 3.9% chance of Fury on each kill.',
    );
  });
});
