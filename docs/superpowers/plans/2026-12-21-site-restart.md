# joeleisner.com restart Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the static Cream/Cocoa site described in the spec: Home, Playground and Blog, with Coven components, IndieWeb markup and an agent-agnostic repo setup.

**Architecture:** Astro 7.5 with fully static output. CSS cascade layers, with tokens derived from two per-page accent variables. Coven web components are used only where behavior is needed (settings, info dialog). Content collections hold the blog posts and playground projects. Drafts render in dev but are excluded from production.

**Tech Stack:** Astro 7.5, TypeScript strict, pnpm, Biome, @joeleisner/coven (JSR), @astrojs/sitemap, @astrojs/rss, Vitest, Playwright + @axe-core/playwright, microformats-parser.

**Spec:** `docs/superpowers/specs/2026-12-21-joeleisner-com-design.md` (+ `docs/superpowers/specs/mockups/`)

## Global Constraints

- Output is static, with `site: 'https://joeleisner.com'`. No adapter and no deploy config.
- Baseline Widely available is the floor. Anything newer is progressive enhancement only.
- Animate only `transform` and `opacity`. No `backdrop-filter`, no SVG filters on surfaces, and at most one pseudo-element per recipe.
- All motion is gated on `prefers-reduced-motion: no-preference` and on the site Motion setting.
- The site targets WCAG 2.1 AA.
- Use Conventional Commits. Work on branch `site-restart`.
- Custom elements use the `j-` prefix. Layer order is `reset, tokens, typography, utilities, layout, ui, content`.
- Accent pairs: Home Bondi/Tangerine, Playground Grape/Lime, Blog Strawberry/Blueberry. Tint `--mix: 7%`, with half that on pane and card. Cocoa glass is darkened by 20%.
- The Porch `<link>`s appear on every page, verbatim from spec §8.
- Visual output must match the mockups. Verify with screenshots, and say so when that isn't possible.

## Review Focus

- With JS off: the menu works, Settings stays hidden and the content is readable.
- Reduced motion, from the OS or the site setting, turns every slide into a fade or nothing.
- White text on Lime and Tangerine gel, and the secondary text, pass AA in both Cream and Cocoa.
- On a phone, the bar respects the safe area. The bottom menu doesn't sit under the home indicator.
- No draft content appears in the production build, RSS or sitemap.

---

### Task 1: Agent setup

**Files:** Create `AGENTS.md` (rewrite, merging the Astro notes), `CLAUDE.md` (a symlink to it), `.agents/skills/{site-design,coven-components,indieweb-markup}/SKILL.md`, and `.claude/skills` (a symlink to `../.agents/skills`).

- [ ] Write `AGENTS.md`:
  - the Baseline sentence ("This project's Baseline target is Baseline Widely available; newer features only as progressive enhancement.")
  - Conventional Commits
  - the performance, motion and a11y rules
  - commands
  - skill pointers
  - the Astro dev notes
- [ ] Write the three skills from spec §5–§9 and the retro Coven patterns.
- [ ] Create both symlinks and verify them with `readlink`. Commit.

### Task 2: Modern Web Guidance (pause for Joel)

- [ ] Joel runs `! npx modern-web-guidance@latest install`. Inspect what it wrote, wire it up for the other agents, and commit the config.

### Task 3: Tooling

**Files:** `package.json`, `.npmrc`, `pnpm-workspace.yaml`, `biome.json`, `astro.config.mjs`, `vitest.config.ts`, `playwright.config.ts`.

- [ ] Add the dependencies.
- [ ] Set up `astro.config` with `site`, the fonts (as in the retro repo) and sitemap.
- [ ] Add the scripts `check`, `lint`, `test` and `test:e2e`.
- [ ] Verify that `pnpm build`, `pnpm lint` and `pnpm test` all pass. Commit.

### Task 4: Styles foundation

**Files:** `src/styles/{global,reset,tokens,typography,utilities,surfaces}.css`, `src/pages/dev/styles.astro` (dev only).

