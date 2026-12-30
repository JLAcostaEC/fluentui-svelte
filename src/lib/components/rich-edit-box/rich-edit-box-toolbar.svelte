<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { flip, hide, offset, shift } from '@floating-ui/dom';
	import { getTabspotAttributes } from 'tabspot';
	import MoreHorizontalRegular from 'fluentui-icons-svelte/MoreHorizontalRegular.svelte';
	import { Button, Tooltip } from '#lib/index.js';
	import { COMMANDS } from './commands.ts';
	import type { Attachment } from 'svelte/attachments';
	import type { RichEditBoxCommand, RichEditBoxLabels, RichEditBoxToolbarProps } from './types.ts';

	type Props = Pick<RichEditBoxToolbarProps, 'isActive' | 'isEnabled' | 'run'> & {
		ref?: HTMLDivElement | null;
		groups: readonly (readonly RichEditBoxCommand[])[];
		labels: RichEditBoxLabels;
		/** The accessible name of the toolbar. */
		label: string;
		/** The id of the element the commands apply to. */
		controls: string;
		compact?: boolean;
		/** Replaces the commands, and receives them to place them where it wants. */
		custom?: Snippet<[Snippet]>;
	};

	let {
		ref = $bindable(null),
		groups,
		isActive,
		isEnabled,
		run,
		labels,
		label,
		controls,
		compact = false,
		custom
	}: Props = $props();

	let expanded = $state(false);
	let mac = $state(false);

	const shown = $derived(compact && !expanded ? groups.slice(0, 1) : groups);

	const tabspotAttributes = getTabspotAttributes({
		root: { manageSpecialKeys: { Home: true, End: true } },
		mover: { axis: 'horizontal', cyclic: true, items: 'button', skip: ':disabled' }
	});

	const tooltipPosition = { middleware: [offset(8), flip(), shift({ padding: 8 }), hide()] };

	/** The focus stays in the text when a command is clicked, but a field needs it. */
	function keepFocus(event: MouseEvent) {
		if (!(event.target as Element).closest('input, select, textarea')) event.preventDefault();
	}

	onMount(() => {
		mac = /mac|iphone|ipad/i.test(navigator.platform);
	});
</script>

<div
	{...tabspotAttributes}
	bind:this={ref}
	class="fs-rich-edit-box-toolbar"
	role="toolbar"
	aria-label={label}
	aria-controls={controls}
	onmousedown={keepFocus}
>
	{#if custom}
		{@render custom(commandGroups)}
	{:else}
		{@render commandGroups()}
	{/if}
</div>

{#snippet commandGroups()}
	<div class={['groups', { compact }]}>
		{#each shown as group, index (index)}
			<div class="group" role="group">
				{#each group as command (command)}
					{@render commandButton(command)}
				{/each}
				{#if compact && index === 0 && groups.length > 1}
					<Tooltip
						withArrow
						hideDelay={0}
						relationship="inaccessible"
						content={labels.more}
						positionConfig={tooltipPosition}
					>
						{#snippet children(_, attach)}
							<Button
								type="button"
								appearance="subtle"
								aria-label={labels.more}
								aria-expanded={expanded}
								onclick={() => (expanded = !expanded)}
								{@attach attach}
							>
								<MoreHorizontalRegular aria-hidden="true" />
							</Button>
						{/snippet}
					</Tooltip>
				{/if}
			</div>
		{/each}
	</div>
{/snippet}

{#snippet commandButton(command: RichEditBoxCommand)}
	{@const { icon: Icon, isActive: toggles, keys } = COMMANDS[command]}
	{@const active = isActive(command)}
	{@const shortcut = keys?.replace('Mod', mac ? '⌘' : 'Ctrl')}
	<Tooltip
		withArrow
		hideDelay={0}
		relationship="inaccessible"
		content={shortcut ? `${labels[command]} (${shortcut})` : labels[command]}
		positionConfig={tooltipPosition}
	>
		{#snippet children(_: unknown, attach: Attachment)}
			<Button
				type="button"
				appearance={active ? 'accent' : 'subtle'}
				disabled={!isEnabled(command)}
				aria-label={labels[command]}
				aria-pressed={toggles ? active : undefined}
				aria-keyshortcuts={keys?.replace('Mod', mac ? 'Meta' : 'Control')}
				onclick={() => run(command)}
				{@attach attach}
			>
				<Icon aria-hidden="true" />
			</Button>
		{/snippet}
	</Tooltip>
{/snippet}

<style>
	.fs-rich-edit-box-toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem;
		padding: 0.25rem;

		&:has(> .groups.compact:only-child) {
			padding: 0;
		}

		& .groups {
			display: contents;

			&.compact {
				display: flex;
				flex-direction: column;
				gap: 0.25rem;
			}
		}

		& .group {
			display: flex;
			flex-wrap: wrap;
			gap: 0.125rem;
		}

		& .groups:not(.compact) .group:not(:last-child),
		& .groups:not(.compact, :last-child) .group:last-child {
			padding-inline-end: 0.25rem;
			border-inline-end: 1px solid var(--fs-divider-stroke-default);
		}

		& .compact .group:not(:first-child) {
			padding-block-start: 0.25rem;
			border-block-start: 1px solid var(--fs-divider-stroke-default);
		}

		/* The tooltip of a button may open over the row above, which stays clickable. */
		& :global(.fs-tooltip) {
			pointer-events: none;
		}

		& .group :global(.fs-button) {
			flex: none;
			inline-size: 2rem;
			block-size: 2rem;
			padding: 0;
		}

		& :global(.fs-button svg) {
			inline-size: 1.25rem;
			block-size: 1.25rem;
			fill: currentColor;
		}
	}
</style>
