import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ShareButton } from './share-button';

const LINK = 'https://planner.test/?build=.QcIw';

describe('ShareButton', () => {
  it('copies the whole link and says so on the button', async () => {
    const user = userEvent.setup();
    render(<ShareButton link={LINK} />);

    await user.click(screen.getByRole('button', { name: 'Share build' }));

    expect(await navigator.clipboard.readText()).toBe(LINK);
    expect(screen.getByRole('button', { name: 'Link copied' })).toBeInTheDocument();
  });

  it('says the copy was blocked when the browser refuses the clipboard', async () => {
    const user = userEvent.setup();
    render(<ShareButton link={LINK} />);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Share build' }));

    expect(screen.getByRole('button', { name: 'Copy blocked' })).toBeInTheDocument();
  });
});
