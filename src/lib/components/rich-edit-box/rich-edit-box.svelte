<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import { flip, hide, offset, shift, type VirtualElement } from '@floating-ui/dom';
	import { claimLabel } from '../label/label-context.ts';
	import { PREFIX } from '#constants';
	import { floating, invokeHandlers, NativeField, toLength } from '#internal';
	import { Flyout, ProgressBar } from '#lib/index.js';
	import { COMMANDS, DEFAULT_COMMANDS, DEFAULT_LABELS, insertImage, TABLE_COMMANDS } from './commands.ts';
	import RichEditBoxForm from './rich-edit-box-form.svelte';
	import RichEditBoxToolbar from './rich-edit-box-toolbar.svelte';
	import type { Editor } from '@tiptap/core';
	import type { Transaction } from '@tiptap/pm/state';
	import type { RichEditBoxCommand, RichEditBoxFormat, RichEditBoxProps, RichEditBoxToolbarProps } from './types.ts';

	const FALLBACK_ID = $props.id();
	const COMPONENT_NAME = 'rich-edit-box';
	const ID = `${PREFIX}${COMPONENT_NAME}-${FALLBACK_ID}`;

	const labelContext = claimLabel(() => id);

	let {
		id = labelContext?.fieldId ?? ID,
		name = id,
		value = $bindable(''),
		format = 'markdown',
		variant = 'standard',
		commands = DEFAULT_COMMANDS[variant],
		toolbar,
		hideToolbar = false,
		toolbarOffset = 0,
		uploadImage,
		extensions = [],
		editor = $bindable(),
		shape = 'rounded',
		placeholder,
		resize = 'vertical',
		disabled = false,
		readonly = false,
		required,
		form,
		labels: _labels,
		onChange,
		ref = $bindable(null),
		wrapperAttributes,
		wrapperRef = $bindable(null),
		class: classes,
		style,
		onpointerdown,
		...attributes
	}: RichEditBoxProps = $props();

	/** The editor keeps the format it was created with. */
	let createdFormat = $state<RichEditBoxFormat>();
	const contentFormat = $derived(createdFormat ?? format);

	/** Tiptap is not reactive: every transaction bumps it, and what reads the editor reads it too. */
	let revision = $state(1);

	let field = $state<HTMLTextAreaElement | null>(null);
	let toolbarRef = $state<HTMLDivElement | null>(null);

	let focused = $state(false);
	/** The pointer is selecting text, and the compact toolbar waits for it to finish. */
	let selecting = $state(false);
	/** Escape closed the compact toolbar for the current selection. */
	let dismissed = $state(false);

	/** What is being edited in its own floating panel. */
	let panel = $state<'link' | 'image' | 'table' | null>(null);

	let filePicker = $state<HTMLInputElement | null>(null);
	let uploads = $state(0);

	/** The value the editor shows, to tell the changes that come from outside. */
	let shownValue: string;
	/** How many times a value from outside replaced the document. */
	let replacements = 0;

	const native = new NativeField(
		() => field,
		() => ref,
		labelContext
	);

	const labels = $derived({ ...DEFAULT_LABELS, ..._labels });
	const editable = $derived(!disabled && !readonly);
	const blank = $derived(editor && revision ? isBlank(editor) : !value);

	const groups = $derived(
		commands
			.map((group) => group.filter((command) => contentFormat !== 'markdown' || command !== 'underline'))
			.filter((group) => group.length)
	);

	const hasSelection = $derived.by(() => {
		if (!editor || !revision) return false;

		const { from, to } = editor.state.selection;
		return editor.state.doc.textBetween(from, to).length > 0;
	});

	const showFloating = $derived(
		variant === 'compact' && !hideToolbar && editable && focused && hasSelection && !selecting && !dismissed && !panel
	);

	/** Where the selection is on the screen, which is what the floating elements are placed against. */
	const anchor = $derived.by<VirtualElement | undefined>(() => {
		if (!editor || !revision) return;

		const { view, state } = editor;
		const { from, to } = state.selection;

		return {
			contextElement: view.dom.firstElementChild ?? view.dom,
			getBoundingClientRect: () => {
				const start = view.coordsAtPos(from);
				const end = view.coordsAtPos(to, -1);

				const x = Math.min(start.left, end.left);
				const y = Math.min(start.top, end.top);
				return new DOMRect(x, y, Math.max(start.right, end.right) - x, Math.max(start.bottom, end.bottom) - y);
			}
		};
	});

	/** The table the cursor is in, while its toolbar is open. */
	const table = $derived.by(() => {
		if (!editor || !revision || panel !== 'table' || !editable) return;

		const { node } = editor.view.domAtPos(editor.state.selection.from);
		return (node instanceof Element ? node : node.parentElement)?.closest('table') ?? undefined;
	});

	const floatingConfig = {
		placement: 'top' as const,
		strategy: 'fixed' as const,
		middleware: [offset(8), flip(), shift({ padding: 8 }), hide()]
	};

	/** An editor with nothing but an empty paragraph has no content. */
	function isBlank({ state: { doc } }: Editor) {
		return doc.childCount === 1 && doc.firstChild?.type.name === 'paragraph' && doc.firstChild.content.size === 0;
	}

	function readContent(source: Editor) {
		if (isBlank(source)) return '';
		return contentFormat === 'markdown' ? source.getMarkdown() : source.getHTML();
	}

	onMount(() => {
		let instance: Editor | undefined;
		let destroyed = false;

		(async () => {
			const { createEditor } = await import('./editor.ts');
			if (destroyed || !ref) return;

			createdFormat = format;
			shownValue = value;
			instance = await createEditor({
				element: ref,
				content: value,
				editable,
				format: contentFormat,
				extensions,
				editorProps: {
					handlePaste: (_, event) => takeImages(event.clipboardData),
					handleDrop: (view, event) =>
						takeImages(event.dataTransfer, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos)
				}
			});
			if (destroyed) return instance.destroy();

			instance.on('transaction', () => revision++);
			instance.on('selectionUpdate', ({ editor }) => {
				dismissed = false;
				if (panel === 'table' && !editor.isActive('table')) panel = null;
			});
			instance.on('update', ({ editor }) => {
				value = shownValue = readContent(editor);
				onChange?.(value);
			});

			editor = instance;
		})().catch(reportError);

		return () => {
			destroyed = true;
			instance?.destroy();
			editor = undefined;
		};
	});

	$effect(() => {
		const next = value ?? '';
		if (!editor || next === shownValue) return;

		shownValue = next;
		replacements++;
		untrack(() =>
			editor?.commands.setContent(next, {
				emitUpdate: false,
				contentType: contentFormat
			})
		);
	});

	$effect(() => editor?.setEditable(editable, false));

	$effect(() => {
		if (field && value !== undefined && untrack(() => native.invalid) && field.validity.valid) native.invalid = false;
	});

	function isActive(command: RichEditBoxCommand) {
		return !!editor && !!revision && !!COMMANDS[command].isActive?.(editor);
	}

	function isEnabled(command: RichEditBoxCommand) {
		if (!editable) return false;
		// Until the editor is created only the look matters, and there is nothing to undo.
		if (!editor || !revision) return command !== 'undo' && command !== 'redo';
		if (contentFormat === 'markdown' && command === 'underline') return false;

		// Inside a table its button opens the table toolbar.
		return (command === 'table' && isActive('table')) || COMMANDS[command].run(editor.can().chain()).run();
	}

	function run(command: RichEditBoxCommand) {
		if (!editor || !isEnabled(command)) return;
		if (command === 'link' || command === 'image') return void (panel = command);
		if (command === 'table' && editor.isActive('table')) return void (panel = panel === 'table' ? null : 'table');

		// With the keyboard the focus is in the toolbar, and stays there. The pointer does not move it from the text.
		const inToolbar = document.activeElement?.closest('.fs-rich-edit-box-toolbar');
		const chain = inToolbar ? editor.chain() : editor.chain().focus();
		COMMANDS[command].run(chain).run();
		if (command === 'deleteTable') closePanel();
	}

	/** The editor is read through a getter to be read again after every transaction. */
	const toolbarProps = (defaultToolbar: Snippet): RichEditBoxToolbarProps => ({
		get editor() {
			return revision ? editor : undefined;
		},
		isActive,
		isEnabled,
		run,
		defaultToolbar
	});

	function closePanel() {
		panel = null;
		editor?.commands.focus();
	}

	/** Uploads the images one by one, each at the place it was added to, even if the text changed meanwhile. */
	async function upload(files: File[], at?: number) {
		if (!editor || !uploadImage) return;

		const target = editor;
		const version = replacements;
		// The second check is for a value that has changed, but is not in the document yet.
		const replaced = () => replacements !== version || (value ?? '') !== shownValue;
		const cancelled = () => target.isDestroyed || !editable || replaced();

		let place = at ?? target.state.selection.to;
		const follow = ({ transaction }: { transaction: Transaction }) => (place = transaction.mapping.map(place));

		uploads++;
		target.on('transaction', follow);
		try {
			for (const file of files) {
				if (cancelled()) return;

				try {
					const src = await uploadImage(file);
					if (cancelled()) return;
					if (src) insertImage(target, { src, alt: '' }, place);
				} catch (error) {
					// One that fails does not stop the rest.
					reportError(error);
				}
			}
		} finally {
			target.off('transaction', follow);
			uploads--;
		}
	}

	const isImage = (file: File) => file.type.startsWith('image/');

	/** Takes the images that are pasted or dropped. Copied formatted text wins over a picture of itself. */
	function takeImages(data: DataTransfer | null, at?: number) {
		if (!uploadImage || !editable || !data || data.types.includes('text/html')) return false;

		const images = Array.from(data.files).filter(isImage);
		if (images.length) upload(images, at);
		return images.length > 0;
	}

	/** It runs in the capture phase, before the keymap of Tiptap, which has its own Escape. */
	function handleKeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || event.isComposing || !editable) return;

		if (event.altKey && event.key === 'F10' && toolbarRef) {
			event.preventDefault();
			toolbarRef.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
		} else if (
			(event.ctrlKey || event.metaKey) &&
			!event.shiftKey &&
			!event.altKey &&
			event.key.toLowerCase() === 'k'
		) {
			event.preventDefault();
			event.stopPropagation();
			if (editor && isEnabled('link')) panel = 'link';
		} else if (event.key === 'Escape') {
			const inToolbar = !!toolbarRef?.contains(event.target as Node);
			if (!panel && !showFloating && !inToolbar) return;

			// Escape closes only this, and not the dialog the editor may be in.
			event.preventDefault();
			event.stopPropagation();

			dismissed = !panel;
			closePanel();
		}
	}

	function handleFocusout(event: FocusEvent) {
		// The element is still the active one when the whole window loses the focus, to copy an address or pick a file.
		if (event.target === document.activeElement || wrapperRef?.contains(event.relatedTarget as Node | null)) return;
		focused = false;
		panel = null;
	}
