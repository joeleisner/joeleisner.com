# joeleisner.com — design

Date: 2026-12-21 · Status: awaiting Joel's approval

## 1. Intent

joeleisner.com is Joel's personal site, started fresh after the `joeleisner.com-retro` attempt. That attempt "tried too hard," and its blurred and SVG-filtered surfaces looked great but were too heavy for phones. This version should feel **retro, cozy and at-home**: late-90s/early-00s Apple (skeuomorphic, bubbly, iMac G3) mixed with the Vista/Aero glass look, which is the era when Joel got into computers and web design. It should be built with **modern, standards-first web techniques**.

The site has two jobs:

1. A small, personal home on the web: who Joel is, what he's made, what he writes.
2. A **real production test bed for Backporch**, Joel's IndieWeb project. The site has to publish correct microformats, a sitemap and Backporch's discovery links so Backporch can pick it up.

## 2. Goals, non-goals, anti-goals

**Goals**
- Three sections: **Home**, **Playground**, **Blog**.
- A shared header (avatar · page-specific middle slot · menu), at the **top on wide screens** and the **bottom on phones** so it's within thumb reach.
- A cohesive visual system (section 5) that stays cheap to render on mobile.
- **WCAG 2.1 AA.**
- Correct IndieWeb markup (h-card, h-entry, h-feed), a sitemap, an RSS feed, and the Backporch `<link rel>` tags.
- Web components built with Joel's **Coven** library (JSR `@joeleisner/coven`).
- An agent-agnostic repo setup: `AGENTS.md`, project skills and Modern Web Guidance.

**Non-goals (for now)**
- Server-side features: contact form, IndieAuth login, an inbox.
- Short-form posts (notes, likes, replies) and showing received Webmentions. These come once Backporch/Frontporch are public.
- Choosing a host.
- Restyling the illustrative-code projects. They were ported with their original artwork (§7.2); Joel will restyle them himself.
- The full desktop/dock metaphor from the retro version. The layout should start simple and can grow toward it later.

**Anti-goals (failure even if it "works")**
- Heavy effects stacked on one element (several of `backdrop-filter`, SVG filters, large blurs, multiple big shadows), or any effect that needs the GPU on every scroll frame.
- Any feature that *needs* JavaScript or animation to work. Both are progressive enhancement only.
- Ignoring the user's reduced-motion preference.
- A build that doesn't match the approved mockups. Joel has been burned by this before: compare against the mockups visually, and say so plainly when you can't.

## 3. Constraints

