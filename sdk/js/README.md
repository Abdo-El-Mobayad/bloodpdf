# `bloodpdf` JavaScript / TypeScript SDK

Zero-dependency ESM + TypeScript SDK wrapping `bloodpdf.wasm` — a pure-Blood (`caps: []`, zero `unsafe`), **0-host-import** WebAssembly HTML/CSS-to-PDF engine.

Because `bloodpdf.wasm` has **zero Wasm imports**, it is mathematically incapable of network I/O, filesystem access, or SSRF — making it safe for untrusted HTML in **Node.js 20+**, **browsers**, **Cloudflare Workers**, **Deno**, and **Bun**.

## Quick Start

First build `dist/bloodpdf.wasm` (which also copies to `sdk/js/bloodpdf.wasm`):

```sh
./scripts/build.sh --release
```

### Node.js

```js
import { writeFileSync, readFileSync } from 'node:fs';
import { renderPdf, renderPdfDetailed } from 'bloodpdf';

const pdf = await renderPdf('<h1>Hello from bloodpdf</h1><p>Deterministic PDF 1.7</p>', {
  css: 'h1 { color: #b91c1c; }',
  pageSize: 'A4',
  margin: '15mm',
});
writeFileSync('hello.pdf', pdf);

// With detailed telemetry and custom UTF-8 TrueType fonts:
const { pdf: bytes, pageCount, renderMs } = await renderPdfDetailed(
  '<h1>İstanbul Fatura — ₺12.450,00</h1>',
  {
    fonts: [
      { family: 'Inter', weight: 400, data: readFileSync('./Inter-Regular.ttf') },
      { family: 'Inter', weight: 700, data: readFileSync('./Inter-Bold.ttf') },
    ],
    pageSize: 'A4',
    landscape: false,
    margin: '20mm,15mm',
  }
);
console.log({ pageCount, renderMs, bytes: bytes.length });
```

### Browser (Persistent Engine for Sub-10ms Live Previews)

```js
import { createEngine } from './sdk/js/index.mjs';

const engine = await createEngine('./bloodpdf.wasm');

// Register custom UTF-8 fonts once — reused across every render with zero re-copy overhead
const fontData = new Uint8Array(await (await fetch('./fonts/Inter-Regular.ttf')).arrayBuffer());
engine.registerFont({ family: 'Inter', weight: 400, data: fontData });

const { pdf, pageCount, renderMs } = engine.renderDetailed(html, {
  css,
  pageSize: 'A4',
  margin: '15mm',
});
const blobUrl = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
```

### Cloudflare Workers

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
      headers: { 'content-type': 'application/pdf' },
    });
  },
};
```

## API Reference

- **`createEngine(wasmSource?)`**: Loads `bloodpdf.wasm` (`Uint8Array | ArrayBuffer | WebAssembly.Module | URL | Response | string`), verifies `WebAssembly.Module.imports(mod).length === 0`, and returns a `BloodPdfEngine`.
- **`engine.registerFont({ family, weight?, style?, data })`**: Persistently registers a TTF font on the engine handle.
- **`engine.clearFonts()` / `engine.reset()` / `engine.dispose()`**: Manage registered fonts and release Wasm memory.
- **`engine.render(html, options?) -> Uint8Array`**: Synchronous PDF rendering.
- **`engine.renderDetailed(html, options?) -> { pdf, pageCount, renderMs, bytes, warnings }`**: Synchronous PDF rendering with page count, timing, and warnings.
- **`renderPdf(html, options?) -> Promise<Uint8Array>`**: One-shot async helper using a cached default engine.
- **`renderPdfDetailed(html, options?) -> Promise<RenderDetailedResult>`**: One-shot async helper with full metrics.

## Running SDK Tests

```sh
node sdk/js/test.mjs
```
