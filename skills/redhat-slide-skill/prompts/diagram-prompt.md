---
tags: [prompt, diagram, architecture]
status: template
owner: Red Hat Korea
---

# Diagram Prompt Patterns

다이어그램은 두 종류로 나눠 다룬다:

1. **정확한 라벨이 필요한 다이어그램** → Mermaid / draw.io / Excalidraw로 직접 그린다 (이미지 생성 금지)
2. **분위기·추상 표현용 다이어그램** → 아래 프롬프트 패턴으로 이미지 생성

이 문서는 **두 경우 모두**에 대한 프롬프트와 패턴을 정리한다.

---

## A. Mermaid 패턴 (정확 다이어그램 권장)

`content.md` 안에 직접 코드블록으로 작성하면 HTML 슬라이드에서 그대로 렌더된다.

### A1. System / Architecture (계층형)

````markdown
```mermaid
graph TB
  subgraph control["Control Plane"]
    api[API Server]
    sched[Scheduler]
    ctrl[Controllers]
  end
  subgraph data["Data Plane"]
    vm1[VM]
    vm2[VM]
    sto[(Storage)]
  end
  api --> ctrl
  ctrl --> vm1
  ctrl --> vm2
  vm1 --> sto
  vm2 --> sto
  classDef rh fill:#ee0000,stroke:#fff,color:#fff;
  class ctrl rh;
```
````

### A2. Flow / Sequence (시퀀스)

````markdown
```mermaid
sequenceDiagram
  participant U as User
  participant API as OpenShift API
  participant Op as Operator
  participant K as Kernel/KVM
  U->>API: create VM resource
  API->>Op: reconcile
  Op->>K: launch virt-launcher pod
  K-->>Op: pod ready
  Op-->>API: VM status: Running
  API-->>U: VM ready
```
````

### A3. State / Lifecycle

````markdown
```mermaid
stateDiagram-v2
  [*] --> Provisioning
  Provisioning --> Running: image ready
  Running --> Migrating: live migration
  Migrating --> Running: success
  Running --> Stopped: user stop
  Stopped --> [*]
```
````

---

## B. 추상 이미지 프롬프트 패턴 (분위기용)

라벨이 필요 없거나, 챕터 디바이더 같은 곳에 들어가는 "다이어그램 풍" 비주얼.

### B1. System / Architecture (추상)

```text
Subject: abstract layered architecture concept visualizing <system theme>, no readable text, no logos
Composition: 3 horizontal layers stacked, soft connecting lines crossing layers, central focal node glowing red
Style: clean enterprise technical illustration, isometric 2.5D, premium documentation aesthetic
Environment: neutral dark background (#0f0f10) with subtle grid
Lighting: soft top-down even lighting, single red (#ee0000) glow on focal node
Details: generic geometric shapes (cubes, hexagons, rings), no product logos, no fake labels, no fake text
Aspect ratio: landscape 16:9
```

Variables:
- `<system theme>` = "hybrid cloud platform" / "AI inference pipeline" / "edge to core"

### B2. Flow Diagram (추상)

```text
Subject: abstract horizontal flow visualization for <process>, no readable text
Composition: left-to-right pipeline of 4~5 geometric stages connected by curved flowing lines, particles flowing along the lines
Style: modern motion-graphic still, semi-abstract 3D
Environment: clean dark background with subtle gradient
Lighting: soft cinematic, single red (#ee0000) accent on the final stage to imply outcome
Details: each stage is a different geometric primitive (cube, sphere, cylinder, torus), no fake screens, no fake metrics
Aspect ratio: landscape 16:9
```

Variables:
- `<process>` = "data ingest to inference" / "code commit to production" / "VM assessment to migration"

### B3. Conceptual Diagram (복잡 개념 설명)

다층적 개념(예: "AI agent harness", "Platform Engineering")을 한 장에 함축할 때.

```text
Subject: conceptual visualization of <abstract concept>, symbolic not literal, no logos
Composition: central anchoring form surrounded by orbiting smaller forms, layered depth with foreground/midground/background separation
Style: editorial keynote concept art, semi-abstract, premium minimal
Environment: deep gradient background, subtle particle field
Lighting: dramatic single-source rim light with soft volumetric glow
Details: symbolic shapes only (no people, no devices, no logos, no text), one red (#ee0000) accent indicating the focal idea
Aspect ratio: landscape 16:9
```

Variables:
- `<abstract concept>` = "knowledge graph" / "ai harness" / "agentic workflow loops"

---

## C. 사용 가이드

| 상황 | 사용할 패턴 |
|---|---|
| 컴포넌트 이름·관계가 정확해야 함 | A1~A3 Mermaid |
| 챕터 디바이더, 표지 분위기 | B1~B3 이미지 프롬프트 |
| 약어·라벨이 필요한 흐름 | A2 Mermaid sequence |
| 시간 흐름·라이프사이클 | A3 Mermaid state |
| 한 장에 핵심 메시지 시각화 | B3 conceptual |

## D. 안티패턴 (하지 말 것)

- ❌ "현실적인 dashboard 스크린샷" 생성 → 가짜 UI는 모두 금지
- ❌ 다이어그램 안에 한글/영문 라벨을 이미지로 굽기 → 텍스트는 슬라이드에서
- ❌ 경쟁사 제품 명·로고를 다이어그램에 포함
- ❌ 너무 많은 컴포넌트(15+) 한 슬라이드에 — 분할 권장
- ❌ Mermaid로 그릴 수 있는 걸 굳이 이미지로 생성
