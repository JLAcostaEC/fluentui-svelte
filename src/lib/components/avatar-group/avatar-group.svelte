<script lang="ts">
	import { Avatar } from '#lib/index.js';
	import { pxToRem } from '#internal';
	import type { AvatarGroupProps } from './types.ts';

	let {
		items,
		max,
		size = 32,
		layout = 'stack',
		overflowLabel = (names) => `${names.length} more: ${names.join(', ')}`,
		ref = $bindable(null),
		class: classes,
		style,
		...attributes
	}: AvatarGroupProps = $props();

	const visible = $derived(items.slice(0, Math.max(0, max ?? items.length)));
	const hidden = $derived(items.slice(visible.length));
	const hiddenNames = $derived(hidden.map((item) => item.name ?? 'Avatar'));
</script>

<!--
	@component
	A group of avatars that shows a limited number of people and collapses the rest into a `+N` item.
	- Usage:
    ```tsx
    <script>
      import { AvatarGroup } from 'fluentui-svelte';
    </script>

    <AvatarGroup max={3} items={[{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }, { name: 'Kim Lee' }, { name: 'Jo Park' }]} />
    ```
 -->
<div
	{...attributes}
	role="group"
	bind:this={ref}
	class={['fs-avatar-group', layout, classes]}
	style="--fs-avatar-group-size: {pxToRem(size)}; {style ?? ''}"
>
	{#each visible as item, index (index)}
		<span class="item">
			<Avatar {...item} {size} />
		</span>
	{/each}
	{#if hidden.length}
		<span class="item overflow" role="img" aria-label={overflowLabel(hiddenNames)} title={hiddenNames.join(', ')}>
			+{hidden.length}
		</span>
	{/if}
</div>

<style>
	.fs-avatar-group {
		/* The ring that separates stacked avatars takes the color of the surface behind the group. */
		--fs-avatar-group-ring: var(--fs-solid-background-base);
		display: inline-flex;
		align-items: center;
		&.spread {
			gap: calc(var(--fs-avatar-group-size) / 4);
		}
		&.stack .item:not(:first-child) {
			margin-left: calc(var(--fs-avatar-group-size) / -4);
		}
		&.stack .item {
			border-radius: 50%;
			box-shadow: 0 0 0 0.125rem var(--fs-avatar-group-ring);
		}
		& .item {
			display: inline-flex;
		}
		& .overflow {
			align-items: center;
			justify-content: center;
			width: var(--fs-avatar-group-size);
			height: var(--fs-avatar-group-size);
			border-radius: 50%;
			box-sizing: border-box;
			border: 1px solid var(--fs-control-stroke-default);
			background: var(--fs-control-fill-default);
			color: var(--fs-text-secondary);
			font-size: calc(var(--fs-avatar-group-size) / 2.4);
			font-weight: 500;
			user-select: none;
		}
	}
</style>
