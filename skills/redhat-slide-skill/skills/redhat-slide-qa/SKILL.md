---
name: redhat-slide-qa
description: QA checks for Red Hat slide decks. Pre-build (overflow, font, padding, image paths, brand colors) and post-build (slides.pptx text editability) verification. Agent-executable via grep/playwright/bash. Auto-fix limited to 3 attempts.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - qa
---

# redhat-slide-qa

Red Hat 슬라이드 덱의 품질 검증. **Agent가 실행 가능한 자동 체크**를 우선하며, 자동 수정은 AGENTS.md 규약에 따라 **최대 3회**까지만 시도한다.

> [!note] 프로젝트 타입
> QA 대상은 **Standard / Course / Workshop** 3가지 프로젝트 타입을 모두 포함한다. 경로 패턴은 타입별로 다르다 (Standard: `projects/<project>/v1.0/html/`, Course/Workshop: `projects/<project>/<module-id>/html/`). 전체 스키마는 [[data-contract]] 참조.

## 0. Brand mode routing

QA reads `brand_mode` from `content.md` frontmatter (default: `redhat`):

| brand_mode | Brand checks | Theme palette source |
|---|---|---|
| `redhat` (default) | Run `checklists/redhat-brand.md` (Red Hat: #ee0000, Noto Sans KR) | `themes/redhat-*.md` |
| `generic` | Skip `redhat-brand.md`. Run generic-theme palette/typography verification per selected theme. | `themes/{academic-paper,modern-minimal,editorial-dark,neon-terminal,paper-press}.md` |

Pre-build check pseudo:

```bash
BRAND_MODE=$(yq '.brand_mode // "redhat"' content.md)
if [ "$BRAND_MODE" = "redhat" ]; then
  run_checklist redhat-brand.md
else
  run_checklist generic-theme.md  # verifies selected theme's own palette
fi
```

> [!important] Universal vs brand-specific
> Auto-fix 3-attempt limit, overflow check (720pt×405pt), font fallback verification은 **brand_mode와 무관하게 항상** 실행. Red Hat red(`#ee0000`)·Noto Sans KR 강제는 `brand_mode=redhat`일 때만.

## 1. Auto-Fix 정책 (AGENTS.md 준수)

> [!important] 3회 제한
> AGENTS.md에서 정의한 auto-fix limit를 따른다. **3 attempts** 초과 시 자동 수정 중단, 사용자에게 보고.

### 1.1 흐름

```mermaid
flowchart LR
  A[QA 실행] --> B{Pass?}
  B -->|Yes| Z[완료]
  B -->|No| C[Attempt N]
  C --> D[Auto-fix 시도]
  D --> E{N < 3?}
  E -->|Yes| A
  E -->|No| F[사용자 보고: 실패 + 마지막 진단]
```

### 1.2 보고 형식 (3회 실패 시)

```markdown
## QA 실패 보고

- 시도 횟수: 3/3
- 마지막 오류: <category>
- 영향 슬라이드: slide-04, slide-12
- 진단:
  - <grep 결과 요약>
  - <playwright 스크린샷 경로>
- 권장 조치:
  - <사용자 수동 개입 필요 사항>
```

## 2. Pre-Build Checks (HTML 단계)

빌드 전 HTML 산출물에 대해 수행. 모두 **agent-executable**.

### 2.1 Overflow Check (playwright)

슬라이드 콘텐츠가 `720pt × 405pt` 캔버스 경계를 넘는지 검사.

```javascript
// playwright pseudo-code (Agent 실행)
for (const slidePath of htmlFiles) {
  await page.goto(`file://${slidePath}`);
  const overflow = await page.evaluate(() => {
    return [...document.querySelectorAll('*')].filter(el => {
      return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
    }).map(el => el.tagName + (el.id ? '#'+el.id : ''));
  });
  if (overflow.length) report({ slide: slidePath, issue: 'overflow', elements: overflow });
}
```

### 2.2 Font Check (grep)

Canonical font stack(`Noto Sans KR` primary, `Pretendard` fallback) 사용 여부.

```bash
# Standard: projects/<project>/v*/html/*.html
# Course/Workshop: projects/<project>/<module-id>/html/*.html
grep -L "Noto Sans KR" projects/*/v*/html/*.html
# 결과가 비어있어야 통과
```

### 2.3 Padding Check (grep + playwright)

슬라이드 최소 padding 준수.

```bash
# 의심 패턴: padding이 너무 작거나 누락
grep -nE "padding:\s*([0-9]|1[0-9])px" projects/*/v*/html/*.html
```

### 2.4 Image Paths Check (bash)

`<img src>`가 실제 파일을 가리키는지, placeholder 잔존 여부.

```bash
PROJECT_DIR="projects/<project>/<version>"
# placeholder 잔존 (fallback 주석 제외)
grep -nE "!\[placeholder:" "$PROJECT_DIR"/content.md \
  | grep -v "^.*<!--" && echo "FAIL: unresolved placeholder"

# 깨진 이미지 경로
for img in $(grep -oE 'src="[^"]+\.(png|jpg|svg)"' "$PROJECT_DIR"/html/*.html | sed 's/src="//;s/"$//'); do
  test -f "$PROJECT_DIR/html/$img" || echo "MISSING: $img"
done
```

### 2.5 Brand Color Check (grep) — `brand_mode=redhat` 전용

`brand_mode=redhat`일 때만 수행. `generic` 모드는 §0 라우팅에 따라 generic-theme 팔레트 검증으로 대체.

```bash
BRAND_MODE=$(yq '.brand_mode // "redhat"' content.md)
if [ "$BRAND_MODE" != "redhat" ]; then
  echo "SKIP brand color check: brand_mode=$BRAND_MODE"
else
  grep -L "#ee0000\|#EE0000" projects/*/v*/html/*.html \
    && echo "FAIL: brand color missing"

  # 잘못된 빨강 사용
  grep -nE "#(ff|cc)0000" projects/*/v*/html/*.html \
    && echo "FAIL: non-brand red detected"
fi
```

## 3. Post-Build Checks (PPTX 단계)

`npm run build` 산출물 `slides.pptx`에 대해 수행.

### 3.1 Text Editability Spot Check

PowerPoint에서 텍스트가 **편집 가능한 native text**인지 (이미지로 flatten되지 않았는지) 확인.

**Agent-executable 방법**: pptx 내부 XML 검사

```bash
PPTX="projects/<project>/<version>/slides.pptx"
WORK=$(mktemp -d)
unzip -q "$PPTX" -d "$WORK"

# 슬라이드별 텍스트 노드 존재 확인
for slide in "$WORK"/ppt/slides/slide*.xml; do
  text_count=$(grep -c "<a:t>" "$slide")
  if [ "$text_count" -lt 1 ]; then
    echo "FAIL: $slide has no editable text (possible image flatten)"
  fi
done

rm -rf "$WORK"
```

**Manual spot check (보조)**: 사용자에게 1~2개 슬라이드를 PowerPoint에서 열어 텍스트 선택 가능 여부 확인 요청.

### 3.2 Slide Count Check

```bash
unzip -l "$PPTX" | grep -c "ppt/slides/slide.*\.xml"
# expected count와 비교
```

### 3.3 Asset Embed Check

이미지가 `ppt/media/`에 포함되었는지.

```bash
unzip -l "$PPTX" | grep "ppt/media/" \
  || echo "WARN: no embedded media"
```

## 4. QA 실행 순서

```yaml
sequence:
  - id: pre-build
    parallel:
      - overflow_check (playwright)
      - font_check (grep)
      - padding_check (grep+playwright)
      - image_paths_check (bash)
      - brand_color_check (grep)
    on_fail: auto-fix (max 3 attempts)
  - id: build
    cmd: "npm run build"
    requires_approval: true
  - id: post-build
    parallel:
      - text_editability_check (unzip+grep)
      - slide_count_check (unzip)
      - asset_embed_check (unzip)
    on_fail: auto-fix (max 3 attempts)
  - id: report
    on_3_failures: report-to-user
```

## 5. Auto-Fix 매핑

| 검사 항목 | Auto-fix 동작 |
|----------|--------------|
| Overflow | font-size 5% 축소, padding 조정, content 분할 제안 |
| Font missing | `<style>`에 fallback chain 주입 |
| Padding too small | slide padding을 theme 기본값으로 복원 |
| Image path broken | placeholder fallback 적용 또는 사용자 확인 |
| Brand color missing | 가장 가까운 accent 위치에 `#ee0000` 주입 |
| Non-brand red | `#ee0000`으로 일괄 치환 |
| Text flatten | HTML → PPTX 재변환 (engine 우회 금지) |

## 6. Failure Reporting Procedure

3회 시도 후에도 실패하면:

1. **즉시 중단**: 4번째 시도 금지
2. **진단 수집**:
   - 각 시도의 fix 내용·결과 로그
   - 마지막 playwright 스크린샷 (`/tmp/qa-failure-<slide>.png`)
   - grep 출력
3. **사용자 보고**: 위 §1.2 형식으로 출력
4. **상태 기록**: `projects/<project>/<version>/qa-report.md`에 저장
5. **대기**: 사용자 지시 없이 추가 수정 시도 금지

## 7. 체크리스트

- [ ] Pre-build 5개 체크 모두 통과 (overflow, font, padding, image paths, brand colors)
- [ ] Post-build 3개 체크 통과 (text editability, slide count, asset embed)
- [ ] Auto-fix 시도 횟수 ≤ 3
- [ ] 실패 시 사용자 보고 완료 (`qa-report.md` 작성)
- [ ] 모든 체크가 agent-executable (manual-only 항목 없음)

## 8. Anti-Patterns

- ❌ Manual-only QA (반드시 자동 검증 가능해야 함)
- ❌ Auto-fix 4회 이상 시도
- ❌ engine/html2pptx.js를 수정해서 텍스트 flatten 우회
- ❌ 사용자 보고 없이 silent fail
- ❌ pre-build 통과 없이 build 실행
