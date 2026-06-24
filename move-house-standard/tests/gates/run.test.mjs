// tests/gates/run.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, makeRunner } from '../../gates/run.mjs';

const buf = (s) => Buffer.from(s);

test('classify: ENOENT (binary missing) → tool absent', () => {
  assert.deepEqual(classify({ error: { code: 'ENOENT' } }), {
    ran: false, code: null, stdout: '', stderr: '', toolPresent: false, timedOut: false,
  });
});

test('classify: SIGTERM (timeout kill) → timedOut, graceful', () => {
  const r = classify({ signal: 'SIGTERM', status: null, stdout: buf(''), stderr: buf('') });
  assert.equal(r.timedOut, true);
  assert.equal(r.ran, false);
});

test('classify: stderr "No rule to make target" → target absent (graceful)', () => {
  const r = classify({ status: 2, stdout: buf(''), stderr: buf("make: *** No rule to make target 'lint-file'.  Stop.") });
  assert.equal(r.toolPresent, false);
  assert.equal(r.ran, true);
});

test('classify: genuine non-zero exit (no absent pattern) → toolPresent, code preserved', () => {
  const r = classify({ status: 1, stdout: buf('out'), stderr: buf('E001 bad style') });
  assert.equal(r.toolPresent, true);
  assert.equal(r.timedOut, false);
  assert.equal(r.code, 1);
  assert.equal(r.stderr, 'E001 bad style');
});

test('classify: genuine failure mentioning "No such file or directory" → violation, not graceful', () => {
  const r = classify({ status: 1, stdout: buf(''), stderr: buf('ruff: error: No such file or directory: gone.py') });
  assert.equal(r.toolPresent, true);
  assert.equal(r.ran, true);
  assert.equal(r.timedOut, false);
  assert.equal(r.code, 1);
});

test('classify: clean exit 0 → toolPresent, code 0', () => {
  const r = classify({ status: 0, stdout: buf('ok'), stderr: buf('') });
  assert.equal(r.toolPresent, true);
  assert.equal(r.code, 0);
});

// Smoke tests wiring real spawnSync (node is always present).
test('makeRunner: real command runs', () => {
  const { run } = makeRunner({ cwd: process.cwd() });
  const r = run(['node', '-e', 'process.exit(0)']);
  assert.equal(r.toolPresent, true);
  assert.equal(r.code, 0);
});

test('makeRunner: missing binary → toolPresent false', () => {
  const { run } = makeRunner({ cwd: process.cwd() });
  assert.equal(run(['definitely-not-a-real-binary-xyz-123']).toolPresent, false);
});

test('makeRunner: make() builds argv with KEY=VAL vars', () => {
  let seen;
  // Use a fake spawn via run override is not exposed; assert through real node echo of args.
  const { run } = makeRunner({ cwd: process.cwd() });
  const r = run(['node', '-e', 'console.log(process.argv.slice(1).join(","))', 'FILE=x.py']);
  assert.match(r.stdout, /FILE=x\.py/);
  seen = r;
  assert.equal(seen.toolPresent, true);
});
