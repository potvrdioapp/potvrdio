const fs = require('node:fs');
const path = require('node:path');

const AUDITS_DIR = path.join(__dirname, '..', 'data', 'audits');

function ensureAuditSchema(db) {
  fs.mkdirSync(AUDITS_DIR, { recursive: true });

  db.exec(`
    CREATE TABLE IF NOT EXISTS store_audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
      slug TEXT UNIQUE NOT NULL,
      status TEXT CHECK(status IN ('running', 'completed', 'failed')) DEFAULT 'running',
      stage TEXT DEFAULT 'queued',
      error_message TEXT,
      crawl_json TEXT,
      screenshots_json TEXT,
      analysis_json TEXT,
      outreach_json TEXT,
      model_used TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_store_audits_store_id ON store_audits(store_id);
    CREATE INDEX IF NOT EXISTS idx_store_audits_slug ON store_audits(slug);
  `);
}

function safeJsonParse(str, fallback = null) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function hydrateAudit(row) {
  if (!row) return null;
  return {
    ...row,
    crawl: safeJsonParse(row.crawl_json, null),
    screenshots: safeJsonParse(row.screenshots_json, {}),
    analysis: safeJsonParse(row.analysis_json, null),
    outreach: safeJsonParse(row.outreach_json, null)
  };
}

module.exports = {
  AUDITS_DIR,
  ensureAuditSchema,
  hydrateAudit
};
