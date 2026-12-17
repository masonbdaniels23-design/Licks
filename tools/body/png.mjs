// A tiny PNG reader (8-bit RGB / RGBA, not interlaced) and a zip member reader, so the body's bake needs no dependencies.
//   readPng(buffer) -> { width, height, channels, data }      readZipMember(zipBuffer, name) -> Buffer
import zlib from 'node:zlib';

export function readPng(buf) {
  let at = 8, width = 0, height = 0, type = 0;
  const idat = [];
  while (at < buf.length) {
    const len = buf.readUInt32BE(at), kind = buf.toString('latin1', at + 4, at + 8), body = buf.subarray(at + 8, at + 8 + len);
    if (kind === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4); type = body[9];
      if (body[8] !== 8 || body[12] !== 0 || (type !== 2 && type !== 6)) throw new Error('readPng: only 8-bit RGB / RGBA, not interlaced');
    } else if (kind === 'IDAT') idat.push(body);
    else if (kind === 'IEND') break;
    at += 12 + len;
  }
  const channels = type === 6 ? 4 : 3, stride = width * channels, raw = zlib.inflateSync(Buffer.concat(idat));
  const data = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? data[row + x - channels] : 0, b = y ? data[row - stride + x] : 0, c = x >= channels && y ? data[row - stride + x - channels] : 0;
      let p = src[x];
      if (f === 1) p += a; else if (f === 2) p += b; else if (f === 3) p += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      data[row + x] = p & 255;
    }
  }
  return { width, height, channels, data };
}

export function readZipMember(zip, name) {
  let at = 0;
  while (at + 30 < zip.length && zip.readUInt32LE(at) === 0x04034b50) {
    const method = zip.readUInt16LE(at + 8), size = zip.readUInt32LE(at + 18), nlen = zip.readUInt16LE(at + 26), xlen = zip.readUInt16LE(at + 28);
    const file = zip.toString('utf8', at + 30, at + 30 + nlen), start = at + 30 + nlen + xlen, body = zip.subarray(start, start + size);
    if (file === name) return method === 8 ? zlib.inflateRawSync(body) : Buffer.from(body);
    at = start + size;
  }
  throw new Error(`readZipMember: ${name} not found`);
}
