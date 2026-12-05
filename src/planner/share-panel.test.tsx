import { render, screen } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi, type Mock } from 'vitest';
import { SharePanel, type PasteOutcome } from './share-panel';

const CODE = 'BdtLTzYg_s7Micg';
const LINK = `https://planner.test/?build=${CODE}`;

type Panel = {
  readonly user: UserEvent;
  readonly onLoad: Mock<(text: string) => PasteOutcome>;
};

const renderPanel = (
  outcome: PasteOutcome = { kind: 'code' },
  unreadableAddress = false,
): Panel => {
  const user = userEvent.setup();
  const onLoad = vi.fn<(text: string) => PasteOutcome>(() => outcome);
  render(
    <SharePanel
      name=""
      code={CODE}
      link={LINK}
      onLoad={onLoad}
      unreadableAddress={unreadableAddress}
    />,
  );
  return { user, onLoad };
};

const pasteField = (): HTMLElement => screen.getByRole('textbox', { name: 'Paste a build code' });

describe('SharePanel', () => {
  it('copies the build code and the link and says which one it copied', async () => {
    const { user } = renderPanel();

    await user.click(screen.getByRole('button', { name: 'Copy' }));
    const code = await navigator.clipboard.readText();
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    const link = await navigator.clipboard.readText();

    expect([code, link]).toEqual([CODE, LINK]);
    expect(screen.getByRole('status')).toHaveTextContent('Link copied to the clipboard.');
  });

  it('loads pasted text on Enter and says what it found', async () => {
    const { user, onLoad } = renderPanel();

    await user.type(pasteField(), `${CODE}{Enter}`);

    expect(onLoad).toHaveBeenCalledWith(CODE);
    expect(screen.getByRole('status')).toHaveTextContent('Build loaded.');
  });

  it('says how many levels of an official planner link were left out', async () => {
    const { user } = renderPanel({ kind: 'official', skipped: 2 });

    await user.type(pasteField(), 'https://www.cyberpunk.net/en/build-planner?a=33333');
    await user.click(screen.getByRole('button', { name: 'Load' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Build loaded from the official planner. 2 perk levels did not fit the rules and were left out.',
    );
  });

  it('turns away text that is neither a code nor a link', async () => {
    const { user } = renderPanel({ kind: 'invalid' });

    await user.type(pasteField(), 'not a build{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('Invalid build code or link.');
  });

  it('says so when the page address held a code it could not read', () => {
    renderPanel({ kind: 'code' }, true);

    expect(screen.getByRole('status')).toHaveTextContent('could not be read');
  });
});
