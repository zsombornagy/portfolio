// Build a throwaway copy of the site, so running tests never rewrites the working tree.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after } from 'node:test';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

export function buildCopy(...args) {
  const copy = mkdtempSync(join(tmpdir(), 'portfolio-test-'));
  after(() => rmSync(copy, { recursive: true, force: true }));
  for (const path of ['portfolio.yml', 'templates', 'scripts', 'worker']) {
    cpSync(join(root, path), join(copy, path), { recursive: true });
  }
  execFileSync('ruby', [join(copy, 'scripts/build.rb'), ...args]);
  return copy;
}
