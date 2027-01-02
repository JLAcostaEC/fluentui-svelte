import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CircleFilled from 'fluentui-icons-svelte/CircleFilled.svelte';
import StepperTestWrapper from './StepperTestWrapper.svelte';

const step = (index: number) => page.getByRole('listitem').nth(index);
const content = (name: string) => page.getByText(`Content of ${name}`);
const headers = () =>
	[...document.querySelectorAll('.header')].map((header) => header.textContent.trim().split(/\s+/).join(' '));
const statuses = () =>
	page
		.getByRole('listitem')
		.elements()
		.map((item) =>
			['completed', 'current', 'pending', 'warning', 'error'].find((status) => item.classList.contains(status))
		);

describe('without activeStep', () => {
	it('numbers the steps and shows every content', async () => {
		await render(StepperTestWrapper);

		await expect.element(page.getByRole('list', { name: 'Checkout' })).toBeInTheDocument();
		expect(headers()).toEqual(['1 Cart', '2 Shipping', '3 Payment']);
		expect(statuses()).toEqual([undefined, undefined, undefined]);
		for (const name of ['Cart', 'Shipping', 'Payment']) await expect.element(content(name)).toBeVisible();
	});

	it('numbers the steps again when one is added or removed', async () => {
		const { rerender } = await render(StepperTestWrapper, { steps: ['Cart', 'Payment'] });

		await rerender({ steps: ['Login', 'Cart', 'Shipping', 'Payment'], activeStep: 2 });
		await expect.poll(statuses).toEqual(['completed', 'completed', 'current', 'pending']);

		await rerender({ steps: ['Shipping', 'Payment'], activeStep: undefined });
		await expect.poll(headers).toEqual(['1 Shipping', '2 Payment']);
	});
});

describe('activeStep', () => {
	it.each(['horizontal', 'vertical'] as const)('shows only the current content when it is %s', async (orientation) => {
		const { rerender } = await render(StepperTestWrapper, { activeStep: 1, orientation });

		expect(statuses()).toEqual(['completed', 'current', 'pending']);
		await expect.element(step(1)).toHaveAttribute('aria-current', 'step');
		await expect.element(step(0).getByRole('img', { name: 'Completed' })).toBeInTheDocument();
		await expect.element(content('Shipping')).toBeVisible();
		await expect.element(content('Cart')).not.toBeVisible();

		await rerender({ activeStep: 2 });
		await expect.element(content('Payment')).toBeVisible();
		await expect.element(content('Shipping')).not.toBeVisible();
	});

	it('completes every step past the last one', async () => {
		await render(StepperTestWrapper, { activeStep: 3, completedLabel: 'Listo' });

		expect(page.getByRole('img', { name: 'Listo' }).elements()).toHaveLength(3);
		await expect.element(content('Payment')).not.toBeVisible();
	});

	it('puts the current content below every title, with the whole width', async () => {
		await render(StepperTestWrapper, { activeStep: 1 });

		const list = page.getByRole('list').element().getBoundingClientRect();
		const box = content('Shipping').element().getBoundingClientRect();
		expect(box.width).toBeCloseTo(list.width, 0);

		for (const header of document.querySelectorAll('.header')) {
			const { width, bottom } = header.getBoundingClientRect();
			expect(width).toBeCloseTo(list.width / 3, 0);
			expect(bottom).toBeLessThanOrEqual(box.top);
		}
	});
});

describe('status', () => {
	it('replaces the status of the step', async () => {
		await render(StepperTestWrapper, {
			stepProps: { Cart: { status: 'completed' }, Payment: { status: 'pending' } }
		});
		expect(statuses()).toEqual(['completed', undefined, 'pending']);
		await expect.element(content('Payment')).toBeVisible();
	});

	it.each([
		['warning', 'Warning'],
		['error', 'Error']
	] as const)('names the %s, and the active step stays the current one', async (status, name) => {
		await render(StepperTestWrapper, { activeStep: 1, stepProps: { Shipping: { status } } });

		expect(statuses()).toEqual(['completed', status, 'pending']);
		await expect.element(step(1).getByRole('img', { name })).toBeInTheDocument();
		await expect.element(step(1)).toHaveAttribute('aria-current', 'step');
		await expect.element(content('Shipping')).toBeVisible();
	});
});

