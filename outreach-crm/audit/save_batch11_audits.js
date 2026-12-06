const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) PERBIPHARM (#7, audit #51)
  {
    auditId: 51,
    analysis: {
      store_summary_tr: 'Perbi Pharm (perbipharm.rs, Sremska Mitrovica) veteriner eczanesi ve 8.690 RSD’lik premium mama satan bir WooCommerce + Woodmart mağazası. Mobil checkout’ta 19 görünür alan var, "Okrug" varsayılan "Beograd" seçili, çerez bandı + reCAPTCHA alt kısmı kapatıyor, varsayılan ödeme havale ("Uplatom na naš bankovni račun"), kargo metninde "kurirskm" yazım hatası var ve sitede alınmayan paket uyarısı bulunuyor.',
      strengths: [
        {
          title_sr: 'Aktivni Meta Pixel + GA4, odvojeno polje za stan i lokalno preuzimanje u Sremskoj Mitrovici',
          detail_sr: 'Kupci imaju jasno odvojeno polje "Apartman, stan, jedinica itd." i opciju besplatnog preuzimanja u lokalu.',
          detail_tr: 'Meta Pixel/GA4 kurulu, ayrı daire alanı ve mağazadan teslim seçeneği mevcut.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Podrazumevano plaćanje je uplata na račun umesto pouzeća + slovna greška "kurirskm službama"',
          detail_sr: 'Testirano sa "AS Iberian Ancestral Grassland Psi" (8.690 рсд): na checkout-u je automatski izabrano "Uplatom na naš bankovni račun" umesto "Plaćanje prilikom isporuke", a u opisu dostave stoji slovna greška "Isporuka kurirskm službama" (fali slovo i) bez prikazane cene dostave.',
          evidence: 'Checkout DOM: payments = ["[DEF] Uplatom na naš bankovni račun", "Plaćanje prilikom isporuke"]; typo "kurirskm službama".',
          business_impact_sr: 'Većina kupaca hrane za pse očekuje pouzeće — ako slučajno naruče na račun, porudžbina ostaje neplaćena.',
          quick_fix_sr: 'Postaviti "Plaćanje prilikom isporuke" kao prvu opciju, ispraviti "kurirskm" u "kurirskim" i dodati okvirnu cenu dostave.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Varsayılan ödeme havale ("Uplatom na naš bankovni račun") ve kargoda "kurirskm službama" yazım hatası var.'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: '19 polja na mobilnom checkout-u + Okrug zakucan na "Beograd" + cookie baner i reCAPTCHA prekrivaju dno',
          detail_sr: 'Na mobilnom ekranu (390px) forma ima 19 vidljivih polja (uključujući Naziv kompanije, Državu i Okrug unapred podešen na "Beograd" za sve kupce u Srbiji), a veliki cookie baner i reCAPTCHA bedž zauzimaju donju četvrtinu ekrana.',
          evidence: 'Mobilni snimak /checkout/ (390px): Okrug = "Beograd"; cookie baner + reCAPTCHA na dnu; homeLoadMs = 5345 ms.',
          business_impact_sr: 'Predugačka forma na telefonu i sporo učitavanje (5,3 s) spuštaju mobilnu konverziju.',
          quick_fix_sr: 'Sakriti polja Naziv kompanije, Država/Region i Okrug na checkout-u i skloniti reCAPTCHA bedž.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '19 alanlı mobil checkout, Okrug varsayılan "Beograd" ve çerez bandı + reCAPTCHA alt kısmı kapatıyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Upozorenje za nepreuzete pakete (BEX/AKS) + polje Telefon prihvata slova za hranu od 8.690 RSD',
          detail_sr: 'Na stranici dostave već postoji upozorenje oko nepreuzetih paketa (BEX/AKS), dok polje Telefon na checkout-u prihvata i slova ("abc123") bez format provere.',
          evidence: 'Shipping: BEX/AKS + retWarn = true; phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod veterinarskih preparata i džakova hrane od 8.000+ RSD jedan nepreuzet paket znači skupu duplu poštarinu.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese pre slanja BEX/AKS-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'BEX/AKS teslimat sayfasında alınmayan paket uyarısı zaten var; telefon alanı harf kabul ediyor.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta varsayılan ödeme havale ("Uplatom na naš bankovni račun"), kargoda "kurirskm" yazım hatası var, 19 alan + Okrug "Beograd" seçili ve BEX/AKS teslimatında alınmayan paket uyarısı zaten mevcut.',
      growth_opportunities_tr: '• Acil Checkout Fix: Varsayılan ödemeyi kapıda ödeme yapmak, "kurirskm" -> "kurirskim" düzeltmek ve Kompanija/Država/Okrug alanlarını gizlemek.\n• COD Koruması: Sremska Mitrovica çıkışlı 8.000+ RSD mama/veteriner siparişlerinde BEX/AKS öncesi 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, LiteSpeed, Meta Pixel, GA4, BEX/AKS',
      contact_clues: { contact_person: null, city: 'Sremska Mitrovica', legal_entity: 'Perbi Pharm', couriers: ['BEX', 'AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Perbi Pharm',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na perbipharm.rs (ubacio sam AS Iberian hranu za pse u korpu).\n\nPrimetiо sam 2-3 konkretne sitnice koje verovatno koče deo kupaca: podrazumevani način plaćanja je uplata na račun umesto pouzeća, u opisu dostave stoji slovna greška ("Isporuka kurirskm službama"), a na telefonu forma ima 19 polja sa unapred izabranim Okrugom "Beograd". Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na perbipharm.rs i primetio par sitnica: podrazumevano plaćanje je uplata na račun umesto pouzeća, u dostavi stoji slovna greška "kurirskm službama", a na telefonu ima 19 polja sa unapred izabranim "Beogradom". Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Perbi Pharm',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Perbi Pharm:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Perbi Pharm: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam na stranici dostave napomenu oko nepreuzetih paketa preko BEX/AKS-a. Kod teških džakova hrane i veterinarskih preparata jedan povrat brzo pojede zaradu, pa sam za to razvio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Varsayılan havale ödemesi + "kurirskm" yazım hatası + 19 alan/"Beograd" varsayılanı çok net, tartışmasız kanıtlar.'
    }
  },

  // 2) OLLIE'S (#20, audit #53)
  {
    auditId: 53,
    analysis: {
      store_summary_tr: 'Ollie’s (ollies.rs) zeytinyağlı doğal kozmetik satan, editoryal mobil tasarımı çok şık bir WooCommerce + Elementor mağazası. Ancak mobil ana sayfa 6.8 sn’de yükleniyor (cache/WebP optimizasyonu eksik), üstteki duyuru bandı her iki yandan kesiliyor ve mobil header’da arama ikonu yok; 10.000 RSD üzeri ücretsiz kargo + cam/yağ şişelerinde kapıda ödeme iade riski yüksek.',
      strengths: [
        {
          title_sr: 'Izuzetno estetski i luksuzan mobilni hero dizajn + aktivni Meta Pixel i GA4',
          detail_sr: 'Tipografija, paleta boja i dugme "POGLEDAJ PROIZVODE" odmah daju osećaj premium prirodne kozmetike, a kupci imaju i brzi prelaz RSD/EUR.',
          detail_tr: 'Premium kozmetik estetiği, okunaklı "POGLEDAJ PROIZVODE" butonu ve kurulu Meta Pixel/GA4 çok başarılı.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Sporije učitavanje na mobilnom (6,8 s), odsečena gornja traka i bez ikonice pretrage u headeru',
          detail_sr: 'Na mobilnom ekranu (390x844) početna stranica se učitava oko 6,8 sekundi, u gornjoj maslinastoj traci tekst je isečen sa obe strane ("...a sve porudžbine iznad 10000 rsd. · Plaćanje pouzeće"), a u headeru pored korpe nema ikonice lupe za brzu pretragu proizvoda.',
          evidence: 'homeLoadMs = 6771 ms; mobilni snimak početne (390x844): gornji ticker odsečen levo i desno; bez search ikonice.',
          business_impact_sr: 'Kod posetilaca sa Instagram oglasa (Meta Pixel je aktivan) skoro 7 sekundi čekanja odnosi značajan deo publike pre nego što uopšte vide proizvode.',
          quick_fix_sr: 'Kompresovati hero fotografiju u WebP + uključiti keširanje (cilj ispod 2,5 s), skratiti tekst u gornjoj traci da stane ceo i dodati lupu za pretragu u header.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil açılış 6.8 sn, üst duyuru bandı iki yandan kesiliyor ve header’da arama ikonu yok.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Ručno pravljena kozmetika od maslinovog ulja na pouzeću (besplatna dostava preko 10.000 RSD)',
          detail_sr: 'U gornjoj traci jasno nudite plaćanje pouzećem i besplatnu dostavu preko 10.000 RSD. Kod staklenih/uljanih preparata svaki nepreuzet paket znači duplu poštarinu i rizik oštećenja u povratnom transportu.',
          evidence: 'Gornja traka: "Besplatna dostava za sve porudžbine iznad 10000 rsd · Plaćanje pouzećem" + Meta Pixel aktivan.',
          business_impact_sr: 'Povrat osetljivih prirodnih preparata pravi trošak poštarine i nepotrebno izlaže ambalažu transportu.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati kratku 1-klik potvrdu adrese i telefona pre slanja.',
          screenshot_key: 'mobile_home',
          summary_tr: '10.000 RSD ücretsiz kargo + cam/zeytinyağlı doğal kozmetik + kapıda ödeme: iade hem çift kargo hem kırılma riski.'
        }
      ],
      hook_note_tr: 'Çok şık editoryal mobil tasarım ama sayfa 6.8 sn’de yükleniyor (Meta reklam trafiğinde ciddi kayıp), üst duyuru bandı iki yandan kesiliyor ve mobil header’da arama ikonu yok.',
      growth_opportunities_tr: '• Mobil Hız & UX: 6.8 sn açılışı WebP/cache ile 2.5 sn altına çekmek, üst bandı sığdırmak ve header’a arama ikonu eklemek.\n• Premium Kozmetik COD: Cam şişe sevkiyatında gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: null, legal_entity: "Ollie's", couriers: [], free_shipping_threshold: '10.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'pohvala za dizajn i 2 sitne beleške za mobilni, Ollie\'s',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio ollies.rs sa telefona — vizuelno i estetski sajt izgleda stvarno svetski.\n\nPrimetiо sam 2 sitnice na mobilnom koje verovatno odnose deo kupaca sa Instagrama: početna stranica se učitava oko 6,8 sekundi, u gornjoj traci se tekst seče sa obe strane ("...Plaćanje pouzeće"), a u headeru nema lupe za brzu pretragu. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao ollies.rs sa telefona — dizajn je stvarno prelep! Primetio sam samo 2 sitnice na mobilnom: učitava se 6,8 s, gornja traka se seče sa obe strane i nema lupe za pretragu gore. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala za dizajn i 2 sitne beleške za mobilni, Ollie\'s',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Ollie's:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Ollie's: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete prirodnu kozmetiku pouzećem uz Meta oglase, ako vam nepreuzeti paketi nekad prave duplu poštarinu ili brigu oko povrata ambalaže, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Şık tasarıma samimi övgü + 6.8 sn mobil hız + kesilen üst bant + arama ikonu eksikliği net kanıtlar.'
    }
  },

  // 3) SALON INFO (#25, audit #54)
  {
    auditId: 54,
    analysis: {
      store_summary_tr: 'Salon Info (saloninfo.rs, Beograd) kuaför ve güzellik salonlarına profesyonel kozmetik/ekipman satan bir WooCommerce sitesi. Mobil ana sayfada üst menüde sepet ikonu yok, ilk ekranın 2/3’ünü arama + kullanıcı paneli + tarihi geçmiş fuar baneri ("21. i 22. novembar 2026.") ve ilgisiz reklamlar ("Montažne kuće") kaplıyor — ürünler en altta zar zor görünüyor.',
      strengths: [
        {
          title_sr: 'Pretraga po šifri proizvoda + aktivni Viber, WhatsApp, Meta Pixel i GA4',
          detail_sr: 'Opcija "Pretraži po šifri proizvoda" je veoma korisna za frizerske i kozmetičke salone koji stalno naručuju iste preparate.',
          detail_tr: 'Ürün koduyla arama özelliği ve kurulu Viber/WhatsApp/Pixel/GA4 B2B müşteriler için çok pratik.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Nema ikonice korpe u mobilnom headeru + prošli sajamski baner i reklame guraju proizvode na dno ekrana',
          detail_sr: 'Na mobilnoj početnoj stranici (390x844) u roze headeru stoji samo hamburger meni bez ikonice korpe. Pored toga, na samom vrhu još stoji baner za sajam koji je prošao ("21. i 22. novembar 2026."), a zatim Pretraga, Kategorije, Korisnički panel i 3 banera ("Montažne kuće"...) zauzimaju skoro ceo ekran pre nego što se vidi ijedan proizvod.',
          evidence: 'Mobilni snimak početne (390x844): bez korpe u headeru; prošli datum "21. i 22. novembar 2026."; proizvodi tek na samoj donjoj ivici.',
          business_impact_sr: 'Saloni i kupci koji ulaze sa telefona teže dolaze do proizvoda i ne vide status svoje korpe u gornjem meniju.',
          quick_fix_sr: 'Dodati ikonicu korpe u gornji mobilni header, ukloniti prošli sajamski baner i podići sekciju "Online prodaja kozmetike" odmah ispod pretrage.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil header’da sepet ikonu yok, tarihi geçmiş fuar baneri ("21-22 novembar 2026") ve ilgisiz kutular ürünleri ekranın en dibine itiyor.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Teški profesionalni preparati za salone na dostavi — odsutan primalac u salonu stvara povrat',
          detail_sr: 'Kod dostave teških litarskih preparata i opreme frizerskim/kozmetičkim salonima, ako kurir dođe van radnog vremena salona ili na nepotpunu adresu lokala, paket se vraća uz duplu poštarinu.',
          evidence: 'B2B/B2C profesionalna kozmetika i oprema za salone.',
          business_impact_sr: 'Povrat teških tečnih paketa znači visoku duplu poštarinu i rizik curenja/oštećenja.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati brzu 1-klik potvrdu adrese lokala i termina isporuke pre slanja.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Ağır profesyonel salon ürünlerinde çalışma saati/adres uyuşmazlığı pahalı çift navlun ve akma riski yaratır.'
        }
      ],
      hook_note_tr: 'Mobil header’da sepet ikonu yok, üstte tarihi geçmiş fuar baneri ("21. i 22. novembar 2026.") duruyor ve arama/panel/reklam blokları ürünleri ilk ekranın en dibine itiyor. B2B salon gönderimlerinde ağır sıvı koli riski.',
      growth_opportunities_tr: '• Mobil Mağaza Düzeni: Header’a sepet ikonu eklemek, tarihi geçmiş fuar banerini kaldırmak ve ürünleri yukarı çekmek.\n• B2B Salon Teslimatı: Litrelik profesyonel ürünlerde sevkiyat öncesi 1-tık adres/uygunluk teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Meta Pixel, GA4, Viber & WhatsApp Widget',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: 'Salon Info d.o.o.', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni prikaz, Saloninfo.rs',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio saloninfo.rs sa telefona — super mi je opcija "Pretraži po šifri proizvoda" za salone koji stalno naručuju iste artikle.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje se brzo sređuju: u gornjem meniju se ne vidi ikonica korpe, na vrhu još stoji baner za sajam koji je prošao (21. i 22. novembar 2026.), a blokovi iznad guraju proizvode skroz na dno prvog ekrana. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao saloninfo.rs sa telefona i primetio par sitnica na mobilnom: u gornjem meniju nema ikonice korpe, na vrhu još stoji prošli baner za sajam (novembar 2026.), a proizvodi padaju na samo dno ekrana. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni prikaz, Saloninfo.rs',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Saloninfo.rs:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Saloninfo.rs: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto šaljete teže profesionalne preparate salonima širom Srbije, ako vam nepreuzeti paketi pouzećem ili promašene adrese lokala nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Eksik mobil sepet ikonu + tarihi geçmiş "21. i 22. novembar 2026." fuar baneri + ürünlerin ekran dibinde kalması çok net kanıtlar.'
    }
  },

  // 4) TOPTIKE (#59, audit #55)
  {
    auditId: 55,
    analysis: {
      store_summary_tr: 'TopTike (toptikeonline.rs) 10.500 RSD’lik New Balance 9060 / Nike Air Max TN gibi sneaker’ları %100 kapıda ödeme ile satan şık koyu temalı bir WooCommerce mağazası. Checkout’ta 3 KRİTİK bulgu var: 1) %100 kapıda ödeme mağazasında "Telefon (optional)" OPSİYONEL ve sarı "PIŠITE NAM" butonu doğrudan Telefon alanının üstüne biniyor, 2) "Serbia", "House number and street name", "District (optional)" İngilizce kalmış, 3) GA4 ve Meta Pixel hiç yok!',
      strengths: [
        {
          title_sr: 'Moderan taman dizajn prilagođen sneaker publici i kratka forma (12 polja)',
          detail_sr: 'Vizuelni stil sa tamnom pozadinom, neonskim akcentima i odvojenim poljem "Stan, sprat... (opciono)" izgleda veoma privlačno na telefonu.',
          detail_tr: 'Sneaker kitlesine uygun modern koyu tasarım, kısa 12 alanlı form ve ayrı "Stan, sprat..." alanı harika.'
        }
      ],
      findings: [
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Polje "Telefon (optional)" je OPCIONO na 100% pouzeće prodavnici patika od 10.500 RSD (+ prekriva ga "PIŠITE NAM")',
          detail_sr: 'Iako je plaćanje 100% pouzećem (testirano sa New Balance 9060 Castlerock - 10.500 RSD), polje Telefon je podešeno kao "Telefon (optional)" — kupac može da poruči patike bez ikakvog broja telefona! Uz to, žuto dugme "PIŠITE NAM" u donjem desnom uglu stoji direktno preko polja za telefon, a polje prihvata i slova ("abc123").',
          evidence: 'Checkout DOM + mobilni snimak (390px): "Telefon (optional)" nije obavezno; "PIŠITE NAM" preklapa polje; 100% COD.',
          business_impact_sr: 'Kod patika na pouzeću bez obaveznog i tačnog broja telefona kurir ne može da uruči paket, a neozbiljne porudžbine prave skupu duplu poštarinu i blokiraju brojeve.',
          quick_fix_sr: 'Odmah postaviti "Telefon" kao obavezno polje sa validacijom broja, skloniti dugme "PIŠITE NAM" sa checkout-a i uvesti 1-klik potvrdu porudžbine pre slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'KRİTİK: %100 kapıda ödeme sneaker mağazasında "Telefon (optional)" OPSİYONEL ve sarı "PIŠITE NAM" butonu üstüne biniyor!'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Engleski tekstovi na checkout-u ("Serbia", "House number and street name", "District (optional)") + bez GA4/Meta Pixela',
          detail_sr: 'Na srpskoj formi za naplatu ostali su engleski tekstovi "Serbia", "House number and street name", "District (optional)" i "Select an option...", u pretrazi je isečena reč ("...ili šifı"), a na sajtu nisu povezani ni GA4 ni Meta Pixel.',
          evidence: 'Mobilni snimak /checkout/ (390px): engleski placeholderi i etikete; hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Za prodavnicu patika bez Meta Pixela gubite sav Instagram/TikTok remarketing, a engleska polja spuštaju utisak profesionalnosti.',
          quick_fix_sr: 'Sakriti polja Država ("Serbia") i District, prevesti placeholder adrese na srpski i povezati Meta Pixel + GA4.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Checkout’ta "Serbia / House number and street name / District (optional)" İngilizce kalmış ve GA4/Meta Pixel hiç yok.'
        }
      ],
      hook_note_tr: 'BOMBA BULGU: %100 kapıda ödeme sneaker mağazasında ("New Balance 9060 - 10.500 RSD") "Telefon (optional)" OPSİYONEL (telefonsuz sipariş verilebiliyor!) ve sarı "PIŠITE NAM" butonu üstüne biniyor. İngilizce alanlar ("District", "House number...") + GA4/Meta Pixel yok!',
      growth_opportunities_tr: '• Acil Checkout Fix (5 dk): Telefon’u ZORUNLU yapmak, "PIŠITE NAM" butonunu checkout’ta gizlemek, İngilizce alanları temizlemek.\n• Reklam Takibi: Sneaker dikeyinde Meta Pixel + GA4 kurulumu.\n• %100 COD Sneaker Koruması: 10.500 RSD ayakkabılarda gönderim öncesi 1-tık numara/adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress (GA4 yok, Meta Pixel yok), %100 COD',
      contact_clues: { contact_person: null, city: null, legal_entity: 'TopTike', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'hitna sitnica na checkout-u (telefon je opcioni), TopTike',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na toptikeonline.rs (ubacio sam New Balance 9060 u korpu) — taman dizajn izgleda stvarno vrhunski.\n\nPrimetiо sam 2 bitne sitnice u podešavanjima koje vam sigurno prave problem: iako je plaćanje 100% pouzećem, polje za broj telefona je podešeno kao "Telefon (optional)" (kupac može da naruči patike bez broja!) i žuto dugme "PIŠITE NAM" leži preko njega, a ostala su i engleska polja ("House number and street name", "District") dok na sajtu nema GA4/Meta Pixela. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na toptikeonline.rs (NB 9060 u korpi, dizajn je vrh!) i naleteo na bitnu sitnicu: iako je plaćanje 100% pouzećem, polje Telefon je podešeno kao "(optional)" pa može da se poruči bez broja, a dugme "PIŠITE NAM" ga prekriva + nema Meta Pixela. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: hitna sitnica na checkout-u (telefon je opcioni), TopTike',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za TopTike:\n{{REPORT_URL}}\n\nTelefon se u WooCommerce-u prebacuje na obavezno za 2 minuta. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za TopTike: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će odmah pomoći!`,
      email_potvrdio_bridge_body: `Drago mi je ako je odmah pomoglo! Uzgred, pošto prodajete patike od 10.000+ RSD 100% pouzećem gde lažne porudžbine i nepreuzeti paketi znaju baš da bole, razvio sam mali WooCommerce dodatak (Potvrdio) koji kupcu pre slanja pošalje 1-klik potvrdu porudžbine i adrese. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '%100 COD sneaker mağazasında Telefon’un opsiyonel olması + "PIŠITE NAM" çakışması + İngilizce alanlar + eksik Meta Pixel — kesinlikle yanıt getirecek bir kanca.'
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

// Clean up failed #52 (Pura Home Spa)
db.prepare("DELETE FROM store_audits WHERE id = 52").run();
