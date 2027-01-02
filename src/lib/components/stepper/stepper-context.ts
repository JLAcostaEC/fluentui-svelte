import { createFSContext } from '#internal';
import type { StepperContext } from './types.ts';

export const [getStepperContext, setStepperContext] = createFSContext<StepperContext>();

export const requireStepperContext = (): StepperContext => {
	const context = getStepperContext();
	if (!context) throw new Error('No StepperContext found. Render StepperContent inside Stepper.');
	return context;
};