describe('size', () => {
	const line = () => getComputedStyle(document.querySelector('.header')!, '::after').borderBlockStartWidth;

	it('scales the marker and the line, and lineWidth replaces the line', async () => {
		const { rerender } = await render(StepperTestWrapper, { size: 'small' });
		const marker = document.querySelector('.marker')!;
		expect([marker.clientWidth + 2, line()]).toEqual([24, '1px']);

		await rerender({ size: 'large' });
		expect([marker.clientWidth + 2, line()]).toEqual([40, '2px']);

		await rerender({ size: 'large', lineWidth: 4 });
		expect(line()).toBe('4px');
	});
});

describe('markers', () => {
	it('hides the numbers of every step, except where the step says otherwise', async () => {
		await render(StepperTestWrapper, { hideNumbers: true, stepProps: { Payment: { hideNumber: false } } });
		expect(headers()).toEqual(['Cart', 'Shipping', '3 Payment']);
	});

	it('replaces the number with the icon, and keeps the name of the status', async () => {
		await render(StepperTestWrapper, {
			activeStep: 1,
			stepProps: { Cart: { icon: CircleFilled }, Shipping: { icon: CircleFilled, subtitle: '2 days' } }
		});

		expect(headers()).toEqual(['Cart', 'Shipping 2 days', '3 Payment']);
		await expect.element(step(0).getByRole('img', { name: 'Completed' })).toBeInTheDocument();
		expect(document.querySelectorAll('.marker[aria-hidden]')).toHaveLength(1);
	});
});

describe('titlePosition', () => {
	const box = (index: number, selector: string) =>
		step(index).element().querySelector(selector)!.getBoundingClientRect();

	it.each([
		['horizontal', 'inline'],
		['horizontal', 'below'],
		['vertical', 'inline'],
		['vertical', 'below']
	] as const)('puts the title of a %s stepper %s', async (orientation, titlePosition) => {
		await render(StepperTestWrapper, { orientation, titlePosition });

		const [marker, title, next] = [box(0, '.marker'), box(0, '.step-title'), box(1, '.marker')];
		if (titlePosition === 'inline') expect(title.left).toBeGreaterThanOrEqual(marker.right);
		else expect(title.top).toBeGreaterThanOrEqual(marker.bottom);

		if (orientation === 'horizontal') expect(next.top).toBeCloseTo(marker.top, 0);
		else expect(next.left).toBeCloseTo(marker.left, 0);
	});

	it.each([
		['horizontal', 'left'],
		['horizontal', 'center'],
		['horizontal', 'right'],
		['vertical', 'left'],
		['vertical', 'center'],
		['vertical', 'right']
	] as const)('aligns the number of a %s stepper with the title to the %s', async (orientation, titleAlign) => {
		await render(StepperTestWrapper, { orientation, titleAlign, titlePosition: 'below' });

		const edge = ({ left, right }: DOMRect) => ({ left, center: (left + right) / 2, right })[titleAlign];
		const item = step(0).element().getBoundingClientRect();
		expect(edge(box(0, '.marker'))).toBeCloseTo(edge(item), 0);

		const range = document.createRange();
		range.selectNodeContents(step(0).element().querySelector('.step-title')!);
		expect(edge(range.getBoundingClientRect())).toBeCloseTo(edge(item), 0);
	});

	it('keeps the inline titles in one row above the current content', async () => {
		await render(StepperTestWrapper, { activeStep: 1, titlePosition: 'inline' });

		const list = page.getByRole('list').element().getBoundingClientRect();
		const current = content('Shipping').element().getBoundingClientRect();
		expect(current.width).toBeCloseTo(list.width, 0);
		expect(box(2, '.header').right).toBeCloseTo(list.right, 0);
		for (const index of [0, 1, 2]) {
			expect(box(index, '.marker').top).toBeCloseTo(list.top, 0);
			expect(box(index, '.header').bottom).toBeLessThanOrEqual(current.top);
		}
	});
});
