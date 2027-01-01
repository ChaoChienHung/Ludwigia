'use strict';
// stdin: { kind, name, lang, files: [{ path, source }] } for every item; stdout: what the page would copy.
const fs = require('fs');
const prompt = require('../../assets/js/toolkit-prompt.js');
const items = JSON.parse(fs.readFileSync(0, 'utf8'));
process.stdout.write(JSON.stringify(items.map(({ kind, name, lang, files }) => prompt.build({
  kind, name, lang,
  files: prompt.filesFor(kind, files).map((f) => ({ path: f.path, text: prompt.isBinary(f.path) ? null : fs.readFileSync(f.source, 'utf8') })),
}))));
