const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) HOUSE OF SUPPLEMENTS (#60, audit #36)
  {
    auditId: 36,
    analysis: {
      store_summary_tr: 'House of Supplements (houseofsupplements.rs) sporcu besinleri (Whey, EAA, Kreatin) satan bir WooCommerce + Elementor mağazası. 3 net bulgu var: 1) Sitede ne GA4 ne de Meta Pixel kurulu, 2) Mobil ürün sayfasında ("AMINO EAA 345g - 3.400 RSD") 2 ayrı sepet ikonu var ve "Dodaj u korpu" ilk ekranın tamamen altında kalıyor, 3) 4.000 RSD üzeri ücretsiz kargo (City Express/AKS) ile 2 kg protein kutularında iade çift kargo maliyeti yüksek.',
      strengths: [
        {
          title_sr: 'Jasna poruka o besplatnoj dostavi (4.000 din) i recenzije korisnika na stranici proizvoda',
          detail_sr: 'Zvezdice i "(3 recenzije korisnika)" odmah ispod naziva AMINO EAA 345g odlično grade poverenje kod kupaca suplemenata.',
          detail_tr: '4.000 RSD ücretsiz kargo bandı ve ürün yıldız/yorumları güven veriyor.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel',
          detail_sr: 'U kodu prodavnice nisu detektovani ni GA4 ni Meta Pixel, što znači da nemate merenje konverzija ni remarketing publiku za suplemente koji se kupuju iz meseca u mesec.',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Kod suplemenata (whey, kreatin, EAA) povratni kupci i Instagram remarketing donose najveći deo prodaje — bez Pixela gubite podatke o posetiocima.',
          quick_fix_sr: 'Povezati GA4 i Meta Pixel sa WooCommerce događajima (ViewContent, AddToCart, Purchase).',
          screenshot_key: 'mobile_product',
          summary_tr: 'Sitede ne GA4 ne de Meta Pixel kurulu değil (tekrar sipariş veren suplement kitlesinde büyük veri kaybı).'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dve ikonice korpe na istom ekranu + dugme "Dodaj u korpu" je ispod prvog ekrana na mobilnom',
          detail_sr: 'Na mobilnoj stranici za "AMINO EAA 345g" (3.400 RSD) gornji tamni header zauzima dosta visine i prikazuje korpu ("0 RSD 🛒0"), dok u donjem desnom uglu stoji još jedna plutajuća korpa ("0 🛒"), a dugme za kupovinu i izbor ukusa padaju ispod prvog ekrana.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): dve korpe vidljive istovremeno; bez CTA dugmeta u prvom pogledu.',
          business_impact_sr: 'Kupci sa telefona moraju da skroluju da bi izabrali ukus i dodali suplement u korpu.',
          quick_fix_sr: 'Smanjiti visinu gornjeg tamnog headera na mobilnom, ukloniti duplu plutajuću korpu i dodati lepljivo dugme "Dodaj u korpu".',
          screenshot_key: 'mobile_product',
          summary_tr: 'Aynı ekranda 2 sepet ikonu var ve "Dodaj u korpu" butonu ilk ekranın altında kalıyor.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Teške kante proteina (2+ kg) sa besplatnom dostavom preko 4.000 RSD (City Express / AKS)',
          detail_sr: 'U uslovima stoje City Express i AKS sa rokom 1-3 dana i besplatnom dostavom već preko 4.000 din. Kod teških paketa proteina jedan nepreuzet paket pouzećem briše zaradu.',
          evidence: 'Besplatna dostava iznad 4.000 din + City Express / AKS.',
          business_impact_sr: 'Nizak prag besplatne dostave (4.000 din) znači da većina porudžbina ide o vašem trošku — povrat duplira taj trošak.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati brzu 1-klik potvrdu adrese pre slanja kuriru.',
          screenshot_key: 'mobile_product',
          summary_tr: '4.000 RSD gibi düşük ücretsiz kargo eşiğinde 2 kg protein iadesi çift yönlü kargo zararı yazar.'
        }
      ],
      hook_note_tr: 'Sitede ne GA4 ne Meta Pixel kurulu! Mobil ürün sayfasında ("AMINO EAA 345g") 2 ayrı sepet ikonu görünüyor ve "Dodaj u korpu" ilk ekranın altında kalıyor. 4.000 RSD ücretsiz kargo eşiğinde ağır protein kutularında COD riski.',
      growth_opportunities_tr: '• Analitik & Remarketing: GA4 + Meta Pixel kurulumu (aylık tekrarlayan suplement satışı için kritik).\n• Mobil Ürün Sayfası: Çift sepet ikonunu teke indirip üst header’ı daraltarak "Dodaj u korpu" butonunu ilk ekrana almak.\n• Ağır Koli COD: 4.000 RSD üzeri ücretsiz kargo paketlerinde gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor (GA4 yok, Meta Pixel yok), City Express / AKS',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['City Express', 'AKS'], free_shipping_threshold: '4.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni sajt, House of Supplements',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao houseofsupplements.rs sa telefona (otvorio sam AMINO EAA 345g). Super mi je što odmah na vrhu stoji besplatna dostava preko 4.000 din i recenzije korisnika ispod proizvoda.\n\nPrimetiо sam 2 konkretne sitnice koje vam verovatno odnose deo prodaje: na sajtu trenutno nisu povezani ni Google Analytics ni Meta Pixel (što je za suplemente šteta zbog remarketinga), a na mobilnoj stranici proizvoda se prikazuju dve korpe dok je dugme "Dodaj u korpu" ispod prvog ekrana. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao houseofsupplements.rs sa telefona (AMINO EAA 345g) i primetio 2 konkretne sitnice: na sajtu nema ni GA4 ni Meta Pixela, a na mobilnom se vide dve korpe dok dugme "Dodaj u korpu" pada ispod prvog ekrana. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni sajt, House of Supplements',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za House of Supplements:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za House of Supplements: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto dajete besplatnu dostavu već preko 4.000 din za teže kante proteina, ako vam nepreuzeti paketi pouzećem nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("AMINO EAA 345g"), eksik GA4/Meta Pixel ve çift sepet + ekran dışı CTA gibi somut bulgular kullanıldı.'
    }
  },

  // 2) PETRAINER PET SHOP (#61, audit #37)
  {
    auditId: 37,
    analysis: {
      store_summary_tr: 'Petrainer Pet Shop (petrainer.rs) 80x52x77 cm köpek kafesleri ve 172 cm kedi/kuş kafesleri satan bir WooCommerce + Woodmart mağazası. Mobil ana sayfa 7.3 sn’de açılıyor, sağ alttaki reCAPTCHA rozeti doğrudan "Dostava 1-5 dana" kutusunun üstünü kapatıyor, Meta Pixel yok ve 4.000 RSD üzeri ücretsiz kargo ile devasa kafes kolilerinde iade maliyeti çok yüksek.',
      strengths: [
        {
          title_sr: 'Jasan prikaz ključnih dimenzija kaveza i snažno dugme "KUPI ODMAH" na početnoj',
          detail_sr: 'Na mobilnom baneru za "PetTrainer Lux Edition Kavez za pse" odmah se vide tačne dimenzije (80x52x77cm) i jasno narandžasto dugme za kupovinu.',
          detail_tr: 'Hero kartında kafes ölçüleri (80x52x77cm) ve "KUPI ODMAH" butonu net görünüyor.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Sporo učitavanje na mobilnom (7,3 s) + reCAPTCHA bedž prekriva blok "Dostava 1-5 dana"',
          detail_sr: 'Početna stranica na telefonu (390x844) učitava se 7,3 sekunde. Uz to, u donjem desnom uglu iznad navigacije reCAPTCHA bedž stoji direktno preko teksta "Dostava 1-5 dana", dok se u gornjoj narandžastoj traci tekst seče sa obe strane.',
          evidence: 'homeLoadMs = 7326 ms; mobilni snimak početne (390x844): reCAPTCHA preklapa "Dostava 1-5 dana".',
          business_impact_sr: 'Preko 7 sekundi učitavanja na mobilnom internetu odnosi veliki deo kupaca pre nego što stranica uopšte otvori.',
          quick_fix_sr: 'Uključiti WebP kompresiju slika i keširanje (npr. LiteSpeed/WP Rocket) da se vreme spusti ispod 2,5 s i sakriti reCAPTCHA bedž na početnoj.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil açılış 7.3 sn ve sağ alttaki reCAPTCHA rozeti doğrudan "Dostava 1-5 dana" metninin üstüne biniyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Nedostaje Meta Pixel za remarketing kaveza i opreme za ljubimce',
          detail_sr: 'Na sajtu radi GA4, ali Meta Pixel nije detektovan u kodu stranice.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Kavezi za pse i mačke se retko kupuju iz prvog klika — bez Pixela gubite kupce koji su merili dimenzije kod kuće pa zaboravili da se vrate.',
          quick_fix_sr: 'Povezati Meta Pixel sa WooCommerce prodavnicom.',
          screenshot_key: 'mobile_home',
          summary_tr: 'GA4 kurulu ama Meta Pixel yok (yüksek tutarlı kafes/ekipman remarketing kaybı).'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Gabaritni kavezi (80-172 cm) + besplatna dostava preko 4.000 RSD + rok 1-5 dana',
          detail_sr: 'Veliki kavezi za pse i ptice imaju ogroman kurirski gabarit, a prag za besplatnu dostavu je već 4.000 RSD uz rok 1-5 dana. Jedan nepreuzet kavez pouzećem stvara izuzetno skupu duplu poštarinu.',
          evidence: 'Hero: "Kavez za pse 80x52x77cm" + "Besplatna dostava preko 4000 RSD" + "Dostava 1-5 dana".',
          business_impact_sr: 'Kod gabaritnih kaveza povratna poštarina može potpuno da pojede profit sa te porudžbine.',
          quick_fix_sr: 'Pre slanja gabaritnih paketa pouzećem poslati 1-klik potvrdu adrese i termina dostave.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Devasa kafes kolileri + 4.000 RSD üzeri ücretsiz kargo + 1-5 gün teslimat: tek bir iade ağır çift navlun zararı yazar.'
        }
      ],
      hook_note_tr: 'Mobil ana sayfa 7.3 sn’de açılıyor, sağ altta reCAPTCHA rozeti "Dostava 1-5 dana" üstünü kapatıyor ve Meta Pixel yok. 80–172 cm devasa kafeslerde 4.000 RSD üzeri ücretsiz kargo iadesi çok pahalı.',
      growth_opportunities_tr: '• Mobil Hız & UX: 7.3 sn yükleme süresini WebP/cache ile 2.5 sn altına çekmek + reCAPTCHA rozetini gizlemek.\n• Remarketing: Meta Pixel kurulumu.\n• Dev Desi COD: Büyük kafes kolilerinde gönderim öncesi 1-tık adres/uygunluk teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, GA4 (Meta Pixel yok)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: [], free_shipping_threshold: '4.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni prikaz i brzinu, Petrainer',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio petrainer.rs sa telefona. Baner za PetTrainer Lux kavez sa dimenzijama (80x52x77cm) i dugmetom "KUPI ODMAH" je baš pregledan.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje vam verovatno odnose deo kupaca: stranica se učitava oko 7,3 sekunde, u donjem desnom uglu reCAPTCHA bedž stoji direktno preko teksta "Dostava 1-5 dana", a nije povezan Meta Pixel za remarketing. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao petrainer.rs sa telefona i primetio par sitnica na mobilnom: stranica se učitava 7,3 s, reCAPTCHA bedž prekriva tekst "Dostava 1-5 dana", a Meta Pixel nije povezan. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni prikaz i brzinu, Petrainer',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Petrainer:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Petrainer: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete gabaritne kaveze za pse i ptice uz besplatnu dostavu preko 4.000 din, ako vam nepreuzeti paketi pouzećem nekad prave skupu duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '7.3 sn mobil hız + reCAPTCHA’nın "Dostava 1-5 dana" üstünü kapatması + eksik Meta Pixel + 80x52x77cm kafes detayı kullanıldı.'
    }
  },

  // 3) AUTO MARKET 015 (#62, audit #38)
  {
    auditId: 38,
    analysis: {
      store_summary_tr: 'Auto Market 015 (autooprema.rs, Šabac) oto paspas, kılıf, vites topuzu ve jant kapağı satan bir WooCommerce mağazası. Mobil ana sayfada 2x2 kategori ızgarasında 2 KATEGORİ KUTUSU TAMAMEN BOŞ SİYAH DELİK OLARAK GÖRÜNÜYOR (kırık/yüklenmeyen kartlar), sağ altta İngilizce "Contact us" yazıyor ve sitede ne GA4 ne Meta Pixel kurulu!',
      strengths: [
        {
          title_sr: 'Čitljive kategorije sa jasnim fotografijama (Auto patosnice, presvlake, ručice menjača)',
          detail_sr: 'Kupci auto-opreme odmah prepoznaju glavne kategorije bez suvišnog teksta, a sajt se učitava brzo (3,6 s).',
          detail_tr: 'Mevcut kategori görselleri net ve site 3.6 sn’de hızlı açılıyor.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dve prazne tamne rupe u mreži kategorija na mobilnoj početnoj + englesko "Contact us"',
          detail_sr: 'Na mobilnoj početnoj stranici (390x844) u dvokolonskoj mreži kategorija stoje dva potpuno prazna tamna kvadrata (ispod "AUTO PATOSNICE" i ispod "RUČICE MENJAČA"), pa stranica deluje kao da slike nisu učitane. Uz to, dugme za poziv u donjem desnom uglu piše na engleskom ("Contact us").',
          evidence: 'Mobilni snimak početne (390x844): 2 prazna tamna bloka u 2-kolonskom gridu + "Contact us" dugme.',
          business_impact_sr: 'Prazni blokovi na samom ulazu u prodavnicu stvaraju utisak da sajt ne radi ispravno i spuštaju poverenje kupaca.',
          quick_fix_sr: 'Proveriti redosled/lazy-load slika u mreži kategorija za mobilni prikaz da nema praznih rupa i prevesti "Contact us" na "Pozovite nas".',
          screenshot_key: 'mobile_home',
          summary_tr: 'KRİTİK: Mobil ana sayfadaki 2x2 kategori ızgarasında 2 kocaman boş siyah delik var ve buton İngilizce "Contact us" yazıyor!'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel',
          detail_sr: 'Tehnička provera pokazuje da sajt nema nijedan alat za praćenje poseta i oglasa (ni GA4 ni Meta Pixel).',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Bez analitike i Pixela nemate uvid koji modeli patosnica i presvlaka se najviše traže niti možete da radite remarketing.',
          quick_fix_sr: 'Povezati GA4 i Meta Pixel sa WooCommerce-om.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Sitede ne GA4 ne de Meta Pixel kurulu değil.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Gabaritne auto patosnice, presvlake i ratkapne iz Šapca na pouzeću',
          detail_sr: 'Kod setova patosnica, presvlaka i ratkapni paketi su teški i gabaritni — jedan nepreuzet paket pouzećem pravi skupu duplu poštarinu.',
          evidence: 'Kategorije: Auto patosnice, Auto presvlake, Ratkapne (Šabac).',
          business_impact_sr: 'Dupla poštarina za teške gume/patosnice direktno jede zaradu sa prodaje.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati kratku 1-klik potvrdu adrese i modela auta pre slanja.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Šabac çıkışlı ağır oto paspas/kılıf/jant kapağı kolilerinde tek iade yüksek çift kargo zararı yazar.'
        }
      ],
      hook_note_tr: 'GÖZLE GÖRÜLÜR HATA: Mobil ana sayfadaki 2x2 kategori ızgarasında 2 kocaman boş siyah delik var ("AUTO PATOSNICE" ve "RUČICE MENJAČA" altı bomboş!), buton İngilizce "Contact us" yazıyor ve GA4/Meta Pixel hiç yok.',
      growth_opportunities_tr: '• Acil Mobil Grid Fix: Boş kalan 2 kategori kutusunu düzeltmek + "Contact us" -> "Pozovite nas".\n• Analitik: GA4 + Meta Pixel kurulumu.\n• Ağır Oto Aksesuar COD: Paspas/kılıf/jant kapağı sevkiyatında gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress (GA4 yok, Meta Pixel yok)',
      contact_clues: { contact_person: null, city: 'Šabac', legal_entity: 'Auto Market 015', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna greška na mobilnoj početnoj, Auto Market 015',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio autooprema.rs sa telefona. Fotografije za patosnice i presvlake su baš jasne i sajt se brzo učitava.\n\nPrimetiо sam 2 konkretne sitnice na mobilnom koje su verovatno promakle: u mreži kategorija na početnoj stoje dve potpuno prazne tamne rupe (ispod "Auto patosnice" i "Ručice menjača"), dugme dole desno piše na engleskom ("Contact us"), a na sajtu nema ni GA4 ni Meta Pixela. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao autooprema.rs sa telefona i primetio jednu sitnicu koja je verovatno promakla: na mobilnoj početnoj u mreži kategorija stoje dve prazne tamne rupe (ispod Auto patosnica i Ručica menjača), a nema ni GA4/Meta Pixela. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna greška na mobilnoj početnoj, Auto Market 015',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Auto Market 015:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Auto Market 015: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete teže i gabaritne pakete (patosnice, presvlake, ratkapne) iz Šapca, ako vam nepreuzeti paketi pouzećem nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Ana sayfadaki 2 boş siyah kategori deliği + "Contact us" + eksik GA4/Meta Pixel çok net, gözle görülür bir ilk kanca.'
    }
  },

  // 4) EMSHOP (#63, audit #39)
  {
    auditId: 39,
    analysis: {
      store_summary_tr: 'EmShop (emshop.rs) pratik ev ürünleri ve hediyelik (Magic Pad 1.690 RSD) satan, 2.47 sn ile çok hızlı ve e-posta alanını opsiyonel yapmış akıllı bir WooCommerce + Woodmart mağazası. Ancak mobil checkout’ta üstte ~120px boşluk + çift başlık ("Detalji naplate" / "DETALJI ZA NAPLATU") Telefon’u aşağı itiyor, Meta Pixel kurulu değil, ayrı daire alanı yok ve %100 COD (390 RSD, BEX/AKS) telefon format kontrolsüz.',
      strengths: [
        {
          title_sr: 'Brz sajt (2,4 s), opcioni mejl na naplati i jasna fiksna dostava (390 RSD)',
          detail_sr: 'Odlično je što je polje Mejl opciono i što nema suvišnih polja Država/Okrug na vrhu forme, što znatno ubrzava naručivanje sa telefona.',
          detail_tr: '2.4 sn hız, e-postanın opsiyonel olması ve 390 RSD sabit kargo çok akıllıca.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Nedostaje Meta Pixel na prodavnici praktičnih/impulsivnih proizvoda (100% pouzeće)',
          detail_sr: 'Na emshop.rs radi GA4, ali Meta Pixel nije detektovan u kodu stranice.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false; proizvod Magic Pad 1.690 RSD.',
          business_impact_sr: 'Za praktične proizvode (npr. Magic Pad, ortopedski jastuci) Facebook/Instagram oglasi i remarketing napuštenih korpi su glavni motor prodaje.',
          quick_fix_sr: 'Povezati Meta Pixel i Conversions API za praćenje korpi i porudžbina.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Dürtüsel/pratik ürün mağazasında Meta Pixel kurulu değil.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Prazan beli prostor i duplirani naslov ("Detalji naplate" / "DETALJI ZA NAPLATU") na mobilnom checkout-u',
          detail_sr: 'Na mobilnom ekranu (390x844) između headera i forme stoji ~120px praznog belog prostora, a zatim ljubičasta traka "Detalji naplate" i odmah ispod crni naslov "DETALJI ZA NAPLATU", što gura polje Telefon na samu donju ivicu ekrana.',
          evidence: 'Mobilni snimak /checkout/ (390x844): ~120px praznine + dupli naslov iznad polja Ime.',
          business_impact_sr: 'Uklanjanjem praznine i duplog naslova sva obavezna polja (uključujući Telefon) staju na jedan ekran bez skrolovanja.',
          quick_fix_sr: 'Smanjiti top-margin checkout kontejnera na mobilnom i ostaviti samo jedan naslov.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Üstteki ~120px boşluk ve çift başlık ("Detalji naplate" / "DETALJI ZA NAPLATU") Telefon’u ekranın en altına itiyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: '100% pouzeće (BEX/AKS 390 RSD) bez polja za stan/sprat i bez validacije telefona',
          detail_sr: 'Na checkout-u postoji samo "Ulica i kućni broj *", bez polja za stan/sprat/interfon, a polje Telefon prihvata i slova ("abc123"). Kod artikala od 1.690 RSD dupla poštarina (~800 RSD) kod nepreuzetog paketa odmah briše profit.',
          evidence: 'Checkout DOM: 100% COD, aptField = false, phoneTest.acceptedLetters = true, BEX/AKS 390 RSD.',
          business_impact_sr: 'Kod impulsnih porudžbina od 1.500-2.500 RSD stopa nepreuzetih paketa direktno odlučuje da li je kampanja profitabilna.',
          quick_fix_sr: 'Dodati podsetnik za stan/sprat, validaciju formata telefona i brzu 1-klik potvrdu porudžbine pre slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '1.690 RSD’lik %100 COD üründe ayrı daire alanı yok, telefon harf kabul ediyor — tek iade ~800 RSD çift kargoyla tüm kârı siler.'
        }
      ],
      hook_note_tr: 'Çok hızlı (2.47 sn) ve e-postası opsiyonel akıllı bir checkout ama üstte ~120px boşluk + çift başlık ("Detalji naplate" / "DETALJI ZA NAPLATU") var, Meta Pixel yok, ayrı daire alanı yok ve 1.690 RSD %100 COD’da telefon format kontrolsüz.',
      growth_opportunities_tr: '• Mobil Checkout Sıkılaştırma: Üst boşluğu ve çift başlığı kaldırıp tüm formu tek ekrana sığdırmak.\n• Reklam Takibi: Meta Pixel kurulumu.\n• Dürtüsel COD Koruması: BEX/AKS 390 RSD gönderimlerinde tek tık ön teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, LiteSpeed, GA4 (Meta Pixel yok), BEX/AKS (390 RSD)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['BEX', 'AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'pohvala i 2 sitne beleške za mobilni checkout, EmShop',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na emshop.rs (ubacio sam Magic Pad u korpu). Sajt je stvarno brz (2,4 s) i pametno ste stavili da je mejl opcioni.\n\nPrimetiо sam 2-3 sitnice koje se brzo sređuju: na mobilnom checkout-u iznad forme stoji prazan beli prostor i duplirani naslov ("Detalji naplate" / "DETALJI ZA NAPLATU") pa polje Telefon pada na ivicu ekrana, nema podsetnika za broj stana/sprat, a nije detektovan ni Meta Pixel. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na emshop.rs (sajt je baš brz i super je što je mejl opcioni!). Primetio sam samo par sitnica na telefonu: iznad forme stoji prazan prostor + dupli naslov ("Detalji naplate"), nema polja za stan/sprat, a nije povezan Meta Pixel. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala i 2 sitne beleške za mobilni checkout, EmShop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za EmShop:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za EmShop: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto je plaćanje 100% pouzećem (390 RSD) za artikle oko 1.500-2.500 din, ako vam nepreuzeti paketi nekad jedu profit, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Hız ve opsiyonel e-posta övgüsü + üstteki 120px boşluk/çift başlık + eksik Meta Pixel + daire alanı eksikliği kanıtlandı.'
    }
  },

  // 5) GRAND SHOP (#64, audit #40)
  {
    auditId: 40,
    analysis: {
      store_summary_tr: 'Grand Shop (grandshop.rs) ev/bahçe pratik ürünleri satan çok hızlı (2.6 sn) ve 10 alanlı temiz bir WooCommerce mağazası. Ancak mobil checkout’ta 3 çok net hata yakalandı: 1) "Država / Region *" kutusunda "Srbija" yazısı yatay olarak yarıya kesik görünüyor, 2) "Ime firme (optional)", "Phone *" gibi İngilizce etiketler ve "Naziv ulice i brij zgrade" ("brij"!) yazım hatası var, 3) GA4 ve Meta Pixel hiç kurulu değil + %100 COD (400 RSD) daire alanı ve telefon kontrolü yok.',
      strengths: [
        {
          title_sr: 'Brzo učitavanje (2,6 s) i veoma kratka mobilna forma bez suvišnih koraka',
          detail_sr: 'Minimalistički checkout sa samo 10 polja i čistim fokusom bez header linkova odlično je postavljen za mobilne kupce.',
          detail_tr: '2.6 sn hız ve üst menüsüz, sadece 10 alanlı odaklanmış mobil checkout yapısı çok iyi.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Polje "Država / Region" seče reč "Srbija" napola + engleske etikete i slovna greška "brij zgrade"',
          detail_sr: 'Na mobilnom checkout-u (390px) u padajućem meniju "Država / Region *" tekst "Srbija" je vertikalno isečen napola pa se jedva čita. Pored toga, stoje engleske etikete ("Ime firme (optional)", "Phone *", "Detalji za prodavca (optional)") i slovna greška u placeholderu adrese: "Naziv ulice i brij zgrade ili kuće" (umesto "broj").',
          evidence: 'Mobilni snimak /checkout/ (390px): isečeno "Srbija"; "Phone *"; "(optional)"; "brij zgrade".',
          business_impact_sr: 'Polomljen prikaz polja Država i slovne/engleske greške na koraku naplate smanjuju poverenje kupaca koji prvi put naručuju.',
          quick_fix_sr: 'U potpunosti sakriti polje "Država / Region" i "Ime firme", prevesti "Phone" u "Telefon" i ispraviti "brij" u "broj zgrade, stan".',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'KRİTİK: "Srbija" kutu içinde yatay kesilmiş, "Phone * / (optional)" İngilizce kalmış ve "brij zgrade" yazım hatası var!'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel',
          detail_sr: 'U kodu prodavnice nisu detektovani ni GA4 ni Meta Pixel.',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Za praktične proizvode za kuću i baštu bez Meta Pixela i GA4 nemate merenje oglasa ni remarketing za napuštene korpe.',
          quick_fix_sr: 'Povezati GA4 i Meta Pixel sa WooCommerce događajima.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Sitede ne GA4 ne de Meta Pixel kurulu değil.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: '100% pouzeće (400 RSD) bez polja za stan/sprat i bez validacije telefona',
          detail_sr: 'Jedini način plaćanja je "Plaćanje pouzećem" (dostava 400 RSD), ali nema polja za stan/sprat/interfon i polje Phone prihvata slova ("abc123").',
          evidence: 'Checkout DOM: 100% COD, Standardna dostava 400 RSD, aptField = false, phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Svaki nepreuzet paket pouzećem pravi ~800 RSD duple poštarine na impulsivnim porudžbinama.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese i stana pre slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '%100 COD (400 RSD) mağazada ayrı daire alanı yok ve telefon alanı harf kabul ediyor.'
        }
      ],
      hook_note_tr: 'GÖZLE GÖRÜLÜR 3 HATA: Mobil checkout’ta "Srbija" yazısı kutu içinde yatay olarak yarıya kesilmiş, "Phone * / (optional)" İngilizce kalmış ve "brij zgrade" ("broj" yerine!) yazım hatası var. Ayrıca GA4/Meta Pixel hiç yok ve %100 COD.',
      growth_opportunities_tr: '• Acil Mobil Checkout Fix (5 dk): Kırık "Država/Srbija" ve "Ime firme" alanlarını gizlemek, "Phone" -> "Telefon" ve "brij" -> "broj, stan" düzeltmek.\n• Analitik: GA4 + Meta Pixel kurulumu.\n• Dürtüsel COD Koruması: 400 RSD kargoda gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, LiteSpeed (GA4 yok, Meta Pixel yok)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'par sitnih grešaka na mobilnom checkout-u ("brij zgrade"), Grand Shop',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na grandshop.rs — sviđa mi se što je sajt brz (2,6 s) i forma kratka bez suvišnih linkova.\n\nPrimetiо sam par sitnica na telefonu koje su verovatno promakle: u polju "Država / Region" reč "Srbija" je isečena napola, u adresi stoji slovna greška "brij zgrade", polje za telefon je ostalo na engleskom ("Phone *"), a nema ni GA4 ni Meta Pixela. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na grandshop.rs (sajt je baš brz i kratka forma!). Primetio sam samo par sitnica koje su verovatno promakle: reč "Srbija" je isečena napola u polju Država, u adresi piše "brij zgrade", a polje Telefon je ostalo "Phone *" (i nema GA4/Pixela). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: par sitnih grešaka na mobilnom checkout-u ("brij zgrade"), Grand Shop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Grand Shop:\n{{REPORT_URL}}\n\nSve se sređuje za 5 minuta i odmah će izgledati znatno čistije na telefonu. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Grand Shop: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će odmah pomoći!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto je plaćanje 100% pouzećem (400 RSD), ako vam neozbiljne porudžbine ili nepreuzeti paketi nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Yarıya kesik "Srbija", "brij zgrade" yazım hatası, İngilizce "Phone *" ve eksik GA4/Meta Pixel gibi %100 tartışmasız görsel kanıtlar kullanıldı.'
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
