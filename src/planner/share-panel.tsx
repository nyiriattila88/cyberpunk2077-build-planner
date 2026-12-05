import { useState, type JSX } from 'react';

// What pasting a text did, as the share panel reports it.
export type PasteOutcome =
  | { readonly kind: 'invalid' }
  | { readonly kind: 'code' }
  | { readonly kind: 'official'; readonly skipped: number };

type SharePanelProps = {
  // The build's name, or an empty string.
  readonly name: string;
  readonly code: string;
  readonly link: string;
  // Takes a build code, a shared link or a link of the official build planner.
  readonly onLoad: (text: string) => PasteOutcome;
  // The page was opened with a build code that could not be read.
  readonly unreadableAddress: boolean;
};

const INTRO =
  'The code holds the whole build: its name, attributes, perks, the Relic, skills and shards. The page address carries it too, so a copied link opens the same build. A link of the official build planner at cyberpunk.net can be pasted as well.';

const UNREADABLE =
  'The build code in the page address could not be read, so an empty build opened instead.';

const outcomeText = (outcome: PasteOutcome): string => {
  switch (outcome.kind) {
    case 'invalid':
      return 'Invalid build code or link.';
    case 'code':
      return 'Build loaded.';
    case 'official':
      return outcome.skipped === 0
        ? 'Build loaded from the official planner.'
        : `Build loaded from the official planner. ${outcome.skipped} perk level${outcome.skipped === 1 ? '' : 's'} did not fit the rules and ${outcome.skipped === 1 ? 'was' : 'were'} left out.`;
  }
};

export function SharePanel({
  name,
  code,
  link,
  onLoad,
  unreadableAddress,
}: SharePanelProps): JSX.Element {
  const [pasted, setPasted] = useState('');
  const [message, setMessage] = useState(unreadableAddress ? UNREADABLE : INTRO);

  const copy = async (text: string, copied: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(copied);
    } catch {
      setMessage('The browser blocked the clipboard: select the code and copy it by hand.');
    }
  };

  const load = (): void => {
    const outcome = onLoad(pasted);
    if (outcome.kind !== 'invalid') setPasted('');
    setMessage(outcomeText(outcome));
  };

  return (
    <section className="share">
      <label htmlFor="build-code">Build code</label>
      {name !== '' && <p className="share-name">{name}</p>}
      <div className="share-row">
        <input
          id="build-code"
          value={code}
          readOnly
          onClick={(event) => {
            event.currentTarget.select();
          }}
        />
        <button
          type="button"
          onClick={() => void copy(code, 'Build code copied to the clipboard.')}
        >
          Copy
        </button>
        <button type="button" onClick={() => void copy(link, 'Link copied to the clipboard.')}>
          Copy link
        </button>
      </div>
      <div className="share-row">
        <input
          aria-label="Paste a build code"
          placeholder="Paste a build code, a shared link or an official planner link here"
          spellCheck={false}
          value={pasted}
          onChange={(event) => {
            setPasted(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') load();
          }}
        />
        <button type="button" onClick={load}>
          Load
        </button>
      </div>
      <p className="share-message" role="status">
        {message}
      </p>
    </section>
  );
}
