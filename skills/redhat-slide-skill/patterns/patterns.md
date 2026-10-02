# SmartArt HTML 패턴 라이브러리

슬라이드에서 사용할 수 있는 SmartArt 스타일 HTML 패턴 모음입니다.
모든 패턴은 테마 변수(`var(--primary)` 등)를 사용하여 쉽게 커스터마이징할 수 있습니다.

---

## 1. Process Flow (프로세스 흐름)

단계별 진행을 나타내는 가로 흐름 레이아웃.

### 기본형 (화살표)

```html
<div class="process-flow">
  <div class="step"><p>Step 1</p></div>
  <p class="arrow">→</p>
  <div class="step"><p>Step 2</p></div>
  <p class="arrow">→</p>
  <div class="step"><p>Step 3</p></div>
</div>

<style>
.process-flow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15pt;
}
.step {
  background: var(--primary, #ee0000);
  padding: 25pt 35pt;
  border-radius: 8pt;
  box-shadow: 2px 2px 8px rgba(0,0,0,0.15);
}
.step p {
  color: white;
  font-weight: bold;
  font-size: 16pt;
  margin: 0;
  text-align: center;
}
.arrow {
  color: #666;
  font-size: 28pt;
  margin: 0;
}
</style>
```

### 번호형 (원형 번호)

```html
<div class="process-numbered">
  <div class="step-item">
    <div class="number"><p>1</p></div>
    <p class="label">기획</p>
  </div>
  <div class="connector"></div>
  <div class="step-item">
    <div class="number"><p>2</p></div>
    <p class="label">개발</p>
  </div>
  <div class="connector"></div>
  <div class="step-item">
    <div class="number"><p>3</p></div>
    <p class="label">배포</p>
  </div>
</div>

<style>
.process-numbered {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10pt;
}
.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10pt;
}
.number {
  background: var(--primary, #ee0000);
  width: 50pt;
  height: 50pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.number p {
  color: white;
  font-weight: bold;
  font-size: 20pt;
  margin: 0;
}
.label {
  color: var(--text, #151515);
  font-size: 14pt;
  margin: 0;
}
.connector {
  width: 40pt;
  height: 3pt;
  background: var(--primary, #ee0000);
  margin-bottom: 30pt;
}
</style>
```

---

## 2. Chevron (쉐브론 화살표)

연속적인 화살표 모양의 흐름.

```html
<div class="chevron-flow">
  <div class="chevron first"><p>Phase 1</p></div>
  <div class="chevron"><p>Phase 2</p></div>
  <div class="chevron"><p>Phase 3</p></div>
  <div class="chevron last"><p>Phase 4</p></div>
</div>

<style>
.chevron-flow {
  display: flex;
  align-items: center;
  justify-content: center;
}
.chevron {
  background: var(--primary, #ee0000);
  padding: 20pt 40pt 20pt 50pt;
  clip-path: polygon(0 0, calc(100% - 20pt) 0, 100% 50%, calc(100% - 20pt) 100%, 0 100%, 20pt 50%);
  margin-left: -20pt;
}
.chevron.first {
  clip-path: polygon(0 0, calc(100% - 20pt) 0, 100% 50%, calc(100% - 20pt) 100%, 0 100%);
  margin-left: 0;
  padding-left: 30pt;
}
.chevron.last {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 20pt 50%);
}
.chevron p {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
  white-space: nowrap;
}
.chevron:nth-child(2) { background: #c40000; }
.chevron:nth-child(3) { background: #a60000; }
.chevron:nth-child(4) { background: #880000; }
</style>
```

---

## 3. Vertical List (세로 목록)

항목을 세로로 나열하는 레이아웃.

### 아이콘형

```html
<div class="vertical-list">
  <div class="list-item">
    <div class="icon"><p>✓</p></div>
    <div class="content">
      <p class="title">첫 번째 항목</p>
      <p class="desc">상세 설명 텍스트</p>
    </div>
  </div>
  <div class="list-item">
    <div class="icon"><p>✓</p></div>
    <div class="content">
      <p class="title">두 번째 항목</p>
      <p class="desc">상세 설명 텍스트</p>
    </div>
  </div>
  <div class="list-item">
    <div class="icon"><p>✓</p></div>
    <div class="content">
      <p class="title">세 번째 항목</p>
      <p class="desc">상세 설명 텍스트</p>
    </div>
  </div>
</div>

<style>
.vertical-list {
  display: flex;
  flex-direction: column;
  gap: 15pt;
}
.list-item {
  display: flex;
  align-items: flex-start;
  gap: 15pt;
}
.icon {
  background: var(--primary, #ee0000);
  width: 35pt;
  height: 35pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.icon p {
  color: white;
  font-size: 18pt;
  margin: 0;
}
.content {
  display: flex;
  flex-direction: column;
  gap: 3pt;
}
.content .title {
  color: var(--text, #151515);
  font-weight: bold;
  font-size: 16pt;
  margin: 0;
}
.content .desc {
  color: #666;
  font-size: 12pt;
  margin: 0;
}
</style>
```

### 바 형태

```html
<div class="bar-list">
  <div class="bar-item">
    <div class="bar-header"><p>항목 1</p></div>
    <p class="bar-text">설명 텍스트가 여기에 들어갑니다.</p>
  </div>
  <div class="bar-item">
    <div class="bar-header"><p>항목 2</p></div>
    <p class="bar-text">설명 텍스트가 여기에 들어갑니다.</p>
  </div>
</div>

<style>
.bar-list {
  display: flex;
  flex-direction: column;
  gap: 12pt;
}
.bar-item {
  display: flex;
  align-items: stretch;
  background: #f5f5f5;
  border-radius: 6pt;
  overflow: hidden;
}
.bar-header {
  background: var(--primary, #ee0000);
  padding: 15pt 20pt;
  min-width: 100pt;
}
.bar-header p {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
}
.bar-text {
  padding: 15pt 20pt;
  color: var(--text, #151515);
  font-size: 14pt;
  margin: 0;
}
</style>
```

---

## 4. Hierarchy (계층 구조)

조직도나 트리 구조를 나타내는 레이아웃.

```html
<div class="hierarchy">
  <div class="level-1">
    <div class="node root"><p>CEO</p></div>
  </div>
  <div class="connector-v"></div>
  <div class="level-2">
    <div class="node"><p>CTO</p></div>
    <div class="node"><p>CFO</p></div>
    <div class="node"><p>COO</p></div>
  </div>
</div>

<style>
.hierarchy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5pt;
}
.level-1, .level-2 {
  display: flex;
  justify-content: center;
  gap: 30pt;
}
.node {
  background: var(--primary, #ee0000);
  padding: 15pt 30pt;
  border-radius: 6pt;
  box-shadow: 2px 2px 6px rgba(0,0,0,0.1);
}
.node.root {
  background: #151515;
}
.node p {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
  text-align: center;
}
.connector-v {
  width: 2pt;
  height: 20pt;
  background: #999;
}
</style>
```

### 상세 계층 (설명 포함)

```html
<div class="hierarchy-detailed">
  <div class="parent-node">
    <p class="node-title">메인 주제</p>
    <p class="node-desc">핵심 설명</p>
  </div>
  <div class="children">
    <div class="child-node">
      <p class="node-title">하위 1</p>
      <p class="node-desc">설명</p>
    </div>
    <div class="child-node">
      <p class="node-title">하위 2</p>
      <p class="node-desc">설명</p>
    </div>
    <div class="child-node">
      <p class="node-title">하위 3</p>
      <p class="node-desc">설명</p>
    </div>
  </div>
</div>

<style>
.hierarchy-detailed {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25pt;
}
.parent-node {
  background: var(--primary, #ee0000);
  padding: 20pt 40pt;
  border-radius: 8pt;
  text-align: center;
}
.parent-node .node-title {
  color: white;
  font-weight: bold;
  font-size: 18pt;
  margin: 0 0 5pt 0;
}
.parent-node .node-desc {
  color: rgba(255,255,255,0.85);
  font-size: 12pt;
  margin: 0;
}
.children {
  display: flex;
  gap: 20pt;
}
.child-node {
  background: #f5f5f5;
  border-left: 4pt solid var(--primary, #ee0000);
  padding: 15pt 25pt;
  min-width: 120pt;
}
.child-node .node-title {
  color: var(--text, #151515);
  font-weight: bold;
  font-size: 14pt;
  margin: 0 0 5pt 0;
}
.child-node .node-desc {
  color: #666;
  font-size: 11pt;
  margin: 0;
}
</style>
```

