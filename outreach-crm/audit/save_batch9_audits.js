const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) KNJIŽARA PANONIJA (#66, audit #42)
  {
    auditId: 42,
    analysis: {
      store_summary_tr: 'Knjižara Panonija (knjizarapanonija.rs, Ruma) kitap ve çocuk ansiklopedileri satan bir WooCommerce + Elementor mağazası. Mobil checkout’ta sol alttaki kırmızı çerez ikonu ile sağ alttaki reCAPTCHA rozeti "Telefon *" alanını iki yandan birden kapatıyor, "Okrug (opciono)" varsayılan "Srem" seçili geliyor, ana sayfa 7.4 sn’de yükleniyor ve varsayılan ödeme kart.',
      strengths: [
        {
          title_sr: 'Sva tri načina plaćanja + jasno polje za stan i fiksna dostava (390 RSD)',
          detail_sr: 'Kupci imaju karticu, pouzeće i uplatnicu, posebno polje "Apartman, stan, jedinica itd.", a Meta Pixel i GA4 su već povezani.',
          detail_tr: '3 ödeme yöntemi, ayrı daire alanı, net 390 RSD kargo ve kurulu Meta Pixel/GA4 artıları.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Crvena cookie ikonica i reCAPTCHA bedž sa obe strane zaklanjaju polje "Telefon *" + Okrug zakucan na "Srem"',
          detail_sr: 'Na mobilnom checkout-u (390px) u donjem levom uglu crvena cookie ikonica prekriva reč "Telefon *", dok u donjem desnom uglu reCAPTCHA bedž leži preko desne ivice istog polja. Uz to, "Okrug (opciono)" je unapred podešen na "Srem" za sve kupce u Srbiji, a početna stranica se učitava 7,4 sekunde.',
          evidence: 'Mobilni snimak /checkout/ (390px): cookie ikonica + reCAPTCHA preko polja Telefon; Okrug = "Srem"; homeLoadMs = 7444 ms; 18 vidljivih polja.',
          business_impact_sr: 'Sporo učitavanje i 18 polja sa preklapanjem na polju Telefon nepotrebno spuštaju mobilnu konverziju kod kupaca knjiga.',
          quick_fix_sr: 'Sakriti cookie ikonicu i reCAPTCHA bedž na stranici checkout-a, skloniti polja Kompanija/Država/Okrug i ubrzati učitavanje slika (WebP + cache).',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Kırmızı çerez ikonu + reCAPTCHA rozeti "Telefon *" alanını iki yandan kapatıyor, Okrug varsayılan "Srem" ve mobil açılış 7.4 sn.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Polje Telefon prihvata slova kod kompleta knjiga na AKS pouzeću (390 RSD)',
          detail_sr: 'Podrazumevano je plaćanje karticom (pouzeće je drugo), dok polje Telefon prihvata i slova ("abc123") bez format provere za teže pakete knjiga i enciklopedija preko AKS-a.',
          evidence: 'Checkout DOM: phoneTest.acceptedLetters = true; AKS 390 RSD; testiran komplet knjiga 2.500 RSD.',
          business_impact_sr: 'Kod kompleta knjiga od 2.000-2.500 RSD jedan nepreuzet paket pouzećem (~800 RSD duple poštarine) pojede veliki deo zarade.',
          quick_fix_sr: 'Dodati validaciju broja telefona i brzu 1-klik potvrdu adrese za porudžbine pouzećem pre slanja AKS-om.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Telefon format kontrolsüz; 2.500 RSD’lik kitap setinde AKS iadesi kârın büyük kısmını siler.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta sol alttaki kırmızı çerez ikonu ve sağ alttaki reCAPTCHA rozeti "Telefon *" alanını iki yandan kapatıyor! Okrug varsayılan "Srem" seçili, 18 görünür alan var ve ana sayfa 7.4 sn’de açılıyor.',
      growth_opportunities_tr: '• Mobil Checkout UI: Çerez ikonu ve reCAPTCHA rozetini checkout’ta gizlemek; Kompanija/Država/Okrug ("Srem") alanlarını kaldırmak.\n• Hız: 7.4 sn mobil açılışı WebP + cache ile 2.5 sn altına çekmek.\n• Kitap Seti COD: Ruma çıkışlı AKS gönderimlerinde ön teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, AKS Kurye (390 RSD)',
      contact_clues: { contact_person: null, city: 'Ruma', legal_entity: 'Knjižara Panonija', couriers: ['AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout (Okrug Srem), Knjižara Panonija',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz knjizarapanonija.rs sa telefona (ubacio sam komplet knjiga u korpu) i otvorio stranicu za naplatu.\n\nPrimetiо sam 2-3 konkretne sitnice na telefonu koje verovatno koče deo kupaca: crvena cookie ikonica sa leve i reCAPTCHA bedž sa desne strane bukvalno sa obe strane prekrivaju polje "Telefon", polje "Okrug" je unapred podešeno na "Srem" za sve kupce u Srbiji, a početna se učitava oko 7,4 sekunde. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na knjizarapanonija.rs i primetio par sitnica na telefonu: crvena cookie ikonica i reCAPTCHA sa obe strane zaklanjaju polje Telefon, Okrug je unapred "Srem" za celu Srbiju, a sajt se učitava 7,4 s. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout (Okrug Srem), Knjižara Panonija',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Knjižaru Panonija:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Knjižaru Panonija: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete knjige i komplete iz Rume preko AKS-a, ako vam nepreuzeti paketi pouzećem nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Kırmızı çerez ikonu + reCAPTCHA’nın Telefon’u iki yandan sıkıştırması + "Okrug: Srem" + 7.4 sn hız kanıtları çok somut.'
    }
  },

  // 2) TAŠNOLINA TORBICE (#67, audit #43)
  {
    auditId: 43,
    analysis: {
      store_summary_tr: 'Tašnolina Torbice (tasnolinatorbice.rs) kadın çantası ve sırt çantası satan, 11 alanlı kısa ve sade bir mobil checkout’a sahip WooCommerce mağazası. Ancak 3 net eksik var: 1) Checkout’ta İngilizce "BILLING DETAILS" başlığı ve mobil header’da logo eksikliği, 2) Checkout özetinde kargo ücreti hiç görünmüyor, 3) %100 COD (BEX/AKS) + teslimat sayfasında alınmayan paket uyarısı var, ayrı daire alanı ve telefon kontrolü yok.',
      strengths: [
        {
          title_sr: 'Kratka mobilna forma bez suvišnih polja (Država/Okrug) + aktivni Meta Pixel i GA4',
          detail_sr: 'Na telefonu se odmah vide samo ključna polja (Ime, Prezime, Adresa, Grad, Poštanski broj, Telefon), što znatno olakšava kupovinu sa Instagrama.',
          detail_tr: 'Gereksiz Ülke/Okrug alanları temizlenmiş kısa mobil form + kurulu Meta Pixel/GA4.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Engleski naslov "BILLING DETAILS", nedostaje logo u mobilnom headeru i ne vidi se cena dostave na naplati',
          detail_sr: 'Na mobilnom checkout-u (390px) za "Ženska torba Dara eko koža" (2.790 din) iznad forme stoji nepreveden naslov "BILLING DETAILS", u belom headeru na vrhu se uopšte ne vidi logo Tašnoline, a u pregledu porudžbine nije ispisana cena dostave (BEX/AKS).',
          evidence: 'Mobilni snimak /checkout/ (390px): "BILLING DETAILS"; prazan beli header bez logotipa; shippingMethods = [].',
          business_impact_sr: 'Kupci sa Instagrama vole da vide logo brenda i tačnu cenu poštarine pre nego što kliknu "Naruči" — skrivena dostava često dovodi do odustajanja ili neprijatnog iznenađenja kuriru.',
          quick_fix_sr: 'Prevesti "BILLING DETAILS" u "Podaci za dostavu", prikazati logo u mobilnom headeru, spustiti kupon ispod pregleda i jasno ispisati cenu dostave na checkout-u.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Checkout’ta İngilizce "BILLING DETAILS" başlığı var, mobil header’da logo yok ve kargo ücreti hiç görünmüyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: '100% pouzeće za torbice (2.790 din) + upozorenje za nepreuzete pakete + bez polja za stan i validacije telefona',
          detail_sr: 'Na stranici dostave već imate upozorenje oko nepreuzetih paketa (BEX/AKS), ali na checkout-u nema polja za stan/sprat/interfon i polje Telefon prihvata slova ("abc123").',
          evidence: 'Shipping page: BEX/AKS + retWarn = true; Checkout DOM: 100% COD, aptField = false, phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod ženskih torbica sa Meta oglasa (2.500-3.500 din) svaki vraćen paket pouzećem znači ~800-1.000 din duple poštarine.',
          quick_fix_sr: 'Dodati podsetnik za stan/sprat, validaciju formata telefona i brzu 1-klik potvrdu porudžbine pre slanja BEX-om.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Meta reklamlı çantalarda %100 COD + sitede alınmayan paket uyarısı zaten var; ayrı daire alanı ve telefon doğrulaması yok.'
        }
      ],
      hook_note_tr: 'Kısa ve temiz mobil checkout ama üstte İngilizce "BILLING DETAILS" yazıyor, mobil header’da logo görünmüyor ve checkout’ta kargo ücreti gizli. %100 COD (BEX/AKS) + sitede alınmayan paket uyarısı zaten mevcut.',
      growth_opportunities_tr: '• Mobil Checkout Polish: "BILLING DETAILS" -> "Podaci za dostavu", mobil header’a logo eklemek ve checkout’ta kargo ücretini göstermek.\n• COD Koruması: Kadın çantalarında BEX/AKS çıkışı öncesi 1-tık adres/daire teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Meta Pixel, GA4, BEX/AKS',
      contact_clues: { contact_person: null, city: null, legal_entity: 'Tašnolina', couriers: ['BEX', 'AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout (BILLING DETAILS), Tašnolina',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na tasnolinatorbice.rs (ubacio sam žensku torbu Dara u korpu). Forma je stvarno kratka i čista bez suvišnih polja.\n\nPrimetiо sam 2-3 konkretne sitnice koje se brzo sređuju: iznad forme je ostao engleski naslov "BILLING DETAILS", u mobilnom headeru se ne vidi logo Tašnoline, a na naplati nije prikazana cena dostave. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na tasnolinatorbice.rs (torba Dara u korpi) — forma je super kratka! Primetio sam samo 2-3 sitnice: stoji engleski naslov "BILLING DETAILS", gore se ne vidi logo, a na naplati ne piše cena dostave. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout (BILLING DETAILS), Tašnolina',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Tašnolinu:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Tašnolinu: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam na stranici dostave da već imate napomenu oko nepreuzetih paketa. Kod ženskih torbica sa Meta oglasa jedan povrat BEX-om brzo pojede zaradu, pa sam za to razvio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Kısa form övgüsü + "BILLING DETAILS" + eksik mobil logo + gizli kargo ücreti kanıtları kullanıldı; 3. adımda kendi iade uyarılarına bağlandı.'
    }
  },

  // 3) SLATKOTEKA (#52, audit #44)
  {
    auditId: 44,
    analysis: {
      store_summary_tr: 'Slatkoteka ® (slatkoteka.rs) ikonik butik donut, pasta ve tatlı hediye kutuları satan bir WooCommerce mağazası. Fotoğraflar ve marka estetiği harika, ancak 2 önemli eksiklik var: 1) Sitede ne GA4 ne de Meta Pixel kurulu değil (görselle satan bir tatlı/hediye markası için dev veri kaybı), 2) Mobil ürün sayfasında ("Double trouble - 350 RSD") görsel etrafındaki büyük beyaz boşluklar yüzünden "Dodaj u korpu" butonu ilk ekranın altında kalıyor.',
      strengths: [
        {
          title_sr: 'Vrhunske fotografije proizvoda i prepoznatljiv premium identitet',
          detail_sr: 'Stranica za krofnu "Double trouble" (350 RSD) odmah budi želju za kupovinom, sa veoma čistim i elegantnim dizajnom.',
          detail_tr: 'Ürün fotoğrafları ve butik marka estetiği son derece güçlü.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel',
          detail_sr: 'U kodu slatkoteka.rs trenutno nisu detektovani ni GA4 ni Meta Pixel.',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Za brend sa toliko jakim vizuelnim identitetom i poklon-kutijama bez Meta Pixela gubite ogromnu remarketing publiku pred rođendane, 8. mart i praznike.',
          quick_fix_sr: 'Povezati GA4 i Meta Pixel (sa ViewContent, AddToCart i Purchase događajima).',
          screenshot_key: 'mobile_home',
          summary_tr: 'Böylesine güçlü bir görsel tatlı/hediye markasında ne GA4 ne de Meta Pixel kurulu!'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Dugme "Dodaj u korpu" pada ispod prvog ekrana na mobilnoj stranici proizvoda',
          detail_sr: 'Na telefonu (390x844) za "Double trouble" (350 RSD) veliki beli prostor oko slike i dekorativna linija sa srcem guraju dugme za korpu ispod donje ivice ekrana.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): ispod cene 350 RSD stoji opis, bez CTA dugmeta na prvom ekranu.',
          business_impact_sr: 'Kupci koji slažu kutiju od više krofni na telefonu moraju stalno da skroluju za svaki ukus.',
          quick_fix_sr: 'Smanjiti beli razmak iznad i ispod slike za ~20% ili dodati lepljivu donju traku "350 RSD · Dodaj u korpu".',
          screenshot_key: 'mobile_product',
          summary_tr: 'Mobil ürün sayfasında büyük beyaz boşluklar yüzünden "Dodaj u korpu" ilk ekranın altında kalıyor.'
        }
      ],
      hook_note_tr: 'Güçlü butik marka ve harika fotoğraflar ama sitede ne GA4 ne Meta Pixel kurulu! Mobil ürün sayfasında ("Double trouble - 350 RSD") beyaz boşluklar "Dodaj u korpu" butonunu ilk ekranın altına itiyor.',
      growth_opportunities_tr: '• Analitik & Remarketing: GA4 + Meta Pixel kurulumu (özel gün/hediye kutusu remarketing’i için yüksek ROI).\n• Mobil CRO: Ürün görseli boşluklarını azaltıp yapışkan "Dodaj u korpu" barı eklemek.\n• Aynı Gün Hediye Teslimatı: Alıcı adresi/uygunluk 1-tık teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress (GA4 yok, Meta Pixel yok)',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: 'Slatkoteka', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni sajt, Slatkoteka',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio slatkoteka.rs sa telefona (pogledao sam krofnu Double trouble) — fotografije i ceo brend izgledaju stvarno sjajno.\n\nPrimetiо sam 2 konkretne sitnice koje su verovatno promakle: na sajtu trenutno nisu povezani ni Google Analytics (GA4) ni Meta Pixel (što je za poklon-kutije i Instagram publiku velika šteta), a na mobilnoj stranici proizvoda dugme "Dodaj u korpu" pada ispod prvog ekrana. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao slatkoteka.rs sa telefona (fotke za Double trouble su sjajne!). Primetio sam samo 2 sitnice koje su verovatno promakle: na sajtu nema ni GA4 ni Meta Pixela, a na mobilnom dugme "Dodaj u korpu" pada ispod prvog ekrana. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni sajt, Slatkoteka',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Slatkoteku:\n{{REPORT_URL}}\n\nČita se za minut. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Slatkoteku: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto dostavljate sveže krofne i poklon-kutije gde su tačna adresa, stan i interfon presudni da poklon stigne na vreme, ako vam ikad zatreba automatska 1-klik potvrda adrese pre slanja dostavljača, razvio sam mali WooCommerce dodatak (Potvrdio) baš za to — slobodno javite ako vam je tema aktuelna.`,
      editor_notes_tr: 'Marka estetiğine samimi övgü + eksik GA4/Meta Pixel + mobil CTA konumu üzerinden çok temiz, sıfır-satış bir ilk temas.'
    }
  }
];

for (const item of audits) {
  db.prepare(`
    UPDATE store_audits
    SET analysis_json = ?,
        outreach_json = ?,
        status = 'completed',
        stage = 'done',
        error_message = NULL,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(JSON.stringify(item.analysis), JSON.stringify(item.outreach), item.auditId);

  const updated = applyAuditToStore(db, item.auditId);
  const row = db.prepare('SELECT slug FROM store_audits WHERE id = ?').get(item.auditId);
  console.log(`✅ Audit #${item.auditId} saved & applied -> #${updated.id} ${updated.name} | http://localhost:3333/report/${row.slug}`);
}

// Clean up failed #41 (PINGO) & #45 (Fermini)
db.prepare("DELETE FROM store_audits WHERE id IN (41, 45)").run();
