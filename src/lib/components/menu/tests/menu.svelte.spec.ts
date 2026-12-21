import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { MenuItem, MenuTrigger, MenuDivider } from '#lib/index.js';
import MenuTestWrapper from './MenuTestWrapper.svelte';

describe('MenuTrigger', () => {
	it('renders the trigger button', async () => {
		render(MenuTestWrapper);
		const el = page.getByRole('button', { name: 'Open Menu' });
		await expect.element(el).toBeInTheDocument();
	});

	it('sets aria-haspopup="menu" on the trigger', async () => {
		render(MenuTestWrapper);
		const el = page.getByRole('button', { name: 'Open Menu' });
		await expect.element(el).toHaveAttribute('aria-haspopup', 'menu');
	});

	it('references the popover via aria-controls', async () => {
		render(MenuTestWrapper);
		const el = page.getByRole('button', { name: 'Open Menu' });
		await expect.element(el).toHaveAttribute('aria-controls');
	});

	it('throws when used outside a Menu', async () => {
		await expect(render(MenuTrigger)).rejects.toThrow('No MenuContext found for fs-menu-.');
	});
});

describe('opening', () => {
	it('calls onOpenChange with true when the trigger is clicked', async () => {
		const onOpenChange = vi.fn();
		render(MenuTestWrapper, { onOpenChange });
		await page.getByRole('button', { name: 'Open Menu' }).click();
		expect(onOpenChange).toHaveBeenCalledWith(expect.anything(), true);
	});

	it('renders the popover with a menu role when open', async () => {
		render(MenuTestWrapper, { open: true });
		const el = page.getByRole('menu');
		await expect.element(el.first()).toBeInTheDocument();
	});

	it('opens when the icon inside the trigger is clicked', async () => {
		const onOpenChange = vi.fn();
		render(MenuTestWrapper, { onOpenChange, iconTrigger: true });
		const icon = page.getByRole('button', { name: 'Settings' }).element().querySelector('svg')!;
		let clicked: Element | null = null;
		document.addEventListener('click', (e) => (clicked = e.target as Element), { once: true, capture: true });
		await userEvent.click(icon);
		expect(clicked).not.toBeNull();
		expect(clicked!.closest('svg')).not.toBeNull();
		expect(onOpenChange).toHaveBeenCalledWith(expect.anything(), true);
		await expect.element(page.getByRole('menu').first()).toBeInTheDocument();
	});

	it('keeps the popover mounted and hidden while closed when requested', async () => {
		render(MenuTestWrapper, { keepMounted: true });
		const trigger = page.getByRole('button', { name: 'Open Menu' });
		const popover = page.selector('[id^="fs-menu-popover-"]');
		const wrapper = page.selector('div.fs-menu-popover').first();

		await expect.element(popover).toBeInTheDocument();
		await expect.element(wrapper).toHaveAttribute('hidden');
		const mountedPopover = popover.element();

		await trigger.click();
		await expect.element(wrapper).not.toHaveAttribute('hidden');

		await trigger.click();
		await expect.element(wrapper).toHaveAttribute('hidden');
		await expect.element(popover).toBeInTheDocument();
		expect(popover.element()).toBe(mountedPopover);
	});

	it.each([
		[undefined, 'fixed'],
		[{ strategy: 'absolute' as const }, 'absolute']
	])('positions the popover the way its strategy computes it (%o)', async (positionConfig, position) => {
		render(MenuTestWrapper, { open: true, positionConfig });
		const wrapper = page.selector('div.fs-menu-popover').first();
		await expect.element(wrapper).toBeInTheDocument();
		expect(getComputedStyle(wrapper.element()).position).toBe(position);
	});
});

describe('MenuItem', () => {
	it('renders menu items with role="menuitem" when open', async () => {
		render(MenuTestWrapper, { open: true });
		const items = page.getByRole('menuitem');
		await expect.element(items.nth(0)).toHaveTextContent('New');
		await expect.element(items.nth(2)).toHaveTextContent('Open');
	});

	it('renders a disabled menu item', async () => {
		render(MenuTestWrapper, { open: true });
		const el = page.selector('button.fs-menu-item[disabled]');
		await expect.element(el).toBeDisabled();
	});

	it('throws when used outside a Menu', async () => {
		await expect(render(MenuItem)).rejects.toThrow('No MenuContext found for fs-menu-.');
	});
});

