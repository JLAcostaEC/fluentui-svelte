<script lang="ts">
	import { on } from 'svelte/events';
	import { Avatar, Tooltip } from '#lib/index.js';
	import { pxToRem } from '#internal';
	import type { AvatarProps } from '../avatar/type.ts';
	import type { AvatarGroupProps } from './types.ts';

	let {
		items,
		max,
		size = 32,
		layout = 'stack',
		overflowLabel = (names) => `${names.length} more people`,
		overflowTooltip = (names) => (names.length <= 3 ? names.join(', ') : 'View more people'),
		avatar,
		ref = $bindable(null),
		class: classes,
		style,
		...attributes
	}: AvatarGroupProps = $props();

	const limit = $derived(Math.max(0, Math.min(max ?? items.length, layout === 'pie' ? 3 : items.length)));
	const visible = $derived(items.slice(0, limit));
	const hidden = $derived(items.slice(limit));
	const hiddenNames = $derived(hidden.map((item) => item.name ?? 'Avatar'));

	/** A pie slice crops a square avatar: halves keep the full size, quarters take half of it. */
	const pieSize = (index: number) => (visible.length === 3 && index > 0 ? Math.round(size / 2) : size);

	const avatarProps = (item: AvatarProps, index: number): AvatarProps =>
		layout === 'pie'
			? { ...item, size: pieSize(index), shape: 'square', badge: undefined, active: undefined }
			: { ...item, size };

	let tooltipOpen = $state(false);
	let showList = $state(false);
	let overflowButton: HTMLButtonElement | null = $state(null);
	let tooltipRef: HTMLElement | null = $state(null);

	const closeList = () => {
		showList = false;
		tooltipOpen = false;
	};

	// The list stays open until a click lands outside the button and the list.
	$effect(() => {
		if (!showList) return;

		return on(document, 'click', (e) => {
			const target = e.target as Node;
			if (!overflowButton?.contains(target) && !tooltipRef?.contains(target)) closeList();
		});
	});
</script>

