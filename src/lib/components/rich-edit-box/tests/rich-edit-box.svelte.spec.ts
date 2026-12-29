import { flushSync, mount, tick, unmount } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import RichEditBoxTestWrapper from './RichEditBoxTestWrapper.svelte';
import type { RichEditBoxProps } from '#lib/components/rich-edit-box/types.js';

const box = () => page.getByRole('textbox', { name: 'Notes' });
const toolbar = () => page.getByRole('toolbar', { name: 'Text formatting' });
const command = (name: string) => page.getByRole('button', { name, exact: true });
const value = () => page.getByTestId('value');

/** Renders it and waits for the editor, which loads on demand. */
async function setup(props: RichEditBoxProps & { customToolbar?: boolean } = {}) {
	const screen = await render(RichEditBoxTestWrapper, props);
	await expect.element(box()).toHaveAttribute('contenteditable', props.disabled || props.readonly ? 'false' : 'true');
	return screen;
}

async function selectAll() {
	await userEvent.click(box());
	await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}');
}

describe('value', () => {
	it('shows the HTML it is given without changing it', async () => {
		await setup({ value: '<h2>Title</h2>', format: 'html' });

		await expect.element(page.getByRole('heading', { name: 'Title', level: 2 })).toBeInTheDocument();
		await expect.element(value()).toHaveTextContent('<h2>Title</h2>');
	});

	it('reports what is typed, and an empty string once it is deleted', async () => {
		const onChange = vi.fn();
		await setup({ onChange });

		await userEvent.click(box());
		await userEvent.keyboard('Hello');
		await expect.element(value()).toHaveTextContent('Hello');
		expect(onChange).toHaveBeenLastCalledWith('Hello');

		await selectAll();
		await userEvent.keyboard('{Backspace}');
		await expect.poll(() => value().element().textContent).toBe('');
	});

	it('follows a value that changes from outside', async () => {
		await setup({ value: 'Before' });
		await page.getByRole('button', { name: 'Replace' }).click();
		await expect.element(box()).toHaveTextContent('From outside');
	});

	it('reads and writes Markdown by default, without the underline it lacks', async () => {
		await setup({ value: 'Some **bold** text' });
		await expect.element(page.getByRole('strong')).toHaveTextContent('bold');
		await expect.element(command('Underline')).not.toBeInTheDocument();

		await selectAll();
		await command('Heading 1').click();
		await expect.element(value()).toHaveTextContent('# Some **bold** text');
	});

	it('keeps the format it was created with', async () => {
		const { rerender } = await setup({ format: 'html', value: '<p>Hello</p>' });
		await rerender({ format: 'markdown' });

		await selectAll();
		await userEvent.keyboard('Bye');
		await expect.element(value()).toHaveTextContent('<p>Bye</p>');
	});

	it('reads the format and the value together when they change while it loads', async () => {
		const props = $state<RichEditBoxProps>({ value: 'Hello' });
		const component = mount(RichEditBoxTestWrapper, { target: document.body, props });
		onTestFinished(() => unmount(component));
		flushSync();
		Object.assign(props, { format: 'html', value: '<p><u>Hello</u></p>' });

		await expect.element(box()).toHaveAttribute('contenteditable', 'true');
		await expect.element(command('Underline')).toBeInTheDocument();
		expect(box().element().innerHTML).toContain('<u>Hello</u>');
	});

	it('writes HTML, with the underline', async () => {
		await setup({ value: '<p>Hello</p>', format: 'html' });
		await selectAll();
		await command('Underline').click();
		await expect.element(value()).toHaveTextContent('<p><u>Hello</u></p>');
	});

	it('drops scripts and unsafe links', async () => {
		await setup({
			value: '<p><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">link</a></p>',
			format: 'html'
		});
		await expect.element(box()).toHaveTextContent('link');
		expect(box().element().innerHTML).not.toMatch(/javascript:|onerror/);
	});

	it('drops the unsafe links of Markdown from the value', async () => {
		await setup({ value: '[bad](javascript:alert(1)) [good](https://example.com)' });
		await selectAll();
		await command('Bold').click();
		await expect.element(value()).toHaveTextContent('**bad [good](https://example.com)**');
	});
});

