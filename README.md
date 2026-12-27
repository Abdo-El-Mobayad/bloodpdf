[![Live Studio](https://img.shields.io/badge/Live%20Studio-ilyasakin.dev%2Fbloodpdf-e5192e?style=for-the-badge)](https://ilyasakin.dev/bloodpdf/)
[![Wasm Imports](https://img.shields.io/badge/Wasm%20Host%20Imports-0-10b981?style=for-the-badge)](#security-model-caps---ssrf-impossible)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a?style=for-the-badge)](LICENSE)

> **Try it live in your browser:** **[ilyasakin.dev/bloodpdf](https://ilyasakin.dev/bloodpdf/)** — Interactive zero-dependency HTML/CSS-to-PDF studio powered by `bloodpdf.wasm` (0 Wasm host imports) with live editing, 6 production presets (including Turkish UTF-8 e-Fatura & 50-page stress benchmark), and instant PDF 1.7 preview.

# bloodpdf v1.0.0

A **pure-Blood (`caps: []`) HTML5 + CSS3 Paged Media to PDF 1.7 rendering engine** with **zero `unsafe` blocks**, **zero C dependencies**, and **zero WebAssembly host imports** — replacing 400 MB+ Headless Chrome / Puppeteer containers with a single deterministic, **SSRF-impossible** sub-megabyte binary:

- **Native CLI (`dist/bloodpdf`)** — single static binary (`bloodpdf input.html -o out.pdf`, `--stdin`, `--css`, `--font`, `--page-size`, `--landscape`, `--margin`, `--json`)
- **Zero-Import WebAssembly (`dist/bloodpdf.wasm`)** — runs identically in **Cloudflare Workers**, **Browsers**, **Node.js 20+**, **Deno**, and **Bun** with `WebAssembly.Module.imports(mod).length === 0`
- **Zero-Dependency JS / TypeScript SDK (`sdk/js/`)** — clean ESM API (`createEngine`, `renderPdf`, `renderPdfDetailed`) with persistent TrueType font registration and full `.d.ts` definitions
- **Live Browser Studio (`web/`)** — instant sub-10ms HTML/CSS-to-PDF editor and PDF 1.7 inspector with bundled SIL OFL 1.1 IBM Plex UTF-8 fonts

---

## Security Model (`caps: []` — SSRF-Impossible)

HTML-to-PDF services powered by Headless Chromium, Playwright, or `wkhtmltopdf` are a notorious source of **Server-Side Request Forgery (SSRF)**, cloud metadata theft (`http://169.254.169.254/`), local file exfiltration (`file:///etc/passwd`), and memory-corruption CVEs.

`bloodpdf` eliminates the entire attack class **at compile time**:

| Threat Vector | Headless Chrome / Puppeteer / WeasyPrint | `bloodpdf` (`caps: []`) |
|---|---|---|
| **SSRF (`<img src="http://169.254.169.254/...">`)** | Fetches URLs unless blocked by fragile proxy/network rules | **Mathematically impossible** — `core/` and `wasm/` declare `caps: []` (zero network syscalls, 0 Wasm imports) |
| **Local File Read (`<link href="file:///etc/passwd">`)** | Requires strict sandbox flags & chroot/seccomp tuning | **Mathematically impossible** — no filesystem capability exists anywhere in `core/` or `wasm/` |
| **Memory-Corruption RCE (C++ / Skia / FreeType)** | Millions of LoC of unsafe C/C++ | **Zero `unsafe` blocks** across `core/` and `wasm/` — pure Blood from HTML5 tokenizer to DEFLATE & TrueType subsetter |
| **Non-Deterministic Output** | Timestamps, font-config drift, OS rendering differences | **100% byte-for-byte deterministic** — identical SHA-256 across macOS ARM64, Linux x86_64, and Browser Wasm |
| **Cold Start & Memory Footprint** | 400+ MiB image, 150–400 MiB RAM, hundreds of ms cold start | **Sub-megabyte `.wasm`**, sub-millisecond instantiation, single-digit ms renders |

See [`SECURITY.md`](SECURITY.md) for the full threat model and verification invariants.

---

## Feature Matrix

| Subsystem | Capabilities Implemented (100% Pure Blood, `caps: []`) |
|---|---|
| **HTML5 Parser** | Tolerant tokenizer & tree builder, void elements, optional/auto-closing tags, raw-text `<style>`, foreign `<svg>` case preservation (`viewBox`, `strokeWidth`), full named + decimal/hex UTF-8 entities, `<title>` / `<meta>` metadata, `data:` URIs |
| **CSS3 & Paged Media** | Specificity `(a,b,c)`, combinators (` `, `>`, `+`, `~`), attribute selectors, `:first-child`/`:last-child`/`:nth-child`/`:not`, `::before`/`::after`, CSS custom properties (`--var` / `var()`), `calc()`, `linear-gradient()`, `@media print`, `@font-face`, `@page` / `:first` / `:left` / `:right`, `@top-*` / `@bottom-*` margin boxes with `counter(page)` & `counter(pages)` |
| **Layout Engine** | Block & Inline formatting contexts, **Flexbox** (`row`/`column`, `wrap`, `justify-content`, `align-items`, `flex-grow`/`shrink`/`basis`, `gap`, `order`), **CSS Grid** (`fr`, `repeat()`, `minmax()`, explicit spans, auto-flow), **Tables** (`table-layout: auto|fixed`, `colspan`/`rowspan`, `border-collapse`, **repeating `<thead>` across page breaks**), `border-radius`, dashed/dotted borders, `box-shadow`, `opacity`, `overflow: hidden`, `position`, `transform` |
| **Pagination & Navigation** | Smart page fragmentation, `break-before`/`break-after`/`break-inside: avoid`, `orphans`/`widows`, automatic PDF `/Outlines` bookmarks from `<h1>`–`<h6>`, clickable `/Annots` external `/URI` links and internal `#anchor` jumps |
| **UTF-8 Typography** | Standard 14 PDF fonts **plus** pure-Blood TrueType (`.ttf`) SFNT parser & minimal glyph subsetter emitting `Type0 / CIDFontType2 (Identity-H)` with `/W` widths and `/ToUnicode` CMap — full Turkish (`ğüşiöçĞÜŞİÖÇ`, `₺`), EUR (`€`), symbols (`—`, `•`, `✓`) render and copy-paste cleanly |
| **Media & Vector Graphics** | Pure-Blood PNG decoder (all 5 scanline unfilters, color types 0/2/3/4/6, alpha `/SMask`), zero-reencode JPEG `/DCTDecode` passthrough, crisp native **inline `<svg>` vectorizer** (`path` incl. arcs/Beziers, `rect`, `circle`, `ellipse`, `line`, `polygon`, `polyline`, `text`, `linearGradient`, `viewBox`, nested `transform`) |
| **PDF 1.7 Writer** | Pure-Blood RFC 1951 DEFLATE (`FlateDecode`), exact byte-offset `xref` table, deterministic object IDs, `/ExtGState`, clipping paths, `/ShadingType 2` linear gradients |

---

## Architecture

```
  HTML5 + CSS3 + TTF Fonts (in-memory bytes, zero I/O)
        │
        ▼
  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────────┐
  │  html.blood  │──▶│  css.blood   │──▶│ font / text / image /   │
  │  HTML5 DOM   │   │ Cascade+@page│   │ svg.blood (TTF/PNG/SVG) │
  └──────────────┘   └──────────────┘   └────────────┬────────────┘
                                                     │
        ┌────────────────────────────────────────────┘
        ▼
  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────────┐
  │ layout.blood │──▶│paginate.blood│──▶│ pdf.blood + deflate.bl  │
  │Flex/Grid/Tbl │   │thead/Counters│   │ Deterministic PDF 1.7   │
  └──────────────┘   └──────────────┘   └─────────────────────────┘
        │                                            │
        └────────── All core/ & wasm/: caps: [] ─────┴──▶ PDF Uint8Array
```

| Component | Path | Capabilities | Role |
|---|---|---|---|
| `bloodpdf` | `core/` | `caps: []` | Pure-Blood HTML5, CSS3, TrueType subsetter, PNG/JPEG/SVG, Layout, Pagination, DEFLATE, PDF 1.7 writer |
| `bloodpdf.wasm` | `wasm/` | `caps: []` | Zero-import WebAssembly entrypoint (`0` host imports, linear-memory ABI) |
| `bloodpdf.cli` | `cli/` | `caps: [.Stdio, .Env, .Fs]` | Native CLI reading HTML/CSS/TTF files or `--stdin` and writing deterministic PDFs |
| JS / Edge SDK | `sdk/js/` | Zero deps | Cross-runtime ESM + TypeScript SDK for Node.js, Browsers, Cloudflare Workers, Deno, Bun |
| Live Studio | `web/` | Browser Wasm | Interactive split-pane studio with 6 presets & bundled IBM Plex OFL UTF-8 fonts |
| Benchmarks | `bench/` | Node 24 | Reproducible comparison suite (`bloodpdf` Native + Wasm vs Headless Chrome) |

---

## Quick Start

### 1. Build from Source

Requires [Blood](https://blood-lang.org) `v0.0.23`, Node.js 20+, and `wasm-ld` (`lld-22`/`lld-23`).

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Typecheck, run pure-Blood unit & integration tests, and lint (0 warnings)
blood check && blood test && blood lint

# Build release Native CLI + zero-import Wasm (auto-verifies 0 host imports)
./scripts/build.sh --release

# Run JS/Wasm SDK test suite (zero-import check, determinism, Turkish UTF-8)
node sdk/js/test.mjs
```

### 2. Native CLI

```sh
# Render HTML file with bundled UTF-8 TrueType fonts
./dist/bloodpdf invoice.html -o invoice.pdf \
  --font web/fonts/IBMPlexSans-Regular.ttf \
  --font web/fonts/IBMPlexSans-Bold.ttf \
  --font web/fonts/IBMPlexMono-Regular.ttf

# Read from stdin, apply extra CSS, landscape Letter, JSON telemetry
cat report.html | ./dist/bloodpdf --stdin -o report.pdf \
  --css print.css --page-size Letter --landscape --margin 15mm --json
```

### 3. JavaScript / TypeScript SDK (Node.js & Browser)

```js
import { readFileSync } from 'node:fs';
import { createEngine } from './sdk/js/index.mjs';

const engine = await createEngine(); // verifies WebAssembly.Module.imports(mod).length === 0

// Register UTF-8 TTF fonts once on the engine handle (zero re-copy on subsequent renders)
engine.registerFont({
  family: 'IBM Plex Sans',
  weight: 400,
  data: readFileSync('./web/fonts/IBMPlexSans-Regular.ttf'),
});
engine.registerFont({
  family: 'IBM Plex Sans',
  weight: 700,
  data: readFileSync('./web/fonts/IBMPlexSans-Bold.ttf'),
});

const { pdf, pageCount, renderMs, bytes } = engine.renderDetailed(
  `<h1 style="font-family: 'IBM Plex Sans'">Fatura Özeti — ₺114.600,00 (€3.180,00) ✓</h1>`,
  { pageSize: 'A4', margin: '15mm' }
);

console.log(`Rendered ${pageCount} page(s), ${bytes} bytes in ${renderMs.toFixed(2)} ms`);
```

### 4. Cloudflare Workers (Zero-Import Edge PDF)

```js
import bloodpdfWasm from 'bloodpdf/bloodpdf.wasm';
import { createEngine } from 'bloodpdf';

let enginePromise;

export default {
  async fetch(request) {
    enginePromise ??= createEngine(bloodpdfWasm);
    const engine = await enginePromise;
    const html = await request.text();
    const pdf = engine.render(html, { pageSize: 'A4' });
    return new Response(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="document.pdf"',
      },
    });
  },
};
```

### 5. Run the Live Web Studio Locally

```sh
./scripts/build.sh --release
python3 -m http.server 8080 --directory web
# Open http://localhost:8080/
```

---

## Release Binary Sizes

Built with `./scripts/build.sh --release`:

<!-- RELEASE_SIZES_START -->
| Artifact | Raw | `gzip -9` | `brotli -Z` | Notes |
|---|---:|---:|---:|---|
| `dist/bloodpdf` | 995,573 B (972.2 KiB) | 498,986 B (487.3 KiB) | 390,739 B (381.6 KiB) | Native CLI binary (`arm64`) |
| `dist/bloodpdf.wasm` | 630,230 B (615.5 KiB) | 257,944 B (251.9 KiB) | 207,070 B (202.2 KiB) | **0 host imports**, `caps: []`, zero `unsafe` |
<!-- RELEASE_SIZES_END -->

---

## Benchmarks

Reproducible benchmark comparing `bloodpdf` (Wasm & Native CLI) against Headless Chrome across real production workloads (`node bench/run.mjs --markdown`):

<!-- BENCHMARKS_START -->
| Workload | Pages | `bloodpdf` Wasm (warm) | `bloodpdf` Native CLI (cold) | Headless Chrome (warm CDP) | Headless Chrome (cold CLI) | Speedup (Warm) |
|---|---:|---:|---:|---:|---:|---:|
| SaaS Invoice (1p, Turkish UTF-8 + SVG QR) | 1 | **14.1 ms** | 20.3 ms | 67.0 ms | 830 ms | **4.7×** |
| Executive Financial Report (multi-page + SVG charts) | 4 | **9.25 ms** | 21.9 ms | 94.4 ms | 834 ms | **10.2×** |
| 50-Page Table Stress Test (2,150 rows) | 51 | **163 ms** | 127 ms | 921 ms | 1670 ms | **5.7×** |

| Engine | Artifact Footprint | Cold Start | Peak RSS Memory | Wasm Imports / Attack Surface |
|---|---:|---:|---:|---|
| **`bloodpdf.wasm`** | **615.5 KiB** (251.9 KiB gz) | **18.4 ms** | In-process (~few MiB) | **0 imports (`caps: []`, SSRF-impossible)** |
| **`bloodpdf` Native CLI** | **972.2 KiB** | **20.3 ms** | **193.9 MiB** | Pure Blood core (`caps: []`) |
| Headless Chrome | 1504.4 MiB | 830 ms | 591.9 MiB | Full browser + network/FS stack (SSRF risk) |

> Measured on darwin arm64 (Apple M3 Pro), Node v24.24.0 (median of 5 warm Wasm / 3 CLI runs; all 5 IBM Plex UTF-8 TTF fonts loaded).
<!-- BENCHMARKS_END -->

---

## License

- **Engine, CLI, Wasm, SDK, Studio, Benchmarks:** [MIT License](LICENSE) © 2026 İlyas Akın
- **Bundled UTF-8 Fonts (`web/fonts/IBMPlex*.ttf`):** [SIL Open Font License 1.1](web/fonts/OFL-IBM-Plex.txt) © IBM Corp.
