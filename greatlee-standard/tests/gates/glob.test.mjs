// tests/gates/glob.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, matchesAny } from '../../gates/glob.mjs';

const CASES = [
  ['**/_generated/**', 'backend/pkg/_generated/models.py', true],
  ['**/_generated/**', '_generated/x.ts', true],                       // globstar matches zero leading dirs
  ['**/_generated/**', 'frontend/src/_generated/api/index.ts', true],
  ['**/_generated/**', 'backend/pkg/models.py', false],
  ['**/_generated/**', 'backend/_generatedX/y.py', false],            // not a path segment
  ['src/*.ts', 'src/a.ts', true],
  ['src/*.ts', 'src/sub/a.ts', false],                                // * does not cross /
  ['file?.txt', 'file1.txt', true],
  ['file?.txt', 'file12.txt', false],
];

for (const [glob, path, expected] of CASES) {
  test(`matches(${JSON.stringify(path)}, ${JSON.stringify(glob)}) === ${expected}`, () => {
    assert.equal(matches(path, glob), expected);
  });
}

test('matchesAny: true if any glob hits, false on empty list', () => {
  assert.equal(matchesAny('backend/_generated/m.py', ['nope/*', '**/_generated/**']), true);
  assert.equal(matchesAny('backend/m.py', ['**/_generated/**']), false);
  assert.equal(matchesAny('x', []), false);
});

test('matches: backslash paths are normalized', () => {
  assert.equal(matches('backend\\_generated\\m.py', '**/_generated/**'), true);
});
