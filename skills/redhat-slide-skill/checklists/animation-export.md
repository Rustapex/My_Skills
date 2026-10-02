---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - checklist
  - animation
  - export
---

# Animation Export Checklist

Run this checklist before shipping any deck that contains animated elements. Each item must be ticked by the author (or the executing agent) prior to PPTX hand-off. See `docs/animation-policy.md` for the full policy.

> [!info] Scope
> Phase 1: preview-only animations + PPTX keyframe split. Native PowerPoint animation timelines are out of scope.

## Pre-Export Checklist

- [ ] **Editable text preserved.** Every `data-animate` element with `data-export="keyframe"` or `preview-only` renders as native PPT text or shapes in the export — no rasterized text, no flattened images standing in for editable content. Spot-check by opening the `.pptx` and clicking into at least three text frames per animated slide; the cursor must enter an editable text box.
- [ ] **Keyframe slides named consistently.** When a single preview slide expands into N keyframe slides, the exported PPTX slide names follow the pattern `<slide-id>-step-<n>` (e.g. `harness-engineering-p8-step-1` through `harness-engineering-p8-step-5`). The base slide ID matches the `data-slide` attribute and `data-step` matches the suffix.
- [ ] **MP4 / GIF export requires explicit user approval.** No element with `data-export="video"` ships in the PPTX unless the user has confirmed the embed in writing for this specific deck. Default-deny: if approval is missing, downgrade the element to `preview-only` (final-state static) and log a warning.
- [ ] **PPTX spot check completed.** Open the exported `.pptx` in PowerPoint or LibreOffice Impress and verify, for each animated slide: (a) all keyframes are present in correct order, (b) text is editable, (c) no element drifts off-canvas, (d) no native animation timeline was emitted unless Phase 2+ is active, (e) shapes retain theme colors rather than baked-in hex values.
- [ ] **Phase policy reminder acknowledged.** Confirm the deck does **not** rely on `data-export="native"` to look correct, does **not** require browser CSS animation to be burned into the PPTX, and does **not** assume the master-of-slide React/Vite runtime is available downstream. If any element needs true PPT animation, file a backlog entry against the Phase 2 native PPTX animation spike instead of forcing it through Phase 1.
- [ ] **`data-*` attributes complete.** Every animated element carries `data-animate`, `data-step`, and `data-export`. Missing `data-export` defaults to `preview-only`; confirm that default is actually what you want for each element rather than an oversight.
- [ ] **Static fallback verified.** Disable JavaScript in the preview (or open the raw HTML in a non-JS viewer) and confirm every animated slide still communicates its core message from the final state alone. If a slide becomes incomprehensible without motion, redesign it before exporting.

## Post-Export Sign-Off

- [ ] Exporter logs reviewed — no `native → keyframe` degrade warnings went unaddressed.
- [ ] Deck filename and slide count match the expected keyframe expansion (preview N slides → export M slides where M ≥ N).
- [ ] Handoff note to the recipient mentions that animations are preview-only and PPTX shows keyframe slides.
