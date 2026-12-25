// Chrome Web Store Asset & Icon Generator — pure specs, geometry, manifest snippet & zero-dep ZIP builder (MIT)

export const ICON_SIZES = [16, 32, 48, 128];

export const TILE_SPECS = {
  screenshot_1280: { id: 'screenshot_1280', label: 'Store Screenshot (1280 × 800 · Recommended)', width: 1280, height: 800, filename: 'cws-screenshot-1280x800.jpg' },
  screenshot_640: { id: 'screenshot_640', label: 'Store Screenshot Compact (640 × 400)', width: 640, height: 400, filename: 'cws-screenshot-640x400.jpg' },
  promo_small: { id: 'promo_small', label: 'Small Promo Tile (440 × 280 · No Alpha)', width: 440, height: 280, filename: 'cws-promo-small-440x280.jpg' },
  promo_marquee: { id: 'promo_marquee', label: 'Marquee Promo Tile (1400 × 560 · No Alpha)', width: 1400, height: 560, filename: 'cws-promo-marquee-1400x560.jpg' }
};

export function buildManifestIconsJson(folderPrefix = 'icons') {
  const cleanPrefix = String(folderPrefix || '').trim().replace(/^\/+|\/+$/g, '');
  const icons = {};
  for (const sz of ICON_SIZES) {
    icons[String(sz)] = cleanPrefix ? `${cleanPrefix}/icon${sz}.png` : `icon${sz}.png`;
  }
  return JSON.stringify({ icons }, null, 2);
}

/**
 * Compute centered proportional fit rectangle for drawing an image (srcW × srcH)
 * inside a target box (boxX, boxY, boxW, boxH) without distortion.
 */
export function computeContainRect(srcW, srcH, boxX, boxY, boxW, boxH) {
  const sw = Math.max(Number(srcW) || 1, 1);
  const sh = Math.max(Number(srcH) || 1, 1);
  const bw = Math.max(Number(boxW) || 1, 1);
  const bh = Math.max(Number(boxH) || 1, 1);
  const scale = Math.min(bw / sw, bh / sh);
  const w = Math.round(sw * scale);
  const h = Math.round(sh * scale);
  const x = Math.round(boxX + (bw - w) / 2);
  const y = Math.round(boxY + (bh - h) / 2);
  return { x, y, w, h };
}

// Standard IEEE 802.3 CRC32 table for valid ZIP archive creation
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Pure zero-dependency uncompressed (STORE, method 0) ZIP archive builder.
 * Accepts array of `{ name: string, data: Uint8Array }` and returns a valid Uint8Array `.zip` binary.
 */
export function buildStoreZip(entries = []) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(String(entry.name || 'file.bin').replace(/^\/+/, ''));
    const data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data || []);
    const crc = crc32(data);
    const size = data.length;

    // Local file header (30 bytes + filename)
    const lh = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(lh.buffer);
    ldv.setUint32(0, 0x04034b50, true); // local header signature
    ldv.setUint16(4, 20, true);         // version needed
    ldv.setUint16(6, 0x0800, true);     // UTF-8 flag
    ldv.setUint16(8, 0, true);          // method 0 = STORE
    ldv.setUint16(10, 0, true);         // mod time
    ldv.setUint16(12, 0x5921, true);    // mod date (2024-09-01)
    ldv.setUint32(14, crc, true);
    ldv.setUint32(18, size, true);
    ldv.setUint32(22, size, true);
    ldv.setUint16(26, nameBytes.length, true);
    ldv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, data);

    // Central directory header (46 bytes + filename)
    const ch = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(ch.buffer);
    cdv.setUint32(0, 0x02014b50, true); // central header signature
    cdv.setUint16(4, 20, true);         // version made by
    cdv.setUint16(6, 20, true);         // version needed
    cdv.setUint16(8, 0x0800, true);     // UTF-8 flag
    cdv.setUint16(10, 0, true);         // STORE
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0x5921, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);    // local header offset
    ch.set(nameBytes, 46);

    centralParts.push(ch);
    offset += lh.length + size;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true); // EOCD signature
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}
