---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - checklist
  - brand
---

# Red Hat Brand Checklist

Red Hat 브랜드 가이드 준수 점검. 색·폰트·아이콘·푸터를 자동 검증.

> [!important] Gate: brand_mode = redhat
> This checklist applies ONLY when `content.md` frontmatter has `brand_mode: redhat` (or omits it — default is redhat for backward compat).
> When `brand_mode: generic`, **skip this entire checklist**.
> Generic decks use their selected generic theme's own palette/typography (see `skills/redhat-slide-theme/SKILL.md`).

### Gate bypass check (agent-executable)

체크리스트 시작 전 반드시 실행. `generic` 모드면 즉시 종료.

```bash
BRAND_MODE=$(grep -E "^brand_mode:" content.md | awk '{print $2}')
if [ "$BRAND_MODE" = "generic" ]; then
  echo "SKIP: generic mode, redhat-brand checklist not applicable"
  exit 0
fi
# brand_mode가 비어있거나 "redhat"이면 아래 항목 진행 (backward compat)
```

> [!important] Brand color is exact
> Red Hat Red 는 `#ee0000` 이다. `#ff0000`, `#cc0000`, `#e00` 등 근사값은 모두 fail.
> (아래 모든 항목은 위 gate를 통과한 경우에만 적용)

## Items (brand_mode=redhat 전용)

- [ ] Primary color `#ee0000` used: 테마/CSS/PPTX theme1.xml 에 `#ee0000` (또는 `EE0000`)가 존재하고 `#ff0000`, `#cc0000` 등 다른 빨강은 사용되지 않는다
- [ ] Font: Noto Sans KR: 본문 폰트가 `Noto Sans KR` 로 지정되어 있다 (HTML/CSS, PPTX theme 모두)
- [ ] Icons from `redhat/icons/` preferred: 아이콘 reference 가 `redhat/icons/` 경로 안에 있다 (외부 URL/임의 SVG 금지)
- [ ] External icon requires user approval: `redhat/icons/` 외부 아이콘을 쓰려면 frontmatter `external_icon_approved_by: <user>` 필드가 있어야 한다
- [ ] Consistent footer/logo on every slide: 모든 슬라이드 템플릿이 동일한 footer block (`<footer>` 또는 PPTX master placeholder)을 상속하고 Red Hat 로고가 위치/크기 동일하게 들어간다
- [ ] No off-brand secondary colors: 팔레트 외 색상은 테마 문서(`themes/redhat-enterprise.md`, `themes/redhat-modern-dark.md`, `themes/redhat-workshop.md`)의 허용 팔레트에 정의된 값만 사용
- [ ] Logo aspect ratio preserved: Red Hat 로고 이미지의 width/height 비율이 원본과 동일 (스케일만 허용, 왜곡 금지)

## Auto-check Hints

```bash
SKILL_ROOT=/Users/dangtongbyun/Obsidian/dangtong-note/00-System/agents/redhat-slide-skill
THEME_DIR="$SKILL_ROOT/themes"
PROJECT_HTML_GLOB="projects/<project>/<version>/html/*.html"  # Standard: <version>=v1.0, Course/Workshop: <module-id>

# 테마 문서에 브랜드 red 정의 확인
grep -El "#ee0000|EE0000" "$THEME_DIR"/redhat-*.md || echo "FAIL: brand red missing in themes"
grep -iEl "#ff0000|#cc0000" "$THEME_DIR"/redhat-*.md && echo "FAIL: wrong red shade in themes"
grep -El "Noto Sans KR" "$THEME_DIR"/redhat-*.md || echo "FAIL: Noto Sans KR missing in themes"

# 빌드 HTML 산출물에서 외부 아이콘 검출
grep -rE "icon: (https?://|/(?!redhat/icons))" projects/*/v*/html/ projects/*/*/html/ \
  2>/dev/null && echo "FAIL: external icon"
```
