// Saves expert audits for Batch 12 (2 RS .com + 4 ME stores: #56-#61)
// and applies them to CRM stores & nopitch outreach templates.
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) KANIN OBUĆA (#16, audit #56)
  {
    auditId: 56,
    analysis: {
      store_summary_tr: 'Kanin Obuća (kaninobuca.com, Niš) siparişe göre 5-20 günde el yapımı deri ayakkabı (9.000 RSD) üreten bir WooCommerce mağazası. Checkout’ta İngilizce "SHIPMENT" etiketi ve diyakritiksiz metinler ("Placanje Pouzecem", "LICNO PREUZIMANJE") duruyor; mobil açılış 7.8 sn, Meta Pixel yok, 17 görünür alan + telefon harf kabul ediyor.',
      strengths: [
        {
          title_sr: 'Jasno istaknut rok izrade i izbor kartičnog plaćanja',
          detail_sr: 'Kupac odmah vidi da izrada traje 5 do 20 dana i može da plati karticom ili pouzećem, uz jasan trošak dostave od 500 RSD.',
          detail_tr: 'Üretim süresi (5-20 gün), kartlı ödeme seçeneği ve 500 RSD kargo ücreti açıkça belirtilmiş.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na naplati stoji engleski "SHIPMENT" i tekst bez naših slova ("Placanje Pouzecem")',
          detail_sr: 'U pregledu porudžbine (testirano za Plitke cipele K3000/GR Duvan Braon, 9.000 RSD) red za dostavu je na engleskom ("SHIPMENT"), dok su opcije ispisane bez kvačica ("BRZA POSTA", "LICNO PREUZIMANJE", "Placanje Pouzecem").',
          business_impact_sr: 'Kod ručno rađene kožne obuće od 9.000 RSD sitni neprevedeni detalji na koraku plaćanja smanjuju osećaj sigurnosti kod novih kupaca.',
          quick_fix_sr: 'Prevesti "SHIPMENT" u "Dostava" i dopisati dijakritike u nazivima metoda dostave i plaćanja ("Brza pošta", "Lično preuzimanje", "Plaćanje pouzećem").',
          screenshot_key: 'desktop_checkout',
          evidence: 'Desktop checkout prikazuje oznaku "SHIPMENT" i opcije bez dijakritika ("BRZA POSTA", "LICNO PREUZIMANJE", "Placanje Pouzecem").',
          summary_tr: 'Ödeme özetinde İngilizce "SHIPMENT" ve Sırpça aksansız seçenekler var.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Sporije učitavanje na mobilnom (7,8 s) i polja "FIRMA" i "DRŽAVA" guraju Telefon na dno',
          detail_sr: 'Početna stranica na mobilnom se učitava 7,8 sekundi, a na formi naplate veliki naslov, blok za kupon i polja "FIRMA" i "DRŽAVA (Srbija)" zauzimaju vrh ekrana pa polje za telefon ostaje tek na samom dnu prvog ekrana. Nema ni posebnog polja za stan i sprat.',
          business_impact_sr: 'Deo kupaca sa Instagrama i mobilne pretrage odustane pre otvaranja sajta, a dodatna polja nepotrebno produžavaju naručivanje.',
          quick_fix_sr: 'Optimizovati slike na početnoj da učitavanje padne ispod 3 s, sakriti polja "FIRMA" i "DRŽAVA" na mobilnom i dodati opciono polje za stan/sprat.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Mobilno učitavanje traje 7,8 s; forma ima 17 vidljivih polja bez odvojenog polja za stan/sprat.',
          summary_tr: 'Mobil açılış 7.8 sn, 17 görünür alan var ve daire/kat alanı eksik.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Izrada obuće traje 5–20 dana na pouzeće bez provere telefona (i bez Meta Pixela)',
          detail_sr: 'Polje "BROJ TELEFONA" prihvata i slova bez provere formata dok je plaćanje pouzećem podrazumevano za obuću koja se pravi po porudžbini. Takođe, na sajtu nije povezan Meta Pixel za praćenje rezultata oglasa.',
          business_impact_sr: 'Pogrešan broj ili odustajanje posle 10–15 dana čekanja na izradu znači nepreuzet par obuće, duplu poštarinu i zarobljen unikatni broj na lageru.',
          quick_fix_sr: 'Uvesti proveru formata broja telefona, kratku 1-klik potvrdu porudžbine pre početka izrade i povezati Meta Pixel.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Polje za telefon prihvata unos "abc123" bez greške; Meta Pixel nije pronađen na sajtu.',
          summary_tr: '5-20 gün özel üretim ayakkabıda kapıda ödeme varsayılan, telefon doğrulaması ve Meta Pixel yok.'
        }
      ],
      hook_note_tr: '9.000 RSD özel üretim deri ayakkabıda checkout’ta "SHIPMENT" İngilizce kalmış, mobil açılış 7.8 sn, 17 alan var ve telefon doğrulaması + Meta Pixel eksik.',
      growth_opportunities_tr: '• Hızlı Checkout Fix: "SHIPMENT" -> "Dostava", aksan düzeltmeleri, FIRMA/DRŽAVA gizleme ve WebP hızlandırma.\n• Özel Üretim COD Koruması: 5-20 gün üretim öncesi 1-tık sipariş teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, GA4, NestPay',
      contact_clues: { contact_person: null, city: 'Niš', legal_entity: 'Kanin Obuća', couriers: ['Brza pošta'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Kanin Obuća',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz kaninobuca.com sa telefona kao kupac (ubacio sam plitke cipele K3000/GR u korpu).\n\nPrimetio sam par konkretnih sitnica na stranici naplate: u pregledu porudžbine stoji engleski naziv "SHIPMENT" i opcije bez naših slova ("Placanje Pouzecem"), mobilna početna se otvara oko 7,8 sekundi, a polje za telefon prima i slova kod obuće koja se izrađuje po porudžbini. Napravio sam kratku belešku od 1 minut sa snimcima ekrana za vašeg programera, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam pošaljem link?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na kaninobuca.com kao kupac i primetio par sitnica: u korpi stoji engleski "SHIPMENT" i "Placanje Pouzecem", mobilni sajt se sporije otvara (7,8 s) i polje za telefon nema proveru formata. Napravio sam kratku belešku sa snimcima ekrana, potpuno besplatno — mogu li da pošaljem link? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Kanin Obuća',
      email_report_delivery_body: `Poštovani,\n\nEvo kratkog pregleda sa snimcima ekrana koji sam pripremio za Kanin Obuću:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratkog pregleda sa snimcima ekrana za Kanin Obuću: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam da ručna izrada cipela traje 5 do 20 dana, a pouzeće je podrazumevana opcija. Kod takvih porudžbina jedan nepreuzet par brzo napravi trošak, pa sam napravio mali WooCommerce dodatak (Potvrdio) za brzu 1-klik potvrdu porudžbine pre izrade/slanja. Ako vam je to zanimljivo, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '"SHIPMENT" + 5-20 gün özel üretimde kapıda ödeme riski çok güçlü, somut kancalar.'
    }
  },

  // 2) LJULJUŠKA (#32, audit #57)
  {
    auditId: 57,
    analysis: {
      store_summary_tr: 'Ljuljuška (ljuljuska.com, Karlovčić/Srem) 8.800 RSD el yapımı çocuk salıncağı satan şık bir WooCommerce + Elementor mağazası. Ancak fiyat formatı "rsd8.800,00" şeklinde bozuk, Okrug tüm Sırbistan için "Srem" kilitli, varsayılan ödeme havale ("Uplata na račun") ve telefon alanı harf kabul ediyor.',
      strengths: [
        {
          title_sr: 'Čist dizajn, polje za stan/sprat i aktivna analitika',
          detail_sr: 'Sajt već ima odvojeno polje za stan/sprat na naplati, jasan trošak Post Express dostave (500 RSD) i povezane GA4 i Meta Pixel.',
          detail_tr: 'Temiz tasarım, ayrı daire/kat alanı, net 500 RSD Post Express kargo ve kurulu GA4 + Meta Pixel.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Format cene stoji kao "rsd8.800,00" i uplata na račun je izabrana pre pouzeća',
          detail_sr: 'Na stranici proizvoda i na naplati (testirano za Gnezdo Ljuljašku) cena se ispisuje malim slovima ispred broja bez razmaka ("rsd8.800,00", "rsd500,00"). Uz to, podrazumevano plaćanje je "Uplata na račun" preko predračuna, dok je "Plaćanje pouzećem" tek druga opcija.',
          business_impact_sr: 'Većina roditelja koji naručuju sa telefona očekuje pouzeće na jedan klik; podrazumevana uplata po predračunu stvara dodatno trenje i deo kupaca odustane.',
          quick_fix_sr: 'U WooCommerce → Podešavanja prebaciti simbol valute na "RSD" desno sa razmakom ("8.800,00 RSD") i staviti "Plaćanje pouzećem" na prvo mesto.',
          screenshot_key: 'desktop_checkout',
          evidence: 'Cene na checkout-u se prikazuju kao "rsd8.800,00" i "rsd9.300,00"; podrazumevana metoda je uplata na račun.',
          summary_tr: 'Fiyat "rsd8.800,00" yazıyor ve varsayılan ödeme kapıda ödeme yerine havale.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Polje "Okrug (opciono)" je unapred podešeno na "Srem" za sve kupce u Srbiji',
          detail_sr: 'Na mobilnom checkout-u iznad polja za telefon stoje "Naziv kompanije", "Država / Region (Srbija)" i "Okrug (opciono)" u kojem je svim kupcima unapred izabran "Srem", što nepotrebno širi formu i zbunjuje kupce iz drugih gradova.',
          business_impact_sr: 'Kupci iz Beograda, Novog Sada ili Niša zastaju da promene Okrug ili ostave "Srem" na adresi, što produžava unos na telefonu.',
          quick_fix_sr: 'Sakriti polja "Okrug", "Naziv kompanije" i "Država / Region" na mobilnoj stranici naplate.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Na mobilnom snimku naplate polje Okrug stoji unapred podešeno na "Srem", uz 15 vidljivih polja.',
          summary_tr: 'Okrug alanı tüm müşteriler için "Srem" seçili geliyor ve formu uzatıyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Polje Telefon prihvata i slova kod slanja gabaritnih ljuljaški Post Express-om',
          detail_sr: 'U polje za telefon je moguće uneti slova bez upozorenja o pogrešnom formatu, što kod slanja većih paketa poput Gnezdo ljuljaške povećava rizik da kurir ne dobije kupca.',
          business_impact_sr: 'Svaki nepreuzet gabaritni paket stvara duplu poštarinu i bespotrebno vreme pakovanja i vraćanja.',
          quick_fix_sr: 'Dodati proveru formata broja telefona i kratku potvrdu adrese pre slanja gabaritnih paketa.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Polje Telefon prihvata unos "abc123" bez blokade formata.',
          summary_tr: 'Hacimli salıncak paketlerinde telefon doğrulaması yok.'
        }
      ],
      hook_note_tr: 'Fiyat formatı "rsd8.800,00" bozuk, Okrug herkeste "Srem" seçili ve varsayılan ödeme kapıda ödeme yerine havale.',
      growth_opportunities_tr: '• 10 dk WooCommerce Fix: "8.800,00 RSD" formatı, kapıda ödemeyi üste almak ve Okrug/Kompanija gizlemek.\n• Hacimli Paket COD Koruması: Post Express öncesi telefon doğrulama ve 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, Post Express',
      contact_clues: { contact_person: null, city: 'Karlovčić (Srem)', legal_entity: 'Ljuljuška', couriers: ['Post Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Ljuljuška',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz ljuljuska.com sa telefona kao kupac (ubacio sam Gnezdo Ljuljašku u korpu).\n\nPrimetio sam par sitnica na stranici naplate koje se lako srede: cene se ispisuju kao "rsd8.800,00" (malim slovima ispred broja), polje Okrug je unapred podešeno na "Srem" za sve kupce u Srbiji, a uplata na račun stoji ispred pouzeća. Napravio sam kratku belešku od 1 minut sa snimcima ekrana za vašeg programera, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam pošaljem link?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na ljuljuska.com i primetio par sitnica: cene stoje kao "rsd8.800,00", Okrug je unapred podešen na "Srem" za sve kupce, a uplata na račun stoji ispred pouzeća. Napravio sam kratku belešku sa snimcima ekrana, potpuno besplatno — mogu li da pošaljem link? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Ljuljuška',
      email_report_delivery_body: `Poštovani,\n\nEvo kratkog pregleda sa snimcima ekrana koji sam pripremio za Ljuljušku:\n{{REPORT_URL}}\n\nSve stavke su 10-ak minuta posla u WooCommerce podešavanjima. Slobodno javite ako bilo šta treba da pojasnim.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratkog pregleda sa snimcima ekrana za Ljuljušku: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, kod gabaritnih paketa kao što su ljuljaške koje idu Post Express-om na pouzeće, jedan nepreuzet paket brzo pojede zaradu. Za to sam napravio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '"rsd8.800,00" + "Srem" varsayılan Okrug + havale varsayılanı çok net, hemen ikna edici bulgular.'
    }
  },

  // 3) TRONSHOP CRNA GORA (#68, audit #58)
  {
    auditId: 58,
    analysis: {
      store_summary_tr: 'TronShop Crna Gora (tronshop.me, Podgorica) Woodmart tabanlı büyük bir WooCommerce mağazası. Checkout’ta ücretsiz kargo barında matematiksel çelişki var ("Kupi jos 70.01 € do 50 eura" yazıyor ama eşik 100 €!), breadcrumb "ORGANIZOVATI KUPOVINU" şeklinde bozuk çeviri, mobilde sarı sohbet balonu alt menüyü ve Telefon alanını kapatıyor.',
      strengths: [
        {
          title_sr: 'Jasan rok isporuke (1–2 radna dana) i aktivna analitika',
          detail_sr: 'Kupac odmah vidi cenu dostave (5,00 €) i rok 1–2 radna dana, a GA4 i Meta Pixel su već aktivni na sajtu.',
          detail_tr: 'Teslimat ücreti (5 €), 1-2 iş günü süre ve GA4 + Meta Pixel kurulu.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Kontradiktorna poruka za besplatnu dostavu: "Kupi još 70.01 € do 50 eura"',
          detail_sr: 'U gornjoj traci sajta piše "BESPLATNA ISPORUKA ZA IZNOS VEĆI OD 100 EURA", dok na stranici naplate stoji poruka "Kupi jos 70.01 € do 50 eura i ostvari pravo za BESPLATNU dostavu!" (računa razliku do 100 €, ali u tekstu je ostalo staro "50 eura"). Takođe, u koracima kupovine stoji neobičan prevod "ORGANIZOVATI KUPOVINU".',
          business_impact_sr: 'Kupac koji vidi "još 70 € do 50 €" gubi poverenje u tačnost obračuna na kasi, što direktno obara konverziju.',
          quick_fix_sr: 'Izmeniti tekst trake besplatne dostave iz "do 50 eura" u "do 100 €" i promeniti naslov koraka "ORGANIZOVATI KUPOVINU" u "NAPLATA".',
          screenshot_key: 'desktop_checkout',
          evidence: 'Gornja traka navodi prag od 100 €, dok traka na checkout-u prikazuje "Kupi jos 70.01 € do 50 eura".',
          summary_tr: 'Ücretsiz kargo barında "70.01 € daha ekle 50 €’ya ulaş" yazan açık matematik/metin hatası var.'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Chat ikonica na mobilnom prekriva donji meni i polje za telefon (18 polja na formi)',
          detail_sr: 'Na mobilnom ekranu žuta chat ikonica sa crvenom oznakom "1" leži direktno preko dugmeta "Top ponuda" i strelice za vrh stranice, a forma ima čak 18 vidljivih polja (uključujući Naziv firme, Država/Regija, Regija i Poštanski broj opciono) pa je polje Telefon potpuno van prvog ekrana. Početna se učitava 6,0 s.',
          business_impact_sr: 'Preklapanje dugmadi na dnu mobilnog ekrana i duga forma sa 18 polja prave nepotrebno trenje kupcima sa telefona.',
          quick_fix_sr: 'Pomeriti chat ikonicu iznad donje navigacije (ili je sakriti na stranici naplate) i skratiti mobilnu formu na 7–8 obaveznih polja.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Na mobilnom checkout-u (390px) chat ikonica prekriva "Top ponuda" i strelicu za povratak na vrh; forma ima 18 vidljivih polja.',
          summary_tr: 'Mobilde sohbet balonu alt menüyü kapatıyor ve 18 alanlı form Telefonu ekran dışına itiyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Plaćanje pouzećem bez provere broja telefona kod kurirske dostave od 5,00 €',
          detail_sr: 'Polje Telefon prihvata i slova bez provere formata, dok je plaćanje pouzećem podrazumevano za sve narudžbine sa dostavom od 5,00 €.',
          business_impact_sr: 'Jedan pogrešno upisan broj ili nepreuzet paket kod pouzeća stvara dupli trošak kurirske dostave koji kod jeftinijih artikala briše maržu.',
          quick_fix_sr: 'Uvesti validaciju formata crnogorskog broja telefona i kratku potvrdu porudžbine pre predaje kuriru.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Polje Telefon prihvata unos "abc123" bez greške dok je pouzeće podrazumevana opcija.',
          summary_tr: '5 € kargo + kapıda ödeme varsayılan, telefon doğrulaması yok.'
        }
      ],
      hook_note_tr: 'Checkout’ta "Kupi jos 70.01 € do 50 eura" çelişkisi + "ORGANIZOVATI KUPOVINU" çevirisi + mobilde alt menüyü kapatan sohbet balonu.',
      growth_opportunities_tr: '• Acil Checkout Fix: "do 50 eura" -> "do 100 €", chat balonunu checkout’ta gizlemek ve formu 8 alana indirmek.\n• COD Koruması: 5 € kargo bedelli siparişlerde telefon doğrulama ve 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Woodmart, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: 'Podgorica, Crna Gora', legal_entity: 'TronShop Crna Gora', couriers: ['Kurirska služba'], free_shipping_threshold: '100 €' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za tronshop.me (poruka za besplatnu dostavu na naplati)',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz tronshop.me sa telefona kao kupac i odmah zapazio jednu grešku na stranici naplate: traka za besplatnu dostavu piše "Kupi jos 70.01 € do 50 eura" (ostalo je staro "50 eura" iako je prag 100 €), a na mobilnom žuta chat ikonica prekriva donji meni.\n\nNapravio sam kratku belešku od 1 minut sa snimcima ekrana za vašeg programera, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam pošaljem link?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao tronshop.me sa telefona i primetio jednu grešku na naplati — piše "Kupi jos 70.01 € do 50 eura" umesto 100 €, a na mobilnom chat ikonica prekriva donji meni. Napravio sam kratku belešku sa snimcima ekrana, potpuno besplatno — mogu li da pošaljem link? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za tronshop.me (poruka za besplatnu dostavu na naplati)',
      email_report_delivery_body: `Poštovani,\n\nEvo kratkog pregleda sa snimcima ekrana za tronshop.me:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratkog pregleda sa snimcima ekrana za tronshop.me: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, kod porudžbina pouzećem sa dostavom od 5 € u Crnoj Gori jedan nepreuzet paket brzo pojede maržu — za to sam napravio mali WooCommerce dodatak (Potvrdio) za brzu 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '"Kupi jos 70.01 € do 50 eura" hatası anında dönüş getirecek süper güçlü bir kanıt.'
    }
  },

  // 4) KORACI OBLACI (#69, audit #59)
  {
    auditId: 59,
    analysis: {
      store_summary_tr: 'Koraci Oblaci (koracioblaci.me, Podgorica) 64-66 € barefoot çocuk ayakkabısı satan şık bir WooCommerce Block Checkout mağazası. Ancak kasada İngilizce metinler ("You are currently checking out as a guest.", "Add coupons", "My account", "Montenegro") kalmış, mobilde yüzen sepet ikonu Telefon/Posta Kodu kutularını kapatıyor, daire alanı + telefon doğrulaması + GA4 yok.',
      strengths: [
        {
          title_sr: 'Topao vizuelni identitet i jasan trošak dostave (4,00 €)',
          detail_sr: 'Kupac odmah vidi pregled korpe, jasan iznos dostave od 4,00 € i čistu formu bez suvišnih polja za firmu.',
          detail_tr: 'Sıcak marka tasarımı, net 4 € kargo ücreti ve gereksiz firma alanı olmayan sade form.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Neprevedeni engleski tekstovi na stranici naplate ("checking out as a guest", "Add coupons", "Montenegro")',
          detail_sr: 'Na stranici poručivanja (testirano za Biomecanics barefoot cipele, 64–66 €) ispod email polja piše "You are currently checking out as a guest.", u meniju "My account", u padajućoj listi države "Montenegro", a u pregledu porudžbine "Add coupons".',
          business_impact_sr: 'Kod premijum dečije obuće od 65 € neprevedeni blokovi na naplati deluju nedovršeno i smanjuju poverenje roditelja koji prvi put kupuju.',
          quick_fix_sr: 'Prevesti WooCommerce Block Checkout stringove na naš jezik (Loco Translate) i sakriti polje "Država / Regija" ako se dostavlja samo u Crnoj Gori.',
          screenshot_key: 'desktop_checkout',
          evidence: 'Na checkout-u su vidljivi engleski tekstovi "You are currently checking out as a guest.", "Add coupons", "My account" i "Montenegro".',
          summary_tr: 'Ödeme sayfasında 4 ayrı İngilizce ifade çevrilmeden kalmış.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Lebdeća ikonica korpe na mobilnom prekriva polja "Poštanski broj" i "Telefon"',
          detail_sr: 'U donjem desnom uglu mobilnog ekrana (390px) okrugla ikonica korpe leži direktno preko desne strane polja "Poštanski broj" i "Telefon", a učitavanje početne traje 5,3 sekunde.',
          business_impact_sr: 'Na manjim telefonima lebdeće dugme korpe smeta pri unosu adrese i telefona, baš na koraku kada je kupac spreman da poruči.',
          quick_fix_sr: 'Sakriti lebdeću ikonicu korpe na stranici poručivanja (kupac je već na kasi) i optimizovati slike na početnoj.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Na mobilnom snimku naplate ikonica korpe u donjem desnom uglu preklapa polja Poštanski broj i Telefon.',
          summary_tr: 'Yüzen sepet ikonu mobilde Posta Kodu ve Telefon alanlarının üstüne biniyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Samo pouzeće bez provere telefona i bez polja za stan/sprat (i bez GA4)',
          detail_sr: 'Plaćanje prilikom preuzimanja je jedina opcija za cipele od 64–66 €, ali polje "Telefon" prihvata i slova bez ikakvog upozorenja, a nedostaje i odvojeno polje za stan/sprat. Na sajtu je aktivan Meta Pixel, ali Google Analytics (GA4) nije povezan.',
          business_impact_sr: 'Pogrešno unet broj telefona ili nepotpuna adresa bez broja stana usporavaju kurira i podižu rizik od povrata paketa.',
          quick_fix_sr: 'Uključiti validaciju broja telefona, dodati opciono polje "Stan / sprat" i povezati GA4 da pratite gde kupci odustaju.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Polje Telefon prihvata "abc123" bez greške; nedostaje polje za stan/sprat i GA4.',
          summary_tr: 'Sadece kapıda ödeme var; telefon doğrulaması, daire alanı ve GA4 eksik.'
        }
      ],
      hook_note_tr: '65 € çocuk ayakkabısı checkout’unda İngilizce metinler ("checking out as a guest", "Add coupons"), mobilde Telefon alanını kapatan sepet ikonu ve eksik GA4.',
      growth_opportunities_tr: '• Hızlı Checkout Fix: Block Checkout çevirisi, yüzen sepet ikonunu kasada gizlemek ve GA4 kurmak.\n• COD Koruması: Daire/kat alanı + telefon doğrulama ve 1-tık sipariş teyidi.',
      tech_stack_detected: 'WooCommerce Blocks, WordPress, Elementor, Meta Pixel',
      contact_clues: { contact_person: null, city: 'Podgorica, Crna Gora', legal_entity: 'Koraci Oblaci', couriers: ['Kurirska dostava'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Koraci Oblaci',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz koracioblaci.me sa telefona kao kupac (ubacio sam Biomecanics barefoot cipele u korpu).\n\nPrimetio sam par sitnica na stranici poručivanja: nekoliko engleskih tekstova koji su ostali neprevedeni ("You are currently checking out as a guest", "Add coupons"), lebdeću ikonicu korpe koja na mobilnom prekriva polje za telefon i par detalja kod validacije. Napravio sam kratku belešku od 1 minut sa snimcima ekrana za vašeg programera, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam pošaljem link?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na koracioblaci.me i primetio par sitnica: nekoliko engleskih tekstova na kasi ("checking out as a guest", "Add coupons") i ikonicu korpe koja na mobilnom prekriva polje za telefon. Napravio sam kratku belešku sa snimcima ekrana, potpuno besplatno — mogu li da pošaljem link? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Koraci Oblaci',
      email_report_delivery_body: `Poštovani,\n\nEvo kratkog pregleda sa snimcima ekrana za Koraci Oblaci:\n{{REPORT_URL}}\n\nSve stavke se lako rešavaju za 10-ak minuta. Slobodno javite ako bilo šta treba da pojasnim.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratkog pregleda sa snimcima ekrana za Koraci Oblaci: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam da je plaćanje pouzećem jedina opcija za obuću od 65 €. Za takve porudžbine sam napravio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i broja telefona pre slanja kuriru. Ako vam je to zanimljivo, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'İngilizce stringler + telefon kutusunu kapatan sepet ikonu çok net görsel kanıt.'
    }
  },

  // 5) DALAS NAMJEŠTAJ CRNA GORA (#70, audit #60)
  {
    auditId: 60,
    analysis: {
      store_summary_tr: 'Dalas Namještaj Crna Gora (dalasnamjestaj.me, Podgorica) 3.0 sn’de hızlı açılan, GA4 + Meta Pixel kurulu bir mobilya sitesi. Ancak mobil ilk ekranda beyaz açıklama metni parlak fotoğraf üstünde zor okunuyor, ana CTA butonu "UG Dalija →" şeklinde iç ürün kodu taşıyor ve ana sayfa kartlarında fiyat görünmüyor.',
      strengths: [
        {
          title_sr: 'Brzo otvaranje na mobilnom (3,0 s) i aktivno praćenje analitike',
          detail_sr: 'Početna stranica se na mobilnom otvara za 3,0 sekunde bez horizontalnog pomeranja, a GA4 i Meta Pixel su već aktivni.',
          detail_tr: '3.0 sn hızlı mobil açılış, taşma yok ve GA4 + Meta Pixel kurulu.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Slab kontrast teksta na glavnom baneru i nejasan naziv dugmeta ("UG Dalija →")',
          detail_sr: 'Na prvom ekranu mobilne početne stranice beli opis ispod naslova "Novogodišnji popusti" stoji direktno preko svetlog dela fotografije (lampa i prozor), pa je teže čitljiv. Glavno dugme na baneru nosi oznaku modela "UG Dalija →" umesto jasnog poziva poput "Pogledaj akciju".',
          business_impact_sr: 'Prvi ekran na telefonu odlučuje da li će posetilac nastaviti pretragu; nejasan tekst dugmeta i slab kontrast smanjuju broj klikova ka ponudi.',
          quick_fix_sr: 'Dodati blagi tamni preliv iza teksta na hero fotografiji i promeniti tekst dugmeta u jasan poziv ("Pogledaj snižene modele →").',
          screenshot_key: 'mobile_home',
          evidence: 'Na mobilnoj početnoj (390px) beli tekst opisa prelazi preko svetlog dela fotografije, a CTA dugme glasi "UG Dalija →".',
          summary_tr: 'Hero bannerda beyaz metnin kontrastı düşük ve buton "UG Dalija →" iç kodunu gösteriyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Na karticama proizvoda na početnoj ne vide se cena ni direktan korak ka naručivanju',
          detail_sr: 'Kartice izdvojenih garnitura prikazuju procenat popusta (-35%, -30%) i ikonicu za favorite, ali kupac mora da uđe na svaku pojedinačnu stranicu da bi video cenu i opcije isporuke.',
          business_impact_sr: 'Kupci nameštaja na telefonu brzo upoređuju cene; skrivanje cene na prvoj listi usporava put do upita i porudžbine.',
          quick_fix_sr: 'Prikazati sniženu i redovnu cenu direktno ispod naziva modela na karticama na početnoj stranici.',
          screenshot_key: 'mobile_home',
          evidence: 'Kartice modela na mobilnoj početnoj prikazuju samo bedž popusta (-35%) bez cene na prvom ekranu.',
          summary_tr: 'Ana sayfa ürün kartlarında indirim yüzdesi var ama fiyat görünmüyor.'
        }
      ],
      hook_note_tr: 'Mobil açılış çok hızlı (3.0 sn), ancak hero bannerda beyaz metin parlak fonda kayboluyor, ana buton "UG Dalija →" kodunu gösteriyor ve kartlarda fiyat yok.',
      growth_opportunities_tr: '• Mobil İlk Ekran Fix: Hero fotoğrafına koyu overlay + net CTA metni ve ürün kartlarına fiyat eklemek.',
      tech_stack_detected: 'WooCommerce, WordPress, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: 'Podgorica, Crna Gora', legal_entity: 'Dallas Group Crna Gora', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni prikaz, Dallas Namještaj',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz dalasnamjestaj.me sa telefona — sajt se jako lepo i brzo otvara (3,0 s), ali sam primetio dve sitnice na prvom ekranu koje smanjuju klikove (čitljivost belog teksta na hero baneru, naziv dugmeta "UG Dalija →" i prikaz cena na karticama).\n\nNapravio sam kratku belešku od 1 minut sa snimkom ekrana za vašeg programera, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam pošaljem link?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao dalasnamjestaj.me sa telefona — sajt se super brzo otvara, ali sam primetio par sitnica na prvom ekranu (čitljivost teksta na baneru i dugme "UG Dalija →"). Napravio sam kratku belešku sa snimkom ekrana, potpuno besplatno — mogu li da pošaljem link? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni prikaz, Dallas Namještaj',
      email_report_delivery_body: `Poštovani,\n\nEvo kratkog pregleda sa snimkom ekrana za dalasnamjestaj.me:\n{{REPORT_URL}}\n\nObe stavke su brze dizajnerske korekcije. Slobodno javite ako bilo šta treba da pojasnim.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratkog pregleda za dalasnamjestaj.me: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, za onlajn porudžbine nameštaja gde je termin dostave i tačna adresa ključna pre slanja, razvio sam mali WooCommerce dodatak (Potvrdio) za brzu 1-klik potvrdu narudžbine. Ako vam je to zanimljivo, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Sadece ana sayfa üzerinden ama çok somut görsel gözlemler ("UG Dalija →" + kontrast + eksik fiyat).'
    }
  },

  // 6) LADY MOM CRNA GORA (#71, audit #61)
  {
    auditId: 61,
    analysis: {
      store_summary_tr: 'Lady Mom (ladymom.me, Podgorica) bölgedeki en temiz checkout’lardan birine sahip (Google girişi, daire örneği, şehir otomatik tamamlama, LiteSpeed + GA4 + Meta Pixel). Sadece 2 küçük iyileştirme noktası var: mobil üstte 4 blok formu aşağı itiyor + "PODACI ZA DOSTAVU" başlığında kelime aralığı sıkışık, ve telefon alanı harf kabul ediyor.',
      strengths: [
        {
          title_sr: 'Odlično osmišljena forma i jasni uslovi dostave',
          detail_sr: 'Kupci imaju prijavu Google nalogom, jasan primer adrese ("npr. Branka Deletića 12, stan 5"), izbor preuzimanja u butiku u Podgorici i aktivne GA4, Meta Pixel i LiteSpeed.',
          detail_tr: 'Google ile giriş, daire örnekli adres alanı, mağazadan teslim ve LiteSpeed + GA4 + Meta Pixel harika.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Četiri bloka iznad forme na mobilnom guraju polje Telefon na samu ivicu ekrana',
          detail_sr: 'Na mobilnom checkout-u iznad naslova "PODACI ZA DOSTAVU" stoje Google dugme, objašnjenje naloga, linkovi za prijavu i kupon, kartica ukupnog iznosa i traka za besplatnu dostavu (52,01 €). Uz to, u naslovu "PODACI ZA DOSTAVU" razmaci između reči su zbijeni pa izgleda skoro kao jedna reč.',
          business_impact_sr: 'Trudnice i mame koje kupuju sa telefona u pokretu moraju više da skroluju do prvog polja, što blago spušta brzinu završetka porudžbine.',
          quick_fix_sr: 'Sažeti uvodne blokove iznad forme (kupon i prijavu staviti u jedan kompaktan red) i povećati word-spacing na naslovu "PODACI ZA DOSTAVU".',
          screenshot_key: 'mobile_checkout',
          evidence: 'Na mobilnom snimku naplate četiri uvodna bloka zauzimaju gornju polovinu ekrana, a naslov "PODACI ZA DOSTAVU" ima zbijen razmak između reči.',
          summary_tr: 'Üstteki 4 blok formu aşağı itiyor ve "PODACI ZA DOSTAVU" başlığında kelime boşluğu çok dar.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Polje Telefon prihvata i slova dok je pouzeće podrazumevano za garderobu',
          detail_sr: 'Iako je forma odlično uređena, polje "Telefon" dozvoljava unos slova bez provere formata, dok je "Plaćanje pouzećem" izabrano ispred kartičnog plaćanja (Mastercard/VISA).',
          business_impact_sr: 'Kod garderobe za trudnice (47,99 €) greška u broju telefona odlaže isporuku i stvara dupli trošak kurira od 4,50 € u oba pravca ako se paket vrati.',
          quick_fix_sr: 'Uključiti proveru formata broja telefona i po potrebi poslati kratku 1-klik potvrdu porudžbine pre predaje kuriru.',
          screenshot_key: 'mobile_checkout',
          evidence: 'Polje Telefon prihvata unos "abc123" bez blokade formata.',
          summary_tr: 'Kapıda ödeme varsayılan, telefon doğrulaması yok.'
        }
      ],
      hook_note_tr: 'Çok iyi bir checkout’a samimi övgü + 2 somut ince ayar ("PODACI ZA DOSTAVU" kelime aralığı/üst bloklar ve telefon doğrulaması).',
      growth_opportunities_tr: '• İnce Ayar: Üst blokları sıkıştırmak, başlık kelime aralığını açmak ve telefon format kontrolü eklemek.\n• COD Koruması: 4,50 € kargo iadelerini önlemek için 1-tık sipariş teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, LiteSpeed, Meta Pixel, GA4, Bankart',
      contact_clues: { contact_person: null, city: 'Podgorica, Crna Gora', legal_entity: 'Lady Mom', couriers: ['Kurirska služba'], free_shipping_threshold: '100 €' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za ladymom.me (pohvala + 2 sitna detalja)',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz ladymom.me sa telefona kao kupac (ubacio sam Vero Moda džemper u korpu) — iskreno, checkout vam je jedan od najurednijih koje sam video u regionu (posebno primer adrese sa brojem stana i Google prijava).\n\nPrimetio sam samo 2 sitnice koje mogu dodatno ubrzati mobilnu naplatu (kompaktniji vrh forme, zbijen razmak u naslovu "PODACI ZA DOSTAVU" i provera broja telefona). Napravio sam kratku belešku od 1 minut sa snimcima ekrana, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam pošaljem link?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao ladymom.me sa telefona — checkout vam je stvarno jedan od najurednijih koje sam video, a primetio sam samo 2 sitna detalja na mobilnoj naplati (vrh forme i provera broja telefona). Napravio sam kratku belešku sa snimcima ekrana, potpuno besplatno — mogu li da pošaljem link? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za ladymom.me (pohvala + 2 sitna detalja)',
      email_report_delivery_body: `Poštovani,\n\nEvo kratkog pregleda sa snimcima ekrana za Lady Mom:\n{{REPORT_URL}}\n\nObe sitnice su bukvalno 5–10 minuta posla. Slobodno javite ako bilo šta treba da pojasnim.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratkog pregleda sa snimcima ekrana za Lady Mom: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, za porudžbine pouzećem gde kurirska dostava ide po 4,50 € u oba pravca ako se paket vrati, napravio sam mali WooCommerce dodatak (Potvrdio) za brzu 1-klik potvrdu porudžbine pre slanja. Ako vam je to zanimljivo, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçekten kaliteli bir mağaza — samimi övgü + 2 net detay yüksek yanıt oranı getirir.'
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
  console.log(`✅ Audit #${item.auditId} saved & applied -> #${updated.id} ${updated.name} | https://potvrdio.online/r/${row.slug}/`);
}
console.log('🎉 Batch 12 (6 audits) saved & applied to CRM!');
