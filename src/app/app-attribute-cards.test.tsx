import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createBuildCodec } from '../build/build-code';
import { createGameCatalog } from '../catalog/game-catalog';
import { App } from './app';
import type { BuildAddress } from './build-address';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

// Opens the planner on its attribute screen with an empty build, the address bar kept in memory.
const openPlanner = (): UserEvent => {
  const user = userEvent.setup();
  const address: BuildAddress = {
    code: () => '',
    linkTo: (shared) => `https://planner.test/${shared === null ? '' : `?build=${shared}`}`,
    show: () => undefined,
  };
  render(<App catalog={catalog} codec={codec} address={address} />);
  return user;
};

const attributeCard = (name: string): HTMLElement =>
  screen.getByRole('button', { name: `Open the ${name} tree` });

const painkiller = (): HTMLElement | null => screen.queryByRole('button', { name: /^Painkiller,/ });

describe('App attribute cards', () => {
  it('shows the Body card with its summary and what a point adds when the pointer rests on it', async () => {
    const user = openPlanner();
    const body = attributeCard('Body');

    await user.hover(body);

    const card = screen.getByRole('tooltip');
    expect(within(card).getByRole('heading', { name: 'Body' })).toBeInTheDocument();
    expect(card).toHaveTextContent('Physical strength and toughness.');
    expect(card).toHaveTextContent('+2 Max Health per attribute point.');
    expect(body).toHaveAttribute('aria-describedby', card.id);
  });

  it('shows the Intelligence card when the keyboard focus reaches it', () => {
    openPlanner();

    act(() => {
      attributeCard('Intelligence').focus();
    });

    const card = screen.getByRole('tooltip');
    expect(within(card).getByRole('heading', { name: 'Intelligence' })).toBeInTheDocument();
    expect(card).toHaveTextContent('+1 Max RAM per 4 attribute points.');
  });

  it('shows the Relic card with its summary and no line for a point, the Relic having no attribute', async () => {
    const user = openPlanner();

    await user.hover(attributeCard('Relic'));

    const card = screen.getByRole('tooltip');
    expect(card).toHaveTextContent('Phantom Liberty only.');
    expect(card).not.toHaveTextContent('attribute point');
  });

  it('still opens the tree on a click on an attribute card, and its card goes with the screen', async () => {
    const user = openPlanner();
    const before = painkiller();

    await user.click(attributeCard('Body'));

    expect(before).toBeNull();
    expect(painkiller()).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('opens the tree with a tap on a touch screen, without opening the card first', () => {
    openPlanner();
    const body = attributeCard('Body');

    fireEvent.pointerDown(body, { pointerType: 'touch' });
    act(() => {
      body.focus();
    });
    const cardBeforeClick = screen.queryByRole('tooltip');
    fireEvent.click(body);

    expect(cardBeforeClick).toBeNull();
    expect(painkiller()).toBeInTheDocument();
  });
});
