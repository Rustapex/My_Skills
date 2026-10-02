---
created: 2026-05-25
tags:
  - backlog
  - web-ui
  - phase-2
  - redhat-slide
  - deferred
---

# Web UI Backlog — Phase 2 / Deferred

Scope: enhancements to this repo's **preview Web UI** (`gallery/server.js`), deferred out of Phase 1. This file is the canonical backlog for Web UI work and the reference for what *not* to do.

> [!important] Status
> All items here are **Phase 2 or later**. They are **deferred**, not scheduled. None of them are part of Phase 1 acceptance criteria. Treat this document as a vision + item list, not an implementation plan.

## 1. Ground rules (MUST NOT)

> [!danger] Hard constraints
> - **MUST NOT** port the Web UI to React, Next.js, Vue, Svelte, Solid, or any SPA framework.
> - **MUST NOT migrate** the `master-of-slide` Web UI codebase into this repo. We borrow *concepts*, not files.
> - **MUST NOT** introduce a frontend build step (no Vite, Webpack, esbuild bundling) for the preview server.
> - **MUST NOT** add npm dependencies that require a build pipeline. Server-side Node deps for `gallery/server.js` are fine.
> - **MUST NOT** break the existing `gallery/server.js` plain-HTML preview contract.
> - React migration is **forbidden** for this surface. If a future need genuinely requires componentisation, open a Phase 3 RFC; do not unilaterally migrate.

## 2. Architecture stance

- **Base**: `gallery/server.js` (existing Node preview server serving the rendered deck HTML).
- **Approach**: **progressive enhancement** on top of the already-rendered deck HTML.
- **Language**: **vanilla JS** + native browser APIs. ES modules over `<script type="module">` are fine. No transpilation.
- **CSS**: plain CSS / CSS variables. Match the deck's existing token system from `themes/`.
- **State**: prefer URL hash, `localStorage`, and DOM data attributes. No global store libraries.
- **DOM**: enhance the existing slide DOM in place; do not re-render from JS.
- **Failure mode**: if JS is disabled or fails, the static preview must still work. This is the test for "progressive enhancement done right."

### Inspiration, not migration

`master-of-slide` ships an authoring UI with three concepts that are useful as **inspiration only**:

- **Inspector panel** — selection-driven property inspector for the current slide / element.
- **Assets panel** — browsable library of images, icons, logos available to the deck.
- **Design panel** — theme tokens, type scale, layout switcher, palette preview.

> [!warning] Reuse rule
> We reuse the **interaction patterns and panel layout vocabulary**, NOT the implementation. **Do not migrate** the React components, state stores, or build config from `master-of-slide`. Rebuild the equivalent affordances as a vanilla-JS overlay against `gallery/server.js`.

## 3. Phase 2 Web UI backlog items

Status legend: `proposed` / `scheduled` / `blocked`. All currently `proposed` unless promoted in a Phase 1 retro.

### W2.1 — Live theme switcher (Inspector-style)

- **Status**: proposed
- **What**: dropdown / segmented control overlay that swaps the active theme JSON (`themes/*.json`) for the current preview without a reload.
- **Inspiration**: master-of-slide Design panel (concept only — do not migrate).
- **Acceptance criteria candidates**:
  - [ ] Implemented as a vanilla-JS overlay loaded by `gallery/server.js`; no framework.
  - [ ] Page works identically with the overlay JS disabled (progressive enhancement).
  - [ ] Switching theme updates CSS variables only; deck DOM is not re-rendered.
  - [ ] Selected theme persists in `localStorage` and via `?theme=` URL param.
  - [ ] Falls back to default theme if the requested theme JSON is missing.

### W2.2 — Layout switcher per slide

- **Status**: proposed
- **What**: per-slide control to cycle through compatible layouts defined in `redhat-slide-authoring` (title, two-column, comparison, etc.) for live preview.
- **Acceptance criteria candidates**:
  - [ ] Driven by slide `data-layout="..."` attributes; vanilla JS only.
  - [ ] Layout choice is non-destructive — original Markdown is not edited.
  - [ ] Does not affect PPTX export (export uses the authored layout, not the previewed one).

### W2.3 — Inspector overlay (selection-driven, read-only)

