---
name: redhat-slide
description: Root entrypoint for the Red Hat-branded slide deck skill bundle. Routes the agent to the right sub-skill (authoring, markdown→deck, image prompts, theme, QA, project bridge) for producing brand-compliant 720×405pt PPTX-editable decks via this repo's built-in engine.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - router
---

# redhat-slide (root skill)

OpenCode-compatible router skill for producing **Red Hat-branded** presentation decks.

## Trigger Conditions

Load this skill when the user request matches any of:

- "make / create / generate a Red Hat slide deck / presentation / PPTX"
- "convert this Markdown / Obsidian note into a Red Hat deck"
- "design a slide in Red Hat brand", "Red Hat hero slide", "Red Hat title slide"
- "Red Hat brand check / QA" on an existing deck
- any work that targets this `redhat-slide-skill` repo (decks, templates, themes, engine usage)
- explicit mention of `redhat-slide-skill` or `redhat-slide`

Do **NOT** auto-load on generic slide/PPTX questions unrelated to Red Hat branding — defer to generic skills (e.g. `slide`, `create-slide-from-markdown`) instead.

## Source-of-Truth Declaration

> [!important] Source of truth
> This **`redhat-slide-skill`** repository is **self-contained and canonical**. It owns:
>
> - The slide engine (`engine/html2pptx.js`, `engine/resources-loader.js`)
> - Scripts (`scripts/{build,init,module,version,list,gallery,...}.js`)
> - Theme tokens (`themes/*.md` agent-facing briefs + `redhat/theme.css` runtime tokens)
> - Patterns library (`patterns/`)
> - Red Hat assets (`redhat/icons/`, `redhat/logos/`, `redhat/templates/`)
> - All deck projects (`projects/`)
> - Agent instructions, prompts, checklists (this skill bundle)
>
> The upstream **`master-of-slide`** project is **reference only** — we borrow ideas (taxonomy, theme/placeholder structure, Korean handling, QA philosophy, animation policy) but do **not** copy its files, nor do we mirror its directory layout 1:1.
>
> Historical note: this repo was forked from `redhat-slide-team` (now archived). All engine/scripts/assets/projects were migrated on 2026-05-25.

## Code/Asset ownership

- `engine/html2pptx.js` — core converter. **Never** modify without coordinated review.
- `scripts/*.js` — workflow entry points. Modify with care; covered by `verify-all-decks.sh`.
- `patterns/`, `redhat/icons/`, `redhat/theme.css` — visual library. Additive changes preferred.
- This skill bundle (`SKILL.md`, `skills/`, `docs/`, `checklists/`, `templates/`, `prompts/`, `examples/`) — agent instructions; the engine **must not** be bypassed by directly authoring `.pptx` binaries.

## Routing Logic → Sub-skills

After loading this root skill, dispatch to the appropriate sub-skill(s):

| Trigger | Route to |
|---------|----------|
| User provides a `.md` or Obsidian note and asks for a deck | `redhat-slide-from-markdown` → then `redhat-slide-authoring` → `redhat-slide-qa` |
| User asks to design / polish a single slide layout | `redhat-slide-authoring` |
| User asks for hero / cover / illustration art for a slide | `redhat-slide-image-prompts` |
| User asks about colors, fonts, spacing, dark/light variant | `redhat-slide-theme` |
| User asks "is this on-brand?" / "check editability" / "QA this deck" | `redhat-slide-qa` |
| User asks to render a deck to PPTX or run any `npm run` workflow | `redhat-slide-project-bridge` |

### Six sub-skills (Phase 1)

1. `skills/redhat-slide-authoring/` — file contract, 720×405 layout grid, type scale, palette, editability rules.
2. `skills/redhat-slide-from-markdown/` — Markdown/Obsidian → HTML slide deck conversion.
3. `skills/redhat-slide-image-prompts/` — brand-safe AI image prompt recipes.
4. `skills/redhat-slide-theme/` — theme tokens (color, font, spacing) and variant selection.
5. `skills/redhat-slide-qa/` — brand + editability + a11y + Korean text checks.
6. `skills/redhat-slide-project-bridge/` — how to use the engine/scripts in this repo (`npm run init/build/module/version/gallery`, project paths, conventions).

Always prefer composing sub-skills sequentially over re-implementing their logic at this level.

## Brand Mode Routing

The `brand_mode` field in `content.md` frontmatter is the primary routing input for theme selection:

| `brand_mode` | Use case | Available themes |
|---|---|---|
| `redhat` (default) | Red Hat 고객 engagement, 공식 자료 | `redhat-enterprise`, `redhat-modern-dark`, `redhat-workshop` |
| `generic` | 일반 강의, 외부 발표, 개인 자료 | `academic-paper`, `modern-minimal`, `editorial-dark`, `neon-terminal`, `paper-press` |

If `brand_mode` is omitted, default to `redhat` (backward compatibility with existing decks).

Example frontmatter:

```yaml
brand_mode: generic
theme: academic-paper
```

Total 8 themes (3 Red Hat + 5 generic). The selected theme governs palette, font, and visual tokens; canvas size and PPTX editability remain constant across all modes.

## Hard Constraints

**Universal (all `brand_mode` values):**

- Slide size: **720pt × 405pt** (16:9).
- Backgrounds: **solid colors only** (no gradients/photographic full-bleed backgrounds).
- PPTX **editability** is mandatory: text must remain native (no rasterized text), shapes native, fonts embedded/declared.
- Animations: **preview-only** + **keyframe PPTX fallback** in Phase 1. No JS runtime animation in the exported PPTX.
- Web UI polish is **out of scope** for Phase 1 → see `backlog.md`.

**When `brand_mode: redhat`:**

- Font: **Noto Sans KR** (must handle Korean text correctly).
- Red Hat brand palette and typography enforced by `redhat-slide-qa`.

**When `brand_mode: generic`:**

- Palette and font come from the selected generic theme (`academic-paper`, `modern-minimal`, `editorial-dark`, `neon-terminal`, `paper-press`).
- Red Hat brand QA gates are bypassed; generic theme tokens are the source of truth for visual style.

## Output Expectation

When this router fires, the agent should:

1. Confirm which sub-skill(s) it will load and in what order.
2. Load them and follow their instructions.
3. Before finalizing, always run `redhat-slide-qa` checks.
4. Produce artifacts under `projects/<deck-id>/v*/` via `redhat-slide-project-bridge` (`npm run build -- <deck-id>`).
