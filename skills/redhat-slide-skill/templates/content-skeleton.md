---
tags: [template, content-skeleton, offering]
status: draft
owner: Red Hat Korea
---

# 프로젝트 제목

**부제목 / 한 줄 요약**

> 이 파일은 이 repo의 `content.md` 포맷에 그대로 들어갈 수 있는 스켈레톤이다. `## Slide N:` 헤딩 하나가 HTML 슬라이드 하나로 변환된다. 슬라이드 사이는 `---` 수평선으로 구분한다.

---

## Slide 1: Title / Cover

**한 줄 핵심 메시지**

- 발표자 이름 / 직책
- 발표 일자 / 장소
- 부제 또는 컨텍스트 (예: "OpenShift Virtualization 마이그레이션 전략")

### Speaker Notes

- 30~80단어, 구어체. 인사와 본인 소개.
- 청중에게 오늘 데크의 핵심 약속 1줄을 말한다.
- 분량: 약 60초.

---

## Slide 2: Agenda

**오늘 다룰 것**

1. 문제 정의
2. 솔루션 개요
3. 데모 / 사례
4. 다음 단계

### Speaker Notes

- 어젠다를 빠르게 훑되, 청중이 가장 궁금해할 항목을 강조.
- "이 중 X 섹션에서 핵심 결정을 내릴 것"이라고 기대치 설정.

---

## Slide 3: Problem / Why now

**현재 시장·기술 상황과 통점(pain)**

> - 현황 요약 한 줄
> - 청중에게 와닿는 통점 한 줄

- **Pain 1**: 구체 사례
- **Pain 2**: 구체 사례
- **Pain 3**: 측정 가능한 숫자(가능하면)

### Speaker Notes

- "왜 지금인가"를 명확히. 트렌드보다 청중의 KPI에 연결.
- 추정 수치를 쓸 때는 "추정" 명시.

---

## Slide 4: Solution Overview

**Red Hat이 제시하는 접근**

- 솔루션 핵심 컴포넌트
- 차별점 (vs. 일반적 대안)
- 청중의 통점에 매핑

### Speaker Notes

- 슬라이드 3의 pain과 1:1 매핑되는 구조로 설명.
- 기능 나열이 아니라 "어떤 문제를 어떻게 푸는지" 말한다.

---

## Slide 5: Architecture / How it works

**아키텍처 다이어그램**

![placeholder: architecture-overview]
<!-- hint: layered system diagram, control plane on top, data plane below, Red Hat 브랜드 색 강조, no competitor logos -->

- 핵심 컴포넌트 라벨링
- 데이터 흐름 1~2개 화살표

### Speaker Notes

- 화살표 순서대로 손가락으로 짚어가며 설명한다고 생각하고 작성.
- 약어는 첫 등장 시 풀어서 말한다.

---

## Slide 6: Customer Proof / Case

**검증된 사례**

- 산업 / 규모 / 사용 사례 (익명화 가능)
- 결과 지표 1~2개
- 주의: 실제 고객명/내부 데이터는 brief에서 승인된 것만

### Speaker Notes

- 숫자는 정확히. 출처 명시.
- 청중과 같은 산업의 사례를 먼저.

---

## Slide 7: Roadmap / Next Steps

**다음 단계**

- 단기 (0~3개월)
- 중기 (3~12개월)
- 장기 (12개월+)

### Speaker Notes

- 청중이 내일 할 수 있는 작은 액션 하나를 반드시 포함.

---

## Slide 8: Call to Action

**연락처 / 다음 미팅 / 리소스**

- 다음 미팅 제안
- 데모 / PoC 신청 경로
- 참고 자료 링크

### Speaker Notes

- 30초 이내. 짧고 명확하게.
- 청중의 다음 행동 한 가지를 콕 집어서 말한다.

---

## 작성 가이드

1. **슬라이드 수**: brief의 목표치 ±20% 안에서 가감
2. **헤딩 형식**: 반드시 `## Slide N: 제목` 패턴 유지 (HTML 생성기가 파싱)
3. **수평선 `---`**: 슬라이드 구분자. 누락 시 슬라이드가 합쳐진다
4. **Speaker Notes**: `### Speaker Notes` 헤딩 하에 bullet 3~5개
5. **이미지 placeholder**: `![placeholder: <id>]` + HTML 주석으로 hint
6. **애니메이션 메타데이터**: `<!-- data-animate="..." data-step="..." data-export="..." -->`