describe('toolbar', () => {
	it('formats the selection and reports the state of the command', async () => {
		await setup({ value: 'Hello' });
		await selectAll();

		await command('Bold').click();

		await expect.element(value()).toHaveTextContent('**Hello**');
		await expect.element(command('Bold')).toHaveAttribute('aria-pressed', 'true');
		await expect.element(box()).toHaveFocus();
	});

	it('is one tab stop, and its commands keep the focus with the keyboard', async () => {
		await setup({ value: 'Hello' });
		await selectAll();

		await userEvent.keyboard('{Alt>}{F10}{/Alt}');
		await expect.element(command('Heading 1')).toHaveFocus();
		await userEvent.keyboard('{ArrowRight}{Enter}');

		await expect.element(value()).toHaveTextContent('## Hello');
		await expect.element(command('Heading 2')).toHaveFocus();

		await userEvent.keyboard('{Escape}');
		await expect.element(box()).toHaveFocus();
	});

	it('shows only the given commands', async () => {
		await setup({ commands: [['bold'], ['link']] });
		expect(toolbar().getByRole('button').elements()).toHaveLength(2);
	});

	it.each(['standard', 'compact'] as const)('takes custom content in the %s variant', async (variant) => {
		await setup({ value: 'Hello', variant, commands: [['bold']], customToolbar: true });
		await selectAll();
		await expect.element(command('Bold')).toBeVisible();

		await command('Slanted').click();
		await expect.element(value()).toHaveTextContent('*Hello*');
		await expect.element(command('Slanted')).toHaveAttribute('aria-pressed', 'true');
		await expect.element(box()).toHaveFocus();

		await userEvent.click(page.getByRole('textbox', { name: 'Font' }));
		await expect.element(page.getByRole('textbox', { name: 'Font' })).toHaveFocus();
		await expect.element(toolbar()).toBeVisible();
	});

	it('keeps the editor given to the custom content up to date', async () => {
		await setup({ customToolbar: true });
		await userEvent.click(box());
		await userEvent.keyboard('Hello');
		await expect.element(page.getByTestId('length')).toHaveTextContent('5');
	});

	it('shows over the selection in the compact variant', async () => {
		await setup({ value: 'Hello', variant: 'compact' });
		await expect.element(toolbar()).not.toBeInTheDocument();

		await selectAll();
		await expect.element(toolbar()).toBeVisible();
		await expect.element(command('Strikethrough')).not.toBeInTheDocument();

		await command('More options').click();
		await command('Strikethrough').click();
		await expect.element(value()).toHaveTextContent('~~Hello~~');

		await userEvent.keyboard('{Escape}');
		await expect.element(toolbar()).not.toBeInTheDocument();
	});
});