- [ ] Port the reset, type scale and leading from the retro repo.
- [ ] Add the G3 palette, accent pairs, Cream/Cocoa base tokens and tint math from spec §5.3.
- [ ] Add the glass, window, gel, card, well and chip recipes from spec §5.4.
- [ ] Screenshot the styles page and compare it against `tinted-paper.html`. Commit.

### Task 5: Base layout, SEO, pre-paint settings

**Files:** `src/layouts/Base.astro`, `src/components/SEO.astro`, `src/lib/settings.ts` (+ test), `src/lib/paths.ts` (+ test).

- [ ] Write Vitest tests for `resolveSettings(stored: unknown) → {theme, motion, transparency}`: System defaults, valid overrides, and invalid stored values falling back to System. Then implement it.
- [ ] Write Vitest tests for `normalizePath('/blog/') === '/blog'` and `normalizePath('/') === '/'`. Then implement it.
- [ ] Build the base layout:
  - the inline pre-paint script that sets `data-theme`, `data-motion` and `data-transparency` on `<html>`
  - the Porch links
  - the RSS alternate link
  - the `j-` shell regions
- [ ] Commit.

### Task 6: Header bar and menu

**Files:** `src/components/Bar.astro`, `src/components/Menu.astro`, `src/lib/nav.ts`, `tests/e2e/menu.spec.ts`.

- [ ] Write a Playwright test: with JS disabled, the menu opens via popover and Esc closes it. The current page's link has `aria-current="page"` at both `/blog` and `/blog/`. At a 390px viewport the bar is at the bottom and the menu matches the bar's width.
- [ ] Implement the bar and menu to match `menu-v3.html`, including the safe-area inset. Commit.

### Task 7: Settings dialog

**Files:** `src/components/Settings.astro`, `tests/e2e/settings.spec.ts`.

- [ ] Write a Playwright test:
  - the Settings entry is hidden without JS
  - focus moves into the dialog and returns to the trigger when it closes
  - choosing Dark persists across a reload, and `data-theme="dark"` is already set before the first paint
  - choosing Reduce transparency makes the glass solid
- [ ] Implement it as a Coven Familiar with the round Aqua close button. Commit.

### Task 8: Content collections and drafts

**Files:** `src/content.config.ts`, `src/lib/content.ts` (+ test), sample drafts.

- [ ] Write a Vitest test: `published(entries)` drops `draft: true` entries when `import.meta.env.PROD` is true and keeps them in dev.
- [ ] Define the schemas for blog posts, internal projects (`src/playground/*/readme.md`) and external projects.
- [ ] Add sample drafts and commit.

### Task 9: Mockup gate (pause for Joel)

- [ ] Mock up Home, an internal project page and a blog post page in the visual companion. Stop until Joel approves.

### Task 10: Home

- [ ] Build the welcome window as the h-card, with a WebP `u-photo` generated from `src/assets/avatar.svg`.
- [ ] Add the résumé window and the gated entrance animations.
- [ ] Test it with an mf2 parse of the built `index.html`: the h-card has `name`, `url` and a `photo` ending in `.webp`. Commit.

### Task 11: Playground

- [ ] Write a Vitest test for `contrastRatio(a, b)` and `checkPair({a1, a2})`, covering one passing pair and one failing pair.
- [ ] Build the index (newest first, "N projects") and the `[slug]` page with its window, the ⓘ dialog, a no-JS fallback and color overrides. Commit.

### Task 12: Blog

- [ ] Write a Vitest test for `readingTime(text)`, with the expected minutes for a fixed word count.
- [ ] Build the index as an h-feed and each post as an h-entry, with the Contents popover, Shiki styling for both themes and `rss.xml`.
- [ ] Test with an mf2 parse of the post and index. Commit.

### Task 13: Finish

- [ ] Add the 404 page.
- [ ] Fix the contrast problems from spec §12.
- [ ] Run axe on every page in both themes.
- [ ] Confirm the sitemap and RSS contain no drafts. Commit.

### Task 14: Handoff

- [ ] Run a whole-branch review. Note the production Porch check as Joel's follow-up.
