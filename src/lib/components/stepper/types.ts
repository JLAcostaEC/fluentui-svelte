import type { Component, Snippet } from 'svelte';
import type { HTMLLiAttributes, HTMLOlAttributes } from 'svelte/elements';
import type { FSContext } from '#internal';
import type { Appearances, Horientation, Sizes } from '#types';

export type StepperStatus = 'completed' | 'current' | 'pending' | 'warning' | 'error';
export type StepperTitlePosition = 'inline' | 'below';
export type StepperTitleAlign = 'left' | 'center' | 'right';

/** @propsmith StepperProps */
export type StepperProps = {
	/** The index of the current step, starting at 0. The steps before it are completed, and only its content is shown. */
	activeStep?: number;
	/** The emphasis of the numbers and icons of the steps.
	 * @default 'accent'
	 */
	appearance?: Appearances;
	/** The size of the numbers, the titles and the lines.
	 * @default 'medium'
	 */
	size?: Sizes;
	/** The thickness in pixels of the lines between the steps. By default it follows the `size`. */
	lineWidth?: number;
	/** The direction the steps are laid out in.
	 * @default 'horizontal'
	 */
	orientation?: Horientation;
	/** Whether the titles are next to the numbers or below them. By default they are below in a row, and next to them in a column. */
	titlePosition?: StepperTitlePosition;
	/** How the titles and the content under them are aligned. The numbers follow the titles that are below them.
	 * @default 'left'
	 */
	titleAlign?: StepperTitleAlign;
	/** Hides the number of every step. */
	hideNumbers?: boolean;
	/** The accessible text of the icon of a completed step.
	 * @default 'Completed'
	 */
	completedLabel?: string;
	/** The accessible text of the icon of a step with a warning.
	 * @default 'Warning'
	 */
	warningLabel?: string;
	/** The accessible text of the icon of a step with an error.
	 * @default 'Error'
	 */
	errorLabel?: string;
	/** The DOM reference of the list element.
	 * @bindable
	 */
	ref?: HTMLOListElement | null;
	/** The `StepperContent` of each step. */
	children?: Snippet;
} & HTMLOlAttributes;

/** @propsmith StepperContentProps */
export type StepperContentProps = {
	/** The title of the step. */
	title?: string | Snippet;
	/** A short text under the title, such as a date. */
	subtitle?: string | Snippet;
	/** The icon that replaces the number, whatever the status of the step. */
	icon?: Snippet | Component;
	/** Hides the number of the step. By default it follows the `hideNumbers` of the `Stepper`. */
	hideNumber?: boolean;
	/** Whether the step is completed, current, pending, or has a warning or an error. By default it follows the `activeStep` of the `Stepper`. */
	status?: StepperStatus;
	/** The DOM reference of the list item.
	 * @bindable
	 */
	ref?: HTMLLIElement | null;
	/** The content of the step. */
	children?: Snippet;
} & Omit<HTMLLiAttributes, 'title'>;

export type StepperContext = FSContext<
	{
		readonly activeStep?: number;
		readonly appearance: Appearances;
		readonly size: Sizes;
		readonly lineWidth?: number;
		readonly orientation: Horientation;
		readonly titlePosition: StepperTitlePosition;
		readonly titleAlign: StepperTitleAlign;
		readonly hideNumbers: boolean;
		readonly completedLabel: string;
		readonly warningLabel: string;
		readonly errorLabel: string;
	},
	{
		/** The mounted steps, in the order of the DOM. */
		readonly steps: HTMLLIElement[];
	},
	null,
	{
		/** The index of a step until it is mounted, which is the only one on the server. */
		nextIndex: () => number;
		/** Adds a mounted step, and returns the function that removes it. */
		registerStep: (step: HTMLLIElement) => () => void;
	}
>;
