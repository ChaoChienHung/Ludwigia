'use strict';
const assert = require('assert');
const { matchesText, pageTokens, paginate } = require('../../assets/js/list-view.js');

const all = Array.from({ length: 25 }, (_, i) => i);
assert.deepStrictEqual(paginate(all, 3, 12), { page: 3, totalPages: 3, items: [24] });
assert.strictEqual(paginate(all, 99, 12).page, 3);
assert.deepStrictEqual(paginate([], 4, 12), { page: 1, totalPages: 1, items: [] });

assert.deepStrictEqual(pageTokens(1, 5), [1, 2, 3, 4, 5]);
assert.deepStrictEqual(pageTokens(5, 10), [1, '...', 4, 5, 6, '...', 10]);

assert.ok(matchesText(['Note Extractor', '整理筆記'], ''));
assert.ok(matchesText(['Note Extractor', '整理筆記'], '  extractor 筆記 '));
assert.ok(matchesText(['Note Extractor'], 'ＮＯＴＥ'));
assert.ok(!matchesText(['Note Extractor', '整理筆記'], 'note 搜尋'));
