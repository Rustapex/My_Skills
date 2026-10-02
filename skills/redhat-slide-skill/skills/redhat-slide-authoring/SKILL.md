---
name: redhat-slide-authoring
description: Primary entrypoint for authoring Red Hat-branded slide decks. Owns the 720×405pt canvas contract, Noto Sans KR typography, solid-background rule, and title/body/speaker-notes separation. Routes to redhat-slide-theme, redhat-slide-image-prompts, redhat-slide-qa, and redhat-slide-project-bridge for specialized sub-tasks.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - authoring
---

# redhat-slide-authoring

Top-level authoring skill for Red Hat-branded slide decks. Use this whenever you write, edit, or restructure individual slides inside a this repo project.

> [!important] One slide = one message
> Every slide must communicate exactly **one** idea. If a slide carries two messages, split it. If it carries none, delete it.

## When to load

Load this skill when the agent is about to:

- Create or edit a slide file inside `projects/<name>/v1.0/html/` (Standard) or `projects/<name>/<module-id>/html/` (Course/Workshop)
- Translate a `content.md` heading into a concrete slide layout
- Adjust copy, hierarchy, padding, or grid on an existing Red Hat slide
- Decide whether to add hero art, diagram, or supporting visual to a slide
- Review structural problems (overflow, hierarchy, blank-space imbalance) before QA

Do **not** load this for project init, build, or pure brand QA - delegate to sub-skills below.

## Sub-skill routing

This skill is a router. Pick exactly one sub-skill for the work at hand and load it explicitly:

| Sub-skill | Use when |
|---|---|
| `redhat-slide-theme` | Choosing palette, tokens, Red Hat color usage, dark vs light variant, surface treatment |
| `redhat-slide-image-prompts` | Generating image prompts for hero, infographic, diagram, or photo placeholders |
| `redhat-slide-qa` | Brand check, accessibility check, padding audit, pre-publish verification |
| `redhat-slide-project-bridge` | Running `npm run build`, init, list, version bump, or any this repo CLI |

If a request spans two areas, finish authoring first, then hand off to the next sub-skill. Never call build commands from inside this skill.

## Canvas contract (non-negotiable)

| Constraint | Value |
|---|---|
| Canvas size | **720pt × 405pt** (16:9, PowerPoint default) |
| Outer padding | **22pt** safe margin from canvas edge |
| Inner padding | **25pt** between grouped blocks |
| Font family | **Noto Sans KR** (with Pretendard fallback, then system sans) |
| Background | **Solid color only** - no gradients, no photographic backgrounds, no blur |
| Layout | CSS grid or flex - no absolute pixel placement |

Violations of any row above fail brand QA. Do not negotiate them with the user; raise them as blockers.

## Slide anatomy (title / body / speaker notes)

Every slide HTML must separate three layers:

1. **Title** - one line, ≤ 40 Korean chars or ≤ 60 Latin chars. Lives in a dedicated `<header>` or `.slide-title` block at the top of the canvas.
2. **Body** - the one message. Charts, bullets, diagrams, or hero visuals. Maximum 5 bullets, maximum 3 visual elements.
3. **Speaker notes** - delivery script, citations, follow-up Q&A. Stored in a `<aside class="speaker-notes" hidden>` block or in the matching `content.md` `> [!note] Speaker` callout. **Speaker notes never render on the slide canvas** - they only flow through to the PPTX notes pane.

Do not merge speaker notes into the body. Do not put body content in speaker notes.

## Korean typography

Korean (한글) text follows extra rules. The full ruleset lives in `themes/korean-typography.md` - always read it before writing 한글 copy.

Quick essentials:

- Font stack: `"Noto Sans KR", "Pretendard", system-ui, sans-serif`
- `word-break: keep-all` on every text container
- `overflow-wrap: anywhere` for long English tokens mixed in
- Never letter-space 한글 below 0 or above 0.02em
- Line-height ≥ 1.4 for body, ≥ 1.2 for title

## Workflow

1. Read the source `content.md` slide block (see `redhat-slide-from-markdown` if you are still converting Markdown).
2. Confirm the one-message intent. If unclear, ask the user before drafting.
3. Pick a layout pattern from `redhat-slide-skill/templates/` - do not invent new patterns.
4. Write the slide HTML with the three-layer anatomy. Keep title, body, speaker notes in separate DOM blocks.
5. Load `redhat-slide-theme` if you need palette decisions.
6. Load `redhat-slide-image-prompts` if you need to generate or replace a visual.
7. Hand off to `redhat-slide-qa` for brand and accessibility verification.
8. Hand off to `redhat-slide-project-bridge` to build and produce the PPTX.

## Reference, not source

The Master Of Slide `slide-authoring` skill is a **reference only** for the open-slide framework. The Red Hat workflow does not copy its file contract, palette, or typography. When in doubt, this skill wins; do not import open-slide assumptions into Red Hat decks.

## Outputs

- HTML file under `projects/<name>/v1.0/html/slide01-*.html` (Standard) or `projects/<name>/<module-id>/html/slide01-*.html` (Course/Workshop)
- Speaker notes in a `<aside class="speaker-notes" hidden>` block inside that HTML (or mirrored in `content.md`)
- No PPTX produced here - that is `redhat-slide-project-bridge` territory

## Hard rules

- **Never** introduce a React-based slide model. HTML + CSS only.
- **Never** break the `content.md` schema documented in `README.md`.
- **Never** call `npm run build` from this skill. Delegate to `redhat-slide-project-bridge`.
- **Never** wholesale-copy the open-slide `create-slide-from-markdown` SKILL.md.
- Auto-fix attempts are capped at **3** per slide (see project `AGENTS.md`). After 3 failures, escalate to the user.
