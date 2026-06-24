// tests/gates/lint.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLint } from '../../gates/lint.mjs';

const cfg = (lint = true) => ({ paths: { backend: 'backend', frontend: 'frontend' }, gates: { lint, specFreshness: true } });

test('checkLint: gate off → ok (runner untouched)', () => {
  const r = checkLint({ config: cfg(false), runner: { make: () => { throw new Error('must not run'); } }, file: 'x.py' });
  assert.equal(r.level, 'ok');
});

test('checkLint: exit 0 → ok', () => {
  const r = checkLint({ config: cfg(), runner: { make: () => ({ toolPresent: true, timedOut: false, code: 0, stdout: '', stderr: '' }) }, file: 'x.py' });
  assert.equal(r.level, 'ok');
});

test('checkLint: non-zero → violation carrying stderr', () => {
  const r = checkLint({ config: cfg(), runner: { make: () => ({ toolPresent: true, timedOut: false, code: 1, stdout: '', stderr: 'E001 bad' }) }, file: 'x.py' });
  assert.equal(r.level, 'violation');
  assert.match(r.messages[0], /E001 bad/);
});

test('checkLint: tool/target absent → ok (graceful)', () => {
  assert.equal(checkLint({ config: cfg(), runner: { make: () => ({ toolPresent: false }) }, file: 'x.py' }).level, 'ok');
});

test('checkLint: timeout → ok (graceful)', () => {
  assert.equal(checkLint({ config: cfg(), runner: { make: () => ({ toolPresent: true, timedOut: true }) }, file: 'x.py' }).level, 'ok');
});

test('checkLint: invokes make lint-file with FILE var', () => {
  let seen;
  checkLint({ config: cfg(), runner: { make: (t, vars) => { seen = { t, vars }; return { toolPresent: true, code: 0 }; } }, file: 'backend/x.py' });
  assert.equal(seen.t, 'lint-file');
  assert.deepEqual(seen.vars, { FILE: 'backend/x.py' });
});
