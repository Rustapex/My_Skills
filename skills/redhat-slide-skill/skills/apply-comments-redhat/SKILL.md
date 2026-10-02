---
name: apply-comments-redhat
description: Apply pending `@slide-comment` markers written by the Red Hat slide gallery comment overlay. Use when the user asks to "apply comments", "apply slide comments", "process the comments on slide X", or references markers inside `projects/*/.../html/slide*.html`.
---

# Apply Red Hat slide comments

The Red Hat gallery comment overlay (Comment Mode in the modal) lets the user click any element on a rendered slide and attach a textual comment (e.g. *"빨갛게"*, *"폰트 키워"*, *"가운데 정렬"*). Each comment is persisted as an HTML comment marker inside the target slide file.

Your job: read those markers, perform the described edits, and delete the markers.

> [!important] Brand constraints
> Before making any edit, consult **`redhat-slide-authoring`** for canvas (720×405pt), typography (Noto Sans KR), spacing (22pt outer / 25pt inner padding), and palette (#ee0000 Red Hat Red only). A comment like *"빨갛게"* must resolve to `#ee0000`, not arbitrary red. Never modify `engine/html2pptx.js` or `patterns/pattern-index.json`.

## Marker format

```html
<!-- @slide-comment id="c-<8hex>" ts="<ISO>" text="<base64url(JSON)>" -->
```

- Sits as the **first child inside** the HTML element it refers to (between the opening tag's `>` and the first content).
- `text` is base64url-encoded JSON: `{"note": "<자연어 코멘트>"}`.
- **Detection regex** (authoritative — use exactly this):

  ```
  /<!--\s*@slide-comment\s+id="(c-[a-f0-9]+)"\s+ts="([^"]+)"\s+text="([A-Za-z0-9_\-]+={0,2})"\s*-->/g
  ```

## Procedure

1. **Identify the target slide(s).**
   - If the user names one (`digital-daily/finance-harness-engineering`, a specific slide file, etc.), work on that one file.
   - If they say "all" or don't specify, scan `projects/*/v*/html/slide*.html` and `projects/*/*/v*/html/slide*.html`. Process one file at a time.
   - Always **skip** `*.backup.html` files.

2. **Read the file and find all markers.**
   - Run the regex above against the whole file.
   - For each match, base64url-decode `text` and `JSON.parse` to get `{ note }`.
   - Record each hit as `{ id, lineIndex, indent, note }`.
   - If there are no markers, tell the user and stop.

3. **Understand each comment in context.**
   - The targeted element is the **enclosing** element whose body the marker lives in. Read upward from the marker line until you reach the unclosed opening tag — that element is the target.
   - For self-closing tags or text nodes referenced by the comment, use the `note` text to disambiguate.
   - Read enough surrounding code (parent, siblings, inline styles, classes, `<style>` block) to apply the change faithfully.
   - If `note` is ambiguous, apply the smallest reasonable interpretation and note the assumption.

4. **Apply edits in reverse line order.**
   - Sort markers by descending `lineIndex` and process one at a time using the `Edit` tool.
   - Top-down processing invalidates line numbers as the file shrinks/grows.

5. **Translate common Korean comments to Red Hat brand-conformant edits:**

   | 코멘트 패턴 | 해석 |
   |---|---|
   | "빨갛게" / "빨강" | `color` 또는 `background: #ee0000` (Red Hat Red 고정) |
   | "검정" / "까맣게" | `#000000` 또는 `#151515` |
   | "회색" | `#4d4d4d` (secondary) 또는 `#e0e0e0` (border) |
   | "크게" / "폰트 키워" | `font-size`를 한 단계 위로 (예: 18pt → 24pt → 32pt) |
   | "작게" | 반대 |
   | "가운데" / "센터" | `text-align: center` 또는 flexbox justify-content: center |
   | "왼쪽" / "오른쪽" | text-align 또는 flex 정렬 |
   | "굵게" | `font-weight: 700` |
   | "강조" | Red Hat Red 또는 굵게 적용 |
   | "지워" / "삭제" | 해당 요소 삭제 (단 캔버스 contract 안에서) |
   | "옮겨" / "위로" / "아래로" | grid/flex 위치 또는 order 조정 |

6. **Remove each marker after applying its edit.**
   - Delete the entire marker comment line.
   - Preserve indentation of surrounding HTML.
   - **Never** leave a marker behind.

7. **Verify.**
   - Re-read the file: confirm zero remaining `@slide-comment` markers.
   - Confirm no broken HTML (mismatched tags).
   - Confirm brand check: still uses Noto Sans KR font stack, Red Hat Red `#ee0000`, 720×405pt canvas, 22pt outer / 25pt inner padding.
   - If a placeholder image needs regeneration, note it but do not modify the asset.

8. **Report.**
   - Summarize: `N applied, 0 remaining` plus one line per change (`slide-file:line — note → action`).
   - If any markers were ambiguous, list the assumptions made.

## Helpers

### base64url decode (Node.js / Bun)

```js
function decode(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf-8'));
}
```

### Find slides with pending comments

```bash
grep -rln '@slide-comment' projects/ --include='*.html' | grep -v '\.backup\.html'
```

## Anti-patterns

- ❌ Leaving even one marker behind after applying.
- ❌ Using arbitrary red (`#ff0000`, `#cc0000`) instead of Red Hat Red `#ee0000`.
- ❌ Changing font family away from Noto Sans KR stack.
- ❌ Breaking canvas size (720×405pt) or padding contract.
- ❌ Editing `engine/html2pptx.js` or `patterns/pattern-index.json`.
- ❌ Processing markers top-down (line numbers shift).
- ❌ Wholesale-reformatting the file beyond the requested edits.

## Output convention

After processing each slide, report exactly:

```
✓ <relative/path/to/slide.html>: N applied, 0 remaining
  - line 42: "빨갛게" → .title color #ee0000
  - line 78: "폰트 키워" → .body font-size 18pt → 24pt
```

Empty file → `(no markers)`. Failure → list the marker IDs that could not be applied.
