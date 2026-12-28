import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { AvatarGroup } from '#lib/index.js';
import AvatarGroupTestWrapper from './AvatarGroupTestWrapper.svelte';

const items = [{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }, { name: 'Kim Lee' }, { name: 'Jo Park' }];
const six = [...items, { name: 'Sam Rivera' }, { name: 'Lu Chen' }];
const overflow = () => page.getByRole('button');
const tooltip = () => document.querySelector('.fs-tooltip:not(.tooltip-hidden)');

describe('overflow', () => {
	it('shows every avatar and no +N button when there is no max', async () => {
		render(AvatarGroup, { items, 'aria-label': 'Team' });
		await expect.element(page.getByRole('group', { name: 'Team' })).toBeInTheDocument();
		expect(page.getByRole('img').elements()).toHaveLength(4);
		await expect.element(overflow()).not.toBeInTheDocument();
	});

	it('collapses the avatars past max into a +N button', async () => {
		render(AvatarGroup, { items, max: 2 });
		await expect.element(page.getByRole('img', { name: 'Kim Lee' })).not.toBeInTheDocument();
		await expect.element(overflow()).toHaveAccessibleName('2 more people');
		await expect.element(overflow()).toHaveTextContent('+2');
	});

	it('lists up to three hidden names on hover, and a generic text past that', async () => {
		render(AvatarGroup, { items, max: 2 });
		await userEvent.hover(overflow().element());
		await expect.poll(() => tooltip()?.textContent?.trim()).toBe('Kim Lee, Jo Park');
	});

	it('says View more people on hover with more than three hidden', async () => {
		render(AvatarGroup, { items: six, max: 2 });
		await userEvent.hover(overflow().element());
		await expect.poll(() => tooltip()?.textContent?.trim()).toBe('View more people');
	});

	it('takes the label and the tooltip of the button from the props', async () => {
		render(AvatarGroup, {
			items,
			max: 3,
			overflowLabel: (names) => `${names.length} más`,
			overflowTooltip: () => 'Ver más personas'
		});
		await expect.element(overflow()).toHaveAccessibleName('1 más');
		await userEvent.hover(overflow().element());
		await expect.poll(() => tooltip()?.textContent?.trim()).toBe('Ver más personas');
	});

	it('opens the list of hidden people on click and closes it on an outside click', async () => {
		render(AvatarGroup, { items: six, max: 2 });
		await overflow().click();
		await expect.element(overflow()).toHaveAttribute('aria-expanded', 'true');
		await expect.poll(() => tooltip()?.querySelectorAll('li').length).toBe(4);
		expect(tooltip()?.textContent).toContain('Lu Chen');

		document.body.click();
		await expect.element(overflow()).toHaveAttribute('aria-expanded', 'false');
		await expect.poll(() => tooltip()).toBeNull();
	});

	it('goes through the list with the arrow keys and gives the focus back on Escape', async () => {
		const people = Array.from({ length: 30 }, (_, i) => ({ name: `Person ${i}` }));
		render(AvatarGroupTestWrapper, { items: people, max: 2 });
		const focused = () => document.activeElement?.textContent?.trim();

		await userEvent.tab();
		await userEvent.keyboard('{Enter}');
		await expect.poll(focused).toContain('Person 2');
		await expect.element(page.getByRole('list')).toHaveAccessibleName('28 more people');

		await userEvent.keyboard('{ArrowDown}');
		await expect.poll(focused).toContain('Person 3');
		await userEvent.keyboard('{End}');
		await expect.poll(focused).toContain('Person 29');
		expect(document.querySelector('.fs-avatar-group-list')!.scrollTop).toBeGreaterThan(0);

		await userEvent.keyboard('{Escape}');
		await expect.element(overflow()).toHaveFocus();
		await expect.element(overflow()).toHaveAttribute('aria-expanded', 'false');
	});
});

describe('layout', () => {
	const left = (el: Element) => el.getBoundingClientRect().left;

	it('stacks the avatars, cuts every one but the last, and puts the +N button on top', async () => {
		render(AvatarGroup, { items, max: 3, size: 32 });
		const [a, b, , button] = document.querySelectorAll('.fs-avatar-group .item');
		expect(left(b) - left(a)).toBeLessThan(32);
		expect(getComputedStyle(a.querySelector('.fs-avatar')!).maskImage).toContain('radial-gradient');
		expect(getComputedStyle(button).maskImage).toBe('none');
		expect(document.elementFromPoint(left(button) + 2, button.getBoundingClientRect().top + 16)).toBe(button);
	});

	it('separates the avatars in the spread layout', async () => {
		render(AvatarGroup, { items: items.slice(0, 2), size: 32, layout: 'spread' });
		const [a, b] = document.querySelectorAll('.fs-avatar-group .item');
		expect(left(b) - left(a)).toBeGreaterThan(32);
		expect(getComputedStyle(a.querySelector('.fs-avatar')!).maskImage).toBe('none');
	});

	it('stacks max avatars, then a pie of the next three, then the +N button', async () => {
		render(AvatarGroup, { items: [...six, { name: 'Tom Ortiz' }], max: 2, size: 32, layout: 'stack-pie' });
		const parts = document.querySelectorAll('.fs-avatar-group > .item');
		expect(parts).toHaveLength(4);
		expect(parts[2].querySelectorAll('.slice')).toHaveLength(3);
		expect(getComputedStyle(parts[1].querySelector('.fs-avatar')!).maskImage).toContain('radial-gradient');
		expect(getComputedStyle(parts[2].querySelector('.pie')!).maskImage).toContain('radial-gradient');
		expect(left(parts[2]) - left(parts[1])).toBeLessThan(32);
		await expect.element(overflow()).toHaveTextContent('+2');
	});

	it('truncates a fractional max', async () => {
		render(AvatarGroupTestWrapper, { items: six, max: 1.5, layout: 'stack-pie' });
		await expect.element(page.getByTestId('custom-1')).toBeInTheDocument();
		expect(document.querySelectorAll('.pie .slice')).toHaveLength(3);
		await expect.element(overflow()).toHaveTextContent('+2');
	});

	it('shares one circle between three avatars at most in the pie layout', async () => {
		render(AvatarGroup, { items, size: 64, layout: 'pie' });
		expect(document.querySelectorAll('.pie .slice')).toHaveLength(3);
		const [half, quarter] = document.querySelectorAll('.pie .slice');
		expect(half.getBoundingClientRect().height).toBeCloseTo(64, 0);
		expect(quarter.getBoundingClientRect().height).toBeLessThan(32);
		await expect.element(overflow()).toHaveTextContent('+1');
	});
});

it('renders each avatar through the avatar snippet', async () => {
	render(AvatarGroupTestWrapper);
	await expect.element(page.getByTestId('custom-1')).toBeInTheDocument();
	await expect.element(page.getByRole('img', { name: 'Max Mustermann' })).toBeInTheDocument();
});
