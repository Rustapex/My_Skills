---
tags: [template, module-outline, workshop, course]
status: template
owner: Red Hat Korea
---

# Module Outline Template

강의 / 워크샵 같은 멀티 모듈 프로젝트의 상위 구조 정의. 표준 1회성 발표 데크에는 사용하지 않는다.

디렉토리 매핑:
- `projects/<project-name>/<module-id>/content.md` 한 모듈 = 한 디렉토리

## Course / Workshop Metadata

```yaml
course_id: ocp-virt-101
title: OpenShift Virtualization 마이그레이션 워크샵
description: VMware 기반 워크로드를 OpenShift Virtualization으로 이관하는 실습 중심 1일 코스
audience: 플랫폼 엔지니어, 가상화 운영자
prerequisites:
  - Kubernetes 기초 (Pod, Service, Deployment)
  - VMware vSphere 운영 경험
duration_total: 8h
language: ko
owner: Red Hat Korea
status: draft
```

## 모듈 리스트

| Module ID | Title | Duration | Type | Prerequisites |
|---|---|---|---|---|
| `m01-intro` | 워크샵 개요 및 환경 점검 | 30m | lecture | - |
| `m02-concepts` | OpenShift Virtualization 핵심 개념 | 60m | lecture | m01 |
| `m03-assessment` | 마이그레이션 평가 방법론 | 60m | lecture + discussion | m02 |
| `m04-lab-prep` | 실습 환경 셋업 | 30m | hands-on | m01 |
| `m05-lab-migration` | VM 마이그레이션 실습 | 120m | hands-on | m04, m03 |
| `m06-day2-ops` | Day-2 운영 (백업/네트워크/스토리지) | 60m | lecture | m05 |
| `m07-lab-day2` | Day-2 운영 실습 | 60m | hands-on | m06 |
| `m08-wrapup` | Q&A 및 다음 단계 | 30m | discussion | all |

## Module Spec (모듈당 1개씩 작성)

### Module: `m02-concepts`

- **Title**: OpenShift Virtualization 핵심 개념
- **Duration**: 60분
- **Type**: lecture
- **Learning Objectives** (이 모듈 후 학습자가 할 수 있어야 하는 것):
  1. KubeVirt 아키텍처를 control plane / data plane으로 설명할 수 있다
  2. VM과 Pod의 lifecycle 차이를 설명할 수 있다
  3. CDI(Containerized Data Importer)의 역할을 설명할 수 있다
- **Slide Plan** (대략 슬라이드 수와 흐름):
  - 1~2: Module 소개 / Learning Objectives
  - 3~6: 핵심 개념 (KubeVirt, CDI, Storage, Network)
  - 7~9: 아키텍처 다이어그램
  - 10: Knowledge Check (Q&A)
- **Hands-on**: 없음 (m04에서 실습)
- **Assessment**: 5문항 mini-quiz (선택)
- **Materials**:
  - 슬라이드: `projects/ocp-virt-101/m02-concepts/content.md`
  - 다이어그램 자산: `assets/diagrams/kubevirt-arch.png`
  - 참고 wikilink: [[OpenShift Virtualization Reference]]

### Module: `m05-lab-migration`

- **Title**: VM 마이그레이션 실습
- **Duration**: 120분
- **Type**: hands-on
- **Learning Objectives**:
  1. MTV(Migration Toolkit for Virtualization)로 VMware VM을 OpenShift로 이관할 수 있다
  2. 마이그레이션 전 평가 결과를 해석할 수 있다
  3. 이관 후 검증 체크리스트를 수행할 수 있다
- **Lab Structure**:
  1. 환경 확인 (15분)
  2. MTV provider 등록 (15분)
  3. 평가 실행 및 결과 해석 (30분)
  4. 실제 이관 실행 (45분)
  5. 검증 및 트러블슈팅 (15분)
- **Prerequisites Check**: m04 lab 환경 셋업 완료
- **Common Pitfalls**:
  - 네트워크 매핑 누락 → 사전 점검 슬라이드 포함
  - 스토리지 클래스 불일치 → 사전 점검 슬라이드 포함

## 작성 가이드

1. 모듈 ID는 `m<숫자2자리>-<짧은-이름>` 패턴 권장
2. 한 모듈 = 한 디렉토리 = 한 `content.md`
3. Learning Objectives는 행동 동사(설명한다 / 수행한다 / 평가한다)로 작성
4. Prerequisites는 다른 모듈 ID 또는 외부 지식으로 명시
5. Duration은 발표 슬라이드 시간 + Q&A + 휴식 포함 실제 wall-clock
6. 모든 모듈 outline이 채워진 후에야 개별 `content.md` 작성 시작