---

## 5. Cycle (순환)

순환하는 프로세스를 나타내는 레이아웃.

```html
<div class="cycle">
  <div class="cycle-item top"><p>Plan</p></div>
  <div class="cycle-arrow right"><p>→</p></div>
  <div class="cycle-item right"><p>Do</p></div>
  <div class="cycle-arrow down"><p>↓</p></div>
  <div class="cycle-item bottom"><p>Check</p></div>
  <div class="cycle-arrow left"><p>←</p></div>
  <div class="cycle-item left"><p>Act</p></div>
  <div class="cycle-arrow up"><p>↑</p></div>
</div>

<style>
.cycle {
  display: grid;
  grid-template-columns: auto auto auto;
  grid-template-rows: auto auto auto;
  gap: 10pt;
  justify-items: center;
  align-items: center;
}
.cycle-item {
  background: var(--primary, #ee0000);
  padding: 20pt 30pt;
  border-radius: 8pt;
}
.cycle-item p {
  color: white;
  font-weight: bold;
  font-size: 16pt;
  margin: 0;
}
.cycle-item.top { grid-column: 2; grid-row: 1; }
.cycle-item.right { grid-column: 3; grid-row: 2; }
.cycle-item.bottom { grid-column: 2; grid-row: 3; }
.cycle-item.left { grid-column: 1; grid-row: 2; }
.cycle-arrow {
  color: var(--primary, #ee0000);
  font-size: 24pt;
}
.cycle-arrow p { margin: 0; }
.cycle-arrow.right { grid-column: 3; grid-row: 1; }
.cycle-arrow.down { grid-column: 3; grid-row: 3; }
.cycle-arrow.left { grid-column: 1; grid-row: 3; }
.cycle-arrow.up { grid-column: 1; grid-row: 1; }
</style>
```

### 원형 순환

```html
<div class="circular-cycle">
  <div class="center-label"><p>Core</p></div>
  <div class="cycle-node n1"><p>Step 1</p></div>
  <div class="cycle-node n2"><p>Step 2</p></div>
  <div class="cycle-node n3"><p>Step 3</p></div>
  <div class="cycle-node n4"><p>Step 4</p></div>
</div>

<style>
.circular-cycle {
  position: relative;
  width: 250pt;
  height: 250pt;
}
.center-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--primary, #ee0000);
  width: 70pt;
  height: 70pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.center-label p {
  color: white;
  font-weight: bold;
  font-size: 16pt;
  margin: 0;
}
.cycle-node {
  position: absolute;
  background: #f5f5f5;
  border: 3pt solid var(--primary, #ee0000);
  padding: 12pt 18pt;
  border-radius: 6pt;
}
.cycle-node p {
  color: var(--text, #151515);
  font-size: 12pt;
  margin: 0;
  white-space: nowrap;
}
.cycle-node.n1 { top: 0; left: 50%; transform: translateX(-50%); }
.cycle-node.n2 { top: 50%; right: 0; transform: translateY(-50%); }
.cycle-node.n3 { bottom: 0; left: 50%; transform: translateX(-50%); }
.cycle-node.n4 { top: 50%; left: 0; transform: translateY(-50%); }
</style>
```

---

## 6. Matrix (매트릭스)

2x2 또는 3x3 그리드 형태의 비교 레이아웃.

### 2x2 매트릭스

```html
<div class="matrix-2x2">
  <div class="matrix-cell q1">
    <p class="cell-title">High Impact</p>
    <p class="cell-subtitle">High Effort</p>
  </div>
  <div class="matrix-cell q2">
    <p class="cell-title">High Impact</p>
    <p class="cell-subtitle">Low Effort</p>
  </div>
  <div class="matrix-cell q3">
    <p class="cell-title">Low Impact</p>
    <p class="cell-subtitle">High Effort</p>
  </div>
  <div class="matrix-cell q4">
    <p class="cell-title">Low Impact</p>
    <p class="cell-subtitle">Low Effort</p>
  </div>
</div>

<style>
.matrix-2x2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 10pt;
  width: 400pt;
  height: 280pt;
}
.matrix-cell {
  padding: 20pt;
  border-radius: 8pt;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.matrix-cell.q1 { background: #a60000; }
.matrix-cell.q2 { background: var(--primary, #ee0000); }
.matrix-cell.q3 { background: #ffcccc; }
.matrix-cell.q4 { background: #f5f5f5; }
.cell-title {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0 0 5pt 0;
  text-align: center;
}
.matrix-cell.q3 .cell-title,
.matrix-cell.q4 .cell-title {
  color: var(--text, #151515);
}
.cell-subtitle {
  color: rgba(255,255,255,0.8);
  font-size: 11pt;
  margin: 0;
  text-align: center;
}
.matrix-cell.q3 .cell-subtitle,
.matrix-cell.q4 .cell-subtitle {
  color: #666;
}
</style>
```

### 3x3 매트릭스

```html
<div class="matrix-3x3">
  <div class="matrix-cell"><p>1</p></div>
  <div class="matrix-cell"><p>2</p></div>
  <div class="matrix-cell"><p>3</p></div>
  <div class="matrix-cell"><p>4</p></div>
  <div class="matrix-cell center"><p>Core</p></div>
  <div class="matrix-cell"><p>6</p></div>
  <div class="matrix-cell"><p>7</p></div>
  <div class="matrix-cell"><p>8</p></div>
  <div class="matrix-cell"><p>9</p></div>
</div>

<style>
.matrix-3x3 {
  display: grid;
  grid-template-columns: repeat(3, 100pt);
  grid-template-rows: repeat(3, 80pt);
  gap: 8pt;
}
.matrix-3x3 .matrix-cell {
  background: #f5f5f5;
  border: 2pt solid var(--primary, #ee0000);
  border-radius: 6pt;
  display: flex;
  align-items: center;
  justify-content: center;
}
.matrix-3x3 .matrix-cell p {
  color: var(--text, #151515);
  font-size: 14pt;
  margin: 0;
}
.matrix-3x3 .matrix-cell.center {
  background: var(--primary, #ee0000);
}
.matrix-3x3 .matrix-cell.center p {
  color: white;
  font-weight: bold;
}
</style>
```

---

## 7. Timeline (타임라인)

시간순 흐름을 나타내는 레이아웃.

### 가로 타임라인

```html
<div class="timeline-h">
  <div class="timeline-line"></div>
  <div class="timeline-items">
    <div class="timeline-item">
      <div class="dot"></div>
      <p class="year">2022</p>
      <p class="event">프로젝트 시작</p>
    </div>
    <div class="timeline-item">
      <div class="dot"></div>
      <p class="year">2023</p>
      <p class="event">베타 출시</p>
    </div>
    <div class="timeline-item">
      <div class="dot"></div>
      <p class="year">2024</p>
      <p class="event">정식 런칭</p>
    </div>
    <div class="timeline-item">
      <div class="dot"></div>
      <p class="year">2025</p>
      <p class="event">글로벌 확장</p>
    </div>
  </div>
</div>

<style>
.timeline-h {
  position: relative;
  padding: 40pt 0;
}
.timeline-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 3pt;
  background: var(--primary, #ee0000);
}
.timeline-items {
  display: flex;
  justify-content: space-between;
  position: relative;
}
.timeline-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8pt;
}
.dot {
  width: 16pt;
  height: 16pt;
  background: var(--primary, #ee0000);
  border-radius: 50%;
  border: 3pt solid white;
  box-shadow: 0 0 0 2pt var(--primary, #ee0000);
}
.year {
  color: var(--primary, #ee0000);
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
}
.event {
  color: var(--text, #151515);
  font-size: 12pt;
  margin: 0;
  text-align: center;
}
</style>
```

