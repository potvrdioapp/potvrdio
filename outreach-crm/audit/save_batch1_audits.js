const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));

const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) PET ZOO SHOP (#6, audit #1)
  {
    auditId: 1,
    analysis: {
      store_summary_tr: 'Pet Zoo Shop (petzooshop.rs) 15-18 kg büyük mama çuvalları satan, BEX ile 490 RSD sabit / 6.000 RSD üzeri ücretsiz kargo sunan bir WooCommerce + Elementor mağazası. Mobilde yüzen "AI savetnik za ljubimce" butonu hem ana sayfa başlığını hem de ürün kartı başlığını kapatıyor; ayrıca teslimat süresi "2-10 iş günü" olarak belirtilmiş ve Meta Pixel kurulu değil.',
      strengths: [
        {
          title_sr: 'Jasno istaknuti uslovi dostave odmah na početnoj',
          detail_sr: 'Na mobilnoj početnoj stranici kupac odmah vidi da je dostava 490 din i besplatna preko 6.000 din, što smanjuje dilemu pre pregleda proizvoda.',
          detail_tr: 'Mobil ana sayfada 490 din kargo ve 6.000 din üzeri ücretsiz kargo hemen görünüyor.'
        },
        {
          title_sr: 'Pregledna donja mobilna navigacija',
          detail_sr: 'Donja traka sa Pretragom, Nalogom, Listom želja i Korpom je lepo postavljena za rad jednom rukom na telefonu.',
          detail_tr: 'Alt mobil gezinme çubuğu tek elle kullanım için temiz.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Plutajuće dugme "AI savetnik za ljubimce" preklapa naslove proizvoda na mobilnom',
          detail_sr: 'Na ekranu širine 390px plutajući widget u donjem desnom uglu stoji tačno preko naslova sekcije "Za koga kupujete?" na početnoj, a na stranici Akcija prekriva naziv i cenu desnog proizvoda (npr. Advance Dog Medium 18kg).',
          evidence: 'Vizuelni nalaz na mobilnom snimku (390x844): zeleni/plavi badge "AI savetnik za ljubimce" preklapa tekst kartice proizvoda iznad donje trake.',
          business_impact_sr: 'Kupci na telefonu ne mogu da pročitaju naziv ni cenu svakog drugog proizvoda u desnoj koloni, a slučajni klikovi otvaraju chat umesto proizvoda.',
          quick_fix_sr: 'Na mobilnom prikazu zameniti široki tekstualni pill malom okruglom ikonicom (44x44px) ili ga pomeriti u gornji meni / stranicu kontakta.',
          screenshot_key: 'mobile_product',
          summary_tr: 'Yüzen "AI savetnik za ljubimce" butonu mobilde hem ana sayfa başlığını hem de sağ sütundaki ürün adı/fiyatını kapatıyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Tekst u polju za pretragu je odsečen na mobilnom',
          detail_sr: 'U gornjoj traci za pretragu placeholder "Pronađite hranu, opremu ili brend" se prekida usred reči kao "Pronađite hranu, opremu ili bren", što na malom ekranu deluje nedovršeno.',
          evidence: 'Mobilna početna (390px): placeholder pretrage skraćen na "...ili bren".',
          business_impact_sr: 'Sitni vizuelni lomovi na samom vrhu ekrana podsvesno spuštaju utisak poverenja kod novih kupaca.',
          quick_fix_sr: 'Skratiti placeholder na mobilnom na "Pretražite hranu, opremu ili brend..." ili smanjiti font za 1px.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Üst arama kutusundaki placeholder mobilde "...ili bren" şeklinde kelime ortasından kesiliyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Širok rok isporuke (2 do 10 radnih dana) + teški džakovi od 15-18 kg',
          detail_sr: 'Na stranici "Kako kupovati" stoji rok isporuke od 2 do 10 radnih dana preko BEX-a, dok u ponudi imate teške džakove od 15+3 kg sa besplatnom dostavom preko 6.000 din. Kod dužeg čekanja na pouzeću kupci često zaborave porudžbinu ili nisu kod kuće kada kurir stigne.',
          evidence: 'Stranica /kako-kupovati/: "Rok isporuke je od 2 do 10 radnih dana" + BEX + Advance 15+3kg džakovi.',
          business_impact_sr: 'Jedan nepreuzet džak od 18 kg kod besplatne dostave preko 6.000 din znači plaćenu tešku poštarinu u oba smera i direktan minus na porudžbini.',
          quick_fix_sr: 'Precizirati realan rok za artikle na stanju (npr. 1-2 radna dana) i uvesti brzu potvrdu adrese i termina pre nego što teški paket krene BEX-om.',
          screenshot_key: 'mobile_product',
          summary_tr: '2-10 iş günü teslimat aralığı + 18 kg mama çuvallarında 6.000 RSD üzeri ücretsiz BEX kargo, iadede ağır çift navlun riski doğuruyor.'
        }
      ],
      hook_note_tr: 'Mobilde yüzen "AI savetnik za ljubimce" butonu ürün kartlarının üstünü kapatıyor + üst arama metni "...ili bren" diye kesiliyor. 18 kg mama çuvalları + 2-10 iş günü teslimat + BEX 6.000 RSD ücretsiz kargo eşiği yüksek çift navlun riski taşıyor.',
      growth_opportunities_tr: '• Mobil UX: Yüzen "AI savetnik" butonu sağ sütundaki ürün adı/fiyatını kapatıyor; 44px ikona indirilmeli.\n• COD & Ağır Navlun: 15-18 kg çuvallarda 2-10 iş günü bekleme süresinde BEX ön teyidi çift kargo zararını keser.\n• Reklam Takibi: Sitede GA4 var ancak Meta Pixel tespit edilmedi (retargeting fırsatı).',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, GA4 (Meta Pixel yok), BEX Kurye',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['BEX'], free_shipping_threshold: '6.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni prikaz, Pet Zoo Shop',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz Pet Zoo Shop sa telefona kao običan kupac. Super mi je što se odmah na vrhu jasno vidi dostava od 490 din i prag od 6.000 din.\n\nPrimetiо sam 2 sitnice na mobilnom koje mogu da smetaju kupcima, između ostalog plutajuće dugme "AI savetnik za ljubimce" na stranici Akcija prekriva naziv i cenu proizvoda u desnoj koloni. Napravio sam kratku belešku od 1 minut sa screenshot-ovima, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao Pet Zoo Shop sa telefona i primetio par sitnica na mobilnom prikazu (npr. dugme "AI savetnik" na stranici Akcija prekriva naziv proizvoda u desnoj koloni). Napravio sam kratku belešku sa screenshot-ovima, potpuno besplatno. Mogu li da vam je pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni prikaz, Pet Zoo Shop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Pet Zoo Shop:\n{{REPORT_URL}}\n\nSve tri stavke su kratke (čita se za minut) i lako mogu da se proslede osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Pet Zoo Shop: {{REPORT_URL}} (čita se za minut, može i da se sačuva kao PDF). Nadam se da će biti korisno!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Kad već pominjemo treću tačku oko teških džakova od 15-18 kg i BEX isporuke, ako vam nepreuzeti paketi pouzećem nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) koji kupcu pre slanja pošalje 1-klik potvrdu adrese. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi, ako nije, nikakav problem.`,
      editor_notes_tr: 'Gerçek mobil ekran görüntüsündeki "AI savetnik za ljubimce" örtüşmesi ilk cümlede somut kanıt olarak kullanıldı. 1. adımda Potvrdio veya satış geçmiyor; sadece izin isteniyor.'
    }
  },

  // 2) ERIDAN (#11, audit #2)
  {
    auditId: 2,
    analysis: {
      store_summary_tr: 'ÉRIDAN (eridan.rs) çok şık, premium tasarımlı bir biyoteknolojik cilt bakımı WooCommerce mağazası. Ancak mobilde üst duyuru barındaki "PLAĆANJE KARTICOM ILI POUZ..." metni kesiliyor, ana sayfa ürün kartlarında fiyat ve "Sepete Ekle" butonu görünmüyor ve 3-7 iş günü teslimat penceresi kapıda ödemede cayma riskini artırıyor.',
      strengths: [
        {
          title_sr: 'Izuzetno čist i moderan vizuelni identitet na mobilnom',
          detail_sr: 'Fotografije proizvoda (Elixir of Youth Lip Mask, Coco Cloudy Body Butter) i tipografija odmah ostavljaju utisak ozbiljnog kozmetičkog brenda.',
          detail_tr: 'Ürün fotoğrafları ve minimalist tipografi mobilde çok güçlü premium marka hissi veriyor.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Gornja traka na mobilnom seče tekst usred reči ("...ILI POUZ...")',
          detail_sr: 'U tamnozelenoj traci na samom vrhu mobilnog ekrana (390px) stoji "ISPORUKA 3 DO 7 RADNIH DANA · PLAĆANJE KARTICOM ILI POUZ...". Reč "pouzećem" se ne vidi cela.',
          evidence: 'Mobilni snimak početne stranice (390x844): gornji announcement bar skraćen sa "..." na "POUZ...".',
          business_impact_sr: 'Kupci koji u Srbiji primarno traže plaćanje pouzećem ne dobijaju jasnu informaciju na prvi pogled, a odsečen tekst kvari inače besprekoran premium utisak.',
          quick_fix_sr: 'Skratiti tekst za mobilni na "Isporuka 3-7 dana · Kartica ili pouzeće" kako bi cela poruka stala u jedan red bez sečenja.',
          screenshot_key: 'mobile_home',
          summary_tr: 'En üstteki duyuru bandında "...PLAĆANJE KARTICOM ILI POUZ..." yazısı mobilde kesiliyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Na karticama proizvoda u sekciji "Najnovije" ne vide se cena ni brz poziv na kupovinu',
          detail_sr: 'Ispod hero sekcije, na mobilnom prikazu sekcije "Najnovije", vide se samo oznaka NOVO i slike teglica, bez vidljive cene i dugmeta za korpu iznad preloma ekrana.',
          evidence: 'Mobilna početna (390x844): kartice Elixir of Youth Lip Mask i Coco Cloudy Body Butter prikazuju samo sliku bez cene u prvom pogledu.',
          business_impact_sr: 'Kod kozmetike koju kupci često otkrivaju preko Instagram/Meta oglasa (Meta Pixel je aktivan), skrivanje cene povećava broj klikova potrebnih do korpe i smanjuje mobilnu konverziju.',
          quick_fix_sr: 'Prikazati cenu u RSD i kratak naziv proizvoda direktno ispod slike na kartici, uz suptilno dugme "Dodaj u korpu".',
          screenshot_key: 'mobile_home',
          summary_tr: 'Ana sayfa "Najnovije" ürün kartlarında fiyat ve hızlı satın alma aksiyonu ilk bakışta görünmüyor.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Rok isporuke od 3 do 7 radnih dana povećava rizik kod porudžbina pouzećem',
          detail_sr: 'U samom zaglavlju stoji rok isporuke od 3 do 7 radnih dana uz mogućnost plaćanja pouzećem. Kod dužeg roka isporuke, impulsivni kupci sa društvenih mreža često zaborave porudžbinu ili promene planove dok paket stigne.',
          evidence: 'Gornja traka sajta: "ISPORUKA 3 DO 7 RADNIH DANA · PLAĆANJE KARTICOM ILI POUZ..." + aktivan Meta Pixel.',
          business_impact_sr: 'Vraćeni paketi kod butik kozmetike stvaraju dupli trošak kurira i vraćaju proizvod nazad kroz transport.',
          quick_fix_sr: 'Za pouzeće porudžbine poslati kratku poruku sa potvrdom adrese i obaveštenjem neposredno pre slanja paketa.',
          screenshot_key: 'mobile_home',
          summary_tr: '3-7 iş günü teslimat süresi + Meta reklam trafiği + kapıda ödeme kombinasyonu paketi unutma/teslim almama riskini büyütüyor.'
        }
      ],
      hook_note_tr: 'Çok şık mobil tasarım ama üst duyuru barı mobilde "...ILI POUZ..." diye kesiliyor ve "Najnovije" kartlarında fiyat ilk bakışta yok. 3-7 iş günü teslimat + Meta Pixel trafiği kapıda ödemede cayma riski yaratıyor.',
      growth_opportunities_tr: '• Mobil Üst Bar: "PLAĆANJE KARTICOM ILI POUZ..." kesilmesi 1 dakikalık metin kısaltmayla çözülür.\n• Mobil CRO: Ana sayfa ürün kartlarına RSD fiyatı ve hızlı sepet aksiyonu eklemek Meta reklam dönüşümünü artırır.\n• COD Riski: 3-7 iş günü teslimat süresinde sevkiyat öncesi SMS/Viber adres teyidi unutulan paketleri önler.',
      tech_stack_detected: 'WooCommerce, WordPress, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna primedba za mobilni prikaz, Éridan',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao Éridan sajt sa telefona, vizuelno izgleda stvarno odlično i veoma čisto.\n\nPrimetiо sam 2 sitna detalja na mobilnom koji mogu da koče kupce, između ostalog gornja zelena traka se na telefonu seče tačno na "...ILI POUZ..." pa se ne vidi cela informacija o pouzeću. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao Éridan sajt sa telefona, dizajn je super, ali sam primetio 2 sitna detalja na mobilnom (npr. gornja traka se seče na "...ILI POUZ..."). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam je pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna primedba za mobilni prikaz, Éridan',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Éridan:\n{{REPORT_URL}}\n\nSve je sažeto na 1 minut čitanja, lako može da se prosledi osobi koja vam održava sajt. Ako treba bilo kakvo pojašnjenje, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo kratke beleške sa screenshot-om za Éridan: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je bilo korisno! Uzgred, pošto kod roka isporuke od 3-7 radnih dana porudžbine pouzećem ponekad znaju da se vrate jer kupac zaboravi ili nije kod kuće, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema uopšte relevantna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Lüks marka algısını öven doğal giriş + mobil üst bardaki "...ILI POUZ..." kesilmesi gibi gözle görülür, tartışmasız bir kanıt kullanıldı. 1. adımda sıfır satış.'
    }
  },

  // 3) ČARNA (#12, audit #3)
  {
    auditId: 3,
    analysis: {
      store_summary_tr: 'Čarna (carna.rs) Radan Dağı doğal kozmetik butik WooCommerce + Elementor mağazası. Mobil checkout’ta yapışkan (sticky) header "Stari kupac?" kutusunun üst yarısını kesiyor, varsayılan ödeme yöntemi kapıda ödeme yerine "Direktno na račun" (havale), kargo ücreti checkout’ta görünmüyor ve ana sayfa mobilde 9.7 saniyede yükleniyor.',
      strengths: [
        {
          title_sr: 'Polja Ime i Prezime u jednom redu i jasno polje za adresu sa stanom',
          detail_sr: 'Na mobilnom checkout-u Ime i Prezime stoje jedno pored drugog, a polje Adresa ima jasan primer "Ulica i broj /stan", što olakšava unos.',
          detail_tr: 'Mobil checkout’ta Ad/Soyad yan yana ve adres alanında "Ulica i broj /stan" yönlendirmesi net.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Fiksni header na mobilnom checkout-u prekriva gornji deo stranice ("Stari kupac?")',
          detail_sr: 'Kada kupac na telefonu pređe na /odjava/ (checkout), beli lepljivi header sa logotipom ČARNA seče gornju polovinu obaveštenja "Stari kupac? Kliknite ovde da se ulogujete". Pored toga, početna stranica se na mobilnom učitava skoro 9,7 sekundi.',
          evidence: 'Mobilni snimak /odjava/ (390px): tekst "Stari kupac?" odsečen ispod sticky headera; homeLoadMs = 9725 ms.',
          business_impact_sr: 'Sporo učitavanje i preklapanje na samom koraku naplate direktno odbijaju deo kupaca sa telefona baš u trenutku kada su spremni da plate.',
          quick_fix_sr: 'Dodati top-padding na checkout kontejneru za mobilni prikaz (ili isključiti sticky header na /odjava/) i optimizovati težinu slika / cache na početnoj.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Mobil checkout’ta sticky header "Stari kupac?" kutusunu üstten kesiyor; ayrıca ana sayfa 9.7 sn’de yükleniyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Podrazumevani način plaćanja je "Direktno na račun", a cena dostave se ne vidi na checkout-u',
          detail_sr: 'Na stranici /odjava/ automatski je štiklirano "Direktno na račun" umesto "Plaćanje pouzećem", a u pregledu porudžbine za Regenerativni serum (6.560 RSD) uopšte nije prikazana linija sa cenom dostave.',
          evidence: 'Checkout DOM (/odjava/): payments = ["[DEF] Direktno na račun", "Plaćanje pouzećem"], shippingMethods = [] (prazno).',
          business_impact_sr: 'Većina kupaca u Srbiji očekuje pouzeće; ako brzo kliknu porudžbinu i dobiju instrukcije za uplatu na račun, deo porudžbina ostane neplaćen. Nejasna cena dostave dodatno koči završetak kupovine.',
          quick_fix_sr: 'Postaviti "Plaćanje pouzećem" kao podrazumevanu opciju (ili jasno prikazati obe bez zabune) i ispisati tačan iznos dostave u pregledu porudžbine.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Varsayılan ödeme "Direktno na račun" (havale) ve checkout özetinde kargo ücreti hiç görünmüyor.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Polje "Firma (PIB)" stoji iznad adrese, a polje "Mobilni" nema format kontrolu',
          detail_sr: 'Na mobilnom ekranu B2B polje "Firma (PIB) (opciono)" zauzima prostor iznad adrese iako je većina kupaca fizičko lice, pa polje "Mobilni *" pada na samu ivicu ekrana. Takođe, u polje Mobilni moguće je uneti slova i nema primera formata (npr. 06x...).',
          evidence: 'Checkout DOM test: polje Mobilni prihvatilo "abc123" (acceptedLetters: true, pattern: null, placeholder: null).',
          business_impact_sr: 'Kod pogrešno ukucanog broja telefona kurir ne može da dobije kupca prilikom isporuke, što kod ručno rađene kozmetike znači povrat paketa i duplu poštarinu.',
          quick_fix_sr: 'Premestiti polje Firma (PIB) na dno forme (ili iza checkbox-a "Kupujem kao firma") i dodati primer formata + validaciju broja telefona.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'B2B "Firma (PIB)" alanı mobilde adresin üstünde yer kaplıyor; telefon alanı harf kabul ediyor ve format örneği yok.'
        }
      ],
      hook_note_tr: 'Mobil checkout (/odjava/) ekranında sticky header "Stari kupac?" kutusunu kesiyor, varsayılan ödeme havale (Direktno na račun) ve kargo ücreti görünmüyor. Ana sayfa 9.7 sn’de açılıyor, telefon alanında format kontrolü yok.',
      growth_opportunities_tr: '• Mobil Checkout UI: Sticky header üst çakışması + 9.7 sn mobil açılış hızı düzeltilirse terk oranı düşer.\n• CRO: Varsayılan ödemeyi "Plaćanje pouzećem" yapıp kargo ücretini checkout özetinde göstermek.\n• COD Güvenliği: Telefon format doğrulaması + sevkiyat öncesi adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Čarna',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz Čarna sajt sa telefona, ubacio Regenerativni serum u korpu i otvorio stranicu za naplatu (/odjava/).\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje mogu da vam kradu porudžbine, npr. gornji header prekriva deo polja "Stari kupac?", a u pregledu porudžbine se ne vidi cena dostave dok je podrazumevano izabrano plaćanje na račun. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez obaveza.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na carna.rs (sa Regenerativnim serumom u korpi) i primetio par sitnica koje mogu da koče kupce, npr. header seče gornji deo forme i podrazumevano je plaćanje na račun umesto pouzeća. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Čarna',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za carna.rs:\n{{REPORT_URL}}\n\nSve je kratko i konkretno, možete direktno proslediti osobi koja održava sajt. Ako želite da pojasnim bilo koju stavku, slobodno odgovorite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za carna.rs: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će biti korisno!`,
      email_potvrdio_bridge_body: `Drago mi je ako je bilo od pomoći! Kad smo kod treće tačke oko broja telefona i pouzeća, ako vam se nekad desi da se paket vrati jer kurir nije dobio kupca, razvio sam mali WooCommerce dodatak (Potvrdio) koji pre slanja šalje 1-klik potvrdu adrese. Ako vam je to ikad tema, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün adı ("Regenerativni serum"), gerçek URL ("/odjava/"), sticky header kesilmesi ve varsayılan havale ödemesi gibi inkar edilemez kanıtlar kullanıldı. 1. adımda sıfır satış.'
    }
  },

  // 4) BACKUP SHOP (#18, audit #4)
  {
    auditId: 4,
    analysis: {
      store_summary_tr: 'Backup Shop (backupshop.rs) çanta ve deri aksesuar (Pepe Jeans, David Jones, Anekke) satan bir WooCommerce mağazası. Mobil checkout (/kasa/) 16 görünür alanla çok uzun, "Okrug (opciono)" alanı varsayılan olarak "Centralni Banat" seçili geliyor, checkout özetinde kargo ücreti görünmüyor ve telefon alanı format kontrolsüz.',
      strengths: [
        {
          title_sr: 'Plaćanje pouzećem je već postavljeno kao prva opcija uz dostupnu karticu',
          detail_sr: 'Kupci na /kasa/ odmah imaju obe glavne opcije (pouzeće i kartica), a dodatno postoji i posebno polje za stan/apartman.',
          detail_tr: 'Kapıda ödeme + kart seçenekleri hazır ve ayrı daire/apartman alanı eklenmiş.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Polje "Okrug (opciono)" je automatski podešeno na "Centralni Banat" za sve kupce',
          detail_sr: 'Kada kupac na mobilnom otvori /kasa/ (testirano sa Muškom Pepe Jeans torbicom od 5.390 RSD), u sredini forme stoji padajući meni "Okrug (opciono)" koji je unapred izabran na "Centralni Banat", čak i za kupce iz Beograda ili Novog Sada.',
          evidence: 'Mobilni snimak /kasa/ (390px): dropdown "Okrug (opciono)" prikazuje podrazumevanu vrednost "Centralni Banat".',
          business_impact_sr: 'Stvara zbunjenost kod kupaca van Banata i puni narudžbine pogrešnim okrugom u bazi i na adresnicama ako ga kupac ne primeti.',
          quick_fix_sr: 'Potpuno sakriti polja "Okrug" i "Država / Region" (pošto šaljete po Srbiji) na WooCommerce checkout-u.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '"Okrug (opciono)" alanı tüm müşteriler için varsayılan "Centralni Banat" seçili geliyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Mobilni checkout ima 16 vidljivih polja i krije cenu dostave u pregledu',
          detail_sr: 'Na ekranu telefona kupac prvo mora da prođe kroz Naziv kompanije, Država/Region i Okrug pre nego što uopšte stigne do polja Telefon (koje je na samom dnu prvog skrola). Uz to, u pregledu porudžbine (5.390 RSD) nije ispisana linija za cenu dostave.',
          evidence: 'Checkout DOM (/kasa/): 16 vidljivih polja (9 obaveznih), shippingMethods = [], tekst u polju za stan odsečen ("nije obavez").',
          business_impact_sr: 'Svako suvišno polje na telefonu smanjuje stopu završenih porudžbina, posebno kod kupaca koji dolaze sa Instagram/Facebook oglasa.',
          quick_fix_sr: 'Skloniti Naziv kompanije, Državu i Okrug sa osnovnog prikaza (ostaviti 6-7 ključnih polja) i jasno prikazati cenu ili besplatnu dostavu u pregledu.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '16 alanlık uzun mobil checkout Telefon alanını ekran dışına itiyor ve kargo ücreti özetinde görünmüyor.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Pouzeće je podrazumevano bez validacije broja telefona i potvrde pre slanja',
          detail_sr: 'Plaćanje pouzećem je automatski izabrano, ali polje Telefon nema primer formata ni zaštitu od pogrešnog unosa (prihvata i slova), pa neispravne ili neozbiljne porudžbine direktno prolaze u obradu.',
          evidence: 'Checkout DOM test: Telefon prihvatio "abc123" (acceptedLetters: true, pattern: null, placeholder: null); COD default = true.',
          business_impact_sr: 'Kod torbi i aksesoara vrednosti 5.000+ RSD jedan nepreuzet paket znači duplu poštarinu i artikal koji je danima van prodaje.',
          quick_fix_sr: 'Dodati validaciju formata broja telefona na checkout-u i brzu potvrdu adrese za porudžbine pouzećem pre pakovanja.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Kapıda ödeme varsayılan, telefon alanı format kontrolsüz ve sevkiyat öncesi adres teyidi yok.'
        }
      ],
      hook_note_tr: 'Mobil checkout (/kasa/) ekranında "Okrug" alanı varsayılan "Centralni Banat" seçili geliyor! 16 görünür alan Telefon’u aşağı itiyor, kargo ücreti checkout’ta görünmüyor ve yalnızca 5.390 RSD’lik Pepe Jeans çantada kapıda ödeme teyitsiz düşüyor.',
      growth_opportunities_tr: '• Mobil Checkout CRO: "Centralni Banat" varsayılanını, "Okrug", "Država" ve "Naziv kompanije" alanlarını kaldırıp formu 16’dan 7 alana indirmek.\n• Şeffaf Kargo: Checkout özetinde kargo/ücretsiz kargo bilgisini göstermek.\n• COD Koruma: Telefon format kontrolü + 5.000+ RSD çanta siparişlerinde gönderim öncesi teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Kartlı Ödeme + COD',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna greška na mobilnom checkout-u, Backup Shop',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz Backup Shop sa telefona, ubacio Mušku Pepe Jeans torbicu u korpu i otvorio stranicu /kasa/.\n\nPrimetiо sam 2 konkretne sitnice na mobilnom koje verovatno koče deo kupaca, npr. polje "Okrug" je unapred podešeno na "Centralni Banat" za sve posetioce, a zbog 16 polja na formi telefon pada skroz na dno ekrana. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na backupshop.rs (/kasa/) i primetio jednu zanimljivu sitnicu: polje "Okrug" je unapred izabrano na "Centralni Banat" za sve kupce, a forma ima 16 polja na telefonu. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam je pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna greška na mobilnom checkout-u, Backup Shop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za backupshop.rs:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako želite da prođemo kroz bilo koju tačku, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za backupshop.rs: {{REPORT_URL}} (čita se za minut). Nadam se da će biti korisno!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto je pouzeće podrazumevano za porudžbine od 5.000+ RSD, ako vam nepreuzeti paketi nekad prave trošak duple poštarine, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '"Centralni Banat" varsayılan hatası gibi %100 bu mağazaya özel, şaşırtıcı bir mobil checkout kanıtı kullanıldı. 1. adımda sıfır satış.'
    }
  },

  // 5) KOZMETIKA MOJA (#26, audit #5)
  {
    auditId: 5,
    analysis: {
      store_summary_tr: 'Kozmetika Moja (kozmetikamoja.rs) Woodmart + Elementor kullanan doğal kozmetik WooCommerce mağazası. Mobil checkout’ta sağ alttaki yukarı-çık (^) butonu doğrudan "Poštanski broj *" kutusunun üstünü kapatıyor, ayrı daire/kat/interfon alanı yok, ve sitede kurye çelişkisi var (checkout’ta BEX 550 RSD, kullanım koşullarında Post Express & AKS yazıyor).',
      strengths: [
        {
          title_sr: 'Jasna razlika u ceni dostave između pouzeća (550 RSD) i uplate na račun (490 RSD)',
          detail_sr: 'Na checkout-u kupac odmah vidi tačan iznos BEX dostave za obe opcije, što podstiče deo kupaca da plate unapred i smanjuje iznenađenja.',
          detail_tr: 'Checkout’ta kapıda ödeme (550 RSD) ile havale (490 RSD) kargo farkı şeffaf gösteriliyor.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dugme za povratak na vrh (^) preklapa polje "Poštanski broj *" na mobilnom checkout-u',
          detail_sr: 'Na mobilnom prikazu stranice /checkout/ (390px) bela okrugla strelica za skrol na vrh stoji direktno preko desne strane polja "Poštanski broj *". Takođe, polja "Naziv kompanije" i "Država / Region (Srbija)" zauzimaju sam vrh ekrana i guraju polje Telefon van prvog pogleda.',
          evidence: 'Mobilni snimak /checkout/ (390px): scroll-to-top dugme (^) direktno preko input polja Poštanski broj; 15 vidljivih polja.',
          business_impact_sr: 'Kupci na telefonu lako promaše polje pri unosu poštanskog broja i slučajno ih vrati na vrh stranice, što izaziva frustraciju i napuštanje korpe.',
          quick_fix_sr: 'Isključiti scroll-to-top dugme na stranici /checkout/ i sakriti nepotrebna polja "Naziv kompanije" i "Država / Region".',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Sağ alttaki yukarı-çık (^) butonu mobil checkout’ta doğrudan "Poštanski broj *" alanının üstüne biniyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Nema posebnog polja za stan / sprat / interfon, a polje Telefon nema format kontrolu',
          detail_sr: 'Na checkout-u postoji samo jedno polje "Ulica i kućni broj *", bez polja za broj stana, sprat ili interfon. Pored toga, polje Telefon prihvata i slova i nema primer formata, dok je Plaćanje pouzećem (BEX 550 RSD) podrazumevana opcija.',
          evidence: 'Checkout DOM (/checkout/): hasApartmentField = false; Telefon prihvatio "abc123" (acceptedLetters: true, pattern: null); COD default = true.',
          business_impact_sr: 'U zgradama bez broja stana ili sa pogrešnim telefonom BEX kurir ne može da uruči paket; kod besplatne dostave preko 5.000 din jedan povrat znači ~1.100 RSD duple poštarine.',
          quick_fix_sr: 'Dodati opciono polje "Stan, sprat, interfon" ispod ulice, ubaciti validaciju broja telefona i potvrdu adrese pre slanja BEX-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Ayrı daire/kat/interfon alanı yok, telefon alanı harf kabul ediyor ve BEX kapıda ödeme (550 RSD) teyitsiz düşüyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Različiti kuriri navedeni na stranici dostave i u Uslovima korišćenja',
          detail_sr: 'Na checkout-u i stranici o isporuci stoji BEX kurirska služba (550 RSD), dok na stranici /uslovi-koriscenja/ i dalje stoje Post Express i AKS, uz napomenu o troškovima nepreuzetih paketa.',
          evidence: '/nacin-isporuke-prirodne-kozmetike/ i /checkout/: BEX (550 RSD) vs /uslovi-koriscenja/: Post Express, AKS.',
          business_impact_sr: 'Kupci koji proveravaju uslove pre kupovine dobijaju kontradiktornu informaciju ko zapravo donosi paket.',
          quick_fix_sr: 'Uskladiti tekst u Uslovima korišćenja sa aktuelnim BEX cenovnikom (550 RSD pouzeće / 490 RSD uplata / besplatno preko 5.000 RSD).',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Checkout’ta BEX (550 RSD) yazarken Kullanım Koşulları sayfasında hâlâ Post Express ve AKS görünüyor.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta yukarı-çık (^) butonu doğrudan "Poštanski broj" alanını kapatıyor, ayrı daire/kat alanı yok, telefon format kontrolsüz ve BEX (550 RSD) ile Kullanım Koşulları (Post Express/AKS) çelişiyor.',
      growth_opportunities_tr: '• Mobil Checkout UI: /checkout/ sayfasında yukarı-çık (^) butonunu kapatıp Naziv kompanije + Država alanlarını gizlemek.\n• COD & BEX (550 RSD): Ayrı daire/interfon alanı + sevkiyat öncesi adres teyidiyle 5.000 RSD üzeri ücretsiz kargo iadelerindeki ~1.100 RSD çift navlun zararını kesmek.\n• Güven Tutarlılığı: Kullanım koşulları sayfasındaki eski Post Express/AKS metinlerini BEX ile güncellemek.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, Meta Pixel, GA4, BEX Kurye (550 RSD)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['BEX'], free_shipping_threshold: '5.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Kozmetika Moja',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz Kozmetika Moja sa telefona, ubacio Melem od guščije masti u korpu i otvorio checkout. Super mi je što odmah jasno pokazujete razliku za BEX (550 RSD pouzeće vs 490 RSD uplata).\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom, npr. bela strelica za povratak na vrh stoji direktno preko polja "Poštanski broj", a u Uslovima korišćenja još uvek stoje Post Express i AKS umesto BEX-a. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na kozmetikamoja.rs i primetio par sitnica (npr. strelica za povratak na vrh na telefonu prekriva polje "Poštanski broj", a u uslovima još stoje stari kuriri umesto BEX-a). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam je pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Kozmetika Moja',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Kozmetika Moja:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja vam održava sajt. Ako bilo šta treba da pojasnim, slobodno odgovorite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Kozmetika Moja: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će biti korisno!`,
      email_potvrdio_bridge_body: `Drago mi je ako je bilo korisno! Uzgred, video sam i u vašim uslovima napomenu oko nepreuzetih paketa. Pošto kod BEX dostave od 550 RSD jedan povrat preko 5.000 din briše celu zaradu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Melem od guščije masti"), güncel BEX fiyatı (550 vs 490 RSD), yukarı-çık okunun Poštanski broj alanını kapatması ve kurye çelişkisi gibi %100 kanıtlı detaylar kullanıldı. 1. adımda sıfır satış.'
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
