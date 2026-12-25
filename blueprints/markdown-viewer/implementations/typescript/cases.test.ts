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
import { renderInlineMarkdown, renderMarkdown, type RenderOptions } from './render.ts';

const spec = readFileSync(new URL('../../DESCRIPTION.md', import.meta.url), 'utf8');
/** The exact input written in the spec, so spec and test cannot drift apart. */
function input(id: string): string {
  const section = spec.slice(spec.indexOf(`### ${id} `));
  const m = /輸入：\n\n(`{3,})markdown\n([\s\S]*?)\n\1\n/.exec(section);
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
  assert.match(out, /aria-label="已完成"/);
});
test('C03 inline formats and escapes', () => {
  assert.equal(html(input('C03')), '<p><strong>粗體</strong> <del>刪除</del> <mark>重點</mark> *不是斜體* <code>**原文**</code></p>');
});
test('C04 formula and prices', () => {
  const out = html(input('C04'));
  assert.equal(count(out, '<math>'), 1);
  assert.match(out, /\$5 到 \$10/);
});
test('C05 broken formula', () => {
  const out = html(input('C05'));
  assert.match(out, /前面 <span class="mdv-math-error"[^>]*>\$\\frac\{1\}\{\$<\/span> 後面/);
  assert.match(out, /<p>下一段<\/p>/);
});
test('C06 wide table: markup', () => {
  const out = html(input('C06'));
  assert.match(out, /^<div class="mdv-table" tabindex="0" role="region"/);
  assert.match(out, /<th style="text-align:center">第二欄/);
  assert.match(out, /<th style="text-align:right">數量/);
});
test('C07 pipes and missing cells', () => {
  assert.match(html(input('C07')), /<tr><td>x \| y<\/td><td><strong>z<\/strong><\/td><\/tr><tr><td>只有一格<\/td><td><\/td><\/tr>/);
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
  assert.equal(text(/<code>.*<\/code>/s.exec(out)![0]), '# 註解\nprint("<b>**hi**</b>")');
});
test('C09 unclosed fence', () => {
  const [block] = parseMarkdown(input('C09'));
  assert.deepEqual(block, { type: 'code', language: 'unknown-lang', preview: false, text: '還沒寫完' });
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
  assert.match(out, /<\/a>。<\/p>/);
  assert.match(out, /class="mdv-card" href="https:\/\/example\.com\/report"/);
});
test('C16 dangerous URLs', () => {
  const out = html(input('C16'), { baseUrl: 'https://site.test/notes/' });
  assert.equal(out, '<p>一 二 三 <a href="https://site.test/notes/docs/a.md">四</a></p>');
  for (const url of ['java\tscript:alert(1)', '\u0003javascript:alert(1)', 'vbscript:x', 'data:image/svg+xml,x', 'file:///etc/passwd']) {
    assert.doesNotMatch(html(`[a](<${url}>) ![b](<${url}>)`), /href|src=/, url);
  }
  assert.match(html('[a](//evil.test/x)'), /rel="noopener noreferrer"/);
});
test('C17 raw HTML is text', () => {
  const out = html(input('C17'));
  assert.doesNotMatch(out, /<img/);
  assert.equal(text(out), '<img src=x onerror="window.hacked = true"> 文字');
});
test('C18 hostile input stays fast and readable', () => {
  assert.match(html(`${'>'.repeat(10000)}字`), /字/);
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
  const before = '今天學 BM25，明天也學 BM25。';
  const at = before.lastIndexOf('BM25');
  const mark = { quote: 'BM25', prefix: before.slice(0, at), suffix: '。' };
  assert.equal(locate(`筆記：${before}`, mark), at + 3);
  assert.equal(locate('今天休息。', mark), -1);
  assert.equal(locate('BM25 BM25', { quote: 'BM25', prefix: 'x', suffix: 'y' }), -1);
});
test('C23 wiki links', () => {
  const resolveWikiLink = ({ target }: { target: string }) => (target === '已存在' ? { label: '標題', href: '/n/1' } : null);
  assert.equal(html(input('C23'), { resolveWikiLink }), '<p><a href="/n/1">標題</a> <span class="mdv-missing">不存在</span></p>');
  assert.equal(html(input('C23')), '<p>[[已存在]] [[不存在]]</p>');
});
test('more syntax', () => {
  assert.equal(html('***a*** 2 * 3 * 4 snake_case_name __b__'), '<p><strong><em>a</em></strong> 2 * 3 * 4 snake_case_name <strong>b</strong></p>');
  assert.equal(html('**a [b](c.md) `**`**'), '<p><strong>a <a href="c.md">b</a> <code>**</code></strong></p>');
  assert.equal(html('（___）和（___）'), '<p>（___）和（___）</p>');
  assert.equal(html('if x==1 and y==2, a === b === c'), '<p>if x==1 and y==2, a === b === c</p>');
  assert.equal(html('這是==重點==喔'), '<p>這是<mark>重點</mark>喔</p>');
  assert.equal(renderInlineMarkdown('**a** `b`'), '<strong>a</strong> <code>b</code>');
  assert.equal(html('a\nb  \nc'), '<p>a\nb<br>c</p>');
  assert.equal(html('a\nb', { breaks: true }), '<p>a<br>b</p>');
  assert.equal(parseMarkdown('1. a\n\n2. b\n\ntext').length, 2);
  const [list] = parseMarkdown('- a\n\n  ```js\n  x\n\n  y\n  ```\n- b') as [List];
  assert.deepEqual([list.items.length, (list.items[0].children[1] as { text: string }).text], [2, 'x\n\ny']);
  assert.match(html('![圖](a.html)'), /class="mdv-html-file" data-mdv-src="a.html"/);
  assert.doesNotMatch(html('![圖](https://x.test/a.html)'), /mdv-html-file|iframe/);
  assert.doesNotMatch(html('![圖](https://x.test/a.png)', { allowRemoteImages: false }), /<img/);
  assert.equal(html('\ue0000\ue001 `x`'), '<p>\ufffd0\ufffd <code>x</code></p>');
  for (const lang of ['python', 'ts', 'cpp', 'bash', 'json', 'yaml', 'html', 'css', 'tex', 'sql', 'constructor']) {
    assert.equal(tokenLines(spec, lang).flat().map((t) => t[1]).join(''), spec, lang);
  }
});
