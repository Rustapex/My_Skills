---
name: redhat-slide-project-bridge
description: Integration bridge connecting skill authoring to this repo's build pipeline. Documents npm run init/module/version/build/gallery commands. Hard guardrails on engine/html2pptx.js and patterns/pattern-index.json.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - bridge
  - pipeline
---

# redhat-slide-project-bridge

`redhat-slide-skill` (저작 워크플로우)와 this repo (실제 빌드 파이프라인) 사이의 통합 지점. Skill에서 작성한 콘텐츠를 team repo의 npm 스크립트로 전달하고, 절대 건드리면 안 되는 영역을 명시한다.

> [!note] 프로젝트 타입
> this repo은 **Standard / Course / Workshop** 3가지 프로젝트 타입을 지원한다. 각 타입의 디렉토리 구조·메타데이터 파일·CLI 옵션 전체 명세는 [[data-contract]] 참조.

## 1. npm 명령 카탈로그

this repo repo에서 제공하는 npm 스크립트. Agent는 이 명령들을 **사용자 승인 후에만** 실행한다. CLI는 **positional 인자**를 사용하며 `--flag=value` 형태가 아니다.

| Command | 용도 | 입력 (positional) | 출력 |
|---------|------|-------------------|------|
| `npm run init` | Standard 프로젝트 스캐폴드 생성 | `<project-name> "<title>"` | `projects/<project>/v1.0/` + `latest -> v1.0` |
| `npm run init -- --course` | Course 프로젝트 스캐폴드 생성 | `<course-name> "<title>"` | `projects/<course>/` (module 기반) |
| `npm run init -- --workshop` | Workshop 프로젝트 스캐폴드 생성 | `<workshop-name> "<title>"` | `projects/<workshop>/` (module 기반) |
| `npm run module` | Course/Workshop에 모듈 추가 | `<project-name> "<module-title>"` | `projects/<project>/<module-id>/v1.0/` |
| `npm run version` | 새 버전 생성 (Standard) | `<project-name> [from-version]` | 새 버전 디렉토리 복제 + `latest` 갱신 |
| `npm run build` | HTML → PPTX 변환 | `<project-name> [version]` | `slides.pptx` |
| `npm run gallery` | 미리보기 갤러리 생성 | (없음) | `gallery/index.html` |
| `npm run list` | 프로젝트 목록 출력 | (없음) | stdout |

### 1.1 명령별 상세

#### `npm run init` (Standard)

```bash
npm run init -- <project-name> "프로젝트 제목"
```

생성 구조:
```
projects/<project-name>/
├── v1.0/
│   ├── project.json        ← 메타데이터
│   ├── content.md          ← Agent가 편집
│   ├── assets/             ← 이미지 자산 (image-prompts skill 산출물)
│   ├── html/               ← 빌드 결과 (slide01-*.html …)
│   └── slides.pptx         ← 최종 산출물 (build 후)
└── latest -> v1.0          ← symlink (자동 생성)
```

#### `npm run init -- --course` / `--workshop`

```bash
npm run init -- --course <course-name> "강의 제목"
npm run init -- --workshop <workshop-name> "워크샵 제목"
```

Course/Workshop은 **module 기반** 구조이며 `latest` symlink를 사용하지 않는다. 상세는 [[data-contract]] §1 참조.

#### `npm run module`

```bash
npm run module -- <project-name> "모듈 제목"
```

Course/Workshop 프로젝트에 새 모듈을 추가한다.

#### `npm run version`

```bash
npm run version -- <project-name> [from-version]
# 예: npm run version -- openshift-virt v1.0   → v2.0 생성, latest 갱신
```

Standard 프로젝트의 새 버전을 생성하고 `latest` symlink를 자동으로 갱신한다.

#### `npm run build`

```bash
npm run build -- <project-name> [version]
# 예: npm run build -- openshift-virt           → latest 빌드
# 예: npm run build -- openshift-virt v1.0      → 특정 버전 빌드
# 예: npm run build -- my-course --all          → 모듈 개별 빌드
# 예: npm run build -- my-course --merge        → 모듈 병합 빌드
```

> [!warning] 승인 필수
> Agent는 사용자의 명시적 승인 없이 `npm run build`를 호출하지 않는다. 빌드는 시간·리소스 비용이 있고, 산출물 덮어쓰기가 발생한다.

#### `npm run gallery`

```bash
npm run gallery
```

> [!warning] 승인 필수
> `npm run gallery` 역시 사용자 승인 후 실행. 외부 공유 가능한 산출물을 만드므로 신중히.

## 2. 새 프로젝트 생성 플로우

```mermaid
flowchart TD
  A[사용자 요구사항 확인] --> B[npm run init]
  B --> C[content.md 편집]
  C --> D[image-prompts skill로 assets 생성]
  D --> E[theme skill로 테마 결정]
  E --> F[QA pre-build 체크]
  F --> G{사용자 승인?}
  G -->|Yes| H[npm run build]
  G -->|No| C
  H --> I[QA post-build 체크]
  I --> J{사용자 승인?}
  J -->|Yes| K[npm run gallery]
  J -->|No| L[수정 또는 종료]
```

### 2.1 단계별 책임

| 단계 | Agent | 사용자 |
|------|-------|--------|
| init | 명령 실행 (승인 후) | project name, theme 결정 |
| content 편집 | content.md 작성 | 검토·피드백 |
| assets 생성 | placeholder 정의 + (free path 시) 프롬프트 전달 | (free path) UI에서 이미지 생성 |
| theme 적용 | HTML 생성 시 enforce | theme 선택 |
| QA | 자동 체크 실행 | 결과 확인 |
| build | (승인 후) 실행 | 승인 |
| gallery | (승인 후) 실행 | 승인 |

