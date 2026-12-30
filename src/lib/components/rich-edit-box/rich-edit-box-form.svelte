<script lang="ts">
	import { untrack } from 'svelte';
	import ArrowUploadRegular from 'fluentui-icons-svelte/ArrowUploadRegular.svelte';
	import { Button, Label, TextBox } from '#lib/index.js';
	import { insertImage } from './commands.ts';
	import type { Editor } from '@tiptap/core';
	import type { RichEditBoxLabels } from './types.ts';

	type Props = {
		editor: Editor;
		/** It starts from the link or the image in the selection, if there is one. */
		kind: 'link' | 'image';
		labels: RichEditBoxLabels;
		/** Opens the file picker. Without it, an image can only have an address. */
		onUpload?: () => void;
		onClose: () => void;
	};

	let { editor, kind, labels, onUpload, onClose }: Props = $props();

	const { existing, attrs } = untrack(() => ({ existing: editor.isActive(kind), attrs: editor.getAttributes(kind) }));

	let address = $state<string>(attrs.href ?? attrs.src ?? '');
	let description = $state<string>(attrs.alt ?? '');
	let invalid = $state(false);

	/** Completes an address typed without its protocol. */
	function complete(text: string) {
		const hasPort = /^(localhost|[\w-]+(\.[\w-]+)+):\d/i.test(text);
		if (!hasPort && /^([a-z][a-z\d+.-]*:|[./#?])/i.test(text)) return text;
		return kind === 'link' && /^[^\s/@]+@[^\s/@]+$/.test(text) ? `mailto:${text}` : `https://${text}`;
	}

	function save() {
		const text = address.trim();
		if (!text) return kind === 'link' ? remove() : (invalid = true);

		const saved = kind === 'link' ? saveLink(text, complete(text)) : saveImage(complete(text));
		if (saved) onClose();
		else invalid = true;
	}

	function saveLink(text: string, href: string) {
		// Tiptap refuses the unsafe protocols, such as `javascript:`.
		if (!editor.can().chain().setLink({ href }).run()) return false;

		if (editor.state.selection.empty && !existing) {
			const marks = [{ type: 'link', attrs: { href } }];
			return editor.chain().insertContent({ type: 'text', text, marks }).unsetMark('link').run();
		}
		return editor.chain().extendMarkRange('link').setLink({ href }).run();
	}

	function saveImage(src: string) {
		if (!/^(https?:|[./])/i.test(src)) return false;

		const alt = description.trim();
		if (existing) return editor.commands.updateAttributes('image', { src, alt });

		insertImage(editor, { src, alt });
		return true;
	}

	function remove() {
		if (existing) editor.chain().extendMarkRange('link').unsetLink().run();
		onClose();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.isComposing) return;
		event.preventDefault();
		save();
	}
</script>

<div class="form">
	<Label label={kind === 'link' ? labels.linkAddress : labels.imageAddress}>
		<TextBox
			form=""
			name={null}
			type="url"
			placeholder="https://"
			hideActionButtons
			aria-invalid={invalid || undefined}
			bind:value={address}
			onkeydown={handleKeydown}
			{@attach (input: HTMLInputElement) => input.focus({ preventScroll: true })}
		/>
	</Label>
	{#if kind === 'image'}
		<Label label={labels.imageDescription}>
			<TextBox
				form=""
				name={null}
				placeholder=""
				hideActionButtons
				bind:value={description}
				onkeydown={handleKeydown}
			/>
		</Label>
	{/if}

	<div class="actions">
		{#if kind === 'image' && onUpload}
			<Button type="button" appearance="standard" onclick={onUpload}>
				<ArrowUploadRegular aria-hidden="true" />
				{labels.uploadImage}
			</Button>
		{/if}
		{#if kind === 'link' && existing}
			<Button type="button" appearance="standard" onclick={remove}>{labels.removeLink}</Button>
		{/if}
		<Button type="button" class="apply" onclick={save}>{labels.apply}</Button>
	</div>
</div>

<style>
	.form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 20rem;
		max-width: 100%;
		padding: 0.75rem;

		& :global(:is(.fs-label, .fs-textbox)) {
			width: 100%;
		}

		& .actions {
			display: flex;
			flex-wrap: wrap;
			gap: 0.5rem;
			margin-block-start: 0.25rem;
		}

		& .actions :global(.apply) {
			min-width: 5rem;
			margin-inline-start: auto;
		}

		& .actions :global(svg) {
			inline-size: 1.25rem;
			block-size: 1.25rem;
			fill: currentColor;
		}
	}
</style>
