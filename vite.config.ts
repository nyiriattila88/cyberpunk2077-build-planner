import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import packageJson from './package.json' with { type: 'json' };

// The footer shows which commit is live. CI provides it, a local build asks git.
function currentCommit(): string {
  const fromCi = process.env.GITHUB_SHA;
  if (fromCi !== undefined) return fromCi.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return 'local';
  }
}

// A short hash of every image's name and content, which changes only when an image does.
function imagesHash(): string {
  const root = 'public/images';
  const hash = createHash('sha256');
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  for (const file of files) hash.update(file).update(readFileSync(file));
  return hash.digest('hex').slice(0, 8);
}

export default defineConfig({
  // GitHub Pages serves a project site under the repository name.
  base: '/cyberpunk2077-build-planner/',
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
    __APP_COMMIT__: JSON.stringify(currentCommit()),
    __IMAGES_HASH__: JSON.stringify(imagesHash()),
    __APP_BUILT_AT__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  // React, the game data and the app are files of their own, each with a hash of its content in its name,
  // and the service worker keeps them, so a release costs a visitor the files it changed (ADR 0038).
  build: {
    rolldownOptions: {
      input: { index: 'index.html', sw: 'src/worker/service-worker.ts' },
      output: {
        // A service worker rules over the folder it is served from, and its address never changes.
        entryFileNames: ({ name }) => (name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js'),
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](?:\.pnpm[\\/])?(?:react|react-dom|scheduler)[@\\/]/,
            },
            { name: 'game-data', test: /src[\\/]data[\\/]/ },
          ],
        },
      },
    },
  },
  // The model and the pure UI logic run in Node, only the components need a DOM.
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.test.ts'] } },
      {
        extends: true,
        test: {
          name: 'components',
          include: ['src/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['src/component-test-setup.ts'],
          // An app test renders the whole planner in jsdom and takes seconds, so the 5 s default
          // failed passing tests whenever the machine was busy.
          testTimeout: 20_000,
        },
      },
    ],
  },
});
