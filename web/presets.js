/**
 * bloodpdf v1.0.0 — Production HTML+CSS Document Presets.
 *
 * Shared by the Live Web Studio (`web/app.js`), the reproducible benchmark
 * suite (`bench/run.mjs`), and visual/structural PDF verification.
 *
 * Every preset exercises real-world paged-media features with zero external
 * network dependencies (caps: [] / SSRF-impossible):
 *   1. invoice  — Turkish/UTF-8 SaaS Invoice (ğüşiöçĞÜŞİÖÇ, ₺, €, SVG logo + QR)
 *   2. report   — 3–4 Page Executive Financial Report (charts, repeating <thead>, @page counters, bookmarks)
 *   3. resume   — Modern 2-Column CV / Resume (CSS Grid, Flexbox pills, SVG avatar)
 *   4. ticket   — Boarding Pass & VIP Conference Ticket (Flexbox, dashed tear line, SVG barcode + 2D code)
 *   5. spec     — Technical Paper / API Spec (TOC #anchor links, code blocks, callouts, SVG diagram, bookmarks)
 *   6. stress50 — 50+ Page Multi-Column Data Ledger Stress Test (repeating <thead>, @page counters)
 */

/**
 * Deterministic 21x21 QR-like SVG matrix (valid finder patterns, timing tracks,
 * alignment pattern, and deterministic data modules) for crisp vector rendering.
 */
function buildVectorQrSvg(seed, sizePt, fg = '#0f172a', bg = '#ffffff') {
  const N = 21;
  const cell = sizePt / N;
  const grid = Array.from({ length: N }, () => new Uint8Array(N));

  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || inner ? 1 : 0;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, N - 7);
  drawFinder(N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    grid[6][i] = i % 2 === 0 ? 1 : 0;
    grid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Deterministic PRNG for data modules
  let s = seed >>> 0;
  const nextBit = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s >>> 24) & 1;
  };
  const inFinderZone = (r, c) =>
    (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8) || r === 6 || c === 6;

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!inFinderZone(r, c)) {
        grid[r][c] = nextBit();
      }
    }
  }

  let rects = `<rect x="0" y="0" width="${sizePt}" height="${sizePt}" fill="${bg}"/>`;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (grid[r][c]) {
        const x = (c * cell).toFixed(2);
        const y = (r * cell).toFixed(2);
        const w = (cell + 0.08).toFixed(2);
        rects += `<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${fg}"/>`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePt}" height="${sizePt}" viewBox="0 0 ${sizePt} ${sizePt}">${rects}</svg>`;
}

/**
 * Deterministic Code-128 style crisp vector barcode SVG.
 */
function buildVectorBarcodeSvg(seed, widthPt, heightPt, fg = '#0f172a') {
  const widths = [2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 2, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2];
  let s = seed >>> 0;
  let totalUnits = 0;
  const seq = [];
  for (let i = 0; i < widths.length; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const w = (i < 4 || i > widths.length - 5) ? widths[i] : (1 + ((s >>> 20) % 3));
    seq.push(w);
    totalUnits += w;
  }
  const unit = widthPt / totalUnits;
  let x = 0;
  let bars = '';
  for (let i = 0; i < seq.length; i++) {
    const bw = seq[i] * unit;
    if (i % 2 === 0) {
      bars += `<rect x="${x.toFixed(2)}" y="0" width="${bw.toFixed(2)}" height="${heightPt}" fill="${fg}"/>`;
    }
    x += bw;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPt}" height="${heightPt}" viewBox="0 0 ${widthPt} ${heightPt}">${bars}</svg>`;
}

// ============================================================================
// PRESET 1 — Turkish / UTF-8 SaaS Invoice
// ============================================================================
const INVOICE_QR = buildVectorQrSvg(0x20260842, 74, '#111827', '#ffffff');

const PRESET_INVOICE_HTML = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>e-Fatura KBT-2026-0842 — Kuzey Bulut Teknolojileri A.Ş.</title>
  <meta name="author" content="Kuzey Bulut Teknolojileri A.Ş." />
  <style>
    :root {
      --crimson: #c8102e;
      --ink: #111827;
      --muted: #4b5563;
      --soft: #6b7280;
      --line: #e5e7eb;
      --surface: #f8fafc;
      --emerald: #047857;
      --emerald-bg: #ecfdf5;
    }
    @page {
      size: A4 portrait;
      margin: 15mm 15mm 16mm 15mm;
      @bottom-left {
        content: "Kuzey Bulut Teknolojileri A.Ş. · MERSİS 0598-0412-9010-0018 · İstanbul";
        font-family: "IBM Plex Sans", sans-serif;
        font-size: 7.5pt;
        color: #6b7280;
      }
      @bottom-right {
        content: "Sayfa " counter(page) " / " counter(pages);
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.5pt;
        color: #6b7280;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", sans-serif;
      font-size: 9.2pt;
      line-height: 1.45;
      color: var(--ink);
    }
    .accent-bar {
      height: 4pt;
      background: linear-gradient(90deg, #c8102e 0%, #881337 55%, #111827 100%);
      border-radius: 2pt;
      margin-bottom: 16pt;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 18pt;
    }
    .brand-block {
      display: flex;
      align-items: center;
      gap: 11pt;
    }
    .company-name {
      font-size: 14pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
      margin: 0 0 2pt 0;
    }
    .company-sub {
      font-size: 8pt;
      color: var(--muted);
      margin: 0;
    }
    .invoice-meta {
      text-align: right;
    }
    .doc-label {
      font-size: 17pt;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--crimson);
      margin: 0 0 4pt 0;
    }
    .status-badge {
      display: inline-block;
      background-color: var(--emerald-bg);
      color: var(--emerald);
      border: 1pt solid #a7f3d0;
      border-radius: 99pt;
      padding: 2pt 9pt;
      font-size: 7.8pt;
      font-weight: 700;
      letter-spacing: 0.03em;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 10pt;
      background-color: var(--surface);
      border: 1pt solid var(--line);
      border-radius: 6pt;
      padding: 11pt 13pt;
      margin-bottom: 16pt;
    }
    .meta-col h3 {
      margin: 0 0 5pt 0;
      font-size: 7.2pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--crimson);
    }
    .meta-col p {
      margin: 0 0 2pt 0;
      font-size: 8.3pt;
      color: var(--muted);
    }
    .meta-col strong {
      color: var(--ink);
      font-weight: 700;
    }
    .mono {
      font-family: "IBM Plex Mono", monospace;
    }
    table.items {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14pt;
    }
    table.items thead th {
      background-color: #111827;
      color: #ffffff;
      font-size: 7.8pt;
      font-weight: 700;
      letter-spacing: 0.05em;
      padding: 7.5pt 8pt;
      text-align: left;
    }
    table.items thead th.num {
      text-align: right;
    }
    table.items tbody td {
      padding: 8.5pt 8pt;
      border-bottom: 0.75pt solid var(--line);
      vertical-align: top;
      font-size: 8.6pt;
    }
    table.items tbody tr:nth-child(even) td {
      background-color: #fafafa;
    }
    .item-title {
      font-weight: 700;
      color: var(--ink);
      margin-bottom: 2pt;
    }
    .item-desc {
      font-size: 7.7pt;
      color: var(--soft);
    }
    td.num {
      text-align: right;
      font-family: "IBM Plex Mono", monospace;
      white-space: nowrap;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16pt;
      margin-top: 8pt;
    }
    .payment-card {
      flex: 1;
      display: flex;
      gap: 12pt;
      align-items: center;
      border: 1pt solid var(--line);
      border-radius: 6pt;
      padding: 10pt 12pt;
      background-color: var(--surface);
    }
    .qr-box {
      padding: 4pt;
      background-color: #ffffff;
      border: 0.75pt solid #d1d5db;
      border-radius: 4pt;
      text-align: center;
    }
    .qr-caption {
      font-size: 6.5pt;
      font-family: "IBM Plex Mono", monospace;
      color: var(--soft);
      margin-top: 2pt;
    }
    .bank-info h4 {
      margin: 0 0 4pt 0;
      font-size: 8pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: var(--ink);
    }
    .bank-info p {
      margin: 0 0 2.5pt 0;
      font-size: 7.15pt;
      color: var(--muted);
    }
    .totals-box {
      width: 205pt;
      border: 1pt solid var(--line);
      border-radius: 6pt;
      overflow: hidden;
    }
    .total-line {
      display: flex;
      justify-content: space-between;
      padding: 6pt 10pt;
      font-size: 8.5pt;
      border-bottom: 0.75pt solid var(--line);
    }
    .total-line span.lbl {
      color: var(--muted);
    }
    .total-line.grand {
      background-color: #111827;
      color: #ffffff;
      font-size: 10.2pt;
      font-weight: 700;
      border-bottom: none;
      padding: 8.5pt 10pt;
    }
    .total-line.grand span.lbl {
      color: #fca5a5;
    }
    .total-line.eur {
      background-color: #fef2f2;
      color: #991b1b;
      font-size: 8pt;
      font-weight: 700;
      border-bottom: none;
    }
    .notes-box {
      margin-top: 16pt;
      padding: 9pt 12pt;
      border-left: 3pt solid var(--crimson);
      background-color: #fff5f5;
      border-radius: 0 5pt 5pt 0;
      font-size: 7.9pt;
      color: #374151;
    }
    .notes-box strong {
      color: var(--ink);
    }
    .sig-strip {
      display: flex;
      justify-content: space-between;
      margin-top: 18pt;
      padding-top: 10pt;
      border-top: 0.75pt solid var(--line);
      font-size: 7.6pt;
      color: var(--soft);
    }
  </style>
