import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ok, violation, advisory, merge, emit } from '../../gates/result.mjs';

test('helpers produce the canonical Result shape', () => {
  assert.deepEqual(ok(), { level: 'ok', messages: [] });
  assert.deepEqual(violation('x'), { level: 'violation', messages: ['x'] });
  assert.deepEqual(advisory('y'), { level: 'advisory', messages: ['y'] });
});

test('merge: worst level wins, messages concatenated in order', () => {
  const m = merge([ok(), advisory('a'), violation('v'), advisory('b')]);
  assert.equal(m.level, 'violation');
  assert.deepEqual(m.messages, ['a', 'v', 'b']);
});

test('merge: all ok → ok', () => {
  assert.equal(merge([ok(), ok()]).level, 'ok');
});

test('emit: violation → exit 2 + stderr (any event)', () => {
  const e = emit(violation('boom'), { event: 'PostToolUse' });
  assert.equal(e.code, 2);
  assert.match(e.stderr, /boom/);
  assert.equal(e.stdout, '');
});

test('emit: PreToolUse violation → exit 2 + stderr', () => {
  const e = emit(violation('deny'), { event: 'PreToolUse' });
  assert.equal(e.code, 2);
  assert.match(e.stderr, /deny/);
});

test('emit: PostToolUse advisory → exit 0 + additionalContext JSON', () => {
  const e = emit(advisory('check spec'), { event: 'PostToolUse' });
  assert.equal(e.code, 0);
  const parsed = JSON.parse(e.stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(parsed.hookSpecificOutput.additionalContext, /check spec/);
});

test('emit: ok → exit 0, silent', () => {
  assert.deepEqual(emit(ok(), { event: 'PostToolUse' }), { code: 0, stdout: '', stderr: '' });
});
