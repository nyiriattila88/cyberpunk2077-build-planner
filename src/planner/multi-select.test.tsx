import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState, type JSX } from 'react';
import { describe, expect, it } from 'vitest';
import { MultiSelect, type MultiSelectGroup } from './multi-select';

type Fruit = 'apple' | 'pear' | 'plum' | 'cherry';

const GROUPS: readonly MultiSelectGroup<Fruit>[] = [
  {
    label: 'Pome',
    options: [
      { value: 'apple', label: 'Apple' },
      { value: 'pear', label: 'Pear' },
    ],
  },
  {
    label: 'Stone fruit',
    options: [
      { value: 'plum', label: 'Plum' },
      { value: 'cherry', label: 'Cherry' },
    ],
  },
];

// The filter with its choice kept in state, beside a button to click outside it.
function Harness(): JSX.Element {
  const [chosen, setChosen] = useState<readonly Fruit[]>([]);
  return (
    <>
      <MultiSelect
        label="Fruit"
        allText="All fruit"
        pluralText="fruits"
        groups={GROUPS}
        chosen={chosen}
        onChange={setChosen}
      />
      <output aria-label="Chosen">{chosen.join(' ')}</output>
      <button type="button">Elsewhere</button>
    </>
  );
}

const opener = (): HTMLElement => screen.getByRole('button', { name: /^Fruit:/ });

describe('MultiSelect', () => {
  it('reads All when nothing is chosen, the names when they fit and a count when they do not', () => {
    const choices: readonly (readonly [string, readonly Fruit[]])[] = [
      ['None', []],
      ['Two', ['apple', 'plum']],
      ['Four', ['apple', 'pear', 'plum', 'cherry']],
    ];

    render(
      <>
        {choices.map(([label, chosen]) => (
          <MultiSelect
            key={label}
            label={label}
            allText="All fruit"
            pluralText="fruits"
            groups={GROUPS}
            chosen={chosen}
            onChange={() => undefined}
          />
        ))}
      </>,
    );

    expect(
      choices.map(
        ([label]) => screen.getByRole('button', { name: new RegExp(`^${label}:`) }).textContent,
      ),
    ).toEqual(['All fruit', 'Apple, Plum', '4 fruits']);
  });

  it('opens a list of checkboxes under their group headings and moves the focus into it', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const closed = opener().getAttribute('aria-expanded');

    await user.click(opener());
    const list = screen.getByRole('dialog', { name: 'Fruit' });

    expect([closed, opener().getAttribute('aria-expanded')]).toEqual(['false', 'true']);
    expect(opener()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(
      within(within(list).getByRole('group', { name: 'Stone fruit' }))
        .getAllByRole('checkbox')
        .map((box) => box.closest('label')?.textContent),
    ).toEqual(['Plum', 'Cherry']);
    expect(within(list).getByRole('checkbox', { name: 'Apple' })).toHaveFocus();
  });

  it('keeps the options in their order whatever order they are checked in, and unchecks one', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(opener());

    await user.click(screen.getByRole('checkbox', { name: 'Cherry' }));
    await user.click(screen.getByRole('checkbox', { name: 'Apple' }));
    await user.click(screen.getByRole('checkbox', { name: 'Pear' }));
    const three = screen.getByRole('status', { name: 'Chosen' }).textContent;
    await user.click(screen.getByRole('checkbox', { name: 'Apple' }));

    expect(three).toBe('apple pear cherry');
    expect(screen.getByRole('status', { name: 'Chosen' })).toHaveTextContent('pear cherry');
    expect(opener()).toHaveTextContent('Pear, Cherry');
  });

  it('is used with the keyboard: the arrows move, Space checks and Escape closes back onto the button', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    opener().focus();

    await user.keyboard('{Enter}');
    await user.keyboard('{ArrowDown}{ArrowDown} ');
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    const wrapped = document.activeElement?.closest('label')?.textContent;
    await user.keyboard('{Escape}');

    expect(screen.getByRole('status', { name: 'Chosen' })).toHaveTextContent('plum');
    expect(wrapped).toBe('Cherry');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener()).toHaveFocus();
  });

  it('closes on a click outside it and on the focus moving out of it', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(opener());
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    const afterClick = screen.queryByRole('dialog');
    await user.click(opener());
    // From the first checkbox past the last one onto the next button.
    for (let step = 0; step < 4; step++) await user.tab();

    expect(afterClick).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
