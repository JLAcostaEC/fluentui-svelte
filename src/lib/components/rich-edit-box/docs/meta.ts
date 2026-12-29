import type { Meta } from '#types';
import { TextEditStyleRegular } from 'fluentui-icons-svelte';

export const META: Meta = {
	// SEO
	title: 'RichEditBox',
	description:
		'A text field for formatted text, with a toolbar above the text or over the selection, that reads and writes Markdown or HTML.',
	keywords: ['rich edit box', 'rich text editor', 'wysiwyg', 'markdown editor', 'form control', 'svelte'],
	canonical: '/docs/components/rich-edit-box',
	robots: 'index, follow',
	locale: 'en_US',
	openGraph: {
		title: 'RichEditBox — Fluent UI Svelte',
		description: 'A Fluent UI Svelte rich text editor that reads and writes Markdown or HTML.',
		type: 'article',
		url: '/docs/components/rich-edit-box',
		siteName: 'Fluent UI Svelte'
	},
	twitter: {
		card: 'summary_large_image',
		title: 'RichEditBox — Fluent UI Svelte',
		description: 'A Fluent UI Svelte rich text editor that reads and writes Markdown or HTML.'
	},
	// Library-only
	slug: 'rich-edit-box',
	status: 'AI',
	icon: TextEditStyleRegular
};
