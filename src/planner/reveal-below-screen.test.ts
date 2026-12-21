import { describe, expect, it, vi } from 'vitest';
import { revealIfBelowScreen } from './reveal-below-screen';

const panelAt = (top: number) => ({
  getBoundingClientRect: () => ({ top }),
  scrollIntoView: vi.fn<(options: ScrollIntoViewOptions) => void>(),
});

describe('revealIfBelowScreen', () => {
  it('scrolls a panel under the bottom of the screen into sight', () => {
    const panel = panelAt(900);

    revealIfBelowScreen(panel, 667);

    expect(panel.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('scrolls a panel whose heading the bottom of the screen cuts', () => {
    const panel = panelAt(620);

    revealIfBelowScreen(panel, 667);

    expect(panel.scrollIntoView).toHaveBeenCalledOnce();
  });

  it('leaves a panel whose heading is on screen where it is', () => {
    const panel = panelAt(600);

    revealIfBelowScreen(panel, 667);

    expect(panel.scrollIntoView).not.toHaveBeenCalled();
  });
});
