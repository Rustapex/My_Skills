---
created: 2026-05-25
tags:
  - redhat-slide-skill
  - policy
  - animation
  - phase-1
---

# Animation Policy (Phase 1)

This document defines how animations are handled in the Red Hat slide skill. The core principle is simple: **animations live in HTML preview only, and the PPTX export must remain fully editable for human authors in Microsoft PowerPoint / LibreOffice Impress.**

> [!important] Phase 1 Restriction
> Phase 1 is **preview-only**. Animations are authored as declarative metadata on HTML elements and rendered in the browser preview. PPTX export does **NOT** emit native PowerPoint animation timelines. Native PPTX animation is deferred to a future spike (see `backlog.md`).

## 1. Guiding Principles

1. **PPTX editability is the primary constraint.** Every shape, text frame, and image in the exported `.pptx` must remain a first-class, editable PowerPoint object. Authors must be able to retype text, recolor shapes, and reorder slides without fighting baked-in animation artifacts.
2. **Animation is declarative, not imperative.** Slide authors annotate elements with `data-*` attributes. They do not write JavaScript timelines or CSS keyframes inline.
3. **Graceful degradation.** Every animated element must have a meaningful static representation. If the export target cannot represent the animation, the static representation ships instead.
4. **Browser preview is the source of truth for motion.** The HTML preview shown in the dev server is where motion is designed and reviewed. PPTX is a delivery format, not a motion format, in Phase 1.

## 2. Declarative Metadata Schema

Animations are declared via `data-*` attributes on HTML elements inside slide templates. The skill's preview renderer reads these attributes; the PPTX exporter reads the same attributes to decide how to degrade.

| Attribute       | Type    | Required | Description                                                                 |
| --------------- | ------- | -------- | --------------------------------------------------------------------------- |
| `data-animate`  | string  | yes      | Animation kind: `fade`, `slide-in`, `reveal`, `count-up`, `highlight`.      |
| `data-step`     | integer | yes      | Step index within the slide. Step `0` is the initial state.                 |
| `data-duration` | number  | no       | Duration in seconds for preview. Default `0.4`.                             |
| `data-export`   | string  | yes      | Export strategy: `preview-only`, `keyframe`, `video`, `native`.             |

### 2.1 Example

```html
<section class="slide" data-slide="harness-engineering" data-page="8">
  <h2>Agent Harness Layers</h2>

  <ul class="layer-list">
    <li data-animate="fade"     data-step="1" data-duration="0.3" data-export="keyframe">Tool Layer</li>
    <li data-animate="fade"     data-step="2" data-duration="0.3" data-export="keyframe">Policy Layer</li>
    <li data-animate="fade"     data-step="3" data-duration="0.3" data-export="keyframe">Memory Layer</li>
    <li data-animate="slide-in" data-step="4" data-duration="0.5" data-export="keyframe">Orchestrator</li>
  </ul>

  <div class="metric"
       data-animate="count-up"
       data-step="5"
       data-duration="1.2"
       data-export="preview-only">
    <span data-value-from="0" data-value-to="1247">1,247</span> tool calls/min
  </div>
</section>
```

In the browser, the four list items fade in one by one and the metric counts up. In the PPTX export, the four list items are emitted as five separate slides (one keyframe per step, with the items progressively revealed) and the metric ships as the static final value `1,247 tool calls/min`.

## 3. Export Options

The `data-export` attribute selects how each animated element is rendered in non-preview targets. Four options are supported in Phase 1:

| Option           | `data-export` value | Preview      | PPTX export                                                                         | Editable in PPT? | Use when                                                                                  |
| ---------------- | ------------------- | ------------ | ----------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------- |
| Preview-only     | `preview-only`      | Animated     | Final state only — single static shape/text on the slide.                           | ✅ Yes           | Counters, ambient motion, decorative effects that don't carry information across steps.   |
| Static keyframe  | `keyframe`          | Animated     | One slide per `data-step`. Each slide is a fully editable PPT slide.                | ✅ Yes           | Step-by-step reveals (bullet builds, diagram layering) where each state must be present.  |
| MP4 / GIF        | `video`             | Animated     | Embedded MP4 or animated GIF placed on the slide. Surrounding text stays editable.  | ⚠️ Partial       | Motion that cannot be expressed as discrete keyframes (e.g. complex transitions). **Requires explicit user approval.** |
| Native PPTX      | `native`            | Animated     | Native PowerPoint animation timeline on the shape.                                  | ✅ Yes           | **Phase 2+ only.** Not supported in Phase 1. Falls back to `keyframe` if used.            |

