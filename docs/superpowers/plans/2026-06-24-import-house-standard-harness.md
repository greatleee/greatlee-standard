# move-dev-harness → greatlee-standard 이식 구현 플랜

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `~/orbi/repos/move-dev-harness`의 하우스 스탠다드 하니스 플러그인을 `greatlee-standard` 저장소로 이식하면서 회사(orbi/move) 브랜딩·고유명사·결합을 제거하고 codex 리뷰 봇을 CodeRabbit로 재타겟한다.

**Architecture:** 소스의 git-tracked 트리만 `git archive`로 복사(히스토리·gitignore 대상·최상위 `docs/` 제외) → 브랜딩 일괄 치환 → `codex_review` 모듈을 `review`로 개명하고 CodeRabbit(`​.coderabbit.yaml`)로 전환 → orbi 고유명사 제거 → 매 단계 기존 테스트 하니스(`make test`)와 golden 스냅샷으로 회귀 검증. golden 통과가 완료 게이트다.

**Tech Stack:** Node.js ≥ 20 (built-in `node --test`, 외부 의존 없음), 결정론적 scaffold 엔진(`scaffold.mjs`)·manifest·golden 스냅샷, CodeRabbit `.coderabbit.yaml`.

## Global Constraints

- 개념명 `house-standard` / "하우스 스탠다드"는 **유지** — 브랜딩(`move`)만 `greatlee`로 바꾼다.
- 마켓플레이스명 `greatlee`, 플러그인명·디렉터리·패키지 `greatlee-standard`, author `greatlee`.
- 옵션 모듈: `frontend_design` 유지, `codex_review` → `review`로 개명 + CodeRabbit 재타겟.
- `review` 모듈 산출물: `.coderabbit.yaml` + `pr-review-autofix` 스킬. **`AGENTS.md`는 제거.**
- pr-review-autofix 회신 언어·CodeRabbit 리뷰 언어는 **한국어**(`language: ko-KR`).
- 모든 작업 디렉터리 기준은 `/Users/cdlee/personal/greatlee-standard`. Task 2에서 플러그인 디렉터리가 `move-house-standard` → `greatlee-standard`로 바뀐다 — Task 3 이후 경로는 `greatlee-standard/greatlee-standard/...`.
- 완료 기준: 각 Task 끝에서 `make test`가 통과(소스 기준 160 tests pass). 템플릿/manifest를 바꾼 Task는 `make golden-update` 후 `make test`.
- 소스를 수정하지 않는다 — `~/orbi/repos/move-dev-harness`는 읽기 전용.
- scaffold 템플릿 내부 `templates/core/docs/`는 신규 프로젝트 산출물이므로 **유지**(제거 대상은 하니스 저장소 최상위 `docs/`뿐).

---

## File Structure

이식 후 `greatlee-standard/` 트리 (Task 2 이후 명칭 기준):

```
greatlee-standard/                         (저장소 루트)
├── README.md                              (신규 — Task 5)
├── .gitignore                             (소스 그대로)
├── .claude/rules/human-in-the-loop.md     (소스 그대로)
├── .claude-plugin/marketplace.json        (브랜딩 — Task 2)
├── .github/workflows/plugin-test.yml      (브랜딩 — Task 2)
├── docs/superpowers/{specs,plans}/        (이 이식 작업의 spec·plan만; 소스 docs/는 미반입)
└── greatlee-standard/                      (플러그인 — 디렉터리 개명 Task 2)
    ├── .claude-plugin/plugin.json          (브랜딩 — Task 2)
    ├── package.json                        (브랜딩 — Task 2)
    ├── Makefile
    ├── commands/{init.md,setup.md}         (init.md — Task 2 glob, Task 3 키/prose)
    ├── hooks/…  gates/…
    ├── scaffold/
    │   ├── scaffold.mjs                     (토큰/게이트/키 — Task 3)
    │   ├── setup.mjs  lint-manifest.mjs
    │   ├── manifest.json                    (review 엔트리 — Task 3)
    │   └── templates/
    │       ├── core/.claude/house-standard.md.tmpl   (C13/C14 — Task 3; orbi — Task 4)
    │       ├── core/house-standard.config.json.tmpl  (키/토큰 — Task 3)
    │       ├── module.frontend_design/…    (유지)
    │       └── module.review/              (was module.codex_review — Task 3)
    │           ├── .coderabbit.yaml.tmpl    (신규 — Task 3; AGENTS.md.tmpl 삭제)
    │           └── .claude/skills/pr-review-autofix/SKILL.md.tmpl  (봇 retarget — Task 3)
    └── tests/
        ├── profiles.mjs  engine.test.mjs  setup/setup.test.mjs  (키/토큰 — Task 3)
        ├── update-golden.mjs
        └── golden/{full,be-only}/…          (golden-update로 재생성 — Task 3·4)
```

