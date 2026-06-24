# House Standard — Rationale & Reference

> 규범(무엇)은 `.claude/rules/`에 산다. 이 문서는 그 **이유(왜)** 만 적는다 — 트레이드오프,
> BE/FE 공통 아키텍처 철학(단방향 의존 + 최상위 조합), 원칙적 비대칭. 룰이 아니므로 `paths`
> frontmatter가 없고 자동 주입되지 않는다(필요할 때 읽는다). rules가 이 문서의 섹션
> 라벨/앵커(`.claude/house-standard.md#a10`, "(C12)" 등)로 근거를 가리킨다 — **A·C 섹션을
> 재번호하면 rule의 앵커도 함께 갱신**한다. 이유를 설명하다 norm 단어가 묻어나는 건 어쩔 수
> 없지만, 명령형 do/don't를 *재서술*하지는 않는다(그건 rules의 몫).

## A. 구조

A는 세 블록으로 나뉜다 — **A-공통**(BE/FE 횡단) · **A-BE**(백엔드) · **A-FE**(프론트엔드).

- **A-공통**: A1 계약 우선 · A2 문서 SoT 레이어 · A3 스펙 시스템 · A4 워크플로 · A5 게이트 배치 · A6 단위 어휘 · A7 테스트 조직 · A8 시간·날짜
- **A-BE**: A9 레이어/구조 · A10 도메인 모델 · A11 어댑터·경계 · A12 경계 간 호출 · A13 트랜잭션·effect 경계 · A14 비동기 인프라
- **A-FE**: A15 구조 · A16 도메인 검증 · A17 상태·데이터·경로

BE와 FE는 표면이 다르되 **원칙은 공통**이다 — 단방향 의존 + 최상위에서 조합.
BE를 도메인 레이어로(A9), FE를 feature 슬라이스로(A15) 가르는 것은 *우발적*이 아니라
*원칙적* 비대칭이다 (A10/A16의 Pydantic↔zod 비대칭과 같은 성격) —
BE는 권위 있는 도메인 모델을 소유하고, FE는 contract를 소비하며 화면을 조합하기 때문.

---

## A-공통 — BE/FE 횡단

### A1. 계약 우선 — 스키마 우선

계약을 중립 산출물(`openapi.json`)로 **먼저** 확정하면 BE/FE를 병렬로 진행할 수 있다(AI
에이전트 동시 투입 포함) — FE는 codegen + fake로 즉시 착수한다. BE(Pydantic)·FE(TS+zod)가
모두 계약의 derivative라 드리프트 게이트가 양방향 대칭이 되고, 구조적으로 드리프트가 불가능해진다.

**계약 포맷을 JSON으로** 둔 근거는 *LLM 생성 신뢰성*이다: 들여쓰기가 비의미라 깊게 중첩된
OpenAPI에서 indentation drift가 없고, YAML의 타입 강제 함정(`no`→false, `3.0`→number)이 없으며,
prettier 정규화로 드리프트 게이트가 안정적이다. 토큰·주석·사람 diff에서 YAML이 유리하지만 생성
신뢰성을 우선했다(B10 결정론적 codegen 전제와 정합).

엔진(훅)을 방향 중립으로 둔 건 source/derivative 경로 결정을 호스트 config에 위임하기 위해서다 —
프로젝트마다 답이 달라질 수 있는 것은 엔진에 박지 않는다.

### A2. 문서 SoT 레이어

문서/프로젝트 수준에 경량 5레이어(+Code) SoT를 둔다. 각 레이어를 변경 빈도로 가르는 게 핵심 —
빈도가 다른 것을 한 곳에 섞으면 안정적인 것이 휘발적인 것 때문에 흔들린다.

| 레이어 | 변경 빈도 | 역할 |
|---|---|---|
| **Charter**(Strategy) | 거의 불변 | 정체성·"왜 만드는가". 전략이 바뀔 때만 |
| **ADR** | 결정마다 (snapshot) | 결정 이력. accepted ADR은 supersede-only |
| **Conventions** | 진화 시 (living) | 룰 (`.claude/rules/`) |
| **Functional spec** | 외부 동작 변경 시 | 동작 명세 (A3, AC 포함) |
| **Plan** | Phase당 (disposable) | 작업 계획. 실행 후 archive |

**구현 설계 문서를 별도 SoT 레이어로 두지 않는** 이유: 코드가 'how'의 SoT이고, 구현 *결정*은
ADR·*계획*은 Plan에 들어가므로 `specs/impl/` 같은 전용 경로는 중복이다(충돌 시 코드/Functional이
권위, 안 적힌 의도는 미기록 — 암묵 SoT를 만들지 않는다). AI-workflow 스냅샷 레이어도 두지 않고
AC는 Functional에 흡수한다.

### A3. 스펙 시스템

**레지스트리 + per-Use Case 파일**(sdf-dx 포맷 기반)로 둔 건 인덱스 1장과 UC별 권위 파일을 1:1로
묶어 커버리지를 기계적으로 검증하기 위해서다.

**스펙 단계부터 Bounded Context를 가르는** 이유: 스펙과 코드가 같은 BC 경계를 공유해야 A12 BC
분리와 한 세트로 움직이고 스펙→코드 추적이 경계에서 끊기지 않는다. Use Case 본문을 하이브리드
(이벤트 스토밍 포함)로 둔 건 LLM 기반 BC 추출의 입력을 스펙이 직접 제공하기 위해서다.

