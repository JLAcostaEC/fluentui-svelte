<script lang="ts">
	import type { ProgressBarProps } from './types.ts';

	let {
		status,
		class: classes,
		hideRail,
		'aria-label': ariaLabel,
		min = 0,
		max = 100,
		value = $bindable(null),
		ref = $bindable(null),
		railElement = $bindable(null),
		trackElement = $bindable(null),
		secondaryTrackElement = $bindable(null),
		...attributes
	}: ProgressBarProps = $props();

	let checkValue = $derived(typeof value === 'number' ? Math.max(min, Math.min(max, value)) : undefined);
</script>

<!-- @component
  A progress bar component that displays a horizontal progress indicator.
  - Usage:
    ```tsx
    <script>
      import { ProgressBar } from 'fluentui-svelte';
    </script>

    <ProgressBar value={50} />
    ```
-->
<svg
	{...attributes}
	class={['fs-progress-bar', status && `status-${status}`, classes, typeof value !== 'number' && 'indeterminate']}
	role="progressbar"
	aria-label={ariaLabel ??
		(typeof value !== 'number' ? (!status ? 'Loading' : `Status: ${status}`) : `Progress: ${checkValue}%`)}
	width="100%"
	height="3"
	aria-valuemin={min}
	aria-valuemax={max}
	aria-valuenow={checkValue}
	bind:this={ref}
>
	{#if !hideRail}
		<rect bind:this={railElement} height="1" rx="0.5" y="1" width="100%" class="progress-bar-rail" />
	{/if}
	{#if typeof value !== 'number'}
		<rect bind:this={secondaryTrackElement} height="3" ry="3" class="progress-bar-track progress-bar-secondary" />
	{/if}
	<rect
		bind:this={trackElement}
		width={typeof value === 'number' ? `${checkValue}%` : undefined}
		height="3"
		rx="1.5"
		class="progress-bar-track"
	/>
</svg>

<style>
	.fs-progress-bar {
		display: flex;
		align-items: center;
		width: 100%;
		height: 3px;
		& .progress-bar-track {
			height: 3px;
			transition: width var(--fs-slow-duration) var(--fs-point-to-point);
			fill: var(--fs-accent-fill-default);
		}
		& .progress-bar-rail {
			fill: var(--fs-control-stroke-default);
			width: 100%;
			height: 1px;
		}
		&.indeterminate {
			& .progress-bar-track {
				animation-timing-function: ease-in-out;
				&:nth-last-child(2) {
					width: 30%;
					animation: 2.5s infinite indeterminate-1;
				}
				&:last-child {
					width: 50%;
					animation: 2.5s infinite indeterminate-2;
				}
			}
		}
		&.status-paused {
			.progress-bar-track {
				fill: var(--fs-system-caution);
			}
		}
		&.status-error {
			.progress-bar-track {
				fill: var(--fs-system-critical);
			}
		}
		&.status-success {
			.progress-bar-track {
				fill: var(--fs-system-success);
			}
		}
		&.status-error.indeterminate,
		&.status-paused.indeterminate,
		&.status-success.indeterminate {
			.progress-bar-track {
				animation: none;
				width: 100%;
			}
		}
	}
	@keyframes indeterminate-1 {
		0% {
			opacity: 1;
			transform: translateX(-100%);
		}
		75% {
			opacity: 1;
			transform: translateX(120%);
		}
		76% {
			opacity: 0;
		}
		100% {
			opacity: 0;
			transform: translateX(180%);
		}
	}
	@keyframes indeterminate-2 {
		0% {
			opacity: 0;
			transform: translateX(-100%);
		}
		37.49% {
			opacity: 0;
		}
		37.5% {
			opacity: 1;
			transform: translateX(-50%);
		}
		100% {
			transform: translateX(120%);
			opacity: 1;
		}
	}
	@keyframes fs-pulse {
		0% {
			opacity: 1;
		}
		50% {
			opacity: 0;
		}
		100% {
			opacity: 1;
		}
	}

	/*
	 * Reduced motion swaps the spin for a pulse instead of shortening it — a 0ms spin is simply
	 * invisible.
	 */
	:global(:root[data-fs-reduced-motion='true']) {
		& .progress-bar-secondary {
			display: none;
		}
		& .fs-progress-bar.indeterminate .progress-bar-track {
			animation: fs-pulse 3s infinite linear;
			stroke-dasharray: 0px;
		}
	}
</style>
