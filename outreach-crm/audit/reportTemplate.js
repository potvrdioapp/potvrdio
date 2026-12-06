function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CATEGORY_LABELS = {
  mobile_ux: {
    label: 'Mobilni UX',
    color: '#60a5fa',
    bg: 'rgba(59, 130, 246, 0.14)',
    border: 'rgba(59, 130, 246, 0.32)'
  },
  checkout_cro: {
    label: 'Checkout & Konverzija',
    color: '#c084fc',
    bg: 'rgba(168, 85, 247, 0.14)',
    border: 'rgba(168, 85, 247, 0.32)'
  },
  cod_risk: {
    label: 'Pouzeće & Dostava',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.32)'
  }
};

function renderShareableReportHtml({ store, audit, staticAssets = false }) {
  const analysis = audit.analysis || {};
  const screenshots = audit.screenshots || {};
  const strengths = Array.isArray(analysis.strengths) ? analysis.strengths : [];
  const findings = Array.isArray(analysis.findings) ? analysis.findings : [];
  const highCount = findings.filter(f => f.severity === 'high').length;
  const dateStr = new Date(audit.updated_at || audit.created_at || Date.now())
    .toLocaleDateString('sr-RS', { day: 'numeric', month: 'long', year: 'numeric' });
  const cleanDomain = String(store.website || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');

  const getImgSrc = (key) => {
    if (!key || !screenshots[key]) return '';
    return staticAssets ? `./${esc(key)}.png` : `/audit-assets/${esc(screenshots[key])}`;
  };

  const getCaption = (key) => {
    if (key === 'mobile_checkout') return 'Mobilni checkout (390px)';
    if (key === 'desktop_checkout') return 'Desktop checkout';
    if (key === 'mobile_product') return 'Mobilna stranica proizvoda (390px)';
    return 'Mobilna početna stranica (390px)';
  };

  const renderShotCard = (key) => {
    const src = getImgSrc(key);
    if (!src) return '';
    const isDesktop = key === 'desktop_checkout';
    const caption = getCaption(key);
    return `
      <figure class="device-frame ${isDesktop ? 'is-desktop' : 'is-mobile'}">
        <div class="device-bar">
          <span class="dots"><i></i><i></i><i></i></span>
          <span class="device-url">${esc(cleanDomain)}</span>
          <span class="zoom-hint">Uvećaj ↗</span>
        </div>
        <button type="button" class="shot-btn" data-zoom-src="${src}" data-zoom-caption="${esc(caption)}" aria-label="Uvećaj snimak">
          <img src="${src}" alt="${esc(caption)}" loading="lazy" />
        </button>
        <figcaption>${esc(caption)}</figcaption>
      </figure>
    `;
  };

  const strengthsHtml = strengths.length ? `
    <section class="card strengths-card">
      <div class="section-head">
        <span class="kicker emerald">✓ Šta već radite odlično</span>
      </div>
      <div class="strength-grid">
        ${strengths.map(s => `
          <div class="strength-item">
            <div class="strength-icon">✓</div>
            <div>
              <h3>${esc(s.title_sr)}</h3>
              <p>${esc(s.detail_sr)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  ` : '';

  const findingsHtml = findings.map((f, idx) => {
    const cat = CATEGORY_LABELS[f.category] || CATEGORY_LABELS.checkout_cro;
    const shotHtml = f.screenshot_key && screenshots[f.screenshot_key] ? renderShotCard(f.screenshot_key) : '';

    return `
      <article class="card finding-card ${shotHtml ? 'has-shot' : ''}">
        <div class="finding-main">
          <div class="finding-badges">
            <span class="num-badge">0${idx + 1}</span>
            <span class="pill" style="color:${cat.color};background:${cat.bg};border-color:${cat.border}">${esc(cat.label)}</span>
            ${f.severity === 'high' ? '<span class="pill pill-high">● Visok prioritet</span>' : '<span class="pill pill-med">Brzo poboljšanje</span>'}
          </div>

          <h2>${esc(f.title_sr)}</h2>
          <p class="finding-desc">${esc(f.detail_sr)}</p>

          ${f.evidence ? `
            <div class="evidence-strip">
              <span class="ev-label">ŠTA JE PRIMEĆENO NA SAJTU</span>
              <span class="ev-text">${esc(f.evidence)}</span>
            </div>
          ` : ''}

          <div class="detail-grid">
            <div class="mini-box impact-box">
              <div class="mini-label">Uticaj na prodaju / trošak</div>
              <p>${esc(f.business_impact_sr)}</p>
            </div>
            <div class="mini-box fix-box">
              <div class="mini-label">Preporučeno rešenje</div>
              <p>${esc(f.quick_fix_sr)}</p>
            </div>
          </div>
        </div>
        ${shotHtml ? `<div class="finding-media">${shotHtml}</div>` : ''}
      </article>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="sr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Kratak pregled mobilnog checkout-a · ${esc(store.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090d16;
      --card: #111827;
      --card-2: #0d1322;
      --border: #1f2937;
      --border-strong: #2d3a4f;
      --ink: #f8fafc;
      --muted: #94a3b8;
      --soft: #cbd5e1;
      --brand: #6366f1;
      --amber: #f59e0b;
      --emerald: #10b981;
      --rose: #f43f5e;
    }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background:
        radial-gradient(900px 420px at 18% -10%, rgba(99, 102, 241, 0.16), transparent 60%),
        radial-gradient(700px 380px at 88% 0%, rgba(245, 158, 11, 0.11), transparent 55%),
        var(--bg);
      color: var(--ink);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
    }

    /* TOP BAR */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(9, 13, 22, 0.82);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1060px;
      margin: 0 auto;
      padding: 13px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand-lockup {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .brand-badge {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: linear-gradient(135deg, #4f46e5, #818cf8);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 14px;
      color: #fff;
      box-shadow: 0 6px 18px rgba(99, 102, 241, 0.35);
      flex-shrink: 0;
    }
    .brand-text {
      font-size: 13px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .brand-text strong { color: var(--ink); font-weight: 700; }
    .top-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .btn-pdf {
      background: rgba(255, 255, 255, 0.06);
      color: #e2e8f0;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      padding: 7px 13px;
      font-size: 12px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-pdf:hover { background: rgba(99, 102, 241, 0.2); border-color: rgba(99, 102, 241, 0.5); color: #fff; }

    /* MAIN CONTAINER */
    .wrap {
      max-width: 1060px;
      margin: 28px auto 72px;
      padding: 0 20px;
    }

    /* HERO */
    .hero {
      position: relative;
      background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(13, 19, 34, 0.98));
      border: 1px solid var(--border-strong);
      border-radius: 20px;
      padding: 30px 32px;
      margin-bottom: 22px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
      overflow: hidden;
    }
    .hero::before {
      content: '';
      position: absolute;
      inset: 0 0 auto 0;
      height: 2px;
      background: linear-gradient(90deg, #6366f1, #f59e0b, #10b981);
      opacity: 0.9;
    }
    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.28);
      padding: 5px 11px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .hero h1 {
      margin: 0 0 10px;
      font-size: 30px;
      font-weight: 800;
      line-height: 1.2;
      letter-spacing: -0.025em;
      color: #fff;
    }
    .hero-sub {
      margin: 0;
      color: var(--soft);
      font-size: 14.5px;
      max-width: 720px;
    }

    .kpi-strip {
      margin-top: 22px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .kpi {
      background: rgba(9, 13, 22, 0.65);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 11px 14px;
    }
    .kpi-label {
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      font-weight: 600;
    }
    .kpi-val {
      margin-top: 3px;
      font-size: 13.5px;
      font-weight: 700;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .kpi-val a { color: #818cf8; text-decoration: none; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; }
    .kpi-val a:hover { text-decoration: underline; }

    /* CARDS */
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 26px 28px;
      margin-bottom: 20px;
      box-shadow: 0 14px 38px rgba(0, 0, 0, 0.28);
    }

    /* STRENGTHS */
    .strengths-card {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(17, 24, 39, 0.96) 55%);
      border-color: rgba(16, 185, 129, 0.28);
    }
    .kicker {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 14px;
    }
    .kicker.emerald { color: #34d399; }
    .strength-grid { display: grid; gap: 14px; }
    .strength-item { display: flex; gap: 13px; align-items: flex-start; }
    .strength-icon {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.16);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #34d399;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 800;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .strength-item h3 { margin: 0 0 3px; font-size: 14.5px; font-weight: 700; color: #fff; }
    .strength-item p { margin: 0; font-size: 13.5px; color: var(--soft); }

    /* FINDINGS */
    .finding-card.has-shot {
      display: grid;
      grid-template-columns: 1.4fr 0.85fr;
      gap: 28px;
      align-items: start;
    }
    .finding-badges {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }
    .num-badge {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      font-weight: 700;
      color: #94a3b8;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-strong);
      padding: 3px 8px;
      border-radius: 8px;
    }
    .pill {
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid;
    }
    .pill-high {
      color: #fda4af;
      background: rgba(244, 63, 94, 0.14);
      border-color: rgba(244, 63, 94, 0.32);
    }
    .pill-med {
      color: #cbd5e1;
      background: rgba(148, 163, 184, 0.12);
      border-color: rgba(148, 163, 184, 0.25);
    }
    .finding-card h2 {
      margin: 0 0 10px;
      font-size: 20px;
      font-weight: 800;
      line-height: 1.3;
      letter-spacing: -0.015em;
      color: #fff;
    }
    .finding-desc {
      margin: 0 0 16px;
      font-size: 14px;
      color: var(--soft);
    }
    .evidence-strip {
      background: rgba(9, 13, 22, 0.78);
      border: 1px solid var(--border);
      border-left: 3px solid var(--brand);
      border-radius: 10px;
      padding: 11px 14px;
      margin-bottom: 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .ev-label {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #818cf8;
    }
    .ev-text {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #e2e8f0;
      line-height: 1.5;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .mini-box {
      border-radius: 12px;
      padding: 13px 15px;
      border: 1px solid;
    }
    .mini-box p { margin: 5px 0 0; font-size: 13px; color: #e2e8f0; line-height: 1.5; }
    .mini-label {
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .impact-box {
      background: rgba(245, 158, 11, 0.08);
      border-color: rgba(245, 158, 11, 0.25);
    }
    .impact-box .mini-label { color: #fbbf24; }
    .fix-box {
      background: rgba(16, 185, 129, 0.08);
      border-color: rgba(16, 185, 129, 0.25);
    }
    .fix-box .mini-label { color: #34d399; }

    /* DEVICE MOCKUP FRAME */
    .device-frame {
      margin: 0;
      background: #0b101d;
      border: 1px solid var(--border-strong);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
    }
    .device-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: #151e31;
      border-bottom: 1px solid var(--border);
      font-size: 10.5px;
      color: var(--muted);
    }
    .dots { display: inline-flex; gap: 4px; }
    .dots i { width: 7px; height: 7px; border-radius: 999px; background: #334155; display: block; }
    .device-url {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      color: #94a3b8;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .zoom-hint {
      font-size: 10px;
      font-weight: 600;
      color: #818cf8;
      white-space: nowrap;
    }
    .shot-btn {
      display: block;
      width: 100%;
      padding: 0;
      border: 0;
      background: #020617;
      cursor: zoom-in;
      overflow: hidden;
    }
    .shot-btn img {
      width: 100%;
      display: block;
      transition: transform 0.25s ease;
    }
    .shot-btn:hover img { transform: scale(1.02); }
    .device-frame figcaption {
      padding: 9px 12px;
      font-size: 11px;
      color: var(--muted);
      text-align: center;
      border-top: 1px solid var(--border);
      background: #0f1626;
    }

    /* FOOTER */
    .footer {
      margin-top: 28px;
      background: linear-gradient(180deg, #111827, #0d1322);
      border: 1px solid var(--border-strong);
      border-radius: 18px;
      padding: 22px 26px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .footer-author { font-size: 14px; color: var(--soft); }
    .footer-author strong { color: #fff; }
    .footer-author a { color: #818cf8; text-decoration: none; font-weight: 600; }
    .footer-author a:hover { text-decoration: underline; }
    .footer-note { font-size: 12.5px; color: var(--muted); margin-top: 4px; }
    .footer-cta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .contact-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 13px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid;
      transition: all 0.15s ease;
    }
    .contact-pill.viber {
      background: rgba(168, 85, 247, 0.14);
      border-color: rgba(168, 85, 247, 0.35);
      color: #d8b4fe;
    }
    .contact-pill.viber:hover { background: rgba(168, 85, 247, 0.24); }
    .contact-pill.wa {
      background: rgba(16, 185, 129, 0.14);
      border-color: rgba(16, 185, 129, 0.35);
      color: #6ee7b7;
    }
    .contact-pill.wa:hover { background: rgba(16, 185, 129, 0.24); }

    /* LIGHTBOX */
    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: rgba(2, 6, 23, 0.9);
      backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .lightbox.open { display: flex; }
    .lightbox-inner {
      max-width: 92vw;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .lightbox img {
      max-width: 100%;
      max-height: 82vh;
      border-radius: 12px;
      border: 1px solid var(--border-strong);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
    }
    .lightbox-cap { font-size: 12px; color: #cbd5e1; }
    .lightbox-close {
      position: fixed;
      top: 18px;
      right: 20px;
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      width: 36px;
      height: 36px;
      font-size: 18px;
      cursor: pointer;
    }

    @media (max-width: 820px) {
      .kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .finding-card.has-shot { grid-template-columns: 1fr; }
      .detail-grid { grid-template-columns: 1fr; }
      .hero, .card { padding: 20px; }
      .hero h1 { font-size: 24px; }
    }

    @media print {
      .topbar, .lightbox, .zoom-hint, .footer-cta { display: none !important; }
      body { background: #fff !important; color: #0f172a !important; }
      .hero, .card, .footer, .kpi, .evidence-strip, .mini-box, .device-frame {
        background: #fff !important;
        color: #0f172a !important;
        border-color: #cbd5e1 !important;
        box-shadow: none !important;
        break-inside: avoid;
      }
      .hero h1, .finding-card h2, .strength-item h3, .kpi-val, .footer-author strong { color: #0f172a !important; }
      .hero-sub, .finding-desc, .strength-item p, .mini-box p, .ev-text, .footer-author { color: #334155 !important; }
      .wrap { margin: 0; padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand-lockup">
        <div class="brand-badge">P</div>
        <div class="brand-text">Lična beleška za <strong>${esc(store.name)}</strong></div>
      </div>
      <div class="top-actions">
        <button class="btn-pdf" onclick="window.print()">Sačuvaj kao PDF</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <div class="eyebrow">✦ Pregled mobilnog iskustva i checkout-a</div>
      <h1>${esc(store.name)}</h1>
      <p class="hero-sub">
        Prošao sam kroz vaš sajt sa mobilnog telefona kao običan kupac, od izbora proizvoda do koraka za naručivanje. Ispod su kratke, konkretne beleške sa snimcima ekrana koje mogu odmah da pomognu oko konverzije i isporuke.
      </p>
      <div class="kpi-strip">
        <div class="kpi">
          <div class="kpi-label">Pregledani sajt</div>
          <div class="kpi-val"><a href="${esc(store.website)}" target="_blank" rel="noopener">${esc(cleanDomain)}</a></div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Konkretni nalazi</div>
          <div class="kpi-val">${findings.length} stavke${highCount ? ` (${highCount} prioritet)` : ''}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Datum pregleda</div>
          <div class="kpi-val">${esc(dateStr)}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Vreme čitanja</div>
          <div class="kpi-val">~1 minut</div>
        </div>
      </div>
    </section>

    ${strengthsHtml}
    ${findingsHtml}

    <footer class="footer">
      <div>
        <div class="footer-author">
          Pripremio <strong>Atil Bilge Orum</strong> · <a href="https://potvrdio.online" target="_blank" rel="noopener">potvrdio.online</a> · Novi Sad
        </div>
        <div class="footer-note">
          Potpuno besplatna beleška, bez ikakve obaveze. Ako želite da pojasnim bilo koju stavku ili prosledim detalje vašem programeru, slobodno se javite.
        </div>
      </div>
      <div class="footer-cta">
        <a class="contact-pill viber" href="viber://chat?number=%2B381616036556">Viber · +381 61 603 6556</a>
        <a class="contact-pill wa" href="https://wa.me/381616036556" target="_blank" rel="noopener">WhatsApp</a>
      </div>
    </footer>
  </main>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true">
    <button class="lightbox-close" id="lightboxClose" aria-label="Zatvori">×</button>
    <div class="lightbox-inner">
      <img id="lightboxImg" src="" alt="" />
      <div class="lightbox-cap" id="lightboxCap"></div>
    </div>
  </div>

  <script>
    (function () {
      var lb = document.getElementById('lightbox');
      var img = document.getElementById('lightboxImg');
      var cap = document.getElementById('lightboxCap');
      var closeBtn = document.getElementById('lightboxClose');
      document.querySelectorAll('[data-zoom-src]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          img.src = btn.getAttribute('data-zoom-src');
          cap.textContent = btn.getAttribute('data-zoom-caption') || '';
          lb.classList.add('open');
        });
      });
      function close() { lb.classList.remove('open'); }
      closeBtn.addEventListener('click', close);
      lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    })();
  </script>
</body>
</html>`;
}

module.exports = { renderShareableReportHtml };
