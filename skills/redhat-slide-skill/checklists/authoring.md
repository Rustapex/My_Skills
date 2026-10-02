---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - checklist
  - authoring
---

# Authoring Checklist

작성자/에이전트가 슬라이드 콘텐츠를 만들 때 점검하는 항목. 각 항목은 grep/test로 자동 검증 가능해야 한다.

> [!important] 사용법
> 슬라이드 한 장당 모든 항목을 통과해야 PR/리뷰로 넘어간다. 자동 QA가 실패하면 auto-fix 최대 3회 시도 후 휴먼 리뷰로 escalate.

> [!note] 슬라이드 소스 형식
> 슬라이드는 별도 `slide.yaml`/`body.md` 파일이 아니라 단일 `content.md`에서 `## Slide N:` 헤더 컨벤션으로 작성된다. 전체 스키마는 [[data-contract]] 참조.

## Items

- [ ] 1 slide = 1 message: 각 `## Slide N:` 블록이 한 문장으로 요약되는 단일 메시지를 다룬다
- [ ] Korean line length: 본문 한 줄이 한국어 기준 40자 이내 (`content.md` 슬라이드 블록에서 `.length > 40` 검출)
- [ ] Title / body / speaker notes separation: 슬라이드 블록이 (1) `## Slide N: 제목` 헤더, (2) 본문 markdown, (3) `> [!note] Speaker` 콜아웃의 3-layer를 가진다
- [ ] Image placeholder appropriateness: `![alt](path)` 또는 `![placeholder: ...]` 에 alt 텍스트가 의미를 전달하고, 장식용 이미지는 본문 의미 전달에 사용되지 않는다
- [ ] Canvas bounds: 모든 텍스트/이미지 좌표가 720×405pt 안에 들어간다 (x+w <= 720, y+h <= 405)
- [ ] No text overflow: 렌더 후 텍스트 박스가 캔버스 밖으로 잘리지 않는다 (clip 감지 테스트 통과)
- [ ] Bullet count: 한 슬라이드 bullet 개수 5개 이하 (블록 내 `- ` 시작 라인 카운트)
- [ ] Speaker notes present: 각 슬라이드 블록에 `> [!note] Speaker` 콜아웃이 비어 있지 않다 (>= 10자)

## Auto-check Hints

```bash
# Standard: projects/<project>/v1.0/content.md
# Course/Workshop: projects/<project>/<module-id>/content.md
CONTENT="projects/<project>/v1.0/content.md"

# 슬라이드 블록 카운트
grep -c "^## Slide " "$CONTENT"

# 본문 줄 길이 초과 (한국어 40자)
awk 'length > 40 && !/^## Slide /' "$CONTENT"

# Speaker notes 누락 슬라이드
awk '/^## Slide /{slide=$0; has=0} /\[!note\] Speaker/{has=1} /^---$/{if(slide && !has) print slide; slide=""}' "$CONTENT"
```
