// tests/gates/paths.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toRepoRelative } from '../../gates/paths.mjs';

test('toRepoRelative: file within project → relative POSIX path, within=true', () => {
  assert.deepEqual(toRepoRelative('/proj', '/proj/backend/_generated/m.py'), {
    rel: 'backend/_generated/m.py',
    within: true,
  });
});

test('toRepoRelative: file outside project (../) → within=false', () => {
  const { rel, within } = toRepoRelative('/proj', '/other/backend/_generated/m.py');
  assert.equal(within, false);
  assert.ok(rel.startsWith('../'));
});

test('toRepoRelative: path equal to cwd → within=false', () => {
  assert.deepEqual(toRepoRelative('/proj', '/proj'), { rel: '', within: false });
});

test('toRepoRelative: parent of cwd → within=false', () => {
  assert.deepEqual(toRepoRelative('/proj/sub', '/proj'), { rel: '..', within: false });
});

test('toRepoRelative: nested file deep within → within=true', () => {
  assert.equal(toRepoRelative('/proj', '/proj/a/b/c/d.ts').within, true);
});
