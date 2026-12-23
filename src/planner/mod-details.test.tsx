import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { ModDetails } from './mod-details';

const { inventory } = createGameCatalog();

const RANGE = /\d\s+to\s+[-+]?\d/;

const lineTexts = (): (string | null)[] =>
  within(screen.getByRole('list'))
    .getAllByRole('listitem')
    .map((line) => line.textContent);

describe('ModDetails', () => {
  it('shows Jue with its top tier and the numbers it has there', () => {
    const { container } = render(<ModDetails mod={inventory.mod('jue')} />);

    expect(screen.getByText('Effects')).toBeDefined();
    expect(container.querySelector('.hint')).toHaveTextContent('Tier 5 · Long scope');
    expect(lineTexts()).toEqual(['Zoom +1.3', 'Effective range +60%', 'Aim-down-sights time -10%']);
  });

  it('names tier 4 on a mod that comes no higher, in the colour of its tile', () => {
    render(<ModDetails mod={inventory.mod('os-1-gimleteye')} />);

    expect(screen.getByText('Tier 4')).toHaveClass('epic');
  });

  it('names a tier on every mod', () => {
    const without = inventory.mods.flatMap((mod) => {
      const { unmount } = render(<ModDetails mod={mod} />);
      const named = screen.queryByText(/^Tier [45]$/) !== null;
      unmount();
      return named ? [] : [mod.id];
    });

    expect(without).toEqual([]);
  });

  it('shows the lines of an iconic mod and marks it Iconic', () => {
    const { container } = render(<ModDetails mod={inventory.mod('wallpuncher')} />);

    expect(screen.getByText('Effects')).toBeDefined();
    expect(container.querySelector('.hint')).toHaveTextContent(/^Tier 5 · .* · Iconic/);
    expect(lineTexts()).toEqual([
      'Charges to 200% in the time a normal full charge takes',
      'Armor penetration +100%',
      'No penalty for shooting through cover',
    ]);
  });

  it('shows no mod with a range between two numbers or a row for a lower tier', () => {
    const wrong = inventory.mods.flatMap((mod) => {
      const { container, unmount } = render(<ModDetails mod={mod} />);
      const text = container.textContent;
      const rows = container.querySelectorAll('.mod-tier').length;
      unmount();
      return RANGE.test(text) || rows > 0 ? [mod.id] : [];
    });

    expect(wrong).toEqual([]);
  });
});