**functional 스펙에 wire 디테일(필드명·타입·HTTP status·엔드포인트)을 넣지 않는** 이유는 스펙↔
구현 결합 차단이다 — wire 리네임이 functional 수정을 강요하면 안 된다. 자연어 의미 라벨 + 명명된
거부 카테고리면 충분하고, actor가 사람이면 user surface만 다루므로 그 전부를 E2E로 만들 수 있다.

**신선도를 차단 게이트가 아니라 모델 매개 경고로** 둔 건 "스펙 고쳤는데 코드 고쳤나"가 판단의
영역이라 기계 차단에 안 맞기 때문이다. "코드만 고쳤는데 스펙 수정이 필요한가"를 PostToolUse·
pre-push 경고로만 띄우고 모델이 판단한다(직접 수정/스킵/질문). `spec-none` 탈출 라벨을 안 두는
이유: 게이트가 로컬에서 발동하므로 불필요하고 탈출구는 남용된다.

**시나리오→E2E를 단방향으로만** 검사하는 이유: 모든 사용자 시나리오(AC·예외·엣지 포함)는 검증
E2E가 있어야 하지만 E2E만 있고 시나리오가 없는 경우(고아 E2E)는 막을 이유가 없다. 연결은 시나리오
ID(`UC-NNN-Sn`)를 E2E 제목에 포함시키는 규약으로 한다. **E2E를 fake 레인과 real 스택 레인 둘로**
가르는 건 빠른 e2e(MSW 제어 응답)와 통합 e2e(docker compose 전체 스택)를 한 환경에 섞으면 둘 다
나빠지기 때문이다.

**두 e2e 레인이 동일 시나리오 스위트를 공유**(1회 작성 + 백엔드 MSW↔real 스왑)하는 이유: 같은
사용자 시나리오를 빠른 fake 레인과 통합 real 레인에서 다 검증하되 케이스 중복 작성 자체가 drift원
이라 한 번만 쓴다. fake 레인은 빠르므로 BE 무관 UI 엣지·강제 transport 실패를 더 얹은 superset이다.
**full e2e를 실행 단위로 host 격리**(고정 포트 금지·run-scoped compose project/network/volume/DB)
하는 건 한 host에서 동시에 여러 번 실행해도 포트 충돌로 lag/hang 하지 않게 하기 위해서다(포트
범위·오케스트레이션·동시 실행 수는 host config).

### A4. 워크플로 — spec → plan → execute

작업은 spec → plan → execute 파이프라인으로 흐른다. **모든 PR을 단독 배포 가능하게** 두는 이유는
미완성 코드가 먼저 머지되는 위험을 차단하기 위해서다 — 그래서 하나의 변경에 필요한 레이어(스펙·
계약·구현·테스트)를 한 PR에 함께 싣고 레이어별로 쪼개지 않는다. 단 스펙·계약은 실제로 바뀔 때만
포함한다 — 안 바뀌는데 동반 수정하면 불필요한 노이즈가 된다.

### A5. 게이트 배치

게이트는 시점별로 강도를 나눈다 — edit-time은 즉시 피드백(주로 경고), commit/push/CI는 차단.
설계 판단의 근거만 적는다(시점별 실행 항목 표는 훅 config가 SoT):

- **Stop 훅을 쓰지 않는** 이유: 발동 조건이 까다로워(세션 연속·중단 시 누락) 신뢰할 수 없다 —
  세션 중 드리프트·스펙 신선도 경고는 편집 직후 **PostToolUse**가 맡고 최종 보증은 pre-push·CI다.
- **드리프트 검사가 검사만 하는**(재생성 → `git diff --exit-code` → 안내) 이유: 훅이 커밋 내용을
  직접 변형(자동 재생성+stage)하면 의도치 않은 변경이 끼어든다. codegen은 개발 시점이 정상 경로이고
  훅·CI는 세션 밖 경로(손 편집·rebase/merge)를 막는 백스톱이다.
- **경계 강제를 lint에 포함**하는 이유: BE import-linter(A11)·FE `import/no-restricted-paths`(A15)가
  모든 시점(edit·commit·push·CI)에서 작동해야 경계 위반이 어디서도 새지 않는다.
- 계약 검증(spectral·oasdiff)을 `openapi.json` 변경 시 돌리는 건 codegen 드리프트 검사와 한 세트다.

### A6. 단위 어휘 — Bounded Context · Use Case · 시나리오 · operation

명세와 코드에서 "단위"가 가리키는 대상이 층마다 다른데, 입도가 다른 층에 같은 이름을 쓰면
충돌한다. 그래서 어휘를 고정한다 — 명세는 **Bounded Context로 먼저** 가른 뒤 그 안에 Use Case
(사용자 목표), Use Case 안에 시나리오(검증 경로)를 둔다. 특히 코드의 `features/<bc>/`(A15)는
**BC**를, Gherkin `Feature:`는 **한 Use Case**를 가리킨다(서로 다른 층) — 그래서 코드 단위를
"use case"라고 부르지 않는다(Use Case는 명세 전용어).

- **BC**: 명세·코드 공통 파티션(DDD 전략 설계). 명세 단계부터 가르고 코드 BC(A12·A15)·테스트(A7)·
  에이전트 작업 단위와 1:1.
