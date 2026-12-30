# RichEditBox

> Part of fluentui-svelte. Read the global guide first (setup, rules and pitfalls): https://fluentui-svelte.dev/docs/llms.md, also shipped as node_modules/fluentui-svelte/skills/fluentui-svelte/SKILL.md

A RichEditBox lets users write formatted text, such as bold, headings, lists and links. Its value is Markdown or HTML. It is built on Tiptap.

## Usage

```svelte
<script>
	import { RichEditBox } from 'fluentui-svelte';

	let value = $state('Hello **world**');
</script>

<RichEditBox bind:value aria-label="Notes" />
```

## Component API

- `value` is a string in the given `format`, Markdown by default, and an empty document is an empty string. Content the enabled extensions do not know is dropped when the user edits.
- Sanitize the HTML on the server, also the one you render from Markdown, before you show it with `{@html}`: a request can skip the editor. Check the type and size of the files of `uploadImage` there too, SVG included.
- `id`, `name`, `required` and `form` go to the native field that takes part in the form. The rest of the attributes, such as `class` and `style`, go to the editable element, and `wrapperAttributes` to the outer container.
- The editor is created in the browser: the server renders an empty surface with its toolbar.
- `Alt+F10` moves the focus to the toolbar, `Escape` returns it to the text and `Ctrl+K` opens the link form.
- `editor` binds the Tiptap editor. To change the toolbar use the `toolbar` snippet, and `hideToolbar` with `editor` only for controls outside the component.
- `format` and `extensions` are read once, when the editor is created. Wrap the component in `{#key}` to change them.

## Examples

### Variants

`standard` keeps the toolbar above the text, where it sticks while the page scrolls. Set `toolbarOffset` to the height of a fixed header. `compact` looks like a `TextArea`, and shows the toolbar over the selected text.

```svelte
<script>
	import { RichEditBox } from 'fluentui-svelte';
</script>

<RichEditBox toolbarOffset={48} aria-label="Article" />
<RichEditBox variant="compact" placeholder="Add a comment" aria-label="Comment" />
```

### HTML

Set `format` to `html` to read and write HTML. Only HTML keeps the underline, and Markdown hides its button.

```svelte
<script>
	import { RichEditBox } from 'fluentui-svelte';

	let value = $state('<p>Some <strong>bold</strong> and <u>underlined</u> text</p>');
</script>

<RichEditBox bind:value format="html" aria-label="Notes" />
```

### Images, tables and tasks

An image is added by its address. With `uploadImage`, the user can also pick, paste or drop files. It receives the file and returns the address of the stored image. With the cursor in a table, the `table` button opens the actions for rows and columns.

```svelte
<script>
	import { RichEditBox } from 'fluentui-svelte';

	// Send the file to your server and return the address of the stored image.
	const uploadImage = async (file) => URL.createObjectURL(file);
</script>

<RichEditBox {uploadImage} aria-label="Article" />
```

### Commands

`commands` sets the commands of the toolbar, in groups: `undo`, `redo`, `heading1`, `heading2`, `heading3`, `bold`, `italic`, `underline`, `strike`, `code`, `link`, `clear`, `bulletList`, `orderedList`, `taskList`, `blockquote`, `codeBlock`, `rule`, `image`, `table`, `addRow`, `addColumn`, `deleteRow`, `deleteColumn` and `deleteTable`. The compact toolbar shows the first group, and the rest behind its "more" button. `labels` translates their names.

```svelte
<script>
	import { RichEditBox } from 'fluentui-svelte';
</script>

<RichEditBox
	commands={[['bold', 'italic'], ['link']]}
	labels={{ bold: 'Negrita', italic: 'Cursiva', link: 'Enlace' }}
	aria-label="Comentario"
/>
```

### Custom toolbar

The `toolbar` snippet replaces the content of the toolbar, in both variants. The container keeps its role, its arrow keys and its place. The snippet receives:

- `defaultToolbar`: a snippet with the buttons of `commands`.
- `run(command)`, `isActive(command)` and `isEnabled(command)`, with the names of `commands`. `run('link')` and `run('image')` open their form.
- `editor`: the Tiptap editor, `undefined` until it is created. Read its state in the snippet, such as `editor?.isActive('mention')`, and it stays up to date.

