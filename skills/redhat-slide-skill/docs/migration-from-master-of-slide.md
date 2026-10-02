---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - docs
  - migration
---

# Migration from master-of-slide — Boundary Document

`master-of-slide` 는 reference 자료로만 사용한다. 코드/런타임/디렉토리 구조를 그대로 옮겨오지 않는다.

> [!danger] DO NOT copy master-of-slide files. Reference concepts only.
> master-of-slide 의 `.tsx`, Vite plugin, runtime 코드는 이 스킬에 절대 복사하지 않는다. 개념만 빌린다.

> [!danger] React / open-slide engine migration is MUST NOT
> React 기반 open-slide 엔진을 redhat-slide-skill 에 이식하는 것은 MUST NOT. 우리 런타임은 PPTX 생성기이지 SPA 가 아니다.

## Why a boundary?

- master-of-slide 는 React + Vite 기반 브라우저 프레젠테이션 엔진이다
- redhat-slide-skill 은 Obsidian/CLI 에서 호출되는 PPTX/HTML 생성 스킬이다
- 런타임 모델이 다르므로 코드 차원 이식은 비용만 크고 유지보수 부담을 늘린다
- 대신 **개념·디자인 결정·QA 철학** 을 빌려 우리 도메인에 맞게 재구현한다

## Borrow / Do-not-copy Matrix

| Concept | Borrowed? | Notes |
| --- | --- | --- |
| Slide taxonomy (title / section / content / quote / image) | Yes — borrow | 분류 체계만 차용, 데이터 스키마는 우리가 새로 정의 |
| Theme document structure (palette / typography / spacing) | Yes — borrow | YAML 로 재작성, JSON/TS 객체 형태는 복사하지 않음 |
| Image placeholder concept (role: decorative vs informative) | Yes — borrow | alt/role 필드만 차용 |
| Korean authoring discipline (1 slide = 1 message, 줄길이) | Yes — borrow | 가이드 텍스트는 새로 작성 |
| QA philosophy (agent-executable checks, auto-fix attempts) | Yes — borrow | AGENTS.md 의 3회 auto-fix 룰과 결합 |
| Animation policy ideas (allow-list, opt-in) | Yes — borrow | `docs/animation-policy.md` 에 재정리 |
| Preview UI inspiration (썸네일 그리드, 슬라이드 네비게이션) | Yes — borrow | reference only — 직접 구현 시 HTML 정적 페이지로 |
| React components (.tsx) | **No — MUST NOT copy** | reference-only. JSX 한 줄도 이 repo 에 들어오지 않는다 |
| Vite plugin code | **No — MUST NOT copy** | 빌드 시스템 자체가 다름 |
| open-slide runtime engine | **No — MUST NOT copy** | React/open-slide engine migration is MUST NOT |
| Paste-ready JSX templates | **No — do not copy** | 템플릿은 YAML/Markdown 으로 새로 작성 |
| Directory layout 1:1 mirror | **No — do not copy** | redhat-slide-skill 의 `skills/`, `templates/`, `themes/` 구조를 따른다 |
| master-of-slide runtime (browser SPA) | **No — copy forbidden** | 우리 산출물은 PPTX/HTML 정적 파일 |

## What "borrow" means in practice

- 개념을 읽고 → 우리 도메인 언어로 다시 쓴다
- 출처는 `docs/` 안에 명시한다 (예: "이 개념은 master-of-slide 의 X 에서 차용")
- 파일/코드 단위 복사·붙여넣기는 금지
- 의심스러우면 휴먼 리뷰로 escalate

## What "do not copy" means in practice

- master-of-slide repo 의 `.tsx`, `.ts`, `vite.config.*`, `package.json` 의존성을 redhat-slide-skill 에 그대로 옮기지 않는다
- React/open-slide 엔진 코드를 PPTX 생성 파이프라인에 끼워넣지 않는다
- "이거 빨리 되니까 그냥 복사하자" 는 안 된다. reference only.

## Migration workflow

1. master-of-slide 의 개념 1개를 식별 (e.g. "image placeholder role")
2. 우리 데이터 스키마에 맞게 YAML 필드로 재정의
3. `docs/` 에 출처와 차이점을 문서화
4. 체크리스트 (`checklists/`) 에 자동 검증 항목 추가
5. 코드/runtime 은 옮겨오지 않음을 PR 설명에 명시

## Anti-patterns

> [!failure] Forbidden
> - master-of-slide 의 JSX 컴포넌트를 PPTX 생성기에 import
> - Vite plugin 코드를 빌드 파이프라인에 추가
> - open-slide runtime 의존성을 package.json 에 추가
> - 디렉토리 구조를 1:1 로 mirror

## References

- master-of-slide repo: reference only, no code import
- 본 스킬의 build contract: [[build-contract]]
- 본 스킬의 data contract: [[data-contract]]
- 애니메이션 정책: [[animation-policy]]
