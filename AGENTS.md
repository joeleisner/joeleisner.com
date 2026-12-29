# joeleisner.com: agent instructions

Joel Eisner's personal site: a cozy, late-90s/early-00s Apple + Aero look (iMac G3 plastic, Aqua gel buttons, Vista glass) built with modern, standards-first web techniques. It is also the production test bed for Backporch (Joel's IndieWeb project), so its microformats and discovery links must stay correct.

`CLAUDE.md` is a symlink to this file. Edit `AGENTS.md` only.

## Source of truth

- Design spec: `docs/superpowers/specs/2026-12-21-joeleisner-com-design.md`
- Approved mockups: `docs/superpowers/specs/mockups/`
- Plan: `docs/superpowers/plans/2026-12-21-site-restart.md`

When the code and the spec disagree, the spec wins. When a mockup and the spec disagree, the spec wins. When building visuals, **match the mockups**: compare screenshots in a browser before calling the work done, and say so plainly if you couldn't.

## Stack

- Astro 7.5, TypeScript (strict), **pnpm** (never npm). `mise.toml` pins the Node and pnpm versions. Cloudflare reads pnpm's version from `packageManager` in `package.json` instead, so change both together, then run `pnpm install` to update the lockfile.
- **Fully static output.** No adapter. Hosted on Cloudflare Workers static assets as the `www` Worker, configured in `wrangler.jsonc`.
- Web components via **Coven** (`@joeleisner/coven`, from JSR).
- Biome for linting and formatting (tabs).

## Commands

Tools and tasks are managed by [mise](https://mise.jdx.dev). `mise install && mise run dev` is the whole onboarding. Run `mise tasks` for the full list. Prefer these over calling `pnpm` directly: they use the pinned versions and install stale dependencies first. Extra arguments pass through to the underlying command.

When starting the dev server, use background mode: `mise run dev --background`. Manage it with `mise run dev:stop`, `dev:status` and `dev:logs`.

| Task | Command |
|---|---|
| Build | `mise run build` |
| Build and preview | `mise run preview` |
| Lint and format check | `mise run lint` (`mise run fmt` to fix) |
| Type check | `mise run check` |
| Unit tests | `mise run test` |
| Tests against the production build | `mise run test:build` |
| Browser tests (a11y, no-JS, motion, screenshots) | `mise run test:e2e` |
| Everything except browser tests | `mise run verify` |

`mise fmt` is mise's own formatter for `mise.toml`, not ours.

## Rules

### Browser support

This project's Baseline target is **Baseline Widely available**. Newer features (for example `@starting-style`, scroll-driven animations, `popover`/`commandfor` where they aren't yet Widely available) are allowed **only as progressive enhancement**. The page must work and read correctly without them.

### Progressive enhancement

- Every page works with JavaScript off.
- JS-only UI (for example Settings) stays hidden until its script runs.
- Prefer platform features over scripts: `popover` for menus, `<dialog>` for modals.

### Performance

- Animate only `transform` and `opacity`.
- **No `backdrop-filter`, and no SVG filters** on large or repeated surfaces.
- Never stack several heavy effects on one element. That's what sank the previous version of this site on phones.
- Texture and depth come from gradients, borders, box-shadows and small tiled images.

### Motion

- Every animation is gated on `prefers-reduced-motion: no-preference` **and** on the site-level Motion setting (`html[data-motion]`).
- Under reduced motion, slides become fades or nothing.

### Accessibility

- Target **WCAG 2.1 AA**: contrast, focus visibility, keyboard paths, landmarks and accessible names.
- Check accent colors used as text or under white text.

### CSS

- Use cascade layers in this order: `reset, tokens, typography, utilities, layout, ui, content`.
- Tokens use `light-dark()`.
- Per-page color comes from two variables (`--a1`, `--a2`). Every shade derives from them via `color-mix(in oklab, …)`.

### Custom elements

- Custom elements use the `j-` prefix.
- Layout regions are undefined `j-*` tags styled in the `layout` layer.

### IndieWeb

- Never remove or change the Backporch `<link>`s in the shared `<head>`.
- Keep the h-card, h-entry and h-feed markup valid (see the `indieweb-markup` skill).

### Content

- Entries marked `draft: true` render in dev only. They must never reach the production build, RSS or the sitemap.

## Git

- **Conventional Commits:** `feat:`, `fix:`, `refactor:`, `style:`, `perf:`, `test:`, `docs:`, `chore:`, `build:`. An optional scope is fine, e.g. `feat(menu): …`.
- Commits are signed. Never bypass signing.
- Never credit an AI tool in commits or PRs. Joel is the sole author.
- Don't commit to `main` directly. Use a branch.

## Skills

Project skills live in `.agents/skills/` (`.claude/skills` is a symlink to it). Load the relevant one before working in its area:

- `site-design`: the visual system (palette, accent pairs, Cream/Cocoa, glass, gel, card and well recipes), the header/menu/settings chrome, and the motion rules.
- `coven-components`: how to write Coven components that are progressively enhanced.
- `indieweb-markup`: the h-card, h-entry, h-feed and discovery links, plus how to verify them for Backporch.

Google's Modern Web Guidance skill (`modern-web-guidance`) is also installed for this project. Consult it for current platform APIs before reaching for a library or a legacy pattern. Its guidance assumes the same Baseline floor as this project.

- It's **pinned to `modern-web-guidance@1.0.5`**. Its commands call that exact version, never `@latest`. Telemetry is off in `.mwgrc`.
- Allow only that exact command (`npx -y modern-web-guidance@1.0.5 *`), never bare `npx *`.
- To upgrade, read the new release's `SKILL.md` and the skills.sh audit first, then re-run `npx -y modern-web-guidance@<version> install --telemetry=false` and re-apply the pin. The installer's audit may need `--bypass-audit`: Snyk flags the skill as "prompt injection" because it runs an unpinned `npx` package. Reviewed and pinned on 2026-12-21.

## Astro documentation

Full docs: https://docs.astro.build. Consult these before related work:

- [Routing, dynamic routes, middleware](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Styling](https://docs.astro.build/en/guides/styling/)
