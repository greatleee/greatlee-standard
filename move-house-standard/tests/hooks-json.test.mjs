// tests/hooks-json.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hooks = JSON.parse(readFileSync(join(root, 'hooks', 'hooks.json'), 'utf8'));

test('hooks.json: declares PreToolUse and PostToolUse', () => {
  assert.ok(hooks.hooks.PreToolUse);
  assert.ok(hooks.hooks.PostToolUse);
});

test('hooks.json: matchers cover Edit|Write|MultiEdit', () => {
  for (const ev of ['PreToolUse', 'PostToolUse']) {
    assert.equal(hooks.hooks[ev][0].matcher, 'Edit|Write|MultiEdit');
  }
});

test('hooks.json: commands invoke node on the plugin-root hook scripts', () => {
  const pre = hooks.hooks.PreToolUse[0].hooks[0];
  const post = hooks.hooks.PostToolUse[0].hooks[0];
  assert.equal(pre.type, 'command');
  assert.equal(post.type, 'command');
  assert.match(pre.command, /\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/pre-tool-use\.mjs/);
  assert.match(post.command, /\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/post-tool-use\.mjs/);
});

test('hooks.json: referenced hook scripts exist on disk', () => {
  assert.doesNotThrow(() => readFileSync(join(root, 'hooks', 'pre-tool-use.mjs')));
  assert.doesNotThrow(() => readFileSync(join(root, 'hooks', 'post-tool-use.mjs')));
});

test('plugin.json references the hooks file (registration guard)', () => {
  const pj = JSON.parse(readFileSync(join(root, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.equal(pj.hooks, './hooks/hooks.json');
});
