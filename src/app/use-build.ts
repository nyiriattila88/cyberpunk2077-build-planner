import { useCallback, useEffect, useMemo, useState } from 'react';
import { Build, type BuildView } from '../build/build';
import type { BuildCodec } from '../build/build-code';
import { readOfficialPlannerLink } from '../build/official-planner-link';
import type { Catalog } from '../catalog/catalog';
import type { PasteOutcome } from '../planner/share-panel';
import { buildCodeIn, type BuildAddress } from './build-address';

export type BuildState = {
  readonly build: BuildView;
  readonly code: string;
  // The page address that opens this build.
  readonly link: string;
  // The page was opened with a build code that could not be read, so it shows an empty build.
  readonly unreadableAddress: boolean;
  // Runs a change on a copy of the build, so React sees a new value.
  readonly apply: (change: (draft: Build) => void) => void;
  // Takes a build code, a shared link or a link of the official build planner.
  readonly load: (text: string) => PasteOutcome;
  readonly reset: () => void;
};

export function useBuild(catalog: Catalog, codec: BuildCodec, address: BuildAddress): BuildState {
  const [opened] = useState(() => openBuild(catalog, codec, address.code()));
  const [build, setBuild] = useState(opened.build);
  const code = useMemo(() => codec.encode(build), [codec, build]);
  // An empty build keeps the plain page address.
  const shared = build.isEmpty() ? null : code;
  // A code that could not be read stays in the address bar until the build changes, so it can be checked.
  const keepsAddress = opened.unreadable && build === opened.build;

  useEffect(() => {
    if (!keepsAddress) address.show(shared);
  }, [address, shared, keepsAddress]);

  const apply = useCallback((change: (draft: Build) => void) => {
    setBuild((current) => {
      const draft = current.clone();
      change(draft);
      return draft;
    });
  }, []);

  const load = useCallback(
    (text: string): PasteOutcome => {
      const decoded = codec.decode(buildCodeIn(text));
      if (decoded !== null) {
        setBuild(decoded);
        return { kind: 'code' };
      }
      const official = readOfficialPlannerLink(catalog, text);
      if (official === null) return { kind: 'invalid' };
      setBuild(official.build);
      return { kind: 'official', skipped: official.skipped };
    },
    [catalog, codec],
  );

  const reset = useCallback(() => {
    setBuild(new Build(catalog));
  }, [catalog]);

  return {
    build,
    code,
    link: address.linkTo(shared),
    unreadableAddress: opened.unreadable,
    apply,
    load,
    reset,
  };
}

// The build of the address the page was opened with, and whether the code in it could not be read.
const openBuild = (
  catalog: Catalog,
  codec: BuildCodec,
  text: string,
): { readonly build: Build; readonly unreadable: boolean } => {
  const decoded = codec.decode(text);
  return { build: decoded ?? new Build(catalog), unreadable: text !== '' && decoded === null };
};
