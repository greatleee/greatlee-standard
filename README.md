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
