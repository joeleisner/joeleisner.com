---
name: site-design
description: Use when styling, theming, or building any visual part of joeleisner.com (tokens, colors, glass/gel/card/well surfaces, header bar, menu, settings dialog, windows, motion), or when checking a change against the approved mockups.
---

# Site design: Cream/Cocoa iMac + Aero

The look is **iMac G3 cozy** (warm paper, translucent fruit-colored plastic) combined with **Vista/Aero glass chrome** (a floating glass header, glass window frames) and **Aqua gel buttons**. It's built with cheap CSS only.

The authoritative source is `docs/superpowers/specs/2026-12-21-joeleisner-com-design.md` §5–§6. The mockups are in `docs/superpowers/specs/mockups/`:

| Mockup | Authoritative for |
|---|---|
| `tinted-paper.html` (option 1) | surfaces, tint math, Cream/Cocoa |
| `menu-v3.html` | the menu card, phone layout, settings layout |
| `dark-mode.html` | the round close button |
| `dark-playground.html` | Cocoa with cards, menu and dialog |
| `direction-bondi-aero.html` | playground tiles, glass anatomy |

The mockups are fragments made for a preview frame: ignore their outer `.option` wrappers. **Where a mockup and the spec disagree, the spec wins.**

## Hard rules

- Animate only `transform` and `opacity`.
- No `backdrop-filter`. No SVG filters on surfaces.
- Each recipe uses gradients, borders and box-shadows, with **at most one pseudo-element**.
- Motion is gated on `prefers-reduced-motion: no-preference` **and** `html:not([data-motion="reduce"])`. `data-motion="full"` re-enables motion even when the OS asks for reduced motion.
- `html[data-transparency="reduce"]`, or OS `prefers-reduced-transparency: reduce` with no override, swaps every glass surface for a **solid** `--a1` surface.
- Target WCAG 2.1 AA. Never fake secondary text with `opacity`: use a dedicated secondary ink color that passes 4.5:1.

## Palette and accents

```
--tangerine #f0822a  --bondi #129aa6  --lime #6cb33a
--grape #7a4aa6      --blueberry #2a6fc4  --strawberry #d63852
```

| Section | `--a1` (glass, tint) | `--a2` (gel) |
|---|---|---|
| Home | bondi | tangerine |
| Playground | grape | lime |
| Blog | strawberry | blueberry |

- An internal playground project may override `--a1` and `--a2`.
- Derive every shade from these with `color-mix(in oklab, …)`. Never hard-code a per-page shade.

## Themes

| Token | Cream | Cocoa |
|---|---|---|
| paper-1 / paper-2 | `#fbf3e6` / `#f3e4cc` | `#2e231b` / `#1d1610` |
| pane | `#fffaf2` | `#382b21` |
| card | `#fffaf2` | `#3d2f24` |
| line | `#e3cfae` | `#54412f` |
| ledge | `#ead8b8` | `#150f0a` |
| well | `#f5ead8` | `#2a2018` |
| ink | `#3b2a1e` | `#f4e8d7` |

- **Tint:**
  - paper, line, ledge and well get `color-mix(in oklab, <base>, var(--a1) var(--mix))`, with `--mix: 7%`
  - pane and card get half: `calc(var(--mix) / 2)`
  - ink is never tinted
- **Glass in Cocoa:** `--a1` is darkened 20% toward black.
- **Paper texture:** `repeating-linear-gradient(90deg, rgb(0 0 0 / .035) 0 1px, transparent 1px 6px)` over the paper gradient.

## Recipes

- **Glass:**
  - background: `linear-gradient(rgb(255 255 255/.4), rgb(255 255 255/.1) 48%, transparent 50%, rgb(255 255 255/.15))` over `color-mix(in oklab, var(--a1) 82%, transparent)`
  - border: 1px, `--a1` mixed toward black
  - inset 1px white keyline, plus one soft `--a1` outer shadow
- **Window:**
  - a glass frame with about 22px of top padding holding the title: 11px/800, white, with a dark `--a1` text-shadow
  - an inner **pane** inset about 5px, with a 4px radius and a 1px darkened-`--a1` border
