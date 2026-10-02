---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - checklist
  - pptx
  - editability
---

# PPTX Editability Checklist

생성된 .pptx가 PowerPoint/Keynote에서 정상적으로 열리고 텍스트 편집이 가능한지 점검.

> [!danger] Editability is a hard requirement
> 텍스트를 bitmap으로 flatten 하는 export는 금지. 고객이 슬라이드를 열어서 오타를 못 고치는 결과물은 fail.

## Items

- [ ] No bitmap/raster flatten of text: 모든 텍스트는 PPTX `<a:t>` 요소로 들어간다. text를 이미지로 flatten 하지 않는다
- [ ] Text objects are ungroupable / editable in PowerPoint: 텍스트 박스가 group lock 없이 선택/편집 가능해야 한다 (PPTX `<p:sp>` shape로 노출)
- [ ] Font fallback declared: 출력 HTML과 PPTX theme에 `Noto Sans KR` 폰트 패밀리가 명시되어 있다
- [ ] No gradient backgrounds: 슬라이드/마스터 배경에 `<a:gradFill>` 요소가 없다
- [ ] Solid background colors only: 배경은 `<a:solidFill>` 만 사용한다
- [ ] Canvas 720×405pt respected: PPTX presentation.xml의 `sldSz` cx/cy가 720pt(9144000 EMU) × 405pt(5143500 EMU)에 매칭된다
- [ ] No embedded fonts as binary blobs: theme1.xml 에 외부 폰트 reference만 사용, raw font 바이너리 임베드 금지
- [ ] Images have alt text: 모든 `<p:pic>` 요소에 `<p:nvPicPr><p:cNvPr descr="..."/>` alt가 채워진다

## Auto-check Hints

```bash
# unzip 후 검사
unzip -o out.pptx -d _pptx
grep -r "gradFill" _pptx/ppt/slides/ && echo "FAIL: gradient found"
grep -r "<a:t>" _pptx/ppt/slides/ | wc -l   # text run count > 0
# bitmap flatten 감지: 슬라이드 안에 텍스트가 0개고 이미지만 있으면 의심
```
