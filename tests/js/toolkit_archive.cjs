'use strict';
const fs = require('fs');
const path = require('path');
const archive = require('../../assets/js/toolkit-archive.js');
const [manifest, output] = process.argv.slice(2);
(async () => {
  const entries = JSON.parse(fs.readFileSync(manifest, 'utf8')).map(item => ({
    path: item.path, data: fs.readFileSync(item.source),
  }));
  if (archive.safePath('../escape') || archive.safePath('/absolute') || archive.safePath('docs/../escape')) throw Error('unsafe path accepted');
  try { archive.zip([{ path: '../escape', data: new Uint8Array() }]); throw Error('unsafe entry accepted'); }
  catch (e) { if (e.message === 'unsafe entry accepted') throw e; }
  try { archive.zip([entries[0], entries[0]]); throw Error('duplicate entry accepted'); }
  catch (e) { if (e.message === 'duplicate entry accepted') throw e; }
  fs.writeFileSync(output, Buffer.from(await archive.zip(entries).arrayBuffer()));
})().catch(error => { console.error(error); process.exit(1); });
