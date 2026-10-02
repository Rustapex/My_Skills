---
name: vault-audit
description: Vault 건강 검진을 수행합니다. 사용자가 "vault 점검해줘", "vault 상태 봐줘", "내 vault 건강 검진", "주간 audit", "월간 vault 정리", "vault rules가 진짜 지켜지는지 확인"처럼 요청할 때 사용합니다. AGENTS.md의 vault rules를 근거로 Obsidian vault 전체를 스캔하고 audit-report.html을 생성해 위생 문제와 개선 권고를 보기 좋게 보고합니다.
---

# Vault Audit Skill

Obsidian vault의 건강 상태를 점검하고, vault root에 `audit-report.html`을 생성한다. 이 skill은 진단과 보고만 수행한다. 파일 이동, 삭제, 이름 변경, 자동 수정은 사용자가 별도로 요청하기 전까지 하지 않는다.

## When To Use

다음 의도일 때 이 skill을 사용한다.

- "vault 점검해줘"
- "vault 상태 봐줘"
- "내 vault 건강 검진"
- "주간 audit"
- "월간 vault 정리"
- "vault rules가 진짜 지켜지는지 확인"

## Core Rules

- 먼저 vault root를 확정한다. vault root는 `AGENTS.md`가 있는 디렉터리여야 한다.
- `AGENTS.md`를 반드시 읽고, 그 안에서 언급된 schema, README, folder rule을 추가로 읽는다.
- 전체 vault를 스캔하되 `.git`, `.obsidian`, `node_modules`, `.trash`, cache/build 디렉터리는 기본 집계에서 제외한다. 단 `.obsidian` 직접 수정 여부 같은 rule 위반은 필요할 때만 메타 수준으로 확인한다.
- `audit-report.html` 외의 vault 파일은 수정하지 않는다. 필요하면 임시 JSON은 `/tmp` 또는 사용자 승인된 작업 경로에 둔다.
- secret, credential, private key, token으로 보이는 내용은 본문에 노출하지 않는다. 필요하면 파일 경로와 위험 유형만 요약한다.
- 발견한 문제는 severity와 근거 파일을 함께 보고한다.
- 수정은 사용자 책임이다. 자동 fix, bulk rename, delete, move는 금지한다.

## Workflow

1. **Vault Root 확인**
   - 사용자가 경로를 지정했으면 해당 경로에서 시작한다.
   - 경로가 없으면 현재 작업 디렉터리부터 상위로 올라가며 `AGENTS.md`를 찾는다.
   - `AGENTS.md`가 없으면 audit을 중단하고 vault root 확인을 요청한다.

2. **Rule Sources 읽기**
   - vault root의 `AGENTS.md`를 읽는다.
   - `AGENTS.md`가 언급한 schema, README, lint rule, frontmatter rule을 읽는다.
   - 하위 폴더에 추가 `AGENTS.md`가 있으면 해당 범위의 override rule로 반영한다.

3. **전체 스캔**
   - markdown file, non-markdown file, attachment, folder tree를 집계한다.
   - `rg`를 우선 사용한다. 구조적 검색이 필요한 경우 `sg` 또는 ast-grep을 사용한다.
   - 큰 vault에서는 먼저 metrics를 만들고, 문제가 큰 영역만 sample과 top list를 상세화한다.

4. **위생 문제 검출**
   - 아래 audit checklist를 기준으로 문제를 찾는다.
   - 수치화 가능한 항목은 count, ratio, top offenders를 집계한다.
   - 판단이 필요한 항목은 `추정`으로 표시한다.

5. **결과 집계**
   - severity별 개수와 주요 risk를 요약한다.
   - 100점 기준 health score를 산정한다.
   - 점수는 정확한 과학이 아니라 우선순위 판단용 지표로 사용한다.

6. **`audit-report.html` 생성**
   - audit 결과를 JSON object로 정리한다.
   - bundled renderer script `scripts/render-audit-html.py`를 사용해 vault root에 `audit-report.html`을 생성한다.
   - 기존 `audit-report.html`이 있으면 먼저 확인하고, 사용자 승인 없이 덮어쓰지 않는다.
   - 반복 audit이 필요한 경우 날짜 suffix 또는 history 보존 방식을 제안한다.

7. **사용자 보고**
   - 생성된 report 경로를 알려준다.
   - Critical/High finding만 먼저 요약한다.
   - 수정은 하지 않았다고 명시한다.

## Audit Checklist

### 1. Vault Root And AGENTS.md

- vault root에 `AGENTS.md`가 있는가?
- `AGENTS.md`가 현재 vault 목적, 폴더 역할, 파일 안전 규칙을 설명하는가?
- 하위 `AGENTS.md`가 있을 때 적용 범위가 명확한가?

### 2. Folder Structure Compliance