---

## Task 1: 소스 트리 이식 (히스토리·docs 제외) + 베이스라인 그린

git-tracked 파일만 복사한다. `git archive`는 추적 파일만 담으므로 `.omc/`(gitignore)·`worktrees`(gitignore)·`.conductor/`(빈·untracked)는 자동 제외된다. 최상위 `docs/`는 임시 추출 후 삭제해 반입하지 않는다 — 우리 `docs/superpowers/`(spec·plan)는 임시 디렉터리에 없으므로 보존된다.

**Files:**
- Create (복사): 소스의 추적 트리 전체에서 최상위 `docs/` 제외 → `greatlee-standard/` 루트로 머지
- 보존: 기존 `docs/superpowers/specs/2026-06-24-import-house-standard-harness-design.md`, `docs/superpowers/plans/2026-06-24-import-house-standard-harness.md`

**Interfaces:**
- Produces: `greatlee-standard/move-house-standard/` 플러그인(아직 개명 전), `make test`로 검증 가능한 작업 트리.

- [ ] **Step 1: 임시 디렉터리로 소스 추적 트리 추출**

Run:
```bash
TMP=/private/tmp/claude-501/-Users-cdlee-personal-greatlee-standard/8398896e-2375-46fb-81a9-5c4513e7cc52/scratchpad/import-tree
rm -rf "$TMP" && mkdir -p "$TMP"
git -C /Users/cdlee/orbi/repos/move-dev-harness archive HEAD | tar -x -C "$TMP"
rm -rf "$TMP/docs"
ls -A "$TMP"
```
Expected: `.claude  .claude-plugin  .github  .gitignore  move-house-standard` (docs 없음, .omc/.conductor 없음).

- [ ] **Step 2: 타깃 루트로 머지 복사 (우리 docs/ 보존)**

Run:
```bash
cp -R "$TMP/." /Users/cdlee/personal/greatlee-standard/
ls -A /Users/cdlee/personal/greatlee-standard
```
Expected: `.claude  .claude-plugin  .git  .github  .gitignore  docs  move-house-standard` — `docs/`(우리 spec/plan)와 `move-house-standard/`가 공존.

- [ ] **Step 3: 우리 spec/plan이 살아 있는지 확인**

Run:
```bash
ls /Users/cdlee/personal/greatlee-standard/docs/superpowers/specs /Users/cdlee/personal/greatlee-standard/docs/superpowers/plans
```
Expected: specs/에 `2026-06-24-import-house-standard-harness-design.md`, plans/에 `2026-06-24-import-house-standard-harness.md`. (소스의 다른 specs/plans는 반입되지 않음.)

- [ ] **Step 4: 베이스라인 테스트 — 복사가 온전한지**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/move-house-standard && node --version && make test 2>&1 | tail -8
```
Expected: node `v20+`, 마지막에 `# pass 160` / `# fail 0` (소스와 동일). 실패 시 복사 누락 — Step 1~2 재실행.

- [ ] **Step 5: 커밋**

