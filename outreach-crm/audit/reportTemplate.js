function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CATEGORY_LABELS = {
  mobile_ux: { label: 'Mobilni UX', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  checkout_cro: { label: 'Checkout & Konverzija', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  cod_risk: { label: 'Pouzeće & Dostava', color: '#d97706', bg: '#fffbeb', border: '#fde68a' }
};

function renderShareableReportHtml({ store, audit, staticAssets = false }) {
  const analysis = audit.analysis || {};
  const screenshots = audit.screenshots || {};
  const strengths = Array.isArray(analysis.strengths) ? analysis.strengths : [];
  const findings = Array.isArray(analysis.findings) ? analysis.findings : [];
  const dateStr = new Date(audit.updated_at || audit.created_at || Date.now())
    .toLocaleDateString('sr-RS', { day: 'numeric', month: 'long', year: 'numeric' });

  const renderImg = (key, caption) => {
    if (!key || !screenshots[key]) return '';
    const src = staticAssets
      ? `./${esc(key)}.png`
      : `/audit-assets/${esc(screenshots[key])}`;
    return `
      <figure class="shot">
        <img src="${src}" alt="${esc(caption)}" loading="lazy" />
        <figcaption>${esc(caption)}</figcaption>
      </figure>
    `;
  };

  const strengthsHtml = strengths.length ? `
    <section class="card strengths">
      <div class="section-kicker">01 · Šta već radite odlično</div>
      <div class="strength-list">
        ${strengths.map(s => `
          <div class="strength-item">
            <div class="check">✓</div>
            <div>
              <strong>${esc(s.title_sr)}</strong>
              <p>${esc(s.detail_sr)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  ` : '';

  const findingsHtml = findings.map((f, idx) => {
    const cat = CATEGORY_LABELS[f.category] || CATEGORY_LABELS.checkout_cro;
    const shotHtml = f.screenshot_key && screenshots[f.screenshot_key]
      ? renderImg(f.screenshot_key, f.screenshot_key === 'mobile_checkout' ? 'Snimak sa mobilnog checkout-a (390px)' :
        f.screenshot_key === 'desktop_checkout' ? 'Snimak sa desktop checkout-a' :
        f.screenshot_key === 'mobile_product' ? 'Snimak sa mobilne stranice proizvoda' : 'Snimak sa mobilne početne stranice')
      : '';

    return `
      <article class="card finding ${shotHtml ? 'has-shot' : ''}">
        <div class="finding-body">
          <div class="finding-meta">
            <span class="num">0${idx + 1}</span>
            <span class="pill" style="color:${cat.color};background:${cat.bg};border-color:${cat.border}">${esc(cat.label)}</span>
            ${f.severity === 'high' ? '<span class="pill high">Prioritet</span>' : ''}
          </div>
          <h2>${esc(f.title_sr)}</h2>
          <p class="lead">${esc(f.detail_sr)}</p>

          ${f.evidence ? `
            <div class="box evidence">
              <div class="box-label">Šta je primećeno na sajtu</div>
              <p>${esc(f.evidence)}</p>
            </div>
          ` : ''}

          <div class="two-col">
            <div class="box impact">
              <div class="box-label">Uticaj na prodaju / trošak</div>
              <p>${esc(f.business_impact_sr)}</p>
            </div>
            <div class="box fix">
              <div class="box-label">Brzo rešenje</div>
              <p>${esc(f.quick_fix_sr)}</p>
            </div>
          </div>
        </div>
        ${shotHtml ? `<div class="finding-shot">${shotHtml}</div>` : ''}
      </article>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="sr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Kratak pregled checkout-a · ${esc(store.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #f8fafc;
      --card: #ffffff;
      --ink: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
      --accent: #0f766e;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }
    .topbar {
      background: #fff;
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .topbar-inner {
      max-width: 960px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand { font-size: 13px; color: var(--muted); font-weight: 500; }
    .brand strong { color: var(--ink); }
    .print-btn {
      background: var(--ink);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .print-btn:hover { background: #1e293b; }
    .wrap {
      max-width: 960px;
      margin: 28px auto 64px;
      padding: 0 20px;
    }
    .hero {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 28px 30px;
      margin-bottom: 20px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
      margin-bottom: 8px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 26px;
      line-height: 1.25;
      letter-spacing: -0.02em;
    }
    .hero-sub {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }
    .meta-row {
      margin-top: 16px;
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 12px;
      color: var(--muted);
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .meta-row a { color: var(--accent); text-decoration: none; font-weight: 500; }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px 26px;
      margin-bottom: 18px;
    }
    .section-kicker {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #059669;
      margin-bottom: 14px;
    }
    .strength-list { display: grid; gap: 12px; }
    .strength-item { display: flex; gap: 12px; align-items: flex-start; }
    .strength-item .check {
      width: 22px; height: 22px; border-radius: 999px;
      background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; flex-shrink: 0; margin-top: 2px;
    }
    .strength-item strong { display: block; font-size: 14px; margin-bottom: 2px; }
    .strength-item p { margin: 0; font-size: 13.5px; color: var(--muted); }

    .finding.has-shot {
      display: grid;
      grid-template-columns: 1.45fr 0.85fr;
      gap: 24px;
      align-items: start;
    }
    .finding-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
    .num { font-size: 12px; font-weight: 800; color: #94a3b8; font-variant-numeric: tabular-nums; }
    .pill {
      font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 999px; border: 1px solid;
    }
    .pill.high { color: #b91c1c; background: #fef2f2; border-color: #fecaca; }
    .finding h2 { margin: 0 0 8px; font-size: 18px; line-height: 1.3; letter-spacing: -0.01em; }
    .finding .lead { margin: 0 0 14px; font-size: 14px; color: #334155; }
    .box {
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 13px;
      margin-bottom: 10px;
    }
    .box p { margin: 4px 0 0; color: #334155; }
    .box-label {
      font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
    }
    .box.evidence { background: #f8fafc; border: 1px solid #e2e8f0; }
    .box.evidence .box-label { color: #475569; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .box.impact { background: #fffbeb; border: 1px solid #fde68a; margin-bottom: 0; }
    .box.impact .box-label { color: #b45309; }
    .box.fix { background: #f0fdf4; border: 1px solid #bbf7d0; margin-bottom: 0; }
    .box.fix .box-label { color: #15803d; }

    .shot { margin: 0; }
    .shot img {
      width: 100%;
      border-radius: 12px;
      border: 1px solid var(--border);
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
      display: block;
    }
    .shot figcaption {
      margin-top: 8px;
      font-size: 11.5px;
      color: var(--muted);
      text-align: center;
    }

    .footer {
      margin-top: 26px;
      padding: 20px 24px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 14px;
      font-size: 13.5px;
      color: var(--muted);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .footer strong { color: var(--ink); }

    @media (max-width: 780px) {
      .finding.has-shot { grid-template-columns: 1fr; }
      .two-col { grid-template-columns: 1fr; }
      .hero, .card { padding: 18px; }
    }
    @media print {
      .topbar { display: none; }
      body { background: #fff; }
      .wrap { margin: 0; padding: 0; max-width: 100%; }
      .card, .hero, .footer { break-inside: avoid; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="topbar-inner">
      <div class="brand">Lična beleška za <strong>${esc(store.name)}</strong></div>
      <button class="print-btn" onclick="window.print()">Sačuvaj kao PDF / Štampaj</button>
    </div>
  </div>

  <main class="wrap">
    <header class="hero">
      <div class="eyebrow">Kratak pregled mobilnog iskustva i checkout-a</div>
      <h1>${esc(store.name)}</h1>
      <p class="hero-sub">
        Prošao sam kroz vaš sajt sa mobilnog telefona kao običan kupac, od izbora proizvoda do koraka za naručivanje. Ispod su kratke beleške koje mogu odmah da pomognu oko konverzije i isporuke.
      </p>
      <div class="meta-row">
        <span>Sajt: <a href="${esc(store.website)}" target="_blank" rel="noopener">${esc(store.website)}</a></span>
        <span>Datum pregleda: <strong>${esc(dateStr)}</strong></span>
        <span>Vreme čitanja: <strong>~1 minut</strong></span>
      </div>
    </header>

    ${strengthsHtml}
    ${findingsHtml}

    <footer class="footer">
      <div>
        Pripremio <strong>Atil Bilge Orum</strong> · <a href="https://potvrdio.online" target="_blank" rel="noopener" style="color:#0f766e;text-decoration:none;font-weight:600;">potvrdio.online</a> · Novi Sad<br />
        <span>Potpuno besplatna beleška, bez ikakve obaveze. Ako želite da pojasnim bilo koju tačku, slobodno odgovorite na mejl ili Viber.</span>
      </div>
      <div>
        <strong>+381 61 603 6556</strong>
      </div>
    </footer>
  </main>
</body>
</html>`;
}

module.exports = { renderShareableReportHtml };