- **Stack:** Astro 7.5 (already scaffolded), TypeScript strict, pnpm, Node ≥ 22.
- **Output:** fully static (`output: 'static'`, no adapter). `site: 'https://joeleisner.com'`.
- **Linting/formatting:** Biome, using the retro repo's `biome.json` as the starting point (tabs, width 4, semicolons, Astro overrides).
- **JSR:** `.npmrc` with `@jsr:registry=https://npm.jsr.io`. The retro repo pins `@joeleisner/coven` `jsr:0.4.0`. Use the current JSR release.
- **Browser support:** "Baseline Widely available" is the floor. Newer features (`@starting-style`, scroll-driven animations, `popover`/`commandfor` where they aren't Widely available yet, and so on) are allowed **only as progressive enhancement**. Write this baseline target into `AGENTS.md` in a form Modern Web Guidance reads.
- **Performance rule:** animate only `transform` and `opacity`. Texture and depth come from gradients, borders, box-shadows and small tiled images. **No `backdrop-filter` and no SVG filters** on large or repeated surfaces. Progressive-enhancement effects (JS or CSS) are fine if they're cheap everywhere.
- **Motion:** every animation lives behind `prefers-reduced-motion: no-preference` *and* the site-level Motion setting (section 6.4).

## 4. Approaches considered (hosting and rendering)

| | Approach | Trade-off |
|---|---|---|
| **A ✔ chosen** | Fully static, deployable to Cloudflare Workers static assets (Astro's Cloudflare adapter no longer supports Pages) or anywhere else | Should be free at this traffic, fast, and independent of the NAS. No server features until they're decided. |
| B | Astro Node adapter in a container on the NAS behind a Cloudflare Tunnel (the Porch setup) | Server routes from day one, but the ops burden and uptime cost buy features that don't exist yet. |
| C | Static site, with server features (e.g. a contact inbox) handled by Backporch | Natural home for an inbox; adds to Porch's roadmap. A likely *future* path. |

**Picked: A.** Joel: "fully static for now… not worried about that (or its hosting) right now." Keep the output host-agnostic. Don't add an adapter.

**Update, 2026-12-29:** Joel picked Cloudflare Workers static assets. `wrangler.jsonc` is the only deploy config: it serves `dist/` as the `www` Worker, with no Worker script.

## 5. Visual system

Reference mockups are committed in `docs/superpowers/specs/mockups/`. They were made for the brainstorming companion's frame, so the outer option wrappers render unstyled when opened directly. The `.mini` previews inside them are the reference. **Where mockups disagree, this document wins.**

| Mockup | Authoritative for |
|---|---|
| `tinted-paper.html` (option 1, "Subtle 7%") | Surfaces: paper, panes, cards, the tint math, Cream and Cocoa |
| `menu-v3.html` | Menu (one card, inset options, divider, Settings entry), phone layout, settings dialog layout |
| `dark-mode.html` | The round Aqua close button |
| `dark-playground.html` | Cocoa with cards, menu and dialog together |
| `direction-bondi-aero.html` | Playground tiles, glass header/frame anatomy |
| `pages.html` (v5, approved 2026-12-21) | Home (welcome + résumé), internal project page, blog post page with the Contents pop-up; avatar ring (artwork at 82% scale, no offset; hat strap tinted `--a1`) |

### 5.1 Palette: iMac G3 flavors

```
--tangerine:  #f0822a   --bondi:     #129aa6   --lime:       #6cb33a
--grape:      #7a4aa6   --blueberry: #2a6fc4   --strawberry: #d63852
```

These are mockup values. The builder may nudge them for AA contrast but should keep the hue. (Applied: Strawberry #d93a55 → #d63852, which takes white text from 4.48:1 to 4.62:1.)

### 5.2 Per-page accent pairs (inspired by Low-tech Magazine)

Each section has two accents. **`--a1`** tints the glass chrome and the paper. **`--a2`** goes on the gel parts: the avatar ring, buttons, tags and the highlighted menu item.

| Section | `--a1` (glass/tint) | `--a2` (gel) |
|---|---|---|
| Home | Bondi | Tangerine |
| Playground | Grape | Lime |
| Blog | Strawberry | Blueberry |

- An internal Playground project **may override both** in its front matter. It falls back to Playground's pair.
- Every derived shade comes from these two variables via `color-mix(in oklab, …)`. A new section only needs a pair.

### 5.3 Themes: Cream (light) and Cocoa (dark)

Base surfaces before tinting (from `tinted-paper.html`):

| Token | Cream | Cocoa |
|---|---|---|
| paper-1 / paper-2 (background gradient) | `#fbf3e6` / `#f3e4cc` | `#2e231b` / `#1d1610` |
| pane (reading surface) | `#fffaf2` | `#382b21` |
| card | `#fffaf2` | `#3d2f24` |
| line (borders) | `#e3cfae` | `#54412f` |
| ledge (card bottom edge) | `#ead8b8` | `#150f0a` |
| well (inset fields) | `#f5ead8` | `#2a2018` |
| ink (text) | `#3b2a1e` | `#f4e8d7` |

- **Tint:** paper, line, ledge and well get `--a1` mixed in at **`--mix: 7%`**. Pane and card get **half** (`calc(var(--mix) / 2)`). Ink is never tinted.
- **Glass in Cocoa:** `--a1` is darkened 20% (`color-mix(in oklab, var(--a1), black 20%)`).
- **Paper texture:** a 1px vertical stripe every 6px at about 3% opacity, plus the vertical paper gradient.
- Built with `light-dark()` tokens and `color-scheme`, as in the retro repo. The theme is chosen by OS preference or by a stored user override (section 6.4).

### 5.4 Recipes

Each recipe is gradients, borders and box-shadows only, with **at most one pseudo-element**:

- **Glass** (header bar, window frames, settings dialog): a 4-stop white highlight gradient (strong top, hard break at 50%, soft bottom glow) over `color-mix(--a1 82%, transparent)`. A 1px border of `--a1` mixed toward black, a 1px inset white keyline, and one soft outer shadow tinted with `--a1`. **No `backdrop-filter`.**
- **Window:** a glass frame with a title bar about 22px tall (title text white, with a dark `--a1` text-shadow) and a reading **pane** inset about 5px, with a 1px darkened-`--a1` border.
- **Gel button (Aqua):** a pill (`border-radius: 999px`) or circle. A 4-stop vertical `--a2` gradient with a hard break at 50%, plus one `::before` highlight over the top half. Dark border, small drop shadow, `text-shadow: 0 -1px 0`. **All buttons lean Aqua:** Menu, the avatar ring, settings segments, the info button, the close button.
- **Close button:** a round red Aqua gel (radial `#ffb3a6 → #e2442f → #a8200e`) with a highlight dot. It is **not** tied to the page accent.
- **Card** (Playground tiles, the menu container): a raised pane-colored card with a 1px `line` border and a solid `0 3px 0 var(--ledge)` lip.
- **Well** (menu options, segmented controls): a well-colored fill with an inner top shadow and a 1px inner bottom highlight. The active well is tinted with `--a2`.
- **Split chip:** a 14px circle with a 135° hard split between a page's `--a1` and `--a2`. It's used in the menu to preview each section's colors.

### 5.5 Typography

As in the retro repo: **Instrument Serif** for titles, **Atkinson Hyperlegible Next** (400/800) for body text, via Astro's `fonts` config. Carry over the fluid type scale and leading tokens from `retro/src/lib/tokens.css` and `typography.css`.

### 5.6 Motion

- **Welcome window (above the fold):** a one-time, time-based fade and slide-up on load (`@starting-style` or keyframes). A scroll-driven view timeline would never run for an element already in view on load.
- **Windows below the fold** (résumé, etc.): a scroll-driven fade and slide-up (`animation-timeline: view()`) inside `@supports`. On a tall screen they may already be in view, so they also get the load entrance, slightly after the welcome window. Unsupported browsers get only the load entrance.
- **Titles don't animate** ("keep it simple and predictable").
- **Menu / ToC pop-ups:** they slide from behind the bar (down on desktop, up on phones) using `transform` and `opacity`, and slide back behind it on close.
- **Modal windows** (Settings, a project's write-up): they rise and fade in over the scrim, and sink and fade out on close.
- **Settings toggles:** one gel thumb per group slides to the chosen option (CSS only, `:has(:checked)` and `transform`). With reduced motion it jumps.
- Everything is gated as in section 3. With reduced motion, slides become plain fades or show instantly.

## 6. Layout and chrome

**Vertical alignment:** windows are centered in the space between the bar and the footer. When the content is taller than that space, it starts at the top.

### 6.1 Shell

Keep the retro pattern of **named custom-element tags as layout regions**. These are undefined elements styled in the `layout` layer, so it's obvious where things go. Start minimal: a shell, the bar and main. Keep the retro cascade layer order: `reset, tokens, typography, utilities, layout, ui, content`. Custom elements use the `j-` prefix. The builder picks the exact names.

**Footer** (every page): quiet text straight on the paper, `© Joel Eisner · Last updated <date> · <profile links>`. It sits at the bottom of the screen, and below the content when that is taller. On phones it sits above the bar. The date is the last commit's day, or the build day without git history.

### 6.2 Header bar

- A floating glass bar, inset about 8px from the edges, with about 10px rounded corners. It is one inset (8px) wider than the windows on each side, at every width.
- **Docking:** scrolled away from its end of the page, the bar sits flush against the screen edge and the two corners on that edge go square. Wide screens: it floats at the top of the page and docks once scrolled. Phones: it is docked to the bottom and floats again at the very end of the page. Pages that don't scroll keep the floating bar. The corners ease over 200ms (instant under reduced motion), a deliberate exception to animating only `transform` and `opacity`. Squaring the corners is progressive enhancement (scroll timelines); docking itself is `position: sticky`.
- **Left:** the avatar, an inline **SVG** in a gel ring that links home. **Middle:** the page slot. **Right:** the gel **Menu** button.
- **Wide screens:** fixed or sticky at the top. **Phones:** at the bottom, respecting `env(safe-area-inset-bottom)`. The builder picks the breakpoint.

**Middle slot content:**

| Page | Middle slot |
|---|---|
| Home | `joeleisner.com` (placeholder; open to something better) |
| Playground index | `N projects` |
| Internal project | `← Playground · <Mon YYYY>` |
| Blog index | `N articles` |
| Blog post | `N min · Contents ▾`, which opens a ToC pop-up styled like the menu card |

- Optional progressive enhancement on posts: the label shows the current section via scroll-spy.
- Phones need a short form ("12 proj" or "12") when space is tight.

### 6.3 Menu

- Uses the **`popover`** API, so it works **without JavaScript**, including light dismiss and Esc.
- **One raised card**, with options **inset as wells**. No glass or border around the container.
- Each page option: a split chip, the page name in Instrument Serif, and its count on the right (Playground `12`, Blog `8`).
- The current page uses `aria-current="page"` and gets the `--a2`-tinted well. Compare paths after normalizing trailing slashes; the retro Dock had exactly this bug.
- A dashed divider, then a **⚙ Settings** entry. It only renders or enables once JS has loaded, since settings need JS to persist.
- **Desktop:** about 210px wide, right-aligned under the bar, dropping down from behind it.
- **Phones:** **full width, matching the bar,** sliding up from behind it.

### 6.4 Settings dialog

- A `<dialog>` styled as a glass window titled "Settings", with the **round red Aqua close button** in its title bar. It sits over a scrim.
- Three segmented controls (radio groups, gel-style active segment):

| Setting | Choices | "System" follows | Override does |
|---|---|---|---|
| Theme | System / Light / Dark | `prefers-color-scheme` | Sets the theme |
| Motion | System / Reduce / Full | `prefers-reduced-motion` | Sets the motion level |
| Transparency | System / Reduce / Full | `prefers-reduced-transparency` | "Reduce" swaps glass for **solid** `--a1` surfaces (doubles as higher contrast) |

- Overrides persist in `localStorage`. A tiny **inline script in `<head>`** applies them (e.g. data attributes on `<html>`) **before first paint**, so there's no flash of the wrong theme.
- Built as a Coven component. Note that the retro ThemeSwitcher left `console.log`s in; don't carry those over.

## 7. Pages

### 7.1 Home

- **Welcome window:** "Hey, I'm Joel!" in the title font, followed by a body blurb along these lines (from Joel; final copy is his): *"I'm a developer/designer based out of RVA (Richmond, VA) and the Principal Web Engineer @ VCU for Technology Services. I've always been obsessed with the convergence of creativity and technology, love/play music, etc."*
- **This window is the site's representative h-card:** `p-name`, `u-url`, a `u-photo` pointing at the **WebP** avatar, `p-job-title`, `p-org` (VCU), `p-locality` (Richmond), `p-region` (VA), `p-note`. Profile links use `rel="me"` and come from the `links` collection (`src/content/links.json`), shared with the footer.
- **RVA** is an `<abbr title="Richmond, VA">`. The expansion, with `p-locality` and `p-region`, is visually hidden text beside it.
- **Résumé window below:** a short work history (role · org · years).

### 7.2 Playground

- **Index:** one mixed list of internal and external projects, **newest first**, as Playground cards. Internal cards show a still thumbnail of the demo (the demo itself, at 40% scale) and just the date. Dates read "Oct 2021", with the full date in a `<time>` for screen readers and as a tooltip. External cards show ↗ and the host, and link straight out. Middle slot: `N projects`.
- **Internal project** (inherits the normal chrome):
  - Folder `src/playground/<slug>/` containing:
    - a **`readme.md`** whose front matter holds `title`, `description`, `date` and optional `colors: { a1, a2 }`, and whose body is the "learn more" text;
    - the **demo** (an Astro component with scoped styles and script, Coven if it's interactive).

    This mirrors the `illustrative-code` project structure.
  - The demo runs inside a **window** whose title bar shows the project name and a round Aqua **ⓘ** button. The button opens the rendered readme in a glass window built on **`popover`**, so it works without JS. There is **no** inline fallback card (Joel, 2026-12-21: "the modal should be the way to check it out").
  - Beside ⓘ, a round **GitHub** button links to the project's folder in this repo, where its readme and code sit together.
  - Colors come from front matter, or Playground's pair as the fallback. Overrides get a **build-time contrast check** that warns or fails on AA violations.
- **Illustrative Code:** its 21 pieces were ported here with their original artwork, dates and write-ups. They are ordinary internal projects in the mixed list; the Playground replaces that site (Joel, 2026-12-21).
  - The demo area is a **solid** `--pane`, like every other window. Demos draw in `--shape` and "cut" holes by painting them `--hole` (see `.artwork` in `surfaces.css`).
  - Demos only declare animations (`transform` and `opacity`); `.artwork` stops them for reduced motion and thumbnails, so each has a resting pose. They also hold on their first frame until the window's entrance is over.
  - The Gameboy Color picker is a radio group plus `:has()`, so it works without JS. The script only remembers the choice.
- **External project:** a content entry with `title`, `description`, `date` and `url`.
- Model both kinds with Astro content collections and schemas.
- **Empty state** (Playground and Blog): with nothing published there is no window, only "Nothing here yet / Check back soon." in `--ink-3` on the paper. An empty résumé is left out of Home.

### 7.3 Blog

- **Long-form only.** Markdown posts in a content collection, with syntax highlighting.
- **Index:** marked up as an `h-feed`. Each item shows title, date, reading time and a summary. Middle slot: `N articles`. The window's title bar has a round gel RSS button linking to `/rss.xml`.
- **Post:** an `h-entry` with `p-name`, `dt-published`, `u-url`, `e-content`, `p-summary` and `p-author`, linking back to the homepage h-card. Generate a table of contents from the headings for the ToC pop-up. Compute reading time at build time.

## 8. IndieWeb and discovery

- **Backporch discovery, in the shared `<head>` on every page, verbatim:**
  ```html
  <link rel="indieauth-metadata" href="https://backporch.joeleisner.com/.well-known/oauth-authorization-server">
  <link rel="webmention" href="https://backporch.joeleisner.com/webmention">
  ```
- **Avatar:** the SVG is at **`src/assets/avatar.svg`**, copied from Joel's design file with the background `<rect>` removed so it's transparent. It's displayed in the bar's gel ring. A static **WebP** generated from it goes in `u-photo`; Porch's avatar code accepts PNG/JPEG/GIF/static WebP and rejects SVG. The builder chooses between generating it at build time (sharp) and committing it, at roughly 400–512px. The SVG still carries its C2PA provenance `<metadata>`, which was left untouched.
- **Sitemap** at exactly `/sitemap.xml` (`src/pages/sitemap.xml.ts`), the address Backporch polls, and an **RSS feed** for the blog via `@astrojs/rss`, with `<link rel="alternate">`.
- Carry over the retro `SEO.astro` (canonical, OG, Twitter, license meta), plus a `<slot name="head">`.
- **Verification** *(builder's call, Claude):*
  - **Definition of done for the build:** a local check. Parse the built `dist/` pages with a microformats2 parser, or point a local dev Porch at a local preview (devnet allows `*.localhost`). Confirm the h-card (name, url, WebP photo), the h-feed and h-entry, and the two discovery links.
  - **Production check:** a **follow-up for Joel** once he deploys. Hosting is out of scope; testing in prod is acceptable since nothing is live yet.

## 9. Agent setup

- **`AGENTS.md`** is canonical, and **`CLAUDE.md` is a symlink** to it. Fold in the existing Astro-generated notes (`astro dev --background`, the doc links). Include:
  - the Baseline target sentence
  - **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, …). The retro repo's `feature:`/`improvement:` types are not carried over.
  - the performance, motion and a11y rules
  - a pointer to the skills
- **Project skills** live in **`.agents/skills/`**, with **`.claude/skills` → `.agents/skills`** as a symlink:
  - **`site-design`:** section 5 and section 6 as working guidance, pointing at the mockups.
  - **`coven-components`:** how to write Coven `Familiar` components, based on the retro repo's patterns:
    - markup in the page's HTML via a declarative shadow DOM `<template shadowrootmode>`
    - `hidden` until `:defined`
    - `$define`, `$on` with the `AbortSignal` from `connected(signal)`, `$attr`, `$shdw`
    - re-sync on `astro:after-swap` if view transitions are used

    Verify the API against the current Coven release.
  - **`indieweb-markup`:** the h-card, h-entry and h-feed rules, the WebP `u-photo`, the Porch links and the verification step.
- **Modern Web Guidance:** installed with `npx modern-web-guidance@latest install`, which is an interactive wizard, so **Joel runs it**. Afterward, inspect what it wrote, make it reachable for Claude Code, Codex and Antigravity (via shared `.agents/skills` or the per-agent plugin commands), and commit the project-level config (e.g. `.mwgrc`).

## 10. Repo organization (proposal; the builder may adjust)

```
AGENTS.md  CLAUDE.md -> AGENTS.md
.agents/skills/{site-design,coven-components,indieweb-markup}/SKILL.md
.claude/skills -> ../.agents/skills
docs/superpowers/specs/            # this doc + mockups
public/  avatar.webp  favicon.*
src/
  assets/avatar.svg
  styles/  global.css reset.css tokens.css typography.css utilities.css
  components/  SEO.astro  Bar.astro  Menu.astro  Settings.astro  Window.astro  …
  layouts/  Base.astro
  content.config.ts
  content/blog/*.md
  playground/<slug>/{readme.md, Demo.astro}
  pages/  index.astro  playground/index.astro  playground/[slug].astro  blog/index.astro  blog/[slug].astro  rss.xml.ts  404.astro
```

## 11. Process decisions

- **Mockup gate:** the **Home** page (welcome and résumé windows), the **internal project page** (demo window, ⓘ button, readme dialog) and the **blog post page** (reading layout, Contents pop-up, code blocks) each get a visual mockup that Joel approves **before** they're built. Plan this as a mid-plan phase. The **404** page is the builder's design.
- **Placeholder content:** build with sample content marked `draft: true`: one demo internal project, one sample post, placeholder résumé rows and sample external projects. Drafts render in `astro dev` but are **excluded from the production build, RSS and sitemap**, so nothing fake reaches Porch or feed readers. Real content (`rel="me"` links, résumé, projects, posts) comes from Joel later.

## 12. Known issues to resolve during the build

- **Contrast:** the secondary text (the subtitle under "Welcome!", post dates and meta) fails AA in the mockups. Fix it, for example by not lowering opacity on ink and using a dedicated secondary ink color.
- **White on light glass and gel** (e.g. white text on Lime, or on Tangerine buttons) must pass AA. Adjust the text treatment or the shade until it does.
  - *Resolved 2026-12-21:* Cream glass carries dark ink, Cocoa glass carries white (glass sunk, gloss softened), and gels carry dark ink, as in Aqua. Per-accent shades come from `src/lib/contrast.ts`, and a browser test measures the rendered contrast. Secondary ink already passes AA on panes and cards (axe).

## 13. Left to the builder

- Exact element and component names, the breakpoint, file layout details.
- How the theme and accent tokens are organized across files.
- The no-JS fallback for the project info dialog.
- How the contrast check is implemented.
- Whether to use Astro view transitions. If used, Coven components must handle `astro:after-swap`. They aren't required.
- A 404 page in the same style.
