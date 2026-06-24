// tests/hooks/pre-tool-use.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'hooks', 'pre-tool-use.mjs');

const CONFIG = {
  paths: { backend: 'backend', frontend: 'frontend' },
  gates: { lint: true, specFreshness: true, codegen: { contract: 'openapi.json', regenerate: 'gen-contract', generated: ['**/_generated/**'] } },
};

function project(configObj) {
  const d = mkdtempSync(join(tmpdir(), 'pre-'));
  if (configObj) {
    mkdirSync(join(d, '.claude'), { recursive: true });
    writeFileSync(join(d, '.claude', 'house-standard.config.json'), JSON.stringify(configObj));
  }
  return d;
}
const run = (input) => spawnSync('node', [HOOK], { input: JSON.stringify(input), encoding: 'utf8' });

test('pre: derivative edit → exit 2 with reason', () => {
  const d = project(CONFIG);
  const r = run({ tool_name: 'Edit', cwd: d, tool_input: { file_path: join(d, 'backend/_generated/models.py') } });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /직접 편집 금지|gen-contract/);
});

test('pre: normal source edit → exit 0', () => {
  const d = project(CONFIG);
  const r = run({ tool_name: 'Edit', cwd: d, tool_input: { file_path: join(d, 'backend/pkg/order.py') } });
  assert.equal(r.status, 0);
});

test('pre: generated-matching path OUTSIDE the project cwd → exit 0 (not governed)', () => {
  const d = project(CONFIG);
  const outside = join(d, '..', 'other-proj', '_generated', 'models.py');
  const r = run({ tool_name: 'Edit', cwd: d, tool_input: { file_path: outside } });
  assert.equal(r.status, 0);
});

test('pre: config absent → exit 0 (no-op)', () => {
  const d = project(null);
  const r = run({ tool_name: 'Edit', cwd: d, tool_input: { file_path: join(d, 'backend/_generated/models.py') } });
  assert.equal(r.status, 0);
});

test('pre: unparseable stdin → exit 0 (fail-open)', () => {
  const r = spawnSync('node', [HOOK], { input: 'not json at all', encoding: 'utf8' });
  assert.equal(r.status, 0);
});