describe('link', () => {
	it('links the selection, completing the address', async () => {
		await setup({ value: 'Fluent' });
		await selectAll();
		await userEvent.keyboard('{ControlOrMeta>}k{/ControlOrMeta}');

		const address = page.getByRole('textbox', { name: 'Link address' });
		await expect.element(address).toHaveFocus();
		await userEvent.keyboard('example.com{Enter}');

		await expect.element(page.getByRole('link', { name: 'Fluent' })).toHaveAttribute('href', 'https://example.com');
		await expect.element(box()).toHaveFocus();
	});

	it.each([
		['localhost:3000/a', 'https://localhost:3000/a'],
		['example.com/@user', 'https://example.com/@user'],
		['me@example.com', 'mailto:me@example.com'],
		['tel:5551234', 'tel:5551234']
	])('completes %s', async (typed, href) => {
		await setup({ value: 'Fluent' });
		await selectAll();
		await command('Link').click();
		await userEvent.keyboard(`${typed}{Enter}`);
		await expect.element(page.getByRole('link', { name: 'Fluent' })).toHaveAttribute('href', href);
	});

	it('keeps the form open when the window loses the focus', async () => {
		await setup({ value: 'Fluent' });
		await selectAll();
		await command('Link').click();

		const address = page.getByRole('textbox', { name: 'Link address' });
		await expect.element(address).toHaveFocus();
		address.element().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
		await tick();
		await expect.element(address).toBeVisible();

		(page.getByRole('button', { name: 'Send' }).element() as HTMLElement).focus();
		await expect.element(address).not.toBeInTheDocument();
	});

	it('refuses an unsafe address', async () => {
		await setup({ value: 'Fluent' });
		await selectAll();
		await command('Link').click();
		await userEvent.keyboard('javascript:alert(1){Enter}');

		await expect.element(page.getByRole('textbox', { name: 'Link address' })).toHaveAttribute('aria-invalid', 'true');
		await expect.element(value()).toHaveTextContent('Fluent');
	});
});