```svelte
<script>
	import { Button, RichEditBox } from 'fluentui-svelte';
</script>

<RichEditBox commands={[['bold', 'italic', 'link']]} aria-label="Notes">
	{#snippet toolbar({ editor, defaultToolbar })}
		{@render defaultToolbar()}
		<Button appearance="subtle" onclick={() => editor?.chain().focus().insertContent('Kind regards, Ana').run()}>
			Add signature
		</Button>
	{/snippet}
</RichEditBox>

<RichEditBox aria-label="Notes">
	{#snippet toolbar({ editor, isActive, isEnabled, run })}
		<Button
			appearance={isActive('bold') ? 'accent' : 'subtle'}
			aria-pressed={isActive('bold')}
			disabled={!isEnabled('bold')}
			onclick={() => run('bold')}
		>
			Bold
		</Button>
		<Button appearance="subtle" onclick={() => run('link')}>Link</Button>
		<span>{editor?.getText().length ?? 0} characters</span>
	{/snippet}
</RichEditBox>
```

## Component Props

<!-- DO NOT EDIT THIS SECTION (propsmith generated) -->
<!-- props:RichEditBoxProps -->

| Name                                                                                          | Type                                                               | Default      | Description                                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value` _bindable_                                                                            | `string`                                                           | `''`         | The current content, in the given `format`. An empty document is an empty string.                                                                                                                                                    |
| `format`                                                                                      | `'markdown'` &#124; `'html'`                                       | `'markdown'` | The format of `value`. Only HTML keeps the underline. Read once, when the editor is created.                                                                                                                                         |
| `variant`                                                                                     | `'standard'` &#124; `'compact'`                                    | `'standard'` | `standard` keeps the toolbar above the text, and `compact` shows it over the selected text.                                                                                                                                          |
| `commands`                                                                                    | `RichEditBoxCommand[][]`                                           |              | The commands of the toolbar, in groups. The compact toolbar shows the first group, and the rest behind its "more" button. Shortcuts and pasted text can still use the others.                                                        |
| `toolbar`                                                                                     | `Snippet<[RichEditBoxToolbarProps]>`                               |              | Replaces the content of the toolbar, in both variants. It receives the default buttons, to add yours around them.                                                                                                                    |
| `hideToolbar`                                                                                 | `boolean`                                                          | `false`      | Hides the toolbar. Keyboard shortcuts keep working.                                                                                                                                                                                  |
| `toolbarOffset`                                                                               | `number` &#124; `string`                                           | `0`          | The distance from the top of the scrolling area at which the standard toolbar sticks. A number is in pixels.                                                                                                                         |
| `uploadImage`                                                                                 | `(file: File) => Promise<string` &#124; `null` &#124; `undefined>` |              | Uploads an image that the user picks, pastes or drops, and returns its address. Without it, an image can only be added by its address. Return nothing to discard the image. An error skips the image and is reported to the console. |
| `extensions`                                                                                  | `Extensions`                                                       |              | More Tiptap extensions, such as mentions. Read once, when the editor is created.                                                                                                                                                     |
| `editor` _bindable_                                                                           | `Editor`                                                           |              | The Tiptap editor, once it is created in the browser.                                                                                                                                                                                |
| `shape`                                                                                       | `Exclude<Shapes, 'circular'>`                                      | `'rounded'`  | Shape of the input surface, including its border and focus indicator.                                                                                                                                                                |
| `placeholder`                                                                                 | `string`                                                           |              | The placeholder text shown while the content is empty.                                                                                                                                                                               |
| `resize`                                                                                      | `'none'` &#124; `'both'` &#124; `'horizontal'` &#124; `'vertical'` | `'vertical'` | Configures the resize behavior of the text area.                                                                                                                                                                                     |
| `disabled`                                                                                    | `boolean`                                                          | `false`      | Disables the user interaction.                                                                                                                                                                                                       |
| `readonly`                                                                                    | `boolean`                                                          | `false`      | Shows the content without letting the user change it. It also hides the toolbar.                                                                                                                                                     |
| `labels`                                                                                      | `Partial<RichEditBoxLabels>`                                       |              | Overrides the English texts of the toolbar.                                                                                                                                                                                          |
| `onChange`                                                                                    | `(value: string) => void`                                          |              | Called when the user changes the content.                                                                                                                                                                                            |
| `ref` _bindable_                                                                              | `HTMLDivElement` &#124; `null`                                     |              | The DOM reference of the editable element.                                                                                                                                                                                           |
| `wrapperAttributes`                                                                           | `HTMLAttributes`                                                   |              | The attributes to spread on the wrapper element.                                                                                                                                                                                     |
| `wrapperRef` _bindable_                                                                       | `HTMLDivElement` &#124; `null`                                     |              | The DOM reference of the wrapper element.                                                                                                                                                                                            |
| `name`, `required`, `form` from `HTMLTextareaAttributes`                                      |                                                                    |              |                                                                                                                                                                                                                                      |
| `HTMLAttributes<HTMLDivElement>` without `children`, `contenteditable`, `role`, `placeholder` |                                                                    |              |                                                                                                                                                                                                                                      |

<!-- /props:RichEditBoxProps -->
