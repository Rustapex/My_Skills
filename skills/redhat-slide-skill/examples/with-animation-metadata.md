---
tags: [example, animation, metadata]
status: draft
owner: Red Hat Korea
---

# Platform Engineering 도입 단계
**점진적 전환 로드맵**

> 이 예시는 선언적 애니메이션 메타데이터(`data-animate`, `data-step`, `data-export`)가 `content.md`에 어떻게 들어가는지 보여준다.
>
> **Phase 1 export 정책**: PPTX에는 진짜 애니메이션이 들어가지 않는다. 대신 `data-export="keyframe"`이 붙은 단계는 **별도 슬라이드(keyframe slide)로 분할**되어 stepwise reveal 효과를 흉내낸다. HTML 슬라이드에서는 실제 transition으로 보인다.

---

## Slide 1: Cover

**Platform Engineering 도입 단계**

- 발표자: 홍길동
- 2026-05-25

### Speaker Notes

- 표지. 애니메이션 없음.

---

## Slide 2: Stages (Animated Reveal)

**4단계 로드맵**

<!-- data-animate="fade-up" data-step="1" data-export="keyframe" -->
- **Stage 1**: Discover — 현재 개발 경험과 병목 파악

<!-- data-animate="fade-up" data-step="2" data-export="keyframe" -->
- **Stage 2**: Define — Golden Path 후보 정의

<!-- data-animate="fade-up" data-step="3" data-export="keyframe" -->
- **Stage 3**: Deliver — 플랫폼 팀이 첫 Golden Path 제공

<!-- data-animate="fade-up" data-step="4" data-export="keyframe" -->
- **Stage 4**: Iterate — 사용자 피드백 기반 확장

### Speaker Notes

- HTML 슬라이드에서는 4개 bullet이 차례로 fade-up.
- PPTX export 시 이 한 슬라이드가 slide-2a, slide-2b, slide-2c, slide-2d 4장으로 분할된다 (keyframe export).
- 발표 시 PPTX라면 Page Down으로 단계별 진행, HTML이라면 자동 transition.

---

## Slide 3: Diagram with Highlighted Steps

**Golden Path가 자라는 방식**

```mermaid
graph LR
  D[Discover] --> Def[Define]
  Def --> Del[Deliver]
  Del --> It[Iterate]
  It --> Def
  classDef rh fill:#ee0000,stroke:#fff,color:#fff;
  class Del rh;
```

<!-- data-animate="highlight-node" data-step="1" data-export="keyframe" data-target="D" -->
<!-- data-animate="highlight-node" data-step="2" data-export="keyframe" data-target="Def" -->
<!-- data-animate="highlight-node" data-step="3" data-export="keyframe" data-target="Del" -->
<!-- data-animate="highlight-node" data-step="4" data-export="keyframe" data-target="It" -->

- 각 단계가 강조되며 진행

### Speaker Notes

- HTML에서는 Mermaid 노드가 차례로 강조됨.
- PPTX export 시: 동일 다이어그램 이미지 4장 + 각 장에서 다른 노드만 빨간색으로 처리.

---

## Slide 4: Non-Animated (대조용)

**역할 분담**

- Platform Engineer: Golden Path 설계와 유지
- Application Developer: Golden Path 위에 비즈니스 로직
- SRE: SLO 정의와 운영 가드레일

### Speaker Notes

- 애니메이션 없는 정적 슬라이드. PPTX·HTML 모두 동일하게 한 장.

---

## 애니메이션 메타데이터 레퍼런스

### 위치
HTML 주석으로 슬라이드 안의 **bullet 직전** 또는 **블록 직전**에 둔다.

```markdown
<!-- data-animate="<animation-name>" data-step="<순서>" data-export="<export-policy>" -->
- 이 bullet이 애니메이션 대상
```

### 필드

| 필드 | 값 | 설명 |
|---|---|---|
| `data-animate` | `fade-up` / `fade-in` / `slide-left` / `highlight-node` / `count-up` 등 | HTML 슬라이드에서 적용할 효과 |
| `data-step` | 1, 2, 3, ... | 같은 슬라이드 안 등장 순서 |
| `data-export` | `keyframe` / `static` / `skip` | PPTX export 동작 |
| `data-target` | (선택) Mermaid 노드 ID 등 | 특정 요소만 강조할 때 |

### `data-export` 정책 (Phase 1)

| 값 | 동작 |
|---|---|
| `keyframe` | PPTX에서 이 step마다 별도 슬라이드로 분할 (slide-Na, slide-Nb, ...) |
| `static` | PPTX에서 애니메이션 무시, 한 슬라이드에 모두 표시 |
| `skip` | PPTX에서 해당 요소 자체를 제외 |

기본값은 `static`. 명시하지 않으면 PPTX에서는 정적으로 한 장에 다 나온다.

### Phase 1 한계 (반드시 안내)

- PPTX는 실제 사용자 정의 애니메이션을 자동 생성하지 않는다. keyframe slide 분할이 fallback.
- HTML 슬라이드는 실제 CSS/JS transition으로 보여준다.
- 따라서 청중이 PPTX로 받게 될 경우, 4-step 슬라이드는 **4장**으로 보인다는 것을 발표 흐름에 반영한다 (Page Down 횟수 고려).

### 안티패턴

- ❌ `data-step`이 같은 슬라이드에서 1, 2, 4처럼 건너뛰는 번호 (1, 2, 3 연속)
- ❌ 한 슬라이드에 step 8개 이상 (PPTX export 시 슬라이드 8장으로 폭발) → 슬라이드 분할 권장
- ❌ `data-animate`만 쓰고 `data-step` 누락 (export 시 순서 불명확)
