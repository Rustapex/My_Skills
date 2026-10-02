---
name: redhat-slide-image-prompts
description: Image prompt generation for Red Hat slide decks. Covers ChatGPT/Codex Pro UI (free path) and CLI path (gpt-image-2 with OPENAI_API_KEY + API billing). Defines placeholder schema and prompt recipes.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - image-prompts
---

# redhat-slide-image-prompts

Red Hat 슬라이드 덱용 이미지 프롬프트 생성 워크플로우. 슬라이드 작성자가 placeholder를 명세하면, 두 경로 중 하나로 실제 이미지를 생성한다.

## 1. 두 가지 생성 경로

### 1.1 Free Path: ChatGPT/Codex Pro UI

비용 추가 없이 사용자가 직접 생성하는 기본 경로.

1. Agent가 슬라이드 `content.md`에 placeholder와 프롬프트를 작성한다.
2. 사용자는 ChatGPT/Codex Pro UI에 프롬프트를 복사·붙여넣기 한다.
3. 생성된 이미지를 다운로드해 `projects/<project>/<version>/assets/<id>.png`에 저장한다.
4. Agent는 placeholder를 실제 파일 경로로 교체한다.

**장점**: ChatGPT Pro 구독에 포함, API billing 불필요.
**제약**: 자동화 불가, 사용자 수작업 필요.

### 1.2 CLI Path: OpenAI Images API (gpt-image-2)

자동화 파이프라인용 경로. 별도 API 결제가 필요하다.

**전제 조건:**
- `OPENAI_API_KEY` 환경변수 설정
- OpenAI **API billing** 활성화 (ChatGPT Pro 구독은 API 호출을 커버하지 않음)
- 모델: `gpt-image-2`

**호출 예시:**
```bash
curl https://api.openai.com/v1/images/generations \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-image-2",
    "prompt": "<prompt text>",
    "size": "1536x1024",
    "n": 1
  }' | jq -r '.data[0].b64_json' | base64 -d > projects/<project>/<version>/assets/<id>.png
```

> [!warning] Billing 확인
> CLI 경로 사용 전 OpenAI dashboard에서 API credits 잔액을 확인한다. Pro 구독과 API billing은 분리되어 있다.

## 2. Placeholder Schema

슬라이드 작성 단계에서 이미지가 들어갈 자리에 다음 형식의 placeholder를 사용한다.

```markdown
![placeholder: <id>](
  hint: <한 줄 설명>;
  size: <width>x<height>;
  style: <photographic|illustration|diagram|3d-render|flat>;
  aspect_ratio: <16:9|4:3|1:1|3:2>;
)
```

### 필드 정의

| 필드 | 필수 | 값 | 설명 |
|------|------|-----|------|
| `id` | yes | kebab-case | assets 폴더 파일명 (`hero-banner` → `hero-banner.png`) |
| `hint` | yes | 한 줄 문장 | 이미지 의도. 프롬프트 생성 시 확장됨 |
| `size` | yes | `1024x1024`, `1536x1024`, `1024x1536` | gpt-image-2 지원 크기 |
| `style` | yes | enum | 톤·스타일 가이드 |
| `aspect_ratio` | no | 비율 | 슬라이드 레이아웃 매칭용 |

### 예시

```markdown
![placeholder: hybrid-cloud-hero](
  hint: OpenShift 기반 hybrid cloud 아키텍처의 추상적 시각화;
  size: 1536x1024;
  style: 3d-render;
  aspect_ratio: 16:9;
)
```

## 3. 출력 위치

모든 이미지 자산은 다음 경로에 저장한다.

```
projects/<project>/<version>/assets/<id>.<ext>
```

- `<project>`: 프로젝트 슬러그 (예: `openshift-virt-2026`)
- `<version>`: 버전 (예: `v1`, `v2-final`)
- `<id>`: placeholder의 `id` 필드와 동일
- `<ext>`: `png` 기본, 투명도 불필요 시 `jpg`

