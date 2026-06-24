# move-dev-harness → greatlee-standard 이식 설계

**날짜:** 2026-06-24
**상태:** 승인됨 (설계)

## 1. 목표

`~/orbi/repos/move-dev-harness`의 내용을 `greatlee-standard` 저장소로 이식하되,
두 가지를 제거한다.

1. **회사(orbi/move) 관련 내용 전부** — 브랜딩(마켓플레이스·플러그인·패키지·author 명칭)과
   문서·템플릿에 박힌 회사 고유명사(orbi).
2. **orbi/move에서만 쓰이는 부분** — orbi 표준 추출 의사결정 history 문서, codex 리뷰 봇 결합.

산출물은 회사색을 제거한 개인용 하우스 스탠다드 하니스 플러그인이다. 개념명
`house-standard`("하우스 스탠다드")는 일반 용어이므로 **유지**한다.

## 2. 확정 결정

| 축 | 결정 |
|---|---|
| 가져오는 방식 | **A — 히스토리 없이 새 복사.** 소스 워킹트리에서 `.git`·gitignore 대상(`.omc/`·`worktrees`)·빈 `.conductor/`·최상위 `docs/`를 제외해 복사 → 개명·탈-orbi 편집 → golden 재생성 → fresh 첫 커밋. git 로그에 move/orbi 흔적을 남기지 않는다. |
| 마켓플레이스명 | `move` → `greatlee` |
| 플러그인명 | `house-standard` → `greatlee-standard` (디렉터리·패키지명 동일하게) |
| author | `move` → `greatlee` |
| 개념명 | `house-standard` / "하우스 스탠다드" **유지** (룰·근거·템플릿·golden 전반) |
| 최상위 `docs/` | **통째 제거** (overview·ADR·delta/ops-candidates·superpowers/specs·plans) |
| 옵션 모듈 `frontend_design` | 유지 |
| 옵션 모듈 `codex_review` | **`review`로 개명** + codex 봇 → **CodeRabbit** 재타겟 |
| review 모듈 산출물 | `.coderabbit.yaml` + `pr-review-autofix` 스킬. **AGENTS.md 제거** |
| pr-review-autofix 회신 언어 | 한국어 유지 |
| README | 짧은 `README.md` 신규 (플러그인 정체성 + `/init` 사용법, 회사 무관) |

## 3. 작업 단위

### ① 브랜딩 (`move` → `greatlee`)

- `.claude-plugin/marketplace.json`: `name` `move`→`greatlee`, `owner.name` `move`→`greatlee`,
  `plugins[0].name` `house-standard`→`greatlee-standard`, `plugins[0].source`
  `./move-house-standard`→`./greatlee-standard`. `description`는 개념명이라 유지.
- 플러그인 디렉터리 `move-house-standard/` → `greatlee-standard/` 리네임.
- `greatlee-standard/.claude-plugin/plugin.json`: `name` `house-standard`→`greatlee-standard`,
  `author.name` `move`→`greatlee`.
- `greatlee-standard/package.json`: `name` `move-house-standard-plugin`→`greatlee-standard-plugin`.
  `description`의 "house-standard"는 개념명이라 유지.
- `greatlee-standard/commands/init.md`: 엔진 탐색 glob
  `*house-standard/scaffold/scaffold.mjs` → `*-standard/scaffold/scaffold.mjs`
  (디렉터리 개명에 맞춰; 안 고치면 `/init`이 엔진을 못 찾음). "house-standard scaffolder"
  prose는 개념명이라 유지.
- `.github/workflows/plugin-test.yml`: `paths` 필터와 `working-directory`의
  `move-house-standard` → `greatlee-standard` (3곳).

### ② `codex_review` → `review` 모듈 정체성 개명

엔진·config·테스트·golden 전반의 식별자를 일괄 치환한다.

- 템플릿 디렉터리 `templates/module.codex_review/` → `templates/module.review/`.
- 게이트 문자열 `module:codex_review` → `module:review`:
  `scaffold/manifest.json`(엔트리), `scaffold/scaffold.mjs:46`, `tests/engine.test.mjs`.
- 토큰 `MODULE_CODEX_REVIEW` → `MODULE_REVIEW`:
  `scaffold/scaffold.mjs:35`, `templates/core/house-standard.config.json.tmpl:11`.
- config 키 `modules.codex_review` → `modules.review`:
  `scaffold/scaffold.mjs:46`, `tests/profiles.mjs`, `tests/engine.test.mjs`,
  `tests/setup/setup.test.mjs`, `templates/core/house-standard.config.json.tmpl`,
  golden config json(full/be-only), `commands/init.md`.

### ③ codex 봇 → CodeRabbit (AGENTS.md 제거 → `.coderabbit.yaml`)

