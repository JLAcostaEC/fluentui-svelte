import type { TextBoxProps } from '../text-box/types.ts';

/** @propsmith NumberBoxProps */
export type NumberBoxProps = {
	/** The current value of the input.
	 * @bindable
	 */
	value?: number | null;
	/** How the increment and decrement buttons are laid out.
	 *
	 * `inline`: the buttons sit inside the input, one next to the other.
	 *
	 * `compact`: the buttons are stacked in a flyout, opened from inside the input.
	 * @default 'inline'
	 */
	variant?: 'inline' | 'compact';
	/** The accessible name of the increment button.
	 * @default 'Increase Number'
	 */
	increaseLabel?: string;
	/** The accessible name of the decrement button.
	 * @default 'Decrease Number'
	 */
	decreaseLabel?: string;
	/** The accessible name of the button that opens the flyout of the `compact` variant.
	 * @default 'Open'
	 */
	openLabel?: string;
} & Omit<TextBoxProps, 'type'>;
