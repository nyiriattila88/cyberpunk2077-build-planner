import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { MOD_TIERS } from '../data/weapon-mods';
import { ModDetails } from './mod-details';

const { inventory } = createGameCatalog();

const RANGE = /\d\s+to\s+[-+]?\d/;

const rowTexts = (): string[] =>
  screen
    .getAllByRole('listitem')
    .flatMap((item) => (item.classList.contains('mod-tier') ? [item.textContent] : []));

describe('ModDetails', () => {
  it('shows a row for each tier of Jue with its own numbers and marks the weapon tier', () => {
    render(<ModDetails mod={inventory.mod('jue')} weaponTop="5" />);

    expect(rowTexts()).toEqual([
      'T4Zoom +1.1Effective range +50%Aim-down-sights time -15%',
      'T5this weaponZoom +1.3Effective range +60%Aim-down-sights time -10%',
    ]);
  });

  it('leaves out a tier the wiki skips and says when the weapon takes the mod at one', () => {
    render(<ModDetails mod={inventory.mod('os-1-gimleteye')} weaponTop="2" />);

    expect(rowTexts().map((text) => text.slice(0, 2))).toEqual(['T1', 'T4']);
    expect(
      screen.getByText('This weapon takes it at T2, a tier the wiki gives no numbers for.'),
    ).toBeDefined();
  });

  it('shows the lines of an iconic mod without tier rows', () => {
    render(<ModDetails mod={inventory.mod('wallpuncher')} weaponTop={null} />);

    const lines = within(screen.getByRole('list')).getAllByRole('listitem');

    expect(lines.map((line) => line.textContent)).toEqual([
      'Charges to 200% in the time a normal full charge takes',
      'Armor penetration +100%',
      'No penalty for shooting through cover',
    ]);
  });

  it('shows no mod with a range between two numbers, whatever tier the weapon takes', () => {
    const ranged = inventory.mods.flatMap((mod) =>
      [null, ...MOD_TIERS].flatMap((weaponTop) => {
        const { container, unmount } = render(<ModDetails mod={mod} weaponTop={weaponTop} />);
        const text = container.textContent;
        unmount();
        return RANGE.test(text) ? [`${mod.id} ${weaponTop ?? 'none'}`] : [];
      }),
    );

    expect(ranged).toEqual([]);
  });
});
