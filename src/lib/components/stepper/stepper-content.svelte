<script lang="ts">
	import { onMount } from 'svelte';
	import CheckmarkFilled from 'fluentui-icons-svelte/CheckmarkFilled.svelte';
	import DismissFilled from 'fluentui-icons-svelte/DismissFilled.svelte';
	import ImportantFilled from 'fluentui-icons-svelte/ImportantFilled.svelte';
	import { RenderSoC } from '#internal';
	import { requireStepperContext } from './stepper-context.ts';
	import type { StepperContentProps } from './types.ts';

	let {
		title,
		subtitle,
		icon,
		hideNumber,
		status: _status,
		ref = $bindable(null),
		class: classes,
		children,
		...attributes
	}: StepperContentProps = $props();

	const context = requireStepperContext();
	const { config } = context;

	const initialIndex = context.methods.nextIndex();
	const index = $derived.by(() => {
		const current = ref ? context.state.steps.indexOf(ref) : -1;
		return current === -1 ? initialIndex : current;
	});

	onMount(() => ref && context.methods.registerStep(ref));

	const isActive = $derived(config.activeStep === index);
	const status = $derived.by(() => {
		if (_status || config.activeStep === undefined) return _status;
		if (isActive) return 'current';
		return index < config.activeStep ? 'completed' : 'pending';
	});

	// Without a label, the icon is decorative: `aria-current` tells the current step, and the rest are pending.
	const label = $derived.by(() => {
		if (status === 'completed') return config.completedLabel;
		if (status === 'warning') return config.warningLabel;
		if (status === 'error') return config.errorLabel;
	});
	const Icon = $derived.by(() => {
		if (icon) return icon;
		if (status === 'completed') return CheckmarkFilled;
		if (status === 'warning') return ImportantFilled;
		if (status === 'error') return DismissFilled;
	});
	const showNumber = $derived(!Icon && !(hideNumber ?? config.hideNumbers));
</script>

<!--
	@component
	One step of a `Stepper`: its number or icon, its title and its content.

	- Usage:
	```tsx
	<StepperContent title="Shipping" subtitle="2 days">Your address</StepperContent>
	```
-->
<li
	{...attributes}
	bind:this={ref}
	style:--fs-stepper-line-width={config.lineWidth === undefined ? undefined : `${config.lineWidth}px`}
	aria-current={isActive || status === 'current' ? 'step' : attributes['aria-current']}
	class={[
		'fs-stepper-content',
		config.appearance,
		config.orientation,
		config.titlePosition,
		`align-${config.titleAlign}`,
		config.size,
		status,
		{ single: config.activeStep !== undefined },
		classes
	]}
