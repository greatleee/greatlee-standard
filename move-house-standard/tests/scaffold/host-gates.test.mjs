import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scaffold } from '../../scaffold/scaffold.mjs';
import { PROFILES } from '../profiles.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(__dirname, '..', '..', 'scaffold', 'templates');
const manifestPath = join(__dirname, '..', '..', 'scaffold', 'manifest.json');

function scaffoldFull() {
  const target = mkdtempSync(join(tmpdir(), 'hs-hooks-'));
  scaffold(PROFILES.full, { templatesDir, manifestPath, targetDir: target });
  return target;
}
const read = (d, p) => readFileSync(join(d, p), 'utf8');
const hasExec = (d, p) => (statSync(join(d, p)).mode & 0o100) !== 0;

test('pre-commit hook runs fast lanes and is executable', () => {
  const d = scaffoldFull();
  assert.match(read(d, '.githooks/pre-commit'), /make lint typecheck test\b/);
  assert.ok(hasExec(d, '.githooks/pre-commit'));
});

test('pre-push hook runs full suite + drift + contract-validate and is executable', () => {
  const d = scaffoldFull();
  assert.match(read(d, '.githooks/pre-push'), /make test-all check-drift contract-validate/);
  assert.ok(hasExec(d, '.githooks/pre-push'));
});

test('init.sh activates core.hooksPath and is executable', () => {
  const d = scaffoldFull();
  assert.match(read(d, 'init.sh'), /core\.hooksPath \.githooks/);
  assert.ok(hasExec(d, 'init.sh'));
});

test('CI workflow runs the five gates at full strength; not executable', () => {
  const d = scaffoldFull();
  const ci = read(d, '.github/workflows/ci.yml');
  assert.match(ci, /make lint typecheck test-all check-drift contract-validate/);
  assert.equal(statSync(join(d, '.github/workflows/ci.yml')).mode & 0o100, 0);
});
