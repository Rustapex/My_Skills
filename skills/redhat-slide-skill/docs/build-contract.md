---
created: 2026-05-25
tags:
  - redhat-slide
  - contract
  - build
status: stable
owner: Red Hat Korea
---

# Build Contract

this repo의 **빌드·엔진·브랜드 컴플라이언스 계약**. 이 스킬과 모든 하위 스킬은 이 계약을 위반하지 않는다.

> [!important] Source of Truth
> 이 문서는 `README.md`와 `AGENTS.md`의 가드레일을 기반으로 작성된 **읽기 전용 계약**이다.

## 1. Engine Guardrail

> [!danger] DO NOT MODIFY
> 다음 파일은 본 스킬이 **절대로 수정·우회·재구현하지 않는다**:
>
> - `engine/html2pptx.js` — HTML → PPTX 변환 핵심 엔진
> - `patterns/pattern-index.json` — 패턴 정의 인덱스
>
> 수정이 필요한 상황이 발견되면 **사용자에게 명시적 confirm을 요청**한다. 절대 자동 패치 금지.

### 1.1 Why

- `engine/html2pptx.js`는 HTML 슬라이드를 **편집 가능한** PPTX shape으로 변환하는 신뢰 경계다.
- 임의 수정은 PPTX editability 깨짐 → PowerPoint에서 텍스트가 이미지로 변환되는 회귀를 유발한다.
- `patterns/pattern-index.json`은 다운스트림 도구가 의존하는 패턴 카탈로그다.

### 1.2 What "Do Not Modify" Means

| 행위 | 허용 여부 |
|------|----------|
| 파일 읽기 (참조) | OK |
| 파일 수정 / overwrite | **금지** |
| 새 변환 엔진을 만들어 우회 | **금지** |
| PPTX 변환 로직을 스킬 내부에 재구현 | **금지** |
| 사용자 명시 confirm 후 수정 | OK |

## 2. Slide Dimensions & Typography

모든 HTML 슬라이드는 다음 규격을 따른다.

| 항목 | 값 |
|------|-----|
| 슬라이드 폭 | `720pt` |
| 슬라이드 높이 | `405pt` |
| 종횡비 | 16:9 |
| 단위 | `pt` (PowerPoint 호환) |
| 폰트 | **Noto Sans KR** |
| 하단 최소 여백 | `36pt` (0.5 inch) |

> [!warning] Overflow
> HTML 콘텐츠가 `720pt × 405pt`를 초과하면 빌드가 실패한다. 콘텐츠가 넘치면 padding/font-size를 줄이거나 슬라이드를 분할한다 — 캔버스 크기를 늘리지 않는다.

### 2.1 Background Rule

> [!warning] Solid Backgrounds Only
> - 배경은 **반드시 단색(solid color)**.
> - **Gradient 금지**, multi-stop fill 금지.
> - PPTX 빌드 시 gradient는 shape editability를 깨뜨려 텍스트가 래스터화된다.

### 2.2 Brand Colors

| Role | Hex |
|------|-----|
| Primary | `#ee0000` (Red Hat Red) |
| Secondary | `#a60000` |
| Tertiary | `#5f0000` |
| Text | `#000000` |
| Text Secondary | `#4d4d4d` |

전체 팔레트는 `redhat/COLORS.md` 및 `config.json`에 정의되어 있다.

## 3. PPTX Editability Contract

> [!important] Editability MUST be preserved
> 본 스킬이 생성·편집하는 모든 HTML 슬라이드는 빌드 후에도 **PowerPoint에서 텍스트가 편집 가능**해야 한다.
>
> **MUST NOT do** (editability를 깨뜨리는 행위):
> - 텍스트를 이미지로 변환 (`<img>`로 렌더링된 글자)
> - CSS gradient·filter·blend-mode로 텍스트 효과 적용
> - SVG `<text>`를 path로 outline 처리
> - 폰트 임베딩 우회 (Noto Sans KR 외 임의 폰트 사용)
> - Engine이 다루지 못하는 비표준 HTML 구조 도입 (custom element, iframe 등)
>
> 의심스러우면 `engine/html2pptx.js`가 처리하는 패턴만 사용한다. **새 패턴을 지원하기 위해 엔진을 수정하지 마라. 대신 기존 패턴 안에서 구현하라.**

## 4. NPM Scripts (User-Facing Build API)

빌드와 프로젝트 관리는 this repo 저장소 루트의 다음 npm 스크립트로만 실행한다.

| Command | 용도 |
|---------|------|
| `npm run init -- <project> "<title>"` | Standard 프로젝트 생성 |
| `npm run init -- --course <name> "<title>"` | Course 프로젝트 생성 |
| `npm run init -- --workshop <name> "<title>"` | Workshop 프로젝트 생성 |
| `npm run module -- <project> "<title>"` | Course/Workshop에 모듈 추가 |
| `npm run build -- <project> [version|module]` | HTML → PPTX 빌드 |
| `npm run build -- <project> --all` | 모든 모듈 개별 빌드 |
| `npm run build -- <project> --merge` | 모든 모듈을 하나의 PPTX로 병합 |
| `npm run version -- <project> [from-version]` | 새 버전 생성 (Standard) |
| `npm run list` | 프로젝트 목록 출력 |
| `npm run gallery` | 패턴/슬라이드 갤러리 |

> [!note] CLI-only
> 본 스킬은 build/init/version/module/gallery 동작을 **직접 구현하지 않는다**. 항상 위 `npm run` 명령을 통해 호출한다.

## 5. Auto-Fix Limits

빌드 오류 자동 수정은 다음 규칙을 따른다.

> [!warning] 3-Attempt Limit
> - 슬라이드당 자동 수정 시도는 **최대 3회**.
> - 3회 안에 통과하지 못하면 **중단하고 사용자에게 보고**.
> - 허용되는 수정: `padding` 조정, `font-size` 조정.
> - **금지되는 수정**: 레이아웃 변경, 슬라이드 분할, 콘텐츠 삭제, 엔진 우회.

### 5.1 Failure Reporting

3회 실패 시:

1. 실패한 슬라이드 경로
2. 마지막 오류 메시지
3. 시도한 padding/font-size 변경 이력

을 사용자에게 보고하고 작업을 중단한다.

## 6. Quality Checklist

빌드 완료 보고 전 다음을 확인한다.

- [ ] 슬라이드 크기 `720pt × 405pt` 준수
- [ ] 콘텐츠 오버플로우 없음 (하단 36pt 여백 확보)
- [ ] 모든 이미지 로드 성공
- [ ] 폰트 `Noto Sans KR` 적용
- [ ] 배경 단색 (gradient 없음)
- [ ] Primary color `#ee0000`만 브랜드 강조에 사용
- [ ] PPTX 열어서 텍스트 편집 가능 확인

## 7. Read-Only Files

본 스킬이 **절대 수정하지 않는** this repo 파일:

| 파일 | 사유 |
|------|------|
| `engine/html2pptx.js` | 변환 엔진 (do not modify) |
| `patterns/pattern-index.json` | 패턴 인덱스 (do not modify) |
| `scripts/*.js` | CLI 인프라 |
| `package.json`, `package-lock.json` | 의존성 |
| `config.json` | 전역 테마 |
| `redhat/icons/*` | 공식 아이콘 자산 |

## 8. References

- `README.md` §"슬라이드 빌드", §"테마 및 색상"
- `AGENTS.md` §"Guardrails", §"Auto-Fix Limits", §"Brand Compliance"
- [[data-contract]] — 프로젝트 타입 및 데이터 계약