</head>
<body>
  <div class="accent-bar"></div>

  <div class="header">
    <div class="brand-block">
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
        <rect x="0" y="0" width="44" height="44" rx="9" fill="#111827"/>
        <path d="M11 10 H24 L33 19 V34 H11 Z" fill="#1f2937" stroke="#e5192e" stroke-width="1.8"/>
        <path d="M24 10 V19 H33 Z" fill="#e5192e"/>
        <circle cx="22" cy="26" r="4.5" fill="#ff4d5e"/>
        <rect x="15" y="15" width="7" height="2" rx="1" fill="#f9fafb"/>
      </svg>
      <div>
        <div class="company-name">Kuzey Bulut Teknolojileri A.Ş.</div>
        <p class="company-sub">Maslak Mah., Büyükdere Cad. No: 255, Sarıyer / İstanbul, Türkiye</p>
        <p class="company-sub">Vergi Dairesi: Maslak · VKN: 5980412901 · fatura@kuzeybulut.com.tr</p>
      </div>
    </div>
    <div class="invoice-meta">
      <div class="doc-label">e-FATURA</div>
      <div class="status-badge">✓ ÖDENDİ · TAHSİL EDİLDİ</div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-col">
      <h3>ALICI / MÜŞTERİ BİLGİLERİ</h3>
      <p><strong>Anadolu Veri Çözümleri Ltd. Şti.</strong></p>
      <p>Mustafa Kemal Mah., 2120. Cad. No: 14</p>
      <p>Çankaya / Ankara, Türkiye</p>
      <p>VD: Başkent · VKN: <span class="mono">3840912754</span></p>
    </div>
    <div class="meta-col">
      <h3>FATURA DETAYLARI</h3>
      <p>Fatura No: <strong class="mono">KBT-2026-0842</strong></p>
      <p>ETTN: <span class="mono">9f4c-82a1-4b0e-2026</span></p>
      <p>Düzenleme: <strong>27 Aralık 2026</strong></p>
      <p>Vade Tarihi: <strong>10 Ocak 2027</strong></p>
    </div>
    <div class="meta-col">
      <h3>SÖZLEŞME &amp; PARA BİRİMİ</h3>
      <p>Plan: <strong>Kurumsal Edge PDF</strong></p>
      <p>Dönem: <strong>Aralık 2026 (Q4)</strong></p>
      <p>Birim: <strong>TRY (₺) · Ref EUR (€)</strong></p>
      <p>TCMB Kur: <span class="mono">€1 = ₺36,0377</span></p>
    </div>
  </div>

  <table class="items">
    <thead>
      <tr>
        <th style="width: 46%;">HİZMET / ÜRÜN AÇIKLAMASI</th>
        <th style="width: 15%;">DÖNEM</th>
        <th class="num" style="width: 9%;">ADET</th>
        <th class="num" style="width: 15%;">BİRİM FİYAT</th>
        <th class="num" style="width: 15%;">TUTAR (₺)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <div class="item-title">Kurumsal PDF İşleme Kümesi — Sınırsız Wasm Çalıştırıcı</div>
          <div class="item-desc">Sıfır-izinli (caps: []) WebAssembly belge üretimi · Aylık 2,5M sayfa SLA</div>
        </td>
        <td>01–31 Ara 2026</td>
        <td class="num">1</td>
        <td class="num">₺54.000,00</td>
        <td class="num">₺54.000,00</td>
      </tr>
      <tr>
        <td>
          <div class="item-title">Çoklu Bölge Kenar Dağıtımı (İstanbul + Frankfurt)</div>
          <div class="item-desc">Yüksek erişilebilirlikli dağıtım · Ortalama &lt; 6 ms soğuk başlangıç</div>
        </td>
        <td>01–31 Ara 2026</td>
        <td class="num">2</td>
        <td class="num">₺11.250,00</td>
        <td class="num">₺22.500,00</td>
      </tr>
      <tr>
        <td>
          <div class="item-title">Özel Güvenlik Denetimi &amp; SSRF-İmkânsız Doğrulaması</div>
          <div class="item-desc">Deterministik SHA-256 çıktı sertifikasyonu ve uyumluluk raporu</div>
        </td>
        <td>Q4 2026</td>
        <td class="num">1</td>
        <td class="num">₺12.000,00</td>
        <td class="num">₺12.000,00</td>
      </tr>
      <tr>
        <td>
          <div class="item-title">7/24 Öncelikli Mühendislik &amp; Türkçe Yazı Tipi Desteği</div>
          <div class="item-desc">Özel TrueType alt kümeleme (ğüşiöçĞÜŞİÖÇ · ₺ · €) ve entegrasyon</div>
        </td>
        <td>01–31 Ara 2026</td>
        <td class="num">1</td>
        <td class="num">₺7.000,00</td>
        <td class="num">₺7.000,00</td>
      </tr>
    </tbody>
  </table>

  <div class="summary-row">
    <div class="payment-card">
      <div class="qr-box">
        ${INVOICE_QR}
        <div class="qr-caption">GİB e-Fatura QR</div>
      </div>
      <div class="bank-info">
        <h4>ÖDEME &amp; DOĞRULAMA BİLGİLERİ</h4>
        <p><strong>Garanti BBVA</strong> — Maslak Kurumsal Şubesi</p>
        <p>IBAN (TRY): <span class="mono">TR42 0006 2000 4120 0006 2984 11</span></p>
        <p>IBAN (EUR): <span class="mono">TR88 0006 2000 4120 0009 1045 22</span></p>
        <p>SWIFT / BIC: <span class="mono">TGBATRISXXX</span> · Referans: <span class="mono">KBT-2026-0842</span></p>
      </div>
    </div>

    <div class="totals-box">
      <div class="total-line">
        <span class="lbl">Ara Toplam</span>
        <span class="mono">₺95.500,00</span>
      </div>
      <div class="total-line">
        <span class="lbl">KDV (%20)</span>
        <span class="mono">₺19.100,00</span>
      </div>
      <div class="total-line grand">
        <span class="lbl">GENEL TOPLAM</span>
        <span class="mono">₺114.600,00</span>
      </div>
      <div class="total-line eur">
        <span class="lbl">EUR Karşılığı</span>
        <span class="mono">€3.180,00</span>
      </div>
    </div>
  </div>

  <div class="notes-box">
    <strong>Yalnız:</strong> Yüz on dört bin altı yüz Türk Lirasıdır. Bu e-Fatura 509 Sıra No.lu Vergi Usul Kanunu Genel Tebliği uyarınca elektronik ortamda <strong>bloodpdf</strong> deterministik motoruyla oluşturulmuştur. Türkçe UTF-8 karakterler (ğ, ü, ş, ı, İ, ö, ç, Ğ, Ü, Ş, Ö, Ç) ve para birimi sembolleri (₺, €) gömülü TrueType alt küme yazı tipi ile kopyalanabilir biçimde saklanmıştır.
  </div>

  <div class="sig-strip">
    <span>• 0 Wasm Host Import · caps: [] · SSRF-Impossible</span>
    <span class="mono">SHA-256 Deterministic Output ✓</span>
  </div>
