import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lintManifest } from '../scaffold/lint-manifest.mjs';

function tmp() { return mkdtempSync(join(tmpdir(), 'hslint-')); }

function setup() {
  const d = tmp();
  mkdirSync(join(d, 'core'), { recursive: true });
  writeFileSync(join(d, 'core', 'A.tmpl'), '');
  writeFileSync(join(d, 'core', 'B.tmpl'), '');
  return d;
}

test('lintManifest: clean when 1:1', () => {
  const d = setup();
  const r = lintManifest({
    templatesDir: d,
    manifest: [{ src: 'core/A.tmpl', dest: 'A', gate: 'core' }, { src: 'core/B.tmpl', dest: 'B', gate: 'core' }],
  });
  assert.deepEqual(r, { orphans: [], missing: [], nonTmpl: [], duplicates: [] });
});

test('lintManifest: detects orphan (template not in manifest)', () => {
  const d = setup();
  const r = lintManifest({ templatesDir: d, manifest: [{ src: 'core/A.tmpl', dest: 'A', gate: 'core' }] });
  assert.deepEqual(r.orphans, ['core/B.tmpl']);
});

test('lintManifest: detects missing (manifest src absent on disk)', () => {
  const d = setup();
  const r = lintManifest({
    templatesDir: d,
    manifest: [
      { src: 'core/A.tmpl', dest: 'A', gate: 'core' },
      { src: 'core/B.tmpl', dest: 'B', gate: 'core' },
      { src: 'core/GONE.tmpl', dest: 'G', gate: 'core' },
    ],
  });
  assert.deepEqual(r.missing, ['core/GONE.tmpl']);
});

test('lintManifest: detects non-.tmpl files and duplicate srcs', () => {
  const d = setup();
  writeFileSync(join(d, 'core', 'stray.txt'), '');
  const r = lintManifest({
    templatesDir: d,
    manifest: [
      { src: 'core/A.tmpl', dest: 'A', gate: 'core' },
      { src: 'core/A.tmpl', dest: 'A2', gate: 'core' },
      { src: 'core/B.tmpl', dest: 'B', gate: 'core' },
    ],
  });
  assert.deepEqual(r.nonTmpl, ['core/stray.txt']);
  assert.deepEqual(r.duplicates, ['core/A.tmpl']);
});

test('lintManifest: owned template is not flagged as orphan', () => {
  const d = setup(); // core/A.tmpl, core/B.tmpl
  const r = lintManifest({
    templatesDir: d,
    manifest: [{ src: 'core/A.tmpl', dest: 'A', gate: 'core' }],
    owned: ['core/B.tmpl'],
  });
  assert.deepEqual(r.orphans, []);
});
