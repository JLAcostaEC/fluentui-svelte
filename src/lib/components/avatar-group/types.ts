import type { AvatarProps } from '../avatar/type.ts';
import type { PolymorphicProps } from '#types';

/** @propsmith AvatarGroupProps */
export type AvatarGroupProps = {
	/** The avatars of the group, in display order. Give each one a `name`. */
	items: AvatarProps[];
	/** The most avatars shown. The rest collapse into one `+N` item.
	 * @default items.length
	 */
	max?: number;
	/** Size of every avatar in pixels.
	 * @default 32
	 */
	size?: number;
	/** How the avatars sit next to each other.
	 *
	 * `stack`: each avatar overlaps the previous one.
	 *
	 * `spread`: the avatars are separated by a gap.
	 * @default 'stack'
	 */
	layout?: 'stack' | 'spread';
	/** The accessible name of the `+N` item. It receives the names of the hidden avatars.
	 * @default (names) => `${names.length} more: ${names.join(', ')}`
	 */
	overflowLabel?: (names: string[]) => string;
	/** The DOM reference of the group element.
	 * @bindable
	 */
	ref?: HTMLDivElement | null;
} & PolymorphicProps<'div'>;
