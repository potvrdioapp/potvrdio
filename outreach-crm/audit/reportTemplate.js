function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CATEGORY_META = {
  mobile_ux: { label: 'Mobilno iskustvo', dot: '#60a5fa' },
  checkout_cro: { label: 'Checkout i konverzija', dot: '#a78bfa' },
  cod_risk: { label: 'Pouzeće i dostava', dot: '#f59e0b' }
};

// Minimal 16px stroke=1.5 inline SVG icons (zero emoji, single icon language)
const ICONS = {
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  alert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  external: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  zoom: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
  printer: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  phone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  chevLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  chevRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  brandMark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3C7.03 3 3 6.58 3 11c0 2.18.98 4.16 2.57 5.6L4.5 21l4.74-1.66c.88.24 1.8.36 2.76.36 4.97 0 9-3.58 9-8s-4.03-8.7-9-8.7Z" stroke="#361f6f" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 11.4 10.9 13.8 15.8 8.9" stroke="#16a34a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

function buildDiagnostics(crawl, findings) {
  const rows = [];
  const loadMs = crawl?.timings?.homeLoadMs;
  if (typeof loadMs === 'number' && loadMs > 0) {
    const sec = (loadMs / 1000).toFixed(1) + ' s';
    const state = loadMs <= 3200 ? 'ok' : (loadMs <= 5500 ? 'warn' : 'fail');
    rows.push({
      label: 'Učitavanje na mobilnom',
      value: sec,
      note: state === 'ok' ? 'Brzo otvaranje' : (state === 'warn' ? 'Cilj ispod 3,0 s' : 'Sporo za 4G kupce'),
      state
    });
  }

  const dom = crawl?.checkoutDom;
  if (dom) {
    if (typeof dom.visibleFieldCount === 'number' && dom.visibleFieldCount > 0) {
      const state = dom.visibleFieldCount <= 10 ? 'ok' : (dom.visibleFieldCount <= 14 ? 'warn' : 'fail');
      rows.push({
        label: 'Polja na checkout-u',
        value: `${dom.visibleFieldCount} polja`,
        note: state === 'ok' ? 'Kratka forma' : 'Preporuka: 7 do 9 polja',
        state
      });
    }

    if (dom.phoneValidationTest?.tested) {
      const ok = !dom.phoneValidationTest.acceptedLetters;
      rows.push({
        label: 'Provera broja telefona',
        value: ok ? 'Aktivna' : 'Bez kontrole',
        note: ok ? 'Blokira pogrešan unos' : 'Polje prihvata i slova',
        state: ok ? 'ok' : 'fail'
      });
    }

    rows.push({
      label: 'Polje za stan i sprat',
      value: dom.hasSeparateApartmentOrFloorField ? 'Postoji' : 'Nedostaje',
      note: dom.hasSeparateApartmentOrFloorField ? 'Olakšava dostavu kuriru' : 'Samo polje ulice',
      state: dom.hasSeparateApartmentOrFloorField ? 'ok' : 'warn'
    });
  }

  const sig = crawl?.homepage?.signals;
  if (sig) {
    const hasGa = !!sig.hasGA4;
    const hasMeta = !!sig.hasMetaPixel;
    const val = hasGa && hasMeta ? 'GA4 + Meta Pixel' : (hasGa ? 'Samo GA4' : (hasMeta ? 'Samo Meta Pixel' : 'Nije povezano'));
    const state = hasGa && hasMeta ? 'ok' : (hasGa || hasMeta ? 'warn' : 'fail');
    rows.push({
      label: 'Analitika i remarketing',
      value: val,
      note: state === 'ok' ? 'Praćenje aktivno' : 'Nedostaje deo merenja',
      state
    });
  }

  // Compute honest readiness score from real diagnostic checks + severity counts
  let score = 88;
  for (const f of findings) {
    score -= f.severity === 'high' ? 14 : 7;
  }
  for (const r of rows) {
    if (r.state === 'fail') score -= 4;
  }
  score = Math.max(38, Math.min(92, score));

  return { rows: rows.slice(0, 5), score };
}

function renderShareableReportHtml({ store, audit, staticAssets = false }) {
  const analysis = audit.analysis || {};
  const crawl = audit.crawl || {};
  const screenshots = audit.screenshots || {};
  const strengths = Array.isArray(analysis.strengths) ? analysis.strengths : [];
  const findings = Array.isArray(analysis.findings) ? analysis.findings : [];
  const highCount = findings.filter(f => f.severity === 'high').length;
  const dateStr = new Date(audit.updated_at || audit.created_at || Date.now())
    .toLocaleDateString('sr-Latn-RS', { day: 'numeric', month: 'long', year: 'numeric' });
  const cleanDomain = String(store.website || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
  const testedProduct = crawl?.productTested?.title || null;

  const { rows: diagRows, score } = buildDiagnostics(crawl, findings);
  const scoreColor = score >= 75 ? '#15803d' : (score >= 58 ? '#b45309' : '#be123c');
  const scoreLabel = score >= 75 ? 'Dobra osnova, sitne korekcije' : (score >= 58 ? 'Jasan prostor za rast konverzije' : 'Prioritetne prepreke na naplati');

  const getImgSrc = (key) => {
    if (!key || !screenshots[key]) return '';
    return staticAssets ? `./${esc(key)}.png` : `/audit-assets/${esc(screenshots[key])}`;
  };

  const getCaption = (key) => {
    if (key === 'mobile_checkout') return 'Mobilni checkout · 390px';
    if (key === 'desktop_checkout') return 'Desktop checkout · 1366px';
    if (key === 'mobile_product') return 'Mobilna stranica proizvoda · 390px';
    return 'Mobilna početna stranica · 390px';
  };

  const renderDevice = (key) => {
    const src = getImgSrc(key);
    if (!src) return '';
    const isDesktop = key === 'desktop_checkout';
    const caption = getCaption(key);
    return `
      <figure class="device ${isDesktop ? 'device-desktop' : 'device-mobile'}">
        <div class="device-chrome">
          <div class="chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="chrome-url">${esc(cleanDomain)}</div>
          <button type="button" class="chrome-zoom" data-zoom-src="${src}" data-zoom-caption="${esc(caption)}" aria-label="Uvećaj snimak">
            ${ICONS.zoom}
            <span>Uvećaj</span>
          </button>
        </div>
        <button type="button" class="device-screen" data-zoom-src="${src}" data-zoom-caption="${esc(caption)}" aria-label="Uvećaj snimak ekrana">
          <img src="${src}" alt="${esc(caption)}" loading="lazy" />
        </button>
        <figcaption class="device-cap">${esc(caption)}</figcaption>
      </figure>
    `;
  };

  const diagHtml = diagRows.length ? `
    <div class="diag-panel">
      <div class="diag-score-row">
        <div>
          <div class="diag-score-label">Ocena mobilnog toka</div>
          <div class="diag-score-sub">${esc(scoreLabel)}</div>
        </div>
        <div class="diag-score-num" style="color:${scoreColor}">
          <span>${score}</span><small>/100</small>
        </div>
      </div>
      <div class="score-track" aria-hidden="true">
        <div class="score-fill" style="width:${score}%;background:${scoreColor}"></div>
      </div>
      <div class="diag-list">
        ${diagRows.map(r => `
          <div class="diag-row">
            <div class="diag-left">
              <span class="state-icon state-${r.state}">${r.state === 'ok' ? ICONS.check : (r.state === 'warn' ? ICONS.alert : ICONS.x)}</span>
              <div>
                <div class="diag-name">${esc(r.label)}</div>
                <div class="diag-note">${esc(r.note)}</div>
              </div>
            </div>
            <div class="diag-val state-text-${r.state}">${esc(r.value)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  ` : '';

  const strengthsHtml = strengths.length ? `
    <section class="section">
      <div class="section-meta">
        <span class="sec-index">00</span>
        <span class="sec-title">Šta već radi odlično</span>
      </div>
      <div class="strengths-box">
        ${strengths.map(s => `
          <div class="strength-row">
            <span class="strength-mark">${ICONS.check}</span>
            <div>
              <div class="strength-title">${esc(s.title_sr)}</div>
              <p class="strength-desc">${esc(s.detail_sr)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  ` : '';

  const getShortLabel = (key) => {
    if (key === 'mobile_checkout') return 'Checkout';
    if (key === 'desktop_checkout') return 'Desktop';
    if (key === 'mobile_product') return 'Proizvod';
    return 'Početna';
  };

  // Include ALL captured screenshots in customer-journey order so the store owner sees the entire tested flow
  const JOURNEY_ORDER = ['mobile_home', 'mobile_product', 'mobile_checkout', 'desktop_checkout'];
  const allShotKeys = JOURNEY_ORDER.filter(k => screenshots[k]);
  for (const k of Object.keys(screenshots)) {
    if (screenshots[k] && !allShotKeys.includes(k)) allShotKeys.push(k);
  }

  // Pick initial active slide: prefer first mobile screenshot referenced in findings so opening height is balanced
  const findingMobileShot = findings
    .map(f => f.screenshot_key)
    .find(k => k && k.startsWith('mobile_') && allShotKeys.includes(k));
  const initialShotKey = findingMobileShot
    || (allShotKeys.includes('mobile_checkout') ? 'mobile_checkout' : null)
    || allShotKeys.find(k => k.startsWith('mobile_'))
    || allShotKeys[0]
    || null;
  const initialIndex = Math.max(0, allShotKeys.indexOf(initialShotKey));

  const isNonVisualFinding = (f) => {
    const txt = ((f.title_sr || '') + ' ' + (f.detail_sr || '')).toLowerCase();
    const isPureTech = /(ga4|meta pixel|analytics|validacij\w* telefona|prihvata i slova|uslovima povrata|stranici dostave.*povrat|bez potvrde porudžbine|nepreuzet\w* paket)/i.test(txt);
    const hasVisualCue = /(odseč|preklap|sticky|dugme|pretraga|breadcrumb|ćirilic|check payments|vidljiv|ekran|skrol|banner|pop-?up|chat|okrug|pib|kompanij|polja|form[au]|cena|dostav\w*.*istovremeno|slika|font|meni|header)/i.test(txt);
    return isPureTech && !hasVisualCue;
  };

  const renderFindingCard = (f, idx) => {
    const cat = CATEGORY_META[f.category] || CATEGORY_META.checkout_cro;
    const num = String(idx + 1).padStart(2, '0');
    const k = f.screenshot_key && screenshots[f.screenshot_key] && !isNonVisualFinding(f) ? f.screenshot_key : null;

    return `
      <article class="finding" id="nalaz-${idx + 1}" ${k ? `data-finding-shot="${esc(k)}"` : ''}>
        <div class="finding-content">
          <div class="finding-head">
            <span class="ruler-num">${num}</span>
            <span class="cat-tag"><i style="background:${cat.dot}"></i>${esc(cat.label)}</span>
            <span class="sev-tag ${f.severity === 'high' ? 'sev-high' : 'sev-med'}">${f.severity === 'high' ? 'Visok prioritet' : 'Brzo poboljšanje'}</span>
            ${k ? `<button type="button" class="ref-shot-btn" data-select-shot="${esc(k)}">${ICONS.zoom}<span>${esc(getCaption(k).split(' · ')[0])}</span></button>` : ''}
          </div>

          <h2>${esc(f.title_sr)}</h2>
          <p class="finding-body">${esc(f.detail_sr)}</p>

          <div class="two-notes">
            <div class="note-col">
              <div class="note-title note-impact">Zašto je važno</div>
              <p>${esc(f.business_impact_sr)}</p>
            </div>
            <div class="note-col">
              <div class="note-title note-fix">Kako rešiti</div>
              <p>${esc(f.quick_fix_sr)}</p>
            </div>
          </div>
        </div>
      </article>
    `;
  };

  const stageHtml = allShotKeys.length ? `
    <aside class="sticky-stage" aria-label="Snimci ekrana sa testa" data-shot-order="${esc(allShotKeys.join(','))}">
      ${allShotKeys.length > 1 ? `
        <div class="slider-bar">
          <span class="slider-title">Snimci sa testa</span>
          <div class="slider-controls">
            <button type="button" class="slider-nav" id="shotPrev" aria-label="Prethodni snimak">${ICONS.chevLeft}</button>
            <span class="slider-count" id="shotCounter">${initialIndex + 1} / ${allShotKeys.length}</span>
            <button type="button" class="slider-nav" id="shotNext" aria-label="Sledeći snimak">${ICONS.chevRight}</button>
          </div>
        </div>
      ` : ''}
      <div class="shot-panels">
        ${allShotKeys.map((k) => `
          <div class="shot-panel ${k === initialShotKey ? 'is-active' : ''}" data-shot-panel="${esc(k)}">
            ${renderDevice(k)}
          </div>
        `).join('')}
      </div>
      ${allShotKeys.length > 1 ? `
        <div class="shot-thumbs" role="tablist" aria-label="Izbor snimka ekrana" style="grid-template-columns: repeat(${allShotKeys.length}, minmax(0, 1fr));">
          ${allShotKeys.map((k) => `
            <button type="button" class="shot-thumb ${k === initialShotKey ? 'is-active' : ''}" role="tab" aria-selected="${k === initialShotKey ? 'true' : 'false'}" data-shot-tab="${esc(k)}">
              <span class="thumb-img-wrap">
                <img src="${getImgSrc(k)}" alt="${esc(getShortLabel(k))}" loading="lazy" />
              </span>
              <span class="thumb-label">${esc(getShortLabel(k))}</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
    </aside>
  ` : '';

  const findingsSectionHtml = `
    <section class="section" aria-label="Nalazi pregleda">
      <div class="section-meta">
        <span class="sec-index">01</span>
        <span class="sec-title">Ključni nalazi sa mobilnog i checkout testa</span>
      </div>
      <div class="${allShotKeys.length ? 'findings-sticky-layout' : 'findings-wrap'}">
        <div class="findings-stack">
          ${findings.map((f, idx) => renderFindingCard(f, idx)).join('')}
        </div>
        ${stageHtml}
      </div>
    </section>
  `;

  const checklistHtml = findings.length ? `
    <section class="section">
      <div class="section-meta">
        <span class="sec-index">✓</span>
        <span class="sec-title">Kratka lista za vašeg programera</span>
      </div>
      <div class="checklist-card">
        ${findings.map((f, idx) => `
          <div class="check-row">
            <span class="check-num">0${idx + 1}</span>
            <div class="check-main">
              <div class="check-fix">${esc(f.quick_fix_sr)}</div>
              <div class="check-ref">${esc(f.title_sr)}</div>
            </div>
            <span class="check-effort">${f.severity === 'high' ? 'Prioritet' : '5–10 min'}</span>
          </div>
        `).join('')}
      </div>
    </section>
  ` : '';

  return `<!DOCTYPE html>
<html lang="sr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Pregled mobilnog checkout-a · ${esc(store.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #f6f6f3;
      --surface: #ffffff;
      --surface-2: #f1f2ee;
      --border: rgba(15, 23, 42, 0.09);
      --border-strong: rgba(15, 23, 42, 0.16);
      --text-1: #111827;
      --text-2: #4b5563;
      --text-3: #6b7280;
      --accent: #15803d;
      --warn: #b45309;
      --danger: #be123c;
      --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg);
      color: var(--text-1);
      font-size: 15px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      font-feature-settings: "cv02", "cv03", "cv04", "cv11";
    }

    /* QUIET TOP NAV */
    .nav {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      max-width: 1120px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .nav-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .nav-brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--text-1);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .nav-sep { color: var(--text-3); font-size: 13px; }
    .nav-store {
      font-size: 13px;
      color: var(--text-2);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .nav-actions { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
    .nav-date {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: var(--text-3);
      font-variant-numeric: tabular-nums;
    }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--surface);
      color: var(--text-1);
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 6px 12px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 150ms var(--ease), border-color 150ms var(--ease);
    }
    .btn-ghost:hover { background: var(--surface-2); border-color: rgba(15, 23, 42, 0.28); }
    .btn-ghost:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

    /* PAGE SHELL */
    .page {
      max-width: 1120px;
      margin: 0 auto;
      padding: 40px 24px 80px;
    }

    /* ASYMMETRIC EDITORIAL HERO */
    .hero {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 32px;
      align-items: start;
      padding-bottom: 40px;
      border-bottom: 1px solid var(--border);
    }
    .hero-kicker {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-2);
      margin-bottom: 12px;
    }
    .hero-kicker .dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--accent);
    }
    .hero h1 {
      margin: 0 0 14px;
      font-size: 36px;
      font-weight: 600;
      line-height: 1.15;
      letter-spacing: -0.025em;
      color: var(--text-1);
    }
    .hero-lead {
      margin: 0 0 24px;
      font-size: 15.5px;
      color: var(--text-2);
      max-width: 540px;
    }
    .hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
    }
    .meta-item { display: flex; flex-direction: column; gap: 2px; }
    .meta-label { font-size: 12px; color: var(--text-3); }
    .meta-val {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text-1);
      font-variant-numeric: tabular-nums;
    }
    .meta-val a {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--text-1);
      text-decoration: none;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12.5px;
    }
    .meta-val a:hover { color: var(--accent); }

    /* DIAGNOSTIC TELEMETRY PANEL (MOMENT 1) */
    .diag-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .diag-score-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }
    .diag-score-label { font-size: 13px; font-weight: 500; color: var(--text-1); }
    .diag-score-sub { font-size: 12.5px; color: var(--text-2); margin-top: 2px; }
    .diag-score-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 28px;
      font-weight: 500;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .diag-score-num small { font-size: 13px; color: var(--text-3); margin-left: 2px; }
    .score-track {
      height: 5px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.08);
      overflow: hidden;
      margin-bottom: 16px;
    }
    .score-fill { height: 100%; border-radius: 999px; }
    .diag-list { display: flex; flex-direction: column; }
    .diag-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-top: 1px solid var(--border);
    }
    .diag-left { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
    .state-icon {
      width: 20px;
      height: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .state-ok { color: var(--accent); }
    .state-warn { color: var(--warn); }
    .state-fail { color: var(--danger); }
    .diag-name { font-size: 13px; font-weight: 500; color: var(--text-1); }
    .diag-note { font-size: 12px; color: var(--text-3); }
    .diag-val {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12.5px;
      font-weight: 500;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .state-text-ok { color: var(--accent); }
    .state-text-warn { color: var(--warn); }
    .state-text-fail { color: var(--danger); }

    /* SECTIONS */
    .section { margin-top: 40px; }
    .section-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
    }
    .sec-index {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: var(--text-3);
      font-variant-numeric: tabular-nums;
    }
    .sec-title { font-size: 14px; font-weight: 500; color: var(--text-2); }

    /* STRENGTHS */
    .strengths-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 8px 20px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .strength-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 0;
    }
    .strength-row + .strength-row { border-top: 1px solid var(--border); }
    .strength-mark {
      color: var(--accent);
      display: inline-flex;
      margin-top: 3px;
      flex-shrink: 0;
    }
    .strength-title { font-size: 14.5px; font-weight: 500; color: var(--text-1); margin-bottom: 3px; }
    .strength-desc { margin: 0; font-size: 13.5px; color: var(--text-2); }

    /* FINDINGS */
    .findings-wrap {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .findings-sticky-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 316px;
      gap: 24px;
      align-items: start;
    }
    .findings-stack {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .sticky-stage {
      position: sticky;
      top: 76px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .slider-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
    }
    .slider-title {
      font-size: 12.5px;
      font-weight: 500;
      color: var(--text-2);
    }
    .slider-controls {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .slider-nav {
      width: 26px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 7px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--text-1);
      cursor: pointer;
      padding: 0;
      transition: background-color 150ms var(--ease), border-color 150ms var(--ease);
    }
    .slider-nav:hover { background: var(--surface-2); }
    .slider-count {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      color: var(--text-2);
      min-width: 36px;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .shot-panel { display: none; }
    .shot-panel.is-active { display: block; }
    .shot-thumbs {
      display: grid;
      gap: 6px;
    }
    .shot-thumb {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 4px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--surface);
      cursor: pointer;
      text-align: center;
      transition: border-color 150ms var(--ease), box-shadow 150ms var(--ease);
    }
    .shot-thumb:hover { border-color: var(--border-strong); }
    .shot-thumb.is-active {
      border-color: var(--text-1);
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
    }
    .thumb-img-wrap {
      display: block;
      width: 100%;
      height: 56px;
      border-radius: 5px;
      overflow: hidden;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }
    .thumb-img-wrap img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
    }
    .thumb-label {
      font-size: 11px;
      font-weight: 500;
      color: var(--text-2);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .shot-thumb.is-active .thumb-label { color: var(--text-1); }
    .finding {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      transition: border-color 150ms var(--ease);
    }
    .finding:hover { border-color: var(--border-strong); }
    .ref-shot-btn {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 3px 9px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      color: var(--text-2);
      cursor: pointer;
      transition: color 150ms var(--ease), border-color 150ms var(--ease);
    }
    .ref-shot-btn:hover { color: var(--text-1); border-color: var(--border-strong); }
    .finding-head {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 14px;
    }
    .ruler-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-3);
      font-variant-numeric: tabular-nums;
    }
    .cat-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      color: var(--text-2);
    }
    .cat-tag i { width: 6px; height: 6px; border-radius: 999px; display: block; }
    .sev-tag {
      font-size: 12px;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 6px;
      border: 1px solid;
    }
    .sev-high {
      color: #be123c;
      background: #fff1f2;
      border-color: #fecdd3;
    }
    .sev-med {
      color: var(--text-2);
      background: var(--surface-2);
      border-color: var(--border);
    }

    .finding h2 {
      margin: 0 0 12px;
      font-size: 21px;
      font-weight: 600;
      line-height: 1.3;
      letter-spacing: -0.015em;
      color: var(--text-1);
    }
    .finding-body {
      margin: 0 0 20px;
      font-size: 14.5px;
      color: var(--text-2);
    }

    .obs-block {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 16px;
    }
    .obs-label { font-size: 12px; color: var(--text-3); margin-bottom: 4px; }
    .obs-val {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12.5px;
      color: var(--text-1);
      line-height: 1.5;
    }

    .two-notes {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
    }
    .note-title { font-size: 12.5px; font-weight: 600; margin-bottom: 6px; }
    .note-impact { color: var(--warn); }
    .note-fix { color: var(--accent); }
    .note-col p { margin: 0; font-size: 13.5px; color: var(--text-2); line-height: 1.55; }

    /* REAL DEVICE EVIDENCE STAGE (MOMENT 2) */
    .device {
      margin: 0;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
    }
    .device-chrome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: var(--surface-2);
      border-bottom: 1px solid var(--border);
    }
    .chrome-dots { display: inline-flex; gap: 5px; flex-shrink: 0; }
    .chrome-dots span { width: 7px; height: 7px; border-radius: 999px; background: rgba(15, 23, 42, 0.16); }
    .chrome-url {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      color: var(--text-3);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .chrome-zoom {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: transparent;
      border: 0;
      color: var(--text-2);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      padding: 2px 4px;
      border-radius: 4px;
      flex-shrink: 0;
      transition: color 150ms var(--ease);
    }
    .chrome-zoom:hover { color: var(--text-1); }
    .device-screen {
      position: relative;
      display: block;
      width: 100%;
      padding: 0;
      border: 0;
      background: #ffffff;
      cursor: zoom-in;
      overflow: hidden;
    }
    .device-screen img { display: block; width: 100%; height: auto; }
    .device-cap {
      padding: 10px 12px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      color: var(--text-3);
      text-align: center;
      background: var(--surface-2);
      border-top: 1px solid var(--border);
    }

    /* DEVELOPER HANDOFF CHECKLIST */
    .checklist-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 4px 20px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .check-row {
      display: grid;
      grid-template-columns: 32px 1fr auto;
      gap: 12px;
      align-items: start;
      padding: 14px 0;
    }
    .check-row + .check-row { border-top: 1px solid var(--border); }
    .check-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12.5px;
      color: var(--text-3);
      padding-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .check-fix { font-size: 14px; font-weight: 500; color: var(--text-1); }
    .check-ref { font-size: 12.5px; color: var(--text-3); margin-top: 2px; }
    .check-effort {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      color: var(--text-2);
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 3px 8px;
      white-space: nowrap;
    }

    /* QUIET FOOTER */
    .footer {
      margin-top: 48px;
      padding-top: 24px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    .footer-bio { font-size: 14px; color: var(--text-1); font-weight: 500; }
    .footer-bio a { color: var(--accent); text-decoration: none; font-weight: 600; }
    .footer-bio a:hover { text-decoration: underline; }
    .footer-sub { font-size: 13px; color: var(--text-3); margin-top: 4px; max-width: 560px; }
    .footer-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: #111827;
      color: #ffffff;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      transition: background-color 150ms var(--ease);
    }
    .btn-primary:hover { background: #1f2937; }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: var(--surface);
      color: var(--text-1);
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      transition: background-color 150ms var(--ease);
    }
    .btn-secondary:hover { background: var(--surface-2); }

    /* LIGHTBOX */
    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: rgba(15, 23, 42, 0.84);
      backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .lightbox.open { display: flex; }
    .lightbox-inner {
      max-width: 92vw;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .lightbox img {
      max-width: 100%;
      max-height: 82vh;
      border-radius: 10px;
      background: #fff;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
    }
    .lightbox-cap { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #e2e8f0; }
    .lightbox-close {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #ffffff;
      border: 1px solid var(--border-strong);
      color: #111827;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    @media (max-width: 860px) {
      .hero { grid-template-columns: 1fr; gap: 24px; }
      .finding-split-mobile, .finding-split-desktop, .findings-sticky-layout { grid-template-columns: 1fr; gap: 24px; }
      .sticky-stage { position: static; max-width: 340px; margin: 0 auto; }
      .device-mobile { max-width: 340px; margin: 0 auto; }
      .two-notes { grid-template-columns: 1fr; }
      .hero h1 { font-size: 28px; }
      .page { padding: 24px 16px 64px; }
      .finding { padding: 20px; }
      .nav-date { display: none; }
    }

    @media print {
      .nav, .lightbox, .chrome-zoom, .footer-actions { display: none !important; }
      body { background: #ffffff !important; color: #111827 !important; }
      .diag-panel, .strengths-box, .finding, .checklist-card, .obs-block, .device {
        background: #ffffff !important;
        border-color: #d1d5db !important;
        break-inside: avoid;
      }
      .hero h1, .finding h2, .meta-val, .diag-name, .strength-title, .check-fix, .obs-val, .footer-bio { color: #111827 !important; }
      .hero-lead, .finding-body, .note-col p, .strength-desc, .diag-note, .meta-label { color: #4b5563 !important; }
      .page { max-width: 100%; padding: 0; }
    }
  </style>
</head>
<body>
  <nav class="nav">
    <div class="nav-inner">
      <div class="nav-left">
        <a class="nav-brand" href="https://potvrdio.online" target="_blank" rel="noopener">
          ${ICONS.brandMark}
          <span>Potvrdio</span>
        </a>
        <span class="nav-sep">/</span>
        <span class="nav-store">${esc(store.name)}</span>
      </div>
      <div class="nav-actions">
        <span class="nav-date">${esc(dateStr)}</span>
        <button type="button" class="btn-ghost" onclick="window.print()">
          ${ICONS.printer}
          <span>Sačuvaj PDF</span>
        </button>
      </div>
    </div>
  </nav>

  <main class="page">
    <header class="hero">
      <div>
        <div class="hero-kicker">
          <span class="dot" aria-hidden="true"></span>
          <span>Pregled mobilnog checkout-a i isporuke</span>
        </div>
        <h1>${esc(store.name)}</h1>
        <p class="hero-lead">
          Prošao sam kroz vaš sajt sa mobilnog telefona kao običan kupac, od izbora proizvoda do naplate. Ispod su konkretne beleške sa snimcima ekrana koje možete odmah da prosledite osobi koja održava sajt.
        </p>
        <div class="hero-meta">
          <div class="meta-item">
            <span class="meta-label">Sajt</span>
            <span class="meta-val"><a href="${esc(store.website)}" target="_blank" rel="noopener">${esc(cleanDomain)} ${ICONS.external}</a></span>
          </div>
          ${testedProduct ? `
            <div class="meta-item">
              <span class="meta-label">Testirani artikal</span>
              <span class="meta-val">${esc(testedProduct.slice(0, 42))}</span>
            </div>
          ` : ''}
          <div class="meta-item">
            <span class="meta-label">Nalazi</span>
            <span class="meta-val">${findings.length} stavke${highCount ? ` · ${highCount} prioritet` : ''}</span>
          </div>
        </div>
      </div>

      ${diagHtml}
    </header>

    ${strengthsHtml}

    ${findingsSectionHtml}

    ${checklistHtml}

    <footer class="footer">
      <div>
        <div class="footer-bio">
          Pripremio Atil Bilge Orum · <a href="https://potvrdio.online" target="_blank" rel="noopener">potvrdio.online</a> · Novi Sad
        </div>
        <div class="footer-sub">
          Besplatna lična beleška, bez ikakve obaveze. Ako želite kratko pojašnjenje za bilo koju tačku, slobodno odgovorite na mejl ili poruku.
        </div>
      </div>
      <div class="footer-actions">
        <a class="btn-primary" href="viber://chat?number=%2B381616036556">
          ${ICONS.phone}
          <span>Viber · +381 61 603 6556</span>
        </a>
        <a class="btn-secondary" href="https://wa.me/381616036556" target="_blank" rel="noopener">WhatsApp</a>
      </div>
    </footer>
  </main>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true">
    <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Zatvori">${ICONS.x}</button>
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

      var stage = document.querySelector('[data-shot-order]');
      var order = stage ? stage.getAttribute('data-shot-order').split(',').filter(Boolean) : [];
      var counterEl = document.getElementById('shotCounter');
      var currentIdx = 0;

      function selectShot(key) {
        if (!key) return;
        var idx = order.indexOf(key);
        if (idx !== -1) currentIdx = idx;
        document.querySelectorAll('[data-shot-tab]').forEach(function (t) {
          var active = t.getAttribute('data-shot-tab') === key;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('[data-shot-panel]').forEach(function (p) {
          p.classList.toggle('is-active', p.getAttribute('data-shot-panel') === key);
        });
        if (counterEl && order.length) {
          counterEl.textContent = (currentIdx + 1) + ' / ' + order.length;
        }
      }

      // Initialize currentIdx from active panel
      var activePanel = document.querySelector('.shot-panel.is-active');
      if (activePanel && order.length) {
        var initKey = activePanel.getAttribute('data-shot-panel');
        var initIdx = order.indexOf(initKey);
        if (initIdx !== -1) currentIdx = initIdx;
      }

      var prevBtn = document.getElementById('shotPrev');
      var nextBtn = document.getElementById('shotNext');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          if (!order.length) return;
          selectShot(order[(currentIdx - 1 + order.length) % order.length]);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (!order.length) return;
          selectShot(order[(currentIdx + 1) % order.length]);
        });
      }

      document.querySelectorAll('[data-shot-tab]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          selectShot(tab.getAttribute('data-shot-tab'));
        });
      });

      document.querySelectorAll('[data-select-shot]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-select-shot');
          selectShot(key);
          if (window.innerWidth <= 860) {
            var panel = document.querySelector('[data-shot-panel="' + key + '"] [data-zoom-src]');
            if (panel) panel.click();
          }
        });
      });

      document.querySelectorAll('[data-finding-shot]').forEach(function (card) {
        card.addEventListener('mouseenter', function () {
          selectShot(card.getAttribute('data-finding-shot'));
        });
      });
    })();
  </script>
</body>
</html>`;
}

module.exports = { renderShareableReportHtml };
