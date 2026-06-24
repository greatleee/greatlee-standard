// tests/hooks/post-tool-use.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'hooks', 'post-tool-use.mjs');

// lint OFF + no codegen → no `make` invoked → deterministic, no make dependency.
const CONFIG = { paths: { backend: 'backend', frontend: 'frontend' }, gates: { lint: false, specFreshness: true } };

function project(configObj) {
  const d = mkdtempSync(join(tmpdir(), 'post-'));
  if (configObj) {
    mkdirSync(join(d, '.claude'), { recursive: true });
    writeFileSync(join(d, '.claude', 'house-standard.config.json'), JSON.stringify(configObj));
  }
  return d;
}
const run = (cwd, input) => spawnSync('node', [HOOK], { input: JSON.stringify(input), encoding: 'utf8' });

test('post: behavior-source edit → exit 0 + advisory additionalContext', () => {
  const d = project(CONFIG);
  const r = run(d, { tool_name: 'Edit', cwd: d, tool_input: { file_path: join(d, 'backend/pkg/order.py') } });
  assert.equal(r.status, 0);
  const parsed = JSON.parse(r.stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(parsed.hookSpecificOutput.additionalContext, /spec/);
});

test('post: docs edit → exit 0, silent (no advisory)', () => {
  const d = project(CONFIG);
  const r = run(d, { tool_name: 'Edit', cwd: d, tool_input: { file_path: join(d, 'docs/spec/USE-CASES.md') } });
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), '');
});

test('post: config absent → exit 0', () => {
  const d = project(null);
  const r = run(d, { tool_name: 'Edit', cwd: d, tool_input: { file_path: join(d, 'backend/pkg/order.py') } });
  assert.equal(r.status, 0);
});

test('post: unparseable stdin → exit 0 (fail-open)', () => {
  const r = spawnSync('node', [HOOK], { input: '{bad', encoding: 'utf8' });
  assert.equal(r.status, 0);
});
