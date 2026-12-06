const fs = require('node:fs');
const path = require('node:path');
const { AUDITS_DIR } = require('./db');

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function getGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.*)\s*$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return '';
}

function loadScreenshotPart(relPath) {
  if (!relPath) return null;
  const fullPath = path.join(AUDITS_DIR, relPath);
  if (!fs.existsSync(fullPath)) return null;
  const bytes = fs.readFileSync(fullPath);
  return {
    inline_data: {
      mime_type: 'image/png',
      data: bytes.toString('base64')
    }
  };
}

function extractJsonFromText(raw) {
  const trimmed = String(raw || '').trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (match) return JSON.parse(match[1].trim());
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Gemini geçerli JSON döndürmedi.');
  }
}

async function callGemini({ parts, systemInstruction, temperature = 0.35, model = DEFAULT_MODEL }) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY eksik. Lütfen outreach-crm/.env dosyasına GEMINI_API_KEY=... ekleyin.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature,
      responseMimeType: 'application/json'
    }
  };

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const errMsg = data?.error?.message || `HTTP ${resp.status}`;
    throw new Error(`Gemini API hatası: ${errMsg}`);
  }

  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n') || '';
  if (!text) {
    throw new Error('Gemini boş yanıt döndürdü.');
  }
  return extractJsonFromText(text);
}

/**
 * PASS 1: Senior E-Commerce, Mobile CRO & Balkan COD Logistics Analyst (Multimodal)
 */
