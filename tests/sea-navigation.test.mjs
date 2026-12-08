import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

// Load the same classic script used by the directly opened HTML page.
const script = readFileSync(new URL('../scripts/island/sea.js', import.meta.url), 'utf8');
const { routeTo, onLand, berth } = runInNewContext(
  script + '\n({ routeTo: createSeaNavigator(), onLand, berth: harbor.berth })',
);

test('the ship can sail around the island without cutting across land', () => {
  const target = { x: 288, y: 80 };
  const route = routeTo(berth, target);
  assert.ok(route);
  assert.deepEqual({ ...route[0] }, { ...berth });
  assert.deepEqual({ ...route.at(-1) }, target);
  for (const [index, { x, y }] of route.entries()) {
    assert.equal(onLand(x, y), false);
    if (index === 0) continue;
    const previous = route[index - 1];
    assert.equal(Math.max(Math.abs(x - previous.x), Math.abs(y - previous.y)), 1);
  }
});

test('sailing rejects a destination on land or outside the chart', () => {
  assert.equal(routeTo(berth, { x: 50, y: 82 }), null);
  assert.equal(routeTo(berth, { x: -100, y: 80 }), null);
});

test('the ship can enter the bell inlet between the salt headlands', () => {
  const inlet = { x: 162, y: 98 };
  const path = routeTo(berth, inlet);
  assert.ok(path);
  assert.deepEqual({ ...path.at(-1) }, inlet);
  assert.ok(path.every(({ x, y }) => !onLand(x, y)));
});