- **Gel (Aqua):**
  - shape: pill or circle
  - background: `linear-gradient(a2+70% white, a2 50%, a2+12% black 51%, a2+35% white)`, plus one `::before` highlight over the top half
  - dark border and a small drop shadow
  - text: white with `text-shadow: 0 -1px 0 rgb(0 0 0/.3)`
  - **All buttons are Aqua gel.**
- **Close:** a round red gel (radial `#ffb3a6 → #e2442f → #a8200e`), independent of the accent colors.
- **Card:** pane color, a 1px `line` border, and a `0 3px 0 var(--ledge)` lip.
- **Well:**
  - fill: the well color
  - shadows: `inset 0 1px 2px` dark, plus an `inset 0 -1px 0` highlight
  - the active well is tinted with `--a2`
- **Quiet text on paper** (footer, empty states): `--ink-3`, no surface behind it. `--ink-3` is for paper only.
- **Artwork** (`.artwork`): the solid stage for playground demos. Use `--shape`, `--hole` and `--drop`; declare animations freely (`transform`/`opacity`), put any stagger in `--delay` (not `animation-delay`), and give every piece a resting pose. Keyframe names are global: prefix them.
- **Split chip:** a 14px circle, `linear-gradient(135deg, var(--c1) 50%, var(--c2) 50%)`.

## Chrome

- **Bar:**
  - a floating glass bar, inset 8px, with a 10px radius, 8px wider than the windows on each side
  - docks flush to its screen edge when scrolled away from its end of the page (`--bar-dock`: 0 floating, 1 docked), squaring the corners on that edge with a 200ms `border-radius` transition (the one exception to transform/opacity only; instant under reduced motion)
  - contents: avatar (SVG in a gel ring, links home) · middle slot · Menu (gel)
  - position: top on wide screens, **bottom on phones** with `env(safe-area-inset-bottom)`
- **Menu:**
  - built on `popover`
  - **one card** with options inset as wells: chip + Instrument Serif name + count on the right
  - a dashed divider, then ⚙ Settings (shown only once JS has loaded)
  - desktop: about 210px wide, right-aligned, dropping down from behind the bar
  - phone: **full width**, sliding up from behind the bar
- **Settings:**
  - a `<dialog>` styled as a glass window, with the round close button
  - three segmented gel radio groups: Theme, Motion and Transparency, each with System / A / B

## Motion

- The welcome window does a one-time load entrance.
- Windows below the fold use a scroll-driven `animation-timeline: view()` entrance, wrapped in `@supports`, plus the load entrance in case they start in view.
- Titles never animate.
- Pop-ups slide out from behind the bar, and back behind it on close.
- Settings toggles: one gel thumb (`.segments::before`) slides to the checked option; it jumps under reduced motion.
- Modal windows (`.modal`) fade and sink on close. Closed pop-ups and modals are hidden with `visibility`, not `display`, so the exit runs in every browser.

## Verifying a visual change

1. Build or run dev, then screenshot the page at 1280px and 390px, in both themes.
2. Open the matching mockup and compare: spacing, radii, gradients and color roles.
3. Run axe (`mise run test:e2e`) for contrast.
4. If you couldn't look at the result, say so. Don't claim it matches.

## Text on glass and gel (contrast)

axe can't measure text on gradients, so the chrome follows fixed rules, and `tests/e2e/surface-contrast.spec.ts` measures the rendered pixels:

- **Cream glass** carries dark ink (`--a1-ink`) on `--a1-lift`. **Cocoa glass** carries white on `--a1-sink`, under a softer gloss.
- **Gels carry dark ink** (`--a2-ink`) on `--a2-face`, as Aqua's buttons did. Never put white text on a gel: the gloss sits behind the letters.
- The shades are computed at build time by `src/lib/contrast.ts` (`accentStyle`) and set inline on `<body>`. Don't hand-pick replacements; change the planner if a surface changes.
- Glass that content scrolls under (the bar) sets `--glass-backing` to a horizontal gradient: `--paper-2` behind the centered label (±9rem), transparent toward the ends. Keep bar labels inside that band.
- After touching any glass or gel recipe, run `mise run test:e2e tests/e2e/surface-contrast.spec.ts`.