async function runExpertAnalysis({ store, crawlData, screenshots, model = DEFAULT_MODEL }) {
  const systemInstruction = `Sen Sırbistan ve Balkanlar e-ticaret pazarında 10+ yıllık deneyime sahip kıdemli bir WooCommerce CRO (dönüşüm optimizasyonu), mobil UX ve kapıda ödeme (pouzeće / COD) lojistik uzmanısın.

Görevin: Bir mağazayı gerçek bir müşteri gibi mobilde ve masaüstünde inceledikten sonra, mağaza sahibinin okuduğunda "Gerçekten bir uzman telefonundan girip tek tek bakmış" diyeceği, SOMUT KANITA DAYALI, yapıcı ve yüksek değerli bir inceleme dosyası üretmek.

KRİTİK KURALLAR:
1. ASLA UYDURMA (Halüsinasyon yasağı): Sadece sana verilen crawl verisinde veya ekran görüntülerinde GERÇEKTEN görülen kargo firmalarını, fiyatları, teslimat sürelerini, form alanlarını ve görsel sorunları yaz. Bir şey görünmüyorsa varmış gibi yazma.
2. JENERİK LAFLAR YASAK: "Siteniz yavaş", "SEO geliştirilebilir", "Tasarım modernleştirilebilir" gibi her siteye yapıştırılabilecek klişeleri ASLA yazma. Her bulgu bu mağazanın gerçek ürününe, gerçek ekran görüntüsüne, gerçek checkout alanına veya gerçek teslimat metnine dayanmalı.
3. DENGE VE TON: Mağaza sahibini eleştiren veya küçümseyen bir dil kullanma. Önce gerçekten iyi yaptıkları 1-2 somut detayı (ör. ürün fotoğrafı, marka hikayesi, kargo eşiği, net kategori yapısı) samimiyetle takdir et.
4. BULGU KARMASI: Toplam 3 (en fazla 4) somut bulgu çıkar:
   - En az 1 tanesi doğrudan MOBİL UX / CHECKOUT CRO (bugün satış kaybettiren sürtünme — ekran görüntüsünden veya form uzunluğundan gözlenen).
   - En az 1 tanesi doğrudan CHECKOUT / COD / TESLİMAT RİSKİ (ör. telefon alanının harf kabul etmesi / format kontrolü olmaması, daire/kat/interfon alanının ayrı olmaması, pouzećem varsayılan ama teyitsiz düşmesi, ağır/hacimli ürün + ücretsiz kargo eşiği + uzun teslimat süresi nedeniyle iade/çift kargo zararı).
   - Her bulguya ilgili screenshot anahtarını bağla ("mobile_checkout", "mobile_product", "mobile_home", "desktop_checkout" veya null).
5. DİL:
   - Mağaza sahibine gösterilecek alanlar (*_sr) DOĞAL, yerel, akıcı Sırpça (Latin alfabesi, Ekavica — Sırbistan standardı) olmalı. Uzun tire (—) kullanma.
   - CRM içi strateji alanları (*_tr) net ve pratik Türkçe olmalı.

YALNIZCA şu JSON şemasında yanıt ver:
{
  "store_summary_tr": "Mağazanın ne sattığı, fiyat/ağırlık profili, kargo modeli ve ana fırsatın 2-3 cümlelik Türkçe özeti",
  "strengths": [
    {
      "title_sr": "Kısa başlık (Sırpça)",
      "detail_sr": "Neyi gerçekten iyi yaptıklarına dair samimi, kanıtlı 1-2 cümle (Sırpça)",
      "detail_tr": "Türkçe kısa çeviri"
    }
  ],
  "findings": [
    {
      "category": "mobile_ux | checkout_cro | cod_risk",
      "severity": "high | medium",
      "title_sr": "Somut, net başlık (Sırpça)",
      "detail_sr": "Kullanıcı gibi gezerken tam olarak ne gördüğünü anlatan 2-3 cümle (Sırpça)",
      "evidence": "Görülen birebir kanıt (alan adı, Sırpça alıntı, ekran görüntüsü gözlemi, test sonucu)",
      "business_impact_sr": "Bunun mağazaya satış veya kargo maliyeti olarak somut etkisi (1-2 cümle Sırpça)",
      "quick_fix_sr": "Mağazanın yazılımcısıyla veya kolayca uygulayabileceği net çözüm önerisi (1-2 cümle Sırpça)",
      "screenshot_key": "mobile_checkout | mobile_product | mobile_home | desktop_checkout | null",
      "summary_tr": "Bu bulgunun 1 cümlelik Türkçe özeti"
    }
  ],
  "hook_note_tr": "CRM'deki hook_note alanına yazılacak 1-2 cümlelik keskin Türkçe kanca özeti",
  "growth_opportunities_tr": "• Madde 1\\n• Madde 2\\n• Madde 3 (CRM'deki growth_opportunities alanına uygun)",
  "tech_stack_detected": "WooCommerce, tema/eklenti/kargo izleri (virgülle ayrılmış)",
  "contact_clues": {
    "contact_person": "Tespit edildiyse kurucu/yetkili adı yoksa null",
    "city": "Tespit edildiyse şehir yoksa null",
    "legal_entity": "Tespit edildiyse şirket/PR unvanı yoksa null",
    "couriers": ["Tespit edilen kargo firmaları"],
    "free_shipping_threshold": "Örn: 5.000 RSD veya null"
  }
}`;

  const parts = [];
  const screenshotOrder = [
    ['mobile_home', 'Mobil Ana Sayfa (390x844)'],
    ['mobile_product', 'Mobil Ürün Sayfası (390x844)'],
    ['mobile_checkout', 'Mobil Checkout Sayfası (390px genişlik)'],
    ['desktop_checkout', 'Masaüstü Checkout Sayfası (1366x860)']
  ];

  for (const [key, label] of screenshotOrder) {
    const imgPart = loadScreenshotPart(screenshots[key]);
    if (imgPart) {
      parts.push({ text: `EKRAN GÖRÜNTÜSÜ [${key}] - ${label}:` });
      parts.push(imgPart);
    }
  }

  parts.push({
    text: `MEVCUT CRM KAYDI:\n${JSON.stringify({
      name: store.name,
      website: store.website,
      sector: store.sector,
      city: store.city,
      contact_person: store.contact_person
    }, null, 2)}\n\nCANLI TARAMA VE CHECKOUT VERİSİ (crawlData):\n${JSON.stringify(crawlData, null, 2)}`
  });

  return callGemini({ parts, systemInstruction, temperature: 0.3, model });
}

/**
 * PASS 2: Anti-AI Serbian Copy Editor & Zero-Pitch Hook Writer
 */
