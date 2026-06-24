// tests/gates/drift-git.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkDrift } from '../../gates/drift.mjs';

const git = (cwd, ...args) => spawnSync('git', args, { cwd, encoding: 'utf8' });

test('checkDrift integration: working tree is byte- and git-status-invariant after regen', () => {
  const d = mkdtempSync(join(tmpdir(), 'drift-git-'));
  mkdirSync(join(d, 'backend/_generated'), { recursive: true });
  writeFileSync(join(d, 'openapi.json'), '{}');
  writeFileSync(join(d, 'backend/_generated/m.py'), 'COMMITTED');
  git(d, 'init', '-q');
  git(d, 'config', 'user.email', 't@t');
  git(d, 'config', 'user.name', 't');
  git(d, 'add', '.');
  git(d, 'commit', '-qm', 'init');

  // An uncommitted WIP edit to a generated file must survive the drift check.
  writeFileSync(join(d, 'backend/_generated/m.py'), 'UNCOMMITTED-WIP');
  const statusBefore = git(d, 'status', '--porcelain').stdout;

  const config = {
    paths: { backend: 'backend', frontend: 'frontend' },
    gates: { lint: true, specFreshness: true, codegen: { contract: 'openapi.json', regenerate: 'gen', generated: ['**/_generated/**'] } },
  };
  const runner = { make: () => { writeFileSync(join(d, 'backend/_generated/m.py'), 'REGEN-DIFFERENT'); return { toolPresent: true, timedOut: false }; } };

  const r = checkDrift({ config, runner, cwd: d });

  assert.equal(r.level, 'violation');
  assert.equal(git(d, 'status', '--porcelain').stdout, statusBefore, 'git status unchanged by drift check');
  assert.equal(readFileSync(join(d, 'backend/_generated/m.py'), 'utf8'), 'UNCOMMITTED-WIP', 'uncommitted WIP preserved');
});
