---
tags: [example, image-placeholders, standard]
status: draft
owner: Red Hat Korea
---

# AI on OpenShift
**엔터프라이즈 AI 플랫폼 패턴**

> 이 예시는 `![placeholder: <id>]` 문법과 hint 주석이 실제로 어떻게 들어가는지 보여준다. 빌드 스크립트는 placeholder ID와 hint를 읽어 `prompts/image-placeholder.md`의 레시피와 매칭시켜 자동 프롬프트를 만들 수 있다.

---

## Slide 1: Cover

![placeholder: s01-hero-cover]
<!-- recipe: hero, topic: enterprise ai platform, aspect: 16:9, theme: dark -->

**AI on OpenShift**

- 발표자: 홍길동
- 2026-05-25

### Speaker Notes

- 표지 이미지는 추상 hero. 실제 AI 시스템 UI 스크린샷 아님을 안내할 필요 없음.
- 인사와 핵심 약속 한 줄.

---

## Slide 2: The Stack

**플랫폼 한 장 정리**

![placeholder: s02-architecture-overview]
<!-- recipe: diagram, system: openshift ai platform, theme: enterprise, aspect: 16:9 -->

- 인프라: OpenShift
- 데이터/모델: Red Hat OpenShift AI
- 운영: GitOps + Pipelines

### Speaker Notes

- 다이어그램은 분위기용 추상 이미지. 정확한 컴포넌트 라벨은 다음 슬라이드의 Mermaid로 보여줄 것이라 예고.

---

## Slide 3: Precise Architecture (Mermaid)

**컴포넌트 관계**

```mermaid
graph LR
  Data[(Data Source)] --> Pipe[Pipelines]
  Pipe --> Train[Model Training]
  Train --> Reg[Model Registry]
  Reg --> Serve[Serving]
  Serve --> App[Application]
  classDef rh fill:#ee0000,stroke:#fff,color:#fff;
  class Serve rh;
```

### Speaker Notes

- 화살표 왼→오 순서로 30초만에 훑기.
- Serving 단계가 가장 자주 막힌다는 점을 강조.

---

## Slide 4: Conceptual Visual

![placeholder: s04-concept-agentic-loop]
<!-- recipe: conceptual, abstract concept: agentic workflow loops, aspect: 16:9 -->

**에이전트 루프**

- 관찰 → 계획 → 실행 → 검증
- 한 사이클 = 한 결정

### Speaker Notes

- 이 슬라이드의 이미지는 "사람이 보고 분위기를 느끼는 용도". 화살표나 라벨 의존하지 말 것.
- 본문 4단계 bullet으로 의미 전달.

---

## Slide 5: UI Mockup (Conceptual)

![placeholder: s05-ui-mockup-dashboard]
<!-- recipe: ui-mockup, use_case: model serving observability, blur: high -->

**관측이 가능한 운영**

- 모델 성능 / 자원 사용 / 비용을 한 화면에
- 실제 콘솔 UI 스크린샷은 데모 미팅에서 별도 제공

### Speaker Notes

- "이건 컨셉 이미지"임을 자연스럽게 언급. 실제 UI는 데모 요청 시 보여준다는 안내.

---

## Placeholder ID 네이밍 규칙 (이 예시에서 사용한 패턴)

- `s<슬라이드번호>-<역할-키워드>`
  - `s01-hero-cover`
  - `s02-architecture-overview`
  - `s04-concept-agentic-loop`
  - `s05-ui-mockup-dashboard`

## Hint 주석 필드

```markdown
<!-- recipe: <recipe-name>, <key1>: <value1>, <key2>: <value2>, ... -->
```

| 필드 | 값 예 | 설명 |
|---|---|---|
| `recipe` | `hero` / `diagram` / `ui-mockup` / `poster` / `conceptual` | `prompts/image-placeholder.md`의 레시피 ID |
| `topic` / `system` / `use case` | 자유 문자열 | 레시피 변수에 그대로 치환 |
| `aspect` | `16:9` / `4:5` / `1:1` | 종횡비 |
| `theme` | `enterprise` / `dark` / `workshop` | 배경/색 톤 결정 |
| `blur` | `low` / `high` | UI mockup에서 의도적 흐림 정도 |

## 실제 이미지로 교체할 때

```markdown
<!-- before -->
![placeholder: s01-hero-cover]
<!-- recipe: hero, topic: enterprise ai platform, aspect: 16:9, theme: dark -->

<!-- after (생성/제공된 이미지가 assets/에 저장된 뒤) -->
![AI on OpenShift hero](./assets/s01-hero-cover.png)
<!-- recipe: hero, topic: enterprise ai platform, aspect: 16:9, theme: dark, generated: 2026-05-25 -->
```

hint 주석은 그대로 두어 추적성을 유지한다.
