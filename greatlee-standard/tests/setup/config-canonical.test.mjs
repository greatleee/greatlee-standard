import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveTokens, substituteTokens } from '../../scaffold/scaffold.mjs';
import { PROFILES } from '../profiles.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const tmplPath = join(
  __dirname, '..', '..', 'scaffold', 'templates', 'core', 'house-standard.config.json.tmpl',
);

for (const [name, answers] of Object.entries(PROFILES)) {
  test(`config template substitutes to canonical JSON: ${name}`, () => {
    const raw = readFileSync(tmplPath, 'utf8');
    const out = substituteTokens(raw, deriveTokens(answers));
    const canonical = JSON.stringify(JSON.parse(out), null, 2) + '\n';
    assert.equal(out, canonical);
  });
}
