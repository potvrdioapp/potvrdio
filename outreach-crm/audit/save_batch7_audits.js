const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) ŠTAMPANE MAJICE (#50, audit #31)
  {
    auditId: 31,
    analysis: {
      store_summary_tr: 'Štampane Majice (stampanemajice.rs) özel tasarım baskılı tişört ve sweatshirt satan bir WooCommerce mağazası. Mobil ürün sayfasında üstteki pembe/turuncu dalgalı başlık bandı ekranın %65’inden fazlasını kaplıyor — ilk ekranda tişörtün sadece yakası görünüyor; ne fiyat (1.200 RSD), ne beden seçimi ne de "Dodaj u korpu" var! Ayrıca header’da sepet ikonu yok ve Meta Pixel kurulu değil.',
      strengths: [
        {
          title_sr: 'Prepoznatljiv, veseo brend stil i brzo učitavanje (3,4 s)',
          detail_sr: 'Vizuelni identitet i printovi (npr. Africa bela majica) odmah deluju originalno i autentično.',
          detail_tr: 'Canlı marka kimliği ve özgün baskı tasarımları dikkat çekici.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Roze baner sa naslovom zauzima preko 65% prvog mobilnog ekrana na stranici proizvoda',
          detail_sr: 'Kada kupac na telefonu (390x844) otvori "Africa - bela majica" (1.200 RSD), gornji roze/narandžasti talasasti baner sa putanjom zauzima gotovo ceo ekran. Na dnu se vidi samo gornji deo majice, dok su cena, izbor veličine i dugme "Dodaj u korpu" daleko ispod preloma. Uz to, u gornjem meniju nema ikonice korpe.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): roze hero baner ~540px visok; bez cene, bez veličina, bez korpe u headeru.',
          business_impact_sr: 'Kupci sa Instagrama/TikToka očekuju da odmah vide celu majicu, cenu i veličinu; kad moraju da skroluju dva ekrana samo da vide cenu, veliki deo odustaje.',
          quick_fix_sr: 'Isključiti veliki talasasti naslovni baner na stranicama proizvoda za mobilni prikaz (krenuti direktno od fotografije majice, cene i veličina) i dodati ikonicu korpe u header.',
          screenshot_key: 'mobile_product',
          summary_tr: 'KRİTİK: Pembe başlık bandı mobil ekranın %65’ini yiyor; ilk ekranda sadece tişörtün yakası görünüyor, fiyat/beden/sepet hiç yok!'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Nedostaje Meta Pixel na D2C brendu štampanih majica',
          detail_sr: 'Na sajtu je povezan GA4, ali Meta Pixel nije detektovan u kodu.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Za majice sa printom Instagram/Facebook remarketing je najjeftiniji izvor prodaje; bez Pixela gubite publiku koja je gledala print ali nije odmah poručila.',
          quick_fix_sr: 'Povezati Meta Pixel za ViewContent, AddToCart i Purchase događaje.',
          screenshot_key: 'mobile_home',
          summary_tr: 'D2C baskılı tişört markasında Meta Pixel hiç kurulu değil.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Majice od 1.200 RSD na pouzeću — jedan nepreuzet paket briše zaradu od 2-3 prodaje',
          detail_sr: 'Kod majica po ceni od 1.200 RSD koje se često štampaju po narudžbini, dupla kurirska poštarina (~800-1.000 RSD) u slučaju nepreuzetog paketa potpuno briše zaradu.',
          evidence: 'Cena proizvoda 1.200 RSD (Africa bela majica) + štampa po porudžbini.',
          business_impact_sr: 'Visoka osetljivost marže na svaku neozbiljnu porudžbinu pouzećem.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati brzu 1-klik potvrdu adrese i veličine pre štampe i slanja.',
          screenshot_key: 'mobile_product',
          summary_tr: '1.200 RSD’lik tişörtte tek bir iade (~800-1.000 RSD çift kargo) 2-3 siparişin tüm kârını siler.'
        }
      ],
      hook_note_tr: 'BÜYÜK MOBİL HATA: Mobil ürün sayfasında pembe dalgalı başlık bandı ekranın %65’ini kaplıyor — ilk ekranda tişörtün sadece yakası görünüyor, fiyat/beden/sepet ikonu yok! Ayrıca Meta Pixel kurulu değil.',
      growth_opportunities_tr: '• Acil Mobil Ürün Sayfası Fix: Ürün sayfalarında dev pembe başlık bandını kaldırıp doğrudan tişört görseli + fiyat + bedenle başlamak; header’a sepet ikonu eklemek.\n• Reklam Takibi: Meta Pixel kurulumu.\n• Düşük Bilet COD Koruması: 1.200 RSD tişörtlerde baskı/kargo öncesi 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, GA4 (Meta Pixel yok)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna stvar na mobilnoj stranici majica, Štampane Majice',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio stampanemajice.rs sa telefona (pogledao sam Africa belu majicu) i printovi su stvarno super.\n\nPrimetiо sam 2 konkretne sitnice na mobilnom koje vam verovatno odnose deo kupaca: gornji roze baner sa naslovom zauzima preko 65% prvog ekrana pa se na telefonu vidi samo kragna majice (bez cene, veličina i korpe u meniju), a nije povezan ni Meta Pixel. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao stampanemajice.rs sa telefona (Africa belu majicu) i primetio par sitnica na mobilnom: gornji roze baner zauzima preko 65% ekrana pa se na prvom ekranu vidi samo kragna majice (bez cene i veličine), a nema ni Meta Pixela. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna stvar na mobilnoj stranici majica, Štampane Majice',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Štampane Majice:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Štampane Majice: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto kod majica od 1.200 RSD jedan nepreuzet paket pouzećem pravi duplu poštarinu koja briše zaradu od više prodaja, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Pembe bandın ekranın %65’ini kaplayıp tişörtün sadece yakasını bırakması + eksik Meta Pixel çok net ve inkar edilemez bir mobil bulgu.'
    }
  },

  // 2) KEDROVA PRIČA (#54, audit #32)
  {
    auditId: 32,
    analysis: {
      store_summary_tr: 'Kedrova Priča (kedrovaprica.rs, Beograd) doğal Sibirya kozmetiği satan, mobil ürün sayfası oldukça başarılı (yapışkan "DODAJ U KORPU" barı, -16% rozeti, Meta Pixel + GA4) bir WooCommerce + Elementor mağazası. Ancak kargo sayfasında D Express yazarken Hakkımızda sayfasında hâlâ AKS geçiyor, mobil ürün sayfasında aynı fiyat (1.990 RSD) 3 kez tekrar ediyor ve Meta reklamlı kozmetik COD siparişlerinde ön teyit yok.',
      strengths: [
        {
          title_sr: 'Odlično urađena mobilna stranica proizvoda sa lepljivom trakom "DODAJ U KORPU"',
          detail_sr: 'Na telefonu (390x844) za "Innature Duo za kosu" odmah se vide slika, popust -16%, status "Na stanju" i jasno zeleno dugme na dnu ekrana, uz aktivne Meta Pixel i GA4.',
          detail_tr: 'Mobil ürün sayfasında indirim rozeti, stok durumu ve yapışkan "DODAJ U KORPU" barı çok başarılı.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Različiti kuriri navedeni na sajtu (D Express na dostavi vs AKS na stranici O nama)',
          detail_sr: 'Na stranici o isporuci naveden je D Express (uz besplatno preuzimanje u TC Sremska / Dorćol / Vračar), dok se na stranici O nama i dalje pominje AKS kurir.',
          evidence: 'Shipping page: D Express; About page: AKS.',
          business_impact_sr: 'Kupci koji proveravaju uslove dostave dobijaju pomešanu informaciju ko donosi paket.',
          quick_fix_sr: 'Uskladiti naziv kurirske službe na svim info stranicama na D Express.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Teslimat sayfasında D Express, Hakkımızda sayfasında hâlâ AKS yazıyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Cena (1.990 / 2.380 RSD) se na mobilnom ekranu ponavlja 3 puta istovremeno',
          detail_sr: 'Na mobilnoj stranici za "Innature Duo za kosu" ista cena stoji na grafici slike, zatim odmah ispod naslova i još jednom u donjoj lepljivoj traci (gde je podvučena linijom kao link).',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): 1990 RSD vidljivo 3 puta na jednom ekranu.',
          business_impact_sr: 'Sitno vizuelno ponavljanje na malom ekranu oduzima prostor za kratak opis koristi proizvoda (zašto ovaj šampon radi).',
          quick_fix_sr: 'U donjoj lepljivoj traci ukloniti podvlačenje cene i prikazati je tek kada kupac skroluje ispod glavne cene.',
          screenshot_key: 'mobile_product',
          summary_tr: 'Aynı fiyat (1.990 RSD) tek mobil ekranda 3 kez üst üste görünüyor ve alt bardaki fiyat link gibi altı çizili.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Impulsivne porudžbine prirodne kozmetike sa Meta oglasa preko D Express pouzeća',
          detail_sr: 'Sa aktivnim Meta Pixelom i duo-paketima kozmetike (tečne bočice od ~2.000 RSD), jedan nepreuzet paket pouzećem preko D Express-a znači duplu poštarinu i rizik oštećenja ambalaže u povratu.',
          evidence: 'Meta Pixel aktivan + D Express + tečna kozmetika (šampon + regenerator).',
          business_impact_sr: 'Dupla poštarina kod paketa od 1.990 RSD može pojesti veći deo marže.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati kratku 1-klik potvrdu adrese i stana pre slanja D Express-om.',
          screenshot_key: 'mobile_product',
          summary_tr: 'Meta reklamlı sıvı kozmetik (1.990 RSD) D Express kapıda ödemede geri dönerse çift kargo marjı eritir.'
        }
      ],
      hook_note_tr: 'Çok iyi mobil ürün sayfası (yapışkan "DODAJ U KORPU" barı), ancak teslimatta D Express yazarken Hakkımızda’da AKS geçiyor ve aynı fiyat tek ekranda 3 kez görünüyor. Meta reklamlı sıvı kozmetikte D Express COD riski.',
      growth_opportunities_tr: '• Tutarlılık & UX: Hakkımızda’daki eski AKS ibaresini D Express’e eşitlemek; alt bardaki fiyat tekrarını sadece scroll sonrası göstermek.\n• COD & D Express: 1.990 RSD’lik sıvı kozmetik setlerinde gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, D Express',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: null, couriers: ['D Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'pohvala i 2 sitne beleške za mobilni sajt, Kedrova Priča',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao kedrovaprica.rs sa telefona (otvorio sam Innature Duo za kosu) i stvarno vam je mobilna stranica proizvoda odlično urađena — lepljiva traka "DODAJ U KORPU" i status "Na stanju" su baš čisti.\n\nPrimetiо sam samo 2 sitnice koje su verovatno promakle: na stranici dostave stoji D Express dok na stranici O nama i dalje stoji AKS, a na mobilnom se ista cena (1.990 RSD) prikazuje tri puta na istom ekranu. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao kedrovaprica.rs sa telefona (mobilna stranica za Innature Duo vam je stvarno super!). Primetio sam samo 2 sitnice koje su verovatno promakle: na dostavi stoji D Express a na O nama još stoji AKS, i cena 1.990 RSD se na telefonu vidi 3 puta na istom ekranu. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala i 2 sitne beleške za mobilni sajt, Kedrova Priča',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Kedrovu Priču:\n{{REPORT_URL}}\n\nČita se za minut. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Kedrovu Priču: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete tečnu kozmetiku pouzećem preko D Express-a uz Meta oglase, ako vam nepreuzeti paketi nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçekten iyi olan mobil ürün sayfalarını övüp (samimiyet) + D Express/AKS çelişkisi ve 3 kez tekrarlanan fiyat gözlemini sundu.'
    }
  },

  // 3) TEDDY KIDS (#55, audit #33)
  {
    auditId: 33,
    analysis: {
      store_summary_tr: 'Teddy Kids (teddykids.rs) bebek arabası, üç tekerlekli bisiklet ve oyuncak satan temiz bir WooCommerce + LiteSpeed mağazası. Mobil checkout’ta 3 somut bulgu var: 1) Latin sitede varsayılan ödeme Kiril harflerle ("Плаћање поузећем") ve teslimat (D Express) ile iade (AKS) kuryeleri çelişiyor, 2) Ayrı daire/kat alanı yok ve telefon alanı harf kabul ediyor, 3) Checkout’un üstündeki arama barı + Država alanı Telefon’u ekran dışına itiyor.',
      strengths: [
        {
          title_sr: 'Čist mobilni checkout sa lepljivim dugmetom "NARUČITE" i jasnom dostavom (389 RSD)',
          detail_sr: 'Forma je pregledna, cena dostave od 389 RSD je jasna, a Meta Pixel i GA4 su već aktivni.',
          detail_tr: 'Yapışkan "NARUČITE" butonu, net 389 RSD kargo ve kurulu Meta Pixel/GA4 artıları.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Mešavina ćirilice ("Плаћање поузећем") na latiničnom sajtu + različiti kuriri (D Express vs AKS)',
          detail_sr: 'Na latiničnom checkout-u podrazumevani metod plaćanja stoji na ćirilici ("Плаћање поузећем") odmah iznad latiničnog "Uplata direktno na račun". Takođe, na stranici dostave stoji D Express, dok u uslovima povrata i dalje stoji AKS.',
          evidence: 'Checkout DOM: payments = ["[DEF] Плаћање поузећем", "Uplata direktno na račun"]; Shipping = D EXPRESS vs Returns = AKS.',
          business_impact_sr: 'Sitne neusklađenosti na samom koraku plaćanja deluju nedovršeno kod novih roditelja koji prvi put kupuju.',
          quick_fix_sr: 'Prebaciti naziv načina plaćanja na latinicu ("Plaćanje pouzećem") i uskladiti naziv kurira na stranici povrata sa D Express-om.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Latin sitede varsayılan ödeme Kiril ("Плаћање поузећем") ve teslimat (D Express) ile iade (AKS) kuryeleri çelişiyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Pretraga, breadcrumb i polje "Država / Region" na vrhu mobilnog checkout-a guraju Telefon van ekrana',
          detail_sr: 'Na mobilnom checkout-u (390x844) za "Tricikl za decu Plavi Retro" (3.799 RSD) gornja traka za pretragu, "PRODAVNICA > KASA" i padajući meni "Država / Region (Srbija)" zauzimaju vrh ekrana, pa kupac mora da skroluje da bi stigao do polja Telefon.',
          evidence: 'Mobilni snimak /kasa/ (390x844): pretraga + breadcrumb + Država iznad adrese; Telefon van prvog ekrana.',
          business_impact_sr: 'Skidanjem pretrage i polja Država na stranici naplate skraćuje se put do dugmeta "NARUČITE" i povećava mobilna konverzija.',
          quick_fix_sr: 'Sakriti pretragu, breadcrumb i polje Država/Region na stranici /kasa/.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Checkout üstündeki arama barı + Država alanı Telefon alanını ilk ekranın dışına itiyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Nema polja za stan/sprat/interfon i Telefon prihvata slova kod gabaritnih tricikala i kolica na pouzeću',
          detail_sr: 'Na formi ne postoji odvojeno polje za stan/sprat/interfon, a polje Telefon prihvata i slova ("abc123") dok je plaćanje pouzećem podrazumevano za gabaritne kutije (tricikli, kolica).',
          evidence: 'Checkout DOM: aptField = false; phoneTest.acceptedLetters = true; COD default = true.',
          business_impact_sr: 'Jedan nepreuzet tricikl ili kolica za bebe preko D Express-a stvara skupu duplu poštarinu koja briše zaradu.',
          quick_fix_sr: 'Dodati opciono polje "Stan / sprat / interfon", validaciju telefona i brzu 1-klik potvrdu adrese pre slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Ayrı daire/interfon alanı yok, telefon harf kabul ediyor ve hacimli bisiklet/bebek arabası kutularında COD teyidi yok.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta Latin sitede varsayılan ödeme Kiril ("Плаћање поузећем"), teslimat (D Express) ile iade (AKS) kuryeleri çelişiyor, ayrı daire alanı yok ve hacimli çocuk bisikleti/bebek arabasında telefon format kontrolsüz.',
      growth_opportunities_tr: '• Checkout Tutarlılığı: "Плаћање поузећем" -> Latin, iade sayfasındaki AKS -> D Express, checkout üstündeki arama + Država gizlenmeli.\n• Hacimli Oyuncak/Bebek COD: Daire/interfon alanı + D Express çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, LiteSpeed, Meta Pixel, GA4, D Express (389 RSD)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['D Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Teddy Kids',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na teddykids.rs (ubacio sam Retro plavi tricikl za decu u korpu). Forma je inače super čista i lepljivo dugme "NARUČITE" odlično radi.\n\nPrimetiо sam 2-3 sitnice koje se lako sređuju: na latiničnom checkout-u način plaćanja stoji na ćirilici ("Плаћање поузећем"), na dostavi stoji D Express dok u uslovima povrata još stoji AKS, a nema odvojenog polja za stan/sprat. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez obaveza.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na teddykids.rs (Retro plavi tricikl u korpi) i primetio par sitnica koje se lako sređuju: plaćanje pouzećem na naplati stoji na ćirilici, na dostavi je D Express a u uslovima povrata još AKS, i nema polja za stan/sprat. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Teddy Kids',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Teddy Kids:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Teddy Kids: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete gabaritne kutije (tricikle, kolica, igračke) pouzećem preko D Express-a, ako vam nepreuzeti paketi nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Retro plavi tricikl"), Kiril "Плаћање поузећем" hatası, D Express/AKS çelişkisi ve eksik daire alanı net kanıt olarak kullanıldı.'
    }
  },

  // 4) KORUS (#56, audit #34)
  {
    auditId: 34,
    analysis: {
      store_summary_tr: 'Korus (korus.rs, Beograd) 49.300 RSD’lik MACtac duvar folyosu ve 3M VHB endüstriyel bantlar satan bir WooCommerce mağazası. Checkout’ta 3 önemli bulgu var: 1) Sitede ne GA4 ne Meta Pixel kurulu, 2) Mobilde "Region / okrug" varsayılan "Beograd" seçili, "Apartman..." placeholder’ı kesiliyor ve kargoda hem "Bez uključenih troškova" hem "790 RSD" seçeneği kafa karıştırıyor, 3) 49.300 RSD’lik rulo folyo varsayılan kapıda ödeme ve telefon format kontrolsüz.',
      strengths: [
        {
          title_sr: 'Prilagođeno B2B/B2C tržištu sa jasnim poljem za PIB i posebnom opcijom za stan/lokal',
          detail_sr: 'Polja za Naziv firme, PIB i stan/lokal su lepo složena za firme i majstore koji poručuju 3M i MACtac materijale.',
          detail_tr: 'B2B alıcılar için PIB ve firma alanları düzenli, ayrı lokal/daire alanı mevcut.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel + nejasna opcija transporta na checkout-u',
          detail_sr: 'Na korus.rs trenutno nema ni GA4 ni Meta Pixela. Takođe, testirano sa "MACtac WallWrap" (49.300 RSD): na naplati kupac bira između "Bez uključenih troškova transporta i otkupa" i "Uključite troškove transporta i otkupa: RSD 790,00", što deluje kao da kupac može sam da isključi trošak dostave.',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false; shipping = ["Bez uključenih troškova...", "Uključite troškove...: RSD 790,00"].',
          business_impact_sr: 'Bez analitike nemate uvid koliko kupaca odustane na checkout-u za artikle od 50.000 RSD, a nejasna opcija za 790 RSD zahteva dodatne telefonske pozive radi pojašnjenja.',
          quick_fix_sr: 'Povezati GA4 (za praćenje prodaja i upita) i jasno razdvojiti "Lično preuzimanje (0 RSD)" od "DExpress dostava (790 RSD)".',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Sitede GA4 ve Meta Pixel hiç yok; kargo seçeneği "nakliye hariç vs 790 RSD dahil" şeklinde kafa karıştırıyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Okrug je unapred podešen na "Beograd", placeholder za stan je odsečen, a početna se učitava 5 s',
          detail_sr: 'Na mobilnom checkout-u (390px) "Region / okrug (opciono)" automatski stoji na "Beograd" za sve kupce u Srbiji, tekst u polju za stan/lokal se seče ("...itd. (ni"), a zbog Države/Okruga polje Telefon pada na samu donju ivicu ekrana.',
          evidence: 'Mobilni snimak checkout-a (390px): Region = "Beograd"; truncated placeholder "(ni"; homeLoadMs = 5001 ms.',
          business_impact_sr: 'Kupci iz drugih gradova dobijaju pogrešan okrug na porudžbini ako ga ne promene.',
          quick_fix_sr: 'Sakriti polja "Država / Region" i "Region / okrug" na mobilnom checkout-u i skratiti placeholder na "Stan / lokal (opciono)".',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Mobilde Okrug varsayılan "Beograd", daire placeholder’ı kesik ("(ni") ve ana sayfa 5 sn’de yükleniyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Rolne folije od 49.300 RSD idu podrazumevano na pouzeće (DExpress) bez validacije telefona',
          detail_sr: 'Plaćanje pouzećem je podrazumevana opcija čak i za rolne od 49.300 RSD, dok polje Telefon prihvata i slova ("abc123") bez format provere.',
          evidence: 'Checkout DOM: MACtac WallWrap 49.300 RSD, COD = default, DExpress, phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod gabaritnih i skupih rolni folije jedan nepreuzet paket preko DExpress-a pravi skupu povratnu poštarinu i rizik oštećenja rolne.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese i porudžbine pre slanja DExpress-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '49.300 RSD’lik endüstriyel folyo rulosu varsayılan kapıda ödeme (DExpress), telefon alanı harf kabul ediyor.'
        }
      ],
      hook_note_tr: '49.300 RSD’lik MACtac rulo folyo varsayılan kapıda ödeme (DExpress) ama sitede GA4/Meta Pixel hiç yok, kargo seçeneği ("nakliye hariç vs 790 RSD") kafa karıştırıyor, Okrug varsayılan "Beograd" ve telefon format kontrolsüz.',
      growth_opportunities_tr: '• Analitik & Kargo Netliği: GA4 kurulumu + "Lično preuzimanje" / "DExpress 790 RSD" ayrımını netleştirmek.\n• Mobil Form: Okrug ("Beograd") ve Država alanlarını gizlemek.\n• Yüksek Değerli B2B/COD: 50.000 RSD’lik ağır rulolarda DExpress çıkışı öncesi 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress (GA4 yok, Meta Pixel yok), DExpress (790 RSD)',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: 'Korus', couriers: ['DExpress'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Korus',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz korus.rs sa telefona (ubacio sam MACtac WallWrap foliju u korpu) i otvorio stranicu za naplatu.\n\nPrimetiо sam 2-3 konkretne sitnice koje mogu da vam pomognu oko online porudžbina: na sajtu trenutno nisu povezani ni Google Analytics ni Meta Pixel, opcija transporta ("Bez uključenih troškova" vs "790 RSD") deluje kao da kupac može sam da isključi poštarinu, a na telefonu je Okrug unapred podešen na "Beograd". Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na korus.rs (MACtac folija u korpi) i primetio par sitnica: na sajtu nema GA4/Pixela, opcija "Bez uključenih troškova vs 790 RSD" može da zbuni kupce, a Okrug je unapred "Beograd". Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Korus',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Korus:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Korus: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete gabaritne i skupe rolne folije pouzećem preko DExpress-a, ako vam nepreuzeti paketi ili ručne telefonske provere nekad uzimaju vreme, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i porudžbine pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '49.300 RSD MACtac folyo + eksik GA4/Pixel + kafa karıştıran 790 RSD kargo seçimi + "Beograd" varsayılanı net kanıt olarak kullanıldı.'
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

// Clean up SSL-error #35 (OURS)
db.prepare("DELETE FROM store_audits WHERE id = 35").run();