- **Use Case**(`UC-NNN`): 한 사용자 목표. 한 BC 소속. = Gherkin `Feature:` 블록.
- **시나리오**(`UC-NNN-Sn`): Use Case 안의 구체 경로 하나. = Gherkin `Scenario:`. (E2E 게이트 단위, A3.)
- **operation**(코드): `application/`의 단일 조작(command/query). 호출·트랜잭션 규율은 A12·A13.

매핑(BC 1:N Use Case, Use Case 1:N 시나리오)을 느슨하게 두고 강제하지 않는 이유: 게이트가
시나리오→E2E라 Use Case↔코드 매핑에 의존할 필요가 없기 때문이다.

### A7. 테스트 조직 — BC 서브트리 안 `tests/` 폴더

테스트를 소스와 같은 BC 서브트리 안 `tests/`에 두고 별도 루트 테스트 트리를 두지 않는 이유:
소스가 day-1부터 BC로 분리되므로(A12) 테스트도 자동으로 BC로 분리되고, BC 경계가 곧 에이전트의
병렬 작업·쓰기 권한 단위라 소스+테스트가 한 경계 안에 묶여야 한 에이전트가 BC 하나를 통째로 충돌
없이 가져간다. BE는 레이어별 `tests/`, FE는 세그먼트별 `tests/` — 형태는 같다(루트로 빼지 않되
`tests/` 폴더로 묶음, FE colocation과 대칭).

경계·순도 게이트가 `**/tests/`를 제외하는 이유: colocate한 도메인 테스트가 fake/협력자를
import해도 경계 위반으로 잡히면 안 되기 때문이다(BE·FE 공통).

**FE 컴포넌트 단위 테스트(RTL 렌더)를 "비권장"이 아니라 금지**하는 이유: 테스트할 로직이 있으면
그건 domain으로 추출하라는 신호이고, 예외 여지를 두면 세션마다 "이번 건 정당화됨"으로 빠져나가기
때문이다. 검증은 E2E + 도메인 순수함수 테스트로. 공통 원칙은 "premature split 금지" — BC(=feature)
간 분리는 강제(day-1)하되 그 내부 추가 분할은 필요 시점까지 미룬다.

**테스트를 6층으로 가르는** 축은 "얼마나 실제 인프라를 띄우나"다 — fake↔real이 integration
(layer 3↔4)과 e2e(layer 5↔6) 양쪽에 같은 하위 축으로 반복된다. 도메인·유틸 유닛은 인프라 0,
fake integration은 포트/네트워크를 가짜로(BE in-memory fake 포트, FE 어댑터는 MSW), real
integration은 실 RDB/cache로, e2e는 전체 앱을 구동한다. 레이어마다 전용 make 타겟을 두는 건 한
레이어를 격리 실행(빠른 피드백)하고 raw 명령 직접 호출 드리프트를 막기 위해서다(G4b와 한 세트).

**real integration(layer 4)을 BE 전용**으로 두는 건 원칙적 비대칭이다 — FE의 "실 의존성"은
RDB가 아니라 실 BE(HTTP)이고 그건 layer 6 full e2e가 담당하므로 FE엔 붙일 인프라가 없다
(A10/A16 Pydantic↔zod, A9/A15 구조 비대칭과 같은 성격). **DB 제약(CHECK·생성컬럼·unique·FK)·
동시성·트랜잭션 경계 검증을 layer 4가 전담**하고 fake는 포트의 *동작*만 모델링하는 이유: 실 DB
테스트가 생긴 이상 fake가 제약까지 미러링하면 (실 스키마 ↔ fake 미러)라는 새 drift원이 된다.
동시성·status-guard 멱등(A14)·1 UoW=1 aggregate(A13)는 operation을 실 RDB에 배선해야만 드러나므로
operation까지 layer 4에 포함하고, **모든 command(쓰기) operation에 layer 4를 요구**한다(그래야
쓰기 경로가 fake에서만 검증되는 갭이 안 생긴다 — query는 fake로 충분, 실 SQL이면 layer 4).

### A8. 시간·날짜

**저장·전송은 UTC instant, 표시만 tz 적용** — 절대 시점(instant)은 unambiguous하고 표시 tz는
presentation 관심사라 둘을 분리한다. 저장에 `timestamptz`(UTC instant만 담고 입력 offset은 변환 후
폐기), wire는 양방향 ISO 8601 `Z`. **BE 경계에서 tz 변환을 하지 않는** 이유는 받은 UTC를 그대로
저장·전송하면 codegen 계약(A1)에 손파싱이 끼지 않기 때문이다. naive datetime을 전면 금지하는 건
도메인 순수성(A10·C2, 주입된 clock)과 한 세트다.

**표시 tz를 뷰어 브라우저가 아니라 앱 고정 `Asia/Seoul`(KST)로** 두는 이유: 마감·정산 시각이 KST
기준이라 모든 사용자에게 같은 벽시계를 보장해야 하기 때문이다. KST↔UTC 변환을 전부 FE가 맡는
건(아웃바운드 표시·인바운드 입력) 변환이 presentation 관심사라서다 — 사용자가 KST 벽시계로 고른
값을 FE가 UTC instant로 바꿔 보내면 payload는 이미 UTC이고 BE는 그대로 저장한다.

---

## A-BE — 백엔드