>
	<div class="header">
		<span
			class={['marker', { custom: icon }]}
			role={label ? 'img' : undefined}
			aria-label={label}
			aria-hidden={label || showNumber ? undefined : true}
		>
			{#if Icon}
				<RenderSoC SoC={Icon} />
			{:else if showNumber}
				{index + 1}
			{/if}
		</span>
		<div class="step-text">
			<div class="step-title">
				{#if typeof title === 'string'}
					{title}
				{:else}
					{@render title?.()}
				{/if}
			</div>
			{#if subtitle}
				<div class="step-subtitle">
					{#if typeof subtitle === 'string'}
						{subtitle}
					{:else}
						{@render subtitle()}
					{/if}
				</div>
			{/if}
		</div>
	</div>
	{#if children}
		<div class="content" hidden={config.activeStep !== undefined && !isActive}>
			{@render children()}
		</div>
	{/if}
</li>

<style>
	.fs-stepper-content {
		--fs-stepper-marker-size: 2rem;
		--fs-stepper-icon-size: 1rem;
		--fs-stepper-line-width: 1px;
		--fs-stepper-line-color: var(--fs-control-strong-stroke-disabled);
		/* The center of the marker, from the start of the step. */
		--fs-stepper-center: calc(var(--fs-stepper-marker-size) / 2);
		--fs-stepper-text-padding: 0 0.5rem;
		--fs-stepper-line-offset: calc((var(--fs-stepper-marker-size) - var(--fs-stepper-line-width)) / 2);
		position: relative;
		min-width: 0;
		text-align: start;

		&.small {
			--fs-stepper-marker-size: 1.5rem;
			--fs-stepper-icon-size: 0.75rem;
		}
		&.large {
			--fs-stepper-marker-size: 2.5rem;
			--fs-stepper-icon-size: 1.25rem;
			--fs-stepper-line-width: 2px;
			& > .header {
				font-size: var(--fs-subtitle2-font-size);
				line-height: var(--fs-subtitle2-line-height);
				& .step-subtitle {
					font-size: var(--fs-body2-font-size);
					line-height: var(--fs-body2-line-height);
				}
			}
		}

		& > .header {
			display: flex;
			align-items: flex-start;
		}
		& .marker {
			display: grid;
			flex-shrink: 0;
			place-items: center;
			box-sizing: border-box;
			width: var(--fs-stepper-marker-size);
			height: var(--fs-stepper-marker-size);
			border: 1px solid transparent;
			border-radius: 50%;
			font-weight: 600;
			& :global(svg) {
				width: var(--fs-stepper-icon-size);
				height: var(--fs-stepper-icon-size);
			}
			&.custom :global(svg) {
				width: calc(var(--fs-stepper-icon-size) + 0.25rem);
				height: calc(var(--fs-stepper-icon-size) + 0.25rem);
			}
		}
		& .step-text {
			min-width: 0;
			overflow-wrap: break-word;
		}
		& .step-title {
			font-weight: 600;
		}
		& .step-subtitle {
			color: var(--fs-text-secondary);
			font-size: var(--fs-caption-font-size);
			line-height: var(--fs-caption-line-height);
		}
		& > .content {
			min-width: 0;
			&[hidden] {
				display: none;
			}
		}
		&.pending > .header {
			& .marker,
			& .step-title {
				color: var(--fs-text-secondary);
			}
			& .step-title {
				font-weight: 400;
			}
		}
		&.warning {
			--fs-stepper-status-color: var(--fs-system-caution);
		}
		&.error {
			--fs-stepper-status-color: var(--fs-system-critical);
		}
		&:is(.warning, .error) > .header .step-title {
			color: var(--fs-stepper-status-color);
		}

		&.inline > .header > .step-text {
			display: flex;
			flex-direction: column;
			justify-content: center;
			min-height: var(--fs-stepper-marker-size);
		}
		&.below > .header {
			flex-direction: column;
			gap: 0.5rem;
		}
		&.align-center {
			--fs-stepper-text-padding: 0.25rem;
			text-align: center;
			&.below {
				--fs-stepper-center: 50%;
				& > .header {
					align-items: center;
				}
			}
		}
		&.align-right {
			--fs-stepper-text-padding: 0.5rem 0;
			text-align: end;
			&.below {
				--fs-stepper-center: calc(100% - var(--fs-stepper-marker-size) / 2);
				& > .header {
					align-items: flex-end;
				}
			}
		}

		/* The line that joins a step to the next one. */
		&.vertical:not(:last-child)::after,
		&.horizontal:not(:last-child) > .header::after {
			content: '';
		}

		&.vertical {
			&::after {
				border-inline-start: var(--fs-stepper-line-width) solid;
				border-color: var(--fs-stepper-line-color);
			}
			&.inline {
				&:not(:last-child) {
					padding-block-end: 1.5rem;
				}
				&::after {
					position: absolute;
					inset-block: calc(var(--fs-stepper-marker-size) + 0.25rem) 0.25rem;
					inset-inline-start: var(--fs-stepper-line-offset);
				}
				& > .header {
					gap: 1rem;
					& > .step-text {
						flex: 1;
					}
				}
				& > .content {
					margin-block-start: 0.5rem;
					padding-inline-start: calc(var(--fs-stepper-marker-size) + 1rem);
				}
			}
			&.below {
				&::after {
					display: block;
					height: 1.5rem;
					margin-block: 0.5rem;
					margin-inline-start: calc(var(--fs-stepper-center) - var(--fs-stepper-line-width) / 2);
				}
				& > .content {
					margin-block-start: 0.25rem;
				}
			}
		}

		&.horizontal {
			& > .header::after {
				border-block-start: var(--fs-stepper-line-width) solid;
				border-color: var(--fs-stepper-line-color);
			}
			&.below {
				flex: 1 1 0;
				& > .header {
					position: relative;
					&::after {
						position: absolute;
						inset-block-start: var(--fs-stepper-line-offset);
						inset-inline-start: calc(var(--fs-stepper-center) + var(--fs-stepper-marker-size) / 2 + 0.5rem);
						width: calc(100% - var(--fs-stepper-marker-size) - 1rem);
					}
				}
				& > .content {
					margin-block-start: 0.25rem;
				}
				& > .header > .step-text,
				& > .content {
					padding-inline: var(--fs-stepper-text-padding);
				}
			}
			/* Every line has the same length, and the last step only takes the width of its title. */
			&.inline {
				flex: 1 1 auto;
				&:last-child:not(:has(> .content)) {
					flex-grow: 0;
				}
				& > .header {
					gap: 0.5rem;
					&::after {
						flex: 1 0 1rem;
						margin-block-start: var(--fs-stepper-line-offset);
						margin-inline: 0.25rem 0.75rem;
					}
				}
				& > .content {
					/* The text does not widen the step. */
					box-sizing: border-box;
					width: 0;
					min-width: 100%;
					padding-inline: calc(var(--fs-stepper-marker-size) + 0.5rem) 0.75rem;
					text-align: start;
				}
			}
			/* The headers share the first row, and the only content that shows takes the whole row below them. */
			&.single {
				display: contents;
				& > .header {
					min-width: 0;
				}
				&.below > .header {
					/* Without a width, the content would fit in their row. */
					flex: 1 1 1px;
				}
				&.inline > .header {
					flex: 1 1 auto;
				}
				&.inline:last-child > .header {
					flex-grow: 0;
				}
				& > .content {
					order: 1;
					flex: 0 0 100%;
					margin-block-start: 0;
					padding-inline: 0;
					text-align: start;
				}
			}
		}

		&.accent {
			& > .header > .marker {
				background: var(--fs-accent-fill-default);
				color: var(--fs-text-on-accent-primary);
			}
			&.pending > .header > .marker {
				border-color: var(--fs-control-strong-stroke-disabled);
				background: transparent;
				color: var(--fs-text-secondary);
			}
			&:is(.warning, .error) > .header > .marker {
				background: var(--fs-stepper-status-color);
			}
			&.completed {
				--fs-stepper-line-color: var(--fs-accent-fill-default);
			}
		}
		&.standard {
			& > .header > .marker {
				border-color: var(--fs-control-strong-stroke-disabled);
				background: var(--fs-control-fill-default);
			}
			&.current > .header > .marker {
				border-color: var(--fs-accent-fill-default);
				color: var(--fs-accent-text-primary);
			}
			&:is(.warning, .error) > .header > .marker {
				border-color: var(--fs-stepper-status-color);
				color: var(--fs-stepper-status-color);
			}
			&.completed {
				--fs-stepper-line-color: var(--fs-control-strong-stroke-default);
			}
		}
		&.subtle {
			&.current > .header > .marker {
				background: var(--fs-subtle-fill-secondary);
			}
			&:is(.warning, .error) > .header > .marker {
				color: var(--fs-stepper-status-color);
			}
			&.completed {
				--fs-stepper-line-color: var(--fs-control-strong-stroke-default);
			}
		}
	}
</style>