> [!warning] Phase 1 Default
> If `data-export` is omitted, the exporter assumes `preview-only`. The `native` option is reserved and will warn-and-degrade to `keyframe` until the native PPTX animation spike lands.

## 4. Mapping: `harness-engineering?p=8` Reference

The reference concept slide `master-of-slide harness-engineering?p=8` (a four-layer animated stack with a live metric) maps as follows in Phase 1:

| Source element (preview)                  | `data-animate` | `data-step` | `data-export`  | PPTX outcome                                |
| ----------------------------------------- | -------------- | ----------- | -------------- | ------------------------------------------- |
| Slide title "Agent Harness Layers"        | —              | 0           | —              | Static title on every keyframe slide.       |
| Layer 1: Tool Layer (fades in)            | `fade`         | 1           | `keyframe`     | Visible from keyframe slide 1 onward.       |
| Layer 2: Policy Layer (fades in)          | `fade`         | 2           | `keyframe`     | Visible from keyframe slide 2 onward.       |
| Layer 3: Memory Layer (fades in)          | `fade`         | 3           | `keyframe`     | Visible from keyframe slide 3 onward.       |
| Layer 4: Orchestrator (slides in)         | `slide-in`     | 4           | `keyframe`     | Visible from keyframe slide 4 onward.       |
| Metric counter "1,247 tool calls/min"     | `count-up`     | 5           | `preview-only` | Final value only, on keyframe slide 5.      |

**Result:** the single animated preview slide becomes five fully editable PPTX slides. A reviewer can open the deck in PowerPoint, retype "Orchestrator" to "Orchestration Layer", and the change propagates correctly because each slide is just regular PPT text, not a baked image.

## 5. Forbidden Patterns

The following patterns are **forbidden** in Phase 1. The exporter MUST reject or warn on them.

> [!danger] MUST NOT
> These patterns break PPTX editability or violate the preview-only contract.

1. **MUST NOT** burn browser CSS animations into PPTX as rasterized images or video frames covering the entire slide. The slide content must remain text and shapes.
2. **MUST NOT** flatten editable text into images "so the animation looks right" in PPTX. Text stays as text.
3. **MUST NOT** emit native PowerPoint animation timelines from `data-export="native"` in Phase 1. This is **not allowed** until the Phase 2 spike completes; the exporter degrades to `keyframe` and logs a warning.
4. **MUST NOT** assume the master-of-slide React/Vite runtime is available at export time. The PPTX exporter reads `data-*` attributes from the static HTML; it does not execute slide JavaScript.
5. **MUST NOT** require a headless browser screenshot pipeline for standard exports. Screenshot-based export is **forbidden** for `keyframe` and `preview-only` paths — those must be authored via the `python-pptx`-style structural exporter so shapes stay editable.
6. **MUST NOT** auto-generate MP4 / GIF (`data-export="video"`) without explicit user approval. Video embeds are **not allowed** to ship silently because they degrade editability.
7. **MUST NOT** rely on hover, scroll, or pointer-driven animations for information-carrying content. PPTX has no equivalent; such animations are preview-only decoration at best.

## 6. Phase Boundaries

> [!note] What Phase 1 Ships
> - Declarative `data-*` schema on HTML slide templates.
> - Browser preview renderer that honors all five `data-animate` kinds.
> - PPTX exporter that supports `preview-only` and `keyframe` cleanly, and degrades `native` to `keyframe` with a warning.
> - Opt-in `video` export gated behind explicit user approval.

> [!example] Deferred to Phase 2+
> - Native PowerPoint animation timeline emission (`data-export="native"`).
> - Cross-slide animations (animations that span multiple `<section>` elements).
> - Audio-synced animation cues.
> - Tracked in `backlog.md` under "native PPTX animation spike".

## 7. References

- `backlog.md` — native PPTX animation spike entry
- `checklists/animation-export.md` — pre-export checklist for animated decks
- `templates/` — slide templates demonstrating `data-animate` usage