describe('tasks, tables and images', () => {
	it('turns the text into a task and checks it', async () => {
		await setup({ value: 'Buy milk' });
		await userEvent.click(box());
		await command('Task list').click();
		await expect.element(value()).toHaveTextContent('- [ ] Buy milk');

		await page.getByRole('checkbox', { name: 'Buy milk' }).click();
		await expect.element(value()).toHaveTextContent('- [x] Buy milk');
	});

	it('does not check a task when it is read-only', async () => {
		await setup({ value: '- [ ] Buy milk', readonly: true });
		await page.getByRole('checkbox', { name: 'Buy milk' }).click();
		await expect.element(page.getByRole('checkbox', { name: 'Buy milk' })).not.toBeChecked();
		await expect.element(value()).toHaveTextContent('- [ ] Buy milk');
	});

	it('inserts a table and edits its rows and columns', async () => {
		await setup();
		await userEvent.click(box());
		await command('Table').click();
		await expect.poll(() => page.getByRole('row').elements().length).toBe(3);

		await command('Table').click();
		await expect.element(page.getByRole('toolbar', { name: 'Table' })).toBeVisible();

		await command('Insert row below').click();
		await command('Delete column').click();
		await expect.poll(() => page.getByRole('row').elements().length).toBe(4);
		await expect.poll(() => page.selector('th').elements().length).toBe(2);

		await command('Delete table').click();
		await expect.element(page.getByRole('table')).not.toBeInTheDocument();
		await expect.element(page.getByRole('toolbar', { name: 'Table' })).not.toBeInTheDocument();
	});

	it('writes a table as Markdown', async () => {
		await setup({ value: '| A | B |\n| --- | --- |\n| 1 | 2 |' });
		await userEvent.click(page.getByRole('cell', { name: '2' }));
		await userEvent.keyboard('{End}!');
		await expect.poll(() => value().element().textContent?.replace(/ +/g, ' ')).toMatch(/\| 1 \| 2! \|/);
	});

	it('adds an image by its address, with its description', async () => {
		await setup();
		await userEvent.click(box());
		await command('Image').click();
		await expect.element(command('Upload')).not.toBeInTheDocument();

		await userEvent.keyboard('javascript:alert(1){Enter}');
		const address = page.getByRole('textbox', { name: 'Image address' });
		await expect.element(address).toHaveAttribute('aria-invalid', 'true');

		await address.fill('/logo.png');
		await page.getByRole('textbox', { name: 'Alternative text' }).fill('Logo');
		await command('Apply').click();
		await expect.element(value()).toHaveTextContent('![Logo](/logo.png)');
	});

	it('uploads the images that are picked and pasted', async () => {
		const uploadImage = vi.fn(async (file: File) => `/${file.name}`);
		await setup({ uploadImage });
		await userEvent.click(box());

		await userEvent.upload(page.selector('input[type="file"]'), new File(['a'], 'a.png', { type: 'image/png' }));
		await expect.poll(() => value().element().textContent).toContain('a.png');

		const clipboardData = new DataTransfer();
		clipboardData.items.add(new File(['b'], 'b.png', { type: 'image/png' }));
		box()
			.element()
			.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
		await expect.poll(() => value().element().textContent).toContain('b.png');
		expect(uploadImage).toHaveBeenCalledTimes(2);
	});

	it.each(['readonly', 'replaced', 'replaced at once', 'unmounted'])('stops the uploads once %s', async (state) => {
		const report = vi.spyOn(window, 'reportError').mockImplementation(() => {});
		const pending = Promise.withResolvers<string>();
		const uploadImage = vi.fn(() => pending.promise);
		const onChange = vi.fn();
		const { rerender, unmount } = await setup({ uploadImage, onChange });

		const clipboardData = new DataTransfer();
		for (const name of ['a.png', 'b.png']) clipboardData.items.add(new File([name], name, { type: 'image/png' }));
		box()
			.element()
			.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
		expect(uploadImage).toHaveBeenCalledOnce();
		await tick();

		if (state === 'readonly') {
			await rerender({ readonly: true });
			pending.resolve('/a.png');
		} else if (state === 'replaced at once') {
			pending.resolve('/a.png');
			// An `await` would be too late: in development Svelte adds a step to it, as it does to the upload.
			pending.promise.then(() => (command('Replace').element() as HTMLElement).click());
		} else if (state === 'replaced') {
			await command('Replace').click();
			pending.resolve('/a.png');
		} else {
			await unmount();
			pending.reject(new Error('Too big'));
		}
		await pending.promise.catch(() => {});
		await tick();

		expect(uploadImage).toHaveBeenCalledOnce();
		expect(onChange).not.toHaveBeenCalled();
		if (state.startsWith('replaced')) await expect.element(value()).toHaveTextContent('From outside');
		report.mockRestore();
	});

	it('goes on with the next image when one fails', async () => {
		const report = vi.spyOn(window, 'reportError').mockImplementation(() => {});
		await setup({
			uploadImage: async (file) => {
				if (file.name === 'a.png') throw new Error('Too big');
				return `/${file.name}`;
			}
		});

		const clipboardData = new DataTransfer();
		for (const name of ['a.png', 'b.png']) clipboardData.items.add(new File([name], name, { type: 'image/png' }));
		box()
			.element()
			.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));

		await expect.poll(() => value().element().textContent).toContain('b.png');
		expect(report).toHaveBeenCalledOnce();
		report.mockRestore();
	});
});

describe('form', () => {
	it('submits its value, and is emptied by a reset', async () => {
		await setup();
		await userEvent.click(box());
		await userEvent.keyboard('Hello');

		await page.getByRole('button', { name: 'Send' }).click();
		await expect.element(page.getByTestId('submitted')).toHaveTextContent('Hello');

		await page.getByRole('button', { name: 'Reset' }).click();
		await expect.poll(() => value().element().textContent).toBe('');
		await expect.element(box()).not.toHaveTextContent('Hello');
	});

	it('blocks the submission while it is required and empty', async () => {
		await setup({ required: true });
		await page.getByRole('button', { name: 'Send' }).click();

		await expect.element(page.selector('[contenteditable]')).toHaveAttribute('aria-invalid', 'true');
		expect(page.getByTestId('submitted').element().textContent).toBe('');
	});
});

describe('states', () => {
	it('disables the text and the toolbar', async () => {
		await setup({ disabled: true, value: 'Hello' });
		await expect.element(command('Bold')).toBeDisabled();
	});

	it('hides the toolbar when it is read-only', async () => {
		await setup({ readonly: true, value: 'Hello' });
		await expect.element(toolbar()).not.toBeInTheDocument();
	});
});