```bash
cd /Users/cdlee/personal/greatlee-standard
git add -A
git commit -m "chore: import house-standard harness (drop docs/ and history)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 2: 브랜딩 `move` → `greatlee` (디렉터리 개명 + 메타데이터)

브랜딩 5개 파일 + 디렉터리 개명. 이 편집들은 templates/manifest/engine/tests를 건드리지 않으므로 golden·`make test`에 영향이 없다 — 회귀 검증 + 잔존 브랜드 grep으로 확인한다.

**Files:**
- Rename: `move-house-standard/` → `greatlee-standard/`
- Modify: `.claude-plugin/marketplace.json`
- Modify: `greatlee-standard/.claude-plugin/plugin.json`
- Modify: `greatlee-standard/package.json`
- Modify: `greatlee-standard/commands/init.md` (엔진 탐색 glob)
- Modify: `.github/workflows/plugin-test.yml`

**Interfaces:**
- Produces: 플러그인 디렉터리 `greatlee-standard/`. 이후 모든 Task 경로 기준이 `greatlee-standard/greatlee-standard/`.

- [ ] **Step 1: 플러그인 디렉터리 개명**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard
git mv move-house-standard greatlee-standard
```

- [ ] **Step 2: `.claude-plugin/marketplace.json` 편집**

`/Users/cdlee/personal/greatlee-standard/.claude-plugin/marketplace.json` 전체를 다음으로 교체:
```json
{
  "name": "greatlee",
  "owner": { "name": "greatlee" },
  "plugins": [
    {
      "name": "greatlee-standard",
      "source": "./greatlee-standard",
      "description": "Stamp house-standard guardrails into a new project via /init"
    }
  ]
}
```

- [ ] **Step 3: `greatlee-standard/.claude-plugin/plugin.json` 편집**

전체를 다음으로 교체:
```json
{
  "name": "greatlee-standard",
  "version": "1.0.0",
  "description": "Stamp house-standard guardrails into a new project via /init",
  "hooks": "./hooks/hooks.json",
  "author": { "name": "greatlee" }
}
```

- [ ] **Step 4: `greatlee-standard/package.json`의 name 교체**

`"name": "move-house-standard-plugin",` → `"name": "greatlee-standard-plugin",`
(나머지 키는 그대로. `description`의 "house-standard"는 개념명이라 유지.)

- [ ] **Step 5: `greatlee-standard/commands/init.md`의 엔진 탐색 glob 수정**

디렉터리 개명으로 glob이 더는 매칭되지 않는다. 두 줄을 찾아 `house-standard` → `-standard`:

`SCAFFOLD="$(find "$HOME/.claude" "$HOME/.config/claude" -type f -path '*house-standard/scaffold/scaffold.mjs' 2>/dev/null | head -n1)"`
→
`SCAFFOLD="$(find "$HOME/.claude" "$HOME/.config/claude" -type f -path '*-standard/scaffold/scaffold.mjs' 2>/dev/null | head -n1)"`

(같은 블록에 `house-standard/scaffold/scaffold.mjs` 경로 패턴이 또 있으면 동일하게 `-standard/scaffold/scaffold.mjs`로. "house-standard scaffolder" 같은 prose 문구는 개념명이라 유지.)

- [ ] **Step 6: `.github/workflows/plugin-test.yml`의 경로 3곳 교체**

`move-house-standard` → `greatlee-standard` (3곳: push paths, pull_request paths, working-directory):
```yaml
name: plugin-test
on:
  push: { paths: ['greatlee-standard/**'] }
  pull_request: { paths: ['greatlee-standard/**'] }
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: greatlee-standard } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: node scaffold/lint-manifest.mjs
      - run: node --test
```

- [ ] **Step 7: 회귀 테스트 — 새 경로에서 그린 유지**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard && make test 2>&1 | tail -5
```
Expected: `# pass 160` / `# fail 0`.

