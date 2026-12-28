# `bloodpdf` — Zero-Import HTML/CSS-to-PDF Engine for JavaScript & TypeScript

Zero-dependency ESM + TypeScript SDK wrapping `bloodpdf.wasm` — a pure-Blood (`caps: []`, zero `unsafe`), **0-host-import** WebAssembly HTML5 + CSS3 Paged Media to PDF 1.7 engine.

- **0.9989 SSIM (Mean MAE 0.09) Chrome 159 1:1 visual parity** across 28 verification cases
- **SSRF-impossible by construction**: `WebAssembly.Module.imports(mod).length === 0` — zero network, zero filesystem, safe for untrusted HTML
- **100% byte-for-byte deterministic** — identical SHA-256 across Node.js, Browsers, Cloudflare Workers, Deno, Bun, and Native CLI
- **Sub-megabyte bundle** with full TrueType (`.ttf`) UTF-8 subsetting, Flexbox, CSS Grid, repeating `<thead>`, inline SVG, PNG/JPEG, bookmarks, and links

## Installation

```sh
npm install bloodpdf
```

## Quick Start

### Node.js

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { createEngine, renderPdf } from 'bloodpdf';

// One-shot render
const pdf = await renderPdf('<h1>Hello from bloodpdf</h1><p>Deterministic PDF 1.7</p>', {
  css: 'h1 { color: #b91c1c; }',
  pageSize: 'A4',
  margin: '15mm',
});
writeFileSync('hello.pdf', pdf);

// Persistent engine with UTF-8 TrueType fonts (zero re-copy across renders)
const engine = await createEngine();
engine.registerFont({
  family: 'IBM Plex Sans',
  weight: 400,
  data: readFileSync('./IBMPlexSans-Regular.ttf'),
});
engine.registerFont({
  family: 'IBM Plex Sans',
  weight: 700,
  data: readFileSync('./IBMPlexSans-Bold.ttf'),
});

const { pdf: invoice, pageCount, renderMs } = engine.renderDetailed(
  `<h1 style="font-family: 'IBM Plex Sans'">Invoice — €3,180.00 · ₺114.600,00 ✓</h1>`,
  { pageSize: 'A4', margin: '15mm' }
);
writeFileSync('invoice.pdf', invoice);
console.log({ pageCount, renderMs: Number(renderMs.toFixed(2)), bytes: invoice.length });
engine.dispose();
```

### Cloudflare Workers / Edge

```js
import wasmModule from 'bloodpdf/bloodpdf.wasm';
import { createEngine } from 'bloodpdf';

let enginePromise;

export default {
  async fetch(request) {
    enginePromise ??= createEngine(wasmModule);
    const engine = await enginePromise;
    const html = await request.text();
    const pdf = engine.render(html, { pageSize: 'A4', margin: '15mm' });
    return new Response(pdf, {
      headers: {
        'content-type': 'application/pdf',
        'content-disposition': 'inline; filename="document.pdf"',
      },
    });
  },
};
```

### Browser

```js
import { createEngine } from 'bloodpdf';

const engine = await createEngine(new URL('bloodpdf/bloodpdf.wasm', import.meta.url));
const { pdf, pageCount, renderMs } = engine.renderDetailed('<h1>Live Browser PDF</h1>', {
  pageSize: 'A4',
  margin: '15mm',
});
const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
document.querySelector('iframe').src = url;
```

## API Reference

- **`createEngine(wasmSource?)`**: Loads `bloodpdf.wasm` (`Uint8Array | ArrayBuffer | WebAssembly.Module | URL | Response | string`), verifies `WebAssembly.Module.imports(mod).length === 0`, and returns a `BloodPdfEngine`.
- **`engine.registerFont({ family, weight?, style?, italic?, data })`**: Persistently registers a TrueType (`.ttf`) font on the engine handle.
- **`engine.clearFonts()` / `engine.reset()` / `engine.dispose()`**: Manage registered fonts and release Wasm resources.
- **`engine.render(html, options?) -> Uint8Array`**: Synchronous deterministic PDF 1.7 rendering.
- **`engine.renderDetailed(html, options?) -> { pdf, pageCount, renderMs, bytes, warnings }`**: Synchronous rendering with telemetry and warnings.
- **`renderPdf(html, options?) -> Promise<Uint8Array>`**: One-shot async helper using a cached default engine.
- **`renderPdfDetailed(html, options?) -> Promise<RenderDetailedResult>`**: One-shot async helper with full metrics.

## Links

- Live Studio: [ilyasakin.dev/bloodpdf](https://ilyasakin.dev/bloodpdf/) · [bloodpdf.bloodpkgs.org](https://bloodpdf.bloodpkgs.org/)
- Source & Docs: [github.com/ilyasakin/bloodpdf](https://github.com/ilyasakin/bloodpdf)
- License: MIT © 2026 İlyas Akın
