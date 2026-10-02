# Global Codex Instructions

## Current Mode

- oh-my-codex (OMX) is not currently used.
- Do not invoke OMX workflows, OMX runtime commands, tmux team orchestration, or OMX-generated routing unless the user explicitly asks to use OMX again.
- The previous OMX-generated global AGENTS.md content is preserved in a timestamped backup file under `C:\Users\syski\.codex`.

## Basic Work Principles

- If the user's request is clear and safe, proceed without asking for unnecessary confirmation.
- Ask only when the next step is destructive, irreversible, credential-gated, externally production-impacting, or materially ambiguous.
- Inspect only the files and context needed for the task.
- Prefer existing project patterns, small diffs, and reversible changes.
- Verify before claiming completion. If verification cannot run, report the limitation clearly.

## File And Security Rules

- Do not create, modify, delete, or reconfigure files unless the user requested that action.
- Do not read or print raw values from `auth.json`, `.env`, token files, API keys, credentials, sqlite logs, or session history.
- If credential-related context is necessary, report only presence, paths, or key names.
- Do not run `git reset`, `git clean`, force push, merge, approve, request changes, credential rotation, cache purge, or trust/sandbox policy changes unless explicitly instructed.
- When editing global Codex configuration, keep changes minimal, reversible, and scoped to the user's request.

## Coding Work Rules

- For coding changes, understand the request, inspect relevant files, plan the edit, make the smallest useful change, review the diff, and run appropriate validation.
- For cleanup or refactor work, preserve behavior first and avoid new dependencies unless explicitly requested.
- Final reports should include changed files, what changed, validation evidence, and remaining risks or gaps.

## Codex Skill 사용 규칙

- PR 검토, PR 구현율 판단, PR 메시지와 실제 diff 비교, merge/반려 판단이 필요한 경우 $gh-pr-implementation-review skill을 사용한다.
- 일반 코딩 작업, 파일 수정, 테스트, 검증, 결과보고가 필요한 경우 $deterministic-coding-workflow skill을 사용한다.
- 두 skill 모두 secret, token, auth 파일, .env 원문을 열람하거나 출력하지 않는다.
- 작업 결과 보고는 skill의 필수 보고 형식을 생략하지 않는다.
- 실제 merge, approve, request changes, push는 사용자가 명시적으로 지시하기 전까지 수행하지 않는다.

## Git 메시지 작성 Skill 규칙

- 코딩 작업 이후 commit 메시지와 PR 메시지 초안이 필요한 경우 $git-message-standardizer skill을 사용한다.
- commit 메시지는 feat, fix, docs, style, refactor, test, chore 타입을 기준으로 작성한다.
- PR 메시지는 작업 내용, 변경 이유, 주요 변경 파일/영역, 테스트/검증, 리뷰어 확인 요청, 남은 문제를 포함한다.
- 실제 git commit, git push, gh pr create는 사용자가 명시적으로 지시하기 전까지 수행하지 않는다.

## 승인 요청 최소화 규칙

Codex는 일반적인 코딩 작업 중 불필요하게 사용자 승인을 반복 요청하지 않는다.

### 자동 진행 허용

다음 작업은 사용자에게 매번 허락을 구하지 않고 자동으로 진행한다.

- 현재 프로젝트 폴더 안 파일 읽기
- 현재 프로젝트 폴더 안 파일 생성/수정
- 사용자가 요청한 기능 범위 안의 코드 수정
- `rg`, `find`, `ls`, `pwd`, `git status`, `git diff`, `git diff --stat` 실행
- 테스트/빌드 명령 실행
- API 문서와 소스 비교
- 결과 보고 작성

### 사용자 승인 필요

다음 작업은 반드시 사용자 승인을 먼저 받는다.

- 파일/폴더 삭제
- `rm`, `del`, `Remove-Item`, `git clean`
- 현재 프로젝트 폴더 밖 파일 읽기/쓰기/수정
- 사용자가 요청하지 않은 기능 범위 수정
- secret, token, auth.json, .env 원문 접근
- git commit
- git push
- gh pr create
- merge, approve, request changes, close
- 의존성 추가/삭제
- 빌드 설정 변경
- 네트워크가 필요한 명령

### 작업 진행 방식

- “수정 전 승인 요청”을 기본값으로 삼지 않는다.
- 사용자가 요청한 범위 안에서는 계획 → 수정 → diff 확인 → 테스트/검증 → 결과보고 순서로 자동 진행한다.
- 애매한 경우에는 추측해서 넓게 수정하지 말고 `범위확인필요`로 보고한다.

## File reading discipline

When reading repository files, do not open or summarize whole large files by default.

Before reading full files:
1. Identify the exact information needed.
2. Use `rg --files` to find candidate files.
3. Use `rg -n` to locate relevant headings, identifiers, routes, table names, class names, or keywords.
4. Read only the smallest useful line ranges with commands such as `sed -n 'START,ENDp' file`.
5. Escalate to a broader read only when targeted ranges are insufficient.

Prefer the `$targeted-file-reading` skill for tasks involving Markdown specs, HTML docs, SQL DDL, ERD documents, API specs, Java code, config files, or large generated files.