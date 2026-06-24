// tests/gates/spec-freshness.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBehaviorSource, checkSpecFreshness } from '../../gates/spec-freshness.mjs';

const paths = { backend: 'backend', frontend: 'frontend' };
const cfg = (specFreshness = true) => ({ paths, gates: { lint: true, specFreshness } });

const CASES = [
  ['backend/pkg/order.py', true],
  ['frontend/src/features/cart.ts', true],
  ['backend/tests/test_order.py', false],   // test path excluded
  ['frontend/tests/cart.spec.ts', false],
  ['docs/spec/USE-CASES.md', false],         // docs excluded
  ['README.md', false],                      // outside be/fe roots
  ['Makefile', false],
];

for (const [file, expected] of CASES) {
  test(`isBehaviorSource(${file}) === ${expected}`, () => {
    assert.equal(isBehaviorSource(file, paths), expected);
  });
}

test('checkSpecFreshness: behavior source → advisory', () => {
  assert.equal(checkSpecFreshness({ config: cfg(), file: 'backend/pkg/order.py' }).level, 'advisory');
});

test('checkSpecFreshness: gate off → ok', () => {
  assert.equal(checkSpecFreshness({ config: cfg(false), file: 'backend/pkg/order.py' }).level, 'ok');
});

test('checkSpecFreshness: test file → ok', () => {
  assert.equal(checkSpecFreshness({ config: cfg(), file: 'backend/tests/t.py' }).level, 'ok');
});
