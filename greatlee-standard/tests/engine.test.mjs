import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugifyPkgName } from '../scaffold/scaffold.mjs';

test('slugifyPkgName: hyphen project -> snake_case', () => {
  assert.equal(slugifyPkgName('binary-prediction'), 'binary_prediction');
});

test('slugifyPkgName: mixed case, spaces, runs collapse', () => {
  assert.equal(slugifyPkgName('My  App--Name'), 'my_app_name');
});

test('slugifyPkgName: strips leading/trailing separators', () => {
  assert.equal(slugifyPkgName('-edge.case-'), 'edge_case');
});

test('slugifyPkgName: leading digit gets underscore prefix (valid Python module)', () => {
  assert.equal(slugifyPkgName('2048-game'), '_2048_game');
});

test('slugifyPkgName: empty result throws', () => {
  assert.throws(() => slugifyPkgName('---'), /empty package name/);
});

import { deriveTokens } from '../scaffold/scaffold.mjs';

test('deriveTokens: full answers produce all tokens incl boolean strings', () => {
  const t = deriveTokens({
    projectName: 'binary-prediction',
    paths: { backend: 'backend', frontend: 'frontend' },
    frontend: true,
    modules: { frontend_design: true, codex_review: true },
    standardVersion: '1.0.0',
  });
  assert.deepEqual(t, {
    PROJECT_NAME: 'binary-prediction',
    PKG_NAME: 'binary_prediction',
    BE_PATH: 'backend',
    FE_PATH: 'frontend',
    STANDARD_VERSION: '1.0.0',
    FRONTEND: 'true',
    MODULE_FRONTEND_DESIGN: 'true',
    MODULE_CODEX_REVIEW: 'true',
  });
});

test('deriveTokens: defaults for paths and version; fe off zeroes module flags', () => {
  const t = deriveTokens({ projectName: 'svc' });
  assert.equal(t.BE_PATH, 'backend');
  assert.equal(t.FE_PATH, 'frontend');
  assert.equal(t.STANDARD_VERSION, '0.0.0');
  assert.equal(t.FRONTEND, 'false');
  assert.equal(t.MODULE_FRONTEND_DESIGN, 'false');
  assert.equal(t.MODULE_CODEX_REVIEW, 'false');
});

test('deriveTokens: frontend_design requires frontend (ignored when fe off)', () => {
  const t = deriveTokens({ projectName: 'svc', frontend: false, modules: { frontend_design: true } });
  assert.equal(t.MODULE_FRONTEND_DESIGN, 'false');
});

test('deriveTokens: missing projectName throws', () => {
  assert.throws(() => deriveTokens({}), /projectName is required/);
});

import { resolveGates } from '../scaffold/scaffold.mjs';

test('resolveGates: core always; be default on', () => {
  const g = resolveGates({ projectName: 'x' });
  assert.equal(g.has('core'), true);
  assert.equal(g.has('be'), true);
  assert.equal(g.has('fe'), false);
});

test('resolveGates: be can be turned off explicitly', () => {
  const g = resolveGates({ projectName: 'x', backend: false });
  assert.equal(g.has('be'), false);
});

test('resolveGates: fe and both modules', () => {
  const g = resolveGates({ projectName: 'x', frontend: true, modules: { frontend_design: true, codex_review: true } });
  assert.equal(g.has('fe'), true);
  assert.equal(g.has('module:frontend_design'), true);
  assert.equal(g.has('module:codex_review'), true);
});

test('resolveGates: frontend_design needs fe; codex_review is fe-independent', () => {
  const g = resolveGates({ projectName: 'x', frontend: false, modules: { frontend_design: true, codex_review: true } });
  assert.equal(g.has('module:frontend_design'), false);
  assert.equal(g.has('module:codex_review'), true);
});

import { substituteTokens } from '../scaffold/scaffold.mjs';

test('substituteTokens: replaces all occurrences', () => {
  const out = substituteTokens('{{A}}/{{B}}/{{A}}', { A: 'x', B: 'y' });
  assert.equal(out, 'x/y/x');
});

test('substituteTokens: unknown token throws (catches manifest/template drift)', () => {
  assert.throws(() => substituteTokens('{{NOPE}}', { A: 'x' }), /Unknown token \{\{NOPE\}\}/);
});

test('substituteTokens: leaves non-token braces untouched', () => {
  // lowercase / mixed is not a token; only [A-Z0-9_] uppercase runs are.
  assert.equal(substituteTokens('{ "key": 1 } {{A}}', { A: 'v' }), '{ "key": 1 } v');
});

import { selectEntries, computeOutputs } from '../scaffold/scaffold.mjs';

