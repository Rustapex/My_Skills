---
created: 2026-05-25
tags:
  - redhat-slide
  - contract
  - data
status: stable
owner: Red Hat Korea
---

# Data Contract

this repo 저장소가 노출하는 **데이터 구조 계약**. 이 스킬과 모든 하위 스킬은 이 계약을 변경 없이 준수한다. 데이터 스키마는 **additive-only** — 기존 필드 변경·삭제 금지.

> [!important] Source of Truth
> 이 문서는 `README.md`와 `AGENTS.md`를 기반으로 작성된 **읽기 전용 계약**이다. 본 스킬은 this repo 저장소를 수정하지 않는다.

## 1. Project Types

this repo은 세 가지 프로젝트 타입을 지원한다.

| Type | Metadata file | 구조 | 용도 |
|------|---------------|------|------|
| **Standard** | `project.json` | 버전 기반 (`v1.0/`, `latest/`) | 단일 주제, 버전 관리 필요 |
| **Course** | `course.json` (`type: "course"`) | 모듈 기반 (`<module>/`) | 강의, 다중 주제 |
| **Workshop** | `workshop.json` (`type: "workshop"`) | 모듈 기반 (`<module>/`) | 워크샵, 실습 중심 |

> [!note] Course vs Workshop
> Course와 Workshop은 디렉토리 구조가 동일하다. 메타데이터 파일명과 `type` 필드로만 구분된다.

### 1.1 Standard Project

`project.json` 메타데이터를 갖는 단일 주제 프로젝트. 버전별 디렉토리(`v1.0`, `v2.0`...) 안에 `content.md`와 `html/`이 위치한다.

```
projects/<project-name>/
├── v1.0/
│   ├── project.json
│   ├── content.md
│   ├── html/
│   │   └── slide01-*.html
│   └── slides.pptx      # build output
└── latest -> v1.0       # symlink
```

생성 명령:

```bash
npm run init -- <project-name> "프로젝트 제목"
```

### 1.2 Course Project

`course.json` 메타데이터를 갖는 다중 모듈 프로젝트. `type: "course"` 필드로 식별된다.

```
projects/<course-name>/
├── course.json
├── <module-id>/
│   ├── module.json
│   ├── content.md
│   ├── html/
│   └── slides.pptx
└── output/
    └── full-course.pptx  # merged output (optional)
```

생성 명령:

```bash
npm run init -- --course <course-name> "강의 제목"
npm run module -- <course-name> "모듈 제목"
```

### 1.3 Workshop Project

`workshop.json` 메타데이터를 갖는 실습 중심 모듈 프로젝트. `type: "workshop"` 필드로 식별된다. Course와 동일한 multi-module 구조.

```
projects/<workshop-name>/
├── workshop.json
├── <module-id>/
│   ├── module.json
│   ├── content.md
│   └── html/
└── resources.md
```

생성 명령:

```bash
npm run init -- --workshop <workshop-name> "워크샵 제목"
npm run module -- <workshop-name> "모듈 제목"
```

## 2. Path Conventions

`content.md` 위치는 프로젝트 타입에 따라 결정된다.

| Type | `content.md` 경로 |
|------|------------------|
| Standard | `projects/<project>/<version>/content.md` |
| Course | `projects/<project>/<module-id>/content.md` |
| Workshop | `projects/<project>/<module-id>/content.md` |

빌드 산출물 경로:

| 산출물 | 경로 |
|--------|------|
| HTML 슬라이드 | `projects/<project>/(<version>|<module-id>)/html/slide*.html` |
| 단일 PPTX | `projects/<project>/(<version>|<module-id>)/slides.pptx` |
| 병합 PPTX | `projects/<project>/output/full-course.pptx` |

## 3. Symlink Rule

> [!important] `latest` symlink (Standard only)
> Standard project는 항상 `latest` symlink를 최신 버전 디렉토리에 연결한다. 예: `latest -> v1.0`.
>
> - 새 버전 생성 시 `npm run version`이 symlink를 자동 갱신한다.
> - `npm run build -- <project>`는 버전 미지정 시 `latest`를 빌드한다.
> - Symlink는 **반드시 상대 경로**로 작성 (`v1.0`, not `/abs/path/v1.0`).
> - Course/Workshop은 `latest` symlink를 **사용하지 않는다** (모듈 기반).