HTML 생성 단계에서 이 경로가 `<img src="assets/<id>.png">`로 참조된다.

## 4. Fallback: 이미지 없는 텍스트 전용 레이아웃

이미지 생성을 건너뛰거나 실패한 경우, **편집 가능한 텍스트 전용 레이아웃**으로 대체한다.

**규칙:**
1. Placeholder를 제거하지 않고 주석으로 보존: `<!-- skipped: ![placeholder: hero-banner] -->`
2. 해당 영역을 색상 블록 + 타이포그래피 강조로 채운다 (theme의 primary/accent 색상 사용).
3. 본문 텍스트는 PowerPoint에서 편집 가능한 native text로 유지 (이미지 캡처 금지).
4. QA 단계에서 placeholder 잔존 여부를 확인한다.

**예시 fallback 블록:**
```html
<div class="hero-text-only" style="background:#ee0000; color:#fff; padding:80px;">
  <h1>Hybrid Cloud, Reimagined</h1>
  <p>OpenShift on Red Hat Enterprise Linux</p>
</div>
```

## 5. Prompt Recipes

각 유형별 권장 프롬프트 템플릿. `{hint}`는 placeholder의 hint 값으로 치환한다.

### 5.1 Hero Image

타이틀 슬라이드, 섹션 구분 슬라이드용 대형 비주얼.

```
A cinematic hero image for an enterprise technology presentation: {hint}.
Style: modern, abstract, dark gradient background with red (#ee0000) and
white accents matching Red Hat brand. Wide composition, high contrast,
no text overlays, no logos. 3D render aesthetic, depth of field.
```

### 5.2 Diagram / Infographic

아키텍처 다이어그램, 흐름도, 개념도.

```
A clean technical infographic showing: {hint}.
Style: flat vector illustration, isometric perspective, minimal palette
(Red Hat red #ee0000, neutral grays #4d4d4d, white background).
Clear labels in English using sans-serif typography. No clutter, generous
whitespace, presentation-ready at 16:9.
```

### 5.3 Product UI Mockup

OpenShift Console, RHEL Cockpit 등 제품 UI 시각화.

```
A realistic product UI mockup of {hint}.
Style: modern enterprise web application, dashboard-style interface,
PatternFly design system aesthetic (Red Hat's open source UI framework).
Dark sidebar navigation, light content area, data visualizations with
charts. Photorealistic browser chrome, subtle shadow. 16:9 aspect ratio.
```

### 5.4 Poster / Marketing Visual

발표 도입부, 캠페인 슬라이드용 포스터형 이미지.

```
A bold marketing poster visual representing: {hint}.
Style: editorial photography meets graphic design, dramatic lighting,
single focal subject, Red Hat brand red (#ee0000) as accent color.
Typography-friendly composition with empty space in upper-left for
title overlay. High resolution, premium feel.
```

## 6. 작업 흐름 요약

```mermaid
flowchart LR
  A[content.md 작성] --> B{Placeholder 정의}
  B --> C{Path 선택}
  C -->|Free| D[ChatGPT Pro UI<br/>수동 생성]
  C -->|CLI| E[gpt-image-2 API<br/>OPENAI_API_KEY 필요]
  C -->|Skip| F[Text-only fallback]
  D --> G[assets/&lt;id&gt;.png]
  E --> G
  F --> H[Placeholder 주석 보존]
  G --> I[HTML 생성에서 참조]
  H --> I
```

## 7. 체크리스트

- [ ] Placeholder schema 준수 (id, hint, size, style 모두 명시)
- [ ] 출력 경로가 `projects/<project>/<version>/assets/` 인지 확인
- [ ] CLI 경로 사용 시 `OPENAI_API_KEY` 및 API billing 확인
- [ ] Free path 사용 시 사용자에게 명확한 프롬프트 전달
- [ ] Fallback 시 placeholder 주석 보존 및 text-only 레이아웃 적용
- [ ] 생성 이미지에 Red Hat 브랜드 컬러(#ee0000) 또는 호환 톤 반영