### 세로 타임라인

```html
<div class="timeline-v">
  <div class="tl-item">
    <div class="tl-marker"><p>1</p></div>
    <div class="tl-content">
      <p class="tl-title">Phase 1: Discovery</p>
      <p class="tl-desc">요구사항 분석 및 리서치</p>
    </div>
  </div>
  <div class="tl-item">
    <div class="tl-marker"><p>2</p></div>
    <div class="tl-content">
      <p class="tl-title">Phase 2: Design</p>
      <p class="tl-desc">UI/UX 디자인 및 프로토타입</p>
    </div>
  </div>
  <div class="tl-item">
    <div class="tl-marker"><p>3</p></div>
    <div class="tl-content">
      <p class="tl-title">Phase 3: Development</p>
      <p class="tl-desc">개발 및 테스트</p>
    </div>
  </div>
</div>

<style>
.timeline-v {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-left: 30pt;
  border-left: 3pt solid var(--primary, #ee0000);
}
.tl-item {
  display: flex;
  align-items: flex-start;
  gap: 20pt;
  padding: 15pt 0;
  margin-left: -18pt;
}
.tl-marker {
  background: var(--primary, #ee0000);
  width: 30pt;
  height: 30pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.tl-marker p {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
}
.tl-content {
  padding-top: 3pt;
}
.tl-title {
  color: var(--text, #151515);
  font-weight: bold;
  font-size: 16pt;
  margin: 0 0 5pt 0;
}
.tl-desc {
  color: #666;
  font-size: 12pt;
  margin: 0;
}
</style>
```

---

## 8. Pyramid (피라미드)

계층적 중요도를 나타내는 피라미드 레이아웃.

```html
<div class="pyramid">
  <div class="pyramid-level l1"><p>Vision</p></div>
  <div class="pyramid-level l2"><p>Strategy</p></div>
  <div class="pyramid-level l3"><p>Tactics</p></div>
  <div class="pyramid-level l4"><p>Operations</p></div>
</div>

<style>
.pyramid {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5pt;
}
.pyramid-level {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 45pt;
  clip-path: polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%);
}
.pyramid-level p {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
}
.pyramid-level.l1 {
  background: #880000;
  width: 120pt;
}
.pyramid-level.l2 {
  background: #a60000;
  width: 200pt;
}
.pyramid-level.l3 {
  background: #c40000;
  width: 280pt;
}
.pyramid-level.l4 {
  background: var(--primary, #ee0000);
  width: 360pt;
}
</style>
```

---

## 9. Funnel (깔때기)

단계별 감소/필터링을 나타내는 레이아웃.

```html
<div class="funnel">
  <div class="funnel-stage s1">
    <p class="stage-label">Visitors</p>
    <p class="stage-value">10,000</p>
  </div>
  <div class="funnel-stage s2">
    <p class="stage-label">Leads</p>
    <p class="stage-value">2,500</p>
  </div>
  <div class="funnel-stage s3">
    <p class="stage-label">Prospects</p>
    <p class="stage-value">500</p>
  </div>
  <div class="funnel-stage s4">
    <p class="stage-label">Customers</p>
    <p class="stage-value">100</p>
  </div>
</div>

<style>
.funnel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3pt;
}
.funnel-stage {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12pt 25pt;
  clip-path: polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%);
}
.funnel-stage.s1 { background: var(--primary, #ee0000); width: 350pt; }
.funnel-stage.s2 { background: #c40000; width: 280pt; }
.funnel-stage.s3 { background: #a60000; width: 210pt; }
.funnel-stage.s4 { background: #880000; width: 140pt; }
.stage-label {
  color: white;
  font-size: 13pt;
  margin: 0;
}
.stage-value {
  color: white;
  font-weight: bold;
  font-size: 15pt;
  margin: 0;
}
</style>
```

---

## 10. Radial (방사형)

중앙에서 퍼져나가는 레이아웃.

```html
<div class="radial">
  <div class="radial-center"><p>Core Value</p></div>
  <div class="radial-items">
    <div class="radial-item r1"><p>Quality</p></div>
    <div class="radial-item r2"><p>Innovation</p></div>
    <div class="radial-item r3"><p>Trust</p></div>
    <div class="radial-item r4"><p>Growth</p></div>
  </div>
</div>

<style>
.radial {
  position: relative;
  width: 300pt;
  height: 300pt;
}
.radial-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--primary, #ee0000);
  width: 100pt;
  height: 100pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}
.radial-center p {
  color: white;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
  text-align: center;
}
.radial-item {
  position: absolute;
  background: #f5f5f5;
  border: 3pt solid var(--primary, #ee0000);
  padding: 15pt 20pt;
  border-radius: 8pt;
}
.radial-item p {
  color: var(--text, #151515);
  font-weight: bold;
  font-size: 12pt;
  margin: 0;
}
.radial-item.r1 { top: 0; left: 50%; transform: translateX(-50%); }
.radial-item.r2 { top: 50%; right: 0; transform: translateY(-50%); }
.radial-item.r3 { bottom: 0; left: 50%; transform: translateX(-50%); }
.radial-item.r4 { top: 50%; left: 0; transform: translateY(-50%); }
</style>
```

---

## 11. Comparison (좌우 비교)

두 항목을 나란히 비교하는 레이아웃.

```html
<div class="comparison">
  <div class="compare-side left">
    <p class="compare-title">Before</p>
    <ul>
      <li>수동 프로세스</li>
      <li>높은 오류율</li>
      <li>느린 처리 속도</li>
    </ul>
  </div>
  <div class="compare-divider">
    <p>VS</p>
  </div>
  <div class="compare-side right">
    <p class="compare-title">After</p>
    <ul>
      <li>자동화된 워크플로우</li>
      <li>99.9% 정확도</li>
      <li>10배 빠른 처리</li>
    </ul>
  </div>
</div>

<style>
.comparison {
  display: flex;
  align-items: stretch;
  gap: 20pt;
}
.compare-side {
  flex: 1;
  padding: 25pt;
  border-radius: 8pt;
}
.compare-side.left {
  background: #f5f5f5;
  border: 2pt solid #ccc;
}
.compare-side.right {
  background: var(--primary, #ee0000);
}
.compare-title {
  font-weight: bold;
  font-size: 18pt;
  margin: 0 0 15pt 0;
}
.compare-side.left .compare-title { color: #666; }
.compare-side.right .compare-title { color: white; }
.compare-side ul {
  margin: 0;
  padding-left: 20pt;
}
.compare-side li {
  font-size: 13pt;
  margin-bottom: 8pt;
}
.compare-side.left li { color: var(--text, #151515); }
.compare-side.right li { color: white; }
.compare-divider {
  display: flex;
  align-items: center;
}
.compare-divider p {
  background: #151515;
  color: white;
  padding: 10pt 15pt;
  border-radius: 50%;
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
}
</style>
```

---

## 12. Target (동심원)

핵심에서 외곽으로 퍼지는 레이아웃.