</body>
</html>`;

// ============================================================================
// PRESET 2 — Multi-Page Executive Financial Report (3–4 pages)
// ============================================================================
function buildExecutiveReportHtml() {
  const subsidiaries = [
    ['EMEA Cloud Core', 'İstanbul / Frankfurt', '$14.82M', '$12.41M', '+38.4%', '86.2%', 'Exceeded'],
    ['North America Edge', 'New York / Virginia', '$16.40M', '$13.94M', '+44.1%', '85.0%', 'Exceeded'],
    ['DACH Enterprise', 'Berlin / Zürich', '$6.18M', '$5.11M', '+35.9%', '82.7%', 'On Track'],
    ['UK & Nordics', 'London / Stockholm', '$4.95M', '$4.18M', '+41.8%', '84.4%', 'Exceeded'],
    ['APAC Serverless', 'Tokyo / Singapore', '$3.85M', '$3.12M', '+49.2%', '81.0%', 'Exceeded'],
    ['LATAM Fintech', 'São Paulo / Mexico', '$2.40M', '$1.94M', '+31.6%', '80.8%', 'On Track'],
  ];

  // 42 quarterly subsidiary ledger lines to cleanly span Page 3 -> Page 4 with repeating <thead>
  const quarters = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026'];
  let ledgerRows = '';
  let idx = 1;
  for (let q = 0; q < quarters.length; q++) {
    for (let s = 0; s < 5; s++) {
      const sub = subsidiaries[(q + s) % subsidiaries.length];
      const base = 1.65 + q * 0.24 + s * 0.31;
      const rev = base.toFixed(2);
      const cost = (base * (0.145 + (s % 3) * 0.012)).toFixed(2);
      const ebitda = (base - Number(cost)).toFixed(2);
      const margin = (((Number(ebitda) / base) * 100)).toFixed(1);
      const status = Number(margin) >= 84.0 ? 'Strong' : 'Target';
      const badgeCls = status === 'Strong' ? 'pill-ok' : 'pill-mid';
      ledgerRows += `<tr>
        <td class="mono">LDG-${String(idx).padStart(3, '0')}</td>
        <td><strong>${sub[0]}</strong></td>
        <td class="mono">${quarters[q]}</td>
        <td class="num">$${rev}M</td>
        <td class="num">$${cost}M</td>
        <td class="num">$${ebitda}M</td>
        <td class="num">${margin}%</td>
        <td><span class="pill ${badgeCls}">${status}</span></td>
      </tr>\n`;
      idx++;
    }
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Kronos Ventures — Q4 2026 Executive Financial Report</title>
  <meta name="author" content="Kronos Ventures Finance Office" />
  <style>
    :root {
      --crimson: #c8102e;
      --crimson-dark: #881337;
      --ink: #0f172a;
      --muted: #475569;
      --line: #e2e8f0;
      --surface: #f8fafc;
    }
    @page {
      size: A4 portrait;
      margin: 18mm 15mm 18mm 15mm;
      @top-left {
        content: "KRONOS VENTURES · Q4 2026 EXECUTIVE FINANCIAL REPORT";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7pt;
        color: #64748b;
      }
      @top-right {
        content: "BOARD CONFIDENTIAL";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7pt;
        font-weight: 700;
        color: #c8102e;
      }
      @bottom-left {
        content: "Deterministic PDF/1.7 · Generated by bloodpdf v1.0.0";
        font-family: "IBM Plex Sans", sans-serif;
        font-size: 7.5pt;
        color: #64748b;
      }
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.5pt;
        font-weight: 700;
        color: #0f172a;
      }
    }
    @page :first {
      margin-top: 14mm;
      @top-left { content: ""; }
      @top-right { content: ""; }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", sans-serif;
      font-size: 9pt;
      line-height: 1.48;
      color: var(--ink);
    }
    .cover-banner {
      background: linear-gradient(135deg, #0b090e 0%, #2a0a14 60%, #991b1b 100%);
      color: #ffffff;
      padding: 20pt 22pt;
      border-radius: 8pt;
      margin-bottom: 16pt;
    }
    .cover-kicker {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.5pt;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #fca5a5;
      margin-bottom: 5pt;
    }
    .cover-title {
      font-size: 20pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0 0 6pt 0;
      color: #ffffff;
    }
    .cover-sub {
      font-size: 9.2pt;
      color: #e2e8f0;
      margin: 0;
    }
    h1 {
      font-size: 13.5pt;
      font-weight: 700;
      color: var(--ink);
      border-bottom: 1.5pt solid var(--crimson);
      padding-bottom: 4pt;
      margin: 14pt 0 9pt 0;
    }
    h2 {
      font-size: 10.8pt;
      font-weight: 700;
      color: #1e293b;
      margin: 12pt 0 6pt 0;
    }
    h3 {
      font-size: 9.2pt;
      font-weight: 700;
      color: var(--crimson);
      margin: 9pt 0 4pt 0;
    }
    p { margin: 0 0 7pt 0; color: #334155; }
    .kpi-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr;
      gap: 9pt;
      margin: 10pt 0 14pt 0;
    }
    .kpi-card {
      border: 1pt solid var(--line);
      border-top: 2.5pt solid var(--crimson);
      border-radius: 6pt;
      padding: 9pt 10pt;
      background-color: var(--surface);
      break-inside: avoid;
    }
    .kpi-label {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
    }
    .kpi-val {
      font-family: "IBM Plex Mono", monospace;
      font-size: 14.5pt;
      font-weight: 700;
      color: var(--ink);
      margin: 3pt 0 2pt 0;
    }
    .kpi-delta {
      font-size: 7.5pt;
      font-weight: 700;
      color: #047857;
    }
    table.data {
      width: 100%;
      border-collapse: collapse;
      margin: 8pt 0 12pt 0;
      font-size: 8pt;
    }
    table.data thead th {
      background-color: #0f172a;
      color: #ffffff;
      text-align: left;
      padding: 6pt 7pt;
      font-size: 7.2pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    table.data thead th.num { text-align: right; }
    table.data tbody td {
      padding: 5.2pt 7pt;
      border-bottom: 0.6pt solid var(--line);
    }
    table.data tbody tr:nth-child(even) td {
      background-color: #f8fafc;
    }
    td.num {
      text-align: right;
      font-family: "IBM Plex Mono", monospace;
    }
    .mono { font-family: "IBM Plex Mono", monospace; }
    .pill {
      display: inline-block;
      padding: 1.5pt 6pt;
      border-radius: 99pt;
      font-size: 6.8pt;
      font-weight: 700;
      white-space: nowrap;
    }
    .pill-ok { background-color: #ecfdf5; color: #047857; }
    .pill-mid { background-color: #eff6ff; color: #1d4ed8; }
    .chart-card {
      border: 1pt solid var(--line);
      border-radius: 6pt;
      padding: 11pt 12pt;
      background-color: #ffffff;
      margin-bottom: 12pt;
      break-inside: avoid;
    }
    .chart-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 6pt;
    }
    .chart-title {
      font-size: 9.5pt;
      font-weight: 700;
      color: var(--ink);
    }
    .chart-sub {
      font-size: 7.5pt;
      color: var(--muted);
    }
    .page-break {
      break-before: page;
    }
    .callout-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10pt;
      margin-top: 10pt;
    }
    .callout {
      border: 1pt solid var(--line);
      border-left: 3pt solid var(--crimson);
      border-radius: 0 5pt 5pt 0;
      padding: 9pt 11pt;
      background-color: var(--surface);
      break-inside: avoid;
    }
    .callout h3 { margin-top: 0; }
  </style>
</head>
<body>
  <div class="cover-banner">
    <div class="cover-kicker">KRONOS VENTURES · BOARD OF DIRECTORS PACKAGE · FY2026</div>
    <div class="cover-title">Q4 2026 Executive Financial Report</div>
    <p class="cover-sub">Consolidated Annual Recurring Revenue, Gross Margin Expansion, Subsidiary Ledger &amp; FY2027 Capital Allocation Guidance</p>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-label">Annual Recurring Rev</div>
      <div class="kpi-val">$48.6M</div>
      <div class="kpi-delta">↗ +41.2% YoY</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Gross Margin</div>
      <div class="kpi-val">84.8%</div>
      <div class="kpi-delta">↗ +320 bps YoY</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Net Dollar Retention</div>
      <div class="kpi-val">126.4%</div>
      <div class="kpi-delta">↗ Enterprise 134%</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Free Cash Flow</div>
      <div class="kpi-val">$11.4M</div>
      <div class="kpi-delta">↗ 23.5% FCF Margin</div>
    </div>
  </div>

  <h1>1. Executive Summary</h1>
  <p>Kronos Ventures concluded FY2026 with <strong>$48.6 million</strong> in Annual Recurring Revenue, outperforming the revised Q3 board plan by $2.1M (+4.5%). Growth was led by enterprise migrations away from legacy headless-browser rendering clusters toward zero-import WebAssembly compute, cutting infrastructure COGS per million documents by 68%.</p>
  <p>Operating leverage accelerated in the second half of the year: consolidated gross margin reached <strong>84.8%</strong> while Rule-of-40 performance climbed to <strong>64.7%</strong>. Cash and marketable securities ended Q4 at $74.2M with zero long-term debt.</p>

  <h2>1.1 Regional Subsidiary Summary (FY2026)</h2>
  <table class="data">
    <thead>
      <tr>
        <th>Operating Unit</th>
        <th>Primary Hubs</th>
        <th class="num">FY26 ARR</th>
        <th class="num">Recognized Rev</th>
        <th class="num">YoY Growth</th>
        <th class="num">Gross Margin</th>
        <th>Plan Status</th>
      </tr>
    </thead>
    <tbody>
      ${subsidiaries.map((s) => `<tr>
        <td><strong>${s[0]}</strong></td>
        <td>${s[1]}</td>
        <td class="num">${s[2]}</td>
        <td class="num">${s[3]}</td>
        <td class="num">${s[4]}</td>
        <td class="num">${s[5]}</td>
        <td><span class="pill ${s[6] === 'Exceeded' ? 'pill-ok' : 'pill-mid'}">${s[6]}</span></td>
      </tr>`).join('\n')}
    </tbody>
  </table>

  <div class="page-break"></div>
  <h1>2. Revenue &amp; Margin Analytics</h1>
  <p>The charts below illustrate eight consecutive quarters of top-line expansion and structural gross margin improvement following the rollout of our deterministic edge engine across EMEA, North America, and APAC regions.</p>

  <h2>2.1 Quarterly Revenue Growth (FY2025 Q1 – FY2026 Q4)</h2>
  <div class="chart-card">
    <div class="chart-head">
      <span class="chart-title">Quarterly Recognized Revenue ($ Millions)</span>
      <span class="chart-sub">Vector inline SVG Bar Chart · 8-Quarter Series</span>
    </div>
    <svg xmlns="http://www.w3.org/2000/svg" width="470" height="175" viewBox="0 0 470 175">
      <rect x="0" y="0" width="470" height="175" fill="#ffffff"/>
      <line x1="42" y1="20" x2="455" y2="20" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="55" x2="455" y2="55" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="90" x2="455" y2="90" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="125" x2="455" y2="125" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="148" x2="455" y2="148" stroke="#94a3b8" stroke-width="1"/>
      <text x="36" y="24" font-size="8" fill="#64748b" text-anchor="end">$15M</text>
      <text x="36" y="59" font-size="8" fill="#64748b" text-anchor="end">$11M</text>
      <text x="36" y="94" font-size="8" fill="#64748b" text-anchor="end">$7M</text>
      <text x="36" y="129" font-size="8" fill="#64748b" text-anchor="end">$3M</text>
      <rect x="58"  y="96" width="32" height="52" rx="3" fill="#94a3b8"/>
      <rect x="108" y="88" width="32" height="60" rx="3" fill="#94a3b8"/>
      <rect x="158" y="79" width="32" height="69" rx="3" fill="#64748b"/>
      <rect x="208" y="68" width="32" height="80" rx="3" fill="#475569"/>
      <rect x="258" y="59" width="32" height="89" rx="3" fill="#be123c"/>
      <rect x="308" y="48" width="32" height="100" rx="3" fill="#c8102e"/>
      <rect x="358" y="36" width="32" height="112" rx="3" fill="#e11d48"/>
      <rect x="408" y="23" width="32" height="125" rx="3" fill="#9f1239"/>
      <text x="74"  y="92" font-size="7.5" font-weight="bold" fill="#334155" text-anchor="middle">6.2</text>
      <text x="124" y="84" font-size="7.5" font-weight="bold" fill="#334155" text-anchor="middle">7.1</text>
      <text x="174" y="75" font-size="7.5" font-weight="bold" fill="#334155" text-anchor="middle">8.2</text>
      <text x="224" y="64" font-size="7.5" font-weight="bold" fill="#334155" text-anchor="middle">9.4</text>
      <text x="274" y="55" font-size="7.5" font-weight="bold" fill="#9f1239" text-anchor="middle">10.4</text>
      <text x="324" y="44" font-size="7.5" font-weight="bold" fill="#9f1239" text-anchor="middle">11.7</text>
      <text x="374" y="32" font-size="7.5" font-weight="bold" fill="#9f1239" text-anchor="middle">13.1</text>
      <text x="424" y="19" font-size="7.5" font-weight="bold" fill="#9f1239" text-anchor="middle">14.6</text>
      <text x="74"  y="163" font-size="7.5" fill="#475569" text-anchor="middle">25Q1</text>
      <text x="124" y="163" font-size="7.5" fill="#475569" text-anchor="middle">25Q2</text>
      <text x="174" y="163" font-size="7.5" fill="#475569" text-anchor="middle">25Q3</text>
      <text x="224" y="163" font-size="7.5" fill="#475569" text-anchor="middle">25Q4</text>
      <text x="274" y="163" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q1</text>
      <text x="324" y="163" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q2</text>
      <text x="374" y="163" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q3</text>
      <text x="424" y="163" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q4</text>
    </svg>
  </div>

  <h2>2.2 Gross Margin &amp; Net Retention Trajectory</h2>
  <div class="chart-card">
    <div class="chart-head">
      <span class="chart-title">Gross Margin (%) vs Operating Margin (%)</span>
      <span class="chart-sub">Vector inline SVG Line Chart · Crimson = Gross, Slate = Operating</span>
    </div>
    <svg xmlns="http://www.w3.org/2000/svg" width="470" height="170" viewBox="0 0 470 170">
      <rect x="0" y="0" width="470" height="170" fill="#ffffff"/>
      <line x1="42" y1="20" x2="455" y2="20" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="58" x2="455" y2="58" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="96" x2="455" y2="96" stroke="#e2e8f0" stroke-width="0.8"/>
      <line x1="42" y1="138" x2="455" y2="138" stroke="#94a3b8" stroke-width="1"/>
      <text x="36" y="24" font-size="8" fill="#64748b" text-anchor="end">90%</text>
      <text x="36" y="62" font-size="8" fill="#64748b" text-anchor="end">60%</text>
      <text x="36" y="100" font-size="8" fill="#64748b" text-anchor="end">30%</text>
      <text x="36" y="140" font-size="8" fill="#64748b" text-anchor="end">0%</text>
      <polygon points="74,40 124,38 174,36 224,34 274,31 324,29 374,27 424,25 424,138 74,138" fill="#ffe4e6" fill-opacity="0.55"/>
      <polyline points="74,40 124,38 174,36 224,34 274,31 324,29 374,27 424,25" fill="none" stroke="#c8102e" stroke-width="2.2"/>
      <polyline points="74,119 124,116 174,112 224,108 274,103 324,98 374,94 424,89" fill="none" stroke="#0f172a" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="74" cy="40" r="3" fill="#c8102e"/>
      <circle cx="124" cy="38" r="3" fill="#c8102e"/>
      <circle cx="174" cy="36" r="3" fill="#c8102e"/>
      <circle cx="224" cy="34" r="3" fill="#c8102e"/>
      <circle cx="274" cy="31" r="3" fill="#c8102e"/>
      <circle cx="324" cy="29" r="3" fill="#c8102e"/>
      <circle cx="374" cy="27" r="3" fill="#c8102e"/>
      <circle cx="424" cy="25" r="3.6" fill="#c8102e"/>
      <circle cx="74" cy="119" r="2.6" fill="#0f172a"/>
      <circle cx="174" cy="112" r="2.6" fill="#0f172a"/>
      <circle cx="274" cy="103" r="2.6" fill="#0f172a"/>
      <circle cx="424" cy="89" r="3.2" fill="#0f172a"/>
      <text x="424" y="16" font-size="7.5" font-weight="bold" fill="#c8102e" text-anchor="middle">84.8%</text>
      <text x="424" y="82" font-size="7.5" font-weight="bold" fill="#0f172a" text-anchor="middle">24.2%</text>
      <text x="74"  y="156" font-size="7.5" fill="#475569" text-anchor="middle">25Q1</text>
      <text x="124" y="156" font-size="7.5" fill="#475569" text-anchor="middle">25Q2</text>
      <text x="174" y="156" font-size="7.5" fill="#475569" text-anchor="middle">25Q3</text>
      <text x="224" y="156" font-size="7.5" fill="#475569" text-anchor="middle">25Q4</text>
      <text x="274" y="156" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q1</text>
      <text x="324" y="156" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q2</text>
      <text x="374" y="156" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q3</text>
      <text x="424" y="156" font-size="7.5" fill="#0f172a" text-anchor="middle">26Q4</text>
    </svg>
  </div>

  <div class="callout-grid">
    <div class="callout">
      <h3>Infrastructure Efficiency</h3>
      <p>Replacing headless Chrome containers with zero-import Wasm workers reduced compute memory footprints from 512 MB per pod to under 8 MB — expanding hosting gross margin by +320 bps.</p>
    </div>
    <div class="callout">
      <h3>Enterprise Expansion</h3>
      <p>Customers on >$250k ACV contracts grew from 34 to 58 (+71% YoY), driven by regulated fintech and government e-invoicing teams requiring deterministic, SSRF-impossible PDF pipelines.</p>
    </div>
  </div>

  <div class="page-break"></div>
  <h1>3. Detailed Subsidiary Ledger (Multi-Page Repeating Header)</h1>
  <p>The ledger below spans multiple pages to verify automatic pagination and repeating <code>&lt;thead&gt;</code> header continuity across every page boundary.</p>

  <table class="data">
    <thead>
      <tr>
        <th style="width: 11%;">Entry ID</th>
        <th style="width: 21%;">Subsidiary</th>
        <th style="width: 12%;">Quarter</th>
        <th class="num" style="width: 12%;">Revenue</th>
        <th class="num" style="width: 11%;">COGS</th>
        <th class="num" style="width: 12%;">EBITDA</th>
        <th class="num" style="width: 9%;">Margin</th>
        <th style="width: 12%;">Tier</th>
      </tr>
    </thead>
    <tbody>
      ${ledgerRows}
    </tbody>
  </table>

  <h1>4. Risk Outlook &amp; FY2027 Guidance</h1>
  <p>For FY2027, management guides to <strong>$66.5M–$69.0M ARR</strong> (+37–42% YoY) with sustained gross margins above 85% and free cash flow margin of 25–27%. Key focus areas include sovereign EU cloud expansion, automated SOC-2 Type II evidence exports, and multi-language CJK/RTL typography packs.</p>
</body>
</html>`;
}