async function runOutreachWriter({ store, analysis, reportUrlPlaceholder, model = DEFAULT_MODEL }) {
  const systemInstruction = `Sen Sırbistan'da yaşayan, soğuk mesajların neden spam gibi hissedildiğini çok iyi bilen bir B2B iletişim editörüsün.
Gönderici kişi: Atil Bilge Orum (Novi Sad, Tel: +381 61 603 6556).

AMAÇ: Satış yapmadan, "bir şey satmaya çalışan yabancı" hissi vermeden, mağaza sahibinin GERÇEKTEN MERAK EDİP CEVAP YAZACAĞI 3 aşamalı insan-gibi mesajlar üretmek.

KESİN KURALLAR:
1. ADIM 1 (email_nopitch & viber_nopitch) = %100 SIFIR SATIŞ (ZERO PITCH):
   - Potvrdio'dan, eklentiden, SMS aracından, beta sürümünden ASLA BAHSETME.
   - Link KOYMA (spam filtresine takılmasın ve merak uyandırsın).
   - Çok kısa olsun: E-posta en fazla 4-5 kısa cümle; Viber mesajı en fazla 2-3 cümle.
   - Yapı:
     (a) Gerçek bir insanın o gün mobilden siteye girip checkout'a kadar baktığını gösteren 1 somut detay + kısa samimi takdir.
     (b) Müşteri/sipariş kaybettirebilecek 2 küçük şey gördüğüne dair 5-10 kelimelik somut ipucu (tüm raporu dökme, merak bırak).
     (c) "Napravio sam kratku belešku od 1 minut sa screenshot-ovima, potpuno besplatno i bez ikakve obaveze — da li želite da vam pošaljem?" (Sadece izin iste!).
2. ADIM 2 (report_delivery): Mağaza sahibi "Evet / pošaljite" dediğinde atılacak samimi, sıfır baskılı rapor teslim mesajı. İçinde {{REPORT_URL}} yer tutucusu geçsin (PDF olarak da gönderilebilir).
3. ADIM 3 (potvrdio_bridge): Mağaza sahibi rapora teşekkür ettikten veya sohbet açıldıktan SONRA kullanılabilecek yumuşak Potvrdio köprüsü (analizdeki COD/adres bulgusuna bağlayarak).
4. ANTI-AI FİLTRESİ:
   - Uzun tire (— veya –) ASLA kullanma.
   - "Nadam se da ste dobro", "Nadam se da vam ovaj mejl stiže u dobrom raspoloženju", "revolucionarno", "optimizujte vaše poslovanje", "povećajte konverzije za X%" gibi yapay zeka / çeviri klişelerini ASLA kullanma.
   - Konu satırı (subject) küçük harfle, doğal, bir arkadaşın veya meslektaşın atacağı gibi olsun (ör: "kratka beleška za mobilni checkout, [Mağaza]").
   - İmza tam olarak şu formatta olsun (server.js otomatik HTML imzaya çeviriyor):
     Atil Bilge Orum
     potvrdio.online
     Novi Sad
     Tel: +381 61 603 6556
   - Not: Adım 1 (nopitch) mailinde bile imza doğal kalabilir, ama gövdede Potvrdio'dan hiç bahsedilmeyecek.

YALNIZCA şu JSON şemasında yanıt ver:
{
  "email_nopitch_subject": "Doğal, kısa, küçük harfli Sırpça konu satırı",
  "email_nopitch_body": "Sıfır satışlı 1. adım Sırpça e-posta (imza dahil)",
  "viber_nopitch_body": "Sıfır satışlı 1. adım kısa Sırpça Viber/WhatsApp mesajı",
  "email_report_delivery_subject": "Re: ...",
  "email_report_delivery_body": "2. adım: 'Evet' diyene raporu ({{REPORT_URL}}) ileten kısa samimi Sırpça mail",
  "viber_report_delivery_body": "2. adım: Viber'dan raporu ({{REPORT_URL}}) ileten kısa mesaj",
  "email_potvrdio_bridge_body": "3. adım: Teşekkür/sohbet sonrası Potvrdio'ya yumuşak geçiş mesajı",
  "editor_notes_tr": "Editör kalite kontrol notu: Hangi spesifik kanıt kullanıldı, hangi AI klişelerinden kaçınıldı (2-3 cümle Türkçe)"
}`;

  const parts = [{
    text: `MAĞAZA: ${store.name} (${store.website})\nYETKİLİ (varsa): ${analysis?.contact_clues?.contact_person || store.contact_person || 'Bilinmiyor'}\nRAPOR LİNKİ YER TUTUCUSU: ${reportUrlPlaceholder}\n\nUZMAN ANALİZİ:\n${JSON.stringify(analysis, null, 2)}`
  }];

  return callGemini({ parts, systemInstruction, temperature: 0.45, model });
}

module.exports = {
  DEFAULT_MODEL,
  getGeminiApiKey,
  runExpertAnalysis,
  runOutreachWriter
};
