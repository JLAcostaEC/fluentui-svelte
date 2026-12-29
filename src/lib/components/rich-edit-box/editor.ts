import { Editor, type EditorOptions, type Extensions } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import Link, { isAllowedUri } from '@tiptap/extension-link';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import Paragraph from '@tiptap/extension-paragraph';
import { TableKit } from '@tiptap/extension-table';
import { Selection } from '@tiptap/extensions';
import StarterKit from '@tiptap/starter-kit';
import type { RichEditBoxFormat } from './types.ts';

type CreateOptions = Pick<EditorOptions, 'content' | 'editable' | 'editorProps'> & {
	element: HTMLElement;
	format: RichEditBoxFormat;
	extensions: Extensions;
};

/** Tiptap checks the links of HTML, but keeps the unsafe ones of Markdown in the value. */
const SafeLink = Link.extend({
	parseMarkdown: (token, helpers) => {
		const content = helpers.parseInline(token.tokens ?? []);
		if (!isAllowedUri(token.href)) return content;
		return helpers.applyMark('link', content, { href: token.href, title: token.title || null });
	}
});

/** What starts a heading, a list, a rule or a table when it opens a line. */
const BLOCK_MARKER = /^(?:(\d{1,9})(?=[.)](?:\s|$))|(?=#{1,6}(?:\s|$)|[-+](?:\s|$)|=+\s*$|[-|:][-|:\s]*$))/gm;

/** Tiptap escapes the marks, but not a text that starts like another block, such as `# `. */
const SafeParagraph = Paragraph.extend({
	renderMarkdown(node, helpers, context) {
		const text = this.parent?.(node, helpers, context) ?? '';
		return text.replace(/^[ \t]+/gm, (indent) => '\u00A0'.repeat(indent.length)).replace(BLOCK_MARKER, '$1\\');
	}
});

/** Imported on demand, which keeps the engine out of the first load and of the server. */
export async function createEditor({ element, format, extensions, ...options }: CreateOptions) {
	const markdown = format === 'markdown';

	return new Editor({
		...options,
		element: { mount: element },
		contentType: markdown ? 'markdown' : 'html',
		extensions: [
			StarterKit.configure({
				link: false,
				paragraph: false,
				// Its extra last paragraph would end up in the value.
				trailingNode: false,
				...(markdown && { underline: false })
			}),
			SafeParagraph,
			SafeLink.configure({ openOnClick: false }),
			Image,
			TableKit,
			TaskList,
			// The text of the task names its checkbox.
			TaskItem.configure({ nested: true, a11y: { checkboxLabel: (node) => node.textContent || '…' } }),
			// Keeps the selection visible while the focus is in the toolbar.
			Selection.configure({ className: 'fs-rich-edit-box-selection' }),
			...(markdown ? [(await import('@tiptap/markdown')).Markdown] : []),
			...extensions
		]
	} as Partial<EditorOptions>);
}
