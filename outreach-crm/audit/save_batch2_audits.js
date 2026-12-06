const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) PRAVI ALATI (#14, audit #7)
  {
    auditId: 7,
    analysis: {
      store_summary_tr: 'Pravi Alati (pravialati.rs) Ingco ve benzeri elektrikli el aletleri satan, görsel olarak çok temiz ve güven veren bir WooCommerce + Elementor mağazası. Ancak mobil ürün sayfasında (390px) hem fiyat (4.200 RSD) ekranın en altında kesiliyor hem de "Dodaj u korpu" butonu ilk ekranın tamamen altında kalıyor; Meta Pixel kurulu değil ve iade sayfasında alınmayan paket uyarısı var.',
      strengths: [
        {
          title_sr: 'Veoma čist i pregledan dizajn mobilne stranice proizvoda',
          detail_sr: 'Šifra artikla (ING-AG90028), jasna fotografija i tehničke specifikacije (900W, 12.000 o/min, 125 mm) odmah ulivaju poverenje majstorima i kupcima.',
          detail_tr: 'Ürün kodu, net fotoğraf ve teknik özellikler mobilde çok düzenli ve güven verici.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Cena i dugme "Dodaj u korpu" padaju ispod prvog ekrana na mobilnom',
          detail_sr: 'Na ekranu telefona (390x844) za proizvod "Ugaona brusilica 900W/125mm AG90028 Ingco" cena (4.200 RSD) je odsečena na samoj donjoj ivici ekrana, a dugme za korpu se uopšte ne vidi bez skrolovanja jer velika slika i opis zauzimaju ceo ekran.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): vide se samo gornji vrhovi cifara cene na dnu ekrana, bez CTA dugmeta.',
          business_impact_sr: 'Kupci koji na telefonu brzo upoređuju cene alata često odustanu pre nego što skroluju do cene i korpe.',
          quick_fix_sr: 'Prikazati cenu odmah ispod naslova (pre tehničkog opisa) i smanjiti visinu slike za ~15% ili dodati lepljivu donju traku "4.200 RSD · Dodaj u korpu".',
          screenshot_key: 'mobile_product',
          summary_tr: 'Mobil ürün sayfasında fiyat ekranın en altında kesiliyor, "Dodaj u korpu" butonu ise ilk ekranda hiç görünmüyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Nije detektovan Meta Pixel za praćenje i remarketing',
          detail_sr: 'Na sajtu je aktivan Google Analytics (GA4), ali Meta Pixel nije prisutan u kodu stranice.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Ako puštate ili planirate Facebook/Instagram oglase za alate na akciji, bez Pixela ne možete da vraćate posetioce koji su pogledali alat ali nisu završili porudžbinu.',
          quick_fix_sr: 'Povezati Meta Pixel (i Conversions API) za ViewContent, AddToCart i Purchase događaje.',
          screenshot_key: 'mobile_home',
          summary_tr: 'GA4 aktif ancak Meta Pixel kurulu değil (reklam/remarketing verisi kayıp).'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'AKS isporuka teških alata + napomena o povratu paketa u uslovima',
          detail_sr: 'Na stranici o isporuci naveden je AKS kurir, a u uslovima već imate upozorenje oko nepreuzetih/vraćenih paketa. Kod električnih alata težih od 2-5 kg svaki nepreuzet paket pouzećem stvara skupu duplu poštarinu.',
          evidence: 'Stranica isporuke: AKS kurir; stranica uslova/povrata: hasReturnWarningText = true.',
          business_impact_sr: 'Kod alata cene oko 4.000 RSD dupla AKS poštarina može da pojede značajan deo marže sa te prodaje.',
          quick_fix_sr: 'Za porudžbine pouzećem uvesti brzu 1-klik potvrdu adrese i broja telefona pre nego što paket ode AKS-u.',
          screenshot_key: 'mobile_product',
          summary_tr: 'AKS ile ağır el aleti gönderimi + iade sayfasında alınmayan paket uyarısı; 4.200 RSD’lik üründe çift kargo marjı eritir.'
        }
      ],
      hook_note_tr: 'Çok temiz mobil tasarım ama ürün sayfasında (Ingco 900W taşlama) fiyat ekranın en altında kesiliyor, "Dodaj u korpu" ilk ekranda görünmüyor. Meta Pixel yok, AKS ile gönderim + iade sayfasında alınmayan paket uyarısı var.',
      growth_opportunities_tr: '• Mobil Ürün Sayfası CRO: Fiyatı teknik açıklamanın üstüne almak + yapışkan "Dodaj u korpu" barı.\n• Remarketing: Meta Pixel kurulumu.\n• COD & AKS: El aletlerinde çift yönlü AKS kargo zararını kesmek için sevkiyat öncesi adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, GA4 (Meta Pixel yok), AKS Kurye',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilnu stranicu proizvoda, Pravi Alati',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao Pravi Alati sa telefona (otvorio sam Ingco ugaonu brusilicu 900W). Sajt je vizuelno stvarno čist i pregledan.\n\nPrimetiо sam 2 konkretne sitnice na mobilnom koje mogu da spuštaju prodaju, npr. cena od 4.200 RSD se seče na samom dnu prvog ekrana, a dugme "Dodaj u korpu" se uopšte ne vidi dok kupac ne skroluje ispod opisa. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao pravialati.rs sa telefona (Ingco brusilicu 900W) i primetio par sitnica na mobilnom, npr. cena se seče na dnu ekrana a dugme "Dodaj u korpu" je skriveno ispod opisa. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam je pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilnu stranicu proizvoda, Pravi Alati',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Pravi Alati:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Pravi Alati: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je bilo od pomoći! Uzgred, video sam u uslovima da šaljete AKS-om i imate napomenu oko nepreuzetih paketa. Ako vam povrat teških alata nekad pravi duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Ingco ugaona brusilica 900W", 4.200 RSD) ve mobil ekranda fiyatın kesilip CTA butonunun görünmemesi kanıt olarak kullanıldı. 1. adımda sıfır satış.'
    }
  },

  // 2) LJUBA 024 (#17, audit #8)
  {
    auditId: 8,
    analysis: {
      store_summary_tr: 'Ljuba024 Subotica (ljuba.rs) 48.999 RSD’lik Villager çim biçme traktörü gibi ağır bahçe makineleri satan bir WooCommerce + Woodmart mağazası. Mobil checkout’ta sol kenardaki yüzen Viber/Telefon widget’ı doğrudan "Država / Region" ve "Ulica i kućni broj *" alanlarının üstünü kapatıyor; 18 görünür alan var, ayrı daire alanı yok ve 48.999 RSD’lik makinede kapıda ödeme varsayılan.',
      strengths: [
        {
          title_sr: 'Validacija polja Telefon već blokira unos slova + jasna donja navigacija',
          detail_sr: 'Polje Telefon na checkout-u ne prihvata slova (za razliku od većine WooCommerce sajtova u Srbiji), a kupac ima i opcije pouzeća, virmana i čekova.',
          detail_tr: 'Telefon alanı harf girişini engelliyor ve ödeme seçenekleri (kapıda ödeme, havale, çek) eksiksiz.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Bočni Viber/Telefon widget prekriva polja za adresu na mobilnom checkout-u',
          detail_sr: 'Na mobilnom prikazu naplate (390px) lepljiva crno-ljubičasto-crvena traka sa leve strane (strelica, Viber, telefon) leži direktno preko naziva i početka polja "Država / Region *" i "Ulica i kućni broj *".',
          evidence: 'Mobilni snimak checkout-a (390px): widget sa leve strane zaklanja tekst u "...ava / Region" i "...a i kućni broj".',
          business_impact_sr: 'Kupci na telefonu slučajno tapnu na Viber/poziv umesto u polje za adresu, što prekida kupovinu na poslednjem koraku.',
          quick_fix_sr: 'Isključiti plutajući levi kontakt widget na stranici checkout-a (ili ga pomeriti u footer na mobilnom).',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Sol kenardaki yüzen Viber/Telefon çubuğu mobil checkout’ta doğrudan Adres ve Ülke alanlarının üstünü kapatıyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Opciona polja imaju oznaku "(*)" koja liči na obaveznu zvezdicu + 18 polja na formi',
          detail_sr: 'Na checkout-u obavezna polja imaju crvenu zvezdicu "*", dok opciona polja (PIB, Okrug, Adresa e-pošte, Napomene) imaju sivu oznaku "(*)", što zbunjuje kupce. Takođe, dugačak opis za PIB i nepotrebna polja Država/Okrug guraju polje Telefon van prvog ekrana.',
          evidence: 'Checkout DOM: 18 vidljivih polja; "PIB - Obavezno unesite... (*)" i "Okrug (*)" na vrhu mobilne forme.',
          business_impact_sr: 'Fizička lica često zastanu na polju PIB misleći da moraju nešto da unesu, što nepotrebno produžava i otežava mobilnu porudžbinu.',
          quick_fix_sr: 'Zameniti "(*)" jasnim tekstom "(opciono)", sakriti Državu i Okrug, a PIB prebaciti na dno ili iza checkbox-a "Kupujem za firmu".',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Opsiyonel alanlarda "(*)" yazması zorunlu yıldızla karışıyor; PIB + Država + Okrug alanları mobil formu şişiriyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Mašine od 48.000+ RSD idu podrazumevano na pouzeće bez posebnog polja za stan/ulaz i potvrde',
          detail_sr: 'Testirano sa Traktor kosačicom Villager VT 1005 HD (48.999 RSD): podrazumevani način plaćanja je "Plaćanje pouzećem", dostava piše "Po dogovoru", a nema odvojenog polja za stan/ulaz ni automatske potvrde adrese pre slanja.',
          evidence: 'Checkout DOM: Traktor kosačica 48.999 RSD, COD = default, shipping = ["Lično preuzimanje u radnji", "Po dogovoru"], aptField = false.',
          business_impact_sr: 'Kod teških mašina iz Subotice pogrešna adresa ili kupac koji nije dostupan znači ogroman trošak povratnog transporta i izgubljeno vreme tima na telefonske provere.',
          quick_fix_sr: 'Uvesti brzu SMS/Viber potvrdu adrese i termina dostave jednim klikom čim porudžbina pouzećem stigne.',
          screenshot_key: 'desktop_checkout',
          summary_tr: '48.999 RSD’lik ağır makinelerde kapıda ödeme varsayılan; sevkiyat öncesi tek tık adres/uygunluk teyidi ciddi nakliye riskini azaltır.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta sol kenardaki yüzen Viber/Telefon widget’ı doğrudan "Ulica i kućni broj *" alanının üstünü kapatıyor! Opsiyonel alanlarda "(*)" kullanılması kafa karıştırıyor ve 48.999 RSD’lik ağır bahçe makinelerinde kapıda ödeme teyitsiz düşüyor.',
      growth_opportunities_tr: '• Mobil Checkout UI: Checkout sayfasında sol yüzen Viber/Telefon barını kapatmak (en acil UX düzeltmesi).\n• Form Sadeleştirme: "(*)" yerine "(opciono)" yazmak, PIB’i alta almak, Država/Okrug’u gizlemek.\n• Ağır Makine COD: Subotica çıkışlı 40-50 bin RSD’lik makinelerde sevkiyat öncesi tek tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, Meta Pixel, GA4',
      contact_clues: { contact_person: null, city: 'Subotica', legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna greška na mobilnom checkout-u, Ljuba 024',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz ljuba.rs sa telefona, ubacio Villager kosačicu u korpu i otvorio stranicu za naplatu.\n\nPrimetiо sam 2 konkretne sitnice na mobilnom koje verovatno koče deo kupaca, između ostalog levi plutajući Viber/telefon widget stoji direktno preko polja "Ulica i kućni broj" pa se ni naziv polja ne vidi ceo. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na ljuba.rs i primetio jednu sitnicu koja verovatno smeta kupcima na telefonu: levi plutajući Viber/telefon widget prekriva polje "Ulica i kućni broj" na naplati. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam je pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna greška na mobilnom checkout-u, Ljuba 024',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za ljuba.rs:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za ljuba.rs: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će biti korisno!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Kad već pominjemo teške mašine i porudžbine pouzećem, ako vaš tim ručno zove kupce radi provere adrese pre slanja iz Subotice, razvio sam mali WooCommerce dodatak (Potvrdio) koji to radi automatski jednim klikom. Ako vam je to aktuelno, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Sol yüzen Viber/Telefon çubuğunun doğrudan "Ulica i kućni broj" alanını kapatması gibi gözle görülür, acil ve tartışmasız bir mobil hata kullanıldı. 1. adımda sıfır satış.'
    }
  },

  // 3) DJOMLA BIKE (#23, audit #9)
  {
    auditId: 9,
    analysis: {
      store_summary_tr: 'Djomla Bike (djomla-bike.rs, Čačak) bisiklet ve ekipman satan bir WooCommerce + Elementor mağazası. Checkout’ta 3 KRİTİK hata var: 1) Varsayılan ödeme yöntemi İngilizce "Check payments" (kağıt çek!), 2) "Farklı adrese gönder" açık geldiği için mobilde 26 alan / 14 zorunlu alan çıkıyor ve "Okrug" varsayılan "Morava" seçili, 3) GA4 ve Meta Pixel hiç kurulu değil + ana sayfa 8.2 sn’de açılıyor.',
      strengths: [
        {
          title_sr: 'Jasno definisano polje za stan/apartman i vidljiv prag dostave',
          detail_sr: 'Na formi već postoji odvojeno polje "Apartman, stan, jedinica itd.", a na checkout-u se odmah vide opcije dostave.',
          detail_tr: 'Ayrı daire/apartman alanı ve kargo seçenekleri checkout’ta mevcut.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Podrazumevani način plaćanja na checkout-u je na engleskom: "Check payments"',
          detail_sr: 'Kada kupac ubaci bicikl u korpu (testirano sa BICIKL BMX 18 - 7.919 RSD) i ode na naplatu, prva i automatski izabrana opcija plaćanja je "Check payments" (američki papirni čekovi, podrazumevana WooCommerce opcija koja je ostala uključena), tek ispod nje je "Plaćanje pouzećem".',
          evidence: 'Checkout DOM: payments = ["[DEF] Check payments", "Plaćanje pouzećem"].',
          business_impact_sr: 'Kupci na telefonu vide englesku opciju koju ne razumeju ili greškom naruče preko "Check payments", što direktno kvari konverziju i pravi zbrku u obradi porudžbina.',
          quick_fix_sr: 'U WooCommerce → Podešavanja → Plaćanja odmah isključiti "Check payments" i ostaviti "Plaćanje pouzećem" kao prvu i jedinu podrazumevanu opciju.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'KRİTİK: Varsayılan ödeme yöntemi İngilizce "Check payments" olarak açık kalmış!'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Otvorena dupla adresa (26 vidljivih polja / 14 obaveznih) + Okrug zakucan na "Morava"',
          detail_sr: 'Na mobilnom checkout-u je opcija za drugu adresu isporuke unapred otvorena, pa kupac vidi čak 26 polja (Ime, Prezime, Ulica, Grad, Poštanski broj se traže DVA PUTA). Uz to, "Okrug (opciono)" je unapred podešen na "Morava" za sve kupce u Srbiji, a početna se učitava 8,2 sekunde.',
          evidence: 'Checkout DOM + mobilni snimak: 26 vidljivih / 14 obaveznih polja; Okrug = "Morava"; homeLoadMs = 8179 ms; shipping pokazuje i "Besplatna isporuka" i "Fiksna cena: 650,00 RSD" istovremeno.',
          business_impact_sr: '26 polja na telefonu je ogroman zid za kupce — većina odustane na pola forme pre nego što uopšte stigne do dugmeta za porudžbinu.',
          quick_fix_sr: 'U WooCommerce → Dostava postaviti da se podrazumevano šalje na adresu naplate (zatvoriti drugu adresu), sakriti Okrug/Državu/Kompaniju i skloniti duplu opciju dostave kada je isporuka besplatna.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'KRİTİK: İkinci adres açık geldiği için mobilde 26 alan / 14 zorunlu alan var; Okrug varsayılan "Morava" ve hem ücretsiz hem 650 RSD kargo aynı anda seçilebiliyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Bez validacije telefona + gabaritne kutije bicikala na pouzeću (i bez GA4/Pixela)',
          detail_sr: 'Polje Telefon prihvata i slova bez provere formata, a na sajtu nisu detektovani ni Google Analytics ni Meta Pixel. Kod slanja bicikala iz Čačka u velikim kutijama svaki nepreuzet paket znači skupu povratnu poštarinu.',
          evidence: 'Checkout DOM test: Telefon prihvatio "abc123" (acceptedLetters: true); hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Jedan vraćen bicikl u gabaritnoj kutiji stvara visoku duplu poštarinu i danima blokira taj primerak van radnje.',
          quick_fix_sr: 'Dodati validaciju broja telefona, brzu 1-klik potvrdu adrese pre pakovanja bicikla i ubaciti GA4/Meta Pixel da merite odakle dolaze kupci.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Telefon format kontrolsüz, bisiklet kolilerinde çift navlun çok pahalı ve sitede GA4/Meta Pixel hiç yok.'
        }
      ],
      hook_note_tr: 'ACİL BULGULAR: Checkout’ta varsayılan ödeme İngilizce "Check payments", ikinci adres açık geldiği için mobilde 26 alan (14 zorunlu!) çıkıyor, Okrug "Morava" seçili ve GA4/Meta Pixel hiç yok.',
      growth_opportunities_tr: '• Acil Checkout Fix (5 dk): "Check payments" kapatılmalı, ikinci adres varsayılan kapalı olmalı (26 alandan 7 alana düşer).\n• Hız & Analitik: 8.2 sn mobil açılış hızı + GA4 & Meta Pixel kurulumu.\n• Ağır Desi COD: Čačak çıkışlı bisiklet kolilerinde gönderim öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor (GA4 yok, Meta Pixel yok)',
      contact_clues: { contact_person: null, city: 'Čačak', legal_entity: null, couriers: [], free_shipping_threshold: '8.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'hitna sitnica na checkout-u (Check payments), Djomla Bike',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz djomla-bike.rs sa telefona, ubacio BMX 18 bicikl u korpu i otvorio naplatu.\n\nPrimetiо sam 2 ozbiljne sitnice u WooCommerce podešavanjima koje vam sigurno koče porudžbine: podrazumevani način plaćanja je ostao na engleskom ("Check payments"), a forma na telefonu traži čak 26 polja (duplu adresu) dok je Okrug unapred podešen na "Morava". Napravio sam kratku belešku od 1 minut sa screenshot-ovima i tačnim uputstvom kako da se to isključi za 5 minuta, potpuno besplatno i bez obaveza.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na djomla-bike.rs (ubacio BMX 18 u korpu) i naleteo na 2 podešavanja koja vam sigurno koče kupce: podrazumevano plaćanje je ostalo na engleskom "Check payments", a forma na telefonu ima 26 polja (dupla adresa). Napravio sam kratku belešku sa screenshot-ovima kako se to gasi za 5 min, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: hitna sitnica na checkout-u (Check payments), Djomla Bike',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Djomla Bike:\n{{REPORT_URL}}\n\nPrve dve stavke se rešavaju za 5 minuta u WooCommerce podešavanjima i odmah će olakšati kupovinu sa telefona. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Djomla Bike: {{REPORT_URL}} (čita se za minut, prve 2 stavke se gase za 5 min u WooCommerce-u). Nadam se da će odmah pomoći!`,
      email_potvrdio_bridge_body: `Drago mi je ako je odmah pomoglo! Uzgred, pošto kod slanja bicikala iz Čačka u velikim kutijama jedan nepreuzet paket pouzećem pravi skupu povratnu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) koji kupcu pre slanja pošalje 1-klik potvrdu adrese. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Bu mağazadaki "Check payments" + 26 alanlı çift adres hatası gerçek bir bomba; mağaza sahibinin cevap vermemesi neredeyse imkansız. 1. adımda sıfır satış.'
    }
  },

  // 4) LUX SHOP (#24, audit #10)
  {
    auditId: 10,
    analysis: {
      store_summary_tr: 'Lux Shop (luxshop.rs) 2.000+ ürünlü, tamamen kapıda ödeme (Post Express 400 RSD) ve Meta reklam odaklı çok hızlı (2.98 sn) ve sade (9 alan) bir WooCommerce mağazası. Mobil checkout tasarımı harika, ancak 3 net iyileştirme noktası var: ayrı daire/kat/interfon alanı yok, telefon alanı harf kabul ediyor ve Post Express / AKS kurye çelişkisi bulunuyor.',
      strengths: [
        {
          title_sr: 'Jedan od najčistijih i najbržih mobilnih checkout-a u Srbiji',
          detail_sr: 'Stranica se učitava za manje od 3 sekunde, gornja traka "Sigurna kupovina" bez suvišnih linkova drži fokus, forma ima samo 9 jasnih polja i odličan primer "06x xxx xxxx" u polju Telefon.',
          detail_tr: '3 saniye altı yükleme, sade "Sigurna kupovina" başlığı, sadece 9 alan ve "06x xxx xxxx" telefon örneğiyle örnek bir mobil checkout.'
        }
      ],
      findings: [
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Nema odvojenog polja za stan / sprat / interfon, a polje Telefon prihvata slova',
          detail_sr: 'U polju "Ulica i kućni broj *" stoji primer "npr. Bulevar oslobođenja 12", ali nigde nema polja ni podsetnika za broj stana, sprat ili interfon. Takođe, iako polje Telefon ima lep primer "06x xxx xxxx", tehnički prihvata i slova ("abc123") bez format provere.',
          evidence: 'Checkout DOM + mobilni snimak: aptField = false; placeholder = "npr. Bulevar oslobođenja 12"; phoneTest.acceptedLetters = true (pattern: null).',
          business_impact_sr: 'Pošto je 100% porudžbina pouzećem preko Post Express-a (400 RSD) i veliki deo dolazi impulsivno sa Meta oglasa, nepotpuna adresa u zgradama ili pogrešan broj telefona direktno dižu stopu nepreuzetih paketa.',
          quick_fix_sr: 'Dopuniti primer u polju adrese u "npr. Bulevar oslobođenja 12, stan 4" (ili dodati opciono polje Stan/sprat) i zaključati polje Telefon na cifre uz potvrdu porudžbine pre slanja.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Ayrı daire/kat/interfon alanı yok, telefon alanı harf kabul ediyor ve %100 COD + Meta reklam trafiği teyitsiz düşüyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Različiti kuriri navedeni na checkout-u (Post Express) i u uslovima povrata (AKS)',
          detail_sr: 'Na checkout-u i stranici dostave stoji Post Express (400 RSD), dok se na stranici uslova/povrata pominje AKS kurirska služba.',
          evidence: 'Checkout: "Post Express: 400,00 RSD"; info page returns: couriersDetected = ["aks"].',
          business_impact_sr: 'Kupci koji proveravaju politiku povrata pre kupovine dobijaju pomešanu informaciju preko koje službe paket ide.',
          quick_fix_sr: 'Uskladiti naziv kurirske službe na svim info stranicama sa aktuelnim Post Express-om.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Checkout’ta Post Express (400 RSD) yazarken iade/koşullar sayfasında AKS geçiyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'medium',
          title_sr: 'Kutije "Stari kupac?" i "Imate kupon?" zauzimaju vrh mobilnog checkout-a',
          detail_sr: 'Iako je forma kratka i čista, dva velika pravougaonika za prijavu i kupon stoje iznad "Detalji za naplatu", pa kod prvog učitavanja na telefonu polje Telefon pada na samu donju ivicu ekrana.',
          evidence: 'Mobilni snimak /checkout/ (390x844): "Stari kupac?" + "Imate kupon?" zauzimaju ~170px na vrhu.',
          business_impact_sr: 'Polje za kupon na vrhu često natera impulsivnog kupca da izađe sa sajta i traži kod na Google-u/Instagramu.',
          quick_fix_sr: 'Spustiti link za kupon ispod pregleda porudžbine (kod dugmeta Naruči) kako kupac odmah krenuo da popunjava Ime i Adresu.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Üstteki "Stari kupac?" ve "Imate kupon?" kutuları 170px yer kaplıyor; kupon alanının üstte olması dürtüsel alıcıyı sepetten çıkarabiliyor.'
        }
      ],
      hook_note_tr: 'Çok temiz ve hızlı (2.98 sn) bir mobil checkout ama ayrı daire/kat alanı yok ("npr. Bulevar oslobođenja 12"), telefon harf kabul ediyor, kupon kutusu en üstte ve Post Express (400 RSD) / AKS kurye çelişkisi var. %100 COD + Meta Pixel.',
      growth_opportunities_tr: '• Adres & Telefon Kalitesi: "stan/sprat" eklemek + telefon alanını rakamla sınırlandırmak.\n• Impulsif COD Koruması: Meta reklamlarından gelen %100 kapıda ödeme siparişlerinde Post Express öncesi 1-tık teyit.\n• Kupon Konumu & Kurye Tutarlılığı: Kupon kutusunu aşağı almak, iade metnindeki AKS’ı Post Express yapmak.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, Post Express (400 RSD)',
      contact_clues: { contact_person: null, city: 'Beograd', legal_entity: null, couriers: ['Post Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'pohvala i 2 sitne beleške za mobilni checkout, Lux Shop',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz Lux Shop sa telefona i iskreno imate jedan od najčistijih i najbržih mobilnih checkout-a koje sam video u Srbiji (svaka čast za header "Sigurna kupovina" i kratku formu).\n\nPrimetiо sam samo 2-3 sitnice koje mogu dodatno da smanje neuspele isporuke, npr. kod adrese nema podsetnika za broj stana/sprat, a u uslovima povrata još stoji AKS dok na naplati ide Post Express. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez obaveza.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na luxshop.rs, stvarno vam je forma jedna od najčistijih i najbržih kod nas. Primetio sam samo 2 sitnice (npr. kod adrese nema polja/podsetnika za stan i sprat, a u uslovima još stoji AKS umesto Post Express-a). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: pohvala i 2 sitne beleške za mobilni checkout, Lux Shop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Lux Shop:\n{{REPORT_URL}}\n\nSve je sažeto na 1 minut čitanja. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Lux Shop: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je bilo korisno! Uzgred, pošto vidim da vam je 100% porudžbina pouzećem preko Post Express-a uz Meta oglase, ako vam neozbiljne porudžbine i nepreuzeti paketi nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese i stana pre slanja. Ako vam je to ikad tema, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçekten iyi olan mobil checkout’larını samimiyetle övüp (insan güveni!) ardından 2 somut adres/kurye detayını sundu. 1. adımda sıfır satış.'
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

// Clean up failed audit #6 so history stays tidy
db.prepare("DELETE FROM store_audits WHERE id = 6 AND status = 'failed'").run();
