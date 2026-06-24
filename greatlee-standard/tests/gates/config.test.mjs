// tests/gates/config.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizeConfig, loadConfig } from '../../gates/config.mjs';

test('normalizeConfig: defaults applied when gates omitted', () => {
  assert.deepEqual(normalizeConfig({ paths: { backend: 'be', frontend: 'fe' } }), {
    paths: { backend: 'be', frontend: 'fe' },
    gates: { lint: true, specFreshness: true },
  });
});

test('normalizeConfig: paths default to backend/frontend', () => {
  assert.deepEqual(normalizeConfig({}).paths, { backend: 'backend', frontend: 'frontend' });
});

test('normalizeConfig: codegen normalized, generated defaults to []', () => {
  const c = normalizeConfig({ gates: { codegen: { contract: 'openapi.json', regenerate: 'gen-contract' } } });
  assert.deepEqual(c.gates.codegen, { contract: 'openapi.json', regenerate: 'gen-contract', generated: [] });
});

test('normalizeConfig: lint/specFreshness false respected', () => {
  const c = normalizeConfig({ gates: { lint: false, specFreshness: false } });
  assert.equal(c.gates.lint, false);
  assert.equal(c.gates.specFreshness, false);
});

test('normalizeConfig: broken codegen shape throws (→ fail-open upstream)', () => {
  assert.throws(() => normalizeConfig({ gates: { codegen: { contract: 'x' } } }), /regenerate/);
  assert.throws(
    () => normalizeConfig({ gates: { codegen: { contract: 'x', regenerate: 'g', generated: 'notarray' } } }),
    /array/,
  );
});

function tmpProject(json) {
  const d = mkdtempSync(join(tmpdir(), 'cfg-'));
  if (json !== undefined) {
    mkdirSync(join(d, '.claude'), { recursive: true });
    writeFileSync(join(d, '.claude', 'house-standard.config.json'), json);
  }
  return d;
}

test('loadConfig: absent file → null', () => {
  assert.equal(loadConfig(tmpProject(undefined)), null);
});

test('loadConfig: present → normalized', () => {
  const d = tmpProject(JSON.stringify({ paths: { backend: 'b', frontend: 'f' }, gates: {} }));
  const c = loadConfig(d);
  assert.equal(c.gates.lint, true);
  assert.equal(c.paths.backend, 'b');
});