describe('MenuItemCheckbox', () => {
	it('renders with role="menuitemcheckbox"', async () => {
		render(MenuTestWrapper, { open: true, variant: 'checkbox' });
		const el = page.getByRole('menuitemcheckbox');
		await expect.element(el).toBeInTheDocument();
	});

	it('toggles aria-checked when clicked', async () => {
		render(MenuTestWrapper, { open: true, variant: 'checkbox' });
		const el = page.getByRole('menuitemcheckbox');
		await expect.element(el).toHaveAttribute('aria-checked', 'false');
		await el.click();
		await expect.element(el).toHaveAttribute('aria-checked', 'true');
	});

	it('calls onCheckedValueChange when toggled', async () => {
		const onCheckedValueChange = vi.fn();
		render(MenuTestWrapper, { open: true, variant: 'checkbox', onCheckedValueChange });
		await page.getByRole('menuitemcheckbox').click();
		expect(onCheckedValueChange).toHaveBeenCalled();
	});
});

describe('MenuItemRadio', () => {
	it('renders with role="menuitemradio"', async () => {
		render(MenuTestWrapper, { open: true, variant: 'radio' });
		const radios = page.getByRole('menuitemradio');
		await expect.element(radios.nth(0)).toBeInTheDocument();
		await expect.element(radios.nth(1)).toBeInTheDocument();
	});

	it('reflects the checked radio from checkedValues', async () => {
		render(MenuTestWrapper, { open: true, variant: 'radio', checkedValues: { pick: ['x'] } });
		const radios = page.getByRole('menuitemradio');
		await expect.element(radios.nth(0)).toHaveAttribute('aria-checked', 'true');
		await expect.element(radios.nth(1)).toHaveAttribute('aria-checked', 'false');
	});

	it('checks the selected radio when clicked', async () => {
		let checkedValues: Record<string, string[]> = {};
		render(MenuTestWrapper, {
			open: true,
			variant: 'radio',
			onCheckedValueChange: (e, values) => (checkedValues = values)
		});
		const radios = page.getByRole('menuitemradio');
		await expect.element(radios.nth(0)).toHaveAttribute('aria-checked', 'false');
		await radios.nth(0).click();
		// Now because radio item closes the menu after click we need to verify through the onCheckedValueChange callback
		expect(checkedValues).toEqual({ pick: ['x'] });
	});

	it('Menu closes when a radio is selected', async () => {
		render(MenuTestWrapper, { open: true, variant: 'radio' });
		const radios = page.getByRole('menuitemradio');
		await radios.nth(0).click();
		// Assuming the menu closes by removing it from the DOM
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
	});
});

describe('MenuGroup', () => {
	it('renders a group with a header', async () => {
		render(MenuTestWrapper, { open: true, variant: 'group' });
		const group = page.getByRole('group');
		await expect.element(group).toBeInTheDocument();
		await expect.element(page.getByText('Section')).toBeInTheDocument();
	});

	it('names the group with its header, which is not a heading among the items', async () => {
		render(MenuTestWrapper, { open: true, variant: 'group' });
		await expect.element(page.getByRole('group', { name: 'Section' })).toBeInTheDocument();
		expect(page.getByRole('menu').getByRole('heading').elements()).toHaveLength(0);
	});

	it('renders no label when the group has no header', async () => {
		render(MenuTestWrapper, { open: true, variant: 'group', groupHeader: '' });
		const group = page.getByRole('group');
		await expect.element(group).not.toHaveAttribute('aria-labelledby');
		expect(group.element().querySelector('.group-name')).toBeNull();
	});
});

describe('MenuDivider', () => {
	it('renders a separator', async () => {
		render(MenuDivider);
		const el = page.getByRole('separator');
		await expect.element(el).toBeInTheDocument();
	});

	it('has the fs-menu-divider class', async () => {
		render(MenuDivider);
		const el = page.selector('.fs-menu-divider');
		await expect.element(el).toBeInTheDocument();
	});
});

describe('secondaryContent', () => {
	it.each([
		['menuitem', 'Save', 'Ctrl+S'],
		['menuitemcheckbox', 'Ruler', 'Ctrl+R'],
		['menuitemradio', 'Fit', 'Ctrl+0'],
		['menuitemcheckbox', 'Word wrap', 'Alt+Z']
	] as const)(
		'keeps the visible label as the %s name and describes it with the shortcut',
		async (role, name, shortcut) => {
			render(MenuTestWrapper, { open: true, variant: 'shortcut' });
			const el = page.getByRole(role, { name, exact: true });
			await expect.element(el).toBeInTheDocument();
			await expect.element(el).toHaveAccessibleDescription(shortcut);
		}
	);
});
