const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { AUDITS_DIR } = require('./db');

const DEFAULT_CHROME_PATHS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium'
].filter(Boolean);

function findChromeExecutable() {
  for (const p of DEFAULT_CHROME_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function normalizeUrl(rawUrl) {
  let u = String(rawUrl || '').trim();
  if (!u) throw new Error('Mağaza web sitesi boş.');
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  return new URL(u).href;
}

async function dismissPopups(page) {
  const selectors = [
    'button[id*="accept" i]',
    'button[class*="accept" i]',
    'button[class*="cookie" i]',
    '.cmplz-accept',
    '.cky-btn-accept',
    '#cn-accept-cookie',
    'a[id*="accept" i]',
    'button:has-text("Prihvatam")',
    'button:has-text("Prihvati")',
    'button:has-text("Slažem se")',
    'button:has-text("U redu")',
    'button:has-text("Accept")',
    'button:has-text("OK")',
    '.pum-close',
    '.mfp-close',
    'button[aria-label="Close"]',
    'button[aria-label="Zatvori"]'
  ];
  for (const sel of selectors) {
    try {
      const el = page.locator(sel).first();
      if (await el.isVisible({ timeout: 350 })) {
        await el.click({ timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(250);
      }
    } catch {
      // ignore
    }
  }
}

async function extractPageEssentials(page) {
  return page.evaluate(() => {
    const cleanText = (el) => (el ? el.innerText.replace(/\s+/g, ' ').trim() : '');
    const html = document.documentElement.outerHTML.slice(0, 120000);
    const bodyText = cleanText(document.body).slice(0, 6000);

    const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({
      text: (a.innerText || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      href: a.href
    })).filter(l => l.href && /^https?:\/\//i.test(l.href));

    const rawBodyText = (document.body && document.body.innerText) ? document.body.innerText : '';
    const emails = Array.from(new Set(
      (rawBodyText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])
        .concat(links.filter(l => l.href.startsWith('mailto:')).map(l => l.href.replace(/^mailto:/i, '').split('?')[0]))
    )).slice(0, 5);

    const phones = Array.from(new Set(
      (rawBodyText.match(/(\+38[125789]|06[0-9]|01[1-9]|02[0-9]|03[0-9])[\s\-\/\.]?\d{2,3}[\s\-\/\.]?\d{3,4}[\s\-\/\.]?\d{0,4}/g) || [])
        .map(p => p.trim())
    )).slice(0, 6);

    const signals = {
      isWooCommerce: /woocommerce|wc-ajax|wc_cart_fragments|wp-content\/plugins\/woocommerce/i.test(html),
      isWordPress: /wp-content|wp-includes/i.test(html),
      hasMetaPixel: /fbevents\.js|fbq\(/i.test(html),
      hasGA4: /gtag\(|googletagmanager\.com/i.test(html),
      hasElementor: /elementor/i.test(html),
      hasWoodmart: /woodmart/i.test(html),
      hasFlatsome: /flatsome/i.test(html),
      hasLiteSpeed: /litespeed/i.test(html),
      hasViberWidget: /viber:\/\//i.test(html),
      hasWhatsAppWidget: /wa\.me|api\.whatsapp\.com/i.test(html),
      horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      viewportWidth: window.innerWidth
    };

    return {
      url: location.href,
      title: document.title || '',
      metaDescription: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      h1: cleanText(document.querySelector('h1')).slice(0, 180),
      bodyExcerpt: bodyText,
      emails,
      phones,
      signals,
      links
    };
  });
}

function pickInfoLinks(links, origin) {
  const sameOrigin = links.filter(l => {
    try {
      return new URL(l.href).origin === origin && !l.href.includes('#');
    } catch {
      return false;
    }
  });

  const buckets = [
    { key: 'shipping', re: /isporuk|dostav|slanj|kurir|shipping|delivery|placanj|plaćanj|kako[-_\s]?kup/i },
    { key: 'returns', re: /povrat|reklamac|odustan|uslov|return|refund/i },
    { key: 'about', re: /o[-_\s]?nama|about|kontakt|contact/i }
  ];

  const picked = [];
  const seen = new Set();
  for (const b of buckets) {
    const found = sameOrigin.find(l => !seen.has(l.href) && (b.re.test(l.href) || b.re.test(l.text)));
    if (found) {
      seen.add(found.href);
      picked.push({ category: b.key, url: found.href, label: found.text });
    }
  }
  return picked;
}

async function findAndOpenProduct(page, origin) {
  // Try product links directly on homepage first
  const candidateUrls = await page.evaluate((orig) => {
    const selectors = [
      'li.product a.woocommerce-LoopProduct-link',
      '.product a[href*="/proizvod/"]',
      '.product a[href*="/product/"]',
      '.product-grid-item a[href]',
      'a[href*="/proizvod/"]',
      'a[href*="/product/"]',
      'a[href*="/artikal/"]'
    ];
    const urls = [];
    for (const sel of selectors) {
      for (const a of document.querySelectorAll(sel)) {
        if (!a.href) continue;
        try {
          const u = new URL(a.href);
          if (u.origin === orig && !u.href.includes('add-to-cart') && !urls.includes(u.href)) {
            urls.push(u.href);
          }
        } catch {}
        if (urls.length >= 8) break;
      }
      if (urls.length >= 8) break;
    }
    return urls;
  }, origin);

  const urlsToTry = [...candidateUrls];

  // If none found on homepage, visit common shop paths
  if (urlsToTry.length === 0) {
    for (const shopPath of ['/prodavnica/', '/shop/', '/proizvodi/']) {
      try {
        const resp = await page.goto(origin + shopPath, { waitUntil: 'domcontentloaded', timeout: 12000 });
        if (resp && resp.status() < 400) {
          await page.waitForTimeout(800);
          const shopLinks = await page.evaluate((orig) => {
            const out = [];
            for (const a of document.querySelectorAll('li.product a[href], .product a[href], a[href*="/proizvod/"], a[href*="/product/"]')) {
              try {
                const u = new URL(a.href);
                if (u.origin === orig && !u.href.includes('add-to-cart') && !out.includes(u.href)) out.push(u.href);
              } catch {}
              if (out.length >= 6) break;
            }
            return out;
          }, origin);
          urlsToTry.push(...shopLinks);
          if (urlsToTry.length > 0) break;
        }
      } catch {
        // try next
      }
    }
  }

  for (const url of urlsToTry.slice(0, 4)) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(1000);
      await dismissPopups(page);

      const info = await page.evaluate(() => {
        const title = (document.querySelector('h1.product_title, h1')?.innerText || '').trim();
        const price = (document.querySelector('.summary .price, p.price, .price')?.innerText || '').replace(/\s+/g, ' ').trim();
        const addBtn = document.querySelector('button.single_add_to_cart_button, button[name="add-to-cart"], .single_add_to_cart_button');
        const outOfStock = /rasprodato|nema na stanju|out of stock|nedostupno/i.test(
          (document.querySelector('.stock, .summary')?.innerText || '')
        );
        const hasVariations = document.querySelectorAll('form.variations_form select').length > 0;
        return { title, price, hasAddBtn: !!addBtn, outOfStock, hasVariations, url: location.href };
      });

      if (info.hasAddBtn && !info.outOfStock) {
        return info;
      }
    } catch {
      // try next product
    }
  }
  return null;
}

async function addProductAndReachCheckout(page, origin) {
  const result = {
    addedToCart: false,
    reachedCheckout: false,
    checkoutUrl: null,
    notes: []
  };

  try {
    // Select first valid option in any variation dropdowns
    await page.evaluate(() => {
      const selects = document.querySelectorAll('form.variations_form select');
      for (const sel of selects) {
        const opt = Array.from(sel.options).find(o => o.value && !o.disabled);
        if (opt) {
          sel.value = opt.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      // Also click first swatch if present
      const swatchGroups = document.querySelectorAll('.variations .wd-swatch, .variable-items-wrapper .variable-item');
      if (swatchGroups.length > 0 && selects.length > 0) {
        try { swatchGroups[0].click(); } catch {}
      }
    });
    await page.waitForTimeout(700);

    const addBtn = page.locator('button.single_add_to_cart_button, button[name="add-to-cart"], .single_add_to_cart_button').first();
    if (await addBtn.isVisible({ timeout: 3000 })) {
      await addBtn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(2200);
      result.addedToCart = true;
    } else {
      result.notes.push('Sepete ekle butonu görünür değil veya tıklanamadı.');
      return result;
    }
  } catch (err) {
    result.notes.push('Sepete ekleme hatası: ' + err.message);
    return result;
  }

  // Try navigating directly to checkout
  const checkoutCandidates = await page.evaluate((orig) => {
    const found = [];
    for (const a of document.querySelectorAll('a[href]')) {
      if (/checkout|placanj|naplat|kasa|blagajn|narudzbin/i.test(a.href) || /plaćanj|placanj|naplat|checkout|završi/i.test(a.innerText || '')) {
        try {
          const u = new URL(a.href);
          if (u.origin === orig && !found.includes(u.href)) found.push(u.href);
        } catch {}
      }
    }
    return [
      ...found,
      orig + '/checkout/',
      orig + '/placanje/',
      orig + '/naplata/',
      orig + '/kasa/'
    ];
  }, origin);

  const uniqueCheckoutUrls = Array.from(new Set(checkoutCandidates));
  for (const cUrl of uniqueCheckoutUrls.slice(0, 5)) {
    try {
      const resp = await page.goto(cUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      if (!resp || resp.status() >= 400) continue;
      await page.waitForTimeout(1800);
      await dismissPopups(page);

      const isCheckout = await page.evaluate(() => {
        const hasBilling = !!document.querySelector('form.checkout, #billing_phone, #billing_address_1, input[name*="billing"], .wc-block-checkout');
        const hasEmptyCart = /korpa je prazna|cart is currently empty|vaša korpa je prazna/i.test(document.body.innerText || '');
        return { hasBilling, hasEmptyCart };
      });

      if (isCheckout.hasBilling && !isCheckout.hasEmptyCart) {
        result.reachedCheckout = true;
        result.checkoutUrl = page.url();
        break;
      }
    } catch {
      // try next
    }
  }

  if (!result.reachedCheckout) {
    result.notes.push('Checkout formuna ulaşılamadı (sepet boş veya özel checkout akışı).');
  }

  return result;
}

async function inspectCheckoutDom(page) {
  // Gently test phone field validation WITHOUT submitting the form
  let phoneValidationTest = { tested: false };
  try {
    const phoneLoc = page.locator('#billing_phone, input[name*="phone" i], input[type="tel"]').first();
    if (await phoneLoc.isVisible({ timeout: 1500 })) {
      await phoneLoc.fill('abc123');
      await phoneLoc.blur();
      await page.waitForTimeout(350);
      phoneValidationTest = await page.evaluate(() => {
        const el = document.querySelector('#billing_phone, input[name*="phone" i], input[type="tel"]');
        if (!el) return { tested: false };
        const row = el.closest('.form-row, .wc-block-components-text-input, p, div');
        return {
          tested: true,
          acceptedLetters: el.value.includes('abc'),
          inputType: el.getAttribute('type') || 'text',
          patternAttr: el.getAttribute('pattern') || null,
          maxLengthAttr: el.getAttribute('maxlength') || null,
          placeholder: el.getAttribute('placeholder') || null,
          invalidClassAfterLetters: row ? /woocommerce-invalid|error|invalid/i.test(row.className) : false,
          validationMessage: el.validationMessage || null
        };
      });
      await phoneLoc.fill('');
    }
  } catch {
    // ignore
  }

  const domAudit = await page.evaluate(() => {
    const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

    const inputs = Array.from(document.querySelectorAll('form.checkout input, form.checkout select, form.checkout textarea, .wc-block-checkout input, .wc-block-checkout select, .wc-block-checkout textarea'))
      .filter(el => el.type !== 'hidden' && el.offsetParent !== null)
      .map(el => {
        const id = el.id || '';
        const labelEl = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : el.closest('label');
        return {
          name: el.name || id,
          type: el.type || el.tagName.toLowerCase(),
          label: clean(labelEl ? labelEl.innerText : '').slice(0, 80),
          placeholder: clean(el.getAttribute('placeholder')).slice(0, 80),
          required: el.required || el.getAttribute('aria-required') === 'true' || (el.closest('.form-row')?.classList.contains('validate-required') || false)
        };
      });

    const paymentMethods = Array.from(document.querySelectorAll('.wc_payment_method, .wc-block-components-radio-control__option')).map(el => {
      const radio = el.querySelector('input[type="radio"]');
      const label = clean(el.querySelector('label')?.innerText || el.innerText).slice(0, 120);
      const desc = clean(el.querySelector('.payment_box')?.innerText || '').slice(0, 200);
      return {
        id: radio ? (radio.value || radio.id) : '',
        checked: radio ? radio.checked : false,
        label,
        description: desc
      };
    });

    const shippingMethods = Array.from(document.querySelectorAll('#shipping_method li, .wc-block-components-shipping-rates-control__package label')).map(el => clean(el.innerText).slice(0, 120));

    const orderReviewText = clean(document.querySelector('#order_review, .woocommerce-checkout-review-order, .wc-block-checkout__sidebar')?.innerText || '').slice(0, 1200);
    const hasAddress2 = inputs.some(i => /address_2|stan|sprat|interfon|ulaz/i.test(`${i.name} ${i.label} ${i.placeholder}`));
    const hasCod = paymentMethods.some(p => /cod|pouze|gotovin|cash/i.test(`${p.id} ${p.label} ${p.description}`));
    const codIsDefault = paymentMethods.some(p => p.checked && /cod|pouze|gotovin|cash/i.test(`${p.id} ${p.label}`));
    const hasSmsOrOtpVerification = /otp|verifikac|potvrd.*sms|viber.*potvrd|kod.*sms/i.test(document.body.innerText || '');

    return {
      visibleFieldCount: inputs.length,
      requiredFieldCount: inputs.filter(i => i.required).length,
      fields: inputs.slice(0, 25),
      hasSeparateApartmentOrFloorField: hasAddress2,
      paymentMethods,
      hasCod,
      codIsDefault,
      hasSmsOrOtpVerification,
      shippingMethods,
      orderReviewText,
      horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      pageHeightPx: document.documentElement.scrollHeight
    };
  });

  return { ...domAudit, phoneValidationTest };
}

async function crawlStore({ storeId, website, onStage }) {
  const startUrl = normalizeUrl(website);
  const origin = new URL(startUrl).origin;
  const runFolder = `${storeId}-${Date.now()}`;
  const outDir = path.join(AUDITS_DIR, runFolder);
  fs.mkdirSync(outDir, { recursive: true });

  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  const screenshots = {};
  const consoleErrors = [];
  const crawlData = {
    startUrl,
    origin,
    crawledAt: new Date().toISOString(),
    timings: {},
    homepage: null,
    infoPages: [],
    productTested: null,
    checkoutFlow: null,
    checkoutDom: null,
    consoleErrors: []
  };

  try {
    // 1. MOBILE CONTEXT (iPhone 13/14 size, Serbian locale)
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'sr-RS',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    });
    const page = await mobileCtx.newPage();
    page.on('pageerror', err => consoleErrors.push(err.message.slice(0, 140)));

    if (onStage) onStage('crawling_home');
    const t0 = Date.now();
    await page.goto(startUrl, { waitUntil: 'domcontentloaded', timeout: 22000 });
    await page.waitForTimeout(1800);
    crawlData.timings.homeLoadMs = Date.now() - t0;

    await dismissPopups(page);
    const homeInfo = await extractPageEssentials(page);
    crawlData.homepage = {
      url: homeInfo.url,
      title: homeInfo.title,
      metaDescription: homeInfo.metaDescription,
      h1: homeInfo.h1,
      bodyExcerpt: homeInfo.bodyExcerpt.slice(0, 3500),
      emails: homeInfo.emails,
      phones: homeInfo.phones,
      signals: homeInfo.signals
    };

    const mobileHomeRel = path.join(runFolder, 'mobile_home.png');
    await page.screenshot({ path: path.join(AUDITS_DIR, mobileHomeRel), fullPage: false });
    screenshots.mobile_home = mobileHomeRel;

    // 2. KEY INFO PAGES (shipping, returns, about/contact)
    if (onStage) onStage('crawling_info_pages');
    const infoLinks = pickInfoLinks(homeInfo.links, origin);
    for (const infoLink of infoLinks) {
      try {
        await page.goto(infoLink.url, { waitUntil: 'domcontentloaded', timeout: 14000 });
        await page.waitForTimeout(700);
        const extracted = await page.evaluate(() => {
          const text = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
          const courierMatches = Array.from(new Set(
            (text.match(/Post\s*Express|BEX|Bex\s*Express|D\s*Express|DExpress|AKS|City\s*Express|Daily\s*Express|Royal\s*Express|Pošta\s*Srbije/gi) || [])
          ));
          const returnWarning = /nepreuzet|dupl[au]\s+poštarin|lažn[ae]\s+porudžbin|troškov[ie]\s+povrat|odbij.*paket/i.test(text);
          const freeShippingMatch = text.match(/besplatn[aeo]\s+(?:dostav|isporuk|poštarin)[^.]{0,90}/i);
          const deliveryTimeMatch = text.match(/(?:rok\s+isporuke|isporuka\s+u\s+roku|dostava\s+u\s+roku)[^.]{0,90}/i);
          return {
            title: document.title || '',
            excerpt: text.slice(0, 3200),
            couriersDetected: courierMatches,
            hasReturnWarningText: returnWarning,
            freeShippingSnippet: freeShippingMatch ? freeShippingMatch[0] : null,
            deliveryTimeSnippet: deliveryTimeMatch ? deliveryTimeMatch[0] : null
          };
        });
        crawlData.infoPages.push({
          category: infoLink.category,
          url: infoLink.url,
          label: infoLink.label,
          ...extracted
        });
      } catch {
        // skip unreachable info page
      }
    }

    // 3. PRODUCT -> CART -> MOBILE CHECKOUT WALKTHROUGH
    if (onStage) onStage('crawling_checkout');
    await page.goto(startUrl, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    const product = await findAndOpenProduct(page, origin);
    if (product) {
      crawlData.productTested = product;
      const mobileProdRel = path.join(runFolder, 'mobile_product.png');
      await page.screenshot({ path: path.join(AUDITS_DIR, mobileProdRel), fullPage: false });
      screenshots.mobile_product = mobileProdRel;

      const flow = await addProductAndReachCheckout(page, origin);
      crawlData.checkoutFlow = flow;

      if (flow.reachedCheckout) {
        crawlData.checkoutDom = await inspectCheckoutDom(page);

        // Capture top of mobile checkout + taller checkout clip (up to 1650px) so form & payment are visible
        const mobileCheckoutRel = path.join(runFolder, 'mobile_checkout.png');
        const clipHeight = Math.min(1650, Math.max(844, crawlData.checkoutDom.pageHeightPx || 1200));
        await page.screenshot({
          path: path.join(AUDITS_DIR, mobileCheckoutRel),
          clip: { x: 0, y: 0, width: 390, height: clipHeight }
        }).catch(async () => {
          await page.screenshot({ path: path.join(AUDITS_DIR, mobileCheckoutRel), fullPage: false });
        });
        screenshots.mobile_checkout = mobileCheckoutRel;

        // 4. DESKTOP CHECKOUT SCREENSHOT (reusing cart cookies!)
        try {
          const cookies = await mobileCtx.cookies();
          const desktopCtx = await browser.newContext({
            viewport: { width: 1366, height: 860 },
            locale: 'sr-RS'
          });
          await desktopCtx.addCookies(cookies);
          const dPage = await desktopCtx.newPage();
          await dPage.goto(flow.checkoutUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
          await dPage.waitForTimeout(1400);
          await dismissPopups(dPage);
          const desktopCheckoutRel = path.join(runFolder, 'desktop_checkout.png');
          await dPage.screenshot({ path: path.join(AUDITS_DIR, desktopCheckoutRel), fullPage: false });
          screenshots.desktop_checkout = desktopCheckoutRel;
          await desktopCtx.close();
        } catch {
          // optional desktop screenshot
        }
      }
    } else {
      crawlData.checkoutFlow = {
        addedToCart: false,
        reachedCheckout: false,
        notes: ['Stokta uygun ürün sayfası otomatik bulunamadı.']
      };
    }

    crawlData.consoleErrors = consoleErrors.slice(0, 10);
    await mobileCtx.close();
  } finally {
    await browser.close();
  }

  return { crawlData, screenshots };
}

module.exports = { crawlStore };