### A9. 레이어/구조 — 클린 아키텍처 × DDD × FC/IS

> FE의 대응 구조는 A15. 공통 원칙(단방향 의존 + 최상위 조합)은 A 도입부.

BE 구조는 세 패러다임을 **직교 축으로 믹스**한다 — 한 폴더의 위치가 세 질문에 동시에 답한다:
*어떤 BC*(DDD 전략) · *어느 레이어*(클린 아키텍처) · *순수한가*(FC/IS). (FE가 A15/A16에서
bulletproof-react × FC/IS를 섞는 것과 같은 성격.)

| 패러다임 | 축 | 기여 |
|---|---|---|
| **DDD(전략)** | 공간·소유 | BC를 `<bc>/` 최상위로. 1 BC = 1 에이전트 쓰기 범위(A12·A6). |
| **클린 아키텍처** | 의존 방향 | BC 내부를 `api → application → {ports, adapters} → domain` 단방향(A11). |
| **FC/IS** | 순도 | `domain/`=Functional Core(순수), 나머지=Imperative Shell(A10). |

설계 판단의 근거:
- 오케스트레이션 레이어를 `application/`으로 통일한 건 orbi의 `use_cases/` 같은 *우발적* 비대칭을
  제거하기 위해서다.
- ports를 단일 `ports.py`가 아니라 **포트당 파일**로 두는 이유: 작은 BC도 전면 폴더화해야
  일관성·diff 친화성이 초기 파일 수 증가를 상회한다.
- **빈 레이어를 강제하지 않는** 이유: "받아서 뿌리기"뿐인 BC는 `domain/`이 비어도 되고, 이는 FE
  A16의 "glue엔 core를 제조하지 않는다"와 대칭이다.

### A10. 도메인 모델 — 순수 dataclass

도메인을 `@dataclass(frozen=True)` + 순수 함수로, **검증 라이브러리(Pydantic)·외부 에러 모나드
(`returns.Result` 등) 없이** 두는 이유: 도메인이 외부 라이브러리에 의존하지 않아야 순수성(I/O·
async·`datetime.now()`·프레임워크 import 0)이 기계적으로 유지되고, 실패를 sum type 값으로 반환
(raise 금지)해야 결정을 I/O 없이 테스트할 수 있기 때문이다.

부재에 `Optional`/`None`을 쓰지 않는 이유: 부재가 도메인 결정이면 명명된 `NotFound` sum-case가
의미를 드러내고, 불변식상 반드시 존재해야 하는 값이면 raise(C10)가 맞다 — 둘을 `None`으로 뭉개면
구분이 사라진다. 조회 함수는 네이밍(`find_*`=`X | NotFound`, `get_*`=`X`)으로 이 구분을 표면화한다
(C1). A16(FE)과 대칭.

### A11. 어댑터·경계 — 도메인↔계약/영속성 매핑

도메인 모델(A10)을 바깥과 잇되 **외부 타입이 도메인으로 새지 않게** 하는 경계 규율(클린 아키텍처
ports/adapters, A9의 Shell).

- **DTO validator에 도메인 불변식을 넣지 않는** 이유: 불변식은 도메인 sum type의 것(A10)이고
  Pydantic DTO에 두면 검증이 두 곳으로 갈린다. DTO↔도메인은 명시적 `from_domain`/`to_domain`로.