// ============================================================================
// PRESET 3 — Modern 2-Column CV / Resume (CSS Grid + Flexbox + SVG Avatar)
// ============================================================================
const PRESET_RESUME_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Deniz Kaya — Principal Systems Architect</title>
  <meta name="author" content="Deniz Kaya" />
  <style>
    :root {
      --obsidian: #11131a;
      --slate: #1e2330;
      --crimson: #d91b34;
      --crimson-soft: #fef2f2;
      --ink: #0f172a;
      --muted: #475569;
      --line: #e2e8f0;
    }
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", sans-serif;
      font-size: 8.6pt;
      line-height: 1.44;
      color: var(--ink);
      background-color: #ffffff;
    }
    .cv-grid {
      display: grid;
      grid-template-columns: 196pt 1fr;
      height: 841.89pt;
    }
    .sidebar {
      background-color: var(--obsidian);
      color: #e2e8f0;
      padding: 24pt 18pt 20pt 18pt;
      height: 841.89pt;
    }
    .avatar-wrap {
      display: flex;
      align-items: center;
      gap: 11pt;
      margin-bottom: 16pt;
      padding-bottom: 14pt;
      border-bottom: 1pt solid #2a3040;
    }
    .side-name {
      font-size: 14.5pt;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.15;
      margin: 0 0 3pt 0;
    }
    .side-role {
      font-size: 7.8pt;
      color: #fda4af;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin: 0;
    }
    .side-sec {
      margin-bottom: 15pt;
    }
    .side-sec h2 {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.3pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #ff5b6e;
      margin: 0 0 7pt 0;
      padding-bottom: 3pt;
      border-bottom: 0.75pt solid #2a3040;
    }
    .contact-item {
      display: flex;
      align-items: center;
      gap: 6pt;
      font-size: 7.8pt;
      color: #cbd5e1;
      margin-bottom: 4.5pt;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      gap: 4.5pt;
    }
    .pill {
      display: inline-block;
      background-color: #1e2433;
      border: 0.75pt solid #364156;
      color: #f1f5f9;
      border-radius: 99pt;
      padding: 2pt 7pt;
      font-size: 7.1pt;
      font-family: "IBM Plex Mono", monospace;
    }
    .pill.accent {
      background-color: #3a111a;
      border-color: #e11d48;
      color: #fecdd3;
    }
    .lang-row {
      margin-bottom: 6pt;
    }
    .lang-head {
      display: flex;
      justify-content: space-between;
      font-size: 7.7pt;
      margin-bottom: 2.5pt;
      color: #e2e8f0;
    }
    .lang-track {
      height: 4pt;
      background-color: #273042;
      border-radius: 99pt;
      overflow: hidden;
    }
    .lang-fill {
      height: 4pt;
      background-color: #e11d48;
      border-radius: 99pt;
    }
    .edu-title {
      font-weight: 700;
      color: #ffffff;
      font-size: 8.1pt;
    }
    .edu-sub {
      font-size: 7.5pt;
      color: #94a3b8;
      margin-bottom: 7pt;
    }
    .main {
      padding: 24pt 24pt 20pt 22pt;
    }
    .main-header {
      margin-bottom: 14pt;
      padding-bottom: 11pt;
      border-bottom: 1.5pt solid var(--crimson);
    }
    .summary-title {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.4pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--crimson);
      margin: 0 0 4pt 0;
    }
    .summary-text {
      margin: 0;
      font-size: 8.8pt;
      color: #334155;
      line-height: 1.5;
    }
    .main-sec {
      margin-bottom: 14pt;
    }
    .main-sec h2 {
      font-size: 10.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--ink);
      margin: 0 0 9pt 0;
      display: flex;
      align-items: center;
      gap: 6pt;
    }
    .role-card {
      border-left: 2.2pt solid var(--crimson);
      padding-left: 10pt;
      margin-bottom: 11pt;
      break-inside: avoid;
    }
    .role-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 2pt;
    }
    .role-title {
      font-size: 9.6pt;
      font-weight: 700;
      color: var(--ink);
    }
    .role-date {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.4pt;
      color: var(--crimson);
      font-weight: 700;
    }
    .role-org {
      font-size: 8.1pt;
      font-weight: 700;
      color: var(--muted);
      margin-bottom: 4pt;
    }
    ul.bullets {
      margin: 0;
      padding-left: 12pt;
      color: #334155;
    }
    ul.bullets li {
      margin-bottom: 3pt;
      font-size: 8.2pt;
    }
    .proj-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8pt;
    }
    .proj-card {
      border: 0.8pt solid var(--line);
      border-radius: 5pt;
      padding: 8pt 9pt;
      background-color: #f8fafc;
    }
    .proj-name {
      font-weight: 700;
      font-size: 8.4pt;
      color: var(--ink);
      margin-bottom: 2pt;
    }
    .proj-meta {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7pt;
      color: var(--crimson);
      margin-bottom: 3pt;
    }
    .proj-desc {
      font-size: 7.7pt;
      color: var(--muted);
      margin: 0;
    }
  </style>
