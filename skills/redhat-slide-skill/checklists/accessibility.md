---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - checklist
  - accessibility
  - a11y
---

# Accessibility Checklist

프로젝션/스크린리더/대체 포맷 환경에서 슬라이드가 접근 가능한지 점검.

> [!important] WCAG 2.1 AA baseline
> 본문 텍스트는 4.5:1, 큰 텍스트(>= 18pt bold or >= 24pt regular)는 3:1 대비를 충족해야 한다.

> [!note] 슬라이드 소스 형식
> 슬라이드는 단일 `content.md` 파일에서 `## Slide N: 제목` 헤더 컨벤션으로 작성된다 (별도 `slide.yaml`/`image-*.yaml` 파일 없음). 전체 스키마는 [[data-contract]] 참조.

## Items

- [ ] Color contrast ratio >= 4.5:1 for body text: 본문 텍스트와 배경 사이 contrast ratio 가 4.5 이상이다 (자동 계산 스크립트로 검증)
- [ ] Body text >= 28pt: 모든 본문 텍스트의 `font-size` 가 28pt 이상이다 (프로젝션 가독성)
- [ ] Alt text provided for every image placeholder: 모든 `![alt](path)` 또는 `![placeholder: ...]` 마크다운 이미지에 비어 있지 않은 alt 텍스트가 있다
- [ ] Speaker notes present for every slide: 모든 `## Slide N:` 블록에 `> [!note] Speaker` 콜아웃이 채워져 있다 (스크린 리더/대체 포맷에 활용)
- [ ] Slide title unique per deck: 덱 전체에서 `## Slide N: 제목`의 제목이 중복되지 않는다 (TOC/네비게이션 명확성)
- [ ] Heading hierarchy preserved: 각 슬라이드 블록 내 H3 이하만 사용 (H1/H2는 덱·슬라이드 헤더용)
- [ ] No color-only meaning: 정보 전달이 색에만 의존하지 않는다 (아이콘/텍스트 라벨 병행, 자동 lint: `red`/`green` 단독 키워드 검출)
- [ ] Language tag set: HTML 출력에 `lang="ko"` 가 명시되어 있다

## Auto-check Hints

```bash
# Standard: projects/<project>/v1.0/content.md
# Course/Workshop: projects/<project>/<module-id>/content.md
CONTENT="projects/<project>/v1.0/content.md"

# alt 누락 (마크다운 이미지)
grep -nE '!\[\]\(' "$CONTENT" && echo "FAIL: missing alt"

# Speaker notes 누락 슬라이드
awk '/^## Slide /{slide=$0; has=0} /\[!note\] Speaker/{has=1} /^---$/{if(slide && !has) print slide; slide=""}' "$CONTENT"

# 중복 슬라이드 제목
grep -E '^## Slide [0-9]+: ' "$CONTENT" | sed 's/^## Slide [0-9]*: //' | sort | uniq -d
```
