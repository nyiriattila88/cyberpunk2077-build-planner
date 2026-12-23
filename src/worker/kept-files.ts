// The part of the browser's Cache the kept files need, so a test can hand in one of its own.
export type FileCache = Pick<Cache, 'match' | 'put' | 'delete' | 'keys'>;

// The hash the build puts at the end of a name under assets/.
const NAME_HASH = /-[\w-]{8}(?=\.\w+$)/;

// Whether the address changes with the file's content, so a copy of it never goes stale: a file of the
// build with the hash in its name, and a picture with the hash of the images in its query.
export function isKept(url: URL, scope: string): boolean {
  if (url.href.startsWith(`${scope}assets/`)) return NAME_HASH.test(url.pathname);
  return url.href.startsWith(`${scope}images/`) && url.searchParams.has('v');
}

// What every version of one file shares: its path without the hash.
function fileOf(address: string): string {
  const { pathname, search } = new URL(address);
  return search === '' ? pathname.replace(NAME_HASH, '') : pathname;
}

// Puts the file into the cache and takes its earlier versions out.
export async function keepFile(
  cache: FileCache,
  request: Request,
  response: Response,
): Promise<void> {
  await cache.put(request, response);
  const file = fileOf(request.url);
  const earlier = (await cache.keys()).filter(
    ({ url }) => url !== request.url && fileOf(url) === file,
  );
  await Promise.all(earlier.map((each) => cache.delete(each)));
}

type FileRequest = {
  readonly request: Request;
  readonly openCache: () => Promise<FileCache>;
  readonly fetchFile: (request: Request) => Promise<Response>;
  // Takes the work that goes on after the file is handed over.
  readonly later: (work: Promise<void>) => void;
};

// The kept copy of the file, or the file from the network, which is then kept.
export async function serveFile({
  request,
  openCache,
  fetchFile,
  later,
}: FileRequest): Promise<Response> {
  try {
    const kept = await (await openCache()).match(request);
    if (kept !== undefined) return kept;
  } catch {
    // A browser can refuse the cache, and the page still needs its file.
  }
  const response = await fetchFile(request);
  if (response.status === 200) {
    const copy = response.clone();
    later(openCache().then((cache) => keepFile(cache, request, copy)));
  }
  return response;
}
