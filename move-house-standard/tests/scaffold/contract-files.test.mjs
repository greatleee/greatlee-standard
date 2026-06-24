import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scaffold } from '../../scaffold/scaffold.mjs';
import { PROFILES } from '../profiles.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(__dirname, '..', '..', 'scaffold', 'templates');
const manifestPath = join(__dirname, '..', '..', 'scaffold', 'manifest.json');

function scaffoldInto(profile) {
  const dir = mkdtempSync(join(tmpdir(), 'hs-cf-'));
  scaffold(profile, { templatesDir, manifestPath, targetDir: dir });
  return dir;
}
const read = (d, p) => readFileSync(join(d, p), 'utf8');

for (const name of ['full', 'be-only']) {
  test(`${name}: .spectral.yaml extends spectral:oas`, () => {
    const d = scaffoldInto(PROFILES[name]);
    assert.match(read(d, '.spectral.yaml'), /extends:\s*\["spectral:oas"\]/);
  });

  test(`${name}: .gitignore ignores the contract-validate temp file`, () => {
    const d = scaffoldInto(PROFILES[name]);
    assert.match(read(d, '.gitignore'), /^\.contract-base\.json$/m);
  });
}