- [ ] **Step 8: 잔존 `move` 브랜드 grep (커밋·우리 docs 제외)**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard
grep -rniIw 'move' . --include='*.json' --include='*.yml' --include='*.md' \
  | grep -v '/docs/superpowers/' | grep -v '/.git/'
```
Expected: 출력 없음 (브랜드 `move` 잔존 0). `docs/superpowers/`의 이식 기록은 제외 — 거기엔 `move-dev-harness` 등 소스명이 남는 게 정상.

- [ ] **Step 9: 커밋**

```bash
cd /Users/cdlee/personal/greatlee-standard
git add -A
git commit -m "refactor: rebrand move -> greatlee (marketplace, plugin, dir)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 3: `codex_review` 모듈 → `review` + CodeRabbit 재타겟

식별자 일괄 개명(`codex_review`→`review`, `MODULE_CODEX_REVIEW`→`MODULE_REVIEW`, `module:codex_review`→`module:review`)과 산출물 전환(`AGENTS.md` 삭제 → `.coderabbit.yaml` 신설, pr-review-autofix 기본 봇 `codex`→`coderabbit`, C13/C14 근거 갱신)을 한 묶음으로 한다. 먼저 테스트를 새 식별자로 고쳐 RED를 만들고, 엔진·템플릿을 맞춰 GREEN으로 되돌린다.

이하 모든 경로는 `/Users/cdlee/personal/greatlee-standard/greatlee-standard/` 기준.

**Files:**
- Modify (test): `tests/profiles.mjs`, `tests/engine.test.mjs`, `tests/setup/setup.test.mjs`
- Modify (engine/config): `scaffold/scaffold.mjs`, `scaffold/manifest.json`, `scaffold/templates/core/house-standard.config.json.tmpl`
- Rename: `scaffold/templates/module.codex_review/` → `scaffold/templates/module.review/`
- Delete: `scaffold/templates/module.review/AGENTS.md.tmpl`
- Create: `scaffold/templates/module.review/.coderabbit.yaml.tmpl`
- Modify: `scaffold/templates/module.review/.claude/skills/pr-review-autofix/SKILL.md.tmpl`
- Modify (rationale/docs): `scaffold/templates/core/.claude/house-standard.md.tmpl`, `commands/init.md`
- Regenerate: `tests/golden/{full,be-only}/**`

**Interfaces:**
- Consumes: 게이트 이름 규약 `core`/`be`/`fe`/`module:frontend_design` (불변), 토큰 치환 `{{UPPERCASE}}` 규약, golden 합성(`update-golden.mjs` → PROFILES → runInit).
- Produces: 모듈 정체성 `review` (gate `module:review`, token `MODULE_REVIEW`, config 키 `modules.review`), 산출물 `.coderabbit.yaml` + `pr-review-autofix`(기본 봇 `coderabbit`).

- [ ] **Step 1: 테스트를 새 식별자로 갱신 (RED 유도)**

`tests/profiles.mjs` — 두 줄:
- `    modules: { frontend_design: true, codex_review: true },` → `    modules: { frontend_design: true, review: true },`
- `    modules: { frontend_design: false, codex_review: false },` → `    modules: { frontend_design: false, review: false },`

`tests/engine.test.mjs` — 다음을 치환:
- L32: `    modules: { frontend_design: true, codex_review: true },` → `    modules: { frontend_design: true, review: true },`
- L43: `    MODULE_CODEX_REVIEW: 'true',` → `    MODULE_REVIEW: 'true',`
- L54: `  assert.equal(t.MODULE_CODEX_REVIEW, 'false');` → `  assert.equal(t.MODULE_REVIEW, 'false');`
- L81: `  const g = resolveGates({ projectName: 'x', frontend: true, modules: { frontend_design: true, codex_review: true } });` → `…modules: { frontend_design: true, review: true } });`
- L84: `  assert.equal(g.has('module:codex_review'), true);` → `  assert.equal(g.has('module:review'), true);`
- L87 (테스트명): `test('resolveGates: frontend_design needs fe; codex_review is fe-independent', () => {` → `test('resolveGates: frontend_design needs fe; review is fe-independent', () => {`
- L88: `  const g = resolveGates({ projectName: 'x', frontend: false, modules: { frontend_design: true, codex_review: true } });` → `…modules: { frontend_design: true, review: true } });`
- L90: `  assert.equal(g.has('module:codex_review'), true);` → `  assert.equal(g.has('module:review'), true);`

