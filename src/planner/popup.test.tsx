import { act, fireEvent, render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePopup } from './popup';

const card = (): string => 'Damage per hit 61';

// A read-only element, whose tap opens the popup.
function Weapon(): JSX.Element {
  const { trigger, popup } = usePopup(card);
  return (
    <>
      <button {...trigger} type="button">
        Catahoula
      </button>
      {popup}
    </>
  );
}

// An element with a click of its own.
function Slot({ onOpen }: { readonly onOpen: () => void }): JSX.Element {
  const { trigger, popup } = usePopup(card);
  return (
    <>
      <button {...trigger} type="button" onClick={onOpen}>
        Slot 1
      </button>
      {popup}
    </>
  );
}

const view = (onKeyDown = vi.fn()) =>
  render(
    <div onKeyDown={onKeyDown}>
      <Weapon />
      <button type="button">Elsewhere</button>
    </div>,
  );

const anchor = (): HTMLElement => screen.getByRole('button', { name: 'Catahoula' });

describe('Popup', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('opens on hover as a tooltip the element names as its description', () => {
    view();

    fireEvent.pointerEnter(anchor(), { pointerType: 'mouse' });

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Damage per hit 61');
    expect(anchor()).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('stays while the pointer crosses the gap onto it, and closes once it leaves both', () => {
    view();
    fireEvent.pointerEnter(anchor(), { pointerType: 'mouse' });

    fireEvent.pointerLeave(anchor(), { pointerType: 'mouse' });
    fireEvent.pointerEnter(screen.getByRole('tooltip'), { pointerType: 'mouse' });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    const kept = screen.queryByRole('tooltip');
    fireEvent.pointerLeave(screen.getByRole('tooltip'), { pointerType: 'mouse' });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(kept).not.toBeNull();
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(anchor()).not.toHaveAttribute('aria-describedby');
  });

  it('opens on keyboard focus and closes when the focus moves on, never taking the focus', () => {
    view();

    act(() => {
      anchor().focus();
    });
    const opened = screen.queryByRole('tooltip');
    const focused = document.activeElement;
    act(() => {
      screen.getByRole('button', { name: 'Elsewhere' }).focus();
    });

    expect(opened).not.toBeNull();
    expect(focused).toBe(anchor());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('opens no card on focus on a screen that cannot hover, where a tap alone opens it', () => {
    const query = window.matchMedia('(hover: none)');
    Object.defineProperty(query, 'matches', { value: true });
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    view();

    act(() => {
      anchor().focus();
    });

    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('closes on Escape and keeps that Escape from the list around it', () => {
    const onKeyDown = vi.fn();
    view(onKeyDown);
    act(() => {
      anchor().focus();
    });

    fireEvent.keyDown(anchor(), { key: 'Escape' });

    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(anchor());
  });

  it('opens on a tap on a touch screen and closes on the next tap', () => {
    view();

    fireEvent.pointerEnter(anchor(), { pointerType: 'touch' });
    fireEvent.pointerDown(anchor(), { pointerType: 'touch' });
    act(() => {
      anchor().focus();
    });
    const beforeTap = screen.queryByRole('tooltip');
    fireEvent.click(anchor());
    const afterTap = screen.queryByRole('tooltip');
    fireEvent.pointerDown(anchor(), { pointerType: 'touch' });
    fireEvent.click(anchor());

    expect(beforeTap).toBeNull();
    expect(afterTap).not.toBeNull();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('closes on a tap anywhere else', () => {
    view();
    fireEvent.pointerDown(anchor(), { pointerType: 'touch' });
    fireEvent.click(anchor());

    fireEvent.pointerDown(document.body, { pointerType: 'touch' });

    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('leaves a tap to the click of an element with an action of its own', () => {
    const onOpen = vi.fn();
    render(<Slot onOpen={onOpen} />);
    const slot = screen.getByRole('button', { name: 'Slot 1' });

    fireEvent.pointerDown(slot, { pointerType: 'touch' });
    fireEvent.click(slot);

    expect(onOpen).toHaveBeenCalledOnce();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
