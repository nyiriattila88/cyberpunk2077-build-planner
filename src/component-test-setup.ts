import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom lays nothing out, so it has neither of the two layout APIs the components call.
globalThis.ResizeObserver = class {
  observe = (): void => undefined;
  unobserve = (): void => undefined;
  disconnect = (): void => undefined;
};
Element.prototype.scrollIntoView = (): void => undefined;
// Nor does it answer media queries, so every query fails, as on a desktop with a mouse. The deprecated
// listener methods are left out.
window.matchMedia = (media: string): MediaQueryList =>
  Object.assign(new EventTarget(), { matches: false, media, onchange: null }) as MediaQueryList;

// Testing Library unmounts by itself only when the test functions are globals, which they are not here.
afterEach(() => {
  cleanup();
});
