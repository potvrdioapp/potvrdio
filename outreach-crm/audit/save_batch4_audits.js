const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) SILVER AND FASHION (#31, audit #16)
  {
    auditId: 16,
    analysis: {
      store_summary_tr: 'Silver and Fashion (silverandfashion.rs) 925 ayar gümüş takı satan bir WooCommerce + Woodmart mağazası. Mobil checkout’ta reCAPTCHA rozeti ile yukarı-çık (^) butonu üst üste binip doğrudan "Telefon *" alanının sağını kapatıyor, "Okrug (opciono)" varsayılan "Vojvodina" seçili geliyor ve varsayılan ödeme kapıda ödeme yerine "Direktna bankovna transakcija" (havale).',
      strengths: [
        {
          title_sr: 'Čisto odvojeno polje za stan/apartman i jasna cena dostave (500 RSD)',
          detail_sr: 'Na checkout-u su jasno prikazani cena dostave (500 RSD Post Express) i posebno polje "Apartman, stan, jedinica itd.", a Meta Pixel i GA4 su već povezani.',
          detail_tr: '500 RSD kargo ücreti net, ayrı daire alanı var ve Meta Pixel + GA4 kurulu.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'reCAPTCHA bedž i strelica za vrh (^) stoje jedno preko drugog i zaklanjaju polje "Telefon *"',
          detail_sr: 'Na mobilnom checkout-u (390px) u donjem desnom uglu reCAPTCHA ikonica i dugme za skrol na vrh preklapaju jedno drugo i leže direktno preko desne strane polja "Telefon *". Uz to, "Okrug (opciono)" je unapred podešen na "Vojvodina" za sve kupce u Srbiji.',
          evidence: 'Mobilni snimak /checkout/ (390px): reCAPTCHA + strelica (^) preko polja Telefon; Okrug = "Vojvodina"; 15 vidljivih polja.',
          business_impact_sr: 'Kupci iz Beograda ili Niša vide unapred izabranu "Vojvodinu", a pri unosu telefona lako slučajno kliknu na strelicu za vrh.',
          quick_fix_sr: 'Isključiti scroll-to-top dugme na checkout-u i sakriti polja "Okrug", "Država / Region" i "Naziv kompanije".',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'reCAPTCHA + yukarı-çık (^) butonu üst üste binip "Telefon *" alanını kapatıyor ve Okrug varsayılan "Vojvodina" seçili.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Podrazumevani način plaćanja je "Direktna bankovna transakcija" umesto pouzeća',
          detail_sr: 'Testirano sa Srebrnom ogrlicom "Endless Spark" L228 (3.990 RSD): automatski je izabrana uplata na račun umesto "Plaćanje pouzećem".',
          evidence: 'Checkout DOM: payments = ["[DEF] Direktna bankovna transakcija", "Plaćanje pouzećem"].',
          business_impact_sr: 'Kod nakita koji se često kupuje impulsivno sa Instagram/Meta oglasa deo kupaca greškom poruči na račun i nikad ne uplati, umesto da završi pouzećem.',
          quick_fix_sr: 'Postaviti "Plaćanje pouzećem" kao prvu i podrazumevanu opciju plaćanja.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Varsayılan ödeme "Direktna bankovna transakcija" (havale) — Instagram trafiğinde ödenmeyen sipariş kaybı yaratır.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Polje Telefon prihvata slova kod nakita vrednosti 4.000+ RSD na Post Express pouzeću',
          detail_sr: 'Polje Telefon nema format kontrolu (prihvata "abc123") i nema primera formata, pa pogrešno ukucani brojevi prolaze direktno u slanje Post Express-om (500 RSD).',
          evidence: 'Checkout DOM test: phoneTest.acceptedLetters = true (pattern: null, placeholder: null); dostava 500 RSD.',
          business_impact_sr: 'Kod poklon-nakita jedan nepreuzet paket znači ~1.000 RSD duple poštarine i osetljiv artikal koji se vraća kroz transport.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese pre slanja Post Express-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Telefon format kontrolsüz; 500 RSD Post Express kargoda iade ~1.000 RSD çift navlun yazar.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta reCAPTCHA + yukarı-çık (^) butonu üst üste binip "Telefon *" alanını kapatıyor, Okrug varsayılan "Vojvodina" seçili ve varsayılan ödeme havale ("Direktna bankovna transakcija").',
      growth_opportunities_tr: '• Mobil Checkout UI: Checkout’ta yukarı-çık butonunu kapatıp Okrug/Država/Kompanija alanlarını gizlemek.\n• CRO: Varsayılan ödemeyi "Plaćanje pouzećem" yapmak.\n• COD & Post Express: 4.000+ RSD gümüş takılarda telefon doğrulama + gönderim öncesi 1-tık teyit.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, LiteSpeed, Meta Pixel, GA4, Post Express (500 RSD)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['Post Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Silver and Fashion',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na silverandfashion.rs (ubacio sam srebrnu ogrlicu Endless Spark u korpu).\n\nPrimetiо sam 2-3 konkretne sitnice na telefonu koje verovatno koče deo kupaca: u donjem desnom uglu reCAPTCHA i strelica za povratak na vrh stoje jedno preko drugog i zaklanjaju polje "Telefon", polje "Okrug" je unapred podešeno na "Vojvodina", a podrazumevano plaćanje je bankovna transakcija umesto pouzeća. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na silverandfashion.rs (ogrlica Endless Spark u korpi) i primetio par sitnica na telefonu: strelica za vrh i reCAPTCHA zaklanjaju polje Telefon, Okrug je unapred "Vojvodina", a podrazumevano je plaćanje na račun umesto pouzeća. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Silver and Fashion',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Silver and Fashion:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Silver and Fashion: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto kod srebrnog nakita i Post Express dostave od 500 RSD jedan nepreuzet paket pouzećem pravi ~1.000 RSD duple poštarine, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'reCAPTCHA + yukarı-çık çakışması, "Vojvodina" varsayılanı ve havale varsayılan ödemesi gibi 3 somut kanıt tek nefeste verildi. 1. adımda sıfır satış.'
    }
  },

  // 2) AS RIBOLOV (#33, audit #17)
  {
    auditId: 17,
    analysis: {
      store_summary_tr: 'AS Ribolov (asribolov.rs) balıkçılık ve kamp ekipmanları satan, AKS ile 6.000 RSD üzeri ücretsiz kargo sunan bir WooCommerce + Elementor mağazası. Mobil ürün sayfasında büyüteç (zoom) ikonu doğrudan "Sledeći proizvod" yazısının üstünü kapatıyor, ürün adı/fiyatı/sepete ekle butonu ilk ekranın tamamen altında kalıyor, Meta Pixel yok ve iade sayfasında alınmayan paket uyarısı bulunuyor.',
      strengths: [
        {
          title_sr: 'Direktan broj telefona odmah u vrhu mobilnog sajta + jasne slike proizvoda',
          detail_sr: 'Zelena gornja traka sa klikabilnim brojem +381 62 240 916 i čistom galerijom proizvoda odmah uliva poverenje kupcima ribolovačke opreme.',
          detail_tr: 'Üst barda tıklanabilir telefon numarası ve temiz ürün galerisi güven veriyor.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Ikonica lupe preklapa tekst "Sledeći proizvod", a naziv, cena i korpa su van prvog ekrana',
          detail_sr: 'Na mobilnoj stranici proizvoda (390x844, npr. As Method hranilica 45gr - 131 RSD) dugme za zum (lupa) leži direktno preko teksta "Sledeći proizvod", dok visoka slika i 4 sličice guraju čak i naslov proizvoda, cenu i dugme "Dodaj u korpu" ispod donje ivice ekrana.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): lupa zaklanja "Sledeći proizv..."; ispod galerije se jedva vidi gornja polovina naslova, bez cene i CTA.',
          business_impact_sr: 'Ribolovci koji na telefonu listaju desetine sitnih artikala (hranilice, udice, mamci) moraju stalno da skroluju da bi videli cenu i ubacili artikal u korpu.',
          quick_fix_sr: 'Skloniti "Prethodni / Sledeći proizvod" traku iznad slike na mobilnom i smanjiti visinu slike za ~20% kako bi se naziv, cena i dugme za korpu videli odmah.',
          screenshot_key: 'mobile_product',
          summary_tr: 'Büyüteç ikonu "Sledeći proizvod" yazısını kapatıyor; ürün adı, fiyat ve "Dodaj u korpu" ilk ekranın tamamen altında kalıyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Nedostaje Meta Pixel za remarketing na Facebook/Instagramu',
          detail_sr: 'Na sajtu je aktivan Google Analytics (GA4), ali Meta Pixel nije detektovan u kodu.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Kod sezonske opreme za ribolov i kampovanje bez Pixela ne možete automatski da podsećate kupce na artikle koje su gledali u korpi.',
          quick_fix_sr: 'Dodati Meta Pixel za praćenje pregleda proizvoda i napuštenih korpi.',
          screenshot_key: 'mobile_home',
          summary_tr: 'GA4 kurulu ama Meta Pixel yok (sezonluk olta/kamp remarketing verisi kayıp).'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'AKS isporuka (besplatna preko 6.000 RSD) + upozorenje za nepreuzete pakete',
          detail_sr: 'Na stranici dostave stoji AKS kurir, besplatna dostava preko 6.000 RSD, a u uslovima povrata već postoji napomena oko nepreuzetih paketa. Kod štapova za pecanje (dugačke gabaritne tube) povrat paketa je posebno skup.',
          evidence: 'Shipping: AKS; About: besplatna dostava preko 6.000 RSD; Returns: hasReturnWarningText = true.',
          business_impact_sr: 'Jedan vraćen gabaritan paket (štapovi, stolice, šatori) sa besplatnom dostavom stvara skupu duplu AKS poštarinu.',
          quick_fix_sr: 'Za veće porudžbine pouzećem poslati brzu 1-klik potvrdu adrese i telefona pre pakovanja.',
          screenshot_key: 'mobile_product',
          summary_tr: 'AKS + 6.000 RSD ücretsiz kargo + uzun olta/kamp kolileri + iade sayfasında alınmayan paket uyarısı.'
        }
      ],
      hook_note_tr: 'Mobil ürün sayfasında büyüteç ikonu "Sledeći proizvod" yazısının üstüne biniyor; ürün adı, fiyat ve "Dodaj u korpu" ilk ekranda görünmüyor. Meta Pixel yok, AKS + 6.000 RSD ücretsiz kargo ve iade uyarısı mevcut.',
      growth_opportunities_tr: '• Mobil Ürün Sayfası: "Prethodni/Sledeći" barını kaldırıp görseli %20 küçülterek fiyat + sepet butonunu ilk ekrana almak.\n• Remarketing: Meta Pixel kurulumu.\n• Ağır/Uzun Koli COD: Olta/kamp ekipmanlarında AKS çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, GA4 (Meta Pixel yok), AKS Kurye',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['AKS'], free_shipping_threshold: '6.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilnu stranicu proizvoda, AS Ribolov',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao asribolov.rs sa telefona (otvorio sam As Method hranilicu 45gr). Sviđa mi se što je broj telefona odmah vidljiv u gornjoj zelenoj traci.\n\nPrimetiо sam 2 konkretne sitnice na mobilnom koje usporavaju kupovinu, npr. ikonica lupe preklapa tekst "Sledeći proizvod", a zbog visine slike se na prvom ekranu ne vide ni cena ni dugme "Dodaj u korpu". Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao asribolov.rs sa telefona (As Method hranilicu 45gr) i primetio par sitnica na mobilnom: lupa preklapa tekst "Sledeći proizvod", a cena i dugme za korpu padaju potpuno ispod prvog ekrana. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilnu stranicu proizvoda, AS Ribolov',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za AS Ribolov:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za AS Ribolov: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Uzgred, video sam u uslovima napomenu oko nepreuzetih paketa i AKS dostave. Kod gabaritnih paketa za ribolov (štapovi, oprema preko 6.000 din) jedan povrat pravi skupu duplu poštarinu, pa sam za to razvio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("As Method hranilica 45gr"), büyütecin "Sledeći proizvod" üstünü kapatması ve fiyat/butonun ekran dışında kalması net kanıt olarak kullanıldı.'
    }
  },

  // 3) MEY HOME BEOGRAD (#34, audit #18)
  {
    auditId: 18,
    analysis: {
      store_summary_tr: 'Mey Home Beograd (meyhome.rs) nevresim, halı ve ev tekstili satan şık bir WooCommerce + Woodmart mağazası. Mobil ana sayfada Instagram story tarzı kategori daireleri çok güzel, ancak en alttaki çerez (cookie) uyarısının "Prihvatam" butonu ekranın altında kesiliyor, üstte arama çubuğu yok ve AKS ile gönderilen hacimli halı/nevresim paketlerinde kapıda ödeme iade riski yüksek.',
      strengths: [
        {
          title_sr: 'Odlični kružni meni-kategorije na vrhu mobilne početne',
          detail_sr: 'Kategorije Posteljine, Home & Hotel, Čaršafi i Peškiri odmah ispod logotipa izgledaju veoma moderno i lako se tapnu palcem, a Meta Pixel i GA4 su već povezani.',
          detail_tr: 'Story tarzı kategori daireleri mobilde çok modern ve kullanışlı; Meta Pixel + GA4 kurulu.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dugme za prihvatanje kolačića na dnu mobilnog ekrana je odsečeno',
          detail_sr: 'Na mobilnoj početnoj stranici (390x844) beli cookie baner na dnu ekrana prikazuje tekst, ali je tamno dugme za potvrdu odsečeno na donjoj ivici ekrana, dok je i donja ivica zlatnog logotipa "MEY HOME" blago isečena linijom headera.',
          evidence: 'Mobilni snimak početne (390x844): dugme cookie banera isečeno na samom dnu; linija headera dodiruje/seče dno slova "MEY HOME".',
          business_impact_sr: 'Posetioci na telefonu teže zatvaraju baner za kolačiće koji zauzima donju petinu ekrana, a sitni rezovi kvare inače veoma lep butik dizajn.',
          quick_fix_sr: 'Smanjiti vertikalni padding cookie banera na mobilnom da dugme "Prihvatam" stane celo i dodati 4-6px prostora ispod logotipa u headeru.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Alttaki çerez bandının onay butonu mobil ekranın altında kesiliyor; üstteki altın logo da alt çizgiden hafif kesik.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'U mobilnom headeru nema ikonice ni polja za pretragu',
          detail_sr: 'Na vrhu mobilne stranice stoje samo meni (levo), logo i korpa (desno), bez vidljive lupe za pretragu po dimenziji posteljine ili tepiha (npr. 200x220).',
          evidence: 'Mobilni snimak početne: header sadrži samo hamburger meni i korpu, bez search ikonice.',
          business_impact_sr: 'Kupci kućnog tekstila često tačno znaju koju dimenziju traže; bez brze pretrage teže dolaze do proizvoda na telefonu.',
          quick_fix_sr: 'Dodati ikonicu lupe pored korpe u mobilnom headeru (Woodmart ima tu opciju jednim klikom).',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil üst menüde arama ikonu yok — ölçü (200x220 nevresim vb.) arayan müşteri zorlanıyor.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Gabaritni paketi (tepisi, posteljine, prekrivači) preko AKS-a nose visok trošak povrata',
          detail_sr: 'Na stranici isporuke naveden je AKS kurir. Kod tepiha, staza i teških setova posteljina sa Meta oglasa, jedan nepreuzet paket pouzećem stvara skupu duplu poštarinu zbog velikog gabarita.',
          evidence: 'Shipping page: AKS kurir + Meta Pixel aktivan + gabaritan asortiman (tepisi, posteljine).',
          business_impact_sr: 'Kod većih paketa kućnog tekstila povratna poštarina može potpuno da obriše zaradu sa te porudžbine.',
          quick_fix_sr: 'Za veće porudžbine pouzećem uvesti brzu 1-klik potvrdu adrese i termina dostave pre nego što AKS preuzme paket.',
          screenshot_key: 'mobile_home',
          summary_tr: 'AKS ile gönderilen halı/nevresim gibi hacimli ürünlerde tek bir iade yüksek çift navlun maliyeti çıkarıyor.'
        }
      ],
      hook_note_tr: 'Mobil ana sayfada story tarzı kategori daireleri çok şık ama en alttaki çerez bandının onay butonu ekranın altında kesiliyor, üst menüde arama ikonu yok ve AKS ile hacimli halı/nevresim gönderiminde iade maliyeti yüksek.',
      growth_opportunities_tr: '• Mobil UX: Cookie baner butonunu tam görünür yapmak + logo altına 6px boşluk + üst menüye arama ikonu (Woodmart’ta 1 tık).\n• Ağır Desi COD: Halı/nevresim/yatak örtüsü paketlerinde AKS çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, Meta Pixel, GA4, AKS Kurye',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: 'Mey Home d.o.o.', couriers: ['AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni prikaz, Mey Home',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao meyhome.rs sa telefona. Kružne kategorije na vrhu (Posteljine, Home & Hotel, Čaršafi, Peškiri) izgledaju stvarno lepo i pregledno.\n\nPrimetiо sam 2 sitna detalja na mobilnom koji se lako sređuju, npr. dugme za prihvatanje na baneru za kolačiće je odsečeno na samom dnu ekrana, a u gornjem meniju nema ikonice za pretragu po dimenziji. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao meyhome.rs sa telefona, kategorije na vrhu su super, ali sam primetio 2 sitna detalja na mobilnom (npr. dugme na baneru za kolačiće je odsečeno na dnu ekrana i nema lupe za pretragu gore). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni prikaz, Mey Home',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Mey Home:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Mey Home: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Uzgred, pošto šaljete gabaritne pakete (tepisi, posteljine, prekrivači) preko AKS-a, ako vam nepreuzeti paketi pouzećem nekad prave skupu duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Kategori dairelerini samimi övgü + kesilen cookie butonu + mobil arama ikonu eksikliği gibi net görsel kanıtlar kullanıldı.'
    }
  },

  // 4) KAFA AMIGO (#35, audit #19)
  {
    auditId: 19,
    analysis: {
      store_summary_tr: 'Kafa Amigo (kafaamigo.rs) taze kavrulmuş kahve ve espresso kapsülü satan bir WooCommerce (Block Checkout) mağazası. Checkout’ta 3 KRİTİK hata var: 1) %100 kapıda ödeme olmasına rağmen "Telefon (opciono)" OPSİYONEL ve sol alttaki mavi çerez ikonu tam "Tele" yazısının üstünü kapatıyor, 2) "Okrug" varsayılan "Vojvodina" seçili, 3) Kargo ücreti görünmüyor ve tek 22 RSD’lik kesica bile minimum tutarsız sipariş edilebiliyor.',
      strengths: [
        {
          title_sr: 'Moderan i brz WooCommerce Block checkout na mobilnom',
          detail_sr: 'Polja za unos su čista i pregledna, a opcija "+ Dodaj stan, apartman, lokal itd." je lepo skrivena dok ne zatreba.',
          detail_tr: 'Modern WooCommerce Block checkout arayüzü hızlı ve temiz.'
        }
      ],
      findings: [
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Polje "Telefon" je OPCIONO na 100% pouzeće prodavnici (i prekriva ga plava cookie ikonica)',
          detail_sr: 'Na mobilnom checkout-u (390px) jedini način plaćanja je "Plaćanje pouzećem", ali je polje Telefon podešeno kao "Telefon (opciono)" — kupac može da poruči kafu pouzećem bez ikakvog broja telefona! Uz to, plava cookie ikonica u donjem levom uglu stoji direktno preko reči "Tele" pa piše samo "...fon (opciono)".',
          evidence: 'Checkout DOM + mobilni snimak: polje "Telefon (opciono)" nije obavezno; plava ikonica kolačića zaklanja početak polja; COD = jedini metod.',
          business_impact_sr: 'Bez broja telefona AKS kurir ne može da pozove kupca pri dostavi, što direktno dovodi do vraćenih paketa i duple poštarine.',
          quick_fix_sr: 'U podešavanjima WooCommerce Checkout bloka odmah uključiti "Telefon = Obavezno", sakriti cookie ikonicu na checkout-u i dodati validaciju formata broja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'KRİTİK: %100 kapıda ödeme mağazasında "Telefon (opciono)" OPSİYONEL ve sol alttaki mavi çerez ikonu "Tele" yazısını kapatıyor!'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Ne vidi se cena dostave + može se poručiti jedna kesica od 22 RSD + Okrug zakucan na "Vojvodina"',
          detail_sr: 'Testirano sa "Domaća kafa od 9g kesica (22 RSD)": checkout prolazi bez minimalnog iznosa porudžbine i bez prikazane cene dostave, dok je "Okrug (opciono)" unapred podešen na "Vojvodina" za sve kupce u Srbiji.',
          evidence: 'Checkout DOM: proizvod 22 RSD -> shippingMethods = []; Okrug = "Vojvodina".',
          business_impact_sr: 'Kupci ne znaju koliko košta dostava pre klika na narudžbinu, a neozbiljne ili greškom poslate sitne porudžbine (22 RSD) prave operativni trošak.',
          quick_fix_sr: 'Prikazati tačnu cenu AKS dostave na checkout-u, postaviti minimalan iznos porudžbine (ako je potrebno) i sakriti polja Okrug i Država/Region.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Checkout’ta kargo ücreti görünmüyor, tek 22 RSD’lik poşet kahve bile sipariş edilebiliyor ve Okrug varsayılan "Vojvodina" seçili.'
        }
      ],
      hook_note_tr: 'KRİTİK BULGU: %100 kapıda ödeme mağazasında "Telefon (opciono)" OPSİYONEL (telefonsuz sipariş verilebiliyor!) ve sol alttaki mavi çerez ikonu doğrudan Telefon etiketini kapatıyor. Okrug varsayılan "Vojvodina" ve kargo ücreti checkout’ta görünmüyor.',
      growth_opportunities_tr: '• Acil Checkout Fix (2 dk): WooCommerce Block ayarından Telefon’u ZORUNLU yapıp mavi çerez ikonunu checkout’ta gizlemek.\n• Kargo & Min. Sepet: Checkout’ta AKS kargo ücretini göstermek ve 22 RSD’lik tekli ürünlere minimum sepet koymak.\n• COD Teyit: Tekrarlayan kahve siparişlerinde AKS çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce (Block Checkout), WordPress, Elementor, Meta Pixel, GA4, AKS Kurye',
      contact_clues: { contact_person: 'Milan Gogić', city: null, legal_entity: null, couriers: ['AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'hitna sitnica na checkout-u (telefon je opcioni), Kafa Amigo',
      email_nopitch_body: `Poštovani Milane,\n\nDanas sam prošao kroz kafaamigo.rs sa telefona i otvorio naplatu (checkout).\n\nPrimetiо sam 2 konkretne sitnice u WooCommerce podešavanjima koje mogu da vam prave problem sa kuririma: iako je plaćanje 100% pouzećem, polje "Telefon" je podešeno kao opciono (kupac može da poruči bez broja!), a plava cookie ikonica na telefonu stoji direktno preko tog polja. Takođe, Okrug je unapred izabran na "Vojvodina" i ne vidi se cena dostave. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo Milane! Danas sam testirao mobilni checkout na kafaamigo.rs i naleteo na jednu bitnu sitnicu: iako je plaćanje pouzećem, polje Telefon je podešeno kao opciono (može da se poruči bez broja) i plava cookie ikonica ga prekriva na telefonu. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: hitna sitnica na checkout-u (telefon je opcioni), Kafa Amigo',
      email_report_delivery_body: `Poštovani Milane,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Kafa Amigo:\n{{REPORT_URL}}\n\nTelefon se u WooCommerce Block checkout-u prebacuje na obavezno za 2 minuta. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Kafa Amigo: {{REPORT_URL}} (čita se za minut, telefon se uključuje kao obavezan za 2 min). Nadam se da će odmah pomoći!`,
      email_potvrdio_bridge_body: `Drago mi je ako je odmah pomoglo! Uzgred, pošto je plaćanje 100% pouzećem preko AKS-a, ako vam nepreuzeti paketi ili pogrešne adrese nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'E-postadan kurucu adı ("Milane") + %100 kapıda ödeme mağazasında Telefon’un opsiyonel olması + mavi çerez ikonunun üstüne binmesi gibi inanılmaz güçlü bir kanıt kullanıldı.'
    }
  },

  // 5) AMELLES KOZMETIKA (#36, audit #20)
  {
    auditId: 20,
    analysis: {
      store_summary_tr: 'Amelles Kozmetika (amelles.rs) 5.700 RSD’lik biocelulozna maske gibi premium cilt bakımı ürünleri satan bir WooCommerce + Elementor mağazası. Checkout’ta 3 büyük sürtünme var: 1) Kargo kısmında "Plaćanje po preuzimanju (540 DIN)" seçilebilirken Ödeme kısmında YALNIZCA "Uplatnica" (havale fişi) görünüyor, 2) Mobilde 20 görünür alan var, "Okrug" varsayılan "Beograd" seçili ve "🇷🇸 SR >" dil butonu doğrudan "Poštanski broj *" kutusunun üstüne biniyor.',
      strengths: [
        {
          title_sr: 'Jasno definisane opcije dostave na adresu i u poštu + polje za broj stana',
          detail_sr: 'Kupci odmah vide tačnu cenu za dostavu na kućnu adresu (450/540 DIN) i preuzimanje u pošti (300/420 DIN), uz posebno polje za broj stana i lokala.',
          detail_tr: 'Eve teslim ve PTT şubesinden teslim fiyat farkları şeffaf, ayrı daire alanı mevcut.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Konfuzija na naplati: u dostavi piše "Plaćanje po preuzimanju", a ispod stoji samo "Uplatnica"',
          detail_sr: 'Testirano sa Bioceluloznom maskom za lice (5.700 DIN): među opcijama dostave stoje "Plaćanje po preuzimanju na kućnoj adresi: 540 DIN" i "u pošti: 420 DIN", ali u sekciji načina plaćanja ispod toga jedina prikazana opcija je "Uplatnica".',
          evidence: 'Checkout DOM: shipping = ["Plaćanje po preuzimanju na kućnoj adresi: 540.00 DIN", ...]; payments = ["[DEF] Uplatnica"].',
          business_impact_sr: 'Kupci koji žele da plate pouzećem (540 DIN) vide ispod "Uplatnica" i odustaju jer misle da ipak moraju da uplate unapred u banci/pošti.',
          quick_fix_sr: 'Uključiti zaseban metod "Plaćanje pouzećem" u WooCommerce plaćanjima i povezati ga sa odgovarajućom dostavom kako kupac ne bi imao nikakvu dilemu.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'KRİTİK: Kargo kısmında "Kapıda ödeme (540 DIN)" varken Ödeme kısmında sadece "Uplatnica" (havale) görünüyor — müşteri kafası karışıp çıkıyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dugme za jezik ("🇷🇸 SR >") preklapa polje "Poštanski broj *" + 20 polja na telefonu',
          detail_sr: 'Na mobilnom checkout-u (390px) plutajući prekidač za jezik u donjem desnom uglu stoji direktno preko desne strane polja "Poštanski broj *". Takođe, forma ima 20 vidljivih polja (uključujući Naziv kompanije, Državu i Okrug unapred podešen na "Beograd"), pa polje Telefon pada van prvog ekrana.',
          evidence: 'Mobilni snimak /checkout/ (390px): dugme "SR >" preko polja Poštanski broj; Okrug = "Beograd"; 20 vidljivih polja.',
          business_impact_sr: 'Kupci van Beograda dobijaju unapred izabran "Beograd" u Okrugu, a predugačka forma sa preklapanjem na telefonu smanjuje mobilnu konverziju kod Meta oglasa.',
          quick_fix_sr: 'Sakriti jezički widget na stranici checkout-a i ukloniti suvišna polja (Naziv kompanije, Država/Region, Okrug).',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Yüzen "SR >" dil butonu "Poštanski broj *" alanının üstüne biniyor; 20 alanlı form + varsayılan "Beograd" okrug’u.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Polje Telefon prihvata slova kod kozmetike od 5.700+ DIN po preuzimanju',
          detail_sr: 'Polje Telefon nema format proveru ni primer (prihvata "abc123"), pa pogrešno ukucani brojevi prolaze na pošiljke po preuzimanju (540 DIN).',
          evidence: 'Checkout DOM test: phoneTest.acceptedLetters = true (pattern: null, placeholder: null).',
          business_impact_sr: 'Kod premium maski od 5.700 DIN svaki nepreuzet paket znači ~1.000 DIN duple poštarine i osetljiv proizvod u povratnom transportu.',
          quick_fix_sr: 'Dodati validaciju broja telefona i brzu 1-klik potvrdu adrese za porudžbine po preuzimanju pre slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: '5.700 RSD’lik premium cilt bakımında telefon format kontrolsüz ve kapıda ödeme öncesi teyit yok.'
        }
      ],
      hook_note_tr: 'Checkout’ta büyük çelişki: Kargoda "Plaćanje po preuzimanju (540 DIN)" seçilebilirken Ödeme kısmında sadece "Uplatnica" (havale) görünüyor! Mobilde 20 alan var, "SR >" dil butonu "Poštanski broj" kutusunu kapatıyor ve Okrug varsayılan "Beograd".',
      growth_opportunities_tr: '• Acil Ödeme/Kargo Uyumu: WooCommerce’te ayrı "Plaćanje pouzećem" ödeme metodu açıp Uplatnica çelişkisini çözmek.\n• Mobil Checkout UI: Checkout’ta "SR >" dil butonunu gizlemek, Okrug/Država/Kompanija alanlarını kaldırıp 20 alanı 8’e indirmek.\n• Premium COD Koruması: 5.700+ RSD siparişlerde gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, Pošta/Post Express (300-540 DIN)',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: null, couriers: ['Pošta / Post Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout (Uplatnica / pouzeće), Amelles',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz amelles.rs sa telefona, ubacio Bioceluloznu masku (5.700 din) u korpu i otvorio naplatu.\n\nPrimetiо sam 2 konkretne sitnice na checkout-u koje verovatno zbunjuju kupce: u dostavi stoji "Plaćanje po preuzimanju (540 din)", ali ispod kod načina plaćanja jedina opcija je "Uplatnica", dok na telefonu dugme za jezik ("SR >") stoji direktno preko polja "Poštanski broj". Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na amelles.rs (Biocelulozna maska u korpi) i primetio 2 sitnice: u dostavi stoji "Plaćanje po preuzimanju", a ispod kod plaćanja samo "Uplatnica", dok dugme "SR >" na telefonu prekriva polje "Poštanski broj". Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout (Uplatnica / pouzeće), Amelles',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Amelles:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Amelles: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Uzgred, pošto kod porudžbina po preuzimanju od 5.700+ din jedan nepreuzet paket pravi duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '"Plaćanje po preuzimanju" vs sadece "Uplatnica" çelişkisi + "SR >" dil butonunun Poštanski broj alanını kapatması gibi çok net 2 kanıt kullanıldı.'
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
