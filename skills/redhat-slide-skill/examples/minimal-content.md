---
tags: [example, minimal, standard]
status: draft
owner: Red Hat Korea
---

# OpenShift Virtualization 소개
**VMware 환경을 컨테이너 플랫폼으로**

---

## Slide 1: Title

**OpenShift Virtualization 소개**

- 발표자: 홍길동 (Red Hat Korea Solutions Architect)
- 일자: 2026-05-25
- 청중: 엔터프라이즈 IT 의사결정자

### Speaker Notes

- 인사. 오늘 30분 동안 다룰 핵심 한 줄: "VMware 워크로드를 OpenShift로 옮길 수 있는 길이 이미 열려 있다".
- 청중 절반이 가상화 운영자임을 사전 확인했음. 그쪽에 맞춘 사례를 쓰겠다고 약속.

---

## Slide 2: Agenda

**오늘 다룰 것**

1. 왜 지금 가상화 통합인가
2. OpenShift Virtualization 핵심
3. 마이그레이션 경로
4. 다음 단계

### Speaker Notes

- 데모는 없다고 미리 안내. 데모 요청은 별도 미팅으로.
- 질문은 마지막 5분에 모아 받는다.

---

## Slide 3: Why now

**가상화 환경이 마주한 현실**

> - 라이선스 비용 구조 변화
> - 컨테이너·VM 분리 운영 비용

- **비용**: 워크로드당 라이선스 단가 상승 (추정, 2024~2025 시장 흐름)
- **운영 분리**: VM 팀과 컨테이너 팀의 사일로
- **모더나이제이션 지연**: 인프라 통합 없이는 앱 현대화도 멈춤

### Speaker Notes

- 청중의 KPI에 연결. "팀 통합", "비용 예측성", "현대화 속도" 3가지로 묶어서 설명.
- 추정 수치는 추정이라고 명시.

---

## Slide 4: Solution

**OpenShift Virtualization 한 줄**

- 같은 클러스터에서 **VM과 컨테이너를 동시에 운영**
- 기존 운영 스킬셋 활용 + 컨테이너 운영 모델로 점진 전환
- Red Hat이 검증한 KubeVirt 업스트림 기반

### Speaker Notes

- 핵심은 "전환이 아니라 통합"이라는 점. 기존 VM은 그대로 두고 새 워크로드부터 OpenShift로 가는 경로도 가능.
- 다음 슬라이드에서 어떻게 옮기는지 다룬다고 예고.

---

## Slide 5: Next Steps

**무엇부터 할 수 있나**

1. **Assessment**: 현재 VM 워크로드 평가 (1~2주)
2. **PoC**: 비핵심 워크로드 1~2개 이관 (2~4주)
3. **Pilot**: 부서 단위 확장 (1~3개월)

### Speaker Notes

- 청중이 내일 시작할 수 있는 것: assessment 요청.
- 연락처 슬라이드는 별도로 두지 않고 이 슬라이드 노트에서 안내. 명함 교환 부탁.
