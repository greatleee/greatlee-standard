import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { scaffold } from '../../scaffold/scaffold.mjs';
import { PROFILES } from '../profiles.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(__dirname, '..', '..', 'scaffold', 'templates');
const manifestPath = join(__dirname, '..', '..', 'scaffold', 'manifest.json');

function scaffoldFull() {
  const target = mkdtempSync(join(tmpdir(), 'hs-mk-'));
  scaffold(PROFILES.full, { templatesDir, manifestPath, targetDir: target });
  return target;
}

test('make help lists all six per-layer test targets + aggregates', () => {
  const dir = scaffoldFull();
  const out = execFileSync('make', ['help'], { cwd: dir, encoding: 'utf8' });
  for (const t of [
    'test-domain', 'test-util', 'test-fake-integration',
    'test-real-integration', 'test-fake-e2e', 'test-full-e2e', 'test-all',
  ]) {
    assert.match(out, new RegExp(`\\b${t}\\b`), `make help missing ${t}`);
  }
});

test('make test runs L1-L5 lanes (incl. L4 BE-only, L5 FE-only) but not L6', () => {
  const dir = scaffoldFull();
  // execFileSync throws on non-zero exit, so reaching the asserts means exit 0.
  const out = execFileSync('make', ['test'], { cwd: dir, encoding: 'utf8' });
  assert.match(out, /backend L4 real integration/, 'test must run the L4 (BE-only) lane');
  assert.match(out, /frontend L5 fake-e2e/, 'test must run the L5 (FE-only) lane');
  assert.doesNotMatch(out, /full-e2e/, 'test (L1-L5) must NOT run the L6 full-e2e lane');
});

test('make test-all additionally runs the L6 full-e2e lane', () => {
  const dir = scaffoldFull();
  const out = execFileSync('make', ['test-all'], { cwd: dir, encoding: 'utf8' });
  assert.match(out, /backend L6 full-e2e/, 'test-all must run the BE L6 full-e2e lane');
  assert.match(out, /frontend L6 full-e2e/, 'test-all must run the FE L6 full-e2e lane');
});
