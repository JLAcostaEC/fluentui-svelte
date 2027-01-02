<script lang="ts">
	import { setStepperContext } from './stepper-context.ts';
	import type { StepperProps } from './types.ts';

	let {
		activeStep,
		appearance = 'accent',
		size = 'medium',
		lineWidth,
		orientation = 'horizontal',
		titlePosition,
		titleAlign = 'left',
		hideNumbers = false,
		completedLabel = 'Completed',
		warningLabel = 'Warning',
		errorLabel = 'Error',
		ref = $bindable(null),
		class: classes,
		children,
		...attributes
	}: StepperProps = $props();

	let rendered = 0;
	let steps = $state.raw<HTMLLIElement[]>([]);

	setStepperContext({
		config: {
			get activeStep() {
				return activeStep;
			},
			get appearance() {
				return appearance;
			},
			get size() {
				return size;
			},
			get lineWidth() {
				return lineWidth;
			},
			get orientation() {
				return orientation;
			},
			get titlePosition() {
				return titlePosition ?? (orientation === 'vertical' ? 'inline' : 'below');
			},
			get titleAlign() {
				return titleAlign;
			},
			get hideNumbers() {
				return hideNumbers;
			},
			get completedLabel() {
				return completedLabel;
			},
			get warningLabel() {
				return warningLabel;
			},
			get errorLabel() {
				return errorLabel;
			}
		},
		state: {
			get steps() {
				return steps;
			}
		},
		events: null,
		methods: {
			nextIndex: () => rendered++,
			registerStep: (step) => {
				// A step added later can go between two others.
				steps = [...steps, step].sort((a, b) =>
					a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
				);
				return () => (steps = steps.filter((other) => other !== step));
			}
		}
	});
</script>

<!--
	@component
	A list of steps that shows the progress of a process.

	- Usage:
	```tsx
	<script>
		import { Stepper, StepperContent } from 'fluentui-svelte';
	</script>

	<Stepper activeStep={1} aria-label="Checkout">
		<StepperContent title="Cart">Your items</StepperContent>
		<StepperContent title="Shipping">Your address</StepperContent>
		<StepperContent title="Payment">Your card</StepperContent>
	</Stepper>
	```
-->
<!-- Safari drops the list semantics with `list-style: none`. -->
<ol role="list" {...attributes} bind:this={ref} class={['fs-stepper', orientation, size, classes]}>
	{@render children?.()}
</ol>

<style>
	.fs-stepper {
		display: flex;
		flex-wrap: wrap;
		row-gap: 1.5rem;
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--fs-text-primary);
		font-family: var(--fs-font-family-base);
		font-size: var(--fs-body-font-size);
		line-height: var(--fs-body-line-height);
		&.vertical {
			flex-flow: column;
			row-gap: 0;
		}
		&.small {
			font-size: var(--fs-body2-font-size);
			line-height: var(--fs-body2-line-height);
		}
	}
</style>