```html
<div class="target">
  <div class="ring r3"><p class="ring-label">External</p></div>
  <div class="ring r2"><p class="ring-label">Internal</p></div>
  <div class="ring r1"><p class="ring-label">Core</p></div>
</div>

<style>
.target {
  position: relative;
  width: 300pt;
  height: 300pt;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ring {
  position: absolute;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ring.r1 {
  width: 100pt;
  height: 100pt;
  background: var(--primary, #ee0000);
  z-index: 3;
}
.ring.r2 {
  width: 180pt;
  height: 180pt;
  background: #ffcccc;
  z-index: 2;
}
.ring.r3 {
  width: 260pt;
  height: 260pt;
  background: #f5f5f5;
  border: 2pt solid #ddd;
  z-index: 1;
}
.ring-label {
  font-weight: bold;
  font-size: 14pt;
  margin: 0;
}
.ring.r1 .ring-label { color: white; }
.ring.r2 .ring-label { color: var(--primary, #ee0000); position: absolute; top: 15pt; }
.ring.r3 .ring-label { color: #666; position: absolute; top: 15pt; }
</style>
```

---

## 사용 팁

1. **색상 변경**: `var(--primary, #ee0000)` 부분을 테마 색상으로 교체
2. **크기 조절**: `pt` 단위 값을 슬라이드 크기에 맞게 조정
3. **항목 추가/제거**: HTML 구조를 복사하여 항목 수 조절
4. **텍스트**: 모든 텍스트는 반드시 `<p>`, `<ul>`, `<ol>` 안에 배치
5. **조합 사용**: 여러 패턴을 하나의 슬라이드에 조합 가능

---

## 13. 5-Column Cards (5열 카드 레이아웃)

카테고리별 정보를 5개 카드로 나열하는 레이아웃. AI 준비도 평가, 서비스 구성요소 등에 적합.

### 기본 구조

```html
<div class="cards-container">
  <div class="card">
    <div class="card-header">
      <div class="card-icon">아이콘</div>
      <p class="card-title">제목</p>
      <p class="card-subtitle">부제목</p>
    </div>
    <div class="card-body">
      <p class="section-label">섹션 레이블</p>
      <ul>
        <li>항목 1</li>
        <li>항목 2</li>
      </ul>
      <div class="card-footer">
        <p class="footer-label">하단 제목</p>
        <p class="footer-text">하단 내용</p>
      </div>
    </div>
  </div>
  <!-- 카드 4개 더 반복 -->
</div>

<style>
.cards-container {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12pt;
}

.card {
  background: #f5f5f5;
  border-radius: 8pt;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-header {
  background: white;
  padding: 15pt 10pt;
  text-align: center;
  border-bottom: 3pt solid var(--primary, #ee0000);
}

.card-icon {
  width: 40pt;
  height: 40pt;
  margin: 0 auto 8pt auto;
}

.card-title {
  font-size: 14pt;
  font-weight: 700;
  margin: 0 0 3pt 0;
}

.card-subtitle {
  font-size: 9pt;
  color: #666;
  margin: 0;
}

.card-body {
  padding: 10pt;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.section-label {
  font-size: 8pt;
  font-weight: 600;
  color: #666;
  margin: 0 0 6pt 0;
}

.card-body ul {
  margin: 0 0 10pt 0;
  padding-left: 15pt;
  flex: 1;
}

.card-body li {
  font-size: 7.5pt;
  line-height: 1.4;
  margin-bottom: 3pt;
}

.card-footer {
  padding: 8pt 10pt;
  background: white;
  border-top: 1pt solid #e0e0e0;
}

.footer-label {
  font-size: 9pt;
  font-weight: 700;
  color: var(--primary, #ee0000);
  margin: 0 0 4pt 0;
}

.footer-text {
  font-size: 7.5pt;
  line-height: 1.3;
  margin: 0;
}
</style>
```

### 하단 산출물 섹션 추가

```html
<div class="deliverables">
  <p class="deliverables-title">
    📄 최종 산출물 (Key Deliverables)
  </p>
  <div class="deliverables-list">
    <div class="deliverable-item">
      <div class="deliverable-number"><p>1</p></div>
      <p class="deliverable-text">산출물 1 설명</p>
    </div>
    <div class="deliverable-item">
      <div class="deliverable-number"><p>2</p></div>
      <p class="deliverable-text">산출물 2 설명</p>
    </div>
    <div class="deliverable-item">
      <div class="deliverable-number"><p>3</p></div>
      <p class="deliverable-text">산출물 3 설명</p>
    </div>
  </div>
</div>

<style>
.deliverables {
  background: #fff5f5;
  border-left: 4pt solid var(--primary, #ee0000);
  padding: 8pt 12pt;
  border-radius: 4pt;
}

.deliverables-title {
  font-size: 11pt;
  font-weight: 700;
  margin: 0 0 6pt 0;
}

.deliverables-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10pt;
}

.deliverable-item {
  display: flex;
  align-items: flex-start;
  gap: 6pt;
}

.deliverable-number {
  background: var(--primary, #ee0000);
  color: white;
  width: 18pt;
  height: 18pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9pt;
  font-weight: 700;
  flex-shrink: 0;
}

.deliverable-number p {
  margin: 0;
}

.deliverable-text {
  font-size: 8pt;
  line-height: 1.3;
  margin: 0;
  padding-top: 2pt;
}
</style>
```

### 사용 예시: AI 준비도 평가

```html
<!-- 조직 카드 -->
<div class="card">
  <div class="card-header">
    <div class="card-icon">
      <img src="../../assets/icons/users.png" style="width: 40pt; height: 40pt;">
    </div>
    <p class="card-title">조직</p>
    <p class="card-subtitle">Organization</p>
  </div>
  <div class="card-body">
    <p class="section-label">주요 점검</p>
    <ul>
      <li>AI 전담 조직 유무</li>
      <li>리더십 의지</li>
      <li>현업-IT 협업 체계</li>
    </ul>
    <div class="card-footer">
      <p class="footer-label">기대 효과</p>
      <p class="footer-text">조직 구조 정렬 및 의사결정 권한 명확화</p>
    </div>
  </div>
</div>
```

### 변형: 3열 카드

```css
.cards-container {
  grid-template-columns: repeat(3, 1fr);
  gap: 15pt;
}

.card-title {
  font-size: 16pt;  /* 더 큰 제목 */
}

.card-body li {
  font-size: 9pt;  /* 더 큰 텍스트 */
}
```

### 변형: 4열 카드

```css
.cards-container {
  grid-template-columns: repeat(4, 1fr);
  gap: 12pt;
}
```

---


---

## 14. Split Title Panel + Use Case Cards

왼쪽에 큰 제목과 핵심 포인트, 오른쪽에 여러 Use Case 카드를 배치하는 레이아웃.

### 기본 구조