`tests/setup/setup.test.mjs` — 두 줄:
- L30: `  assert.deepEqual(c.modules, { frontend_design: true, codex_review: true });` → `…{ frontend_design: true, review: true });`
- L40: `  assert.deepEqual(c.modules, { frontend_design: false, codex_review: false });` → `…{ frontend_design: false, review: false });`

- [ ] **Step 2: 테스트 실행 — RED 확인**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard && make test 2>&1 | tail -15
```
Expected: FAIL. `deriveTokens` 테스트가 `MODULE_REVIEW`를 기대하지만 엔진은 아직 `MODULE_CODEX_REVIEW`를 내보내 deepEqual 불일치, `resolveGates`가 `module:review` 미존재로 실패, golden도 불일치. `# fail`이 0보다 큼.

- [ ] **Step 3: 엔진 `scaffold/scaffold.mjs` 갱신**

- L35: `    MODULE_CODEX_REVIEW: mods.codex_review ? 'true' : 'false',` → `    MODULE_REVIEW: mods.review ? 'true' : 'false',`
- L46: `  if (mods.codex_review) gates.add('module:codex_review');` → `  if (mods.review) gates.add('module:review');`

- [ ] **Step 4: config 템플릿 `scaffold/templates/core/house-standard.config.json.tmpl` 갱신**

- L11: `    "codex_review": {{MODULE_CODEX_REVIEW}}` → `    "review": {{MODULE_REVIEW}}`