</head>
<body>
  <div class="cv-grid">
    <aside class="sidebar">
      <div class="avatar-wrap">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
          <defs>
            <linearGradient id="av" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e11d48"/>
              <stop offset="100%" stop-color="#881337"/>
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="23" fill="url(#av)" stroke="#fda4af" stroke-width="1.5"/>
          <circle cx="24" cy="24" r="18" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>
          <text x="24" y="29" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">DK</text>
        </svg>
        <div>
          <div class="side-name">Deniz Kaya</div>
          <div class="side-role">Principal Systems Architect</div>
        </div>
      </div>

      <div class="side-sec">
        <h2>Contact</h2>
        <div class="contact-item">• İstanbul, Türkiye / Berlin, DE</div>
        <div class="contact-item">• deniz.kaya@kuzey.dev</div>
        <div class="contact-item">• github.com/denizkaya-sys</div>
        <div class="contact-item">• +90 532 418 20 26</div>
      </div>

      <div class="side-sec">
        <h2>Core Languages</h2>
        <div class="pills">
          <span class="pill accent">Blood</span>
          <span class="pill accent">Rust</span>
          <span class="pill accent">WebAssembly</span>
          <span class="pill">C / C++20</span>
          <span class="pill">TypeScript</span>
          <span class="pill">LLVM IR</span>
          <span class="pill">Zig</span>
        </div>
      </div>

      <div class="side-sec">
        <h2>Systems &amp; Edge</h2>
        <div class="pills">
          <span class="pill">Capability Sandboxing</span>
          <span class="pill">PDF / TrueType</span>
          <span class="pill">Layout Engines</span>
          <span class="pill">Cloudflare Workers</span>
          <span class="pill">Formal Verification</span>
          <span class="pill">Zero-Copy IPC</span>
        </div>
      </div>

      <div class="side-sec">
        <h2>Spoken Languages</h2>
        <div class="lang-row">
          <div class="lang-head"><span>Türkçe</span><span>Native</span></div>
          <div class="lang-track"><div class="lang-fill" style="width: 100%;"></div></div>
        </div>
        <div class="lang-row">
          <div class="lang-head"><span>English</span><span>C2 Fluent</span></div>
          <div class="lang-track"><div class="lang-fill" style="width: 96%;"></div></div>
        </div>
        <div class="lang-row">
          <div class="lang-head"><span>Deutsch</span><span>B2 Professional</span></div>
          <div class="lang-track"><div class="lang-fill" style="width: 72%;"></div></div>
        </div>
      </div>

      <div class="side-sec">
        <h2>Education</h2>
        <div class="edu-title">M.Sc. Computer Science</div>
        <div class="edu-sub">Boğaziçi Üniversitesi · 2017–2019<br/>Thesis: Capability-Safe Wasm Isolation</div>
        <div class="edu-title">B.Sc. Computer Engineering</div>
        <div class="edu-sub">Orta Doğu Teknik Üniversitesi · 2013–2017<br/>High Honor · GPA 3.91 / 4.00</div>
      </div>
    </aside>

    <main class="main">
      <div class="main-header">
        <div class="summary-title">Executive Profile</div>
        <p class="summary-text">Systems architect with 9+ years designing deterministic compilers, zero-trust WebAssembly runtimes, and high-throughput document rendering engines. Proven track record replacing multi-hundred-megabyte browser fleets with sub-megabyte, memory-safe binaries serving 40M+ monthly financial documents with zero SSRF attack surface.</p>
      </div>

      <section class="main-sec">
        <h2>Professional Experience</h2>

        <div class="role-card">
          <div class="role-top">
            <span class="role-title">Principal Systems Architect</span>
            <span class="role-date">2023 — PRESENT</span>
          </div>
          <div class="role-org">Kuzey Bulut Teknolojileri A.Ş. · İstanbul &amp; Berlin</div>
          <ul class="bullets">
            <li>Architected a pure-Blood (<code>caps: []</code>) HTML/CSS-to-PDF engine compiling to a single zero-import WebAssembly binary, cutting p99 invoice render latency from 420 ms (Headless Chrome) to <strong>3.8 ms</strong>.</li>
            <li>Eliminated an entire class of SSRF and local-file-inclusion vulnerabilities by enforcing zero host syscalls at compile time across the HTML5, CSS3, TrueType subsetter, and PDF 1.7 writer pipeline.</li>
            <li>Led 14 systems engineers across İstanbul and Berlin; delivered 99.995% availability across Cloudflare Workers and bare-metal ARM64 clusters.</li>
          </ul>
        </div>

        <div class="role-card">
          <div class="role-top">
            <span class="role-title">Staff Runtime Engineer — Edge Compute</span>
            <span class="role-date">2020 — 2023</span>
          </div>
          <div class="role-org">Helios Cloud Infrastructure · Berlin, Germany</div>
          <ul class="bullets">
            <li>Built deterministic instruction-metered Wasm sandboxes executing untrusted customer plugins with strict memory quotas and reproducible snapshots.</li>
            <li>Designed a zero-copy TrueType glyph subsetting &amp; OpenType shaping microservice supporting Latin, Turkish, Cyrillic, and Greek scripts at 18,000 docs/sec per node.</li>
            <li>Reduced fleet container image sizes from 1.2 GB to 4.8 MB, saving €480K/year in egress and memory reservation costs.</li>
          </ul>
        </div>

        <div class="role-card">
          <div class="role-top">
            <span class="role-title">Senior Compiler &amp; Graphics Engineer</span>
            <span class="role-date">2018 — 2020</span>
          </div>
          <div class="role-org">Anadolu FinTech Systems · Ankara &amp; İstanbul</div>
          <ul class="bullets">
            <li>Implemented an embedded PDF/A e-Fatura signing &amp; vector graphics generator compliant with Turkish Revenue Administration (GİB) standards.</li>
            <li>Authored an SIMD-accelerated RFC 1951 DEFLATE encoder achieving 2.4× higher throughput on transactional banking statements.</li>
          </ul>
        </div>
      </section>

      <section class="main-sec">
        <h2>Selected Open-Source &amp; Publications</h2>
        <div class="proj-grid">
          <div class="proj-card">
            <div class="proj-name">bloodpdf — Zero-Import PDF Engine</div>
            <div class="proj-meta">Blood · Wasm · MIT · 0 Host Imports</div>
            <p class="proj-desc">Pure-Blood HTML5 + CSS3 Grid/Flex/Paged Media renderer with TrueType UTF-8 subsetting and deterministic PDF 1.7 output.</p>
          </div>
          <div class="proj-card">
            <div class="proj-name">Wasm-Isolated Document Pipelines</div>
            <div class="proj-meta">EuroSys Workshop 2025 · Best Paper</div>
            <p class="proj-desc">Formal security analysis proving compile-time capability elimination outperforms seccomp/gVisor for untrusted HTML rendering.</p>
          </div>
        </div>
      </section>
    </main>
  </div>
