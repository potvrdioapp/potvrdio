// Usage: node audit/batch_crawl.js 6 11 12 18 26
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { ensureAuditSchema } = require('./db');
const { crawlStore } = require('./crawler');

const dbPath = path.join(__dirname, '..', 'data', 'potvrdio_outreach.db');
const db = new DatabaseSync(dbPath);
ensureAuditSchema(db);

function makeSlug(store) {
  const base = String(store.website || store.name || 'store')
    .replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/.*$/, '')
    .replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 28) || 'store';
  return `${base}-${crypto.randomBytes(3).toString('hex')}`;
}

async function main() {
  const ids = process.argv.slice(2).map(n => parseInt(n, 10)).filter(Number.isInteger);
  if (!ids.length) {
    console.error('Usage: node audit/batch_crawl.js <store_id_1> [store_id_2 ...]');
    process.exit(1);
  }

  for (const id of ids) {
    const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(id);
    if (!store) {
      console.log(`⚠️ Store #${id} not found, skipping.`);
      continue;
    }

    const slug = makeSlug(store);
    const ins = db.prepare(`
      INSERT INTO store_audits (store_id, slug, status, stage, model_used)
      VALUES (?, ?, 'running', 'starting', 'local-expert')
    `).run(store.id, slug, );
    const auditId = Number(ins.lastInsertRowid);

    console.log(`\n🔎 [${store.id}] ${store.name} (${store.website}) -> audit #${auditId} (${slug})`);
    try {
      const { crawlData, screenshots } = await crawlStore({
        storeId: store.id,
        website: store.website,
        onStage: (s) => {
          db.prepare('UPDATE store_audits SET stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(s, auditId);
        }
      });

      db.prepare(`
        UPDATE store_audits
        SET crawl_json = ?, screenshots_json = ?, stage = 'crawled', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(JSON.stringify(crawlData), JSON.stringify(screenshots), auditId);

      const dom = crawlData.checkoutDom;
      console.log(`   ✅ Crawled! Shots: ${Object.keys(screenshots).join(', ')}`);
      console.log(`   🛒 Product: ${crawlData.productTested?.title || 'N/A'} (${crawlData.productTested?.price || '-'}) | Checkout: ${crawlData.checkoutFlow?.reachedCheckout}`);
      if (dom) {
        console.log(`   📋 Fields: ${dom.visibleFieldCount} visible / ${dom.requiredFieldCount} req | AptField: ${dom.hasSeparateApartmentOrFloorField} | COD: ${dom.hasCod} (default=${dom.codIsDefault}) | PhoneLettersOK: ${dom.phoneValidationTest?.acceptedLetters} | Overflow: ${dom.horizontalOverflowPx}px`);
        console.log(`   🚚 Shipping: ${(dom.shippingMethods || []).join(' | ') || 'none shown'}`);
      }
    } catch (err) {
      console.error(`   ❌ Failed #${store.id}: ${err.message}`);
      db.prepare(`
        UPDATE store_audits SET status = 'failed', stage = 'failed', error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(String(err.message || err), auditId);
    }
  }
  console.log('\n🎉 Batch crawl complete.');
}

main();
