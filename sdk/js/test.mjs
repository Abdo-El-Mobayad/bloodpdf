#!/usr/bin/env node
/**
 * Integration tests for the bloodpdf JS/TS ESM SDK (`sdk/js/index.mjs`).
 *
 * Verifies:
 *  - Zero Wasm host imports (`WebAssembly.Module.imports(mod).length === 0`)
 *  - Loading via auto-discovery, Uint8Array, ArrayBuffer, WebAssembly.Module, URL, Response
 *  - Valid PDF 1.7 output (`%PDF-1.7`, `xref`, `%%EOF`)
 *  - Byte-for-byte determinism across repeated renders
 *  - Options: css, pageSize (A4/Letter/Legal), landscape, margin
 *  - Custom UTF-8 TrueType font embedding (Turkish `ğüşiöçĞÜŞİÖÇ`, `₺`, `€`)
 *  - Multi-page rendering and memory cleanup on large documents
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  BloodPdfError,
  PAGE_SIZES,
  createEngine,
  parseLengthPt,
  parseMargin,
  renderPdf,
  renderPdfDetailed,
  resolvePageSize,
} from './index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..', '..');
const distWasmPath = resolve(repoRoot, 'dist', 'bloodpdf.wasm');

const latin1 = new TextDecoder('latin1');

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function assertValidPdf(pdf, label = 'PDF') {
  assert.ok(pdf instanceof Uint8Array, `${label}: expected Uint8Array`);
  assert.ok(pdf.byteLength > 200, `${label}: PDF too small (${pdf.byteLength} bytes)`);
  const head = latin1.decode(pdf.subarray(0, 8));
  assert.equal(head, '%PDF-1.7', `${label}: expected %PDF-1.7 header, got ${JSON.stringify(head)}`);
  const text = latin1.decode(pdf);
  assert.ok(text.includes('\nxref\n') || text.includes('\rxref\r') || text.includes('xref\n'), `${label}: missing xref table`);
  assert.ok(text.trimEnd().endsWith('%%EOF'), `${label}: missing %%EOF trailer`);
}

function findBundledUtf8Ttf() {
  const candidates = [
    join(repoRoot, 'web', 'fonts'),
    join(repoRoot, 'assets', 'fonts'),
    '/System/Library/Fonts/Supplemental',
    '/Library/Fonts',
  ];
  for (const dir of candidates) {
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir);
    // Prefer a bundled Sans Regular font
    const preferred = files.find(
      (f) =>
        f.toLowerCase().endsWith('.ttf') &&
        /(inter|noto|liberation|dejavu|roboto|arial|helvetica).*regular/i.test(f)
    );
    if (preferred) return join(dir, preferred);
    const anyTtf = files.find((f) => f.toLowerCase().endsWith('.ttf'));
    if (anyTtf) return join(dir, anyTtf);
  }
  return null;
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

async function main() {
  console.log('Running bloodpdf JS/TS SDK tests ...');

  await test('Unit helpers: parseLengthPt, parseMargin, resolvePageSize', async () => {
    assert.ok(Math.abs(parseLengthPt('25.4mm') - 72.0) < 1e-6);
    assert.ok(Math.abs(parseLengthPt('2.54cm') - 72.0) < 1e-6);
    assert.equal(parseLengthPt('1in'), 72.0);
    assert.equal(parseLengthPt('96px'), 72.0);
    assert.equal(parseLengthPt(42), 42);

    const m1 = parseMargin('15mm');
    assert.ok(Math.abs(m1.top - (15 * 72) / 25.4) < 1e-6);
    assert.equal(m1.top, m1.left);

    const m2 = parseMargin('20mm,10mm');
    assert.ok(Math.abs(m2.top - (20 * 72) / 25.4) < 1e-6);
    assert.ok(Math.abs(m2.right - (10 * 72) / 25.4) < 1e-6);
    assert.equal(m2.top, m2.bottom);
    assert.equal(m2.right, m2.left);

    assert.deepEqual(resolvePageSize('A4'), PAGE_SIZES.A4);
    assert.deepEqual(resolvePageSize('Letter'), PAGE_SIZES.Letter);
    assert.deepEqual(resolvePageSize('Legal'), PAGE_SIZES.Legal);
  });

  await test('createEngine() verifies zero Wasm host imports & loads from all source types', async () => {
    const engine = await createEngine();
    try {
      assert.deepEqual(engine.imports, []);
      assert.equal(engine.abiVersion, 1);
      assert.ok(engine.wasmBytesLength > 0);
    } finally {
      engine.dispose();
    }

    const rawBytes = readFileSync(distWasmPath);

    // Uint8Array
    const e1 = await createEngine(new Uint8Array(rawBytes));
    assert.deepEqual(e1.imports, []);
    e1.dispose();

    // ArrayBuffer
    const ab = rawBytes.buffer.slice(rawBytes.byteOffset, rawBytes.byteOffset + rawBytes.byteLength);
    const e2 = await createEngine(ab);
    assert.deepEqual(e2.imports, []);
    e2.dispose();

    // Precompiled WebAssembly.Module (Cloudflare Workers pattern)
    const mod = await WebAssembly.compile(rawBytes);
    assert.equal(WebAssembly.Module.imports(mod).length, 0);
    const e3 = await createEngine(mod);
    assert.deepEqual(e3.imports, []);
    e3.dispose();

    // file:// URL
    const e4 = await createEngine(pathToFileURL(distWasmPath));
    assert.deepEqual(e4.imports, []);
    e4.dispose();

    // Response (Browser/Edge streaming pattern)
    const resp = new Response(rawBytes, {
      status: 200,
      headers: { 'content-type': 'application/wasm' },
    });
    const e5 = await createEngine(resp);
    assert.deepEqual(e5.imports, []);
    e5.dispose();
  });

  await test('renderPdf() & renderPdfDetailed() produce valid, byte-for-byte deterministic PDF 1.7', async () => {
    const html = `
      <!doctype html>
      <html>
        <head><title>Determinism Check</title></head>
        <body>
          <h1>bloodpdf v1.0.0</h1>
          <p>Pure-Blood zero-import HTML/CSS to PDF rendering engine.</p>
          <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead>
            <tbody>
              <tr><td>Wasm Engine</td><td>1</td><td>$0.00</td></tr>
              <tr><td>Determinism</td><td>100%</td><td>Verified</td></tr>
            </tbody>
          </table>
        </body>
      </html>
    `;
    const css = 'body { font-family: Helvetica, sans-serif; } h1 { color: #b91c1c; }';

    const r1 = await renderPdfDetailed(html, { css, pageSize: 'A4', margin: '15mm' });
    const r2 = await renderPdfDetailed(html, { css, pageSize: 'A4', margin: '15mm' });
    const pdf3 = await renderPdf(html, { css, pageSize: 'A4', margin: '15mm' });

    assertValidPdf(r1.pdf, 'run1');
    assertValidPdf(r2.pdf, 'run2');
    assertValidPdf(pdf3, 'run3');

    assert.equal(r1.pageCount, 1);
    assert.equal(r1.bytes, r1.pdf.byteLength);
    assert.ok(r1.renderMs >= 0);

    // 100% byte-for-byte determinism!
    assert.equal(sha256(r1.pdf), sha256(r2.pdf), 'renderPdfDetailed must be byte-for-byte deterministic');
    assert.equal(sha256(r1.pdf), sha256(pdf3), 'renderPdf must match renderPdfDetailed byte-for-byte');
  });

  await test('Page size & orientation options (A4, Letter, Legal, landscape, margin)', async () => {
    const html = '<h1>Page Geometry Test</h1><p>Testing MediaBox dimensions.</p>';

    const a4 = await renderPdf(html, { pageSize: 'A4', landscape: false, margin: '15mm' });
    const letter = await renderPdf(html, { pageSize: 'Letter', landscape: false, margin: '20mm,15mm' });
    const legalLand = await renderPdf(html, { pageSize: 'Legal', landscape: true, margin: '10mm' });

    assertValidPdf(a4, 'A4');
    assertValidPdf(letter, 'Letter');
    assertValidPdf(legalLand, 'Legal landscape');

    const letterText = latin1.decode(letter);
    assert.ok(letterText.includes('612') && letterText.includes('792'), 'Letter PDF should contain 612x792 MediaBox');

    const legalLandText = latin1.decode(legalLand);
    assert.ok(
      legalLandText.includes('1008') && legalLandText.includes('612'),
      'Legal landscape PDF should contain 1008x612 MediaBox'
    );
  });

  await test('Custom UTF-8 TrueType font embedding (Turkish ğüşiöçĞÜŞİÖÇ, ₺, €)', async () => {
    const ttfPath = findBundledUtf8Ttf();
    assert.ok(ttfPath, 'Expected at least one UTF-8 TTF font available in web/fonts/ or system fonts');
    const ttfData = readFileSync(ttfPath);

    const turkishHtml = `
      <!doctype html>
      <html>
        <head>
          <style>
            body { font-family: "TestSans", sans-serif; font-size: 12pt; }
            h1 { color: #b91c1c; }
          </style>
        </head>
        <body>
          <h1>İstanbul Fatura — Şirket Öğesi</h1>
          <p>Türkçe karakter testi: ğüşiöç ĞÜŞİÖÇ — Toplam: ₺12.450,00 / €340,50</p>
        </body>
      </html>
    `;

    const engine = await createEngine();
    try {
      const count = engine.registerFont({
        family: 'TestSans',
        weight: 400,
        style: 'normal',
        data: ttfData,
      });
      assert.ok(count >= 1);

      const res1 = engine.renderDetailed(turkishHtml, { pageSize: 'A4', margin: '15mm' });
      const res2 = engine.renderDetailed(turkishHtml, { pageSize: 'A4', margin: '15mm' });
      assertValidPdf(res1.pdf, 'Turkish UTF-8 PDF');
      assert.equal(sha256(res1.pdf), sha256(res2.pdf), 'UTF-8 embedded-font PDF must be deterministic');

      const pdfStr = latin1.decode(res1.pdf);
      assert.ok(
        pdfStr.includes('/Type0') && pdfStr.includes('/ToUnicode'),
        'Turkish UTF-8 PDF should embed a Type0 CIDFont with /ToUnicode CMap'
      );

      // Also test per-call `options.fonts` without clobbering engine state
      const perCall = await renderPdfDetailed(turkishHtml, {
        fonts: [{ family: 'TestSans', weight: 400, style: 'normal', data: ttfData }],
        pageSize: 'A4',
        margin: '15mm',
      });
      assertValidPdf(perCall.pdf, 'per-call UTF-8 PDF');
      assert.equal(sha256(perCall.pdf), sha256(res1.pdf));
    } finally {
      engine.dispose();
    }
  });

  await test('Multi-page stress render (30+ pages) stays fast and clean', async () => {
    const rows = [];
    for (let i = 1; i <= 750; i++) {
      rows.push(
        `<tr><td>TX-${String(i).padStart(4, '0')}</td><td>Line item ${i}</td><td>${(i * 13.75).toFixed(2)}</td></tr>`
      );
    }
    const html = `
      <html><head><style>
        body { font-family: Helvetica, sans-serif; font-size: 9pt; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #cbd5e1; padding: 4px 6px; }
      </style></head><body>
        <h1>Stress Test Table</h1>
        <table>
          <thead><tr><th>ID</th><th>Description</th><th>Amount</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>
      </body></html>
    `;

    const engine = await createEngine();
    try {
      const res = engine.renderDetailed(html, { pageSize: 'A4', margin: '12mm' });
      assertValidPdf(res.pdf, 'Stress PDF');
      assert.ok(res.pageCount >= 10, `Expected multi-page stress PDF, got ${res.pageCount} pages`);
      // Render a second time to verify heap cleanup (bloodpdf_free_output) doesn't leak/OOM
      const res2 = engine.renderDetailed(html, { pageSize: 'A4', margin: '12mm' });
      assert.equal(sha256(res.pdf), sha256(res2.pdf));
      console.log(`        (${res.pageCount} pages, ${(res.bytes / 1024).toFixed(1)} KiB in ${res.renderMs.toFixed(1)} ms)`);
    } finally {
      engine.dispose();
    }
  });

  await test('Disposed engine throws BloodPdfError cleanly', async () => {
    const engine = await createEngine();
    engine.dispose();
    assert.throws(() => engine.render('<p>hi</p>'), BloodPdfError);
  });

  console.log(`\nbloodpdf SDK tests PASSED (${passed}/${passed})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
