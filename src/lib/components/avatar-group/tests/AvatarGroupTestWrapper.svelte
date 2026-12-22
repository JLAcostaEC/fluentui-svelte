<script lang="ts">
	import { Avatar, AvatarGroup } from '#lib/index.js';

	const items = [{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }];
</script>

<AvatarGroup {items}>
	{#snippet avatar({ props, index })}
		<span data-testid="custom-{index}"><Avatar {...props} /></span>
	{/snippet}
</AvatarGroup>
