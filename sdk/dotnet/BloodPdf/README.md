# `BloodPdf` — Zero-Import HTML/CSS-to-PDF Engine for .NET

Idiomatic .NET SDK (`net6.0+`, compatible with .NET 6/7/8/9/10) embedding `bloodpdf.wasm` — a pure-Blood (`caps: []`, zero `unsafe`), **0-host-import** WebAssembly HTML5 + CSS3 Paged Media to PDF 1.7 engine powered by Wasmtime.

- **0.9989 SSIM (Mean MAE 0.09) Chrome 159 1:1 visual parity** across 28 verification cases
- **SSRF-impossible by construction**: `bloodpdf.wasm` has **0 WebAssembly host imports** — zero network, zero filesystem, safe for untrusted HTML
- **100% byte-for-byte deterministic** — identical SHA-256 across .NET, Node.js, Python, Browser Wasm, and Native CLI
- **Self-contained NuGet package** with embedded `bloodpdf.wasm`, TrueType UTF-8 subsetting, Flexbox, CSS Grid, repeating `<thead>`, inline SVG, PNG/JPEG, bookmarks, and links

## Installation

```sh
dotnet add package BloodPdf
```

## Quick Start

```csharp
using BloodPdf;

using var engine = new BloodPdfEngine();

// Optional: register UTF-8 TrueType fonts once (reused across all renders)
engine.RegisterFont("IBM Plex Sans", File.ReadAllBytes("IBMPlexSans-Regular.ttf"), weight: 400);
engine.RegisterFont("IBM Plex Sans", File.ReadAllBytes("IBMPlexSans-Bold.ttf"), weight: 700);

var result = engine.RenderDetailed(
    """
    <h1 style="font-family: 'IBM Plex Sans'">Invoice — €3,180.00 · ₺114.600,00 ✓</h1>
    <p>Deterministic, SSRF-impossible PDF 1.7 from .NET.</p>
    """,
    new RenderOptions
    {
        Css = "h1 { color: #b91c1c; }",
        PageSize = PageSize.A4,
        Landscape = false,
        Margin = "15mm",
    });

File.WriteAllBytes("invoice.pdf", result.Pdf);
Console.WriteLine($"Rendered {result.PageCount} page(s), {result.Bytes} bytes in {result.RenderMs:F2} ms");
```

## API Overview

- `new BloodPdfEngine()` — loads the embedded zero-import `bloodpdf.wasm` into Wasmtime (asserts 0 host imports).
- `engine.RegisterFont(family, ttfData, weight = 400, italic = false)` — persistently registers a TrueType (`.ttf`) font.
- `engine.ClearFonts()` / `engine.Reset()` / `engine.Dispose()` — manage registered fonts and native Wasmtime resources.
- `engine.Render(html, options?)` — returns deterministic PDF 1.7 `byte[]`.
- `engine.RenderDetailed(html, options?)` — returns `RenderResult` (`Pdf`, `PageCount`, `RenderMs`, `Bytes`, `Warnings`).

## Links

- Live Studio: [ilyasakin.dev/bloodpdf](https://ilyasakin.dev/bloodpdf/) · [bloodpdf.bloodpkgs.org](https://bloodpdf.bloodpkgs.org/)
- Source & Docs: [github.com/ilyasakin/bloodpdf](https://github.com/ilyasakin/bloodpdf)
- License: MIT © 2026 İlyas Akın