- `templates/module.codex_review/AGENTS.md.tmpl` **삭제**.
- `templates/module.review/.coderabbit.yaml.tmpl` **신규**. AGENTS.md의 리뷰 가이드를 옮긴다:
  - `reviews.path_instructions` — `.claude/rules/**`·`.claude/house-standard.md`를 리뷰 지시로
    가리키고, 리뷰 우선순위(정확성 > 보안 > 스펙 일치 > 유지보수성 > 스타일)와
    flag/non-flag 규율(linter가 잡는 스타일·suppression 제안·PR 무관 리팩토링·가상 미래 요구
    금지)을 인코딩.
  - `language: ko-KR` (한국어 리뷰).
  - CodeRabbit 표준 스키마 키만 사용 (구현 시 현행 `.coderabbit.yaml` 스키마 확인).
- `pr-review-autofix` 스킬을 `templates/module.review/.claude/skills/pr-review-autofix/SKILL.md.tmpl`로
  이동. 기본 봇 `codex` → `coderabbit`, description의 "codex, Copilot" → "coderabbit, Copilot",
  "fix the codex comments" → "fix the coderabbit comments". 한국어 회신 유지.
- `scaffold/manifest.json`: AGENTS.md 엔트리 제거 → `.coderabbit.yaml` 엔트리 추가
  (`{ "src": "module.review/.coderabbit.yaml.tmpl", "dest": ".coderabbit.yaml", "gate": "module:review", "tokens": [] }`),
  스킬 엔트리 src 경로·gate를 `module.review`/`module:review`로 갱신.
- `templates/core/.claude/house-standard.md.tmpl`:
  - **C13**(449–453행): "AGENTS.md에 인코딩…(orbi 방식)" → "`.coderabbit.yaml` path_instructions에
    인코딩"으로 고치고 orbi 제거.
  - **C14**(455–458행): "의존: `gh` CLI, bot 리뷰어(기본 `codex`)" → 기본 봇 `coderabbit`.
- `commands/init.md` 질문 ⑤: "codex review bot? — generates `AGENTS.md`" →
  "CodeRabbit review bot? — generates `.coderabbit.yaml`".

### ④ orbi 고유명사 제거 (근거 보존)

`templates/core/.claude/house-standard.md.tmpl`의 orbi 대조 서술에서 회사명만 일반 서술로 치환
(설계 근거 자체는 보존):

- 191행 "orbi의 `use_cases/` 같은 우발적 비대칭" → 회사명 제거 ("`use_cases/`류의 우발적 비대칭").
- 218행 "orbi·개인 프로젝트가 일치한 규칙" → "널리 합의된 규칙" 류.
- 228행 "실증: orbi와 개인 프로젝트가 서로 다른 답" → "여러 코드베이스가 서로 다른 답" 류.
- 451행 "(orbi 방식)" → 제거 (③ C13 편집에 흡수).

### ⑤ 최상위 `docs/` 제거

소스의 최상위 `docs/`(overview·adr·delta-candidates·ops-candidates·superpowers/{specs,plans})는
복사하지 않는다. **단** scaffold 템플릿 내부 `templates/core/docs/`는 신규 프로젝트에 찍히는
산출물이므로 **유지**한다. (본 설계 문서가 사는 `greatlee-standard/docs/superpowers/specs/`는
이식 작업 자체의 산출물로, 소스 docs와 무관하다.)

### ⑥ golden 재생성 + 검증

템플릿·manifest·엔진·config 편집 후:

1. `cd greatlee-standard && make golden-update` (= `node tests/update-golden.mjs`) — golden 스냅샷
   재생성. stale `AGENTS.md` golden 제거, `.coderabbit.yaml` 추가, config json·house-standard.md·
   pr-review-autofix 경로 정합.
2. `make test` (= `node --test`) — engine·lint-manifest·golden(full/be-only 바이트 비교) 통과 확인.
3. `make lint-manifest` — templates ↔ manifest 1:1 정합 확인.

### README 신규

`greatlee-standard/README.md` — 플러그인이 무엇인지(신규 프로젝트에 하우스 스탠다드 가드레일을
찍는 Claude Code 플러그인) + `/init` 사용법 요약. 회사·orbi 무관. `docs/` 제거로 사라지는
설명을 최소 대체.

## 4. 비범위 (Out of Scope)

- `/upgrade` 커맨드 — 소스에서도 미구현. 그대로 미구현.
- 개념명 `house-standard` → `greatlee-standard` 일괄 치환 — 하지 않음(개념명 유지 결정).
- scaffold 출력물(`templates/`)의 아키텍처 룰 내용 변경 — orbi 고유명사 제거(④) 외에는 손대지 않음.
- 로컬/세션 도구(`.omc/`·`.conductor/`) 이식 — gitignore 대상이라 복사하지 않음.

## 5. 리스크 / 주의

- **golden 정합이 통과 게이트다.** 식별자 일괄 치환(②)에서 한 곳이라도 누락되면
  golden 또는 lint-manifest가 깨진다 — `make test` 통과를 완료 기준으로 삼는다.
- **엔진 탐색 glob(①).** 디렉터리 개명 후 `init.md`의 glob을 안 고치면 `/init`이 설치 경로에서
  엔진을 못 찾는다.
- **`.coderabbit.yaml` 스키마.** 구현 시 현행 CodeRabbit 설정 스키마를 확인해
  실재하는 키만 사용한다(`reviews.path_instructions`·`language` 등).
