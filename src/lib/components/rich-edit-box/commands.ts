import type { ChainedCommands, Editor } from '@tiptap/core';
import type { Component } from 'svelte';
import ArrowRedoRegular from 'fluentui-icons-svelte/ArrowRedoRegular.svelte';
import ArrowUndoRegular from 'fluentui-icons-svelte/ArrowUndoRegular.svelte';
import CodeBlockRegular from 'fluentui-icons-svelte/CodeBlockRegular.svelte';
import CodeRegular from 'fluentui-icons-svelte/CodeRegular.svelte';
import ImageRegular from 'fluentui-icons-svelte/ImageRegular.svelte';
import LineHorizontal1Regular from 'fluentui-icons-svelte/LineHorizontal1Regular.svelte';
import LinkRegular from 'fluentui-icons-svelte/LinkRegular.svelte';
import TableDeleteColumnRegular from 'fluentui-icons-svelte/TableDeleteColumnRegular.svelte';
import TableDeleteRowRegular from 'fluentui-icons-svelte/TableDeleteRowRegular.svelte';
import TableDismissRegular from 'fluentui-icons-svelte/TableDismissRegular.svelte';
import TableRegular from 'fluentui-icons-svelte/TableRegular.svelte';
import TableStackBelowRegular from 'fluentui-icons-svelte/TableStackBelowRegular.svelte';
import TableStackRightRegular from 'fluentui-icons-svelte/TableStackRightRegular.svelte';
import TaskListSquareLtrRegular from 'fluentui-icons-svelte/TaskListSquareLtrRegular.svelte';
import TextBoldRegular from 'fluentui-icons-svelte/TextBoldRegular.svelte';
import TextBulletListRegular from 'fluentui-icons-svelte/TextBulletListRegular.svelte';
import TextClearFormattingRegular from 'fluentui-icons-svelte/TextClearFormattingRegular.svelte';
import TextHeader1Regular from 'fluentui-icons-svelte/TextHeader1Regular.svelte';
import TextHeader2Regular from 'fluentui-icons-svelte/TextHeader2Regular.svelte';
import TextHeader3Regular from 'fluentui-icons-svelte/TextHeader3Regular.svelte';
import TextItalicRegular from 'fluentui-icons-svelte/TextItalicRegular.svelte';
import TextNumberListLtrRegular from 'fluentui-icons-svelte/TextNumberListLtrRegular.svelte';
import TextQuoteRegular from 'fluentui-icons-svelte/TextQuoteRegular.svelte';
import TextStrikethroughRegular from 'fluentui-icons-svelte/TextStrikethroughRegular.svelte';
import TextUnderlineRegular from 'fluentui-icons-svelte/TextUnderlineRegular.svelte';
import type { RichEditBoxCommand, RichEditBoxLabels } from './types.ts';

type Command = {
	icon: Component;
	run: (chain: ChainedCommands) => ChainedCommands;
	/** Only the commands that turn on and off have it. */
	isActive?: (editor: Editor) => boolean;
	/** As `aria-keyshortcuts` writes it, with `Mod` for Ctrl or Cmd. */
	keys?: string;
};

const heading = (level: 1 | 2 | 3, icon: Component): Command => ({
	icon,
	run: (chain) => chain.toggleHeading({ level }),
	isActive: (editor) => editor.isActive('heading', { level }),
	keys: `Mod+Alt+${level}`
});