</script>

<svelte:window onpointerup={() => (selecting = false)} onpointercancel={() => (selecting = false)} />

<!--
	@component
	A rich edit box lets users write formatted text, with a toolbar above the text or over the selection. Its value is Markdown or HTML.

	- Usage:
	```tsx
	<script>
		import { RichEditBox } from 'fluentui-svelte';

		let value = $state('Hello **world**');
	</script>

	<RichEditBox bind:value aria-label="Notes" />
	<RichEditBox bind:value variant="compact" aria-label="Notes" />
	```
-->
<div
	{...wrapperAttributes}
	class={['fs-rich-edit-box', shape, variant, { disabled }, wrapperAttributes?.class]}
	bind:this={wrapperRef}
	onkeydowncapture={(e) => invokeHandlers(e, [], [wrapperAttributes?.onkeydowncapture, handleKeydown])}
	onfocusin={(e) => invokeHandlers(e, [], [() => (focused = true), wrapperAttributes?.onfocusin])}
	onfocusout={(e) => invokeHandlers(e, [], [handleFocusout, wrapperAttributes?.onfocusout])}
>
	{#if variant === 'standard' && !hideToolbar && !readonly}
		<div class="toolbar" style:top={toLength(toolbarOffset)}>
			{@render mainToolbar()}
		</div>
	{/if}

	<div class="surface">
		{#if placeholder && blank}
			<span class="placeholder" aria-hidden="true">{placeholder}</span>
		{/if}
		<!-- Tiptap turns this element into the editor. Its two classes are here for Svelte to keep them. -->
		<div
			{...attributes}
			{...native.aria({ ...attributes, required })}
			id="{id}-editor"
			class={['content tiptap ProseMirror', classes]}
			style="resize: {editable ? resize : 'none'}; {style ?? ''}"
			role="textbox"
			tabindex={disabled ? -1 : (attributes.tabindex ?? 0)}
			aria-multiline="true"
			aria-placeholder={placeholder}
			aria-disabled={disabled || undefined}
			aria-readonly={readonly || undefined}
			aria-busy={uploads > 0 || undefined}
			onpointerdown={(e) => invokeHandlers(e, [], [() => (selecting = true), onpointerdown])}
			bind:this={ref}
		></div>
		{#if uploads}
			<ProgressBar class="fs-rich-edit-box-progress" aria-label={labels.uploadImage} />
		{/if}
	</div>

	{#if showFloating && anchor}
		<Flyout class="fs-rich-edit-box-floating" {@attach floating(anchor, floatingConfig)}>
			{@render mainToolbar()}
		</Flyout>
	{/if}

	{#if editor && table}
		<Flyout class="fs-rich-edit-box-floating" {@attach floating(table, floatingConfig)}>
			<RichEditBoxToolbar
				groups={TABLE_COMMANDS}
				{isActive}
				{isEnabled}
				{run}
				{labels}
				label={labels.tableToolbar}
				controls="{id}-editor"
			/>
		</Flyout>
	{/if}

	{#if editor && editable && anchor && (panel === 'link' || panel === 'image')}
		<Flyout
			class="fs-rich-edit-box-floating"
			role="group"
			tabindex={-1}
			aria-label={labels[panel]}
			{@attach floating(anchor, { ...floatingConfig, placement: 'bottom-start' })}
		>
			{#key panel}
				<RichEditBoxForm
					{editor}
					kind={panel}
					{labels}
					onUpload={uploadImage && (() => filePicker?.click())}
					onClose={closePanel}
				/>
			{/key}
		</Flyout>
	{/if}

	{#if uploadImage}
		<input
			bind:this={filePicker}
			type="file"
			accept="image/*"
			form=""
			hidden
			oncancel={(e) => e.stopPropagation()}
			onchange={(e) => {
				upload(Array.from(e.currentTarget.files ?? []).filter(isImage));
				e.currentTarget.value = '';
				closePanel();
			}}
		/>
	{/if}

	<!-- Only this field participates in form submission, validation and reset. -->
	<textarea
		{id}
		{name}
		{form}
		{required}
		{disabled}
		{readonly}
		class="native-field"
		tabindex={-1}
		aria-label={attributes['aria-label']}
		aria-hidden={native.reported ? undefined : 'true'}
		bind:value
		bind:this={field}
		onfocus={() => {
			if (!native.reported) ref?.focus();
		}}></textarea>
</div>

{#snippet mainToolbar()}
	<RichEditBoxToolbar
		bind:ref={toolbarRef}
		{groups}
		{isActive}
		{isEnabled}
		{run}
		{labels}
		label={labels.toolbar}
		controls="{id}-editor"
		compact={variant === 'compact'}
		custom={toolbar && customToolbar}
	/>
{/snippet}

{#snippet customToolbar(defaultToolbar: Snippet)}
	{@render toolbar?.(toolbarProps(defaultToolbar))}
{/snippet}

<style>
	/* The surface looks like the one of TextArea. */
	.fs-rich-edit-box {
		display: flex;
		flex-direction: column;
		position: relative;
		border-radius: var(--fs-control-border-radius);
		background: var(--fs-control-fill-default);
		max-width: 100%;
		width: fit-content;

		& .toolbar {
			position: sticky;
			z-index: 3;
			border-block-end: 1px solid var(--fs-divider-stroke-default);
			border-radius: var(--fs-control-border-radius) var(--fs-control-border-radius) 0 0;
			background: var(--fs-solid-background-quaternary);
		}

		& .surface {
			display: grid;
			min-width: 0;
			& > * {
				grid-area: 1 / 1;
			}
		}

		& .placeholder {
			padding: 0.375rem 0.625rem;
			color: var(--fs-text-secondary);
			pointer-events: none;
			user-select: none;
		}

		& .content {
			min-width: 250px;
			max-width: 100%;
			min-height: 100px;
			padding: 0.375rem 0.625rem;
			overflow: auto;
			outline: none;
			color: var(--fs-text-primary);
			overflow-wrap: anywhere;
			white-space: break-spaces;
			&:is([aria-readonly='true'], [aria-disabled='true']) {
				color: var(--fs-text-secondary);
			}
		}

		& .native-field {
			position: absolute;
			inset-block-end: 0;
			inset-inline-start: 0;
			width: 1px;
			height: 1px;
			min-height: 0;
			padding: 0;
			border: none;
			resize: none;
			opacity: 0;
			pointer-events: none;
		}

		&.square {
			border-radius: 0;
			&::before,
			&::after,
			& .toolbar {
				border-radius: 0;
			}
		}

		&::before {
			content: '';
			pointer-events: none;
			width: calc(100% + 0.125rem);
			height: calc(100% + 0.125rem);
			position: absolute;
			top: -0.063rem;
			left: -0.063rem;
			padding: 0.063rem;
			border-radius: 5px;
			mask:
				linear-gradient(#fff 0 0) content-box,
				linear-gradient(#fff 0 0);
			mask-composite: exclude;
			background: var(--fs-elevation-text-border);
			z-index: 1;
		}
		&::after {
			content: '';
			pointer-events: none;
			width: 0;
			height: 10px;
			border-radius: 0px 0px 5px 5px;
			position: absolute;
			bottom: -0.063rem;
			left: calc(50% - 0.063rem);
			clip-path: polygon(0 75%, 100% 75%, 100% 100%, 0% 100%);
			background: transparent;
			transition:
				width var(--fs-fast-duration) var(--fs-point-to-point),
				left var(--fs-fast-duration) var(--fs-point-to-point);
			z-index: 2;
		}
		&:hover {
			background: var(--fs-control-fill-secondary);
		}
		&:focus-within::after {
			width: calc(100% + 0.125rem);
			left: -0.063rem;
			background: var(--fs-accent-fill-default);
		}
		&:has(.content[aria-invalid='true'], .native-field:user-invalid)::after {
			width: calc(100% + 0.125rem);
			left: -0.063rem;
			background: var(--fs-system-critical);
		}
		&:focus-within {
			background: var(--fs-control-fill-input-active);
			& .placeholder {
				color: var(--fs-text-tertiary);
			}
		}
		&.disabled {
			background: var(--fs-control-fill-disabled);
			& .content {
				cursor: not-allowed;
			}
			& .toolbar {
				background: transparent;
			}
			& .placeholder {
				color: var(--fs-text-disabled);
			}
			&::before {
				background: var(--fs-control-stroke-default);
			}
		}

		& > :global(.fs-rich-edit-box-floating) {
			position: fixed;
			top: 0;
			left: 0;
			z-index: 110;
			width: max-content;
			max-width: calc(100vw - 1rem);
			padding: 0.25rem;
		}
		& :global(.fs-rich-edit-box-progress) {
			align-self: start;
			width: 100%;
			pointer-events: none;
		}
	}

	/* Tiptap renders the document. */
	.content {
		& > :global(* + *) {
			margin-block-start: 0.5rem;
		}
		& :global(:is(h1, h2, h3)) {
			font-weight: 600;
		}
		& :global(h1) {
			font-size: var(--fs-title3-font-size);
			line-height: var(--fs-title3-line-height);
		}
		& :global(h2) {
			font-size: var(--fs-subtitle-font-size);
			line-height: var(--fs-subtitle-line-height);
		}
		& :global(h3) {
			font-size: var(--fs-subtitle2-font-size);
			line-height: var(--fs-subtitle2-line-height);
		}
		& :global(:is(h1, h2, h3, p, ul, ol, blockquote, pre)) {
			margin-block-end: 0;
		}
		& :global(:is(h1, h2, h3, p, ul, ol, blockquote, pre):first-child) {
			margin-block-start: 0;
		}
		& :global(p) {
			font-size: inherit;
			line-height: inherit;
		}
		& :global(:is(ul, ol)) {
			padding-inline-start: 1.5rem;
		}
		& :global(a) {
			color: var(--fs-accent-text-primary);
			text-decoration: underline;
		}
		& :global(blockquote) {
			margin-inline: 0;
			padding-inline-start: 0.75rem;
			border-inline-start: 0.1875rem solid var(--fs-control-strong-stroke-disabled);
			color: var(--fs-text-secondary);
		}
		& :global(:is(code, pre)) {
			border-radius: var(--fs-control-border-radius);
			background: var(--fs-subtle-fill-secondary);
			font-family: var(--fs-font-family-monospace);
			font-size: 0.875em;
		}
		& :global(code) {
			padding: 0.125rem 0.25rem;
		}
		& :global(pre) {
			padding: 0.5rem 0.75rem;
			overflow-x: auto;
			white-space: pre;
			& :global(code) {
				padding: 0;
				background: none;
				font-size: inherit;
			}
		}
		& :global(hr) {
			border: none;
			border-block-start: 1px solid var(--fs-control-strong-stroke-disabled);
			margin-block: 0.75rem;
		}
		& :global(img) {
			display: block;
			max-width: 100%;
			height: auto;
		}
		& :global(ul[data-type='taskList']) {
			padding-inline-start: 0;
			list-style: none;
			& :global(li) {
				display: flex;
				gap: 0.5rem;
			}
			& :global(li > div) {
				flex: 1;
				min-width: 0;
			}
			& :global(input) {
				width: 1rem;
				height: 1rem;
				margin-block-start: 0.2rem;
				accent-color: var(--fs-accent-fill-default);
			}
		}
		& :global(table) {
			width: 100%;
			border-collapse: collapse;
			table-layout: fixed;
		}
		& :global(:is(th, td)) {
			position: relative;
			padding: 0.25rem 0.5rem;
			border: 1px solid var(--fs-control-strong-stroke-disabled);
			text-align: start;
			vertical-align: top;
		}
		& :global(th) {
			background: var(--fs-subtle-fill-secondary);
			font-weight: 600;
		}
		& :global(.selectedCell::after) {
			content: '';
			position: absolute;
			inset: 0;
			background: var(--fs-accent-fill-default);
			opacity: 0.2;
			pointer-events: none;
		}
		& :global(.ProseMirror-selectednode) {
			outline: 2px solid var(--fs-accent-fill-default);
		}
	}
	.fs-rich-edit-box:focus-within .content :global(.fs-rich-edit-box-selection) {
		background: var(--fs-accent-fill-selected-text-bg);
		color: var(--fs-text-on-accent-selected);
	}
</style>
