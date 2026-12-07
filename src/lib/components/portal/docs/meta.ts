import type { Meta } from '#types';
import { WindowNewRegular } from 'fluentui-icons-svelte';

export const META: Meta = {
	// SEO
	title: 'Portal',
	description:
		'Renders its content in another element of the document, document.body by default, out of the overflow and stacking context of the place it is declared in.',
	keywords: ['portal', 'teleport', 'mount node', 'overlay', 'stacking context', 'svelte'],
	canonical: '/docs/components/portal',
	robots: 'index, follow',
	locale: 'en_US',
	openGraph: {
		title: 'Portal — Fluent UI Svelte',
		description: 'A Fluent UI Svelte portal that moves its content to the body, another element or a CSS selector.',
		type: 'article',
		url: '/docs/components/portal',
		siteName: 'Fluent UI Svelte'
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Portal — Fluent UI Svelte',
		description: 'A Fluent UI Svelte portal that moves its content to the body, another element or a CSS selector.'
	},
	// Library-only
	slug: 'portal',
	status: 'AI',
	icon: WindowNewRegular
};
