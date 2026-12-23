// Lets the service worker keep the site's files in the browser (ADR 0038). On the first visit it starts
// after the page has loaded, so the files already here are asked for once more, which the browser's own
// cache answers, and the worker sees them too.
export function keepFiles(browser: Window, base: string): void {
  if (!('serviceWorker' in browser.navigator)) return;
  const { serviceWorker } = browser.navigator;
  if (serviceWorker.controller === null) {
    serviceWorker.addEventListener(
      'controllerchange',
      () => {
        const loaded = browser.performance.getEntriesByType('resource').map(({ name }) => name);
        void Promise.allSettled(loaded.map((address) => browser.fetch(address)));
      },
      { once: true },
    );
  }
  serviceWorker.register(`${base}sw.js`).catch(() => {
    // A browser can refuse a service worker, and the site then loads as it does without one.
  });
}