- root 폴더가 `AGENTS.md`의 PARA 또는 vault 구조와 맞는가?
- 승인되지 않은 top-level 폴더가 있는가?
- Inbox, daily note, project, area, resource, archive, template, attachment 폴더가 의도대로 쓰이는가?
- 같은 역할의 폴더가 중복되어 있는가?
- 깊이가 과한 폴더, 비어 있는 폴더, 한 파일만 담은 불필요한 폴더가 많은가?

### 3. Non-Markdown And Attachment Hygiene

- markdown이 아닌 파일 개수는 몇 개인가?
- binary/attachment가 승인된 attachment 폴더 밖에 있는가?
- 예: `99-첨부파일` 같은 attachment root 밖의 이미지, PDF, zip, office file.
- 용량이 큰 attachment와 확장자별 분포를 집계한다.

### 4. Markdown And Wikilink Coverage

- markdown file 총 개수는 몇 개인가?
- `[[wikilink]]`가 없는 markdown file 비율은 얼마인가?
- inbound link가 없는 note와 outbound link가 없는 note를 구분한다.
- daily note, template, raw source처럼 link가 없어도 되는 예외는 별도 집계한다.

### 5. Broken Wikilinks And Embeds

- `[[Note]]`, `[[Note#Heading]]`, `![[Attachment]]`가 실제 대상과 연결되는가?
- 대소문자, 확장자 생략, alias, heading link를 고려한다.
- unresolved embed와 broken note link를 분리한다.

### 6. Orphan Notes

- MOC, index, related note에서 접근할 수 없는 orphan note가 있는가?
- Inbox나 daily note처럼 임시 orphan이 자연스러운 영역은 별도 표시한다.
- 장기 보관 지식인데 inbound link가 없는 파일을 우선순위 높게 본다.

### 7. Frontmatter Completeness

- wiki/source/schema note에 frontmatter가 있는가?
- schema가 요구하는 필드가 있는가?
- 예: `title`, `type`, `status`, `created`, `updated`, `domain`, `source_count`, `confidence`, `tags`, `related`, `sources`.
- YAML delimiter, list syntax, date format이 깨지지 않았는가?

### 8. Metadata Freshness

- `updated`가 없거나 오래된 note는 무엇인가?
- `status`, `sources`, `related`, `source_count`, `confidence`가 본문과 불일치하는가?
- `status: draft` 또는 `needs-review`가 장기간 방치되었는가?

### 9. Source Coverage

- 중요한 주장이나 synthesis가 raw/source/wiki link 없이 존재하는가?
- `sources: []`인데 본문은 외부 자료를 요약하고 있지 않은가?
- source page와 wiki page 간 연결이 끊긴 곳이 있는가?

### 10. Duplicate Or Near-Duplicate Notes

- 동일 basename, 유사 title, 같은 개념을 다루는 중복 note가 있는가?
- `aliases` 충돌이나 동일 alias 재사용이 있는가?
- 중복 가능성은 자동 병합하지 말고 후보로 보고한다.

### 11. Empty, Tiny, Low-Signal Notes

- 빈 파일, heading만 있는 파일, 매우 짧은 placeholder note가 있는가?
- TODO만 있고 본문이 없는 note가 많은가?
- 오래된 low-signal capture가 Inbox에 쌓였는가?

### 12. Oversized Notes

- 지나치게 긴 note가 있는가?
- 하나의 note에 여러 개념, 회의록, source가 섞여 split이 필요한가?
- split은 제안만 하고 수행하지 않는다.

### 13. Task And Todo Hygiene

- 오래된 unchecked task가 있는가?
- 완료된 task가 장기간 daily note에 누적되어 검색 noise를 만드는가?
- due date, owner, project context 없는 task가 많은가?

### 14. Naming And Path Issues

- 임시 파일명, OCR/raw 파일명, `Untitled`, `복사본`, `final-final` 같은 이름이 있는가?
- 같은 basename이 여러 폴더에 중복되어 link ambiguity를 만드는가?
- OS 호환성에 문제 있는 문자나 너무 긴 path가 있는가?

### 15. Attachment Reference Integrity

- attachment가 wikilink embed로 참조되는가?
- unreferenced attachment가 많은가?
- attachment 이름이 note와 연결성을 알 수 있게 되어 있는가?

### 16. AGENTS.md Hygiene

- stale path, 더 이상 존재하지 않는 폴더, 과하게 구체적인 임시 규칙이 있는가?
- global rule과 충돌하는 vault rule이 있는가?
- instruction budget을 낭비하는 반복/장황한 규칙이 있는가?
- capability가 아니라 자주 바뀌는 상태 정보가 들어가 있는가?

## Recommended Tool Patterns

`rg` 중심으로 빠르게 집계한다.

