const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) ANIMAL MARKET (#1, audit #46)
  {
    auditId: 46,
    analysis: {
      store_summary_tr: 'Animal Market (animalmarket.rs) evcil hayvan maması satan çok hızlı (2.76 sn) bir WooCommerce + Elementor mağazası. Mobil checkout’ta alttaki yeşil navigasyon barı ("SVE ZA PSE / 🛒1 / SVE ZA MAČKE") doğrudan "Broj telefona *" alanının üstünü kapatıyor, "Regija (opciono)" varsayılan "Vojvodina" seçili, checkout’ta kargo ücreti görünmüyor ve sitede GA4/Meta Pixel hiç yok!',
      strengths: [
        {
          title_sr: 'Brz sajt (2,7 s), Ime i Prezime u jednom redu i jasno polje "Stan, lokal, kuća.."',
          detail_sr: 'Forma je veoma čista, ima odvojeno polje za stan/lokal i učitava se brzo na telefonu.',
          detail_tr: '2.7 sn hız, Ad/Soyad yan yana ve net "Stan, lokal, kuća.." alanı çok temiz.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Donja zelena navigacija ("SVE ZA PSE / MAČKE") prekriva polje "Broj telefona *" na mobilnom checkout-u',
          detail_sr: 'Na mobilnom ekranu naplate (390x844) donja fiksna zelena traka stoji direktno preko polja "Broj telefona *", polje "Regija (opciono)" je unapred podešeno na "Vojvodina" za celu Srbiju, a u pregledu porudžbine se ne vidi cena D Express dostave.',
          evidence: 'Mobilni snimak /checkout/ (390x844): zelena donja traka pokriva input Broj telefona; Regija = "Vojvodina"; shippingMethods = [].',
          business_impact_sr: 'Kupci na telefonu slučajno kliknu na donji meni umesto na polje za telefon, a bez vidljive cene dostave deo kupaca zastane pre potvrde.',
          quick_fix_sr: 'Isključiti donju navigacionu traku na stranici checkout-a, sakriti polja Država i Regija i prikazati tačnu cenu D Express dostave.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Alttaki yeşil menü barı doğrudan "Broj telefona *" kutusunu kapatıyor, Regija varsayılan "Vojvodina" ve kargo ücreti gizli.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel',
          detail_sr: 'Tehnička provera pokazuje da sajt nema ni GA4 ni Meta Pixel u kodu.',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Za hranu za ljubimce (koja se kupuje svakog meseca) bez Pixela gubite podatke za vraćanje kupaca i merenje oglasa.',
          quick_fix_sr: 'Povezati GA4 i Meta Pixel sa WooCommerce prodavnicom.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Sitede ne GA4 ne de Meta Pixel kurulu değil (aylık tekrarlayan mama müşterilerinde veri kaybı).'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: '100% pouzeće preko D Express-a bez validacije telefona',
          detail_sr: 'Jedini način plaćanja je "Plaćanje pouzećem" (D Express, 1-3 dana), dok polje Broj telefona prihvata i slova ("abc123") bez format provere.',
          evidence: 'Checkout DOM: 100% COD, D Express, phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod teških džakova hrane jedan nepreuzet paket pouzećem pravi skupu duplu poštarinu.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese pre slanja D Express-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '%100 COD (D Express) mağazasında telefon alanı harf kabul ediyor ve ağır mama kolilerinde ön teyit yok.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta alttaki yeşil menü ("SVE ZA PSE / MAČKE") doğrudan "Broj telefona *" alanının üstünü kapatıyor, Regija varsayılan "Vojvodina", kargo ücreti gizli ve GA4/Meta Pixel hiç yok!',
      growth_opportunities_tr: '• Mobil Checkout Fix: Checkout’ta alt yeşil menüyü gizlemek, Regija ("Vojvodina")/Država alanlarını kaldırmak ve D Express kargo ücretini göstermek.\n• Analitik: GA4 + Meta Pixel kurulumu.\n• Ağır Mama COD: D Express çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor (GA4 yok, Meta Pixel yok), D Express',
      contact_clues: { contact_person: null, city: null, legal_entity: 'Animal Market', couriers: ['D Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Animal Market',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na animalmarket.rs (ubacio sam Maxi adult 1kg u korpu). Sajt je stvarno brz (2,7 s) i forma je čista.\n\nPrimetiо sam 2-3 konkretne sitnice na telefonu koje verovatno smetaju kupcima: donja zelena traka ("SVE ZA PSE / MAČKE") leži direktno preko polja "Broj telefona", polje Regija je unapred podešeno na "Vojvodina", a na sajtu nisu povezani ni GA4 ni Meta Pixel. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na animalmarket.rs i primetio par sitnica na telefonu: donja zelena traka prekriva polje "Broj telefona", Regija je unapred "Vojvodina", a na sajtu nema GA4/Meta Pixela. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Animal Market',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Animal Market:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Animal Market: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto je plaćanje 100% pouzećem preko D Express-a za hranu za ljubimce, ako vam nepreuzeti teži džakovi nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Alttaki yeşil barın "Broj telefona *" alanını kapatması + "Vojvodina" varsayılanı + eksik GA4/Meta Pixel çok net kanıtlar.'
    }
  },

  // 2) ŠIFONJER (#3, audit #47)
  {
    auditId: 47,
    analysis: {
      store_summary_tr: 'Šifonjer (sifonjer.rs) 3.000+ tekil parçalı ikinci el markalı giyim satan, çok modern koyu tasarımlı bir WooCommerce mağazası. Ancak mobil ana sayfa 5.6 sn’de açılıyor, büyük başlık ve paragraf yüzünden ana CTA butonu ilk ekranın altında kalıyor (metnin son satırı "šifonjer." alttan kesiliyor) ve Meta Pixel kurulu değil.',
      strengths: [
        {
          title_sr: 'Moderan vizuelni identitet, jasna pretraga (3.000+ artikala) i prag besplatne dostave (3.000 RSD)',
          detail_sr: 'Tamna hero sekcija, čista traka za pretragu na vrhu i oznaka "Besplatna dostava preko 3.000 RSD" odmah ulivaju poverenje.',
          detail_tr: 'Modern koyu hero, 3.000+ ürün araması ve 3.000 RSD ücretsiz kargo bandı çok şık.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Na prvom mobilnom ekranu nema dugmeta za ponudu (tekst je isečen na dnu) + učitavanje 5,6 s',
          detail_sr: 'Na mobilnoj početnoj stranici (390x844) veliki naslov od 4 reda i opis ispod fotografije zauzimaju ceo ekran tako da se poslednja reč "šifonjer." seče na dnu, a glavno dugme za ulazak u ponudu uopšte nije vidljivo bez skrolovanja. Uz to, početna se učitava 5,6 sekundi.',
          evidence: 'Mobilni snimak početne (390x844): reč "šifonjer." presečena na donjoj ivici bez vidljivog CTA dugmeta; homeLoadMs = 5633 ms.',
          business_impact_sr: 'Posetioci na telefonu vole da jednim klikom odmah vide novu ponudu — skriveno dugme i 5,6 s učitavanja smanjuju broj klikova ka proizvodima.',
          quick_fix_sr: 'Smanjiti veličinu hero naslova za ~15% na mobilnom i postaviti jasno dugme "Pogledaj novu ponudu" odmah ispod naslova (pre opisa), uz WebP kompresiju.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil ilk ekranda ana CTA butonu görünmüyor ("šifonjer." yazısı alttan kesiliyor) ve sayfa 5.6 sn’de yükleniyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Nedostaje Meta Pixel na second-hand modnoj prodavnici sa 3.000+ artikala',
          detail_sr: 'Na sajtu radi Google Analytics (GA4), ali Meta Pixel nije detektovan u kodu stranice.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Za second-hand brendiranu garderobu Instagram remarketing je najefikasniji kanal da vratite kupce čim stignu novi komadi.',
          quick_fix_sr: 'Povezati Meta Pixel sa WooCommerce-om za praćenje pregleda artikala i korpi.',
          screenshot_key: 'mobile_home',
          summary_tr: '3.000+ ürünlü moda mağazasında GA4 var ama Meta Pixel hiç kurulu değil.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Unikatni pojedinačni komadi + besplatna dostava već preko 3.000 RSD',
          detail_sr: 'Svaki komad garderobe u Šifonjeru je jedinstven (1 komad na stanju), a besplatna dostava počinje već od 3.000 RSD. Ako kupac ne preuzme paket pouzećem, plaćate duplu poštarinu i unikatan komad je danima skinut sa sajta dok je u povratu.',
          evidence: 'Gornja traka: "BESPLATNA DOSTAVA PREKO 3.000 RSD" + unikatna polovna garderoba.',
          business_impact_sr: 'Jedan nepreuzet paket briše zaradu i blokira jedini primerak tog artikla.',
          quick_fix_sr: 'Za porudžbine pouzećem uvesti brzu 1-klik potvrdu adrese i porudžbine pre pakovanja.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Tekil stoklu ikinci el giyim + 3.000 RSD ücretsiz kargo: iade hem çift navlun yazar hem tekil parçayı günlerce satıştan düşürür.'
        }
      ],
      hook_note_tr: 'Çok şık yeni koyu tasarım ama ilk mobil ekranda CTA butonu görünmüyor ("šifonjer." yazısı alttan kesiliyor), açılış 5.6 sn ve Meta Pixel yok. 3.000 RSD ücretsiz kargo + tekil stokta iade zararı çok yüksek.',
      growth_opportunities_tr: '• Mobil Hero CRO: Başlığı biraz küçültüp "Pogledaj novu ponudu" butonunu ilk ekrana almak + 5.6 sn açılışı WebP/cache ile hızlandırmak.\n• Remarketing: Meta Pixel kurulumu.\n• Tekil Stok COD: 3.000 RSD üzeri ücretsiz kargo paketlerinde gönderim öncesi 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, GA4 (Meta Pixel yok)',
      contact_clues: { contact_person: null, city: null, legal_entity: 'Šifonjer', couriers: [], free_shipping_threshold: '3.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'pohvala za dizajn i 2 sitne beleške za mobilni, Šifonjer',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio sifonjer.rs sa telefona — novi tamni dizajn i pretraga za 3.000+ artikala izgledaju stvarno odlično.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje se brzo sređuju: na prvom ekranu se poslednja reč opisa ("šifonjer.") seče na dnu bez vidljivog dugmeta za ulazak u ponudu, stranica se učitava 5,6 sekundi, a nije povezan Meta Pixel za Instagram remarketing. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao sifonjer.rs sa telefona — tamni dizajn vam je stvarno odličan! Primetio sam samo 2-3 sitnice na mobilnom: na prvom ekranu se tekst seče na dnu bez dugmeta za ponudu, učitava se 5,6 s i nije povezan Meta Pixel. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala za dizajn i 2 sitne beleške za mobilni, Šifonjer',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Šifonjer:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Šifonjer: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto je svaki komad u Šifonjeru unikatan (1 komad na stanju) i nudite besplatnu dostavu već preko 3.000 din, ako vam nepreuzeti paketi pouzećem nekad prave duplu poštarinu i drže komad van prodaje, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Şık koyu tasarıma övgü + kesilen "šifonjer." metni ve ekran dışı CTA + 5.6 sn hız + eksik Meta Pixel kanıtları kullanıldı.'
    }
  },

  // 3) PIKSHOP (#53, audit #49)
  {
    auditId: 49,
    analysis: {
      store_summary_tr: 'Pikshop (pikshop.rs) ahşap çocuk mutfakları ve Montessori oyuncak/dolaplar (13.200 RSD) satan, 2.58 sn ile çok hızlı bir WooCommerce + Woodmart mağazası. Ancak mobil checkout’ta 20 görünür alan var, yukarı-çık (^) butonu doğrudan "Poštanski broj *" kutusunu kapatıyor, checkout’ta kargo ücreti görünmüyor ve 13.200 RSD’lik hacimli mobilyada telefon format kontrolsüz.',
      strengths: [
        {
          title_sr: 'Veoma brz sajt (2,5 s), aktivni Meta Pixel + GA4 i odvojeno polje za stan',
          detail_sr: 'Zahvaljujući LiteSpeed-u sajt radi veoma glatko, kupci imaju i pouzeće i online karticu, a polje za apartman/stan je jasno odvojeno.',
          detail_tr: '2.5 sn hız, kurulu Meta Pixel/GA4, kart + COD ve ayrı daire alanı çok iyi.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Strelica za povratak na vrh (^) preklapa polje "Poštanski broj *" + 20 polja na mobilnom checkout-u',
          detail_sr: 'Na mobilnom checkout-u (390px) za "Sistem za odlaganje Meda-L" (13.200 RSD) bela okrugla strelica leži direktno preko polja "Poštanski broj *", dok suvišna polja (Naziv kompanije, Država/Region, Okrug) guraju polje Telefon van prvog ekrana.',
          evidence: 'Mobilni snimak /checkout/ (390px): strelica (^) preko Poštanski broj; 20 vidljivih polja.',
          business_impact_sr: 'Roditelji na telefonu lako slučajno kliknu strelicu na vrh usred popunjavanja adrese, a 20 polja bespotrebno produžava kupovinu.',
          quick_fix_sr: 'Isključiti scroll-to-top dugme na stranici checkout-a i sakriti polja Naziv kompanije, Država/Region i Okrug.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Yukarı-çık (^) butonu doğrudan "Poštanski broj *" üstüne biniyor ve 20 alanlı form Telefon’u aşağı itiyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Gabaritni drveni nameštaj za decu (13.200 RSD) na pouzeću bez vidljive cene dostave i validacije telefona',
          detail_sr: 'Plaćanje pouzećem je podrazumevano za gabaritni artikal od 13.200 RSD, u pregledu porudžbine nije prikazana cena dostave (BEX/AKS), a polje Telefon prihvata i slova ("abc123").',
          evidence: 'Checkout DOM: Meda-L 13.200 RSD, COD = default, shippingMethods = [], phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod velikih drvenih kuhinjica i polica za decu jedan nepreuzet paket znači skupu duplu poštarinu i rizik oštećenja kutije.',
          quick_fix_sr: 'Jasno prikazati da li je dostava besplatna ili kolika je cena na checkout-u, dodati validaciju telefona i 1-klik potvrdu adrese pre slanja.',
          screenshot_key: 'desktop_checkout',
          summary_tr: '13.200 RSD’lik hacimli ahşap çocuk mobilyasında kargo ücreti görünmüyor, COD varsayılan ve telefon format kontrolsüz.'
        }
      ],
      hook_note_tr: '2.58 sn ile çok hızlı site ama mobil checkout’ta 20 alan var, yukarı-çık (^) butonu "Poštanski broj *" kutusunu kapatıyor ve 13.200 RSD’lik hacimli çocuk mobilyasında ("Meda-L") kargo ücreti görünmüyor + telefon format kontrolsüz.',
      growth_opportunities_tr: '• Mobil Checkout UI: Checkout’ta yukarı-çık butonunu kapatmak + Kompanija/Država/Okrug alanlarını gizleyip formu yarıya indirmek.\n• Şeffaf Kargo & COD: Checkout’ta kargo bilgisini göstermek + 13.000+ RSD ahşap mobilyalarda BEX/AKS öncesi 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, LiteSpeed, Meta Pixel, GA4, BEX/AKS',
      contact_clues: { contact_person: null, city: null, legal_entity: 'Pikshop', couriers: ['BEX', 'AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Pikshop',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na pikshop.rs (ubacio sam Sistem za odlaganje Meda-L u korpu). Sajt radi stvarno brzo (2,5 s) i pregledno.\n\nPrimetiо sam 2-3 konkretne sitnice na telefonu koje se lako sređuju: strelica za povratak na vrh stoji direktno preko polja "Poštanski broj", forma ima 20 polja (Naziv kompanije, Država, Okrug guraju Telefon van prvog ekrana), a u pregledu porudžbine se ne vidi linija za dostavu. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na pikshop.rs (Meda-L u korpi, sajt je baš brz!). Primetio sam samo par sitnica na telefonu: strelica za vrh prekriva "Poštanski broj", 20 polja gura Telefon van ekrana, a ne vidi se linija za dostavu. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Pikshop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Pikshop:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Pikshop: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete gabaritne drvene kuhinjice i sisteme za odlaganje (13.000+ RSD) pouzećem, ako vam nepreuzeti paketi nekad prave skupu duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Hız övgüsü + "Meda-L" gerçek ürünü + yukarı-çık çakışması + 20 alan + gizli kargo satırı net kanıt olarak kullanıldı.'
    }
  },

  // 4) HOMEQUEEN (#58, audit #50)
  {
    auditId: 50,
    analysis: {
      store_summary_tr: 'HomeQueen (homequeen.rs) flanel nevresim, yorgan ve ölçüye özel perde satan bir WooCommerce mağazası. Mobil checkout’ta İngilizce etiketler ("Country / Region *", "Apartment, suite, unit, etc. (optional)") kalmış, kargo ücreti görünmüyor, sitede GA4/Meta Pixel hiç yok ve kapıda ödemede 7 iş gününe kadar teslimat süresi + özel ölçü perde kombinasyonu yüksek cayma/iade riski taşıyor.',
      strengths: [
        {
          title_sr: 'Pregledna forma sa Ime i Prezime u jednom redu i odvojenim poljem za stan',
          detail_sr: 'Polja za unos su čista i lako čitljiva na telefonu, a na sajtu je jasno istaknuta cena jorgana na akciji (3.400 RSD).',
          detail_tr: 'Ad/Soyad yan yana ve okunaklı mobil form yapısı.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Neprevedena engleska polja na srpskom checkout-u ("Country / Region *", "Apartment, suite...") + skrivena cena dostave',
          detail_sr: 'Na mobilnom checkout-u (390px) za "Jorgan 140x200" (3.400 рсд) usred srpske forme stoje engleski nazivi "Country / Region *" i "Apartment, suite, unit, etc. (optional)", valuta na proizvodima je na ćirilici ("рсд"), a na naplati uopšte nije prikazana cena dostave.',
          evidence: 'Mobilni snimak /checkout/ (390px): "Country / Region *", "Apartment, suite, unit, etc. (optional)"; shippingMethods = [].',
          business_impact_sr: 'Mešavina engleskog, latinice i ćirilice uz skrivenu cenu dostave spušta poverenje kupaca na koraku plaćanja.',
          quick_fix_sr: 'Sakriti polja Country/Region, Naziv kompanije i Okrug, prevesti polje za stan na "Stan, sprat, interfon (opciono)" i prikazati cenu dostave na naplati.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Checkout’ta İngilizce "Country / Region *" ve "Apartment, suite..." kalmış, kargo ücreti gizli ve fiyatta Kiril "рсд" karışmış.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na sajtu nisu povezani ni Google Analytics (GA4) ni Meta Pixel',
          detail_sr: 'Tehnička provera pokazuje da sajt nema ni GA4 ni Meta Pixel.',
          evidence: 'Tehnička provera: hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Bez Pixela i analitike ne možete da pratite oglase niti da vraćate posetioce koji su gledali zavese ili posteljine.',
          quick_fix_sr: 'Povezati GA4 i Meta Pixel sa WooCommerce-om.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Sitede ne GA4 ne de Meta Pixel kurulu değil.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Rok isporuke do 7 radnih dana na pouzeću + zavese po meri i gabaritni jorgani',
          detail_sr: 'U uslovima stoji "rok isporuke je do 7 radnih dana u slučaju plaćanja robe pouzećem", a polje Telefon prihvata i slova ("abc123"). Kod dužeg čekanja (do 7 dana) kupci na pouzeću češće zaborave porudžbinu, a zavese po meri se ne mogu prodati drugome.',
          evidence: 'Returns page: "do 7 radna dana u slučaju plaćanja robe pouzećem"; 100% COD; phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Vraćen gabaritan jorgan ili zavesa šivena po meri znači duplu poštarinu i direktan gubitak materijala.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese i porudžbine pre šivenja/slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Kapıda ödemede 7 iş günü teslimat + ölçüye özel perde / hacimli yorgan = yüksek unutulma ve iade riski.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta İngilizce "Country / Region *" ve "Apartment, suite..." kalmış, kargo ücreti gizli ve GA4/Meta Pixel hiç yok. Kapıda ödemede 7 iş gününe kadar teslimat + ölçüye özel perde/yorgan yüksek iade riski taşıyor.',
      growth_opportunities_tr: '• Mobil Checkout Temizliği: İngilizce etiketleri çevirmek, Country/Okrug/Kompanija alanlarını gizlemek ve kargo ücretini göstermek.\n• Analitik: GA4 + Meta Pixel kurulumu.\n• Ölçüye Özel / 7 Gün COD: Dikim/kargo öncesi 1-tık müşteri ve adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress (GA4 yok, Meta Pixel yok)',
      contact_clues: { contact_person: null, city: null, legal_entity: 'HomeQueen', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, HomeQueen',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na homequeen.rs (ubacio sam Jorgan 140x200 u korpu).\n\nPrimetiо sam 2-3 konkretne sitnice na telefonu koje se brzo sređuju: usred srpske forme ostala su engleska polja ("Country / Region *" i "Apartment, suite, unit, etc."), na naplati se ne vidi cena dostave, a na sajtu nisu povezani ni GA4 ni Meta Pixel. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na homequeen.rs (Jorgan 140x200 u korpi) i primetio par sitnica na telefonu: ostala su engleska polja ("Country / Region", "Apartment, suite..."), ne vidi se cena dostave i nema GA4/Meta Pixela. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, HomeQueen',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za HomeQueen:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za HomeQueen: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam u uslovima rok isporuke do 7 radnih dana za pouzeće. Kod gabaritnih jorgana i zavesa po meri jedan nepreuzet paket pravi duplu poštarinu i gubitak, pa sam za to razvio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu porudžbine i adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Jorgan 140x200"), İngilizce "Country / Region" + "Apartment, suite..." alanları, gizli kargo ve eksik GA4/Pixel net kanıt olarak kullanıldı.'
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

// Clean up anti-bot #48 (Greenshop)
db.prepare("DELETE FROM store_audits WHERE id = 48").run();