```html
<body style="display: flex;">
  <!-- 왼쪽 패널: 제목 + 핵심 메시지 -->
  <div class="left-panel">
    <p class="main-title">
      "메인 제목<br>
      <span class="main-title-highlight">강조 부분</span>"
    </p>

    <div class="benefit-list">
      <div class="benefit-item">
        <img src="icon.png" class="benefit-icon">
        <p class="benefit-text">핵심 포인트 1</p>
      </div>
      <!-- 반복 -->
    </div>
  </div>

  <!-- 오른쪽 패널: Use Case 카드들 -->
  <div class="right-panel">
    <div class="usecase-card">
      <div class="usecase-icon">아이콘</div>
      <div class="usecase-content">
        <p class="usecase-title">Use Case 제목</p>
        <p class="usecase-description">설명</p>
        <div class="usecase-details">
          <div class="detail-box">Business Value</div>
          <div class="detail-box">Constraints</div>
        </div>
      </div>
    </div>
    <!-- 카드 반복 -->
  </div>
</body>

<style>
body {
  display: flex;
}

.left-panel {
  width: 280pt;
  background: #f5f5f5;
  border-left: 8pt solid var(--primary, #ee0000);
  padding: 40pt 30pt;
}

.main-title {
  font-size: 28pt;
  font-weight: 900;
  line-height: 1.3;
  margin: 0 0 30pt 0;
}

.main-title-highlight {
  color: var(--primary, #ee0000);
}

.benefit-list {
  display: flex;
  flex-direction: column;
  gap: 20pt;
}

.benefit-item {
  display: flex;
  align-items: flex-start;
  gap: 12pt;
}

.benefit-icon {
  width: 32pt;
  height: 32pt;
  flex-shrink: 0;
}

.benefit-text {
  font-size: 13pt;
  line-height: 1.4;
  margin: 0;
  padding-top: 4pt;
}

.right-panel {
  flex: 1;
  padding: 25pt;
  display: flex;
  flex-direction: column;
  gap: 15pt;
}

.usecase-card {
  background: white;
  border: 1pt solid #e0e0e0;
  border-radius: 8pt;
  padding: 15pt;
  display: flex;
  gap: 15pt;
}

.usecase-icon {
  width: 50pt;
  height: 50pt;
  border-radius: 8pt;
  background: var(--primary, #ee0000);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.usecase-icon img {
  width: 28pt;
  height: 28pt;
  filter: brightness(0) invert(1);  /* 흰색으로 변환 */
}

.usecase-content {
  flex: 1;
}

.usecase-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6pt;
}

.usecase-title {
  font-size: 13pt;
  font-weight: 700;
  margin: 0;
}

.usecase-category {
  font-size: 9pt;
  font-weight: 600;
  color: white;
  background: var(--primary, #ee0000);
  padding: 3pt 10pt;
  border-radius: 3pt;
  margin: 0;
}

.usecase-description {
  font-size: 9pt;
  color: #666;
  margin: 0 0 8pt 0;
}

.usecase-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10pt;
}

.detail-box {
  background: #f9f9f9;
  border-radius: 4pt;
  padding: 8pt 10pt;
}

.detail-label {
  font-size: 8pt;
  font-weight: 700;
  color: var(--primary, #ee0000);
  margin: 0 0 4pt 0;
}

.detail-text {
  font-size: 8pt;
  margin: 0;
  line-height: 1.3;
}
</style>
```

### 사용 예시

```html
<!-- Use Case 카드 -->
<div class="usecase-card">
  <div class="usecase-icon marketing">
    <img src="../../assets/icons/redhat/image45.png">
  </div>
  <div class="usecase-content">
    <div class="usecase-header">
      <p class="usecase-title">[커머셜 1] 구매 패턴 분석 및 마케팅 자동화</p>
      <p class="usecase-category">Marketing</p>
    </div>
    <p class="usecase-description">고객 행동/선호도 분석하여 개인화된 마케팅 자동 실행</p>
    <div class="usecase-details">
      <div class="detail-box">
        <p class="detail-label">Business Value</p>
        <p class="detail-text">전환율 25% ↑, 효율 40% ↑</p>
      </div>
      <div class="detail-box">
        <p class="detail-label">Constraints</p>
        <p class="detail-text">GDPR, 개인정보 정책도</p>
      </div>
    </div>
  </div>
</div>
```

### 변형: 카드 개수 조정

```css
/* 2개 카드 */
.right-panel {
  gap: 20pt;
}

.usecase-card {
  padding: 20pt;
}

/* 4개 카드 (작게) */
.usecase-card {
  padding: 12pt;
}

.usecase-icon {
  width: 40pt;
  height: 40pt;
}
```

### 변형: 아이콘 색상 구분

```css
.usecase-icon.marketing { background: #ee0000; }
.usecase-icon.scm { background: #2c3e50; }
.usecase-icon.crm { background: #ee0000; }
.usecase-icon.hr { background: #27ae60; }
```

---


---

## 15. 4-Phase Roadmap with Connectors

4단계 로드맵을 연결선으로 표현하는 레이아웃. 각 단계는 어두운 카드에 아이콘, 제목, 세부 내용 포함.

### 기본 구조

```html
<div class="roadmap-container">
  <div class="phase-column">
    <!-- 헤더 -->
    <div class="phase-header">
      <p class="phase-number">Phase 1</p>
      <p class="phase-title">0~90일 (Quick Start)</p>
    </div>

    <!-- 카드 -->
    <div class="phase-card">
      <div class="card-icon-title">
        <img src="icon.png" class="card-icon">
        <p class="card-title">제목</p>
      </div>
      <div class="card-content">
        <ul>
          <li>항목 1</li>
          <li>항목 2</li>
        </ul>
      </div>
      <div class="connector"></div>  <!-- 화살표 -->
    </div>
  </div>
  <!-- 3개 더 반복 -->
</div>

<style>
.roadmap-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15pt;
}

.phase-column {
  display: flex;
  flex-direction: column;
}

.phase-header {
  text-align: center;
  margin-bottom: 8pt;
}

.phase-number {
  font-size: 16pt;
  font-weight: 700;
  color: var(--primary, #ee0000);
  margin: 0 0 4pt 0;
}

.phase-title {
  font-size: 11pt;
  font-weight: 700;
  margin: 0;
}

.phase-card {
  background: #2c2c2c;  /* 어두운 배경 */
  border-left: 4pt solid var(--primary, #ee0000);
  border-radius: 6pt;
  padding: 15pt;
  flex: 1;
  position: relative;
}

.card-icon-title {
  display: flex;
  align-items: center;
  gap: 8pt;
  margin-bottom: 12pt;
}

.card-icon {
  width: 24pt;
  height: 24pt;
  /* Red Hat Red 아이콘 필터 */
  filter: brightness(0) invert(1) sepia(1) saturate(10000%) hue-rotate(-10deg);
}

.card-title {
  font-size: 13pt;
  font-weight: 700;
  color: white;
  margin: 0;
}

.card-content ul {
  margin: 0;
  padding-left: 15pt;
  list-style: none;
}

.card-content li {
  font-size: 9pt;
  line-height: 1.5;
  color: white;
  margin-bottom: 6pt;
  position: relative;
  padding-left: 8pt;
}

.card-content li:before {
  content: "•";
  position: absolute;
  left: -8pt;
  color: white;
}

/* 연결 화살표 */
.connector {
  position: absolute;
  right: -19pt;
  top: 50%;
  width: 30pt;
  height: 2pt;
  background: #151515;
  transform: translateY(-50%);
}

.connector:after {
  content: "";
  position: absolute;
  right: -6pt;
  top: -4pt;
  width: 0;
  height: 0;
  border-left: 6pt solid #151515;
  border-top: 5pt solid transparent;
  border-bottom: 5pt solid transparent;
}

/* 마지막 카드는 화살표 없음 */
.phase-column:last-child .phase-card .connector {
  display: none;
}
</style>
```

### 사용 예시

```html
<!-- Phase 1 카드 -->
<div class="phase-column">
  <div class="phase-header">
    <p class="phase-number">Phase 1</p>
    <p class="phase-title">0~90일 (Quick Start)</p>
  </div>
  <div class="phase-card">
    <div class="card-icon-title">
      <img src="../../assets/icons/rocket.png" class="card-icon">
      <p class="card-title">빠른 성과 창출</p>
    </div>
    <div class="card-content">
      <ul>
        <li>즉시 비즈니스 가치 창출</li>
        <li>1순위 Use Case 파일럿 구축</li>
        <li>성과 지표(KPI) 검증</li>
      </ul>
    </div>
    <div class="connector"></div>
  </div>
</div>
```

### 변형: 3단계 버전

```css
.roadmap-container {
  grid-template-columns: repeat(3, 1fr);
  gap: 20pt;
}
```

### 변형: 5단계 버전

```css
.roadmap-container {
  grid-template-columns: repeat(5, 1fr);
  gap: 12pt;
}

.phase-card {
  padding: 12pt;
}

.card-title {
  font-size: 11pt;
}

.card-content li {
  font-size: 8pt;
}
```

### 변형: 밝은 배경 버전

```css
.phase-card {
  background: #f5f5f5;
  border: 2pt solid #e0e0e0;
}

.card-title {
  color: #151515;
}

.card-content li {
  color: #151515;
}

.card-icon {
  filter: none;  /* 원본 아이콘 색상 */
}
```

---


---

## 16. Priority Matrix (2x2) + Detail List

