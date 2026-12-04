/* A small, dependency-free ZIP writer for Toolkit resource bundles (stored entries). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ToolkitArchive = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const encoder = new TextEncoder();
  function safePath(path) {
    return typeof path === 'string' && path.length > 0 && !path.startsWith('/') &&
      !path.includes('\\') && path.split('/').every(part => part && part !== '.' && part !== '..' && !/[\x00-\x1f\x7f]/.test(part));
  }
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  function zip(entries) {
    if (!entries.length || entries.length > 65535) throw new Error('Invalid entry count');
    const local = [], central = [], names = new Set();
    let offset = 0;
    for (const entry of entries) {
      if (!safePath(entry.path) || names.has(entry.path)) throw new Error('Invalid or duplicate archive path');
      names.add(entry.path);
      const name = encoder.encode(entry.path), data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
      if (name.length > 65535 || data.length > 0xffffffff) throw new Error('Archive entry too large');
      const crc = crc32(data), header = new Uint8Array(30 + name.length), view = new DataView(header.buffer);
      view.setUint32(0, 0x04034b50, true); view.setUint16(4, 20, true); view.setUint16(6, 0x0800, true);
      view.setUint16(12, 0x21, true); view.setUint32(14, crc, true); view.setUint32(18, data.length, true);
      view.setUint32(22, data.length, true); view.setUint16(26, name.length, true); header.set(name, 30);
      const record = new Uint8Array(46 + name.length), c = new DataView(record.buffer);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true);
      c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true); record.set(name, 46);
      local.push(header, data); central.push(record); offset += header.length + data.length;
      if (offset > 0xffffffff) throw new Error('Archive too large');
    }
    const centralSize = central.reduce((sum, part) => sum + part.length, 0);
    if (centralSize > 0xffffffff || offset + centralSize > 0xffffffff) throw new Error('Archive too large');
    const end = new Uint8Array(22), e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, entries.length, true); e.setUint16(10, entries.length, true);
    e.setUint32(12, centralSize, true); e.setUint32(16, offset, true);
    return new Blob([...local, ...central, end], { type: 'application/zip' });
  }
  return { zip, safePath };
});
