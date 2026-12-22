import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import '#css/theme.css';

describe('.fs-visually-hidden', () => {
	it('hides the content visually and keeps it in the accessibility tree', async () => {
		document.body.innerHTML = '<button><span class="fs-visually-hidden">Close</span></button>';
		const label = document.querySelector('.fs-visually-hidden')!;
		expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
		expect(getComputedStyle(label).clipPath).toBe('inset(50%)');
		await expect.element(page.getByRole('button', { name: 'Close' })).toBeInTheDocument();
	});
});