## 4. `content.md` Frontmatter

`content.md` 파일은 YAML frontmatter로 시작한다.

```markdown
---
tags: [offering, services]
status: draft
owner: Red Hat Korea
---

# 프로젝트 제목
**부제목**

---

## Slide 1: 첫 번째 슬라이드
...
```

### 4.1 Required & Conventional Fields

| Field | Type | 설명 |
|-------|------|------|
| `tags` | YAML list of strings | 분류 태그 (예: `[offering, services]`) |
| `status` | string | `draft`, `review`, `published` 등 라이프사이클 상태 |
| `owner` | string | 소유자 (예: `Red Hat Korea`) |
| `brand_mode` | string (optional) | `redhat` (기본) 또는 `generic`. 테마 선택 범위와 brand check 적용 여부를 결정한다. §4.2 참조 |

> [!note] Additive frontmatter
> 위 필드 외 추가 메타데이터는 **추가만 허용**된다. 기존 필드의 의미·타입을 변경하지 않는다.

### 4.2 Brand Mode

`brand_mode` 필드는 데이터 계층과 brand check 강제 사이의 라우팅 스위치다.

```yaml
brand_mode: redhat | generic   # default: redhat (backward compat)
```

| Value | When to use | Brand check |
|---|---|---|
| `redhat` (default) | Red Hat 고객 engagement, official deck | Enforced (`#ee0000`, `Noto Sans KR`) |
| `generic` | 일반 강의, 외부 발표, 개인 자료 | Bypassed |

> [!important] Backward compatibility
> Frontmatter에 `brand_mode`가 없으면 **`redhat`으로 간주**한다. 기존 `content.md` 파일은 수정 없이 그대로 Red Hat 모드로 동작한다.
>
> - `brand_mode: redhat` (또는 미지정) → `redhat-*` 테마만 선택 가능, `#ee0000`/`Noto Sans KR` 강제
> - `brand_mode: generic` → generic 테마만 선택 가능, Red Hat brand check 우회
>
> 테마 라우팅 로직 상세는 [[redhat-slide-theme]] SKILL.md 참조.

### 4.3 Body Conventions

- `---`로 슬라이드 단위를 구분
- `## Slide N: 제목` 형식으로 슬라이드 헤더 표기
- 본문은 표준 Markdown (불릿, 인용문, 강조 등)

## 5. Schema Stability: Additive-Only

> [!warning] Additive-only Policy
> `project.json`, `course.json`, `workshop.json`, `module.json`, `content.md` frontmatter는 모두 **additive-only**.
>
> - 새 필드 추가 OK
> - 기존 필드 삭제·이름 변경 **금지**
> - 기존 필드 타입 변경 **금지**
> - 새 필드는 모두 **optional** (기존 데이터 호환 유지)
>
> 깨지는 스키마 변경이 필요하면 새 프로젝트 타입을 도입하라 (예: `workshop`이 `course`와 분리된 방식).

### 5.1 Metadata File Discriminators

각 메타데이터 파일은 타입 구분자를 가진다.

| File | Discriminator |
|------|---------------|
| `project.json` | 파일명 자체 (Standard project) |
| `course.json` | `type: "course"` |
| `workshop.json` | `type: "workshop"` |
| `module.json` | 부모 디렉토리의 `course.json` / `workshop.json`으로 추론 |

이 discriminator는 절대 변경하지 않는다.

## 6. Read-Only Boundary

본 스킬과 모든 하위 스킬은 this repo 저장소를 **읽기만 한다**.

- `projects/` 하위 사용자 콘텐츠 (`content.md`, `html/`) 편집은 사용자 명시 요청 시에만
- `engine/`, `scripts/`, `config.json`, `package.json` 등 인프라 파일은 **절대 수정 금지** (자세한 내용은 [[build-contract]])
- 스킬 산출물은 `redhat-slide-skill/` 안에서만 생성한다

## 7. References

- `README.md` — 프로젝트 타입·CLI 전체 명세
- `AGENTS.md` — 협업 규칙 및 가드레일
- [[build-contract]] — 빌드 및 엔진 계약
