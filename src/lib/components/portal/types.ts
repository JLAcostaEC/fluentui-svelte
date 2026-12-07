import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** @propsmith PortalProps */
export type PortalProps = {
	/** The DOM reference of the portal element.
	 * @bindable
	 */
	ref?: HTMLElement | null;
	/** The content rendered in the mount node. */
	children?: Snippet;
	/** The element, or a CSS selector for it, the content is moved into. Falls back to `document.body`; a selector that matches nothing keeps the content in place until its element appears. */
	mountNode?: HTMLElement | string | null;
	/** Keeps the content where it is declared instead of moving it.
	 * @default false
	 */
	disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;