const MANIFEST = [
  { src: 'core/Makefile.tmpl', dest: 'Makefile', gate: 'core' },
  { src: 'be/pyproject.toml.tmpl', dest: '{{BE_PATH}}/pyproject.toml', gate: 'be' },
  { src: 'fe/package.json.tmpl', dest: '{{FE_PATH}}/package.json', gate: 'fe' },
];

test('selectEntries: keeps only entries whose gate is active', () => {
  const gates = new Set(['core', 'be']);
  const sel = selectEntries(MANIFEST, gates);
  assert.deepEqual(sel.map((e) => e.src), ['core/Makefile.tmpl', 'be/pyproject.toml.tmpl']);
});

test('computeOutputs: resolves {{TOKEN}} in dest paths', () => {
  const tokens = { BE_PATH: 'backend' };
  const out = computeOutputs([MANIFEST[1]], tokens);
  assert.deepEqual(out, [{ src: 'be/pyproject.toml.tmpl', dest: 'backend/pyproject.toml', exec: false }]);
});

import { checkPreconditions, planConflicts } from '../scaffold/scaffold.mjs';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function tmp() { return mkdtempSync(join(tmpdir(), 'hs-')); }

test('checkPreconditions: empty dir passes', () => {
  const d = tmp();
  assert.doesNotThrow(() => checkPreconditions(d));
});

test('checkPreconditions: only .git and README.md allowed', () => {
  const d = tmp();
  mkdirSync(join(d, '.git'));
  writeFileSync(join(d, 'README.md'), '# x');
  assert.doesNotThrow(() => checkPreconditions(d));
});

test('checkPreconditions: any other pre-existing file aborts', () => {
  const d = tmp();
  writeFileSync(join(d, 'package.json'), '{}');
  assert.throws(() => checkPreconditions(d), /not empty/);
});

test('planConflicts: returns dests that already exist', () => {
  const d = tmp();
  mkdirSync(join(d, 'backend'), { recursive: true });
  writeFileSync(join(d, 'backend', 'pyproject.toml'), 'x');
  const conflicts = planConflicts([{ dest: 'Makefile' }, { dest: 'backend/pyproject.toml' }], d);
  assert.deepEqual(conflicts, ['backend/pyproject.toml']);
});

import { writeAll, scaffold } from '../scaffold/scaffold.mjs';
import { readFileSync as rf, existsSync as ex } from 'node:fs';

function makeTemplates() {
  const d = tmp();
  mkdirSync(join(d, 'core'), { recursive: true });
  mkdirSync(join(d, 'be'), { recursive: true });
  writeFileSync(join(d, 'core', 'CLAUDE.md.tmpl'), '# {{PROJECT_NAME}}\n');
  writeFileSync(join(d, 'be', 'pyproject.toml.tmpl'), '[project]\nname = "{{PKG_NAME}}"\n');
  return d;
}

test('writeAll: substitutes content and creates nested dirs', () => {
  const templates = makeTemplates();
  const target = tmp();
  const tokens = { PROJECT_NAME: 'demo', PKG_NAME: 'demo' };
  writeAll(
    [
      { src: 'core/CLAUDE.md.tmpl', dest: 'CLAUDE.md' },
      { src: 'be/pyproject.toml.tmpl', dest: 'backend/pyproject.toml' },
    ],
    { templatesDir: templates, targetDir: target, tokens },
  );
  assert.equal(rf(join(target, 'CLAUDE.md'), 'utf8'), '# demo\n');
  assert.equal(rf(join(target, 'backend', 'pyproject.toml'), 'utf8'), '[project]\nname = "demo"\n');
});

test('scaffold: end-to-end with a fixture manifest; aborts on conflict before writing', () => {
  const templates = makeTemplates();
  const manifestPath = join(templates, 'manifest.json');
  writeFileSync(
    manifestPath,
    JSON.stringify([
      { src: 'core/CLAUDE.md.tmpl', dest: 'CLAUDE.md', gate: 'core' },
      { src: 'be/pyproject.toml.tmpl', dest: '{{BE_PATH}}/pyproject.toml', gate: 'be' },
    ]),
  );
  const target = tmp();
  const res = scaffold(
    { projectName: 'demo', standardVersion: '1.0.0' },
    { templatesDir: templates, manifestPath, targetDir: target },
  );
  assert.deepEqual(res.written.sort(), ['CLAUDE.md', 'backend/pyproject.toml'].sort());
  assert.equal(ex(join(target, 'CLAUDE.md')), true);

  // Re-running into a now-non-empty dir aborts (conflict), no partial writes.
  assert.throws(
    () => scaffold({ projectName: 'demo' }, { templatesDir: templates, manifestPath, targetDir: target }),
    /not empty|existing files/,
  );
});
