import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { AvatarGroup } from '#lib/index.js';

const items = [{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }, { name: 'Kim Lee' }, { name: 'Jo Park' }];

describe('AvatarGroup', () => {
	it('renders a group with every avatar when there is no max', async () => {
		render(AvatarGroup, { items, 'aria-label': 'Team' });
		await expect.element(page.getByRole('group', { name: 'Team' })).toBeInTheDocument();
		expect(page.getByRole('img').elements()).toHaveLength(4);
		await expect.element(page.getByText(/^\+/)).not.toBeInTheDocument();
	});

	it('collapses the avatars past max into a +N item named after them', async () => {
		render(AvatarGroup, { items, max: 2 });
		await expect.element(page.getByRole('img', { name: 'Ana Ruiz' })).toBeInTheDocument();
		await expect.element(page.getByRole('img', { name: 'Kim Lee' })).not.toBeInTheDocument();
		const overflow = page.getByRole('img', { name: '2 more: Kim Lee, Jo Park' });
		await expect.element(overflow).toHaveTextContent('+2');
	});

	it('names the overflow item with overflowLabel', async () => {
		render(AvatarGroup, { items, max: 3, overflowLabel: (names) => `${names.length} más` });
		await expect.element(page.getByRole('img', { name: '1 más' })).toBeInTheDocument();
	});

	it('overlaps the avatars in the stack layout and separates them in spread', async () => {
		render(AvatarGroup, { items: items.slice(0, 2), size: 32, layout: 'stack', class: 'stack-group' });
		render(AvatarGroup, { items: items.slice(0, 2), size: 32, layout: 'spread', class: 'spread-group' });
		const step = (group: string) => {
			const [a, b] = document.querySelectorAll(`.${group} .item`);
			return b.getBoundingClientRect().left - a.getBoundingClientRect().left;
		};
		expect(step('stack-group')).toBeLessThan(32);
		expect(step('spread-group')).toBeGreaterThan(32);
	});
});
