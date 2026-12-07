import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import { Portal } from '#lib/index.js';

const children = createRawSnippet(() => ({ render: () => '<p>Inside</p>' }));

const portal = () => page.getByTestId('portal').element() as HTMLElement;

const extra: HTMLElement[] = [];
const append = (id: string) => {
	const node = Object.assign(document.createElement('div'), { id });
	document.body.appendChild(node);
	extra.push(node);
	return node;
};

afterEach(() => {
	for (const node of extra.splice(0)) node.remove();
});

describe('mount node', () => {
	it('moves its content to the end of the body by default', async () => {
		render(Portal, { 'data-testid': 'portal', class: 'custom', children });
		await expect.element(page.getByText('Inside')).toBeInTheDocument();
		expect(portal().parentElement).toBe(document.body);
		expect(portal()).toHaveClass('fs-portal', 'custom');
	});

	it('moves its content into the given element', async () => {
		const target = append('target');
		render(Portal, { 'data-testid': 'portal', mountNode: target, children });
		expect(portal().parentElement).toBe(target);
	});

	it('waits for a selector that matches nothing yet', async () => {
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: '#later', children });
		expect(screen.container.contains(portal())).toBe(true);
		const later = append('later');
		await expect.poll(() => portal().parentElement).toBe(later);
	});

	it('finds an existing element when its attributes match the selector', async () => {
		const target = append('pending');
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: '#target', children });
		expect(screen.container.contains(portal())).toBe(true);
		target.id = 'target';
		await expect.poll(() => portal().parentElement).toBe(target);
	});

	it('keeps a connected target when mounting changes its selector match', async () => {
		const first = append('first');
		const second = append('second');
		await render(Portal, { 'data-testid': 'portal', mountNode: '#first:empty, #second:empty', children });
		await expect.poll(() => portal().parentElement).toBe(first);
		const mounted = portal();
		second.classList.add('changed');
		await new Promise(requestAnimationFrame);
		expect(portal()).toBe(mounted);
		expect(portal().parentElement).toBe(first);

		first.remove();
		await expect.poll(() => portal().parentElement).toBe(second);
	});

	it('skips matches inside its own content', async () => {
		const content = createRawSnippet(() => ({ render: () => '<div class="target">Inside</div>' }));
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: '.target', children: content });
		expect(screen.container.contains(portal())).toBe(true);
		const target = append('external');
		target.className = 'target';
		await expect.poll(() => portal().parentElement).toBe(target);
	});

	it('follows a new mount node', async () => {
		const first = append('first');
		const second = append('second');
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: first, children });
		await screen.rerender({ mountNode: second });
		expect(portal().parentElement).toBe(second);
		expect(first.childElementCount).toBe(0);
	});
});

describe('disabled', () => {
	it('keeps the content in place, and moves it once enabled', async () => {
		const target = append('target');
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: target, disabled: true, children });
		expect(screen.container.contains(portal())).toBe(true);
		await screen.rerender({ disabled: false });
		expect(portal().parentElement).toBe(target);
		await screen.rerender({ disabled: true });
		expect(screen.container.contains(portal())).toBe(true);
		expect(target.childElementCount).toBe(0);
	});
});

describe('lifecycle', () => {
	it('removes the content from the mount node on unmount', async () => {
		const target = append('target');
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: target, children });
		screen.unmount();
		expect(target.childElementCount).toBe(0);
		expect(document.querySelector('.fs-portal')).toBeNull();
	});

	it('brings the content back when the selected element leaves', async () => {
		const target = append('target');
		const screen = await render(Portal, { 'data-testid': 'portal', mountNode: '#target', children });
		await expect.poll(() => portal().parentElement).toBe(target);
		target.remove();
		await expect.poll(() => screen.container.contains(portal())).toBe(true);
	});
});
