# Chrome Web Store Asset & Icon Generator (2026–2027)

100% browser-local HTML5 Canvas studio for generating Chrome Web Store extension icons (`16 / 32 / 48 / 128px`), `1280×800` screenshots, and `440×280` / `1400×560` promo tiles with opaque backgrounds (zero alpha transparency rejections).

**Live Tool:** https://wei1212wei.github.io/chrome-store-asset-generator/

## Features

- **Extension Icon Pack (`16 / 32 / 48 / 128px`)**: Upload any logo (or customize the built-in icon) and download all 4 PNGs plus `manifest-icons.json` in a single `.zip` created locally in RAM — zero server uploads.
- **Screenshot (`1280×800`, `640×400`) & Promo Tile (`440×280`, `1400×560`) Studio**: Frame any raw app screenshot with customizable headline/subheadline and solid/gradient opaque background, exporting crisp 24-bit JPEG (no alpha channel errors on Chrome Web Store).
- **Zero Dependencies & MIT Licensed**: Pure HTML5 Canvas + ES Modules + built-in CRC32 ZIP archive writer.

## Run Tests

```bash
node --test assets.test.mjs
```

## Complete Chrome Web Store Launch Suite (Free, 100% Local)

1. [Chrome MV3 & Yellow Argon Manifest Checker](https://wei1212wei.github.io/chrome-mv3-manifest-checker/)
2. [CWS Privacy Policy (`privacy.html`) & Data Disclosure Generator](https://wei1212wei.github.io/chrome-extension-privacy-generator/)
3. [CWS Asset, Icon & Promo Tile Generator](https://wei1212wei.github.io/chrome-store-asset-generator/)

## License

MIT
