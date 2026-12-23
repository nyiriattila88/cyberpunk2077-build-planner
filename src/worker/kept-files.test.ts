import { describe, expect, it, vi } from 'vitest';
import { isKept, keepFile, serveFile, type FileCache } from './kept-files';

const SCOPE = 'https://planner.test/planner/';
const at = (path: string): Request => new Request(`${SCOPE}${path}`);

// A cache that holds its files by address, as the browser's does.
const cacheWith = (files: Readonly<Record<string, string>> = {}): FileCache => {
  const held = new Map(
    Object.entries(files).map(([path, body]) => [`${SCOPE}${path}`, new Response(body)]),
  );
  const addressOf = (request: RequestInfo | URL): string => new Request(request).url;
  return {
    match: (request) => Promise.resolve(held.get(addressOf(request))?.clone()),
    put: (request, response) => {
      held.set(addressOf(request), response);
      return Promise.resolve();
    },
    delete: (request) => Promise.resolve(held.delete(addressOf(request))),
    keys: () => Promise.resolve([...held.keys()].map((url) => new Request(url))),
  };
};

const pathsIn = async (cache: FileCache): Promise<string[]> =>
  (await cache.keys()).map(({ url }) => url.slice(SCOPE.length));

// Serves the file and waits for what goes on after it is handed over.
const served = async (
  request: Request,
  openCache: () => Promise<FileCache>,
  fetchFile: (request: Request) => Promise<Response>,
): Promise<string> => {
  const work: Promise<void>[] = [];
  const response = await serveFile({
    request,
    openCache,
    fetchFile,
    later: (each) => {
      work.push(each);
    },
  });
  await Promise.allSettled(work);
  return response.text();
};

describe('kept files', () => {
  it('keeps what carries a hash of its content and leaves the page and the rest to the network', () => {
    const kept = [
      'assets/index-DNbVT9B-.js',
      'assets/barlow-semi-condensed-latin-600-normal-BkLiAYu4.woff2',
      'images/perks/jailbreak.webp?v=0f3a9c21',
    ];
    const left = ['', '?build=AbC', 'manifest.webmanifest', 'images/favicon-32.png', 'sw.js'];
    const verdicts = (paths: readonly string[]) =>
      paths.map((path) => isKept(new URL(`${SCOPE}${path}`), SCOPE));

    expect(verdicts(kept)).toEqual(kept.map(() => true));
    expect(verdicts(left)).toEqual(left.map(() => false));
    expect(isKept(new URL('https://planner.test/other/assets/index-DNbVT9B-.js'), SCOPE)).toBe(
      false,
    );
  });

  it('hands over the kept copy without the network', async () => {
    const cache = cacheWith({ 'assets/react-CGdZo7tJ.js': 'react' });
    const fetchFile = vi.fn<(request: Request) => Promise<Response>>();

    const body = await served(
      at('assets/react-CGdZo7tJ.js'),
      () => Promise.resolve(cache),
      fetchFile,
    );

    expect(body).toBe('react');
    expect(fetchFile).not.toHaveBeenCalled();
  });

  it('fetches a new version, keeps it and drops the earlier one of the same file alone', async () => {
    const cache = cacheWith({
      'assets/index-DNbVT9B-.js': 'app 1',
      'assets/index-DZ4gtLYb.css': 'style',
      'assets/react-CGdZo7tJ.js': 'react',
    });

    const body = await served(
      at('assets/index-BP9aetHE.js'),
      () => Promise.resolve(cache),
      () => Promise.resolve(new Response('app 2')),
    );

    expect(body).toBe('app 2');
    expect(await pathsIn(cache)).toEqual([
      'assets/index-DZ4gtLYb.css',
      'assets/react-CGdZo7tJ.js',
      'assets/index-BP9aetHE.js',
    ]);
  });

  it('replaces a picture by its path, so a name that ends like a hash is no other picture', async () => {
    const cache = cacheWith({
      'images/weapons/mox-overture.webp?v=11111111': 'overture',
      'images/weapons/mox-carnages.webp?v=11111111': 'carnage 1',
    });

    await keepFile(cache, at('images/weapons/mox-carnages.webp?v=22222222'), new Response('2'));

    expect(await pathsIn(cache)).toEqual([
      'images/weapons/mox-overture.webp?v=11111111',
      'images/weapons/mox-carnages.webp?v=22222222',
    ]);
  });

  it('keeps no failed answer', async () => {
    const cache = cacheWith();

    const body = await served(
      at('assets/index-BP9aetHE.js'),
      () => Promise.resolve(cache),
      () => Promise.resolve(new Response('not found', { status: 404 })),
    );

    expect(body).toBe('not found');
    expect(await pathsIn(cache)).toEqual([]);
  });

  it('still hands over the file from the network when the browser refuses the cache', async () => {
    const body = await served(
      at('assets/index-BP9aetHE.js'),
      () => Promise.reject(new Error('refused')),
      () => Promise.resolve(new Response('app')),
    );

    expect(body).toBe('app');
  });
});
