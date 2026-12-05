import { useEffect, useState, type JSX } from 'react';

type Feedback = 'idle' | 'copied' | 'blocked';

const LABEL: Readonly<Record<Feedback, string>> = {
  idle: 'Share build',
  copied: 'Link copied',
  blocked: 'Copy blocked',
};

// How long the button says what happened before it reads Share build again.
const FEEDBACK_MS = 2000;

// Copies the link that opens the whole build, and says on the button whether it worked.
export function ShareButton({ link }: { readonly link: string }): JSX.Element {
  const [feedback, setFeedback] = useState<Feedback>('idle');

  useEffect(() => {
    if (feedback === 'idle') return;
    const timer = setTimeout(() => {
      setFeedback('idle');
    }, FEEDBACK_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [feedback]);

  const share = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(link);
      setFeedback('copied');
    } catch {
      setFeedback('blocked');
    }
  };

  return (
    <button
      type="button"
      className={`share-button ${feedback}`}
      title={
        feedback === 'blocked' ? 'The browser blocked the clipboard: copy the link below.' : link
      }
      onClick={() => void share()}
    >
      <span aria-live="polite">{LABEL[feedback]}</span>
    </button>
  );
}
