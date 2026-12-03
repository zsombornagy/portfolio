import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { buildCopy, root } from './build.mjs';

const read = directory => readFileSync(join(directory, 'index.html'), 'utf8');

test('the committed index.html matches portfolio.yml and the template', () => {
  assert.ok(read(buildCopy()) === read(root), 'index.html is out of date. Run: ruby scripts/build.rb');
});
