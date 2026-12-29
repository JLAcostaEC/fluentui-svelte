<script lang="ts">
	import { Button, FluentUISvelte, RichEditBox } from '#lib/index.js';
	import type { RichEditBoxProps, RichEditBoxToolbarProps } from '#lib/components/rich-edit-box/types.js';

	let { value = '', customToolbar = false, ...props }: RichEditBoxProps & { customToolbar?: boolean } = $props();

	let current = $derived(value);
	let submitted = $state('');
</script>

<FluentUISvelte>
	<form
		onsubmit={(e) => {
			e.preventDefault();
			submitted = String(new FormData(e.currentTarget).get('notes'));
		}}
	>
		<RichEditBox
			{...props}
			name="notes"
			aria-label="Notes"
			bind:value={current}
			toolbar={customToolbar ? toolbar : undefined}
		/>
		<button type="submit">Send</button>
		<button type="reset">Reset</button>
	</form>
	<button type="button" onclick={() => (current = 'From outside')}>Replace</button>
	<output data-testid="value">{current}</output>
	<output data-testid="submitted">{submitted}</output>
</FluentUISvelte>

{#snippet toolbar({ editor, isActive, isEnabled, run, defaultToolbar }: RichEditBoxToolbarProps)}
	{@render defaultToolbar()}
	<Button aria-pressed={isActive('italic')} disabled={!isEnabled('italic')} onclick={() => run('italic')}>
		Slanted
	</Button>
	<input aria-label="Font" />
	<span data-testid="length">{editor?.getText().length}</span>
{/snippet}
