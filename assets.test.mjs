import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ICON_SIZES,
  TILE_SPECS,
  buildManifestIconsJson,
  computeContainRect,
  crc32,
  buildStoreZip
} from './assets.js';

test('CWS specs and manifest.json icons builder match Chrome Web Store requirements', () => {
  assert.deepEqual(ICON_SIZES, [16, 32, 48, 128]);
  assert.equal(TILE_SPECS.screenshot_1280.width, 1280);
  assert.equal(TILE_SPECS.screenshot_1280.height, 800);
  assert.equal(TILE_SPECS.promo_small.width, 440);
  assert.equal(TILE_SPECS.promo_small.height, 280);
  assert.equal(TILE_SPECS.promo_marquee.width, 1400);
  assert.equal(TILE_SPECS.promo_marquee.height, 560);

  const json = JSON.parse(buildManifestIconsJson('icons'));
  assert.equal(json.icons['16'], 'icons/icon16.png');
  assert.equal(json.icons['128'], 'icons/icon128.png');

  const rootJson = JSON.parse(buildManifestIconsJson(''));
  assert.equal(rootJson.icons['48'], 'icon48.png');
});

test('computeContainRect preserves aspect ratio and centers cleanly inside target box', () => {
  const r = computeContainRect(1600, 900, 100, 100, 800, 600);
  // limited by width: scale = 0.5 -> 800x450, centered vertically y = 100 + 75 = 175
  assert.deepEqual(r, { x: 100, y: 175, w: 800, h: 450 });
});

test('crc32 and buildStoreZip create valid standard PKZIP archives with exact headers', () => {
  const enc = new TextEncoder();
  assert.equal(crc32(enc.encode('123456789')), 0xcbf43926);

  const zipBytes = buildStoreZip([
    { name: 'icons/icon16.png', data: enc.encode('FAKE_PNG_16') },
    { name: 'manifest-icons.json', data: enc.encode(buildManifestIconsJson('icons')) }
  ]);
  // Check PK\x03\x04 local header and PK\x05\x06 EOCD signature
  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.equal(zipBytes[2], 0x03);
  assert.equal(zipBytes[3], 0x04);
  const tail = zipBytes.slice(zipBytes.length - 22);
  const dv = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  assert.equal(dv.getUint32(0, true), 0x06054b50);
  assert.equal(dv.getUint16(10, true), 2);
});
