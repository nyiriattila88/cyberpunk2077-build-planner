// The room a panel's heading needs to be seen.
const HEADING_ROOM = 64;

type Panel = {
  readonly getBoundingClientRect: () => { readonly top: number };
  readonly scrollIntoView: (options: ScrollIntoViewOptions) => void;
};

// Scrolls a panel whose heading is under the bottom of the screen, as one stacked under its slots on
// a phone, up into sight. A panel already on screen, as beside its slots, stays where it is.
export const revealIfBelowScreen = (panel: Panel, screenHeight: number): void => {
  if (panel.getBoundingClientRect().top + HEADING_ROOM <= screenHeight) return;
  panel.scrollIntoView({ block: 'nearest' });
};