</body>
</html>`;

// ============================================================================
// PRESET 4 — Boarding Pass & Event Ticket (Flexbox + Dashed Tear Line + SVG Barcode)
// ============================================================================
const TICKET_BARCODE = buildVectorBarcodeSvg(0x190704a, 240, 38, '#0f172a');
const TICKET_QR = buildVectorQrSvg(0x7c1907, 68, '#0f172a', '#ffffff');
const CONF_QR = buildVectorQrSvg(0xb100dc0f, 70, '#ffffff', '#140c10');

const PRESET_TICKET_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Boarding Pass IST → ZRH &amp; BLOODCONF 2026 VIP Pass</title>
  <meta name="author" content="Crimson Air &amp; BLOODCONF" />
  <style>
    :root {
      --crimson: #d91b34;
      --crimson-dark: #881337;
      --obsidian: #100c11;
      --ink: #0f172a;
      --muted: #64748b;
      --line: #cbd5e1;
    }
    @page {
      size: A4 portrait;
      margin: 15mm 14mm 15mm 14mm;
      @bottom-center {
        content: "Vector SVG Barcode & QR · Zero External Assets · bloodpdf v1.0.0";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.2pt;
        color: #64748b;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", sans-serif;
      color: var(--ink);
      font-size: 9pt;
    }
    .sheet-title {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 14pt;
      padding-bottom: 6pt;
      border-bottom: 1pt solid #e2e8f0;
    }
    .sheet-title h1 {
      margin: 0;
      font-size: 12pt;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .sheet-title span {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.5pt;
      color: var(--muted);
    }

    /* Boarding Pass Card */
    .pass {
      display: flex;
      border: 1.2pt solid #cbd5e1;
      border-radius: 10pt;
      overflow: hidden;
      background-color: #ffffff;
      margin-bottom: 22pt;
      break-inside: avoid;
    }
    .pass-main {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .pass-stub {
      width: 158pt;
      border-left: 1.6pt dashed #94a3b8;
      background-color: #f8fafc;
      display: flex;
      flex-direction: column;
    }
    .pass-head {
      background: linear-gradient(90deg, #111827 0%, #7f1d1d 65%, #c8102e 100%);
      color: #ffffff;
      padding: 10pt 14pt;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .airline {
      display: flex;
      align-items: center;
      gap: 7pt;
      font-weight: 700;
      font-size: 10.5pt;
      letter-spacing: 0.06em;
    }
    .cabin-badge {
      background-color: #ffffff;
      color: #991b1b;
      padding: 2pt 7pt;
      border-radius: 99pt;
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.06em;
    }
    .stub-head {
      background-color: #c8102e;
      color: #ffffff;
      padding: 10pt 12pt;
      font-weight: 700;
      font-size: 8.2pt;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-align: center;
    }
    .pass-body {
      padding: 13pt 14pt 12pt 14pt;
    }
    .route-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12pt;
    }
    .airport-code {
      font-family: "IBM Plex Mono", monospace;
      font-size: 25pt;
      font-weight: 700;
      line-height: 1;
      color: var(--ink);
    }
    .airport-city {
      font-size: 7.8pt;
      color: var(--muted);
      margin-top: 2pt;
    }
    .flight-arc {
      flex: 1;
      text-align: center;
      padding: 0 10pt;
    }
    .flight-dur {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.2pt;
      color: var(--crimson);
      font-weight: 700;
      margin-bottom: 2pt;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr 0.8fr 0.8fr;
      gap: 8pt;
      padding: 9pt 10pt;
      background-color: #f8fafc;
      border: 0.75pt solid #e2e8f0;
      border-radius: 6pt;
      margin-bottom: 11pt;
    }
    .kv label {
      display: block;
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      margin-bottom: 2pt;
    }
    .kv .val {
      font-family: "IBM Plex Mono", monospace;
      font-size: 9.5pt;
      font-weight: 700;
      color: var(--ink);
    }
    .kv .val.hot {
      color: var(--crimson);
    }
    .barcode-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10pt;
    }
    .barcode-num {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7pt;
      letter-spacing: 0.14em;
      color: var(--muted);
      margin-top: 3pt;
    }
    .stub-body {
      padding: 11pt 12pt;
      display: flex;
      flex-direction: column;
      gap: 8pt;
    }
    .stub-pair {
      display: flex;
      justify-content: space-between;
      border-bottom: 0.6pt solid #e2e8f0;
      padding-bottom: 5pt;
    }
    .stub-qr {
      text-align: center;
      padding-top: 2pt;
    }

    /* Second Card: Dark Obsidian VIP Conference Ticket */
    .vip-ticket {
      display: flex;
      border-radius: 10pt;
      overflow: hidden;
      background-color: #100c11;
      color: #f5efee;
      border: 1.2pt solid #4c131d;
      break-inside: avoid;
    }
    .vip-main {
      flex: 1;
      padding: 16pt 18pt;
    }
    .vip-stub {
      width: 158pt;
      border-left: 1.6pt dashed #e5192e;
      background-color: #180d12;
      padding: 14pt 12pt;
      text-align: center;
    }
    .vip-kicker {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.2pt;
      letter-spacing: 0.16em;
      color: #ff5b6e;
      text-transform: uppercase;
      margin-bottom: 4pt;
    }
    .vip-title {
      font-size: 18pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0 0 4pt 0;
      color: #ffffff;
    }
    .vip-sub {
      font-size: 8.4pt;
      color: #cbd5e1;
      margin: 0 0 12pt 0;
    }
    .vip-badges {
      display: flex;
      gap: 6pt;
      margin-bottom: 12pt;
    }
    .vbadge {
      padding: 2.5pt 8pt;
      border-radius: 99pt;
      font-family: "IBM Plex Mono", monospace;
      font-size: 7pt;
      font-weight: 700;
      border: 0.8pt solid #e5192e;
      background-color: #2f0b13;
      color: #fecdd3;
    }
    .vbadge.em {
      border-color: #10b981;
      background-color: #064e3b;
      color: #a7f3d0;
    }
    .vip-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 8pt;
      border-top: 0.8pt solid #2e1d24;
      padding-top: 10pt;
    }
    .vip-grid label {
      display: block;
      font-size: 6.5pt;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #9ca3af;
      margin-bottom: 2pt;
    }
    .vip-grid .val {
      font-family: "IBM Plex Mono", monospace;
      font-size: 8.6pt;
      font-weight: 700;
      color: #ffffff;
    }
    .tear-hint {
      display: flex;
      align-items: center;
      gap: 10pt;
      font-family: "IBM Plex Mono", monospace;
      font-size: 7pt;
      color: var(--muted);
      margin: 14pt 0 10pt 0;
      letter-spacing: 0.1em;
    }
    .tear-line {
      flex: 1;
      height: 0;
      border-top: 1pt dashed #94a3b8;
    }
  </style>
</head>
<body>
  <div class="sheet-title">
    <h1>Electronic Boarding Pass &amp; Event Credential</h1>
    <span>PNR: KBT84Z · ISSUED 27 DEC 2026</span>
  </div>

  <!-- Ticket 1: International Boarding Pass -->
  <div class="pass">
    <div class="pass-main">
      <div class="pass-head">
        <div class="airline">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="#e5192e"/>
            <path d="M6 13 L18 8 L14 13 L18 16 L11 14 L8 17 Z" fill="#ffffff"/>
          </svg>
          <span>CRIMSON AIRLINES</span>
        </div>
        <span class="cabin-badge">BUSINESS · PRIORITY</span>
      </div>
      <div class="pass-body">
        <div class="route-row">
          <div>
            <div class="airport-code">IST</div>
            <div class="airport-city">İstanbul Havalimanı</div>
          </div>
          <div class="flight-arc">
            <div class="flight-dur">TK 1907 · 3h 05m</div>
            <svg xmlns="http://www.w3.org/2000/svg" width="145" height="22" viewBox="0 0 145 22">
              <line x1="6" y1="11" x2="139" y2="11" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
              <circle cx="6" cy="11" r="3.5" fill="#c8102e"/>
              <circle cx="139" cy="11" r="3.5" fill="#0f172a"/>
              <polygon points="66,5 82,11 66,17 70,11" fill="#c8102e"/>
            </svg>
          </div>
          <div style="text-align: right;">
            <div class="airport-code">ZRH</div>
            <div class="airport-city">Zürich Airport</div>
          </div>
        </div>

        <div class="info-grid">
          <div class="kv">
            <label>Passenger Name</label>
            <div class="val">AKIN / İLYAS</div>
          </div>
          <div class="kv">
            <label>Boarding Time</label>
            <div class="val">08:45 TRT</div>
          </div>
          <div class="kv">
            <label>Gate</label>
            <div class="val hot">B18</div>
          </div>
          <div class="kv">
            <label>Seat</label>
            <div class="val hot">04A</div>
          </div>
        </div>

        <div class="barcode-row">
          <div>
            ${TICKET_BARCODE}
            <div class="barcode-num">M1AKIN/ILYAS  EKBT84Z ISTZRH TK 1907 361J004A0012</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 7pt; color: #64748b; text-transform: uppercase;">Group</div>
            <div style="font-family: 'IBM Plex Mono', monospace; font-size: 16pt; font-weight: 700; color: #c8102e;">01</div>
          </div>
        </div>
      </div>
    </div>

    <div class="pass-stub">
      <div class="stub-head">GATE STUB · TEAR HERE</div>
      <div class="stub-body">
        <div class="stub-pair">
          <div class="kv"><label>Flight</label><div class="val">TK 1907</div></div>
          <div class="kv"><label>Route</label><div class="val">IST→ZRH</div></div>
        </div>
        <div class="stub-pair">
          <div class="kv"><label>Gate</label><div class="val hot">B18</div></div>
          <div class="kv"><label>Seat</label><div class="val hot">04A</div></div>
        </div>
        <div class="stub-pair">
          <div class="kv"><label>Date</label><div class="val">28 DEC</div></div>
          <div class="kv"><label>Seq</label><div class="val">0012</div></div>
        </div>
        <div class="stub-qr">
          ${TICKET_QR}
        </div>
      </div>
    </div>
  </div>

  <div class="tear-hint">
    <span class="tear-line"></span>
    <span>DETACH ALONG PERFORATION</span>
    <span class="tear-line"></span>
  </div>

  <!-- Ticket 2: Dark Obsidian Systems Conference VIP Pass -->
  <div class="vip-ticket">
    <div class="vip-main">
      <div class="vip-kicker">SYSTEMS &amp; WEBASSEMBLY SUMMIT · İSTANBUL</div>
      <div class="vip-title">BLOODCONF 2026</div>
      <p class="vip-sub">Lütfi Kırdar Kongre Merkezi · Harbiye / Şişli, İstanbul · 29–30 Aralık 2026</p>
      <div class="vip-badges">
        <span class="vbadge">SPEAKER · ALL ACCESS</span>
        <span class="vbadge em">✓ VERIFIED CREDENTIAL</span>
      </div>
      <div class="vip-grid">
        <div>
          <label>Attendee</label>
          <div class="val">İlyas Akın</div>
        </div>
        <div>
          <label>Main Hall</label>
          <div class="val">Hall A · Row 1</div>
        </div>
        <div>
          <label>Pass ID</label>
          <div class="val">#BC26-0001</div>
        </div>
      </div>
    </div>
    <div class="vip-stub">
      <div style="font-family: 'IBM Plex Mono', monospace; font-size: 7.2pt; color: #ff5b6e; letter-spacing: 0.1em; margin-bottom: 8pt;">SCAN AT ENTRY</div>
      <div style="display: inline-block; padding: 5pt; border: 1pt solid #4c131d; border-radius: 6pt; background-color: #140c10;">
        ${CONF_QR}
      </div>
      <div style="font-family: 'IBM Plex Mono', monospace; font-size: 7pt; color: #9ca3af; margin-top: 7pt;">VIP · KEYNOTE TRACK</div>
      <div style="font-family: 'IBM Plex Mono', monospace; font-size: 8.5pt; font-weight: 700; color: #ffffff; margin-top: 2pt;">GATE 02 · 09:00</div>
    </div>
  </div>
</body>
</html>`;

