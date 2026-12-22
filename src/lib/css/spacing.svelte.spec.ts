import { describe, expect, it } from 'vitest';
import '#css/theme.css';

describe('spacing tokens', () => {
	it.each([
		['none', '0'],
		['xxs', '0.125rem'],
		['s', '0.5rem'],
		['l', '1rem'],
		['xxxl', '2rem']
	])('defines --fs-spacing-%s', (name, value) => {
		expect(getComputedStyle(document.documentElement).getPropertyValue(`--fs-spacing-${name}`).trim()).toBe(value);
	});
});
