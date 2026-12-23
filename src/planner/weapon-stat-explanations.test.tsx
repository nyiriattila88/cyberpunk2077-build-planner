import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { usePopup } from './popup';
import { WEAPON_STAT_EXPLANATIONS } from './weapon-stat-explanations';
import { WeaponStatBars } from './weapon-stat-bars';
import { weaponStats } from './weapon-stats';

const { weapons, weapon } = createGameCatalog().inventory;
const bars = <WeaponStatBars weapon={weapon('catahoula')} weapons={weapons} />;
const row = (label: string): HTMLElement => {
  const found = screen.getAllByRole('listitem').find((each) => within(each).queryByText(label));
  if (found === undefined) throw new Error(`No row ${label}`);
  return found;
};

// A weapon's hover card, which holds its bars.
function HoverCard() {
  const { trigger, popup } = usePopup(() => bars);
  return (
    <>
      <button {...trigger} type="button">
        Catahoula
      </button>
      {popup}
    </>
  );
}

describe('weapon stat explanations', () => {
  it('says what a number means on a card when its row is pointed at', () => {
    render(bars);

    fireEvent.pointerEnter(row('Headshot damage'), { pointerType: 'mouse' });

    const card = screen.getByRole('tooltip');
    expect(within(card).getByRole('heading')).toHaveTextContent('Headshot damage');
    expect(card).toHaveTextContent(WEAPON_STAT_EXPLANATIONS.headshotMultiplier);
    expect(row('Headshot damage')).toHaveAttribute('aria-describedby', card.id);
  });

  it('opens it for the keyboard on every number of the weapon', () => {
    render(bars);
    const stats = weaponStats(weapon('catahoula')).filter(({ amount }) => amount !== 0);

    const shown = stats.map(({ key, label }) => {
      act(() => {
        row(label).focus();
      });
      return [key, screen.getByRole('tooltip').querySelector('p')?.textContent];
    });

    expect(stats.length).toBeGreaterThan(5);
    expect(shown).toEqual(stats.map(({ key }) => [key, WEAPON_STAT_EXPLANATIONS[key]]));
  });

  it('opens none from the bars of a hover card, which take no tab stop either', () => {
    render(<HoverCard />);
    fireEvent.pointerEnter(screen.getByRole('button'), { pointerType: 'mouse' });

    fireEvent.pointerEnter(row('Headshot damage'), { pointerType: 'mouse' });

    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(row('Headshot damage')).not.toHaveAttribute('tabindex');
  });

  it('explains each number once, in a full sentence', () => {
    const texts = Object.values(WEAPON_STAT_EXPLANATIONS);

    expect(new Set(texts).size).toBe(texts.length);
    expect(texts.filter((text) => !/^[A-Z].*\.$/.test(text))).toEqual([]);
  });
});
