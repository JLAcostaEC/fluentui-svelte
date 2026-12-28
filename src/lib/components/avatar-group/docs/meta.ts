import type { Meta } from '#types';
import { PeopleRegular } from 'fluentui-icons-svelte';

export const META: Meta = {
	// SEO
	title: 'AvatarGroup',
	description: 'A group of avatars that shows a limited number of people and collapses the rest into a +N item.',
	keywords: ['avatar group', 'avatars', 'people', 'overflow', 'facepile', 'svelte'],
	canonical: '/docs/components/avatar-group',
	robots: 'index, follow',
	locale: 'en_US',
	openGraph: {
		title: 'AvatarGroup — Fluent UI Svelte',
		description: 'A Fluent UI Svelte avatar group with a maximum count and a +N overflow item.',
		type: 'article',
		url: '/docs/components/avatar-group',
		siteName: 'Fluent UI Svelte'
	},
	twitter: {
		card: 'summary_large_image',
		title: 'AvatarGroup — Fluent UI Svelte',
		description: 'A Fluent UI Svelte avatar group with a maximum count and a +N overflow item.'
	},
	// Library-only
	slug: 'avatar-group',
	status: 'AI',
	icon: PeopleRegular
};
