<script lang="ts">
	import { Stepper, StepperContent } from '#lib/index.js';
	import type { StepperContentProps, StepperProps } from '#lib/index.js';

	let {
		steps = ['Cart', 'Shipping', 'Payment'],
		stepProps = {},
		...props
	}: StepperProps & { steps?: string[]; stepProps?: Record<string, StepperContentProps> } = $props();
</script>

<Stepper {...props} aria-label="Checkout">
	{#each steps as step (step)}
		<StepperContent title={step} {...stepProps[step]}>Content of {step}</StepperContent>
	{/each}
</Stepper>
