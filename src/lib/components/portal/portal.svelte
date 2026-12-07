<script lang="ts">
	import { getAllContexts, mount, unmount } from 'svelte';
	import { RenderSoC } from '#internal';
	import type { PortalProps } from './types.ts';

	let {
		ref = $bindable(null),
		children,
		mountNode,
		disabled = false,
		class: classes,
		...attributes
	}: PortalProps = $props();

	// Content mounted elsewhere still reads the contexts of the place it is declared in.
	const context = getAllContexts();
	let host = $state<Element | null>(null);

	$effect(() => {
		if (disabled) {
			host = null;
			return;
		}
		if (typeof mountNode !== 'string') {
			host = mountNode ?? document.body;
			return;
		}

		// A selector is watched: the content moves when its element appears and comes back when it leaves.
		const selector = mountNode;
		const find = () => (host = document.querySelector(selector));
		find();

		const observer = new MutationObserver(find);
		observer.observe(document.body, { childList: true, subtree: true });

		return () => observer.disconnect();
	});

	$effect(() => {
		if (!host) return;

		const instance = mount(RenderSoC, { target: host, props: { SoC: content }, context });

		return () => unmount(instance);
	});
</script>

<!--
@component
A portal renders its content in another element of the document, `document.body` by default, out of the overflow and
stacking context of the place it is declared in. The content keeps the Svelte context of that place.

- Usage:
  ```tsx
  <script>
    import { Portal } from 'fluentui-svelte';
  </script>

  <Portal>
    <p>Rendered at the end of the body.</p>
  </Portal>
  ```
-->
{#snippet content()}
	<div {...attributes} class={['fs-portal', classes]} bind:this={ref}>
		{@render children?.()}
	</div>
{/snippet}

{#if !host}
	{@render content()}
{/if}
