---
name: redhat-slide-theme
description: Theme selection and application for slide decks. Routes between 3 Red Hat themes (redhat-enterprise, redhat-modern-dark, redhat-workshop) and 5 generic themes (academic-paper, modern-minimal, editorial-dark, neon-terminal, paper-press) based on content.md frontmatter brand_mode. Enforces Red Hat brand standards (#ee0000, Noto Sans KR) only when brand_mode=redhat.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - theme
  - brand
---

# redhat-slide-theme

슬라이드 덱의 테마 선택과 적용 규칙. `content.md` frontmatter의 `brand_mode`에 따라 Red Hat 전용 테마 또는 generic 테마 중에서 선택한다. 선택된 테마는 색상·타이포그래피·패딩을 HTML 생성 단계에서 강제한다.

## 1. 사용 가능한 테마

총 8개 테마 + `auto` 옵션. `brand_mode`에 따라 선택 범위가 결정된다.

| Theme | Brand mode | 용도 |
|---|---|---|
| `redhat-enterprise` | redhat | 고객 engagement, executive briefing |
| `redhat-modern-dark` | redhat | Tech talk, product launch |
| `redhat-workshop` | redhat | Hands-on workshop, enablement |
| `academic-paper` | generic | 강의/연구 발표, 학술 |
| `modern-minimal` | generic | 기술 세미나, 미니멀 제품 설명 |
| `editorial-dark` | generic | 키노트/뉴스 인사이트형 |
| `neon-terminal` | generic | 개발자 데모, CLI 강의 |
| `paper-press` | generic | 긴 한국어 강의안 |
| `auto` | — | 현재 `brand_mode` 내에서 콘텐츠 기반 자동 선택 |

### 1.1 Brand Mode 라우팅

`content.md` frontmatter `brand_mode` 필드가 선택 범위를 결정한다 ([[data-contract]] §4.2 참조).

> [!important] 라우팅 규칙
> - `brand_mode: redhat` (또는 미지정, backward compat) → **`redhat-*` 테마만 선택 가능**. Default = `redhat-enterprise`. Red Hat brand check (#ee0000, Noto Sans KR) **enforced**.
> - `brand_mode: generic` → **generic 테마 5개만 선택 가능**. Default = `academic-paper`. Red Hat brand check **bypassed**.
> - `auto` 모드는 각 `brand_mode` 내부에서 문서 장르 키워드로 추론한다.

명시적으로 다른 brand의 테마를 선택하면 **에러**다 (예: `brand_mode: generic` + `theme: redhat-enterprise`는 불가).

### 1.2 `auto` 선택 규칙

`content.md`의 frontmatter `audience`, `event_type`, `genre` 키워드로 추론한다. **`brand_mode` 내부에서만** 매칭한다.

#### `brand_mode: redhat` (기본)

| 키워드 | 선택 테마 |
|--------|----------|
| customer, executive, briefing, assessment | `redhat-enterprise` |
| keynote, summit, launch, demo | `redhat-modern-dark` |
| workshop, lab, hands-on, training, enablement | `redhat-workshop` |
| (기본) | `redhat-enterprise` |

#### `brand_mode: generic`

| 키워드 | 선택 테마 |
|--------|----------|
| academic, lecture, research, paper, 강의, 연구 | `academic-paper` |
| product, minimal, seminar, 세미나, 제품 | `modern-minimal` |
| keynote, news, insight, editorial, 키노트 | `editorial-dark` |
| developer, cli, terminal, demo, 개발자, 데모 | `neon-terminal` |
| long-form, korean, 강의안, 긴 | `paper-press` |
| (기본) | `academic-paper` |

## 2. 테마가 강제하는 항목

선택된 테마는 다음 속성을 HTML 생성 단계에서 결정한다.

| 카테고리 | 속성 | 출처 |
|---------|------|------|
| Color | primary, accent, background, foreground, muted | `themes/<theme-id>.md` |
| Typography | font family, base size, heading scale, line-height | 동일 |
| Spacing | slide padding, content gutter, block gap | 동일 |
| Components | callout style, code block style, table style | 동일 |

> [!important] HTML 생성 시 enforcement
> Agent는 `frontend-design` skill을 호출해 HTML을 생성할 때, 선택된 테마 문서의 토큰을 inline CSS 또는 `<style>` 블록에 그대로 주입한다. 임의 색상·폰트 사용 금지.

## 3. Red Hat Brand Check

> [!important] 적용 범위
> 본 절은 **`brand_mode: redhat` (또는 미지정)** 인 경우에만 강제된다. `brand_mode: generic`인 경우 Red Hat brand check는 우회되며, 각 generic 테마 문서가 정의한 색상·타이포그래피를 따른다.

`brand_mode: redhat`인 모든 테마는 다음 브랜드 규약을 만족해야 한다.

### 3.1 Color

- **Primary brand red**: `#ee0000` (Red Hat red)
  - 강조, 링크, primary CTA, accent line에 사용
  - 본문 텍스트 색상으로는 사용 금지 (가독성)
- **Black**: `#000000` (texts on light background)
- **White**: `#ffffff` (texts on dark background)
- **Neutral gray**: `#4d4d4d` (secondary text), `#e0e0e0` (borders/dividers)

### 3.2 Typography

- **본문 (한국어/영문 공통)**: `Noto Sans KR` (weights: 400, 500, 700) — 브랜드 요구사항
- **Fallback**: `Pretendard` (HTML preview 단계 보조), 이후 system fonts
- **Canonical font stack**: `"Noto Sans KR", "Pretendard", system-ui, sans-serif`

> [!important] Noto Sans KR 우선
> this repo의 PPTX 빌드 엔진은 `Noto Sans KR`을 기본 폰트로 사용한다. 1순위는 항상 `Noto Sans KR`이며, `Pretendard`는 HTML preview/Web 단계 fallback이다.

### 3.3 검증 체크

- [ ] HTML `<style>`에 `#ee0000` 또는 동등 brand red 포함
- [ ] `font-family` 선언에 `Noto Sans KR` 포함 (한국어 슬라이드)
- [ ] Logo 사용 시 공식 가이드라인 준수 (clear space, 색상 변형 금지)

## 4. 테마 적용 절차

### 4.1 단계

1. **선택**: 사용자 지정 또는 `auto` 규칙으로 `theme_id` 결정
2. **문서 참조**: `themes/<theme-id>.md`에서 토큰 로드
3. **frontmatter 기록**: `content.md` 또는 `project.json`에 `theme: <theme-id>` 명시
4. **HTML 생성 시 enforce**: frontend-design skill이 토큰을 CSS로 변환·주입
5. **QA**: redhat-slide-qa skill이 brand color/font 잔존 여부 검증

### 4.2 frontmatter 예시

`content.md`의 canonical frontmatter는 다음 필드를 사용한다 (전체 명세는 [[data-contract]] §4 참조). 테마 정보는 `project.json` (Standard) 또는 `course.json`/`workshop.json` (Course/Workshop)에 기록한다.

```yaml
---
title: OpenShift Virtualization 2026
owner: Red Hat Korea
status: draft
tags:
  - offering
  - openshift-virt
created: 2026-05-25
source: 00-Inbox/openshift-virt-notes.md
---
```

테마 ID는 프로젝트 메타데이터 파일에 기록한다:

```json
// project.json
{
  "name": "openshift-virt-2026",
  "theme": "redhat-modern-dark"
}
```

### 4.3 HTML 주입 예시

```html
<style>
  :root {
    --rh-primary: #ee0000;
    --rh-fg: #ffffff;
    --rh-bg: #1a1a1a;
    --rh-font-body: "Noto Sans KR", "Pretendard", system-ui, sans-serif;
  }
  body {
    font-family: var(--rh-font-body);
    color: var(--rh-fg);
    background: var(--rh-bg);
  }
  h1, h2 { font-family: var(--rh-font-body); color: var(--rh-primary); }
</style>
```

## 5. 테마별 토큰 요약

각 테마의 상세 토큰은 `themes/<theme-id>.md` 문서에 정의된다. 여기서는 핵심 차이만 기술.

### redhat-enterprise

```yaml
background: "#ffffff"
foreground: "#000000"
accent: "#ee0000"
muted: "#4d4d4d"
slide_padding_x: "25pt"
slide_padding_y: "22pt"
bottom_safe_area_min: "36pt"  # 하단 최소 여백 (build-contract.md §2 참조)
heading_scale: 1.333
mood: formal
```

### redhat-modern-dark

```yaml
background: "linear-gradient(135deg, #1a1a1a 0%, #2d0000 100%)"
foreground: "#ffffff"
accent: "#ee0000"
muted: "#a0a0a0"
slide_padding_x: "25pt"
slide_padding_y: "22pt"
bottom_safe_area_min: "36pt"  # 하단 최소 여백 (build-contract.md §2 참조)
heading_scale: 1.5
mood: cinematic
```

### redhat-workshop

```yaml
background: "#ffffff"
foreground: "#212121"
accent: "#ee0000"
code_bg: "#1e1e1e"
code_fg: "#d4d4d4"
slide_padding_x: "25pt"
slide_padding_y: "22pt"
bottom_safe_area_min: "36pt"  # 하단 최소 여백 (build-contract.md §2 참조)
heading_scale: 1.25
mood: practical
```

## 6. Anti-Patterns

다음은 금지된다:

- ❌ 임의 빨간색 사용 (예: `#ff0000`, `#cc0000`) — 반드시 `#ee0000`
- ❌ 본문에 Comic Sans, 장식 폰트 사용
- ❌ Red Hat fedora logo의 색상·비율 임의 변경
- ❌ 한 슬라이드 내 3개 이상의 brand 컬러 동시 사용
- ❌ 테마 토큰 무시하고 inline 스타일 하드코딩

## 7. 체크리스트

- [ ] `content.md` frontmatter의 `brand_mode` 확인 (미지정 시 `redhat`)
- [ ] `theme_id`가 해당 `brand_mode`에 허용된 테마 중 하나로 결정됨 (redhat 3개 / generic 5개 / `auto`)
- [ ] `themes/<theme-id>.md` 문서가 존재하고 참조됨
- [ ] `brand_mode: redhat`인 경우: HTML `<style>` 블록에 `#ee0000` 포함
- [ ] `brand_mode: redhat`인 경우: HTML `font-family`에 `Noto Sans KR` 포함 (KR 콘텐츠)
- [ ] frontmatter `theme:` 필드 기록 완료
- [ ] QA skill로 brand check 통과 (`brand_mode`에 맞게 적용/우회)
