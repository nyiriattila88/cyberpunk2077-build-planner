import { describe, expect, it, vi } from 'vitest';
import { keepFiles } from './keep-files';

const LOADED = ['https://planner.test/planner/assets/index-DNbVT9B-.js'];

// The parts of a browser window the function uses, with a worker already in charge or none.
const browserWith = (controller: object | null, register = vi.fn(() => Promise.resolve())) => {
  const serviceWorker = Object.assign(new EventTarget(), { controller, register });
  const fetchFile = vi.fn(() => Promise.resolve(new Response()));
  const browser = {
    navigator: { serviceWorker },
    performance: { getEntriesByType: () => LOADED.map((name) => ({ name })) },
    fetch: fetchFile,
  } as unknown as Window;
  return { browser, serviceWorker, register, fetchFile };
};

describe('keepFiles', () => {
  it('registers the worker at the base path and hands it the files the first visit loaded', () => {
    const { browser, serviceWorker, register, fetchFile } = browserWith(null);

    keepFiles(browser, '/planner/');
    const before = fetchFile.mock.calls.length;
    serviceWorker.dispatchEvent(new Event('controllerchange'));
    serviceWorker.dispatchEvent(new Event('controllerchange'));

    expect(register).toHaveBeenCalledExactlyOnceWith('/planner/sw.js');
    expect(before).toBe(0);
    expect(fetchFile.mock.calls).toEqual(LOADED.map((address) => [address]));
  });

  it('asks for nothing again on a later visit, when the worker is already in charge', () => {
    const { browser, serviceWorker, fetchFile } = browserWith({});

    keepFiles(browser, '/planner/');
    serviceWorker.dispatchEvent(new Event('controllerchange'));

    expect(fetchFile).not.toHaveBeenCalled();
  });

  it('leaves the page alone in a browser without service workers or with one that refuses them', async () => {
    const refusing = browserWith(
      null,
      vi.fn(() => Promise.reject(new Error('refused'))),
    );

    keepFiles({ navigator: {} } as unknown as Window, '/planner/');
    keepFiles(refusing.browser, '/planner/');
    await Promise.resolve();

    expect(refusing.register).toHaveBeenCalledOnce();
  });
});
