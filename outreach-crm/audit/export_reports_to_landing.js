// Usage: node audit/export_reports_to_landing.js
// Exports all completed audits as self-contained static HTML + referenced screenshots
// into ../landing-web/public/r/<slug>/ so they are served at https://potvrdio.online/r/<slug>/

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { AUDITS_DIR, hydrateAudit } = require('./db');
const { renderShareableReportHtml } = require('./reportTemplate');

const dbPath = path.join(__dirname, '..', 'data', 'potvrdio_outreach.db');
const landingReportsDir = path.join(__dirname, '..', '..', 'landing-web', 'public', 'r');

const db = new DatabaseSync(dbPath);
fs.mkdirSync(landingReportsDir, { recursive: true });

const rows = db.prepare(`
  SELECT a.*
  FROM store_audits a
  WHERE a.status = 'completed'
  ORDER BY a.id ASC
`).all();

let exported = 0;
let copiedImages = 0;
let totalBytes = 0;

for (const row of rows) {
  const audit = hydrateAudit(row);
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(audit.store_id);
  if (!store || !audit.analysis) continue;

  const outDir = path.join(landingReportsDir, audit.slug);
  fs.mkdirSync(outDir, { recursive: true });

  // Copy only screenshots referenced in findings
  const usedKeys = new Set(
    (audit.analysis.findings || [])
      .map(f => f.screenshot_key)
      .filter(Boolean)
  );
  const shots = audit.screenshots || {};
  for (const key of usedKeys) {
    const rel = shots[key];
    if (!rel) continue;
    const src = path.join(AUDITS_DIR, rel);
    if (fs.existsSync(src)) {
      const dest = path.join(outDir, `${key}.png`);
      fs.copyFileSync(src, dest);
      totalBytes += fs.statSync(dest).size;
      copiedImages++;
    }
  }

  const html = renderShareableReportHtml({ store, audit, staticAssets: true });
  const htmlPath = path.join(outDir, 'index.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  totalBytes += Buffer.byteLength(html, 'utf8');
  exported++;
}

console.log(`✅ Exported ${exported} reports + ${copiedImages} screenshots (${(totalBytes / (1024 * 1024)).toFixed(2)} MB) to:`);
console.log(`   ${landingReportsDir}`);
console.log(`🌐 Public URL format: https://potvrdio.online/r/<slug>/`);