<!--
	@component
	A group of avatars that shows a limited number of people and collapses the rest into a `+N` button.
	- Usage:
    ```tsx
    <script>
      import { AvatarGroup } from 'fluentui-svelte';
    </script>

    <AvatarGroup max={3} items={[{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }, { name: 'Kim Lee' }, { name: 'Jo Park' }]} />
    ```
 -->
{#snippet renderAvatar(item: AvatarProps, index: number)}
	{#if avatar}
		{@render avatar({ props: avatarProps(item, index), index })}
	{:else}
		<Avatar {...avatarProps(item, index)} />
	{/if}
{/snippet}

{#snippet overflowContent()}
	{#if showList}
		<ul class="fs-avatar-group-list">
			{#each hidden as item, index (index)}
				<li>
					<Avatar {...item} size={24} active={undefined} aria-hidden="true" />
					<span>{item.name ?? 'Avatar'}</span>
				</li>
			{/each}
		</ul>
	{:else}
		{overflowTooltip(hiddenNames)}
	{/if}
{/snippet}

<div
	{...attributes}
	role="group"
	bind:this={ref}
	class={['fs-avatar-group', layout, classes]}
	style="--fs-avatar-group-size: {pxToRem(size)}; {style ?? ''}"
>
	{#if layout === 'pie'}
		{#if visible.length}
			<span class={['pie', `count-${visible.length}`]}>
				{#each visible as item, index (index)}
					<span class="slice">{@render renderAvatar(item, index)}</span>
				{/each}
			</span>
		{/if}
	{:else}
		{#each visible as item, index (index)}
			<span class="item">{@render renderAvatar(item, index)}</span>
		{/each}
	{/if}
	{#if hidden.length}
		<Tooltip
			bind:open={tooltipOpen}
			bind:preventClose={showList}
			bind:ref={tooltipRef}
			content={overflowContent}
			relationship="description"
			withArrow
			onVisibleChange={(visible) => {
				if (!visible) showList = false;
			}}
		>
			{#snippet children(props, attach)}
				<button
					{...props}
					{@attach attach}
					bind:this={overflowButton}
					type="button"
					class="item overflow"
					aria-label={overflowLabel(hiddenNames)}
					aria-expanded={showList}
					onclick={() => {
						showList = !showList;
						tooltipOpen = showList;
					}}
				>
					+{hidden.length}
				</button>
			{/snippet}
		</Tooltip>
	{/if}
</div>

<style>
	.fs-avatar-group {
		--fs-avatar-group-gap: 0.125rem;
		display: inline-flex;
		align-items: center;
		&.spread,
		&.pie {
			gap: calc(var(--fs-avatar-group-size) / 4);
		}
		/* Positioned like the avatars inside them, so each item paints over the previous one. */
		& .item {
			position: relative;
			display: inline-flex;
			flex-shrink: 0;
		}
		&.stack .item:not(:first-child) {
			margin-left: calc(var(--fs-avatar-group-size) / -4);
		}
		/*
		 * Each avatar is cut where the next one overlaps it, so the next one sits on top with a gap around it.
		 * The mask goes on the avatar, not the item: a tooltip rendered inside the item must stay whole.
		 */
		&.stack .item:not(:last-child) :global(.fs-avatar) {
			--fs-mask: radial-gradient(
				circle at calc(var(--fs-avatar-group-size) * 1.25) 50%,
				transparent calc(var(--fs-avatar-group-size) / 2 + var(--fs-avatar-group-gap)),
				#000 calc(var(--fs-avatar-group-size) / 2 + var(--fs-avatar-group-gap) + 0.5px)
			);
			-webkit-mask-image: var(--fs-mask);
			mask-image: var(--fs-mask);
		}
		& .overflow {
			align-items: center;
			justify-content: center;
			width: var(--fs-avatar-group-size);
			height: var(--fs-avatar-group-size);
			padding: 0;
			border-radius: 50%;
			box-sizing: border-box;
			border: 1px solid var(--fs-control-stroke-default);
			background: var(--fs-control-fill-default);
			color: var(--fs-text-primary);
			font: inherit;
			font-size: calc(var(--fs-avatar-group-size) / 2.4);
			font-weight: 500;
			cursor: pointer;
			&:hover {
				background: var(--fs-control-fill-secondary);
			}
			&:active,
			&[aria-expanded='true'] {
				background: var(--fs-control-fill-tertiary);
				color: var(--fs-text-secondary);
			}
			&:focus-visible {
				outline: 0.125rem solid var(--fs-focus-stroke-outer);
				outline-offset: 0.063rem;
			}
		}
		& .pie {
			position: relative;
			flex-shrink: 0;
			width: var(--fs-avatar-group-size);
			height: var(--fs-avatar-group-size);
			border-radius: 50%;
			overflow: hidden;
		}
		/* Every slice centers its avatar and crops what does not fit. */
		& .slice {
			position: absolute;
			display: flex;
			align-items: center;
			justify-content: center;
			overflow: hidden;
			inset: 0;
			& > :global(*) {
				flex-shrink: 0;
			}
		}
		& .count-2 .slice,
		& .count-3 .slice:first-child {
			width: calc(50% - var(--fs-avatar-group-gap) / 2);
		}
		& .count-2 .slice:last-child,
		& .count-3 .slice:not(:first-child) {
			left: auto;
			right: 0;
		}
		& .count-3 .slice:not(:first-child) {
			width: calc(50% - var(--fs-avatar-group-gap) / 2);
			height: calc(50% - var(--fs-avatar-group-gap) / 2);
		}
		& .count-3 .slice:last-child {
			top: auto;
		}
	}
	.fs-avatar-group-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		max-height: 15rem;
		margin: 0;
		padding: 0.25rem;
		overflow-y: auto;
		list-style: none;
		& li {
			display: flex;
			align-items: center;
			gap: 0.5rem;
			font-size: var(--fs-body2-font-size);
		}
	}
</style>