/** `link` and `image` have their own form, and their `run` only tells whether they fit in the selection. */
export const COMMANDS: Record<RichEditBoxCommand, Command> = {
	undo: { icon: ArrowUndoRegular, run: (chain) => chain.undo(), keys: 'Mod+Z' },
	redo: { icon: ArrowRedoRegular, run: (chain) => chain.redo(), keys: 'Mod+Shift+Z' },
	heading1: heading(1, TextHeader1Regular),
	heading2: heading(2, TextHeader2Regular),
	heading3: heading(3, TextHeader3Regular),
	bold: {
		icon: TextBoldRegular,
		run: (chain) => chain.toggleBold(),
		isActive: (editor) => editor.isActive('bold'),
		keys: 'Mod+B'
	},
	italic: {
		icon: TextItalicRegular,
		run: (chain) => chain.toggleItalic(),
		isActive: (editor) => editor.isActive('italic'),
		keys: 'Mod+I'
	},
	underline: {
		icon: TextUnderlineRegular,
		run: (chain) => chain.toggleUnderline(),
		isActive: (editor) => editor.isActive('underline'),
		keys: 'Mod+U'
	},
	strike: {
		icon: TextStrikethroughRegular,
		run: (chain) => chain.toggleStrike(),
		isActive: (editor) => editor.isActive('strike'),
		keys: 'Mod+Shift+S'
	},
	code: {
		icon: CodeRegular,
		run: (chain) => chain.toggleCode(),
		isActive: (editor) => editor.isActive('code'),
		keys: 'Mod+E'
	},
	link: {
		icon: LinkRegular,
		run: (chain) => chain.setLink({ href: 'https://example.com' }),
		isActive: (editor) => editor.isActive('link'),
		keys: 'Mod+K'
	},
	clear: { icon: TextClearFormattingRegular, run: (chain) => chain.unsetAllMarks().clearNodes() },
	bulletList: {
		icon: TextBulletListRegular,
		run: (chain) => chain.toggleBulletList(),
		isActive: (editor) => editor.isActive('bulletList'),
		keys: 'Mod+Shift+8'
	},
	orderedList: {
		icon: TextNumberListLtrRegular,
		run: (chain) => chain.toggleOrderedList(),
		isActive: (editor) => editor.isActive('orderedList'),
		keys: 'Mod+Shift+7'
	},
	taskList: {
		icon: TaskListSquareLtrRegular,
		run: (chain) => chain.toggleTaskList(),
		isActive: (editor) => editor.isActive('taskList'),
		keys: 'Mod+Shift+9'
	},
	blockquote: {
		icon: TextQuoteRegular,
		run: (chain) => chain.toggleBlockquote(),
		isActive: (editor) => editor.isActive('blockquote'),
		keys: 'Mod+Shift+B'
	},
	codeBlock: {
		icon: CodeBlockRegular,
		run: (chain) => chain.toggleCodeBlock(),
		isActive: (editor) => editor.isActive('codeBlock'),
		keys: 'Mod+Alt+C'
	},
	rule: { icon: LineHorizontal1Regular, run: (chain) => chain.setHorizontalRule() },
	image: {
		icon: ImageRegular,
		run: (chain) => chain.setImage({ src: '/' }),
		isActive: (editor) => editor.isActive('image')
	},
	table: {
		icon: TableRegular,
		run: (chain) => chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
		isActive: (editor) => editor.isActive('table')
	},
	addRow: { icon: TableStackBelowRegular, run: (chain) => chain.addRowAfter() },
	addColumn: { icon: TableStackRightRegular, run: (chain) => chain.addColumnAfter() },
	deleteRow: { icon: TableDeleteRowRegular, run: (chain) => chain.deleteRow() },
	deleteColumn: { icon: TableDeleteColumnRegular, run: (chain) => chain.deleteColumn() },
	deleteTable: { icon: TableDismissRegular, run: (chain) => chain.deleteTable() }
};

export const DEFAULT_COMMANDS: Record<'standard' | 'compact', RichEditBoxCommand[][]> = {
	standard: [
		['undo', 'redo'],
		['heading1', 'heading2', 'heading3'],
		['bold', 'italic', 'underline', 'strike', 'code', 'link', 'clear'],
		['bulletList', 'orderedList', 'taskList', 'blockquote', 'codeBlock', 'rule'],
		['image', 'table']
	],
	compact: [
		['bold', 'italic', 'underline'],
		['strike', 'code', 'link', 'clear'],
		['heading1', 'heading2', 'heading3'],
		['bulletList', 'orderedList', 'taskList', 'blockquote'],
		['image', 'table']
	]
};

/** The toolbar shown over the table the cursor is in. */
export const TABLE_COMMANDS: RichEditBoxCommand[][] = [
	['addRow', 'addColumn'],
	['deleteRow', 'deleteColumn', 'deleteTable']
];

/** Inserts an image, and a paragraph after it when nothing follows, to keep on writing. */
export function insertImage(
	editor: Editor,
	attrs: { src: string; alt?: string },
	at: number | { from: number; to: number } = editor.state.selection
) {
	editor
		.chain()
		.insertContentAt(at, { type: 'image', attrs })
		.command(
			({ tr, commands }) =>
				tr.doc.lastChild?.type.name !== 'image' || commands.insertContentAt(tr.doc.content.size, { type: 'paragraph' })
		)
		.run();
}

export const DEFAULT_LABELS: RichEditBoxLabels = {
	toolbar: 'Text formatting',
	more: 'More options',
	tableToolbar: 'Table',
	linkAddress: 'Link address',
	imageAddress: 'Image address',
	imageDescription: 'Alternative text',
	uploadImage: 'Upload',
	apply: 'Apply',
	removeLink: 'Remove link',
	undo: 'Undo',
	redo: 'Redo',
	heading1: 'Heading 1',
	heading2: 'Heading 2',
	heading3: 'Heading 3',
	bold: 'Bold',
	italic: 'Italic',
	underline: 'Underline',
	strike: 'Strikethrough',
	code: 'Code',
	link: 'Link',
	clear: 'Clear formatting',
	bulletList: 'Bulleted list',
	orderedList: 'Numbered list',
	taskList: 'Task list',
	blockquote: 'Quote',
	codeBlock: 'Code block',
	rule: 'Horizontal line',
	image: 'Image',
	table: 'Table',
	addRow: 'Insert row below',
	addColumn: 'Insert column to the right',
	deleteRow: 'Delete row',
	deleteColumn: 'Delete column',
	deleteTable: 'Delete table'
};