- [ ] **Step 5: 템플릿 디렉터리 개명 + AGENTS.md 삭제**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard
git mv scaffold/templates/module.codex_review scaffold/templates/module.review
git rm scaffold/templates/module.review/AGENTS.md.tmpl
```

- [ ] **Step 6: `.coderabbit.yaml.tmpl` 신설**

`scaffold/templates/module.review/.coderabbit.yaml.tmpl` 생성 (토큰 없음 — verbatim 복사됨):
```yaml
# yaml-language-server: $schema=https://storage.googleapis.com/coderabbit_public_assets/schema.v2.json
language: ko-KR
tone_instructions: >-
  Order findings blockers -> questions -> nits. Prioritize correctness and
  test-integrity (hard blockers) > security > spec-conformance > maintainability >
  style. Cite each finding by file:line and the specific rule file + section; do not
  paraphrase the rule. Do NOT flag style a linter already catches (ruff/prettier/
  eslint/mypy), never propose suppressions (eslint-disable / # noqa / type: ignore),
  do not request refactors unrelated to the PR's purpose, hypothetical future
  requirements, or docstrings when identifiers are already clear.
reviews:
  profile: assertive
  path_instructions:
    - path: "**/*"
      instructions: >-
        Consult the project conventions and their rationale while reviewing:
        .claude/rules/*.md (common, apply to every file), .claude/rules/be/*.md
        (backend), .claude/rules/fe/*.md (frontend), and .claude/house-standard.md
        (rationale and anchors). Cite the specific rule file + section in each finding.
        Test-integrity violations (.claude/rules/testing.md, C12) are hard blockers —
        same severity as correctness and security.
```

- [ ] **Step 7: manifest의 review 엔트리 교체**

`scaffold/manifest.json`의 마지막 두 엔트리(`module.codex_review/AGENTS.md.tmpl`, `module.codex_review/.claude/skills/...`)를 다음으로 교체:
```json
  { "src": "module.review/.coderabbit.yaml.tmpl", "dest": ".coderabbit.yaml", "gate": "module:review", "tokens": [] },
  { "src": "module.review/.claude/skills/pr-review-autofix/SKILL.md.tmpl", "dest": ".claude/skills/pr-review-autofix/SKILL.md", "gate": "module:review", "tokens": [] }
```

- [ ] **Step 8: lint-manifest로 templates↔manifest 1:1 확인**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard && node scaffold/lint-manifest.mjs
```
Expected: `manifest ok: N entries, all templates accounted for` (orphan/missing 0 — `.coderabbit.yaml.tmpl`이 manifest에 있고 `AGENTS.md.tmpl`은 양쪽에서 사라짐).

- [ ] **Step 9: pr-review-autofix 스킬 봇 retarget**

`scaffold/templates/module.review/.claude/skills/pr-review-autofix/SKILL.md.tmpl`:
- L3 description 내 `bot review comments (codex, Copilot, etc.)` → `bot review comments (coderabbit, Copilot, etc.)`
- 같은 줄 `"fix the codex comments on PR N"` → `"fix the coderabbit comments on PR N"`
- L16: `- \`[bot]\` (optional): reviewer bot login. Default: \`codex\`.` → `- \`[bot]\` (optional): reviewer bot login. Default: \`coderabbit\`.`
(한국어 회신·나머지 절차는 그대로.)

- [ ] **Step 10: house-standard.md.tmpl C13/C14 근거 갱신**

`scaffold/templates/core/.claude/house-standard.md.tmpl`.

C13 본문 두 문장 교체 — old:
```
정확성 > 보안 > 스펙 일치 > 유지보수성 > 스타일. **AGENTS.md에 인코딩**하고 별도 리뷰 봇을 미채택한
이유는 AGENTS.md 하나로 충분하기 때문(orbi 방식). linter가 잡는 스타일·PR 무관 리팩토링·가상 미래
```
new:
```
정확성 > 보안 > 스펙 일치 > 유지보수성 > 스타일. **`.coderabbit.yaml`의 `path_instructions`에
인코딩**해 리뷰 봇이 룰·근거를 인용하도록 한다. linter가 잡는 스타일·PR 무관 리팩토링·가상 미래
```

C14 마지막 줄 — old: `유효성 판단은 C13 우선순위를 따른다. 의존: \`gh\` CLI, bot 리뷰어(기본 \`codex\`).`
new: `유효성 판단은 C13 우선순위를 따른다. 의존: \`gh\` CLI, bot 리뷰어(기본 \`coderabbit\`).`

- [ ] **Step 11: `commands/init.md` 질문·예시 갱신**

- 질문 ⑤: `5. **codex review bot?** (recommended: yes) — generates \`AGENTS.md\`.` → `5. **CodeRabbit review bot?** (recommended: yes) — generates \`.coderabbit.yaml\`.`
- ANSWERS 예시 JSON: `"modules": { "frontend_design": true, "codex_review": true }` → `"modules": { "frontend_design": true, "review": true }`

- [ ] **Step 12: golden 재생성**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard && make golden-update
```
Expected: `golden/full: N files` / `golden/be-only: M files`. golden 디렉터리가 전체 재생성되어 stale `AGENTS.md`가 사라지고 `.coderabbit.yaml`(full만)·`modules.review`·갱신된 house-standard.md가 반영됨.

- [ ] **Step 13: 테스트 실행 — GREEN 확인**

Run:
```bash
make test 2>&1 | tail -8
```
Expected: `# pass 160` / `# fail 0`. (테스트 수는 동일 — 식별자만 바뀜.)

- [ ] **Step 14: golden 내용 스폿 체크**

Run:
```bash
test -f tests/golden/full/.coderabbit.yaml && echo "coderabbit.yaml OK"
test ! -e tests/golden/full/AGENTS.md && echo "AGENTS.md gone OK"
grep -q '"review": true' tests/golden/full/.claude/house-standard.config.json && echo "config key OK"
grep -q 'coderabbit' tests/golden/full/.claude/skills/pr-review-autofix/SKILL.md && echo "skill bot OK"
```
Expected: 네 줄 모두 `… OK`.

- [ ] **Step 15: 커밋**

```bash
cd /Users/cdlee/personal/greatlee-standard
git add -A
git commit -m "refactor(review): rename codex_review module -> review, retarget to CodeRabbit

- codex_review -> review (gate, token, config key) across engine/config/tests
- drop AGENTS.md, emit .coderabbit.yaml (ko-KR, path_instructions -> rules)
- pr-review-autofix default bot codex -> coderabbit
- house-standard C13/C14 rationale updated

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 4: orbi 고유명사 제거 (설계 근거 보존)

`house-standard.md.tmpl`의 orbi 대조 서술 3곳에서 회사명만 제거하고 설계 근거 문장은 보존한다. (451행 "(orbi 방식)"은 Task 3 C13 재작성에 이미 흡수됨.) 템플릿만 바뀌므로 golden 재생성으로 golden까지 정합된다.

**Files:**
- Modify: `greatlee-standard/scaffold/templates/core/.claude/house-standard.md.tmpl` (191/218/228행)
- Regenerate: `tests/golden/{full,be-only}/.claude/house-standard.md`

**Interfaces:**
- Consumes: golden 합성(`make golden-update`).
- Produces: orbi 고유명사 0인 산출물 템플릿.

- [ ] **Step 1: 191행 — `orbi의` 제거**

old: `- 오케스트레이션 레이어를 \`application/\`으로 통일한 건 orbi의 \`use_cases/\` 같은 *우발적* 비대칭을`
new: `- 오케스트레이션 레이어를 \`application/\`으로 통일한 건 \`use_cases/\`류의 *우발적* 비대칭을`

- [ ] **Step 2: 218행 — 회사 대조를 일반 서술로**

old: `  영속성 세부가 도메인으로 샌다. orbi·개인 프로젝트가 일치한 규칙("Domain never sees an ORM`
new: `  영속성 세부가 도메인으로 샌다. 널리 합의된 규칙("Domain never sees an ORM`

- [ ] **Step 3: 228행 — orbi 실증 괄호 제거**

old: `교과서 DDD가 복수의 정당한 패턴을 제시하는 지점이라(실증: orbi와 개인 프로젝트가 서로 다른 답을`
및 다음 줄 `  골랐다) 룰로 고정한다. 한 operation 내부의 쓰기·효과는 A13, 비동기 인프라는 A14.`
→ 두 줄을 다음 한/두 줄로:
`교과서 DDD가 복수의 정당한 패턴을 제시하는 지점이라 룰로 고정한다. 한 operation 내부의 쓰기·효과는`
`A13, 비동기 인프라는 A14.`

- [ ] **Step 4: 템플릿에 orbi 잔존 0 확인**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard
grep -rniI 'orbi' scaffold/templates/ ; echo "exit=$?"
```
Expected: `forbidden`(=f**orbi**dden) 같은 단어 외에 고유명사 `orbi` 매치 없음. (`grep -niI 'orbi'`가 `forbidden` 줄을 잡으면 그건 무해 — 정규식 `\borbi\b`로 재확인: `grep -rniIE '\borbi\b' scaffold/templates/`는 출력 0이어야 함.)

- [ ] **Step 5: golden 재생성 + 테스트**

Run:
```bash
make golden-update && make test 2>&1 | tail -6
```
Expected: `# pass 160` / `# fail 0`. golden house-standard.md에도 orbi가 사라짐.

- [ ] **Step 6: 커밋**

```bash
cd /Users/cdlee/personal/greatlee-standard
git add -A
git commit -m "docs(house-standard): drop orbi proper nouns, keep rationale

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 5: README 신설 + 잔존 참조 최종 스윕

`docs/` 제거로 사라진 "이게 뭔지" 설명을 짧은 README로 대체하고, 제품 트리에 orbi/move/codex 잔존이 없는지 최종 확인한다.

**Files:**
- Create: `greatlee-standard/README.md` (저장소 루트)

**Interfaces:**
- Consumes: 없음.
- Produces: 저장소 진입 문서.

- [ ] **Step 1: `README.md` 생성**

`/Users/cdlee/personal/greatlee-standard/README.md`:
```markdown
# greatlee-standard

신규(greenfield) 프로젝트에 **하우스 스탠다드** 가드레일(아키텍처 룰·linter 강제·훅·게이트)을
한 번에 찍어내고 edit/commit/push/CI 시점에 강제하는 Claude Code 플러그인 마켓플레이스.

## 구성

- `greatlee-standard/` — 플러그인 본체.
  - `commands/init.md` — `/init`: 신규 프로젝트에 가드레일을 스캐폴딩.
  - `commands/setup.md` — `/setup`: 호스트 config의 런타임 스위치 편집.
  - `scaffold/` — 결정론적 scaffold 엔진(`scaffold.mjs`)·`manifest.json`·템플릿·golden 테스트.
  - `gates/`·`hooks/` — edit-time/commit/push/CI 강제 게이트.
- `docs/superpowers/` — 이 저장소를 만든 spec·plan 기록.

## 사용

1. 마켓플레이스를 Claude Code 플러그인으로 추가한다.
2. 빈 신규 프로젝트에서 `/init`을 실행해 질문(백엔드 경로, 프론트엔드 유무, 옵션 모듈)에
   답하면 엔진이 가드레일을 호스트에 생성한다 (scaffold-then-own — 생성 후엔 프로젝트 소유).
3. 옵션 모듈: `frontend_design`(Tailwind + shadcn/ui), `review`(CodeRabbit `.coderabbit.yaml`
   + `pr-review-autofix` 스킬).

## 개발

```bash
cd greatlee-standard
make test            # 엔진 + lint-manifest + golden(바이트 비교)
make golden-update   # 템플릿 변경 후 golden 스냅샷 재생성
```
```

- [ ] **Step 2: 제품 트리 잔존 참조 최종 스윕**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard
echo "== brand move ==" ; grep -rniIw 'move' . --include='*.json' --include='*.yml' --include='*.md' --include='*.mjs' --include='*.tmpl' | grep -v '/docs/superpowers/' | grep -v '/.git/'
echo "== orbi ==" ; grep -rniIE '\borbi\b' . --include='*.md' --include='*.mjs' --include='*.json' --include='*.tmpl' | grep -v '/docs/superpowers/' | grep -v '/.git/'
echo "== codex ==" ; grep -rniI 'codex' . --include='*.md' --include='*.mjs' --include='*.json' --include='*.tmpl' | grep -v '/docs/superpowers/' | grep -v '/.git/'
```
Expected: 세 섹션 모두 출력 없음. (`docs/superpowers/`의 이식 spec/plan은 의도적으로 제외 — 거기엔 소스명·codex_review가 history로 남는 게 정상.)

- [ ] **Step 3: 최종 테스트**

Run:
```bash
cd /Users/cdlee/personal/greatlee-standard/greatlee-standard && make test 2>&1 | tail -6
```
Expected: `# pass 160` / `# fail 0`.

- [ ] **Step 4: 커밋**

```bash
cd /Users/cdlee/personal/greatlee-standard
git add -A
git commit -m "docs: add README

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## 잔여 결정 (구현 후)

- `docs/superpowers/`의 이식 spec·plan은 소스명(`move-dev-harness`)·`codex_review`를 history로 포함한다. "orbi/move 흔적 0"을 끝까지 원하면 구현 완료 후 이 두 문서를 제거할 수 있다 — 기본은 이식 기록으로 보존.
- `/upgrade` 커맨드는 소스에서도 미구현 — 범위 밖.