2x2 우선순위 매트릭스와 상세 리스트를 함께 표시하는 레이아웃.

### 기본 구조

```html
<body style="display: flex; gap: 20pt;">
  <!-- 왼쪽: 2x2 매트릭스 -->
  <div class="left-section">
    <div class="matrix-container">
      <div class="matrix-quadrant quick-wins">
        <p class="quadrant-label">QUICK WINS</p>
        <div class="matrix-items">
          <div class="matrix-dot dot-red"><p>1</p></div>
        </div>
      </div>
      <!-- 3개 사분면 더 -->
    </div>
    <p class="axis-label axis-bottom">EFFORT (실현가능성/노력)</p>
  </div>

  <!-- 오른쪽: 상세 리스트 -->
  <div class="right-section">
    <div class="list-header">
      <p>순위</p>
      <p>Use Case명</p>
      <p></p>
      <p>시작 시기</p>
    </div>

    <div class="usecase-list">
      <div class="usecase-row quick-win">
        <div class="row-number number-red"><p>1</p></div>
        <p class="row-title">제목</p>
        <div class="row-tags">
          <div class="tag primary">Quick Win</div>
        </div>
        <p class="row-period">0~90일</p>
      </div>
      <!-- 반복 -->
    </div>
  </div>
</body>

<style>
body {
  display: flex;
  gap: 20pt;
}

/* 왼쪽 매트릭스 */
.left-section {
  flex: 1.2;
}

.matrix-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  border: 3pt solid #666;
  border-radius: 6pt;
  overflow: hidden;
}

.matrix-quadrant {
  border: 1.5pt solid #999;
  padding: 15pt;
  display: flex;
  flex-direction: column;
}

.quadrant-label {
  font-size: 12pt;
  font-weight: 700;
  margin: 0 0 10pt 0;
}

.quick-wins {
  background: #fef5f5;
}

.quick-wins .quadrant-label {
  color: var(--primary, #ee0000);
}

.strategic {
  background: #f5f5f5;
}

.strategic .quadrant-label {
  color: #2c3e50;
}

.matrix-items {
  display: flex;
  flex-direction: column;
  gap: 8pt;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.matrix-dot {
  width: 45pt;
  height: 45pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18pt;
  font-weight: 700;
  color: white;
}

.matrix-dot p {
  margin: 0;
}

.dot-red {
  background: var(--primary, #ee0000);
}

.dot-dark {
  background: #2c3e50;
}

.dot-gray {
  background: #7f8c8d;
}

.axis-label {
  font-size: 9pt;
  font-weight: 600;
  color: #666;
  text-align: center;
  margin-top: 8pt;
}

/* 오른쪽 리스트 */
.right-section {
  flex: 1;
  background: #f9f9f9;
  border-radius: 6pt;
  padding: 15pt;
}

.list-header {
  display: grid;
  grid-template-columns: 40pt 2fr 1fr 1fr;
  gap: 10pt;
  padding-bottom: 8pt;
  border-bottom: 2pt solid #ddd;
  margin-bottom: 10pt;
}

.list-header p {
  font-size: 9pt;
  font-weight: 700;
  color: #666;
  margin: 0;
}

.usecase-list {
  display: flex;
  flex-direction: column;
  gap: 8pt;
}

.usecase-row {
  display: grid;
  grid-template-columns: 40pt 2fr 1fr 1fr;
  gap: 10pt;
  align-items: center;
  padding: 8pt;
  background: white;
  border-radius: 4pt;
  border-left: 3pt solid transparent;
}

.usecase-row.quick-win {
  border-left-color: var(--primary, #ee0000);
}

.usecase-row.core {
  border-left-color: #2c3e50;
}

.row-number {
  width: 28pt;
  height: 28pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12pt;
  font-weight: 700;
  color: white;
}

.row-number p {
  margin: 0;
}

.number-red {
  background: var(--primary, #ee0000);
}

.number-dark {
  background: #2c3e50;
}

.number-gray {
  background: #7f8c8d;
}

.row-title {
  font-size: 10pt;
  font-weight: 700;
  margin: 0;
}

.row-tags {
  display: flex;
  gap: 4pt;
}

.tag {
  background: #e0e0e0;
  padding: 2pt 8pt;
  border-radius: 3pt;
  font-size: 7pt;
  font-weight: 600;
  color: #666;
}

.tag.primary {
  background: #ffebeb;
  color: var(--primary, #ee0000);
}

.tag.dark {
  background: #e8eaed;
  color: #2c3e50;
}

.row-period {
  font-size: 8pt;
  color: #666;
  margin: 0;
  text-align: right;
}
</style>
```

### 사용 예시

```html
<!-- 매트릭스 점 -->
<div class="matrix-dot dot-red">
  <p>1</p>
</div>

<!-- 리스트 행 -->
<div class="usecase-row quick-win">
  <div class="row-number number-red">
    <p>1</p>
  </div>
  <p class="row-title">고객 요청 자동 분류 및 라우팅</p>
  <div class="row-tags">
    <div class="tag primary">Quick Win</div>
    <div class="tag">CS/운영</div>
  </div>
  <p class="row-period">0~90일</p>
</div>
```

### 변형: 매트릭스만

```css
.left-section {
  flex: 1;
}

.right-section {
  display: none;
}

.matrix-container {
  height: 100%;
}
```

### 변형: 리스트만

```css
.left-section {
  display: none;
}

.right-section {
  flex: 1;
  max-width: none;
}
```

---


---

## 17. 3-Week Timeline Table

3주 프로젝트 일정을 Week/Day/활동/참여포인트/산출물로 구조화한 테이블 레이아웃.

### 기본 구조

```html
<div class="timeline-table">
  <!-- 헤더 -->
  <div class="table-header">
    <div class="header-cell"><p>Week</p></div>
    <div class="header-cell"><p>Day</p></div>
    <div class="header-cell"><p>주요 활동</p></div>
    <div class="header-cell"><p>고객 참여</p></div>
    <div class="header-cell"><p>산출물</p></div>
  </div>

  <!-- 바디 -->
  <div class="table-body">
    <div class="week-row">
      <div class="week-cell"><p>W1준비</p></div>
      <div class="days-grid">
        <div class="day-row">
          <div class="day-cell"><p>Day 1-3</p></div>
          <div class="activities-cell">
            <p class="activity-title">현황 분석</p>
            <ul>
              <li>목표/범위 협의</li>
              <li>사전 자료 수집</li>
            </ul>
          </div>
          <div class="touchpoint-cell"><p>설문 응답</p></div>
          <div class="deliverable-cell">
            <ul>
              <li>프로젝트 현황</li>
            </ul>
          </div>
        </div>
        <!-- 더 많은 day-row -->
      </div>
    </div>
    <!-- 더 많은 week-row -->
  </div>
</div>

<!-- 하단 마일스톤 -->
<div class="milestones">
  <div class="milestone w1">
    <div class="milestone-badge w1"><p>W1</p></div>
    <div class="milestone-text">
      <p class="milestone-label">WEEK 1 END</p>
      <p class="milestone-title">워크숍 준비 완료</p>
    </div>
  </div>
</div>

<style>
.timeline-table {
  border: 2pt solid #999;
  border-radius: 6pt;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.table-header {
  display: grid;
  grid-template-columns: 60pt 80pt 2fr 1.5fr 1fr;
  background: #f5f5f5;
  border-bottom: 2pt solid #999;
}

.header-cell {
  padding: 8pt;
  border-right: 1pt solid #ccc;
}

.header-cell p {
  font-size: 10pt;
  font-weight: 700;
  margin: 0;
  text-align: center;
}

.week-row {
  display: flex;
  border-bottom: 2pt solid #999;
}

.week-cell {
  width: 60pt;
  background: #f9f9f9;
  border-right: 1pt solid #ccc;
}

.week-cell p {
  font-size: 11pt;
  font-weight: 700;
  margin: 0;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
}

.week-cell.w2 {
  background: #fff5f5;
}

.week-cell.w2 p {
  color: var(--primary, #ee0000);
}

.days-grid {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.day-row {
  display: grid;
  grid-template-columns: 80pt 2fr 1.5fr 1fr;
  border-bottom: 1pt solid #e0e0e0;
}

.day-cell {
  padding: 8pt;
  border-right: 1pt solid #e0e0e0;
}

.day-cell p {
  font-size: 9pt;
  font-weight: 600;
  margin: 0;
}

.activities-cell {
  padding: 6pt 10pt;
  border-right: 1pt solid #e0e0e0;
}

.activity-title {
  font-size: 9pt;
  font-weight: 700;
  margin: 0 0 3pt 0;
}

.activity-title.highlight {
  color: var(--primary, #ee0000);
}

.activities-cell ul {
  margin: 0;
  padding-left: 12pt;
}

.activities-cell li {
  font-size: 7.5pt;
  line-height: 1.3;
  color: #666;
  margin-bottom: 2pt;
}

/* 마일스톤 배지 */
.milestones {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12pt;
  margin-top: 10pt;
}

.milestone {
  background: white;
  border-left: 4pt solid #ccc;
  padding: 8pt 10pt;
  border-radius: 4pt;
  display: flex;
  align-items: center;
  gap: 8pt;
}

.milestone.w1 {
  border-left-color: var(--primary, #ee0000);
}

.milestone-badge {
  width: 35pt;
  height: 35pt;
  border-radius: 50%;
  background: var(--primary, #ee0000);
  display: flex;
  align-items: center;
  justify-content: center;
}

.milestone-badge p {
  font-size: 11pt;
  font-weight: 700;
  color: white;
  margin: 0;
}

.milestone-text {
  flex: 1;
}

.milestone-label {
  font-size: 7pt;
  font-weight: 600;
  color: #666;
  margin: 0 0 2pt 0;
  text-transform: uppercase;
}

.milestone-title {
  font-size: 9pt;
  font-weight: 700;
  margin: 0;
}
</style>
```

