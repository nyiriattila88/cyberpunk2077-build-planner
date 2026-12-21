import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TabBar, type TabItem } from './tab-bar';

type Key = 'summary' | 'cyberdeck';

const REASON = 'Dynalar Sandevistan is no cyberdeck, so there are no quickhack slots.';

const TABS: readonly TabItem<Key>[] = [
  { key: 'summary', label: 'Summary' },
  { key: 'cyberdeck', label: 'Cyberdeck', unavailable: REASON },
];

const view = () => {
  const onSelect = vi.fn();
  render(<TabBar tabs={TABS} current="summary" onSelect={onSelect} />);
  return { onSelect, tab: (name: string) => screen.getByRole('tab', { name }) };
};

describe('TabBar', () => {
  it('shows why a tab cannot open in a card when it is tapped on a touch screen', () => {
    const { onSelect, tab } = view();

    fireEvent.pointerDown(tab('Cyberdeck'), { pointerType: 'touch' });
    fireEvent.click(tab('Cyberdeck'));

    expect(screen.getByRole('tooltip')).toHaveTextContent(REASON);
    expect(tab('Cyberdeck')).toHaveAccessibleDescription(REASON);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('closes the card when the unavailable tab is tapped again', () => {
    const { tab } = view();

    fireEvent.pointerDown(tab('Cyberdeck'), { pointerType: 'touch' });
    fireEvent.click(tab('Cyberdeck'));
    fireEvent.pointerDown(tab('Cyberdeck'), { pointerType: 'touch' });
    fireEvent.click(tab('Cyberdeck'));

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('leaves the reason to the title when an unavailable tab is clicked with a mouse', () => {
    const { onSelect, tab } = view();

    fireEvent.pointerDown(tab('Cyberdeck'), { pointerType: 'mouse' });
    fireEvent.click(tab('Cyberdeck'));

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(tab('Cyberdeck')).toHaveAttribute('title', REASON);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('opens an available tab on a tap without a card', () => {
    const { onSelect, tab } = view();

    fireEvent.pointerDown(tab('Summary'), { pointerType: 'touch' });
    fireEvent.click(tab('Summary'));

    expect(onSelect).toHaveBeenCalledWith('summary');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
