import type { Snippet } from 'svelte';
import type { Editor, Extensions } from '@tiptap/core';
import type { HTMLAttributes, HTMLTextareaAttributes } from 'svelte/elements';
import type { Shapes } from '#types';

export type RichEditBoxCommand =
	| 'undo'
	| 'redo'
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'bold'
	| 'italic'
	| 'underline'
	| 'strike'
	| 'code'
	| 'link'
	| 'clear'
	| 'bulletList'
	| 'orderedList'
	| 'taskList'
	| 'blockquote'
	| 'codeBlock'
	| 'rule'
	| 'image'
	| 'table'
	| 'addRow'
	| 'addColumn'
	| 'deleteRow'
	| 'deleteColumn'
	| 'deleteTable';

export type RichEditBoxFormat = 'markdown' | 'html';

/** The texts of the toolbar: the name of each command and the ones below. */
export type RichEditBoxLabels = Record<RichEditBoxCommand, string> & {
	/** The accessible name of the toolbar. */
	toolbar: string;
	/** The name of the button that shows the rest of the commands in the compact toolbar. */
	more: string;
	/** The accessible name of the toolbar that edits a table. */
	tableToolbar: string;
	/** The accessible name of the field with the address of a link. */
	linkAddress: string;
	/** The accessible name of the field with the address of an image. */
	imageAddress: string;
	/** The name of the field that describes an image to who cannot see it. */
	imageDescription: string;
	/** The button that picks an image to upload. */
	uploadImage: string;
	/** The button that saves the link or the image. */
	apply: string;
	/** The button that removes the link. */
	removeLink: string;
};

/** What a custom toolbar receives. Its values are up to date after every change of the text or the selection. */
export type RichEditBoxToolbarProps = {
	/** The Tiptap editor, once it is created in the browser. */
	editor: Editor | undefined;
	/** Whether the selection has the format of the command. */
	isActive: (command: RichEditBoxCommand) => boolean;
	/** Whether the command can run on the selection. */
	isEnabled: (command: RichEditBoxCommand) => boolean;
	/** Runs the command. `link` and `image` open their form, and `table` its toolbar when the cursor is in a table. */
	run: (command: RichEditBoxCommand) => void;
	/** The buttons of `commands`, to add yours before or after them. */
	defaultToolbar: Snippet;
};

/** @propsmith RichEditBoxProps */
export type RichEditBoxProps = {
	/** The current content, in the given `format`. An empty document is an empty string.
	 * @default ''
	 * @bindable
	 */
	value?: string;
	/** The format of `value`. Only HTML keeps the underline. Read once, when the editor is created.
	 * @type 'markdown' | 'html'
	 * @default 'markdown'
	 */
	format?: RichEditBoxFormat;
	/** `standard` keeps the toolbar above the text, and `compact` shows it over the selected text.
	 * @default 'standard'
	 */
	variant?: 'standard' | 'compact';
	/** The commands of the toolbar, in groups. The compact toolbar shows the first group, and the rest behind its "more" button. Shortcuts and pasted text can still use the others.
	 * @type RichEditBoxCommand[][]
	 */
	commands?: readonly (readonly RichEditBoxCommand[])[];
	/** Replaces the content of the toolbar, in both variants. It receives the default buttons, to add yours around them.
	 * @type Snippet<[RichEditBoxToolbarProps]>
	 */
	toolbar?: Snippet<[RichEditBoxToolbarProps]>;
	/** Hides the toolbar. Keyboard shortcuts keep working.
	 * @default false
	 */
	hideToolbar?: boolean;
	/** The distance from the top of the scrolling area at which the standard toolbar sticks. A number is in pixels.
	 * @default 0
	 */
	toolbarOffset?: number | string;
	/** Uploads an image that the user picks, pastes or drops, and returns its address. Without it, an image can only be added by its address. Return nothing to discard the image. An error skips the image and is reported to the console. */
	uploadImage?: (file: File) => Promise<string | null | undefined>;
	/** More Tiptap extensions, such as mentions. Read once, when the editor is created.
	 * @type Extensions
	 */
	extensions?: Extensions;
	/** The Tiptap editor, once it is created in the browser.
	 * @type Editor
	 * @bindable
	 */
	editor?: Editor;
	/** Shape of the input surface, including its border and focus indicator.
	 * @default 'rounded'
	 */
	shape?: Exclude<Shapes, 'circular'>;
	/** The placeholder text shown while the content is empty. */
	placeholder?: string;
	/** Configures the resize behavior of the text area.
	 * @default 'vertical'
	 */
	resize?: 'none' | 'both' | 'horizontal' | 'vertical';
	/** Disables the user interaction.
	 * @default false
	 */
	disabled?: boolean;
	/** Shows the content without letting the user change it. It also hides the toolbar.
	 * @default false
	 */
	readonly?: boolean;
	/** Overrides the English texts of the toolbar.
	 * @type Partial<RichEditBoxLabels>
	 */
	labels?: Partial<RichEditBoxLabels>;
	/** Called when the user changes the content. */
	onChange?: (value: string) => void;
	/** The DOM reference of the editable element.
	 * @bindable
	 */
	ref?: HTMLDivElement | null;
	/** The attributes to spread on the wrapper element.
	 * @type HTMLAttributes
	 */
	wrapperAttributes?: HTMLAttributes<HTMLDivElement>;
	/** The DOM reference of the wrapper element.
	 * @bindable
	 */
	wrapperRef?: HTMLDivElement | null;
} & Pick<HTMLTextareaAttributes, 'name' | 'required' | 'form'> &
	Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'contenteditable' | 'role' | 'placeholder'>;
