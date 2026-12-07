# Portal

> Part of fluentui-svelte. Read the global guide first (setup, rules and pitfalls): https://fluentui-svelte.dev/docs/llms.md, also shipped as node_modules/fluentui-svelte/skills/fluentui-svelte/SKILL.md

A portal renders its content in another element of the document, `document.body` by default, out of the overflow and stacking context of the place it is declared in. The content keeps the Svelte context of that place.

## Usage

Wrap content that has to escape a clipped or stacked container, such as a custom overlay. Pass `mountNode` to move it into another element instead of the body. The content sits in a `div.fs-portal` that takes the `class` and the attributes.

- Svelte context still flows from the place the portal is declared in, but DOM events bubble from the mount node.
- The content inherits from its mount node, not from the declared place: `dir`, and CSS variables such as a local accent. Mount it inside the element that sets them, or set `dir` on the portal.
- Moving to another mount node, or turning `disabled` on or off, renders the content again: its local state resets.
- On the server the content renders in place; it moves once the page hydrates.

```svelte
<script>
	import { Portal } from 'fluentui-svelte';

	let mount = $state();
</script>

<Portal>
	<p>Rendered at the end of the body.</p>
</Portal>

<Portal mountNode={mount}>
	<p>Rendered in the element below.</p>
</Portal>
<div bind:this={mount}></div>
```

## Examples

### Selector

`mountNode` also takes a CSS selector. The content stays in place until an element appears or its attributes match. The portal keeps that element until it leaves the document or `mountNode` changes.

```svelte
<script>
	import { Portal, ToggleSwitch } from 'fluentui-svelte';

	let showTarget = $state(false);
</script>

<ToggleSwitch bind:checked={showTarget} label="Show the target" />
<Portal mountNode="#portal-target">
	<p>Waits for #portal-target.</p>
</Portal>
{#if showTarget}
	<div id="portal-target"></div>
{/if}
```

### Disabled

`disabled` keeps the content where it is declared. Turning it off moves the content back to its mount node.

```svelte
<script>
	import { Portal, ToggleSwitch } from 'fluentui-svelte';

	let disabled = $state(false);
	let mount = $state();
</script>

<ToggleSwitch bind:checked={disabled} label="Disabled" />
<Portal mountNode={mount} {disabled}>
	<p>Moves between the boxes.</p>
</Portal>
<div bind:this={mount}></div>
```

## Component Props

<!-- props:PortalProps -->

| Name                                                | Type                                        | Default | Description                                                                                                                                                                            |
| --------------------------------------------------- | ------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ref` _bindable_                                    | `HTMLElement` &#124; `null`                 |         | The DOM reference of the portal element.                                                                                                                                               |
| `children`                                          | `Snippet`                                   |         | The content rendered in the mount node.                                                                                                                                                |
| `mountNode`                                         | `HTMLElement` &#124; `string` &#124; `null` |         | The element, or a CSS selector for it, the content is moved into. Falls back to `document.body`; a selector that matches nothing keeps the content in place until its element appears. |
| `disabled`                                          | `boolean`                                   | `false` | Keeps the content where it is declared instead of moving it.                                                                                                                           |
| `HTMLAttributes<HTMLDivElement>` without `children` |                                             |         |                                                                                                                                                                                        |

<!-- /props:PortalProps -->
