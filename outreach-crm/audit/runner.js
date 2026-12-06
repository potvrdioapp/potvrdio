const crypto = require('node:crypto');
const { crawlStore } = require('./crawler');
const { DEFAULT_MODEL, getGeminiApiKey, runExpertAnalysis, runOutreachWriter } = require('./analyzer');
const { hydrateAudit } = require('./db');

const activeRuns = new Map();

function makeAuditSlug(store) {
  const base = String(store.website || store.name || 'store')
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
    .slice(0, 28) || 'store';
  const rand = crypto.randomBytes(3).toString('hex');
  return `${base}-${rand}`;
}

function startStoreAudit(db, store, { port = 3333, model = DEFAULT_MODEL } = {}) {
  if (activeRuns.has(store.id)) {
    const existingId = activeRuns.get(store.id);
    const existing = db.prepare('SELECT * FROM store_audits WHERE id = ?').get(existingId);
    if (existing && existing.status === 'running') {
      return hydrateAudit(existing);
    }
  }

  const slug = makeAuditSlug(store);
  const res = db.prepare(`
    INSERT INTO store_audits (store_id, slug, status, stage, model_used)
    VALUES (?, ?, 'running', 'starting', ?)
  `).run(store.id, slug, model);
  const auditId = Number(res.lastInsertRowid);
  activeRuns.set(store.id, auditId);

  const setStage = (stage) => {
    db.prepare('UPDATE store_audits SET stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(stage, auditId);
  };

  // Run pipeline asynchronously in background
  (async () => {
    try {
      const { crawlData, screenshots } = await crawlStore({
        storeId: store.id,
        website: store.website,
        onStage: setStage
      });

      db.prepare(`
        UPDATE store_audits
        SET crawl_json = ?, screenshots_json = ?, stage = 'analyzing_expert', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(JSON.stringify(crawlData), JSON.stringify(screenshots), auditId);

      // If no GEMINI_API_KEY, still save crawl & screenshots so user can see them, then fail gracefully with clear message
      if (!getGeminiApiKey()) {
        throw new Error('Site başarıyla tarandı ve ekran görüntüleri alındı, ancak uzman analizi için outreach-crm/.env içine GEMINI_API_KEY eklenmeli.');
      }

      const analysis = await runExpertAnalysis({
        store,
        crawlData,
        screenshots,
        model
      });

      db.prepare(`
        UPDATE store_audits
        SET analysis_json = ?, stage = 'writing_outreach', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(JSON.stringify(analysis), auditId);

      const reportUrl = `${process.env.PUBLIC_REPORT_BASE_URL || `http://localhost:${port}`}/report/${slug}`;
      const outreach = await runOutreachWriter({
        store,
        analysis,
        reportUrlPlaceholder: reportUrl,
        model
      });

      db.prepare(`
        UPDATE store_audits
        SET outreach_json = ?, status = 'completed', stage = 'done', error_message = NULL, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(JSON.stringify(outreach), auditId);

      console.log(`✅ [AUDIT #${auditId}] Completed for #${store.id} ${store.name} -> /report/${slug}`);
    } catch (err) {
      console.error(`❌ [AUDIT #${auditId}] Failed for #${store.id} ${store.name}:`, err.message);
      db.prepare(`
        UPDATE store_audits
        SET status = 'failed', stage = 'failed', error_message = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(String(err.message || err), auditId);
    } finally {
      activeRuns.delete(store.id);
    }
  })();

  const created = db.prepare('SELECT * FROM store_audits WHERE id = ?').get(auditId);
  return hydrateAudit(created);
}

function applyAuditToStore(db, auditId) {
  const row = db.prepare('SELECT * FROM store_audits WHERE id = ?').get(auditId);
  if (!row) throw new Error('Audit bulunamadı.');
  const audit = hydrateAudit(row);
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(audit.store_id);
  if (!store) throw new Error('Mağaza bulunamadı.');

  const analysis = audit.analysis || {};
  const outreach = audit.outreach || {};
  const clues = analysis.contact_clues || {};

  db.prepare(`
    UPDATE stores SET
      hook_note = COALESCE(NULLIF(?, ''), hook_note),
      growth_opportunities = COALESCE(NULLIF(?, ''), growth_opportunities),
      tech_stack = COALESCE(NULLIF(?, ''), tech_stack),
      contact_person = COALESCE(NULLIF(?, ''), contact_person),
      city = COALESCE(NULLIF(?, ''), city),
      legal_entity = COALESCE(NULLIF(?, ''), legal_entity),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    analysis.hook_note_tr || '',
    analysis.growth_opportunities_tr || '',
    analysis.tech_stack_detected || '',
    clues.contact_person || '',
    clues.city || '',
    clues.legal_entity || '',
    store.id
  );

  // Upsert Step 1 No-Pitch email & Viber chat template so existing CRM tools can use them too
  const storeSlug = String(store.website || '')
    .replace(/^https?:\/\//i, '').replace(/\/.*$/, '').replace(/^www\./i, '').split('.')[0].toLowerCase() || `store-${store.id}`;

  if (outreach.email_nopitch_subject && outreach.email_nopitch_body) {
    const tplSlug = `nopitch-${storeSlug}`;
    const existing = db.prepare('SELECT id FROM templates WHERE slug = ?').get(tplSlug);
    if (existing) {
      db.prepare('UPDATE templates SET title = ?, subject = ?, body = ? WHERE id = ?')
        .run(`🎯 Sıfır-Satış İnceleme: ${store.name}`, outreach.email_nopitch_subject, outreach.email_nopitch_body, existing.id);
    } else {
      db.prepare('INSERT INTO templates (slug, title, category, subject, body) VALUES (?, ?, ?, ?, ?)')
        .run(tplSlug, `🎯 Sıfır-Satış İnceleme: ${store.name}`, 'nopitch_audit', outreach.email_nopitch_subject, outreach.email_nopitch_body);
    }
  }

  return db.prepare('SELECT * FROM stores WHERE id = ?').get(store.id);
}

module.exports = {
  startStoreAudit,
  applyAuditToStore
};
