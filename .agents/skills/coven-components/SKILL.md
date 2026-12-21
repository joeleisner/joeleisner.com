---
name: coven-components
description: Use when writing or changing any interactive web component on joeleisner.com (custom elements, client scripts, anything importing @joeleisner/coven), to follow Coven's API and the site's progressive-enhancement pattern.
---

# Coven components

Coven (`@joeleisner/coven`, published on JSR) is Joel's own small library for web components. **Check the installed API before writing code:** read `node_modules/@joeleisner/coven/README.md`. Its source and docs live in `docs/` of the repo `github.com/joeleisner/coven`; Joel's local checkout may lag behind JSR. These notes were written against 0.5.x.

## Vocabulary

- **`Familiar`:** a base `HTMLElement` class with hooks `setup(signal)` (runs in the constructor), `connected(signal)` (runs once the DOM is ready) and `disconnected()`. `this.signal` is a fresh `AbortSignal` for each connection.
- **Hexes** (`@joeleisner/coven/hexes`):
  - `$bewitch`, `$attr` (two-way attribute/property binding), `$prop`, `$on`, `$shdw`, `$template`
  - observers: `$mut`, `$scry` (IntersectionObserver), `$morph` (ResizeObserver)
  - `$soul` (lifecycle for plain elements)

  They auto-wire the element's signal.
- **Charms** (`@joeleisner/coven/charms`):
  - `$define` (an idempotent `customElements.define`)
  - `$on` (you pass the signal)
  - `$emit`, `$wake`, `$assert`, `$error`

  Charms are stateless.

## Site pattern

1. **Server-render the markup.** Write the component's HTML in the `.astro` file. Use a declarative shadow root (`<template shadowrootmode="open">`) only when encapsulation earns its keep. Otherwise use light DOM, so site CSS and layers apply.
2. **Work without JS.** The no-JS state must be usable, or the element must be `hidden` until it's defined:
   ```css
   j-thing:not(:defined) { display: none; }  /* or start with [hidden] and remove it in connected() */
   ```
3. **Enhance in `connected(signal)`:**
   - bind events with the hex `$on` (no manual removal needed). **Careful:** the hex bewitches the element you pass it, so for listeners on elements *outside* the component (`document`, a menu button, a dialog) use the **charm** `$on` with `signal`, so they are cleaned up when the component disconnects (see `src/components/Settings.astro`)
   - bind state with `$attr` so it's reflected as an attribute CSS can style
4. **Register once** with `$define('j-name', class extends Familiar { … })` in the component's `<script>`.
5. **Name with the `j-` prefix.** Expose styling hooks through `part` and attributes, not inline styles.
6. **No `console.log`** left in shipped code.
7. **Gate motion:** respect `html[data-motion]` and `prefers-reduced-motion` in both CSS and JS.
8. **View transitions:** if they're enabled, re-sync on `astro:after-swap` using `$on(document, { type: 'astro:after-swap', callback })`.

## Skeleton

```astro
<j-example hidden>
	<button type="button">Do the thing</button>
</j-example>

<script>
	import { Familiar } from "@joeleisner/coven";
	import { $define } from "@joeleisner/coven/charms";
	import { $attr, $on } from "@joeleisner/coven/hexes";

	$define("j-example", class extends Familiar {
		declare active: boolean;

		connected() {
			const button = this.querySelector("button")!;
			$attr<boolean>(this, { name: "active", value: false });
			$on(button, { type: "click", callback: () => { this.active = !this.active; } });
			this.hidden = false;
		}
	});
</script>
```

## Prefer the platform

Before writing a component, check whether HTML already does the job:

- menus: `popover`
- modals: `<dialog>` (`showModal()`)
- disclosure: `<details>`

Coven handles what the platform can't, for example persisting settings.
