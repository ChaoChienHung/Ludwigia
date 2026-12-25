'use strict';
const assert = require('assert');
const fs = require('fs');
const { languageOf, lines, tokenize } = require('../../assets/js/code-highlight.js');
const typeOf = (source, language, value) => (tokenize(source, language).find((t) => t[1] === value) || [])[0];

for (const file of process.argv.slice(2)) {
  const source = fs.readFileSync(file, 'utf8');
  const result = lines(source, file);
  assert.strictEqual(result.flat().map((t) => t[1]).join(''), source, `${file}: text changed`);
  assert.strictEqual(result.length, Math.max(1, source.split('\n').length - (source.endsWith('\n') ? 1 : 0)), `${file}: line count`);
}

assert.strictEqual(languageOf('tools/check_docs.py'), 'python');
assert.strictEqual(languageOf('notes.txt'), '');
assert.strictEqual(typeOf('def run(x):', 'python', 'def'), 'keyword');
assert.strictEqual(typeOf('def run(x):', 'python', 'run'), 'name');
assert.strictEqual(typeOf('x = "# no"  # yes', 'python', '"# no"'), 'string');
assert.strictEqual(typeOf('x = "# no"  # yes', 'python', '# yes'), 'comment');
assert.strictEqual(typeOf('"""a\n# b"""\n', 'python', '"""a\n# b"""'), 'string');
assert.deepStrictEqual(lines('"""a\nb"""\n', 'x.py'), [[['string', '"""a\n']], [['string', 'b"""'], ['', '\n']]]);
assert.strictEqual(typeOf("s.replace(/['\"]/g, '')", 'javascript', "/['\"]/g"), 'string');
assert.strictEqual(typeOf('a / b / c', 'javascript', '/ b /'), undefined);
assert.strictEqual(typeOf('{"a": "b"}', 'json', '"a"'), 'name');
assert.strictEqual(typeOf('key: v # c', 'yaml', 'key'), 'name');
assert.strictEqual(typeOf('key: v # c', 'yaml', '# c'), 'comment');
assert.strictEqual(typeOf('\\% x % c', 'tex', '% c'), 'comment');
assert.deepStrictEqual(lines('', 'x.py'), [[]]);
