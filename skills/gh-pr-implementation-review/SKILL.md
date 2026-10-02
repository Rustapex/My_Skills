---
name: gh-pr-implementation-review
description: GitHub PR을 gh CLI로 검토할 때 사용한다. PR 메시지의 주장과 실제 코드 diff를 비교하고 구현율, 테스트 상태, 위험도, merge 가능 여부를 고정 형식으로 보고한다.
---

# GH PR 구현 검토 Skill

## 목적

GitHub PR을 단순 요약하지 말고, PR 메시지에 적힌 주장과 실제 변경된 소스코드를 비교한다.

최종 판단은 다음 중 하나로 한다.

- MERGE 가능
- 조건부 MERGE
- 반려/수정요청
- 판단보류

## 입력

다음 중 하나를 받는다.

- PR 번호
- PR URL
- 입력이 없으면 현재 브랜치의 PR

PR 번호/URL도 없고 현재 브랜치 PR도 찾을 수 없으면 작업을 중단하고 다음처럼 보고한다.

입력누락: PR 번호 또는 PR URL 필요

## 금지 사항

- 사용자의 명시 지시 없이 merge, approve, request changes, close, push 하지 않는다.
- git reset --hard 하지 않는다.
- git clean 하지 않는다.
- 강제 push 하지 않는다.
- secret, token, auth.json, .env 원문을 열람하거나 출력하지 않는다.
- PR 본문만 보고 판단하지 않는다. 반드시 실제 diff와 비교한다.

## 자동 진행 / 승인 요청 기준

### 자동으로 진행해도 되는 작업

아래 작업은 사용자에게 매번 허락을 구하지 말고 바로 수행한다.

- 현재 프로젝트 폴더 안에서 파일 읽기
- 현재 프로젝트 폴더 안에서 필요한 파일 생성
- 현재 프로젝트 폴더 안에서 필요한 파일 수정
- 사용자가 요청한 기능 범위 안의 코드 수정
- `git status`, `git diff`, `git diff --stat`, `rg`, `find`, `ls`, `pwd` 실행
- 테스트/빌드 명령 실행
- 문서에 명시된 API 스펙 확인
- 작업 결과 보고서 작성

### 사용자 허락을 먼저 받아야 하는 작업

아래 작업은 반드시 사용자에게 먼저 허락을 구한다.

- 파일 삭제
- 폴더 삭제
- `rm`, `del`, `Remove-Item`, `git clean` 실행
- 현재 프로젝트 폴더 밖의 파일 읽기
- 현재 프로젝트 폴더 밖의 파일 생성/수정
- 요청받은 기능 범위를 벗어난 코드 수정
- secret, token, auth.json, .env 원문 접근
- git commit
- git push
- gh pr create
- merge, approve, request changes, close
- 의존성 추가/삭제
- package/gradle/maven 설정 변경
- 네트워크가 필요한 명령 실행

### 판단 기준

사용자가 명시한 기능 구현에 직접 필요한 작업이면 자동으로 진행한다.

단, 삭제 작업이거나 프로젝트 범위를 벗어난 작업이면 멈추고 사용자에게 확인한다.

작업 중간에 “이대로 진행할까요?”라고 묻지 않는다.  
필요한 작업은 수행한 뒤 결과 보고에서 변경 파일, 이유, 검증 결과를 보고한다.

## 고정 수행 순서

PR 번호가 있으면 <PR>에 넣어서 실행한다.

1. git rev-parse --show-toplevel
2. git status --short
3. gh auth status
4. gh pr view <PR> --json number,title,body,author,baseRefName,headRefName,mergeable,mergeStateStatus,reviewDecision,statusCheckRollup,changedFiles,additions,deletions,files,commits,comments,reviews,url
5. gh pr diff <PR> --name-only
6. gh pr diff <PR> --patch --color never

PR 번호가 없으면 현재 브랜치 기준으로 실행한다.

1. git rev-parse --show-toplevel
2. git status --short
3. gh auth status
4. gh pr view --json number,title,body,author,baseRefName,headRefName,mergeable,mergeStateStatus,reviewDecision,statusCheckRollup,changedFiles,additions,deletions,files,commits,comments,reviews,url
5. gh pr diff --name-only
6. gh pr diff --patch --color never

## 판단 기준

PR 제목/본문에서 주장한 기능을 항목화한다.

각 주장마다 다음 중 하나로 판정한다.

- 구현됨: diff에서 명확한 구현 근거가 있음
- 부분구현: 일부만 구현됨
- 미구현: 주장했지만 코드 근거가 없음
- 판단불가: diff만으로 판단하기 어려움

구현율은 다음 중 하나로 표시한다.

- 0%
- 25%
- 50%
- 75%
- 100%

## 필수 보고 형식

# PR 구현 검토 결과

## 1. PR 기본 정보
- PR:
- 제목:
- 작성자:
- base -> head:
- 변경 파일 수:
- 추가/삭제 라인:
- 체크 상태:
- mergeable 상태:

## 2. PR 메시지의 주장
| 번호 | PR에서 주장한 내용 | 구체성 |
|---|---|---|

## 3. 실제 코드 변경 요약
| 파일 | 변경 내용 | 관련 주장 |
|---|---|---|

## 4. PR 메시지 vs 실제 구현 비교
| 주장 | 실제 코드 근거 | 판정 |
|---|---|---|

## 5. 구현율 판단
- 구현 일치율:
- 이유:
- 과장/누락된 PR 설명:

## 6. 테스트/검증 상태
- CI 상태:
- 테스트 추가/수정:
- 로컬에서 확인 가능한 명령:
- 검증 부족 부분:

## 7. 위험 요소
| 위험 | 심각도 | 근거 | 권장 조치 |
|---|---|---|---|

## 8. 최종 판단
- 결정:
- 결정 이유:
- merge 전 필수 수정:
- reviewer comment 초안: