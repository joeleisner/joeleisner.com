---
name: indieweb-markup
description: Use when touching the homepage h-card, blog h-entry/h-feed, the shared <head>, RSS, sitemap, avatar files, or anything Backporch (Joel's IndieWeb server) reads from joeleisner.com, and when verifying that markup.
---

# IndieWeb markup

joeleisner.com is Backporch's production test bed. Backporch (`backporch.joeleisner.com`) links the site through `<link rel>` discovery, reads the h-card, imports the avatar, and later sends and receives Webmentions. Broken markup breaks Backporch.

## Shared `<head>` (every page, verbatim)

```html
<link rel="indieauth-metadata" href="https://backporch.joeleisner.com/.well-known/oauth-authorization-server">
<link rel="webmention" href="https://backporch.joeleisner.com/webmention">
```

Also include:

- `<link rel="alternate" type="application/rss+xml" href="/rss.xml" title="…">`
- `<link rel="sitemap" href="/sitemap.xml">`. Backporch polls exactly `/sitemap.xml`, so keep it at that path (`src/pages/sitemap.xml.ts`)
- a canonical URL
- `SEO.astro` meta

## h-card (homepage welcome window only)

```html
<article class="h-card">
	<img class="u-photo" src="https://joeleisner.com/avatar.webp" alt="…">  <!-- WebP, never SVG -->
	<h1><span class="p-name">Joel Eisner</span></h1>
	<a class="u-url u-uid" href="https://joeleisner.com/" rel="me">…</a>
	<span class="p-job-title">…</span> <span class="p-org">VCU</span>
	<span class="p-locality">Richmond</span>, <span class="p-region">VA</span>
	<p class="p-note">…</p>
	<a rel="me" href="…">…</a>  <!-- each profile link -->
</article>
```

- **`u-photo` must be a raster image.** Porch accepts PNG, JPEG, GIF and **static** WebP, and rejects SVG. The source is `src/assets/avatar.svg` (transparent). The WebP is generated from it.
- `u-photo`, `u-url` and `u-uid` must be absolute or resolve to `https://joeleisner.com/`.
- There is exactly one representative h-card: the one on `/` whose `u-url` equals the page URL.

## Blog

- **Index:** `class="h-feed"` with a `p-name`. Each item is an `h-entry` with `p-name`/`u-url`, `dt-published` and `p-summary`.
- **Post:** the `<article class="h-entry">` contains:
  - `p-name`
  - `dt-published` (a `<time datetime>` in ISO 8601)
  - `u-url` (the permalink)
  - `p-summary`
  - `e-content`, wrapping the rendered body only
  - `p-author h-card`, a minimal card linking to `/` with name and photo
- Drafts (`draft: true`) never appear in production, RSS or the sitemap.

## Verify

1. `mise run build`.
2. Parse `dist/index.html`, `dist/blog/index.html` and a post with the mf2 parser tests (`mise run test:build`). Assert:
   - h-card `name`, `url` and a `photo` ending in `.webp`
   - h-feed children are h-entries
   - each post has `name`, `published`, `url`, `content` and `author`
3. Check the two Porch `<link>`s are present in every built HTML file.
4. **Production check (Joel, after deploy):** add or refresh the site in Backporch. Confirm it verifies, the profile shows the name and photo, and the avatar imports. Optionally point a local dev Porch (its `devnet` build allows `*.localhost`) at `mise run preview` first.
