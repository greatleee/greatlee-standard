import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffold } from '../../scaffold/scaffold.mjs';

function tmp(prefix) { return mkdtempSync(join(tmpdir(), prefix)); }

test('scaffold: exec:true entry gets owner-exec bit; default entry does not', () => {
  const templates = tmp('hs-tpl-');
  mkdirSync(join(templates, 'core'), { recursive: true });
  writeFileSync(join(templates, 'core', 'run.sh.tmpl'), '#!/bin/sh\necho {{PROJECT_NAME}}\n');
  writeFileSync(join(templates, 'core', 'plain.txt.tmpl'), 'hello\n');
  const manifestPath = join(templates, 'manifest.json');
  writeFileSync(manifestPath, JSON.stringify([
    { src: 'core/run.sh.tmpl', dest: 'run.sh', gate: 'core', tokens: ['PROJECT_NAME'], exec: true },
    { src: 'core/plain.txt.tmpl', dest: 'plain.txt', gate: 'core', tokens: [] },
  ]));
  const target = tmp('hs-out-');
  scaffold(
    { projectName: 'demo', backend: false, frontend: false },
    { templatesDir: templates, manifestPath, targetDir: target },
  );
  const execMode = statSync(join(target, 'run.sh')).mode;
  const plainMode = statSync(join(target, 'plain.txt')).mode;
  assert.ok((execMode & 0o100) !== 0, 'exec:true file must have owner-exec bit');
  assert.equal(plainMode & 0o100, 0, 'default file must not have exec bit');
});
