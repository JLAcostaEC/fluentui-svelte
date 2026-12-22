import type { Snippet } from 'svelte';
import type { AvatarProps } from '../avatar/type.ts';
import type { PolymorphicProps } from '#types';

/** @propsmith AvatarGroupProps */
export type AvatarGroupProps = {
	/** The avatars of the group, in display order. Give each one a `name`. */
	items: AvatarProps[];
	/** The most avatars shown. The rest collapse into one `+N` item. The `pie` layout shows 3 at most.
	 * @default items.length
	 */
	max?: number;
	/** Size of the avatars in pixels. In the `pie` layout, the size of the whole pie.
	 * @default 32
	 */
	size?: number;
	/** How the avatars are laid out.
	 *
	 * `stack`: each avatar overlaps the previous one, which is cut around it.
	 *
	 * `spread`: the avatars are separated by a gap.
	 *
	 * `pie`: up to 3 avatars share one circle.
	 *
	 * `stack-pie`: the first `max` avatars are stacked, and the next 3 share a pie at the end of the stack.
	 * @default 'stack'
	 */
	layout?: 'stack' | 'spread' | 'pie' | 'stack-pie';
	/** The accessible name of the `+N` button. It receives the names of the hidden avatars.
	 * @default (names) => `${names.length} more people`
	 */
	overflowLabel?: (names: string[]) => string;
	/** The text of the tooltip shown when hovering the `+N` button. It receives the names of the hidden avatars.
	 * @default (names) => names.length <= 3 ? names.join(', ') : 'View more people'
	 */
	overflowTooltip?: (names: string[]) => string;
	/** Renders each visible avatar, to wrap it in a `Tooltip` for example. Spread `props` on the `Avatar`.
	 * @type Snippet
	 */
	avatar?: Snippet<[{ props: AvatarProps; index: number }]>;
	/** The DOM reference of the group element.
	 * @bindable
	 */
	ref?: HTMLDivElement | null;
} & PolymorphicProps<'div'>;