- **ORM을 adapter 안에 격리**하는 이유: adapter 바깥(domain·application·api)이 ORM 객체를 보면
  영속성 세부가 도메인으로 샌다. orbi·개인 프로젝트가 일치한 규칙("Domain never sees an ORM
  object")이라 import-linter로 강제한다.
- **어댑터가 Port를 상속하지 않고 구조적으로만 만족**하게 하는 이유: 명시 상속은 ABC에 공통 행위를
  붙이는 변질을 부르고 어댑터→ports import를 만든다. 밝은 선(import-linter 전면 차단 + composition
  root의 타입 대입으로 적합성 검증, `cast()` 금지)이 한 줄 이진 룰로 단순하다.
- **`from __future__ import annotations`를 안 쓰는** 이유: Pydantic v2가 런타임에 실제 annotation을
  필요로 하고(codegen 모델 포함) Python 3.13은 `X | Y`를 네이티브 평가하므로, 무해가 아니라 유해다.

### A12. 경계 간 호출

교과서 DDD가 복수의 정당한 패턴을 제시하는 지점이라(실증: orbi와 개인 프로젝트가 서로 다른 답을
골랐다) 룰로 고정한다. 한 operation 내부의 쓰기·효과는 A13, 비동기 인프라는 A14.

**처음부터 BC를 분리하는** 이유: BC 경계가 곧 AI 에이전트의 병렬 작업 분할·쓰기 권한 범위가 된다
(BE `<bc>/`, FE `features/<bc>/` = 1 BC, cross-BC 조합은 최상위 query operation·`app/routes`).

호출 패턴을 다섯 갈래로 가른 근거:
1. **도메인↔도메인(같은 BC)**: 순수 함수 합성(application이 양쪽 포트에서 읽어 넘김). 도메인 모듈
   간 옆 import를 막아 순수성을 지킨다.
2. **operation↔operation**: 상호 호출을 막는다 — 로직 공유는 도메인 순수 함수로, 흐름 결합은 상위
   operation 신설로 푼다(숨은 호출 그래프 방지).
3. **BC↔BC read(동기)**: 비즈니스 결정에 타 BC 데이터가 필요하면 포트 경유 ACL(어댑터가 감쌈),
   화면용 조합이면 최상위 query operation이 양쪽 포트를 조합 — 어느 BC도 상대를 모른다.
4. **BC↔BC 동기 command**: 포트 경유 가능하되 각 BC가 자기 트랜잭션을 따로 commit한다(원자성 없음).
   "반드시 원자적"이란 결론이 나오면 BC 경계가 틀렸다는 신호 — 같은 BC로 재설계한다.
5. **BC↔BC 사실 전파**(통지): 기본은 커밋 후 명시적 포트 호출(인프라 0, 제어 흐름이 호출 지점에
   보임). 유실 불가 흐름이 등장하면 사다리를 오른다 — 지연 허용은 멱등 reconcile 배치, 실시간
   필요는 outbox. 인프라는 수요 시(상세 A14).

**in-memory dispatcher를 채택하지 않는** 이유(개인 프로젝트 `DomainEventDispatcher` 미채택): 이름은
비동기를 약속하나 의미론은 동기·실패 결합·유실 가능이라 모델이 비동기를 가정하고 코드를 쓰게
만들고, 숨은 핸들러 등록부가 가독성 비용이며, 중간 단이 있으면 유실 불가 흐름에 남용된다.

### A13. 트랜잭션·effect 경계 — commands-as-data + aggregate

한 operation이 효과를 **값으로** 표현하고(도메인이 결정을 frozen dataclass로 반환) 쓰기를 **1 UoW
= 1 aggregate**로 가둔다. 결정은 도메인이 값으로 내고 실행·커밋은 operation이 한다.

**명령까지 값으로 반환(commands-as-data)** 하는 이유: 도메인이 부수효과를 직접 실행하지 않고 명령을
반환하면 결정을 I/O 없이 테스트할 수 있다. **단순 CRUD 예외를 두지 않는** 이유는 "단순"의 경계가
모호하면 세션마다 판단이 갈려 그 자체가 drift원이기 때문 — 일관 강제한다. (단 FE navigation은 도메인
명령이 아니다 — 경로 이동은 호출 맥락의 일, A17.)

**1 UoW = 1 aggregate** 규율을 두되 같은 BC 내 진짜 트랜잭션 불변식은 ADR 참조를 인자로 요구하는
탈출구(`uow.cross_aggregate(reason="ADR-NNNN")`)로 연다 — grep으로 전수 추적되고 같은 aggregate 쌍이
반복되면 경계 재설계 신호다. **BC 간 트랜잭션은 예외 없이 금지**(협력은 A12 규칙 4·5로 각자 commit),
raw session 직접 접근을 막는 건 트랜잭션 경계·계층 규율 우회 차단이다. 근거: 단일 RDB에서 순정
Vernon(b)은 분산 메시징 의미론(outbox·멱등·DLQ)을 day-1 비용으로 만든다 — (c)는 모델링 규율만 가져오고
인프라는 A14로 미룬다.

### A14. 비동기 인프라 — 이벤트·스케줄·멱등 (수요 시)

유실 불가·실시간·시간 구동이 **실제로 등장할 때만** 인프라를 깐다. 그 전엔 명시적 포트 호출과
reconcile 배치(A12 규칙 5의 사다리)로 푼다 — "인프라는 수요 시".

- outbox+릴레이+inbox+재시도/DLQ를 처음부터 깔지 않는 이유: 유실 허용은 명시적 호출로, 유실 불가·
  지연 허용은 reconcile sweep으로 outbox 없이 해결되기 때문. 이벤트 payload가 BC를 넘으면 그건 계약
  이라 A1대로 codegen한다.
- **in-process 스케줄러(APScheduler·Celery Beat·인앱 리더선출)를 안 쓰는** 이유: 인스턴스 N개면 N번
  발화한다. 외부 스케줄러가 일회성 작업을 트리거하는 형태만 표준화하고 구현은 호스트별로 둔다.
- **멱등성을 status-guard conditional write**(`UPDATE ... WHERE status = expected`)로 두는 이유: 중복은
  매칭 row가 없어 자연 no-op이 된다. advisory lock·idempotency-key 테이블·dedup 데코레이터를 이
  목적에 도입하지 않는 건 advisory lock이 멱등을 만들지 않기 때문이다(다른 정당한 용도는 별개).

---

## A-FE — 프론트엔드

### A15. 구조 — bulletproof-react 기반 feature-sliced

> BE의 대응 구조는 A9, 공통 원칙은 A 도입부.

FE는 단방향 흐름 `shared → features → app`의 feature-sliced 구조다. FSD 대신 bulletproof-react를
채택한 근거:
- 여러 세션 병렬 작업에서 **구조 단순성이 곧 에이전트 간 분류 일관성**이다. FSD의 6레이어 분류는
  세션마다 갈려 drift를 유발하지만, bulletproof-react의 이분법(shared냐 feature 소속이냐)은 모호성이
  작다.
- FSD `entities`(공유 엔티티 레이어)는 BC 격리(A12)와 충돌하나, "각 feature가 자기 타입 소유"는 BC
  격리에 부합한다.
- 경계 강제를 별도 도구(Steiger) 없이 표준 ESLint(`import/no-restricted-paths`)로 끝낸다.

**컴포넌트 배치**는 직교하는 두 응집 축으로 가른다 — BC 응집(한 BC의 로직·타입·UI)과 페이지 응집
(한 화면의 합성·레이아웃). 섞으면 low cohesion이 되므로 *재사용 + 어느 응집이 지배하나*로 나눈다:
재사용되는 BC 종속은 `features/<bc>/`, 한 페이지 전용 합성(cross-BC 위젯 포함)은 `app/routes/<page>/`,
범용은 `components/`(shared).

- **철칙 `app/routes`는 합성만, BC 로직 0**의 이유: 페이지에 도메인 로직이 끼면 feature로 내리라는
  신호다 — 페이지는 여러 feature의 public API를 읽어 배치만 하므로 *합성이 풍부하고 로직은 얇다*.
- **거의 모든 페이지가 cross-BC여도 정상**인 이유: FE에서 BC는 표현이 아니라 로직 격리 + 에이전트
  쓰기범위로 값을 한다. UI 합성이 페이지로 쏠리는 건 smell이 아니다(페이지 폴더가 두꺼운 것도, 그게
  presentation 한정이면 옳은 응집이다 — BC 로직이 끼면 그때가 진짜 비대).
- **feature 간 import를 막고 조합을 `app/routes`에서만** 하는 이유: feature 독립이 곧 에이전트
  격리다. ESLint `import/no-restricted-paths`로 강제하고 posture는 default-disallow(allowlist) —
  경계는 기본 거부가 default-allow+예외보다 엄격하다. BE import-linter(A11)와 대칭.
- **feature `index.ts` public API**(bulletproof-react가 트리셰이킹 때문에 비권장하는 barrel)를 이
  항목에서 채택하는 이유: "feature의 public API만 건드려라"는 contract 표면이 병렬 에이전트의 drift를
  막고, 그 격리 이득이 트리셰이킹 비용을 상회한다.
- **선추출 금지**: 2번째 사용처가 실제 생길 때만 승격(수요 시 원칙 — 상태 4분면·인프라 사다리와 동일).

### A16. 도메인 검증 — 경계 zod + 순수 TS 도메인 + 선택적 smart constructor

2-tier 검증 — 구조 검증은 경계에서, 비즈니스 불변식은 도메인 순수 함수에서. 근거는 "Parse, don't
validate" + 클린 아키텍처(도메인의 외부 라이브러리 비의존)의 수렴 패턴이고, A10(BE)과 대칭이다.

- **경계 파싱을 생성된 contract zod로만** 하는 이유: 수기 zod는 codegen SoT(A1)와 갈린다. API 외
  신뢰 경계(form·URL·localStorage)도 도메인 진입 전 경계에서 파싱한다.
- **도메인을 zod-free 순수 TS로** 두고 생성 스키마의 `z.infer` 도출을 막는 이유: wire 형태와 도메인
  형태를 결합하면(dual-schema 붕괴) 계약 변경이 도메인을 흔든다. 생성 contract 타입/zod를
  `features/<bc>/api`에서만 import하게 강제(ESLint)해 경계를 지킨다.
- **불변식을 branded type + smart constructor(Result 반환)와 도메인 순수 함수**로 두는 이유: 다중
  필드 규칙을 zod `.refine()`에 넣으면 검증이 경계로 새어 도메인 밖에서 의미가 흩어진다.
- **FE 도메인 함수를 동기로** 두는 이유: async 조율은 Imperative Shell(application)의 일이고 도메인은
  이미 resolve된 값을 받는다(A10 BE 순수성과 대칭).
- **spec이 계약보다 앞설 때 어댑터 경계에서만 임시 확장**(`ContractSchema.extend` + TODO)하는 이유:
  드리프트는 경계 관심사라 도메인 스키마를 "있는 척" 넓히거나 캐스트하면 안 된다.
- **횡단 `Unauthenticated`를 단일 클래스**로 두는 이유: 기능별 401 배선을 흩으면 인증 처리가 중복된다.

배치는 FC/IS로 가른다(공간 축 bulletproof-react와 순도 축 FC/IS는 직교):

| | 위치 | 성격 |
|---|---|---|
| **Functional Core** | `features/<bc>/domain/` | 순수 TS·branded type·불변식·outcome union. I/O·React·`Date.now()` 금지(C2). |
| **Imperative Shell** | `features/<bc>/{api,hooks,stores,components}`, `app/` | fetch·상태·효과·렌더. core에 값을 넣고 받아 효과 수행. |

**glue엔 core를 제조하지 않는** 이유: "받아서 뿌리기"뿐인 feature는 Shell만으로 충분하고 빈
`domain/`을 강제하면 FSD식 분류 부담이 돌아온다. 순수 core는 숨은 의존이 0이라 에이전트가 수정해도
I/O 결합을 끌어들일 수 없어 feature 격리를 순도 차원에서 한 겹 더 보강한다(drift↓). BC 간 도메인
타입을 공유하지 않는 건 BC 격리 우선 — 진짜 generic한 것만 `shared`로 승격한다.

### A17. 상태·데이터·경로

**상태 거처를 4분면**으로 가르는 이유는 실수요 없이 store부터 깔지 않기 위해서다 — 서버/라이브는
React Query 캐시(store 복사 금지), 공유·네비게이션 가능 뷰 상태(선택·필터·시간창)는 **URL이 SoT**
(복붙이 딥링크로 동작해야 하므로 단일 항목이어도 `useState`/store 금지), 휘발성 UI는 `useState`·
Context, 진짜 전역만 store(수요 시).

- **`useQuery`/`useMutation`을 명명된 훅에서만** 호출하게 하는 이유: 컴포넌트 직접 호출을 막아야
  데이터 접근이 feature 경계 안에 모인다.
- **query key를 한 모듈에 상수로** 두는 이유: 인라인 문자열 키는 읽기·무효화 키 불일치 버그를 부른다
  (위 명명 훅과 한 세트).
- **내부 경로를 `shared/lib/paths.ts` 순수 빌더로** 두는 이유: ui의 URL 리터럴을 없애면 경로를
  Vitest로 테스트할 수 있고 변경에 한 곳만 고친다. 경로 이동 자체는 도메인 명령이 아니다(A13).

라우터(TanStack Router)만 day-1로 두고 store(Zustand)·폼(RHF)·낙관적 업데이트는 수요 시 도입하는
이유는 overview §5 "인프라는 수요 시"와 일관 — 초기 셋업을 가볍게 유지한다.

---

## B. 도구/수치 — 선택 근거

구체 수치·버전은 `house-standard.config.json`과 rules의 몫이다. 여기엔 *왜 그 선택인지*만 남긴다.

- **라인 길이·복잡도·prettier printWidth(B1·B2)를 BE/FE 대칭**으로 맞춘 건 두 스택의 룰 표면을 같게
  유지하기 위해서다.
- **ruff·mypy(B3·B4)를 합집합(strict)** 으로 두고 테스트에서도 완화하지 않는 이유: 완화 지점이 곧
  drift 진입로다(`Any` 전역 금지, ignore엔 에러 코드 명시).
- **CI를 항상 실행 + path 필터(B6)** 로 두고 수동 라벨 게이트를 안 두는 이유: 라벨 게이트는 빠뜨리기
  쉽다. 모든 job은 read-only `GITHUB_TOKEN`, deploy는 OIDC(B9, 최소 권한).
- **ORM 세션 `expire_on_commit=False`(B7)**: commit 후 async lazy-load 함정을 차단한다.
- **prettier(B8)는 `eslint-config-prettier`를 config 마지막에** 두어 충돌 룰만 끄고
  `eslint-plugin-prettier`는 쓰지 않는다 — prettier를 eslint로 실행하면 느리고 노이즈가 된다.
- **codegen 도구 버전 고정(B10)**: 결정론적 생성이 A1 드리프트 게이트 신뢰성의 전제다.
- 패키지 매니저는 pnpm(B5). 버전류(Python/React/Tailwind 등)는 룰이 아니라 시점 차이라 "최신
  안정"으로만 둔다.

## C. 채택 항목 — 근거

규범 자체는 rules에 있다. 여기엔 각 채택의 *왜*만 적는다.

### C1. 네이밍 규칙
`*Service`/`*Factory`는 만능 클래스를 유도하고 `*Repository`/`*Repo`는 약어이며 역할(Reader/Writer/
Adapter)을 가린다 — 그래서 영속 어댑터를 역할 기반으로 명명한다. `*Aggregate`/`*Entity` 같은 DDD
개념어를 식별자에 박지 않는 건 구체 명사가 의미를 드러내기 때문(`Order`≠`OrderAggregate`). 도메인에
`*Response`/`*Request`/`*Dto`를 금지하는 건 그 접미사가 생성 계약 계층 전용이라서다(A16 dual-schema).
도메인 이벤트는 과거형(`OrderPlaced`)·실패는 서술적(`NotFound`)으로, `find_*`/`get_*` 구분은 부재
표현(A10)을 네이밍으로 표면화한다.

### C2. clock / UUID / random 주입
도메인이 `ClockPort`/`UUIDPort`/`RandomPort`로 주입받는 건 도메인 순수성(A10)의 전제다(테스트는
`FixedClock`). 주입을 Protocol로만 두는 건 `Callable`·값 파라미터로 대충 주입하면 경계가 흐려지기
때문. 타입 import는 허용하고 `.now()` *호출만* 막는 이유는 no-future-annotations(A11)와 충돌을
피하기 위해서다.

### C3. 억제 규율
도메인 내 inline `noqa`/`type: ignore`를 막고 모든 ignore에 에러 코드를 명시하는 이유: 억제는 위반을
숨긴다(피드백은 "억제 말고 위반을 고쳐라"). 모듈 경계 넘는 `_name` import를 막는 건 도메인 내부 헬퍼
격리를 기계화하기 위해서다(테스트는 면제).

### C4. TS strict 추가
`noUncheckedIndexedAccess`·`switch-exhaustiveness-check`. 후자는 A16 discriminated union 설계의 전제다.

### C5. GLOSSARY 용어 강제
코드 식별자뿐 아니라 UI 카피에도 금지 동의어를 적용하는 이유: 용어 드리프트는 화면에서도 생긴다
(anti-glossary 목록은 프로젝트별 정의 — 호스트 룰).

### C6. lint 훅 구현 계약 (엔진 품질)
도구 부재 시 조용히 통과(graceful degradation), exit 0=정상/2=위반(stderr를 모델에 피드백). 엔진이
환경마다 깨지지 않게 하기 위한 계약이다.

### C7. Claude 훅 체인 (PreToolUse · PostToolUse)
PreToolUse(derivative 직접 편집 차단) / PostToolUse(per-file lint + 드리프트 검사 + 스펙 신선도 경고).
A5 게이트 배치와 한 세트. **Stop 훅을 안 쓰는** 이유는 발동 조건이 까다로워 신뢰 불가 — 세션 중
검사는 PostToolUse, 최종 보증은 pre-push·CI.

### C8. PR body 필수 섹션
`Spec changes`·`Behavioral impact` 두 섹션은 **사람이 읽기 위한 것**이다(A3 스펙 게이트와 무관).
`spec-none` 탈출 라벨을 안 두는 건 A4 단일 deployable·A3 무탈출 원칙과 일관.

### C9. FE 파일명 규칙
`*.tsx`(컴포넌트)=PascalCase, 그 외=camelCase. FE 구조는 A15(별도 `ui/` 디렉터리 없음).

### C10. 실패 분류
전송 실패=예외(5xx), 도메인 결과=200+discriminated union. **경계를 넘는 union은 tag(`kind`) 필수,
내부는 자유**인 이유: 경계 tag는 FE switch-exhaustiveness(C4)의 전제지만 Python 내부에선 tag가
중복이다. 경계 zod parse 실패를 도메인 outcome이 아니라 transport 실패로 throw하는 건 TanStack Query의
error/retry가 처리하게 하기 위해서다. 에러 envelope를 `{status, reason, message?}`로 고정(라우트별
임의 확장은 ADR)하는 건 응답 형태 드리프트를 막기 위함.

### C11. frontend_design 룰 — 옵션 모듈
이 항목으로 하우스 스탠다드에 "코어/옵션 모듈" 구분이 도입된다 — 코어는 무조건 적용, 옵션은 init 시
질문 후 적용. (Tailwind+shadcn/ui 배치·토큰·타이포 규칙이 이 옵션 모듈에 들어간다.)

### C12. 테스트 무결성 독트린 (양쪽 병합)
리트머스: 함수 body를 `pass`/`return None`으로 바꿔도 통과하면 테스트가 아니다(동어반복·구현 미러링·
스냅샷-only·mock 호출만 검증 등 무효 신호). **DB 제약(CHECK·생성컬럼)·동시성·tx 정확성을 layer 4
(실 DB)가 검증**하고 fake는 포트의 동작만 모델링하는 이유: 실 DB 테스트가 있는 이상 fake에 제약을
미러링하면 (실 스키마↔fake) drift가 생긴다(A7). 쓰기 경로는 모든 command operation이 layer 4를 가져
fake-only 갭이 없다. 실패 variant 전수 + property-based, MSW는 어댑터(L3)+fake e2e(L5) 전용
(application 로직엔 주입 fake), 테스트 더블은 계약에 묶어(`satisfies`로 tsc가 계약 변경에 깨지게)
drift를 막는다.

### C13. 리뷰 우선순위 (양쪽 병합)
정확성 > 보안 > 스펙 일치 > 유지보수성 > 스타일. **`.coderabbit.yaml`의 `path_instructions`에
인코딩**해 리뷰 봇이 룰·근거를 인용하도록 한다. linter가 잡는 스타일·PR 무관 리팩토링·가상 미래
요구·suppression 제안을 금지하는 건 리뷰 신호 대 잡음을 지키기 위해서다. **테스트 무결성(C12) 위반은
정확성·보안과 같은 급의 하드 차단**이다.

### C14. pr-review-autofix 스킬 동봉
플러그인이 `pr-review-autofix`를 동봉한다 — PR의 미해결 bot 리뷰 스레드를 수집해 유효한 지적은 수정,
아닌 것은 반박하고 push 후 스레드별로 수정 SHA와 함께 한국어 회신한다(1회=1라운드, 반복은 `/loop`).
유효성 판단은 C13 우선순위를 따른다. 의존: `gh` CLI, bot 리뷰어(기본 `coderabbit`).

### C15. 스펙·계약 절차 스킬 동봉 (rule=제약, skill=절차)
규범(제약)은 rules에 살고(`spec-system.md`·`api-contracts.md`), 그 **절차**는 스킬로 분리해 동봉한다
(`authoring-specs`·`changing-the-api-contract`). 가르는 축은 *적용 방식*이다 — rule은 모든 편집에
수동적으로 걸리는 앰비언트 제약이라 항상(또는 path-scope) 로드돼야 하고, 절차는 "스펙 써줘"·"API
바꿔줘" 같은 discrete task로 트리거되므로 description 매칭으로 온디맨드 로드하는 스킬이 맞다. 제약을
스킬로 두면 트리거할 task 이름이 없어(네이밍·순도는 모든 줄에 적용) 발동 실패가 나고, 절차를 rule로
두면 늘 로드돼 컨텍스트를 먹는다. 두 스킬은 제약을 *재서술하지 않고* rules·이 문서 앵커를 참조만
한다(드리프트 방지) — C14 동봉 스킬과 같은 계열. 스펙 작성(레지스트리 1:1·BC·시나리오 ID·E2E 게이트)과
계약 변경(openapi 우선·실패=200 union·codegen·drift)이 다단계라 절차화 이득이 크다.
