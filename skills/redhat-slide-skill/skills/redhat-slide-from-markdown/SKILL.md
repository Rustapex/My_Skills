---
name: redhat-slide-from-markdown
description: Converts a Markdown or Obsidian note into a deck `content.md` plus per-slide HTML scaffolds. Handles frontmatter (tags, status, owner), wikilinks, callouts, image embeds, and Korean (한글) typography rules. Delegates building to redhat-slide-project-bridge - never runs npm itself.
created: 2026-05-25
tags:
  - skill
  - redhat-slide
  - markdown
---

# redhat-slide-from-markdown

Primary entrypoint for turning a Markdown / Obsidian note into a Red Hat-branded deck source. This is the most-called skill in the bundle - most user requests start here.

## When to load

- "Turn this note into a Red Hat deck"
- "Generate a deck from `<path>.md`"
- "Convert my Obsidian note to slides"
- User pastes Markdown and asks for a Red Hat slide deck
- An existing `content.md` needs re-sync from an updated source note

Do **not** load this for direct HTML edits (use `redhat-slide-authoring`) or for build/CLI (use `redhat-slide-project-bridge`).

## Output: `content.md`

This skill produces (or updates) a single file:

```
projects/<name>/<version>/content.md
```

`content.md` is the canonical slide source. It is the contract between this skill and `redhat-slide-authoring`. Do **not** rename it, split it, or change its schema - the schema is defined in `README.md`.

### Frontmatter

`content.md` always carries YAML frontmatter with at least:

```yaml
---
title: <deck title>
owner: <author name or handle>
status: draft | review | published
tags:
  - redhat-slide
  - <topic tags carried from source note>
created: YYYY-MM-DD
source: <relative path to the original .md if any>
---
```

Mapping rules from the source note's frontmatter:

| Source field | content.md field | Behavior |
|---|---|---|
| `tags` | `tags` | Merge; deduplicate; always append `redhat-slide` |
| `status` | `status` | Carry through; default to `draft` if missing |
| `owner` / `author` | `owner` | Prefer `owner`; fall back to `author`; ask the user if neither exists |
| `aliases` | dropped | Not used by the deck pipeline |

Never invent owner or status. If the source note omits them and the user did not supply them, ask once before writing the file.

## Heading → slide mapping

The `content.md` body uses the this repo heading convention:

```markdown
## Slide N: <slide title>

<body content for slide N>

> [!note] Speaker
> <speaker notes for slide N>
```

Rules:

- Each `## Slide N: ...` heading creates exactly one slide.
- `N` is sequential starting at 1. Renumber on every regeneration.
- Source `#` H1 becomes deck title in frontmatter, **not** a slide.
- Source `##` H2 becomes a slide title.
- Source `###` H3 becomes a section break inside the current slide (rendered as a sub-heading), not a new slide.
- Source `####` and deeper are flattened into bullets.

Cap each slide body at ~5 bullets or one diagram. If a single source `##` block produces more, split into `## Slide N: <title> (1/2)`, `## Slide N+1: <title> (2/2)`.

## Wikilink and callout handling

### Wikilinks

- `[[Other Note]]` → render the link target's title as plain text inside the slide; record the target in speaker notes as `참고: [[Other Note]]`.
- `[[Other Note|Display]]` → use `Display` on the slide; keep the full wikilink in speaker notes.
- `[[Note#Heading]]` → use `Heading` as the slide bullet text; full reference in speaker notes.
- Never produce clickable wikilinks in the slide HTML. PPTX cannot resolve them.

### Callouts

| Source callout | Behavior in content.md |
|---|---|
| `> [!note]` | Become a body bullet on the current slide |
| `> [!important]` | Highlighted callout block in body (use theme accent) |
| `> [!warning]` / `> [!danger]` | Warning block; force solid red surface from theme |
| `> [!tip]` | Tip block; theme accent |
| `> [!quote]` | Quote block; keep attribution line |
| `> [!note] Speaker` (custom) | Move verbatim into the slide's speaker-notes block |

When a callout would push the body past 5 bullets, split the slide instead of shrinking the type.

## Image embeds → placeholders

Source notes contain image references like `![[diagram.png]]` or `![alt](path/diagram.png)`. This skill does **not** download, copy, or generate the image. Instead it writes a placeholder line so `redhat-slide-image-prompts` can fill it in later:

```
![placeholder: <stable-id>] hint: <short description of what the image must show>
```

Rules:

- `<stable-id>` is a slug derived from the original filename or alt text. Stable across regenerations so prompts can be cached.
- `hint:` text is a one-sentence description of the visual intent. Prefer the source alt text; fall back to surrounding context.
- One placeholder per image. Do not merge multiple embeds into one placeholder.
- Never inline base64 or external URLs. The placeholder is the only allowed form.

After the deck source is ready, the user (or an orchestrator) loads `redhat-slide-image-prompts` to resolve placeholders into real prompts.

## Korean / 한글 typography

Source notes are usually mixed Korean + English. This skill applies the project's Korean typography rules automatically. You do not ask the user to confirm them. Rules (full version in `themes/korean-typography.md`):

- Slide HTML uses font stack: `"Noto Sans KR", "Pretendard", system-ui, sans-serif`
- All text containers carry `word-break: keep-all; overflow-wrap: anywhere;`
- 한글 paragraph line-height ≥ 1.4, title line-height ≥ 1.2
- No letter-spacing applied to 한글
- Quotation marks normalized: `"..."` → `"..."`, `'...'` → `'...'` when surrounding text is Korean
- Mixed 한글 + Latin: prefer space between scripts, e.g. `OpenShift 4.18 출시`, not `OpenShift4.18출시`

These rules are baked into the generated HTML and CSS. The source Markdown is left untouched aside from placeholder substitution.

## Build delegation

This skill **never** runs `npm run build`, `npm run init`, or any other this repo command. After writing `content.md`:

1. Tell the user the deck source is ready.
2. Suggest loading `redhat-slide-project-bridge` to run the build.
3. If the user asks to build immediately, hand off the request - do not shell out from this skill.

This boundary keeps content generation reproducible and isolates side effects in the bridge skill.

## Workflow

1. Read the source `.md` and its frontmatter.
2. If `projects/<name>/<version>/` does not exist, ask the user for `<name>` and `<version>`, or delegate init to `redhat-slide-project-bridge`.
3. Build the `content.md` frontmatter per the mapping table.
4. Walk the source headings and emit `## Slide N: ...` blocks per the rules above.
5. Convert wikilinks and callouts inline.
6. Replace every image embed with a `![placeholder: ...]` line.
7. Write `content.md`.
8. Report: how many slides, how many placeholders, any owner/status questions for the user.
9. Suggest the next skill: `redhat-slide-authoring` (per-slide HTML), `redhat-slide-image-prompts` (resolve placeholders), or `redhat-slide-project-bridge` (build).

## Hard rules

- **Never** call `npm run build` or any CLI from this skill. Delegate to `redhat-slide-project-bridge`.
- **Never** alter the `content.md` schema documented in `README.md`.
- **Never** introduce a React slide model.
- **Never** wholesale-copy the open-slide `create-slide-from-markdown` SKILL.md - this skill has its own contract.
- **Never** download or inline images. Always emit a placeholder.
- Auto-fix attempts capped at **3** per regeneration (project `AGENTS.md` rule). After 3 failures, escalate.