## 3. 절대 금지 사항 (Guardrails)

> [!danger] DO NOT MODIFY
> 다음 파일들은 **절대 수정하지 않는다**. 우회·패치·임시 변경도 금지.

### 3.1 `engine/html2pptx.js`

- HTML → PPTX 변환 엔진. 텍스트 편집 가능성을 보장하는 핵심 로직.
- **DO NOT MODIFY**: 텍스트가 이미지로 flatten되거나 PPTX 호환성이 깨질 수 있음.
- **MUST NOT** 우회: 자체 PPTX 생성기를 작성하거나 다른 라이브러리로 대체 금지.
- QA 단계에서 text flatten 문제가 발견되면 → engine 수정이 아니라 HTML 입력 수정으로 해결.

### 3.2 `patterns/pattern-index.json`

- 슬라이드 패턴(레이아웃 템플릿) 카탈로그. 빌드 엔진이 참조하는 단일 소스.
- **DO NOT MODIFY**: 추가·삭제·재정렬 모두 금지.
- **MUST NOT** bypass: 패턴 외 레이아웃을 inline으로 만들지 말고, 기존 패턴을 조합.

### 3.3 정책

| 행위 | 정책 |
|------|------|
| `engine/html2pptx.js` 편집 | **금지** |
| `engine/html2pptx.js` 우회 | **금지** |
| `patterns/pattern-index.json` 편집 | **금지** |
| `patterns/pattern-index.json` bypass | **금지** |
| this repo repo 내 다른 코어 파일 수정 | 사전 승인 필수 |
| 새 패턴 추가 요청 | team repo 관리자에게 이슈로 제출 |

### 3.4 위반 감지

QA skill은 다음 패턴을 검사한다:

```bash
# engine 수정 흔적
git -C "$TEAM_ROOT" diff --name-only | grep "engine/html2pptx.js" \
  && echo "VIOLATION: engine modified"

# pattern-index 수정 흔적
git -C "$TEAM_ROOT" diff --name-only | grep "patterns/pattern-index.json" \
  && echo "VIOLATION: pattern index modified"
```

발견 시 즉시 작업 중단·사용자 보고.

## 4. 빌드/갤러리 승인 정책

### 4.1 승인 요청 형식

Agent는 다음 형식으로 사용자에게 승인을 요청한다:

```markdown
## 빌드 승인 요청

- 명령: `npm run build -- openshift-virt v1.0`
- 대상: projects/openshift-virt/v1.0
- 영향: slides.pptx 생성 (기존 파일 덮어쓰기)
- Pre-build QA: PASS (5/5)
- 예상 소요: ~30초

진행하시겠습니까? (yes/no)
```

### 4.2 정책

- **DO NOT** auto-call `npm run build` (사용자 승인 필수)
- **DO NOT** auto-call `npm run gallery` (사용자 승인 필수)
- `npm run init`, `npm run module`, `npm run version`은 비파괴 작업이지만, 신규 디렉토리 생성이므로 사용자 의도 확인 권장.

## 5. Cross-Repo 참조 규칙

| 항목 | (now) redhat-slide-skill | (was) redhat-slide-team (archived 2026-05-25) |
|------|---------------------|-------------------|
| 콘텐츠 저작 | ✅ 여기서 | ❌ |
| 패턴 정의 | ❌ 참조만 | ✅ 소유 |
| 엔진 코드 | ❌ | ✅ 소유, READ-ONLY |
| 빌드 명령 | 호출만 | 제공 |
| QA | 검증 로직 정의 | 산출물 제공 |

> [!important]
> Pre-2026-05-25 historical context: 이전에는 redhat-slide-team repo가 별도였고 READ + 명령 호출만 허용했음. 현재는 모두 이 repo로 통합됨.

## 6. 환경 변수 / 경로

```bash
SKILL_ROOT=/Users/dangtongbyun/Obsidian/dangtong-note/00-System/agents/redhat-slide-skill
REPO_ROOT=/Users/dangtongbyun/Obsidian/dangtong-note/00-System/agents/redhat-slide-skill  # was redhat-slide-team pre-migration
PROJECT_DIR="$TEAM_ROOT/projects/<project>/<version>"
```

## 7. 체크리스트

- [ ] `npm run init`, `module`, `version`, `build`, `gallery` 명령 이해
- [ ] `engine/html2pptx.js` **DO NOT MODIFY** 준수
- [ ] `patterns/pattern-index.json` **MUST NOT** bypass 준수
- [ ] `npm run build` 실행 전 사용자 승인 획득
- [ ] `npm run gallery` 실행 전 사용자 승인 획득
- [ ] QA pre-build 통과 후에만 build 진행
- [ ] team repo 파일 직접 수정 시도 없음

## 8. Anti-Patterns

- ❌ 사용자 승인 없이 `npm run build` 자동 실행
- ❌ `engine/html2pptx.js` 수정·patch·monkey-patch
- ❌ `patterns/pattern-index.json` 항목 추가·삭제
- ❌ 자체 PPTX 생성기 작성 (python-pptx 등으로 대체 시도)
- ❌ team repo의 다른 코어 파일 silent 수정
- ❌ `npm run gallery` 결과를 사용자 확인 전 외부 공유