// ============================================================================
// PRESET 5 — Technical Paper / API Specification (TOC #anchors, Code, Bookmarks)
// ============================================================================
const PRESET_SPEC_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>bloodpdf v1.0.0 — Architecture &amp; Zero-Import Wasm ABI Specification</title>
  <meta name="author" content="İlyas Akın" />
  <style>
    :root {
      --crimson: #c8102e;
      --ink: #0f172a;
      --muted: #475569;
      --line: #e2e8f0;
      --code-bg: #0f1117;
      --code-fg: #f1f5f9;
    }
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
      @top-left {
        content: "bloodpdf v1.0.0 — Architecture & Wasm ABI Specification";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.2pt;
        color: #64748b;
      }
      @top-right {
        content: "RFC-BPDF-001";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.2pt;
        font-weight: 700;
        color: #c8102e;
      }
      @bottom-left {
        content: "https://ilyasakin.dev/bloodpdf/ · MIT License";
        font-family: "IBM Plex Sans", sans-serif;
        font-size: 7.2pt;
        color: #64748b;
      }
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.5pt;
        font-weight: 700;
        color: #0f172a;
      }
    }
    @page :first {
      @top-left { content: ""; }
      @top-right { content: ""; }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", sans-serif;
      font-size: 9.2pt;
      line-height: 1.52;
      color: var(--ink);
    }
    .paper-head {
      border-bottom: 2pt solid var(--crimson);
      padding-bottom: 11pt;
      margin-bottom: 14pt;
    }
    .doc-tag {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: var(--crimson);
      text-transform: uppercase;
      margin-bottom: 4pt;
    }
    .paper-title {
      font-size: 19pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0 0 5pt 0;
      color: var(--ink);
    }
    .paper-meta {
      font-size: 8.2pt;
      color: var(--muted);
    }
    .paper-meta a {
      color: var(--crimson);
      text-decoration: underline;
    }
    .toc-box {
      background-color: #f8fafc;
      border: 1pt solid var(--line);
      border-radius: 6pt;
      padding: 11pt 14pt;
      margin-bottom: 14pt;
    }
    .toc-title {
      font-family: "IBM Plex Mono", monospace;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--ink);
      margin: 0 0 6pt 0;
    }
    .toc-list {
      margin: 0;
      padding-left: 14pt;
    }
    .toc-list li {
      margin-bottom: 3pt;
      font-size: 8.6pt;
    }
    .toc-list a {
      color: #0f172a;
      text-decoration: none;
      font-weight: 700;
    }
    .toc-sub {
      color: var(--muted);
      font-weight: 400;
      font-size: 8pt;
    }
    h1 {
      font-size: 13pt;
      font-weight: 700;
      color: var(--ink);
      margin: 16pt 0 7pt 0;
      padding-bottom: 3pt;
      border-bottom: 1pt solid var(--line);
    }
    h2 {
      font-size: 10.5pt;
      font-weight: 700;
      color: #1e293b;
      margin: 12pt 0 5pt 0;
    }
    h3 {
      font-size: 9.2pt;
      font-weight: 700;
      color: var(--crimson);
      margin: 9pt 0 4pt 0;
    }
    p { margin: 0 0 7pt 0; color: #334155; }
    a { color: var(--crimson); }
    code {
      font-family: "IBM Plex Mono", monospace;
      font-size: 8.1pt;
      background-color: #f1f5f9;
      padding: 1pt 4pt;
      border-radius: 3pt;
      color: #9f1239;
    }
    pre {
      background-color: var(--code-bg);
      color: var(--code-fg);
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.8pt;
      line-height: 1.48;
      padding: 10pt 12pt;
      border-radius: 6pt;
      border-left: 3pt solid var(--crimson);
      margin: 8pt 0 11pt 0;
      white-space: pre-wrap;
      break-inside: avoid;
    }
    pre code {
      background-color: transparent;
      color: inherit;
      padding: 0;
    }
    .callout {
      padding: 9pt 12pt;
      border-radius: 5pt;
      margin: 9pt 0 11pt 0;
      font-size: 8.4pt;
      break-inside: avoid;
    }
    .callout-sec {
      background-color: #fef2f2;
      border: 0.8pt solid #fecaca;
      border-left: 3.2pt solid var(--crimson);
      color: #7f1d1d;
    }
    .callout-det {
      background-color: #ecfdf5;
      border: 0.8pt solid #a7f3d0;
      border-left: 3.2pt solid #059669;
      color: #064e3b;
    }
    .callout-title {
      font-weight: 700;
      margin-bottom: 2pt;
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.8pt;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    table.abi {
      width: 100%;
      border-collapse: collapse;
      margin: 8pt 0 12pt 0;
      font-size: 8.1pt;
    }
    table.abi thead th {
      background-color: #0f172a;
      color: #ffffff;
      padding: 6pt 8pt;
      text-align: left;
      font-size: 7.4pt;
      text-transform: uppercase;
    }
    table.abi tbody td {
      padding: 5.5pt 8pt;
      border-bottom: 0.7pt solid var(--line);
      vertical-align: top;
    }
    .diagram-box {
      border: 1pt solid var(--line);
      border-radius: 6pt;
      padding: 10pt;
      background-color: #ffffff;
      text-align: center;
      margin: 10pt 0 12pt 0;
      break-inside: avoid;
    }
    .page-break { break-before: page; }
  </style>
</head>
<body>
  <div class="paper-head">
    <div class="doc-tag">TECHNICAL SPECIFICATION · RFC-BPDF-001 · VERSION 1.0.0</div>
    <div class="paper-title">bloodpdf: Pure-Blood Zero-Import HTML/CSS to PDF Engine</div>
    <div class="paper-meta">
      Author: <strong>İlyas Akın</strong> · Live Studio:
      <a href="https://ilyasakin.dev/bloodpdf/">https://ilyasakin.dev/bloodpdf/</a> · Source:
      <a href="https://github.com/ilyasakin/bloodpdf">github.com/ilyasakin/bloodpdf</a>
    </div>
  </div>

  <div class="toc-box">
    <div class="toc-title">Table of Contents (Clickable Internal PDF Links)</div>
    <ol class="toc-list">
      <li><a href="#sec-overview">Overview &amp; Motivation</a> <span class="toc-sub">— Why replace Headless Chrome for document generation</span></li>
      <li><a href="#sec-security">Capability Security Model (caps: [])</a> <span class="toc-sub">— Compile-time SSRF &amp; LFI impossibility</span></li>
      <li><a href="#sec-pipeline">Pure-Blood Compilation Pipeline</a> <span class="toc-sub">— HTML5 → CSS3 → Layout → Pagination → PDF 1.7</span></li>
      <li><a href="#sec-wasm-abi">Zero-Import WebAssembly ABI</a> <span class="toc-sub">— Linear memory contract &amp; Edge Worker integration</span></li>
      <li><a href="#sec-typography">TrueType UTF-8 Subsetting &amp; /ToUnicode</a> <span class="toc-sub">— Full Unicode copy-paste fidelity</span></li>
    </ol>
  </div>

  <h1 id="sec-overview">1. Overview &amp; Motivation</h1>
  <p>Production SaaS teams overwhelmingly generate invoices, regulatory reports, and tickets by spinning up 400 MB+ Headless Chromium containers. This introduces multi-hundred-millisecond cold starts, high memory overhead, non-deterministic PDF streams, and severe Server-Side Request Forgery (SSRF) risks whenever user-supplied HTML is rendered.</p>
  <p><code>bloodpdf</code> solves all four problems from a single pure-Blood codebase: it compiles to both a sub-megabyte native CLI binary and a <strong>zero-import WebAssembly module</strong> that runs identically in browsers, Node.js, and Cloudflare Workers.</p>

  <h1 id="sec-security">2. Capability Security Model (caps: [])</h1>
  <div class="callout callout-sec">
    <div class="callout-title">Security Invariant — SSRF-Impossible by Construction</div>
    Both <code>core/package.blood</code> and <code>wasm/package.blood</code> declare <code>caps: []</code> with zero <code>unsafe</code> blocks. The Blood compiler mathematically prevents any network socket, DNS lookup, filesystem read, subprocess spawn, or ambient clock access anywhere in the rendering engine.
  </div>
  <p>When compiled to WebAssembly, <code>WebAssembly.Module.imports(mod).length === 0</code> holds strictly. Even malicious HTML containing <code>&lt;img src="http://169.254.169.254/latest/meta-data/"&gt;</code> or <code>&lt;link href="file:///etc/passwd"&gt;</code> cannot perform I/O because no host import exists to invoke.</p>

  <pre><code>// core/package.blood — enforced at compile time by Blood 0.0.23
package bloodpdf {
  version: "1.0.0",
  caps: [],        // ZERO host capabilities: no Fs, no Net, no Env, no Clock
}</code></pre>

  <div class="page-break"></div>
  <h1 id="sec-pipeline">3. Pure-Blood Compilation Pipeline</h1>
  <p>Every document flows through six deterministic, pure in-memory stages without invoking any C library (no FreeType, no HarfBuzz, no zlib, no Skia):</p>

  <div class="diagram-box">
    <svg xmlns="http://www.w3.org/2000/svg" width="465" height="92" viewBox="0 0 465 92">
      <rect x="4"   y="22" width="76" height="44" rx="6" fill="#0f172a"/>
      <rect x="98"  y="22" width="76" height="44" rx="6" fill="#1e293b"/>
      <rect x="192" y="22" width="80" height="44" rx="6" fill="#7f1d1d"/>
      <rect x="290" y="22" width="76" height="44" rx="6" fill="#c8102e"/>
      <rect x="384" y="22" width="76" height="44" rx="6" fill="#047857"/>
      <text x="42"  y="41" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">HTML5</text>
      <text x="42"  y="54" font-size="6.8" fill="#cbd5e1" text-anchor="middle">Tokenizer/DOM</text>
      <text x="136" y="41" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">CSS3</text>
      <text x="136" y="54" font-size="6.8" fill="#cbd5e1" text-anchor="middle">Cascade/@page</text>
      <text x="232" y="41" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Layout</text>
      <text x="232" y="54" font-size="6.8" fill="#fecdd3" text-anchor="middle">Flex/Grid/Table</text>
      <text x="328" y="41" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Paginate</text>
      <text x="328" y="54" font-size="6.8" fill="#ffe4e6" text-anchor="middle">thead/Counters</text>
      <text x="422" y="41" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">PDF 1.7</text>
      <text x="422" y="54" font-size="6.8" fill="#d1fae5" text-anchor="middle">Flate/TTF/XRef</text>
      <line x1="80" y1="44" x2="96" y2="44" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="93,40 98,44 93,48" fill="#64748b"/>
      <line x1="174" y1="44" x2="190" y2="44" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="187,40 192,44 187,48" fill="#64748b"/>
      <line x1="272" y1="44" x2="288" y2="44" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="285,40 290,44 285,48" fill="#64748b"/>
      <line x1="366" y1="44" x2="382" y2="44" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="379,40 384,44 379,48" fill="#64748b"/>
    </svg>
  </div>

  <h2>3.1 Supported Layout &amp; Media Subsystems</h2>
  <table class="abi">
    <thead>
      <tr>
        <th style="width: 23%;">Module</th>
        <th style="width: 17%;">Capabilities</th>
        <th style="width: 60%;">Core Responsibilities</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>html.blood</code> / <code>css.blood</code></td>
        <td><code>caps: []</code></td>
        <td>Tolerant HTML5 tree builder, SVG case preservation, CSS3 specificity cascade, <code>var()</code>, <code>calc()</code>, <code>@page</code> margin boxes.</td>
      </tr>
      <tr>
        <td><code>font.blood</code> / <code>text.blood</code></td>
        <td><code>caps: []</code></td>
        <td>TrueType SFNT parser &amp; glyph subsetter, Type0/CIDFontType2 <code>/ToUnicode</code> CMap, UTF-8 wrapping &amp; justification.</td>
      </tr>
      <tr>
        <td><code>image.blood</code> / <code>svg.blood</code></td>
        <td><code>caps: []</code></td>
        <td>Pure-Blood PNG decoder (all 5 scanline filters + alpha SMask), JPEG SOF passthrough, crisp inline SVG vector paths.</td>
      </tr>
      <tr>
        <td><code>layout.blood</code> / <code>paginate.blood</code></td>
        <td><code>caps: []</code></td>
        <td>Block, Inline, Flexbox, CSS Grid, auto-sized Tables, repeating <code>&lt;thead&gt;</code>, bookmarks, clickable <code>#anchor</code> &amp; URI links.</td>
      </tr>
    </tbody>
  </table>

  <h1 id="sec-wasm-abi">4. Zero-Import WebAssembly ABI</h1>
  <p>The Wasm module exposes a minimal linear-memory interface with zero imports, allowing instant instantiation inside Cloudflare Workers, Deno Deploy, Node.js 20+, and browsers:</p>

  <pre><code>import { createEngine } from 'bloodpdf';

const engine = await createEngine(); // 0 Wasm host imports verified at load
const pdfBytes = engine.render(html, {
  pageSize: 'A4',
  landscape: false,
  fonts: [
    { family: 'IBM Plex Sans', weight: 400, data: plexRegularTtf },
    { family: 'IBM Plex Sans', weight: 700, data: plexBoldTtf },
  ],
});</code></pre>

  <div class="page-break"></div>
  <h1 id="sec-typography">5. TrueType UTF-8 Subsetting &amp; /ToUnicode</h1>
  <p>Standard 14 PDF fonts only encode WinAnsi (CP1252) glyphs and cannot represent Turkish characters (<code>ğüşiöçĞÜŞİÖÇ</code>) or the Turkish Lira sign (<code>₺</code>). To deliver compact, universally copy-pasteable UTF-8 PDFs, <code>bloodpdf</code> parses TrueType SFNT tables directly in pure Blood and emits an embedded <code>Type0 / CIDFontType2</code> font with:</p>
  <ul>
    <li><strong>Minimal glyph subsetting:</strong> Only glyphs referenced by the document (plus <code>.notdef</code> and recursive composite components) are packed into <code>/FontFile2</code>.</li>
    <li><strong>FlateDecode compression:</strong> Every font stream and page content stream is compressed with pure-Blood RFC 1951 DEFLATE.</li>
    <li><strong>Exact <code>/ToUnicode</code> CMap:</strong> Maps every 16-bit glyph ID back to its exact Unicode scalar value so macOS Preview, Chrome PDF, Adobe Reader, and <code>pdftotext</code> copy-paste UTF-8 flawlessly.</li>
  </ul>

  <div class="callout callout-det">
    <div class="callout-title">Determinism Guarantee</div>
    Because <code>core/</code> has no clock or PRNG capabilities, rendering the same HTML + CSS + fonts on macOS ARM64, Linux x86_64, or Browser WebAssembly produces <strong>100% byte-for-byte identical SHA-256 PDFs</strong>.
  </div>

  <h3>5.1 External References</h3>
  <p>Explore the interactive studio at <a href="https://ilyasakin.dev/bloodpdf/">https://ilyasakin.dev/bloodpdf/</a> or inspect the source code and verification suite at <a href="https://github.com/ilyasakin/bloodpdf">https://github.com/ilyasakin/bloodpdf</a>. Return to <a href="#sec-overview">Section 1 (Overview)</a> via this internal PDF link.</p>
</body>
</html>`;

// ============================================================================
// PRESET 6 — 50+ Page Table Stress Test Generator
// ============================================================================
export function generateStress50Html(rowCount = 2150) {
  const regions = ['IST-TR', 'FRA-DE', 'NYC-US', 'TYO-JP', 'LON-UK', 'ZRH-CH', 'SGP-SG', 'AMS-NL'];
  const services = [
    'Wasm PDF Render',
    'e-Fatura Sign',
    'Ledger Export',
    'Report Batch',
    'Ticket Issue',
    'Spec Compile',
  ];
  const statuses = ['SETTLED', 'VERIFIED', 'CLEARED', 'AUDITED'];
  const currencies = ['₺', '€', '$'];

  const chunks = new Array(rowCount + 2);
  chunks[0] = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>bloodpdf 50-Page Table Stress Benchmark (${rowCount} Rows)</title>
  <meta name="author" content="bloodpdf Benchmark Suite" />
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 12mm 15mm 12mm;
      @top-left {
        content: "BLOODPDF · 50-PAGE TABLE STRESS TEST (${rowCount} ROWS)";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7pt;
        color: #64748b;
      }
      @top-right {
        content: "CAPS: [] · ZERO-IMPORT WASM";
        font-family: "IBM Plex Mono", monospace;
        font-size: 7pt;
        font-weight: 700;
        color: #c8102e;
      }
      @bottom-left {
        content: "Repeating <thead> Pagination Benchmark · Deterministic PDF 1.7";
        font-family: "IBM Plex Sans", sans-serif;
        font-size: 7pt;
        color: #64748b;
      }
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: "IBM Plex Mono", monospace;
        font-size: 7.2pt;
        font-weight: 700;
        color: #0f172a;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", sans-serif;
      font-size: 7.8pt;
      line-height: 1.28;
      color: #0f172a;
    }
    .banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 9pt 12pt;
      background-color: #111827;
      color: #ffffff;
      border-radius: 5pt;
      border-left: 4pt solid #e5192e;
      margin-bottom: 9pt;
    }
    .banner h1 {
      margin: 0;
      font-size: 11.5pt;
      font-weight: 700;
      color: #ffffff;
    }
    .banner .meta {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.5pt;
      color: #fda4af;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead th {
      background-color: #1e293b;
      color: #ffffff;
      font-family: "IBM Plex Mono", monospace;
      font-size: 6.9pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 5pt 5.5pt;
      text-align: left;
      border-bottom: 1.2pt solid #c8102e;
    }
    thead th.num { text-align: right; }
    tbody td {
      padding: 3.4pt 5.5pt;
      border-bottom: 0.5pt solid #e2e8f0;
      font-size: 7.3pt;
    }
    tbody tr:nth-child(even) td {
      background-color: #f8fafc;
    }
    td.mono {
      font-family: "IBM Plex Mono", monospace;
      white-space: nowrap;
    }
    td.num {
      text-align: right;
      font-family: "IBM Plex Mono", monospace;
      white-space: nowrap;
    }
    .ok {
      color: #047857;
      font-family: "IBM Plex Mono", monospace;
      font-weight: 700;
      font-size: 6.7pt;
    }
  </style>
</head>
<body>
  <div class="banner">
    <h1>Multi-Page Transaction Ledger — 50+ Page Stress Test</h1>
    <div class="meta">${rowCount} ROWS · REPEATING &lt;thead&gt; · SUB-50ms TARGET</div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 11%;">TX ID</th>
        <th style="width: 10%;">Region</th>
        <th style="width: 18%;">Workload</th>
        <th style="width: 18%;">Timestamp</th>
        <th class="num" style="width: 9%;">Docs</th>
        <th class="num" style="width: 11%;">Latency</th>
        <th class="num" style="width: 13%;">Amount</th>
        <th style="width: 10%;">Status</th>
      </tr>
    </thead>
    <tbody>`;

  for (let i = 1; i <= rowCount; i++) {
    const reg = regions[i % regions.length];
    const svc = services[i % services.length];
    const st = statuses[i % statuses.length];
    const cur = currencies[i % currencies.length];
    const docs = 12 + ((i * 37) % 480);
    const ms = (1.4 + ((i * 13) % 75) / 10).toFixed(1);
    const amt = (48.5 + ((i * 197) % 9400) / 10).toFixed(2);
    const day = String(1 + (i % 28)).padStart(2, '0');
    const hr = String(i % 24).padStart(2, '0');
    const mn = String((i * 7) % 60).padStart(2, '0');
    chunks[i] = `<tr><td class="mono">TX-${String(i).padStart(5, '0')}</td><td class="mono">${reg}</td><td>${svc}</td><td class="mono">2026-12-${day} ${hr}:${mn}</td><td class="num">${docs}</td><td class="num">${ms} ms</td><td class="num">${cur}${amt}</td><td class="ok">${st}</td></tr>`;
  }

  chunks[rowCount + 1] = `</tbody></table></body></html>`;
  return chunks.join('\n');
}

export const PRESETS = [
  {
    id: 'invoice',
    index: 1,
    name: 'SaaS Invoice',
    shortName: 'SaaS Invoice',
    tag: 'TR UTF-8 · SVG QR',
    description: 'Turkish e-Fatura (ğüşiöçĞÜŞİÖÇ, ₺, €) with inline SVG logo, itemized KDV table & vector QR code.',
    pageSize: 'A4',
    landscape: false,
    html: PRESET_INVOICE_HTML,
  },
  {
    id: 'report',
    index: 2,
    name: 'Executive Financial Report',
    shortName: 'Exec Report',
    tag: '3–4p · Charts · thead',
    description: 'Multi-page board report with SVG bar & line charts, repeating <thead>, @page counters & PDF bookmarks.',
    pageSize: 'A4',
    landscape: false,
    html: buildExecutiveReportHtml(),
  },
  {
    id: 'resume',
    index: 3,
    name: 'Modern 2-Column CV',
    shortName: '2-Col Resume',
    tag: 'CSS Grid · Flexbox',
    description: 'Two-column executive resume using CSS Grid, Flexbox skill pills, rounded SVG monogram & border accents.',
    pageSize: 'A4',
    landscape: false,
    html: PRESET_RESUME_HTML,
  },
  {
    id: 'ticket',
    index: 4,
    name: 'Boarding Pass & Ticket',
    shortName: 'Boarding Pass',
    tag: 'Tear Line · Barcode',
    description: 'Flexbox boarding pass & VIP summit pass with dashed perforation line, vector barcode & 2D QR codes.',
    pageSize: 'A4',
    landscape: false,
    html: PRESET_TICKET_HTML,
  },
  {
    id: 'spec',
    index: 5,
    name: 'Technical Paper / Spec',
    shortName: 'API Spec',
    tag: 'TOC Links · Outlines',
    description: 'Architecture spec with clickable #anchor TOC, external URI links, monospace code blocks & SVG pipeline.',
    pageSize: 'A4',
    landscape: false,
    html: PRESET_SPEC_HTML,
  },
  {
    id: 'stress50',
    index: 6,
    name: '50-Page Table Stress Test',
    shortName: '50p Stress',
    tag: '50+ Pages · Sub-50ms',
    description: '2,150-row multi-column ledger benchmarking repeating <thead> & @page counters live in WebAssembly.',
    pageSize: 'A4',
    landscape: false,
    get html() {
      if (!this._cached) this._cached = generateStress50Html(2150);
      return this._cached;
    },
  },
];

export function getPresetById(id) {
  return PRESETS.find((p) => p.id === id) || PRESETS[0];
}
