import { describe, expect, it } from 'vitest';
import { createEditor } from '../editor.ts';

const create = (content: string) =>
	createEditor({
		element: document.createElement('div'),
		content,
		format: 'markdown',
		extensions: [],
		editable: true,
		editorProps: {}
	});

/** Writes the document as Markdown and reads it again. */
async function roundTrip(html: string) {
	const source = await create('');
	source.commands.setContent(html, { contentType: 'html', parseOptions: { preserveWhitespace: 'full' } });

	const markdown = source.getMarkdown();
	const copy = await create(markdown);
	return { markdown, before: source.getHTML(), after: copy.getHTML() };
}

describe('Markdown', () => {
	it.each([
		'# no',
		'#',
		'- no',
		'+ no',
		'* no',
		'1. no',
		'2) no',
		'2024. A year',
		'---',
		'- - -',
		'> no',
		'```',
		'~~~',
		'[ ] no',
		'| a |<br>| --- |',
		'a<br>---',
		'a<br>===',
		'a<br># no',
		'a<br>- no'
	])('keeps a paragraph that reads %s', async (text) => {
		const { before, after } = await roundTrip(`<p>${text}</p>`);
		expect(after).toBe(before);
	});

	it('does not turn an indented text into code', async () => {
		const { after } = await roundTrip('<p>    text</p>');
		expect(after.replaceAll('&nbsp;', ' ')).toBe('<p>    text</p>');
	});

	it('keeps the same texts inside lists, quotes and tables', async () => {
		const { before, after } = await roundTrip(
			'<ul><li><p># no</p></li><li><p>1. no</p></li></ul><blockquote><p>- no</p></blockquote>' +
				'<table><tbody><tr><th><p># no</p></th></tr><tr><td><p>- no</p></td></tr></tbody></table>'
		);
		expect(after).toBe(before);
	});

	it.each([
		'<p><a href="https://example.test/a)b">x</a></p>',
		'<p><a href="https://example.test/a_(b)">x</a> y</p>',
		'<p><a href="/a b\\c">x</a></p>',
		'<img src="https://example.test/a)b.png" alt="a]b">',
		'<img src="/a b.png" alt="[a] \\ \\] `b" title="c">',
		'<pre><code>a\n```\nb</code></pre><p>c</p>',
		'<pre><code class="language-md">````\na\n````</code></pre><p>c</p>',
		'<h2>a<br>b</h2><p>c</p>',
		'<h2><strong>a</strong><br><strong>b</strong></h2>',
		'<h1>a #</h1>',
		'<h1>C#</h1>'
	])('keeps %s', async (html) => {
		const { before, after } = await roundTrip(html);
		expect(after).toBe(before);
	});

	it('escapes only what is needed', async () => {
		const { markdown } = await roundTrip('<h1>Title</h1><p>#tag -5 1.5 a - b</p><ul><li><p>item</p></li></ul>');
		expect(markdown).toBe('# Title\n\n#tag -5 1.5 a - b\n\n- item');
	});
});