### 사용 팁
- Week 셀은 `writing-mode: vertical-rl` + `transform: rotate(180deg)`로 세로 텍스트
- W2워크숍 행은 `.w2` 클래스로 빨간 배경 강조
- 하단 마일스톤은 선택 사항

---



---

## 18. Icon + Title Panel with 3 Benefits

왼쪽에 큰 아이콘과 타이틀, 오른쪽에 3개 Benefit 카드를 배치하는 레이아웃. 서비스 가치 제안이나 차별화 포인트 설명에 적합.

### 기본 구조

```html
<body style="display: flex; gap: 25pt;">
  <!-- 왼쪽 패널: 아이콘 + 타이틀 -->
  <div class="left-panel">
    <img src="icon.png" class="main-icon">
    <p class="main-title">
      메인 타이틀<br>
      <span class="main-title-highlight">강조 부분</span><br>
      서브 타이틀
    </p>
    <p class="main-subtitle">부가 설명 텍스트</p>
  </div>

  <!-- 오른쪽 패널: 3개 Benefits -->
  <div class="right-panel">
    <div class="benefit-card">
      <div class="benefit-icon-wrapper">
        <img src="icon.png" class="benefit-icon">
      </div>
      <div class="benefit-content">
        <p class="benefit-number">01</p>
        <p class="benefit-title">Benefit 제목</p>
        <p class="benefit-desc">설명 텍스트</p>
      </div>
    </div>
    <!-- 2개 더 반복 -->
  </div>
</body>

<style>
body {
  display: flex;
  gap: 25pt;
}

.left-panel {
  width: 280pt;
  background: #f5f5f5;
  border-left: 6pt solid var(--primary, #ee0000);
  padding: 30pt 25pt;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-radius: 0 8pt 8pt 0;
}

.main-icon {
  width: 60pt;
  height: 60pt;
  margin-bottom: 20pt;
}

.main-title {
  font-size: 22pt;
  font-weight: 900;
  line-height: 1.35;
  margin: 0;
}

.main-title-highlight {
  color: var(--primary, #ee0000);
}

.main-subtitle {
  font-size: 11pt;
  color: #666;
  margin: 15pt 0 0 0;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12pt;
}

.benefit-card {
  background: #f5f5f5;
  border-radius: 8pt;
  padding: 18pt 20pt;
  display: flex;
  align-items: flex-start;
  gap: 15pt;
  flex: 1;
}

.benefit-icon-wrapper {
  background: var(--primary, #ee0000);
  width: 45pt;
  height: 45pt;
  border-radius: 8pt;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.benefit-icon {
  width: 26pt;
  height: 26pt;
  filter: brightness(0) invert(1);
}

.benefit-content {
  flex: 1;
}

.benefit-number {
  font-size: 9pt;
  font-weight: 700;
  color: var(--primary, #ee0000);
  margin: 0;
}

.benefit-title {
  font-size: 14pt;
  font-weight: 700;
  margin: 0;
}

.benefit-desc {
  font-size: 10pt;
  color: #666;
  line-height: 1.4;
  margin: 0;
}
</style>
```

### 사용 예시

```html
<div class="left-panel">
  <img src="../../assets/icons/redhat/image45.png" class="main-icon">
  <p class="main-title">
    단순 컨설팅을 넘어<br>
    <span class="main-title-highlight">실제 구현까지 연결되는</span><br>
    통합 파트너
  </p>
  <p class="main-subtitle">Assessment에서 끝나지 않고 실행까지 함께하는 Red Hat만의 차별화된 가치</p>
</div>

<div class="benefit-card">
  <div class="benefit-icon-wrapper">
    <img src="../../assets/icons/users.png" class="benefit-icon">
  </div>
  <div class="benefit-content">
    <p class="benefit-number">01</p>
    <p class="benefit-title">Practice 기반 워크숍</p>
    <p class="benefit-desc">OPL 검증된 방법론으로 다양한 이해관계자 간 빠른 합의 도출</p>
  </div>
</div>
```

### 변형: 2개 Benefit

```css
.right-panel {
  gap: 20pt;
}

.benefit-card {
  padding: 25pt;
}

.benefit-title {
  font-size: 16pt;
}
```

### 변형: 4개 Benefit

```css
.right-panel {
  gap: 8pt;
}

.benefit-card {
  padding: 12pt 15pt;
}

.benefit-icon-wrapper {
  width: 35pt;
  height: 35pt;
}

.benefit-title {
  font-size: 12pt;
}

.benefit-desc {
  font-size: 9pt;
}
```

### 변형: 왼쪽 패널 어두운 버전

```css
.left-panel {
  background: #2c2c2c;
  border-left-color: var(--primary, #ee0000);
}

.main-title {
  color: white;
}

.main-subtitle {
  color: rgba(255,255,255,0.7);
}
```

---


---

## 19. 3-Column Icon Cards

3개의 카드를 나란히 배치하는 레이아웃. 각 카드에는 원형 아이콘, 제목, 부제목, 그리고 3개의 설명 항목이 포함됨.

### 기본 구조

```html
<div class="cards-container">
  <div class="card">
    <div class="card-icon">
      <img src="icon.png">
    </div>
    <p class="card-title">영문 제목</p>
    <p class="card-subtitle">(한글 부제목)</p>
    <div class="card-items">
      <div class="card-item"><p>항목 1</p></div>
      <div class="card-item"><p>항목 2</p></div>
      <div class="card-item"><p>항목 3</p></div>
    </div>
  </div>
  <!-- 2개 더 반복 -->
</div>

<style>
.cards-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20pt;
  flex: 1;
}

.card {
  background: #fafafa;
  border: 1pt solid #e8e8e8;
  border-radius: 8pt;
  padding: 20pt 18pt;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.card-icon {
  width: 50pt;
  height: 50pt;
  background: #fff0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15pt;
}

.card-icon img {
  width: 26pt;
  height: 26pt;
}

.card-title {
  font-size: 13pt;
  font-weight: 700;
  margin: 0 0 5pt 0;
}

.card-subtitle {
  font-size: 10pt;
  font-weight: 500;
  color: var(--primary, #ee0000);
  margin: 0 0 15pt 0;
}

.card-items {
  display: flex;
  flex-direction: column;
  gap: 10pt;
  width: 100%;
  text-align: left;
}

.card-item {
  background: white;
  padding: 10pt 12pt;
  border-radius: 4pt;
  border-left: 3pt solid #e8e8e8;
}

.card-item p {
  font-size: 8.5pt;
  color: #4d4d4d;
  line-height: 1.4;
  margin: 0;
}
</style>
```

