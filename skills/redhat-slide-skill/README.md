---
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - presentation
  - scaffold
---

# redhat-slide-skill

OpenCode agent skill bundle for producing **Red Hat-branded** presentation decks. Self-contained: ships its own HTML→editable PPTX engine, scripts, themes, patterns, Red Hat assets, and deck projects.

## Purpose

This skill bundle teaches a coding agent how to:

1. Author slide decks that comply with **Red Hat brand**, layout, and editability rules.
2. Convert Markdown / Obsidian notes into 720pt × 405pt HTML slides ready for PPTX export.
3. Generate brand-safe imagery prompts and theme tokens (palette, type, spacing).
4. Run QA gates (brand check, editability check, accessibility, Korean text rendering).
5. Bridge the agent workflow with the engine + scripts (`npm run build/init/module/version/gallery`).

## Source of Truth

> [!important] Source-of-truth declaration
> This **`redhat-slide-skill`** repository is **self-contained and canonical**.
> Engine (`engine/`), scripts (`scripts/`), patterns (`patterns/`), Red Hat assets (`redhat/`), gallery Web UI (`gallery/`), deck projects (`projects/`), and the skill bundle itself all live in this one repo.
>
> Historical note: this repo was forked from the now-archived `redhat-slide-team` on 2026-05-25. See [DEPRECATED.md](https://github.com/dangtong76/redhat-slide-agent/blob/main/DEPRECATED.md) in the old repo for the migration record.

## Master-of-Slide: Reference Only

The upstream **`master-of-slide`** project is treated as a **reference only**.

We borrow concepts (taxonomy, theme/placeholder structure, Korean handling, QA philosophy, animation policy ideas) but **do not copy** any file from it. All concrete artifacts in this bundle are authored fresh for Red Hat constraints.

## Folder Structure

```
redhat-slide-skill/
├── README.md                  ← this file
├── SKILL.md                   ← OpenCode entrypoint / router
├── backlog.md                 ← Phase 2 / Phase 3 candidates
├── skills/                    ← sub-skills, each with its own SKILL.md
│   ├── redhat-slide-authoring/        layout, type, palette, file contract
│   ├── redhat-slide-from-markdown/    .md / Obsidian note → HTML slide deck
│   ├── redhat-slide-image-prompts/    brand-safe AI image prompt recipes
│   ├── redhat-slide-theme/            theme tokens (color, font, spacing)
│   ├── redhat-slide-qa/               brand + editability + a11y checks
│   └── redhat-slide-project-bridge/   how to invoke engine/scripts (npm run …)
├── templates/                 ← reusable HTML / partial slide templates
├── themes/                    ← Red Hat theme variants (light/dark/accent)
├── prompts/                   ← LLM prompt snippets shared across skills
├── checklists/                ← QA checklists, brand-review checklist
├── docs/                      ← deeper references, design rationales
└── examples/                  ← worked examples / mini sample decks
```

### What each sub-dir is for

| Sub-dir | Purpose |
|---------|---------|
| `skills/` | Loadable OpenCode skills. Each child has its own `SKILL.md` and is dispatched from the root router. |
| `templates/` | HTML slide partials (hero, two-column, code, quote, etc.) that the authoring skill stitches together. |
| `themes/` | Theme JSON/CSS variable bundles encoding Red Hat color, type, spacing. |
| `prompts/` | Reusable prompt fragments (system prompts, style guides) shared between skills. |
| `checklists/` | Human/agent-readable checklists run by `redhat-slide-qa`. |
| `docs/` | Long-form design notes, decision logs, references to `master-of-slide` ideas. |
| `examples/` | Small end-to-end examples agents can read as few-shot inspiration. |

## Brand Modes

이 skill은 두 가지 brand 모드를 지원합니다.

| Mode | 용도 | 테마 |
|---|---|---|
| `redhat` (default) | Red Hat 고객 engagement, 공식 자료 | `redhat-enterprise`, `redhat-modern-dark`, `redhat-workshop` |
| `generic` | 일반 강의, 외부 발표, 개인 자료 | `academic-paper`, `modern-minimal`, `editorial-dark`, `neon-terminal`, `paper-press` |

`content.md` frontmatter에서 선택:

```yaml
brand_mode: generic
theme: academic-paper
```

frontmatter에서 `brand_mode`를 생략하면 `redhat`이 default (backward compat). Canvas (720pt × 405pt), solid background, PPTX editability 같은 universal 제약은 두 모드 모두 동일하게 적용됩니다. `redhat` 모드는 Red Hat 브랜드 QA gate를 통과해야 하고, `generic` 모드는 선택한 generic theme의 token이 visual style의 source of truth가 됩니다.

## Usage Flow

1. Agent receives a request like "make a Red Hat-style deck from this Markdown".
2. `SKILL.md` (this bundle's entrypoint) routes the agent to the relevant sub-skill(s):
   - usually `redhat-slide-from-markdown` first
   - then `redhat-slide-authoring` for layout polish
   - `redhat-slide-image-prompts` for hero art
   - `redhat-slide-qa` before finalizing
   - `redhat-slide-project-bridge` to invoke `npm run build -- <deck-id>` and place output under `projects/<deck-id>/v*/`
3. Final HTML is rendered to PPTX via `engine/html2pptx.js` (in this repo) — **modify the engine only with coordinated review**.

## Hard Constraints (inherited)

- Slide size: **720pt × 405pt**, font: **Noto Sans KR**, **solid backgrounds only**.
- PPTX must remain **editable** (no rasterized text, native shapes/text frames).
- Animations: **preview-only** + **keyframe PPTX fallback** in Phase 1.
- Web UI polish is a **Phase 2 backlog** item — see `backlog.md`.

## Phase 1 Scope

Phase 1 delivers the six skills above, the QA checklists, and the project bridge. Anything else (rich web UI, advanced animations, multi-locale themes) is deferred to `backlog.md`.
