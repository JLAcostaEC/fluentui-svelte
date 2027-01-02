import type { Meta } from '#types';
import { StepsRegular } from 'fluentui-icons-svelte';

export const META: Meta = {
	// SEO
	title: 'Stepper',
	description: 'A list of steps that shows the progress of a process, in a row or in a column.',
	keywords: ['stepper', 'steps', 'wizard', 'progress', 'process', 'timeline', 'svelte'],
	canonical: '/docs/components/stepper',
	robots: 'index, follow',
	locale: 'en_US',
	openGraph: {
		title: 'Stepper — Fluent UI Svelte',
		description: 'A Fluent UI Svelte stepper with completed, current and pending steps, in a row or in a column.',
		type: 'article',
		url: '/docs/components/stepper',
		siteName: 'Fluent UI Svelte'
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Stepper — Fluent UI Svelte',
		description: 'A Fluent UI Svelte stepper with completed, current and pending steps, in a row or in a column.'
	},
	// Library-only
	slug: 'stepper',
	status: 'AI',
	icon: StepsRegular
};
