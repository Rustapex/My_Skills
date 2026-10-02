---
tags: [prompt, image, placeholder, recipe]
status: template
owner: Red Hat Korea
---

# Image Placeholder Prompt Recipes

`content.md`의 `![placeholder: <id>]` 자리에 들어갈 이미지 생성용 프롬프트 레시피. 모든 레시피는 Red Hat 브랜드 세이프 제약을 따른다.

## 공통 제약 (모든 레시피에 적용)

> [!warning] Brand Safety
> - **경쟁사 로고 금지**: VMware, Microsoft, AWS, GCP 등 식별 가능한 경쟁사 로고/제품 UI 포함 X
> - **Red Hat 공식 색**: 강조색은 `#ee0000` (Red Hat Red). 보조색은 중립 회색 톤
> - **실사 + 추상**의 균형: 가짜 차트·가짜 문서·가짜 대시보드 스크린샷 생성 금지. 실제 자산이 필요하면 사용자에게 요청
> - **사람 이미지**: 특정 인물·고객사 직원 묘사 금지. 익명 실루엣·다양성 있는 스톡 스타일만
> - **텍스트**: 이미지 안에 한글 텍스트 굽지 말 것 (편집 불가). 텍스트는 슬라이드에서 따로 추가
> - **종횡비 기본**: 슬라이드 hero는 `landscape 16:9`, 다이어그램은 `landscape 16:9` 또는 `square 1:1`

## Prompt 구조 (공통 템플릿)

```text
[subject] + [composition] + [style] + [environment] + [lighting] + [details] + [aspect_ratio]
```

빈 칸은 레시피별로 채운다.

---

## Recipe 1: Hero / Cover Image

데크 첫 슬라이드, 챕터 구분 슬라이드, 랜딩 페이지용.

### Template

```text
Subject: abstract technology hero scene representing <topic>, no people, no logos
Composition: wide cinematic framing, strong focal point at center-left, clear negative space on right for title overlay
Style: modern enterprise editorial, semi-abstract 3D render with subtle geometric elements, premium tech aesthetic
Environment: dark gradient background (#0a0a0a to #1a1a1a) with subtle red (#ee0000) accent lighting from upper right
Lighting: cinematic rim light, soft volumetric glow, high contrast but not harsh
Details: clean geometry, subtle particle or grid texture, no fake screens, no fake text
Aspect ratio: landscape 16:9
```

### 예시 변수
- `<topic>` = "hybrid cloud transformation" / "platform engineering" / "AI on OpenShift"

### Placement
```markdown
![placeholder: hero-cover]
<!-- recipe: hero, topic: hybrid cloud transformation, aspect: 16:9 -->
```

---

## Recipe 2: System / Architecture Diagram

아키텍처 개요, 컴포넌트 관계도용. 실제 다이어그램은 가능하면 Mermaid나 draw.io를 권장하고, 생성 이미지는 "분위기용 배경" 또는 "추상 표현" 용도로만.

### Template

```text
Subject: abstract layered system diagram representing <system>, no real product UI, no logos
Composition: layered horizontal bands (top: control plane, middle: integration, bottom: data plane), subtle connecting lines between layers
Style: clean technical illustration, isometric or flat-2.5D, enterprise documentation style
Environment: light neutral background (#f5f5f5) for enterprise theme OR dark (#1a1a1a) for dark theme, single red (#ee0000) accent on the focal component
Lighting: soft even lighting, no shadows competing with diagram
Details: generic geometric icons (cubes, cylinders, rings) representing services/storage/network, NO recognizable product logos, NO fake metrics or text labels
Aspect ratio: landscape 16:9
```

### Placement
```markdown
![placeholder: architecture-overview]
<!-- recipe: diagram, system: openshift virtualization, theme: enterprise -->
```

> [!tip] 실 다이어그램이 필요할 때
> 컴포넌트 라벨이 정확히 필요한 경우, 이 프롬프트로 만들지 말고:
> 1. Mermaid 코드블록 → HTML 슬라이드에서 직접 렌더
> 2. draw.io / Excalidraw로 그려서 `assets/diagrams/`에 저장

---

## Recipe 3: UI Mockup

가상의 대시보드·콘솔 UI 컨셉 이미지. **주의**: 진짜처럼 보이는 가짜 UI는 금지. "컨셉적·블러 처리된" UI여야 한다.

### Template

```text
Subject: conceptual blurred dashboard UI representing <use case>, intentionally abstract, no readable text, no logos
Composition: angled perspective view of a laptop or large monitor showing soft-focus UI panels, foreground crisp + background defocused
Style: tech keynote concept art, soft glass-morphism panels, no real product chrome
Environment: clean minimal desk surface, soft ambient room
Lighting: cool soft daylight + subtle red (#ee0000) screen glow
Details: blurred chart shapes (NOT readable numbers), generic icon shapes, no real text strings, no recognizable product names
Aspect ratio: landscape 16:9
```

### Placement
```markdown
![placeholder: ui-mockup-dashboard]
<!-- recipe: ui-mockup, use_case: platform observability, blur: high -->
```

---

## Recipe 4: Poster / Brand Visual

세션 표지, 워크샵 포스터, 챕터 디바이더용 강한 비주얼.

### Template

```text
Subject: bold brand poster visual for <theme>, no people in focus, no competitor logos
Composition: strong central motif with high vertical or diagonal energy, large clean area for title typography
Style: editorial brand poster, modern Korean enterprise aesthetic, premium minimal
Environment: solid dark or solid neutral background with single bold geometric form
Lighting: dramatic single-source lighting, soft rim glow
Details: one strong red (#ee0000) accent shape, subtle texture (paper grain or fine noise), NO embedded text, NO logos
Aspect ratio: landscape 16:9 OR portrait 4:5 for vertical posters
```

### Placement
```markdown
![placeholder: poster-chapter-divider]
<!-- recipe: poster, theme: ai platform, aspect: 16:9 -->
```

---

## Placeholder 사용 규칙 in content.md

```markdown
![placeholder: <unique-id>]
<!-- recipe: <recipe-name>, <key>: <value>, ... -->
```

- `<unique-id>`: 데크 안에서 유일. 슬라이드 번호+역할 권장 (예: `s05-architecture`)
- HTML 주석에 recipe 이름과 변수 명시 → 빌드 스크립트가 자동 프롬프트 조립 가능
- 실제 이미지가 생성되어 `assets/`에 저장되면 placeholder 주석은 그대로 두고 이미지 경로로 교체
