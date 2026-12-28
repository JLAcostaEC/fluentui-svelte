<script lang="ts">
	import { Avatar, AvatarGroup, FluentUISvelte } from '#lib/index.js';
	import type { AvatarGroupProps } from '../types.ts';

	let { items = [{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }], ...props }: Partial<AvatarGroupProps> = $props();
</script>

<!-- The provider is what starts the tabspot engine. -->
<FluentUISvelte>
	<AvatarGroup {items} {...props}>
		{#snippet avatar({ props, index })}
			<span data-testid="custom-{index}"><Avatar {...props} /></span>
		{/snippet}
	</AvatarGroup>
</FluentUISvelte>
