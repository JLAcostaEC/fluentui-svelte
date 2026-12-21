<script lang="ts">
	import {
		Menu,
		MenuTrigger,
		MenuPopover,
		MenuList,
		MenuItem,
		MenuItemCheckbox,
		MenuItemRadio,
		MenuItemSwitch,
		MenuGroup,
		MenuDivider,
		Button
	} from '#lib/index.js';
	import { SettingsRegular } from 'fluentui-icons-svelte';
	import type { MenuProps } from '../types.js';

	let {
		open,
		keepMounted = false,
		iconTrigger = false,
		hasIcons,
		hasCheckmarks,
		checkedValues = {},
		onOpenChange,
		onCheckedValueChange,
		variant = 'items',
		groupHeader = 'Section',
		positionConfig
	}: {
		open?: boolean;
		keepMounted?: boolean;
		/** Renders the trigger as an icon-only button. */
		iconTrigger?: boolean;
		hasIcons?: boolean;
		hasCheckmarks?: boolean;
		checkedValues?: Record<string, string[]>;
		onOpenChange?: (e: Event, open: boolean) => void;
		onCheckedValueChange?: (e: Event, values: Record<string, string[]>) => void;
		variant?: 'items' | 'checkbox' | 'radio' | 'group' | 'shortcut';
		/** The header of the group variant. */
		groupHeader?: string;
		positionConfig?: MenuProps['positionConfig'];
	} = $props();
</script>

<Menu {open} {hasIcons} {hasCheckmarks} {checkedValues} {onOpenChange} {onCheckedValueChange} {positionConfig}>
	<MenuTrigger>
		{#snippet children({ state, menuTriggerProps })}
			<Button
				bind:ref={state.ref}
				{...menuTriggerProps as any}
				appearance={iconTrigger ? 'subtle' : undefined}
				aria-label={iconTrigger ? 'Settings' : undefined}
			>
				{#if iconTrigger}
					<SettingsRegular aria-hidden="true" />
				{:else}
					Open Menu
				{/if}
			</Button>
		{/snippet}
	</MenuTrigger>
	<MenuPopover {keepMounted}>
		<MenuList>
			{#if variant === 'items'}
				<MenuItem>New</MenuItem>
				<MenuItem disabled>Disabled Item</MenuItem>
				<MenuDivider />
				<MenuItem>Open</MenuItem>
			{:else if variant === 'checkbox'}
				<MenuItemCheckbox name="opts" value="a">Option A</MenuItemCheckbox>
			{:else if variant === 'radio'}
				<MenuItemRadio name="pick" value="x">Pick X</MenuItemRadio>
				<MenuItemRadio name="pick" value="y">Pick Y</MenuItemRadio>
			{:else if variant === 'group'}
				<MenuGroup header={groupHeader}>
					<MenuItem>Grouped</MenuItem>
				</MenuGroup>
			{:else if variant === 'shortcut'}
				<MenuItem secondaryContent="Ctrl+S">Save</MenuItem>
				<MenuItemCheckbox name="view" value="ruler" secondaryContent="Ctrl+R">Ruler</MenuItemCheckbox>
				<MenuItemRadio name="zoom" value="fit" secondaryContent="Ctrl+0">Fit</MenuItemRadio>
				<MenuItemSwitch name="wrap" value="on" secondaryContent="Alt+Z">Word wrap</MenuItemSwitch>
			{/if}
		</MenuList>
	</MenuPopover>
</Menu>