- **Status**: proposed
- **What**: click any slide element to see its computed token usage — font, size, color token, grid column span. Read-only in Phase 2.
- **Inspiration**: master-of-slide Inspector panel concept.
- **Acceptance criteria candidates**:
  - [ ] Overlay opens via keyboard shortcut and a small toggle button.
  - [ ] Reads from DOM + computed style; does not require build-time metadata.
  - [ ] No write/edit operations in Phase 2 (read-only). Edit is a separate Phase 3 RFC.
  - [ ] Closing the overlay returns the deck to pristine state.

### W2.4 — Assets browser panel

- **Status**: proposed
- **What**: side panel listing images, icons, and logos available under this repo assets, filterable by category.
- **Inspiration**: master-of-slide Assets panel concept (rebuilt vanilla, not migrated).
- **Acceptance criteria candidates**:
  - [ ] Assets list is served by a new read-only endpoint on `gallery/server.js`.
  - [ ] Panel is HTML+CSS-first; JS only enhances filtering and copy-to-clipboard of the asset path.
  - [ ] Works without JS: the same endpoint returns a usable plain HTML listing at `/assets/`.

### W2.5 — Slide thumbnail strip / navigator

- **Status**: proposed
- **What**: bottom or side strip of slide thumbnails for fast navigation in long decks.
- **Acceptance criteria candidates**:
  - [ ] Thumbnails are CSS-scaled live DOM (no separate image render in Phase 2).
  - [ ] Clicking a thumbnail scrolls / pages to the slide; keyboard arrows also work.
  - [ ] Performance acceptable for decks up to 60 slides.

### W2.6 — Keyboard shortcuts and presenter mode (progressive)

- **Status**: proposed
- **What**: vanilla-JS keyboard map for next/prev/overview/fullscreen, plus a minimal presenter view (current + next slide + notes).
- **Acceptance criteria candidates**:
  - [ ] Shortcuts work without modifier conflicts on macOS / Linux / Windows.
  - [ ] Presenter mode opens in a separate browser window using `window.open`.
  - [ ] No service workers, no WebRTC sync in Phase 2.

### W2.7 — QA overlay (visual brand check)

- **Status**: proposed
- **What**: toggleable overlay that highlights elements failing `redhat-slide-qa` rules (off-brand colors, missing alt text, overflowing text boxes).
- **Acceptance criteria candidates**:
  - [ ] QA rules are read from a JSON manifest, not hardcoded.
  - [ ] Overlay is purely additive — toggling off removes all injected nodes/classes.
  - [ ] Fails gracefully if the manifest is missing.

### W2.8 — Diff view for theme / template changes

- **Status**: proposed (blocked on W2.1)
- **What**: side-by-side preview when a theme or template change is being evaluated.
- **Acceptance criteria candidates**:
  - [ ] Two `<iframe>` instances of the same deck with different `?theme=` / `?template=` params.
  - [ ] Scroll sync via `postMessage`, vanilla JS.

## 4. Explicitly out of scope for the Web UI backlog

- React / SPA migration of any kind. See §1.
- Server-side deck editing (write operations on Markdown sources).
- Real-time collaboration / multi-user cursors.
- Auth, accounts, sharing links — preview server stays local-first.
- Replacing `gallery/server.js` with a different framework. Enhancements live *on top of* it.
- Any change that requires a frontend build step or compiler.

## 5. Promotion criteria

An item moves from `proposed` → `scheduled` when:

1. Phase 1 is closed and `redhat-slide-qa` is green on the reference decks.
2. The item has a one-page design note covering: HTML structure, JS enhancement points, no-JS fallback, and progressive enhancement test.
3. The user confirms it is in scope for the upcoming Phase 2 milestone.

An item is `blocked` when it depends on another `proposed` item still unscheduled.

## 6. Cross-references

- Root backlog: `backlog.md` (Phase 2 row 2.1 corresponds to this entire file).
- Authoring contract: `docs/build-contract.md`, `docs/data-contract.md`.
- Animation policy (Phase 1, native PPTX only): `docs/animation-policy.md`.
- Git workflow for any team-repo change implementing these: `docs/git-sync-runbook.md`.

> [!note] Reminder
> Everything here is **deferred**. Phase 1 ships without any of it.
