import { Editor, type EditorOptions, type Extensions } from '@tiptap/core';
import CodeBlock from '@tiptap/extension-code-block';
import Heading from '@tiptap/extension-heading';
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

/** Between angle brackets an address can have spaces and parentheses. */
function toDestination(address?: string | null) {
	if (!address || !/[\s()<>\\]/.test(address)) return address;
	return `<${address.replace(/[\\<>]/g, '\\$&')}>`;
}

/** Tiptap checks the links of HTML, but keeps the unsafe ones of Markdown in the value. */
const SafeLink = Link.extend({
	parseMarkdown: (token, helpers) => {
		const content = helpers.parseInline(token.tokens ?? []);
		if (!isAllowedUri(token.href)) return content;
		return helpers.applyMark('link', content, { href: token.href, title: token.title || null });
	},
	renderMarkdown(node, helpers, context) {
		const attrs = { ...node.attrs, href: toDestination(node.attrs?.href) };
		return this.parent?.({ ...node, attrs }, helpers, context) ?? '';
	}
});

/** Tiptap writes the address and the description of an image without escaping them. */
const SafeImage = Image.extend({
	parseMarkdown: (token, helpers) =>
		helpers.createNode('image', {
			src: token.href,
			title: token.title,
			alt: token.text?.replace(/\\([\\`[\]])/g, '$1')
		}),
	renderMarkdown(node, helpers, context) {
		const attrs = {
			...node.attrs,
			src: toDestination(node.attrs?.src),
			alt: node.attrs?.alt?.replace(/[\\`[\]]/g, '\\$&')
		};
		return this.parent?.({ ...node, attrs }, helpers, context) ?? '';
	}
});

/** The fence is longer than any other in the code, which would close it. */
const SafeCodeBlock = CodeBlock.extend({
	renderMarkdown(node, helpers, context) {
		const text = this.parent?.(node, helpers, context) ?? '';
		const runs = helpers.renderChildren(node.content ?? []).match(/`{3,}/g) ?? [];
		const longest = runs.reduce((max, run) => Math.max(max, run.length), 2);
		return text.replace(/^```|```$/g, '`'.repeat(longest + 1));
	}
});

/** A heading is a single line of Markdown, and the `#` at its end are not part of the text. */
const SafeHeading = Heading.extend({
	renderMarkdown(node, helpers, context) {
		const text = this.parent?.(node, helpers, context) ?? '';
		return text.replace(/ *\n/g, '<br>').replace(/( )(#+ *)$/, '$1\\$2');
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
				heading: false,
				codeBlock: false,
				// Its extra last paragraph would end up in the value.
				trailingNode: false,
				...(markdown && { underline: false })
			}),
			SafeParagraph,
			SafeHeading,
			SafeCodeBlock,
			SafeLink.configure({ openOnClick: false }),
			SafeImage,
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