### 변형: 2열 카드

```css
.cards-container {
  grid-template-columns: repeat(2, 1fr);
  gap: 25pt;
}

.card {
  padding: 25pt;
}

.card-title {
  font-size: 15pt;
}
```

### 변형: 아이콘 배경색 변경

```css
.card:nth-child(1) .card-icon { background: #fff0f0; }
.card:nth-child(2) .card-icon { background: #f0f8ff; }
.card:nth-child(3) .card-icon { background: #f0fff0; }
```

### 변형: 강조 카드 (테두리 컬러)

```css
.card.highlight {
  border: 2pt solid var(--primary, #ee0000);
}

.card.highlight .card-item {
  border-left-color: var(--primary, #ee0000);
}
```

---

---

## 20. 3-Week Schedule Table with Milestones

3주 프로젝트 일정을 테이블로 표현. Week/Day/활동/참여포인트/산출물 컬럼과 하단 마일스톤 배지 포함.

### 기본 구조

```html
<table class="schedule-table">
  <thead>
    <tr>
      <th><p>Week</p></th>
      <th><p>Day</p></th>
      <th><p>주요 활동 (Key Activities)</p></th>
      <th><p>고객 참여 포인트</p></th>
      <th><p>주요 산출물</p></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td class="week-cell" rowspan="2"><p>W1준비</p></td>
      <td class="day-cell"><p>Day 1-3</p></td>
      <td>
        <p class="activity-title">현황 분석 및 사전 미팅</p>
        <ul class="activity-items">
          <li>목표/범위 협의</li>
          <li>사전 자료 수집</li>
        </ul>
      </td>
      <td class="touchpoint-cell"><p>설문 응답</p></td>
      <td class="deliverable-cell">
        <ul><li>프로젝트 헌장</li></ul>
      </td>
    </tr>
    <!-- 더 많은 행 -->
  </tbody>
</table>

<div class="milestones">
  <div class="milestone">
    <div class="milestone-badge w1"><p>W1</p></div>
    <div class="milestone-text">
      <p class="milestone-label">WEEK 1 END</p>
      <p class="milestone-title">워크숍 준비 완료</p>
    </div>
  </div>
  <!-- W2, W3 반복 -->
</div>

<style>
.schedule-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 7pt;
}

.schedule-table th {
  background: white;
  font-weight: 700;
  font-size: 8pt;
  padding: 8pt 6pt;
  border-bottom: 2pt solid var(--primary, #ee0000);
  text-align: left;
}

.schedule-table td {
  padding: 6pt;
  border-bottom: 1pt solid #e0e0e0;
  vertical-align: top;
}

.week-cell {
  font-weight: 700;
  font-size: 8pt;
  color: var(--primary, #ee0000);
  border-left: 3pt solid var(--primary, #ee0000);
}

.day-cell {
  font-weight: 500;
  color: #4d4d4d;
}

.activity-title {
  font-weight: 700;
  font-size: 8pt;
  margin: 0 0 3pt 0;
}

.highlight-row td {
  background: #fff8f8;
}

.highlight-row .activity-title {
  color: var(--primary, #ee0000);
}

.milestones {
  display: flex;
  justify-content: space-between;
  margin-top: 12pt;
  padding-top: 10pt;
  border-top: 1pt solid #e0e0e0;
}

.milestone {
  display: flex;
  align-items: center;
  gap: 8pt;
}

.milestone-badge {
  width: 28pt;
  height: 28pt;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.milestone-badge.w1 { background: #ee0000; }
.milestone-badge.w2 { background: #666; }
.milestone-badge.w3 { background: #333; }

.milestone-badge p {
  color: white;
  font-size: 9pt;
  font-weight: 700;
  margin: 0;
}
</style>
```

### 특징
- `rowspan` 사용하여 Week 셀 병합
- `.highlight-row` 클래스로 중요 행(워크숍 등) 강조
- 하단 마일스톤 배지로 주차별 목표 시각화

### 변형: 2주 버전

W3 관련 행과 마일스톤 제거

### 변형: 4주 버전

W4 행과 마일스톤 추가

---

---

## 21. 3-Column Info Cards (Mixed Content)

3개의 정보 카드를 나란히 배치. 각 카드는 다른 형태의 콘텐츠 포함 가능:
- 체크리스트 (✓ 아이콘)
- 필(Pill) 리스트 (둥근 박스)
- 역할 리스트 (아이콘 + 제목 + 설명)

### 기본 구조

```html
<div class="cards-container">
  <!-- 체크리스트 카드 -->
  <div class="card">
    <div class="card-icons">
      <img src="icon.png" class="card-icon">
      <img src="icon.png" class="card-icon faded">
    </div>
    <p class="card-title">워크숍 목표</p>
    <div class="checklist">
      <div class="check-item">
        <div class="check-icon"><p>✓</p></div>
        <p class="check-text">항목 텍스트</p>
      </div>
    </div>
  </div>

  <!-- 필 리스트 카드 -->
  <div class="card">
    <p class="card-title">운영 원칙</p>
    <div class="pill-list">
      <div class="pill-item"><p>항목 텍스트</p></div>
    </div>
  </div>

  <!-- 역할 리스트 카드 -->
  <div class="card">
    <p class="card-title">참여자 구성</p>
    <div class="role-list">
      <div class="role-item">
        <img src="icon.png" class="role-icon">
        <div class="role-content">
          <p class="role-title">역할명</p>
          <p class="role-desc">설명</p>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
.cards-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15pt;
}

.card {
  background: #fafafa;
  border: 1pt solid #eaeaea;
  border-radius: 10pt;
  padding: 20pt;
}

.card-icons {
  display: flex;
  gap: 8pt;
  margin-bottom: 15pt;
}

.card-icon {
  width: 32pt;
  height: 32pt;
}

.card-icon.faded {
  opacity: 0.3;
}

.card-title {
  font-size: 14pt;
  font-weight: 700;
  margin: 0 0 15pt 0;
}

/* 체크리스트 */
.checklist {
  display: flex;
  flex-direction: column;
  gap: 8pt;
}

.check-item {
  display: flex;
  align-items: flex-start;
  gap: 8pt;
}

.check-icon {
  color: var(--primary, #ee0000);
  font-size: 10pt;
}

/* 필 리스트 */
.pill-list {
  display: flex;
  flex-direction: column;
  gap: 8pt;
}

.pill-item {
  background: white;
  border: 1pt solid #eaeaea;
  border-radius: 6pt;
  padding: 10pt 12pt;
  text-align: center;
}

/* 역할 리스트 */
.role-list {
  display: flex;
  flex-direction: column;
  gap: 10pt;
}

.role-item {
  display: flex;
  align-items: flex-start;
  gap: 10pt;
}

.role-icon {
  width: 24pt;
  height: 24pt;
}

.role-title {
  font-size: 10pt;
  font-weight: 700;
  margin: 0;
}

.role-desc {
  font-size: 8pt;
  color: #4d4d4d;
  margin: 0;
}
</style>
```

### 특징
- 각 카드에 다른 형태의 리스트 적용 가능
- `.card-icon.faded`로 배경 아이콘 효과
- 유연한 콘텐츠 구성

---
