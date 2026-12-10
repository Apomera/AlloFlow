// desktop/app-build/ and desktop/web-app/build/ are git-ignored build mirrors:
// they exist after a local build but not on a fresh CI checkout. Tracked paths
// stay required; a mirror path is dropped only when its whole mirror root is
// absent, so with the mirrors present every copy is still checked.
import { existsSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const BUILD_MIRROR_ROOTS = ['desktop/app-build', 'desktop/web-app/build'];

function mirrorRootOf(p) {
  const rel = relative(REPO_ROOT, resolve(REPO_ROOT, String(p))).split(sep).join('/');
  return BUILD_MIRROR_ROOTS.find((root) => rel === root || rel.startsWith(root + '/')) || null;
}

// True for tracked paths; for a path inside a build mirror, true only when that mirror was built.
export function isPresentCopy(p) {
  const root = mirrorRootOf(p);
  return !root || existsSync(resolve(REPO_ROOT, root));
}

// Keep tracked paths; keep build-mirror paths only when their mirror exists.
export function presentCopies(paths) {
  return paths.filter(isPresentCopy);
}

export const BUILD_MIRRORS_PRESENT = BUILD_MIRROR_ROOTS.every((root) => existsSync(resolve(REPO_ROOT, root)));
