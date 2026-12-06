const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) AFA BABY SHOP (#45, audit #26)
  {
    auditId: 26,
    analysis: {
      store_summary_tr: 'AFA Baby Shop (afababy.rs) bebek arabası, oto koltuğu ve oyun parkı satan bir WooCommerce + Woodmart mağazası. Mobil checkout’ta "Okrug (opciono)" varsayılan "Raška" seçili geliyor, sağ alttaki yukarı-çık (^) butonu doğrudan "Poštanski broj *" kutusunun üstüne biniyor, formda gereksiz "Veb sajt" alanı var, ayrı daire/kat alanı yok ve %100 kapıda ödeme.',
      strengths: [
        {
          title_sr: 'Jasna fiksna cena dostave (490 RSD) i aktivni Meta Pixel + GA4',
          detail_sr: 'Na checkout-u se odmah vidi fiksna dostava od 490 RSD i opcija izmene količine proizvoda bez vraćanja u korpu.',
          detail_tr: '490 RSD sabit kargo net, Meta Pixel ve GA4 zaten kurulu.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Okrug je unapred podešen na "Raška", strelica za vrh (^) preklapa "Poštanski broj *", a na formi stoji polje "Veb sajt"',
          detail_sr: 'Na mobilnom checkout-u (390px) za "AFA Ogradice za igru" (2.990 RSD) polje "Okrug (opciono)" automatski prikazuje "Raška" za sve kupce u Srbiji, bela strelica za skrol na vrh prekriva desnu stranu polja "Poštanski broj *", a u formi od 17 polja pojavljuje se čak i polje "Veb sajt".',
          evidence: 'Mobilni snimak /checkout/ (390px): Okrug = "Raška"; strelica (^) preko Poštanski broj; DOM sadrži "Veb sajt" i 17 vidljivih polja.',
          business_impact_sr: 'Roditelji sa malim bebama kupuju na telefonu u žurbi — suvišna polja (Naziv kompanije, Država, Okrug, Veb sajt) i preklapanje na Poštanskom broju nepotrebno spuštaju konverziju.',
          quick_fix_sr: 'Isključiti scroll-to-top dugme na checkout-u i sakriti polja Naziv kompanije, Država/Region, Okrug i Veb sajt.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Okrug varsayılan "Raška", yukarı-çık (^) butonu "Poštanski broj *" üstüne biniyor ve bebek mağazasında "Veb sajt" alanı soruluyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: '100% pouzeće bez polja za stan/sprat/interfon i bez validacije telefona za gabaritnu opremu za bebe',
          detail_sr: 'Jedini način plaćanja je "Plaćanje pouzećem", ali na formi nema odvojenog polja za stan/sprat/interfon, a polje Telefon prihvata i slova ("abc123").',
          evidence: 'Checkout DOM: COD = jedini metod; aptField = false; phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod kolica, hranilica i ogradica za bebe kuriri često ne mogu da uđu u zgradu ili dobiju mamu na telefon, pa vraćen gabaritan paket pravi skupu duplu poštarinu.',
          quick_fix_sr: 'Dodati opciono polje "Stan / sprat / interfon", validaciju formata telefona i brzu 1-klik potvrdu adrese pre slanja.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Bebek arabası/oyun parkı gibi hacimli ürünlerde %100 COD, ayrı daire/interfon alanı yok ve telefon format kontrolsüz.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta Okrug varsayılan "Raška" seçili, yukarı-çık (^) butonu "Poštanski broj *" alanını kapatıyor ve bebek mağazası checkout’unda "Veb sajt" alanı soruluyor! %100 COD + hacimli bebek arabası/oyun parkı.',
      growth_opportunities_tr: '• Mobil Checkout Temizliği: Checkout’ta yukarı-çık butonunu kapatmak; Raška/Okrug, Država, Naziv kompanije ve "Veb sajt" alanlarını gizlemek.\n• Bebek Ekipmanı COD: Ayrı daire/interfon alanı + sevkiyat öncesi 1-tık adres/uygunluk teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitne greške na mobilnom checkout-u (Okrug Raška), AFA Baby',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz afababy.rs sa telefona, ubacio AFA ogradicu za igru u korpu i otvorio naplatu.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje verovatno koče mame pri kupovini: polje "Okrug" je unapred podešeno na "Raška" za sve kupce, strelica za povratak na vrh leži preko polja "Poštanski broj", a u formi se traži čak i polje "Veb sajt". Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na afababy.rs (AFA ogradica u korpi) i primetio par sitnica na telefonu: Okrug je unapred izabran na "Raška" za sve kupce, strelica za vrh prekriva "Poštanski broj", a forma ima i polje "Veb sajt". Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitne greške na mobilnom checkout-u (Okrug Raška), AFA Baby',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za AFA Baby Shop:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za AFA Baby Shop: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Uzgred, pošto je plaćanje 100% pouzećem za gabaritnu opremu za bebe (kolica, hranilice, ogradice), ako vam se nekad desi da kurir ne zatekne mamu ili fali broj stana/interfona pa se paket vrati uz duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '"Okrug: Raška" + yukarı-çık çakışması + bebek mağazasında "Veb sajt" alanı gibi 3 benzersiz, inkar edilemez kanıt kullanıldı.'
    }
  },

  // 2) PORTOBELLO POKLON KORPE (#46, audit #27)
  {
    auditId: 27,
    analysis: {
      store_summary_tr: 'Portobello Poklon Korpe (poklonkorpe.rs, Beograd) 34.900 RSD’lik Moët sepetleri gibi lüks kurumsal ve bireysel hediye sepetleri satan, checkout tasarımı çok şık (çift dilli SR/EN, açılır firma/daire alanlı) bir WooCommerce mağazası. Ancak Meta Pixel hiç kurulu değil, yalnızca ön ödeme (kart/havale) var, telefon alanı harf kabul ediyor ve kargo metni çok uzun.',
      strengths: [
        {
          title_sr: 'Vrhunski dizajn dvojezičnog (SR/EN) mobilnog checkout-a sa sklopivim poljima',
          detail_sr: 'Odlično je rešeno što su "Kupujem za firmu" i "Dodajte stan, sprat ili interfon" sklopljeni dok kupcu ne zatrebaju, što formu za korpe od 34.900 RSD čini veoma čistom i luksuznom.',
          detail_tr: 'Çift dilli (SR/EN) ve açılır firma/interfon alanlı çok şık, lüks bir mobil checkout.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Nedostaje Meta Pixel na prodavnici luksuznih poklona od 10.000-35.000 RSD',
          detail_sr: 'Na sajtu je aktivan Google Analytics (GA4), ali Meta Pixel nije detektovan u kodu stranice.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false; testiran proizvod "Poklon korpa Moet" (34.900 RSD).',
          business_impact_sr: 'Kod poklon korpi veće vrednosti kupci često pogledaju ponudu na telefonu i tek sutradan odluče — bez Meta Pixela ne možete ih podsetiti pred praznike, slave i godišnjice.',
          quick_fix_sr: 'Povezati Meta Pixel za praćenje pregleda korpi i započetih checkout-a.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '34.900 RSD’lik lüks hediye sepeti sitesinde Meta Pixel hiç kurulu değil.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Predugačak naziv opcije dostave za Beograd + tekstualno polje "Država" na vrhu mobilne forme',
          detail_sr: 'Jedna od opcija dostave glasi "Lična isporuka samo za UŽI DEO Beograda. Kontaktirati prodavca za proveru da li se vrši isporuka za željenu adresu: 1.500 rsd", što na mobilnom zauzima više redova i unosi neizvesnost. Takođe, polje "Telefon / Phone *" prihvata i slova bez validacije formata.',
          evidence: 'Checkout DOM: shipping label od 120+ karaktera; phoneTest.acceptedLetters = true (pattern: null).',
          business_impact_sr: 'Kupci iz dijaspore ili Beograda mogu da zastanu kada vide da moraju da zovu prodavca radi provere adrese, a pogrešan telefon otežava uručenje poklona iznenađenja.',
          quick_fix_sr: 'Skratiti naziv na "Lična dostava (uži Beograd): 1.500 RSD" sa kratkom napomenom ispod i dodati validaciju formata telefona.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Belgrad teslimat seçeneği 120+ karakterlik uzun bir uyarı metni ve telefon alanında format kontrolü yok.'
        }
      ],
      hook_note_tr: 'Çok şık çift dilli (SR/EN) lüks checkout ama Meta Pixel hiç kurulu değil, Belgrad teslimat seçeneği 120+ karakterlik karmaşık metinle görünüyor ve telefon alanı harf kabul ediyor. (Not: Yalnızca kart/havale, COD yok.)',
      growth_opportunities_tr: '• Remarketing: 34.900 RSD’lik sepetler için Meta Pixel + terk edilen sepet takibi.\n• Checkout UX: 120 karakterlik Belgrad kargo etiketini sadeleştirmek + telefon format doğrulaması.\n• Alıcı Adres Teyidi: Başkasına giden hediye sepetlerinde teslimat öncesi alıcı adres/saat teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, GA4 (Meta Pixel yok), Kartlı Ödeme + Havale',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: 'Portobello', couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'pohvala i 2 sitne beleške za mobilni checkout, Portobello',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz poklonkorpe.rs sa telefona (ubacio sam Poklon korpu Moet u korpu) i stvarno moram da pohvalim vaš dvojezični checkout — sklopiva polja za firmu i stan/interfon izgledaju odlično i veoma luksuzno.\n\nPrimetiо sam samo 2 sitnice koje mogu dodatno da pomognu prodaji: na sajtu nije povezan Meta Pixel za remarketing korpi, a tekst kod opcije lične dostave za Beograd je prilično dug i traži poziv pre porudžbine. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao poklonkorpe.rs sa telefona (dvojezični checkout vam izgleda odlično!). Primetio sam samo 2 sitnice (npr. Meta Pixel nije povezan za remarketing, a opis za ličnu dostavu u Beogradu je prilično dug). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala i 2 sitne beleške za mobilni checkout, Portobello',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Portobello Poklon Korpe:\n{{REPORT_URL}}\n\nČita se za minut. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Portobello Poklon Korpe: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, vidim da kod vas ide plaćanje karticom i uplatnicom, ali ako ikad budete uvodili pouzeće ili vam treba brza 1-klik potvrda tačne adrese/termina primaoca poklona pre slanja kurira, tu je moj mali WooCommerce dodatak (Potvrdio) — slobodno javite ako ikad zatreba.`,
      editor_notes_tr: 'Checkout’ları gerçekten şık olduğu için samimi övgü + eksik Meta Pixel + uzun teslimat metni üzerinden dürüst, sıfır-satış bir kanca kuruldu.'
    }
  },

  // 3) IZABERI POKLON (#48, audit #29)
  {
    auditId: 29,
    analysis: {
      store_summary_tr: 'Izaberi Poklon (izaberipoklon.rs) kişiye özel baskılı hediyeler (Kinder jaje kutija vb.) satan, çok başarılı bir özel mobil checkout’a sahip (otomatik posta kodu, canlı kırmızı telefon uyarısı, +250 din hediye notu upsell!) WooCommerce mağazası. Ancak 3 net nokta yakalandı: 1) Üst bantta hâlâ Yılbaşı ("🎄 novogodišnjih poklona") duyurusu duruyor, 2) Checkout’ta Hırvatça/İyekavica ("ovdje", "narudžba") karışmış, 3) Ayrı daire/kat alanı yok ve BEX %100 COD kişiye özel hediyede iade riski yüksek.',
      strengths: [
        {
          title_sr: 'Jedan od najpametnijih mobilnih checkout-a u Srbiji (auto poštanski broj + validacija telefona)',
          detail_sr: 'Automatsko popunjavanje poštanskog broja, jasna crvena poruka za format telefona ("npr. 064 123 4567") i dodatak "Dodaj poruku u kutiju (+250 din)" su stvarno odlično urađeni.',
          detail_tr: 'Otomatik posta kodu, canlı telefon format uyarısı ve +250 din hediye notu upsell’i harika.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'U vrhu sajta i dalje stoji novogodišnji baner + mešavina ijekavice ("ovdje", "narudžba") na checkout-u',
          detail_sr: 'Na mobilnom checkout-u (390px) crvena traka na samom vrhu još uvek prikazuje "🎄 Ograničen broj novogodišnjih poklona - poruči na vreme!", a odmah ispod stoje hrvatski/ijekavski oblici "Kliknite ovdje za prijavu" i "Tvoja narudžba" pomešani sa ekavicom ("upišeš", "poruči").',
          evidence: 'Mobilni snimak /checkout/ (390px): crvena traka sa novogodišnjim tekstom + "ovdje" i "Tvoja narudžba".',
          business_impact_sr: 'Zastareli sezonski baner i neusklađen jezik ostavljaju utisak da se sajt ne ažurira redovno, iako je tehnički odlično napravljen.',
          quick_fix_sr: 'Ažurirati tekst u crvenoj gornjoj traci na aktuelnu poruku (npr. brza izrada za rođendane/poklone) i ispraviti "ovdje / narudžba" u "ovde / porudžbina".',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'En üstte hâlâ Yılbaşı ("🎄 novogodišnjih poklona") bandı duruyor ve checkout’ta "ovdje / narudžba" dil tutarsızlığı var.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Nema odvojenog polja za stan/sprat/interfon na 100% pouzeće personalizovanim poklonima (BEX 500 din)',
          detail_sr: 'U polju "Ulica *" stoji samo "Ulica i kućni broj", bez podsetnika ili polja za broj stana/sprat/interfon, dok je plaćanje 100% pouzećem (BEX 500 din) za poklone sa imenom deteta (npr. Kinder jaje kutija 2.200-3.900 din).',
          evidence: 'Mobilni snimak /checkout/: Ulica placeholder = "Ulica i kućni broj"; 100% COD via BEX Express 500 din.',
          business_impact_sr: 'Ako BEX kurir ne može da uđe u zgradu bez broja stana ili kupac ne preuzme personalizovanu kutiju sa imenom, takav poklon ne može da se proda drugome + plaća se ~1.000 din duple poštarine.',
          quick_fix_sr: 'Dodati podsetnik ", stan/sprat" u polje ulice i uvesti 1-klik potvrdu porudžbine i adrese pre izrade/slanja BEX-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Ayrı daire/interfon alanı yok; isim baskılı %100 COD (BEX 500 din) hediye iade dönerse başkasına satılamaz.'
        }
      ],
      hook_note_tr: 'Harika özel mobil checkout (oto posta kodu + canlı telefon uyarısı), ama üst bantta hâlâ Yılbaşı ("🎄 novogodišnjih poklona") yazısı kalmış, checkout’ta "ovdje / narudžba" karışmış ve isim baskılı BEX 500 din %100 COD hediyelerde daire/kat alanı yok.',
      growth_opportunities_tr: '• Hızlı Güncelleme (2 dk): Yılbaşı bandını güncel kampanyaya çevirmek ve "ovdje/narudžba" -> "ovde/porudžbina" düzeltmek.\n• Kişiselleştirilmiş COD Koruması: Daire/interfon alanı + üretim/BEX çıkışı öncesi 1-tık müşteri teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, LiteSpeed, Meta Pixel, GA4, BEX Express (500 RSD)',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: null, couriers: ['BEX'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'pohvala i 2 sitna detalja na mobilnom checkout-u, Izaberi Poklon',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz izaberipoklon.rs sa telefona (ubacio sam Kinder jaje kutiju u korpu) i iskreno imate jedan od najpametnije urađenih mobilnih checkout-a u Srbiji — auto poštanski broj, provera telefona i dodatak poruke u kutiju su vrhunski.\n\nPrimetiо sam samo 2 sitnice koje su verovatno promakle: u crvenoj traci na vrhu još stoji novogodišnja poruka ("🎄 Ograničen broj novogodišnjih poklona"), a iznad forme stoji ijekavica ("Kliknite ovdje", "Tvoja narudžba"). Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez obaveza.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na izaberipoklon.rs (svaka čast za auto poštanski broj i proveru telefona!). Primetio sam samo 2 sitnice koje su verovatno promakle: u gornjoj crvenoj traci još stoji novogodišnji tekst, a na formi piše "ovdje / narudžba". Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala i 2 sitna detalja na mobilnom checkout-u, Izaberi Poklon',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Izaberi Poklon:\n{{REPORT_URL}}\n\nČita se za minut. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Izaberi Poklon: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto radite personalizovane poklone sa imenom i šaljete 100% pouzećem preko BEX-a (500 din), ako vam se ikad desi nepreuzet paket koji ne može drugome da se proda, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçekten iyi olan checkout’larını samimiyetle övüp + gözden kaçmış Yılbaşı bandı ve "ovdje/narudžba" detayını yakaladı — mağaza sahibi kesinlikle teşekkürle döner!'
    }
  },

  // 4) GRAVURA.RS (#49, audit #30)
  {
    auditId: 30,
    analysis: {
      store_summary_tr: 'Gravura.rs (gravura.rs) lazer gravürlü ahşap/cam kişiye özel hediyeler satan bir WooCommerce + Flatsome mağazası. Mobil ürün sayfasında üstteki 3 satırlık siyah bilgi barı + boş mavi şerit ekranın ~%18’ini yiyor ve "Dodaj u korpu" butonunu ekran dışına itiyor; ayrıca kargo çelişkisi var (teslimat sayfasında BEX, iade sayfasında AKS ve CityExpress yazıyor) ve Meta Pixel kurulu değil.',
      strengths: [
        {
          title_sr: 'Čiste fotografije proizvoda i direktan broj telefona na vrhu sajta',
          detail_sr: 'Galerija sa više uglova (npr. Drvena Gajbica Mala) lepo prikazuje izradu, a kupci odmah vide broj 064/44-64-197 za dogovor oko gravure.',
          detail_tr: 'Çok açılı ürün galerisi ve üstteki telefon erişimi güven veriyor.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Crna gornja traka (3 reda) i prazna plava linija guraju dugme "Dodaj u korpu" van prvog ekrana',
          detail_sr: 'Na mobilnoj stranici proizvoda (390x844) crno obaveštenje sa telefonom i mejlom (3 reda teksta, sa jedva vidljivim tamnoplavim linkom "Ukloni") + prazna plava traka zauzimaju vrh ekrana, pa na dnu stoji samo cena (160,00 рсд) bez dugmeta za korpu. Takođe, valuta je na ćirilici ("рсд") dok je ceo sajt na latinici.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): 3-redna crna traka + prazna plava traka; cena "160,00 рсд" na dnu bez CTA dugmeta.',
          business_impact_sr: 'Kupci na telefonu moraju stalno da skroluju ispod galerije da bi uopšte videli opcije gravure i dodali poklon u korpu.',
          quick_fix_sr: 'Skratiti gornju traku u jedan red (samo klikabilan telefon) i ukloniti praznu plavu liniju kako bi cena i dugme za korpu stali na prvi ekran.',
          screenshot_key: 'mobile_product',
          summary_tr: 'Üstteki 3 satırlık siyah bant + boş mavi şerit "Dodaj u korpu" butonunu ekran dışına itiyor; ayrıca Latin sitede Kiril "рсд" karışmış.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Različiti kuriri navedeni na sajtu (BEX vs AKS i CityExpress) + nedostaje Meta Pixel',
          detail_sr: 'Na stranici dostave stoji BEX kurir, dok u uslovima povrata stoje AKS i CityExpress (rok isporuke 3+ dana). Takođe, na sajtu radi GA4 ali Meta Pixel nije povezan.',
          evidence: 'Shipping: BEX; Returns: AKS, CityExpress; hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Kontradiktorni podaci o kuririma zbunjuju kupce, a bez Meta Pixela gubite remarketing za personalizovane poklone na Instagramu/Facebooku.',
          quick_fix_sr: 'Uskladiti naziv aktivnog kurira na svim stranicama i povezati Meta Pixel.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Teslimatta BEX, iade koşullarında AKS ve CityExpress yazıyor + Meta Pixel yok.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Laserski gravirani pokloni sa imenom na pouzeću ne mogu ponovo u prodaju ako se vrate',
          detail_sr: 'Kod personalizovanih drvenih kutija za flaše i dasaka sa gravurom po želji, svaki nepreuzet paket pouzećem znači 100% gubitak izrade i duplu poštarinu.',
          evidence: 'Personalizovana laserska gravura + rok isporuke 3+ dana + BEX.',
          business_impact_sr: 'Jedan nepreuzet gravirani poklon briše zaradu od više uspešnih porudžbina.',
          quick_fix_sr: 'Pre graviranja/slanja pouzećem uvesti brzu 1-klik potvrdu porudžbine i adrese kupca.',
          screenshot_key: 'mobile_product',
          summary_tr: 'Lazer gravürlü kişiye özel ürün iade dönerse başkasına satılamaz (%100 üretim + çift kargo zararı).'
        }
      ],
      hook_note_tr: 'Mobil ürün sayfasında üstteki 3 satırlık siyah bant + boş mavi şerit "Dodaj u korpu" butonunu ekran dışına itiyor, teslimat (BEX) ile iade (AKS/CityExpress) çelişiyor ve Meta Pixel yok. Lazer gravürlü üründe iade = %100 çöp.',
      growth_opportunities_tr: '• Mobil Ürün Sayfası: Üstteki 3 satırlık siyah bandı tek satıra indirmek, boş mavi şeridi kaldırmak ve "рсд" -> "RSD" yapmak.\n• Tutarlılık & Reklam: Kurye metinlerini BEX’e eşitlemek + Meta Pixel.\n• Kişiselleştirilmiş COD Koruması: Lazer gravür öncesi 1-tık müşteri/adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Flatsome, GA4 (Meta Pixel yok), BEX Kurye',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['BEX'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilnu stranicu proizvoda, Gravura.rs',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao gravura.rs sa telefona (otvorio sam Drvenu gajbicu malu). Fotografije izrade izgledaju baš čisto i jasno.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje se lako sređuju: crna gornja traka (3 reda) i prazna plava linija ispod nje guraju dugme "Dodaj u korpu" potpuno van prvog ekrana, u uslovima stoje AKS i CityExpress dok je na dostavi BEX, a Meta Pixel nije povezan. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao gravura.rs sa telefona i primetio par sitnica na mobilnom: crna gornja traka (3 reda) i prazna plava linija guraju dugme za korpu van prvog ekrana, a na sajtu stoje različiti kuriri (BEX vs AKS/CityExpress) i nema Meta Pixela. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilnu stranicu proizvoda, Gravura.rs',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Gravura.rs:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Gravura.rs: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto radite lasersku gravuru po porudžbini (koja ne može drugome da se proda ako se vrati), ako vam nepreuzeti paketi pouzećem nekad prave problem, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu porudžbine i adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '3 satırlık siyah bant + boş mavi şerit + BEX/AKS/CityExpress çelişkisi + eksik Meta Pixel gibi net bulgular kullanıldı.'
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

// Clean up Cloudflare-challenged #28 (Mediflora)
db.prepare("DELETE FROM store_audits WHERE id = 28").run();