```sh
rg --files "<vault-root>" -g '*.md'
rg --files "<vault-root>" -g '!*.md'
rg -n '\[\[[^\]]+\]\]' "<vault-root>" -g '*.md'
rg -n '^---$|^title:|^type:|^status:|^updated:|^sources:|^related:' "<vault-root>" -g '*.md'
rg -n '- \[ \]' "<vault-root>" -g '*.md'
```

필요할 때만 shell summary를 사용한다. destructive command는 사용하지 않는다.

금지 예시:

```sh
rm
mv
git reset --hard
git clean
```

## Severity

- **Critical**: secret 노출, 대량 broken link, vault root/rule 붕괴, 데이터 손실 위험.
- **High**: attachment rule 대량 위반, wiki/source 근거 체계 붕괴, 핵심 MOC 접근 불가.
- **Medium**: frontmatter 누락, stale metadata, orphan 증가, duplicate concept 후보.
- **Low**: naming 불일치, 작은 folder inefficiency, 오래된 todo noise.
- **Info**: 개선하면 좋은 통계, 추세, 관찰 사항.

## Health Score Guidance

100점에서 시작해 finding severity와 규모에 따라 감점한다.

- Critical: 항목당 큰 폭 감점.
- High: 구조적 신뢰도에 영향이 있으면 중간 이상 감점.
- Medium: 반복되거나 핵심 영역이면 감점 확대.
- Low/Info: 소폭 감점 또는 관찰만 기록.

점수보다 중요한 것은 top risk와 다음 action이다. 점수는 주간/월간 audit 추세 비교용으로만 사용한다.

## Scripted HTML Report

HTML을 매번 직접 작성하지 말고 bundled renderer를 사용한다.

- Renderer: `scripts/render-audit-html.py`
- Input: audit 결과 JSON
- Output: `audit-report.html`
- 외부 dependency 없음. Python standard library만 사용한다.
- 생성되는 HTML은 standalone 문서여야 한다. CDN, remote font, external CSS/JS, image, tracking pixel을 사용하지 않는다.
- CSS는 HTML 내부 `<style>` block에 포함한다.
- dynamic content는 renderer에서 HTML escape 처리해야 한다.
- JavaScript는 기본적으로 사용하지 않는다. 필요한 표현은 CSS와 semantic HTML로 처리한다.

실행 패턴:

```sh
python3 /home/user/.opencode/skills/vault-audit/scripts/render-audit-html.py /tmp/vault-audit-data.json "/path/to/vault/audit-report.html"
```

Smoke test:

```sh
python3 /home/user/.opencode/skills/vault-audit/scripts/render-audit-html.py --sample /tmp/vault-audit-sample.html
```

### Audit Data JSON

Renderer에 전달하는 JSON은 다음 shape을 따른다.

```json
{
  "title": "Vault Audit Report",
  "vault": "<vault-root>",
  "generated_at": "YYYY-MM-DD HH:mm",
  "health_score": 82,
  "summary": "한 줄 또는 짧은 단락 요약",
  "metrics": {
    "markdown_files": 0,
    "non_markdown_files": 0,
    "wikilink_free_ratio": "0.0%",
    "broken_wikilinks": 0,
    "unresolved_embeds": 0,
    "orphan_notes": 0,
    "missing_frontmatter": 0,
    "stale_metadata_candidates": 0,
    "duplicate_candidates": 0,
    "unreferenced_attachments": 0,
    "old_unchecked_todos": 0
  },
  "rule_sources": ["AGENTS.md"],
  "findings": [
    {
      "severity": "High",
      "title": "Finding title",
      "evidence": "근거 요약",
      "impact": "영향",
      "recommendation": "권고",
      "path": "relative/path.md"
    }
  ],
  "recommended_actions": ["Critical/High부터 처리"],
  "commands_used": ["rg --files <vault-root> -g '*.md'"]
}
```

### HTML Layout Requirements

- Hero/header: vault name, audit date, health score.
- KPI cards: markdown files, non-markdown files, wikilink-free ratio, broken links, orphan notes, missing frontmatter, unreferenced attachments, old todos.
- Findings: severity별 `Critical`, `High`, `Medium`, `Low`, `Info` grouping.
- Detail panels: metrics, rule sources, recommended actions, commands used.
- Visual hierarchy: readable cards, severity badges, compact tables, responsive layout.
- Accessibility: semantic `header`, `main`, `section`, `article`, `table`, logical heading order, color에만 의존하지 않는 severity label.
- Print: local browser에서 바로 열고 PDF export가 가능해야 한다.
- Privacy: secret-like value와 private content는 노출하지 않고 요약한다.

## Final Response Pattern

사용자에게는 간결하게 보고한다.

```text
vault audit 완료.

- report: <vault-root>/audit-report.html
- health score: NN/100
- critical/high: N/N
- 핵심 문제: ...
- 수정은 수행하지 않음
```
