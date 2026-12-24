import { cdp } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import '#css/theme.css';
import '#css/class-darkmode.css';

const systemScheme = (scheme: 'light' | 'dark') =>
	(cdp() as unknown as { send(method: string, params?: unknown): Promise<unknown> }).send(
		'Emulation.setEmulatedMedia',
		{ features: [{ name: 'prefers-color-scheme', value: scheme }] }
	);

const scheme = () => getComputedStyle(document.documentElement).colorScheme;

afterEach(() => document.documentElement.classList.remove('dark'));

describe('class-darkmode.css', () => {
	it('uses the dark scheme with the dark class on a light system', async () => {
		await systemScheme('light');
		document.documentElement.classList.add('dark');
		expect(scheme()).toBe('dark');
	});

	it('uses the light scheme without the dark class on a dark system', async () => {
		await systemScheme('dark');
		expect(scheme()).toBe('light');
	});
});
