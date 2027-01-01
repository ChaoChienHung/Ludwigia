/**
 * Cases from ../../DESCRIPTION.md that can be checked without a browser.
 * Run: node --experimental-strip-types --test cases.test.ts   (Node 22.6+)
 * Formula cases use a stand-in; layout, focus, frames and highlights need a real browser.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseMarkdown, type Block } from './parse.ts';
import { tokenLines } from './highlight.ts';
import { locate } from './highlights.ts';
import { renderInlineMarkdown, renderMarkdown, renderSummary, type RenderOptions } from './render.ts';

const spec = readFileSync(new URL('../../DESCRIPTION.md', import.meta.url), 'utf8');
/** The exact input written in the spec, so spec and test cannot drift apart. */
function input(id: string): string {
  const section = spec.slice(spec.indexOf(`### ${id} `));
  const m = /Input:\n\n(`{3,})markdown\n([\s\S]*?)\n\1\n/.exec(section);
  assert.ok(m, `${id} has no input`);
  return m[2];
}
const fakeMath = (tex: string) => (tex.includes('\\frac{1}{') ? null : `<math>${tex.length}</math>`);
const html = (source: string, options: RenderOptions = {}) => renderMarkdown(source, { renderMath: fakeMath, ...options });
const text = (rendered: string) => rendered.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const count = (s: string, part: string | RegExp) => s.split(part).length - 1;
type List = Extract<Block, { type: 'list' }>;

test('C01 nested list returns to the outer level', () => {
  const [list, ...rest] = parseMarkdown(input('C01')) as [List];
  assert.equal(rest.length, 0);
  assert.equal(list.items.length, 2);
  assert.equal((list.items[0].children[1] as List).items.length, 1);
});
test('C02 task list', () => {
  const out = html(input('C02'));
  assert.equal(count(out, '<input type="checkbox" disabled'), 2);
  assert.equal(count(out, ' checked'), 1);
  assert.match(out, /aria-label="Completed"/);
});
test('C03 inline formats and escapes', () => {
  assert.equal(html(input('C03')), '<p><strong>bold</strong> <del>deleted</del> <mark>key point</mark> *not italic* <code>**source**</code></p>');
});
test('C04 formula and prices', () => {
  const out = html(input('C04'));
  assert.equal(count(out, '<math>'), 1);
  assert.match(out, /\$5 to \$10/);
});
test('C05 broken formula', () => {
  const out = html(input('C05'));
  assert.match(out, /Before <span class="mdv-math-error"[^>]*>\$\\frac\{1\}\{\$<\/span> after/);
  assert.match(out, /<p>Next paragraph<\/p>/);
});
test('C06 wide table: markup', () => {
  const out = html(input('C06'));
  assert.match(out, /^<div class="mdv-table" tabindex="0" role="region"/);
  assert.match(out, /<th style="text-align:center">A long title for column two/);
  assert.match(out, /<th style="text-align:right">Quantity/);
});
test('C07 pipes and missing cells', () => {
  assert.match(html(input('C07')), /<tr><td>x \| y<\/td><td><strong>z<\/strong><\/td><\/tr><tr><td>only one cell<\/td><td><\/td><\/tr>/);
});
test('C07 escaped pipes inside code, links and formulas', () => {
  const table = '| A |\n| - |\n| `a \\| b` [[x\\|y]] $\\|w\\|$ |';
  const seen: string[] = [];
  const options = { renderMath: (tex: string) => (seen.push(tex), ''), resolveWikiLink: ({ alias }: { alias: string }) => ({ label: alias }) };
  assert.match(renderMarkdown(table, options), /<code>a \| b<\/code> <span>y<\/span>/);
  renderMarkdown(table, { ...options, keepEscapedPipesInTableMath: true });
  assert.deepEqual(seen, ['|w|', '\\|w\\|']);
});
test('C08 code stays as written', () => {
  const out = html(input('C08'));
  assert.match(out, /data-language="Python"/);
  assert.equal(count(out, 'class="mdv-line"'), 2);
  assert.equal(text(/<code>.*<\/code>/s.exec(out)![0]), '# comment\nprint("<b>**hi**</b>")');
});
test('C09 unclosed fence', () => {
  const [block] = parseMarkdown(input('C09'));
  assert.deepEqual(block, { type: 'code', language: 'unknown-lang', preview: false, text: 'not finished yet' });
});
test('C11 SVG only as an image', () => {
  const out = html(input('C11'));
  assert.match(out, /<button[^>]*mdv-zoom[^>]*><img src="data:image\/svg\+xml/);
  assert.doesNotMatch(out, /<script|<svg/);
});
test('C12 and C13 HTML source and sandboxed frame', () => {
  const both = html(input('C12'));
  assert.equal(count(both, '<iframe'), 1);
  assert.match(both, /data-language="HTML"/);
  const out = html(input('C13'));
  assert.match(out, /<iframe class="mdv-frame" sandbox="" srcdoc="&lt;!doctype html&gt;&lt;meta http-equiv=&quot;Content-Security-Policy&quot;/);
  assert.doesNotMatch(out, /<script|allow-scripts/);
});
test('C15 URL forms', () => {
  const out = html(input('C15'));
  assert.equal(count(out, 'rel="noopener noreferrer"'), 3);
  assert.match(out, /href="https:\/\/example\.com\/a\/very\/long\/path\?x=1"/);
  assert.match(out, /<\/a>\.<\/p>/);
  assert.match(out, /class="mdv-card" href="https:\/\/example\.com\/report"/);
});
test('C16 dangerous URLs', () => {
  const out = html(input('C16'), { baseUrl: 'https://site.test/notes/' });
  assert.equal(out, '<p>one two three <a href="https://site.test/notes/docs/a.md">four</a></p>');
  for (const url of ['java\tscript:alert(1)', '\u0003javascript:alert(1)', 'vbscript:x', 'data:image/svg+xml,x', 'file:///etc/passwd']) {
    assert.doesNotMatch(html(`[a](<${url}>) ![b](<${url}>)`), /href|src=/, url);
  }
  assert.match(html('[a](//evil.test/x)'), /rel="noopener noreferrer"/);
});
test('C17 raw HTML is text', () => {
  const out = html(input('C17'));
  assert.doesNotMatch(out, /<img/);
  assert.equal(text(out), '<img src=x onerror="window.hacked = true"> text');
});
test('C18 hostile input stays fast and readable', () => {
  assert.match(text(html(`${'>'.repeat(10000)}word`)), /word/);
  const n = 20000;
  for (const source of ['['.repeat(n), '*a '.repeat(n), '**a '.repeat(n), '`'.repeat(n), '$a'.repeat(n), '_a'.repeat(n), '![['.repeat(n), '- '.repeat(n), '|'.repeat(n) + '\n' + '|-'.repeat(n), '\\'.repeat(n), '`a``b'.repeat(n), '$$\n'.repeat(n), '[a]('.repeat(n), '*_'.repeat(n), '<https://'.repeat(n), '# '.repeat(n)]) {
    const start = performance.now();
    html(source);
    const ms = performance.now() - start;
    assert.ok(ms < 1500, `${JSON.stringify(source.slice(0, 8))} took ${Math.round(ms)} ms`);
  }
});
test('C19 empty input', () => assert.equal(html(''), ''));
test('C20 and C21 highlight positions', () => {
  const before = 'Learn BM25 today, and BM25 again tomorrow.';
  const at = before.lastIndexOf('BM25');
  const mark = { quote: 'BM25', prefix: before.slice(0, at), suffix: ' again tomorrow.' };
  assert.equal(locate(`Note: ${before}`, mark), at + 6);
  assert.equal(locate('Rest today.', mark), -1);
  assert.equal(locate('BM25 BM25', { quote: 'BM25', prefix: 'x', suffix: 'y' }), -1);
});
test('C23 wiki links', () => {
  const resolveWikiLink = ({ target }: { target: string }) => (target === 'Existing' ? { label: 'Title', href: '/n/1' } : null);
  assert.equal(html(input('C23'), { resolveWikiLink }), '<p><a href="/n/1">Title</a> <span class="mdv-missing">Missing</span></p>');
  assert.equal(html(input('C23')), '<p>[[Existing]] [[Missing]]</p>');
});
test('C25 pictures side by side', () => {
  const out = html(input('C25'));
  assert.equal(count(out, 'class="mdv-row"'), 1);
  assert.equal(count(out.split('</div>')[0], '<figure'), 2);
  assert.equal(count(out, '<figure'), 3);
  assert.match(out, /src="img\/screen shot 1.png"/);
  assert.doesNotMatch(html('![a](a.png) and ![b](b.png)'), /mdv-row/);
  assert.match(html('- ![a](a.png) ![b](b.png)'), /<li><div class="mdv-row">/);
  assert.equal(html('[a](b c.md)'), '<p>[a](b c.md)</p>');
});
test('C26 quotes over several lines', () => {
  assert.equal(html(input('C26'), { joinQuotes: true }), '<blockquote><p>one\ntwo</p>\n<p>three</p></blockquote>\n<p>after</p>');
  assert.equal(count(html(input('C26')), '<blockquote>'), 2);
  assert.equal(count(html('> a\n- b'), '<ul>'), 1);
  assert.equal(html('> a\n- b').indexOf('</blockquote>') < html('> a\n- b').indexOf('<ul>'), true);
  assert.match(html('> ```\n> x\n> ```\nafter'), /<\/blockquote>\n<p>after<\/p>/);
});
test('C28 indents', () => {
  assert.equal(html(input('C28'), { breaks: true }), '<p>one<br><span class="mdv-gap" style="--mdv-steps:1"></span>two</p>\n<p class="mdv-indent" style="--mdv-steps:1">three</p>');
  assert.equal(html(input('C28')).split('</p>')[0], '<p>one\ntwo');
  for (const list of ['- a\n\n  b', '- a\n\n    b', '1. a\n\n    b', '1. a\n   b']) assert.doesNotMatch(html(list, { breaks: true }), /mdv-(?:indent|gap)/, list);
});
test('C29 heading numbers', () => {
  const numbers = (source: string) => [...html(source, { numberHeadings: true }).matchAll(/<h\d([^>]*)>([^<]*)/g)]
    .map(([, a, t]) => (/number="([^"]*)"/.exec(a)?.[1] ?? '') + (a.includes('joined') || !a ? '' : ' ') + t);
  assert.deepEqual(numbers(input('C29')), ['Title', '1. Why', '1.1. First', '1.2. Second', '2. How', '2.1. Setup']);
  assert.deepEqual(numbers('## 1. A\n### B\n## C\n### D'), ['1. A', '1.1. B', 'C', 'D']);
  assert.deepEqual(numbers('## 一、A\n### B\n## 2.1 C\n### D'), ['一、A', 'B', '2.1 C', '2.1.1. D']);
  assert.deepEqual(numbers('## 2022 in review\n#### Deep\n## 3D'), ['1. 2022 in review', '1.1. Deep', '2. 3D']);
  assert.deepEqual(numbers('# Title\n## Only'), ['Title', 'Only']);
  assert.doesNotMatch(html(input('C29')), /data-mdv/);
});
test('C31 picture inside a button of the host', () => {
  const out = html(input('C31'), { cornerZoom: true });
  assert.match(out, /<span class="mdv-corner"><img [^>]*><button [^>]*class="mdv-zoom mdv-zoom-corner"/);
  assert.doesNotMatch(out, /<button[^>]*><img/);
  assert.match(html(input('C31')), /<button[^>]*class="mdv-zoom"[^>]*><img/);
  assert.match(html('![x](https://x.test/a.png)', { cornerZoom: true, allowRemoteImages: false }), /data-mdv-corner/);
});
test('C32 one-line summary', () => {
  const out = renderSummary(input('C32'), { renderMath: fakeMath });
  assert.equal(out, 'Read <strong>this</strong> <math>3</math> [Image: Flow] [Table] [Code] [Image] <math>1</math> the docs');
  assert.equal(renderSummary('![](a.png)', { labels: { summaryImage: '圖' } }), '[圖]');
  assert.equal(renderSummary('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;');
});
test('more syntax', () => {
  assert.equal(html('***a*** 2 * 3 * 4 snake_case_name __b__'), '<p><strong><em>a</em></strong> 2 * 3 * 4 snake_case_name <strong>b</strong></p>');
  assert.equal(html('**a [b](c.md) `**`**'), '<p><strong>a <a href="c.md">b</a> <code>**</code></strong></p>');
  assert.equal(html('（___）和（___）'), '<p>（___）和（___）</p>');
  assert.equal(html('if x==1 and y==2, a === b === c'), '<p>if x==1 and y==2, a === b === c</p>');
  // Chinese has no spaces around words, and its punctuation ends a URL.
  assert.match(html('見 https://example.com/a。'), /href="https:\/\/example\.com\/a"[^]*<\/a>。<\/p>/);
  assert.equal(html('這是==重點==喔'), '<p>這是<mark>重點</mark>喔</p>');
  assert.equal(renderInlineMarkdown('**a** `b`'), '<strong>a</strong> <code>b</code>');
  assert.equal(html('a\nb  \nc'), '<p>a\nb<br>c</p>');
  assert.equal(html('a\nb', { breaks: true }), '<p>a<br>b</p>');
  assert.equal(parseMarkdown('1. a\n\n2. b\n\ntext').length, 2);
  const [list] = parseMarkdown('- a\n\n  ```js\n  x\n\n  y\n  ```\n- b') as [List];
  assert.deepEqual([list.items.length, (list.items[0].children[1] as { text: string }).text], [2, 'x\n\ny']);
  assert.match(html('![x](a.html)'), /class="mdv-html-file" data-mdv-src="a.html"/);
  assert.doesNotMatch(html('![x](https://x.test/a.html)'), /mdv-html-file|iframe/);
  assert.doesNotMatch(html('![x](https://x.test/a.png)', { allowRemoteImages: false }), /<img/);
  assert.equal(html('\ue0000\ue001 `x`'), '<p>\ufffd0\ufffd <code>x</code></p>');
  for (const lang of ['python', 'ts', 'cpp', 'bash', 'json', 'yaml', 'html', 'css', 'tex', 'sql', 'constructor']) {
    assert.equal(tokenLines(spec, lang).flat().map((t) => t[1]).join(''), spec, lang);
  }
});
