const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) FASHION STORE (#2, audit #11)
  {
    auditId: 11,
    analysis: {
      store_summary_tr: 'IN Fashion Store (fashionstore.rs) kadın giyim ve ayakkabı satan bir WooCommerce + Elementor mağazası. Mobil ana sayfada (390px) arama butonunun sağ yarısı ekran dışına taşıp kesiliyor, arama kutusu İngilizce "Search here" yazıyor, ekranda 2 ayrı sepet ikonu var ve ana sayfa 6.2 sn’de açılıyor; iade sayfasında alınmayan paket uyarısı mevcut.',
      strengths: [
        {
          title_sr: 'Snažne lifestyle fotografije i jasan kontakt chat na mobilnom',
          detail_sr: 'Glavna fotografija odmah pokazuje stil brenda, a Meta Pixel i GA4 su već povezani za praćenje kampanja.',
          detail_tr: 'Lifestyle görseller güçlü, Meta Pixel ve GA4 zaten kurulu.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dugme za pretragu na mobilnom ispada van ekrana i piše na engleskom ("Search here")',
          detail_sr: 'Na telefonu (390px) crno okruglo dugme sa lupom pored polja za pretragu je presečeno napola na desnoj ivici ekrana (stranica se širi na 413px), a u samom polju stoji engleski tekst "Search here".',
          evidence: 'Mobilni snimak početne (390x844): viewportWidth = 413px; crna lupa odsečena desno; placeholder "Search here".',
          business_impact_sr: 'Prvi utisak na telefonu deluje tehnički polomljeno, a kupci koji žele brzo da potraže haljinu ili obuću teže klikću na odsečeno dugme.',
          quick_fix_sr: 'Smanjiti širinu polja za pretragu za ~10% u mobilnom headeru kako bi lupa stala unutar ekrana i prevesti placeholder na "Pretražite modele...".',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil üst arama butonu sağ kenardan taşıp yarıya kesiliyor ve kutuda İngilizce "Search here" yazıyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Dve ikonice korpe na istom ekranu + sporije učitavanje (6,2 s) bez CTA na baneru',
          detail_sr: 'Na mobilnoj početnoj stranici istovremeno stoje dve okrugle korpe (jedna gore desno i druga dole desno), hero fotografija nema dugme "Pogledaj novu kolekciju", a stranica se učitava preko 6 sekundi.',
          evidence: 'Mobilni snimak: dve korpe vidljive istovremeno; homeLoadMs = 6205 ms.',
          business_impact_sr: 'Kod posetilaca koji dolaze sa Instagram oglasa 6+ sekundi čekanja i nedostatak jasnog dugmeta na prvoj slici odnose deo publike pre nego što vide proizvode.',
          quick_fix_sr: 'Ostaviti samo jednu korpu na mobilnom, ubaciti jasno dugme na hero baner i kompresovati glavnu fotografiju u WebP.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Aynı ekranda 2 sepet ikonu var, hero görselinde CTA yok ve mobil açılış 6.2 saniye sürüyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Garderoba i obuća sa Instagrama + upozorenje za nepreuzete pakete u uslovima',
          detail_sr: 'Na stranici isporuke navedeni su AKS, BEX i Post Express, dok na stranici povrata već imate upozorenje oko nepreuzetih paketa. Kod ženske garderobe sa Meta oglasa impulsivne porudžbine pouzećem imaju najviši procenat povrata.',
          evidence: 'Shipping: AKS/BEX/Post Express; Returns: AKS + hasReturnWarningText = true; Meta Pixel aktivan.',
          business_impact_sr: 'Svaki vraćen paket garderobe znači duplu poštarinu i rasprodatu veličinu koja je danima zarobljena u kurirskom magacinu.',
          quick_fix_sr: 'Za porudžbine pouzećem uvesti brzu 1-klik potvrdu adrese i veličine pre slanja paketa.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Meta reklamlı kadın giyim/ayakkabı + iade sayfasında alınmayan paket uyarısı — kapıda ödeme iade riski çok yüksek.'
        }
      ],
      hook_note_tr: 'Mobil ana sayfada arama butonu sağdan taşıp kesiliyor, İngilizce "Search here" yazıyor, ekranda 2 ayrı sepet ikonu var ve 6.2 sn’de açılıyor. Meta reklamlı giyim/ayakkabıda iade uyarısı mevcut.',
      growth_opportunities_tr: '• Mobil Header Düzeltmesi: Taşan arama butonunu 390px içine çekip "Search here" metnini Sırpçaya çevirmek + çift sepet ikonunu teke indirmek.\n• Hız: 6.2 sn mobil açılışı WebP/cache ile 2 sn altına çekmek.\n• COD Koruması: Kadın giyim/ayakkabıda AKS/BEX öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, AKS/BEX/Post Express',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['AKS', 'BEX', 'Post Express'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna greška na mobilnoj početnoj, Fashion Store',
      email_nopitch_body: `Poštovani,\n\nDanas sam otvorio fashionstore.rs sa telefona i primetio par sitnica na mobilnom prikazu koje mogu da odbiju deo kupaca sa Instagrama.\n\nIzmeđu ostalog, crno dugme za pretragu na vrhu je presečeno napola na desnoj ivici ekrana (i stoji engleski tekst "Search here"), a istovremeno se prikazuju dve ikonice korpe. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao fashionstore.rs sa telefona i primetio par sitnica na mobilnom (npr. dugme za pretragu gore desno je presečeno napola van ekrana i piše "Search here", a prikazuju se dve korpe). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da vam pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna greška na mobilnoj početnoj, Fashion Store',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Fashion Store:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Fashion Store: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam u uslovima da već imate napomenu oko nepreuzetih paketa. Kod garderobe sa Instagrama jedan vraćen paket pouzećem znači duplu poštarinu i blokiranu veličinu, pa sam za to razvio mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Sağdan taşan arama butonu + "Search here" + çift sepet ikonu gibi gözle anında doğrulanan mobil bulgular kullanıldı. 1. adımda sıfır satış.'
    }
  },

  // 2) COMFORTINO (#5, audit #12)
  {
    auditId: 12,
    analysis: {
      store_summary_tr: 'Comfortino (comfortino.rs) kadın giyim/palto ve ayakkabı satan çok şık bir WooCommerce + Elementor mağazası. Ancak mobil ürün sayfasında (Carpe Diem palto — 21.990 RSD’den 15.393 RSD’ye %30 indirimli) üstteki büyük fotoğraf, 4 küçük resim ve ŠIFRA/KATEGORIJE/OZNAKE satırları yüzünden ilk ekranda NE FİYAT NE İNDİRİM NE DE "DODAJ U KORPU" BUTONU GÖRÜNÜYOR!',
      strengths: [
        {
          title_sr: 'Veoma čista i elegantna prezentacija proizvoda na mobilnom',
          detail_sr: 'Fotografije (npr. Braon kaput Carpe Diem KT109/1), galerija sa 4 ugla i čist minimalistički header odmah daju butik utisak.',
          detail_tr: 'Butik fotoğraf kalitesi, 4 açılı galeri ve sade üst menü çok şık.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Na mobilnoj stranici proizvoda se u prvom pogledu ne vide ni cena, ni popust (6.597 din uštede), ni dugme za korpu',
          detail_sr: 'Kada kupac na telefonu otvori "Braon kaput Carpe Diem KT109/1", ceo prvi ekran (390x844) zauzimaju visoka slika, 4 sličice i redovi Šifra proizvoda / Kategorije / Oznake. Cena (15.393 RSD umesto 21.990 RSD), izbor veličine i dugme za kupovinu su potpuno skriveni ispod preloma.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): ispod naslova idu ŠIFRA PROIZVODA 13615, KATEGORIJE, OZNAKE; cena i CTA nisu vidljivi.',
          business_impact_sr: 'Sjajan popust od 6.597 dinara koji bi odmah privukao kupca sa oglasa ostaje nevidljiv na prvom ekranu, a tehnički metapodaci (šifra, oznake) troše najvredniji prostor.',
          quick_fix_sr: 'Spustiti Šifru/Kategorije/Oznake ispod dugmeta "Dodaj u korpu", a cenu sa uštedom prikazati odmah ispod naslova proizvoda (ili dodati lepljivu donju traku sa cenom i dugmetom).',
          screenshot_key: 'mobile_product',
          summary_tr: 'İlk mobil ekranda 6.597 RSD’lik indirim, fiyat, beden seçimi ve "Dodaj u korpu" görünmüyor; en üstte ŠIFRA/KATEGORIJE/OZNAKE yer kaplıyor.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Artikli od 15.000+ RSD (kaputi i obuća) + AKS kurir = visok rizik duple poštarine i blokirane veličine',
          detail_sr: 'Na sajtu je aktivan Meta Pixel i isporuka ide preko AKS-a. Kod zimskih kaputa i obuće vrednosti 15.000+ RSD i velikih kutija, jedan nepreuzet paket pouzećem pravi skupu povratnu poštarinu i danima drži poslednji broj van prodaje.',
          evidence: 'Proizvod 15.393 RSD (Carpe Diem kaput) + AKS kurir + aktivan Meta Pixel.',
          business_impact_sr: 'Kod sezonskih artikala u pojedinačnim veličinama povrat paketa ne znači samo trošak dostave, već često i propuštenu prodaju u vrhuncu sezone.',
          quick_fix_sr: 'Za porudžbine pouzećem poslati kratku 1-klik potvrdu adrese i termina isporuke pre nego što AKS preuzme paket.',
          screenshot_key: 'mobile_product',
          summary_tr: '15.393 RSD’lik sezonluk palto/ayakkabı + AKS + Meta reklamları: tek bir iade hem çift kargo hem sezonluk beden kaybı yaratır.'
        }
      ],
      hook_note_tr: 'Mobil ürün sayfasında (Braon kaput Carpe Diem — 6.597 RSD indirimli) ŠIFRA/KATEGORIJE/OZNAKE satırları üstte yer kapladığı için ilk ekranda ne fiyat, ne indirim ne de "Dodaj u korpu" görünüyor. 15.000+ RSD sezonluk ürün + AKS.',
      growth_opportunities_tr: '• Mobil Ürün Sayfası CRO: Šifra/Kategorije/Oznake bloğunu butonun altına alıp fiyatı ve %30 indirimi doğrudan başlığın altına taşımak.\n• COD & Sezonluk Stok: 15.000+ RSD palto ve ayakkabılarda AKS çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Meta Pixel, GA4, AKS Kurye',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilnu stranicu proizvoda, Comfortino',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao comfortino.rs sa telefona (otvorio sam Braon kaput Carpe Diem) i fotografije izgledaju stvarno odlično.\n\nPrimetiо sam jednu konkretnu sitnicu na mobilnom koja verovatno sakriva vaše akcije: ispod naslova prvo idu Šifra proizvoda, Kategorije i Oznake, pa se na prvom ekranu uopšte ne vide ni cena ni odlična ušteda od 6.597 dinara, niti dugme za korpu. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez obaveza.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao comfortino.rs sa telefona (Braon kaput Carpe Diem), slike su sjajne ali sam primetio sitnicu na mobilnom: Šifra i Kategorije stoje iznad cene, pa se na prvom ekranu uopšte ne vidi ušteda od 6.597 din niti dugme za korpu. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilnu stranicu proizvoda, Comfortino',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Comfortino:\n{{REPORT_URL}}\n\nJednostavna je izmena (samo se redosled blokova pomeri ispod dugmeta za korpu), čita se za minut. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Comfortino: {{REPORT_URL}} (čita se za minut). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je bilo od pomoći! Uzgred, pošto kod kaputa i obuće od 15.000+ RSD jedan nepreuzet paket preko AKS-a znači duplu poštarinu i blokiranu veličinu u sezoni, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Braon kaput Carpe Diem"), gerçek indirim tutarı (6.597 RSD) ve Šifra/Kategorije bloğunun fiyatı ekran dışına itmesi gibi tartışmasız bir mobil gözlem kullanıldı.'
    }
  },

  // 3) B.O.S. SHOP (#22, audit #14)
  {
    auditId: 14,
    analysis: {
      store_summary_tr: 'B.O.S. Shop (bosshop.rs, Kragujevac) elektrikli/akülü el aletleri ve ağır bahçe makineleri satan bir WooCommerce + Elementor mağazası. Mobil checkout’ta sarı bildirim zili (🔔) İngilizce "Email Address *" alanının üstüne biniyor, alt menü barı Telefon alanını kapatıyor, 8.999 RSD’lik sepette bile "Besplatna dostava (Preko 15.000 RSD)" görünüyor ve GA4/Meta Pixel kurulu değil.',
      strengths: [
        {
          title_sr: 'Sve tri opcije plaćanja i jasna izmena količine direktno na checkout-u',
          detail_sr: 'Kupac na naplati ima pouzeće, predračun i karticu, uz mogućnost da promeni količinu artikla bez vraćanja u korpu.',
          detail_tr: 'Kapıda ödeme, proforma ve kart seçenekleri + checkout’tan adet değiştirme mevcut.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Žuto zvonce za obaveštenja i donji meni preklapaju polja "Email Address *" i "Telefon" na mobilnom',
          detail_sr: 'Na mobilnom checkout-u (390px) žuto plutajuće zvonce leži direktno preko desnog dela polja "Email Address *" (koje je pritom ostalo neprevedeno na engleskom), dok donja fiksna navigacija zaklanja polje "Broj telefona" odmah ispod.',
          evidence: 'Mobilni snimak checkout-a (390px): žuto zvonce preko "Email Address *"; fiksni bottom nav seče polje "Broj telefona".',
          business_impact_sr: 'Kupac na telefonu teže klikće na polja za mejl i telefon baš u trenutku završetka porudžbine.',
          quick_fix_sr: 'Isključiti žuto zvonce i donji meni na stranici checkout-a, prevesti "Email Address" na "Email adresa" i skloniti Državu/Region sa vrha forme.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Sarı bildirim zili İngilizce "Email Address *" alanını, alt menü ise "Broj telefona" alanını kapatıyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'U korpi od 8.999 RSD prikazuje se "Besplatna dostava (Preko 15.000 RSD)" + bez GA4 i Meta Pixela',
          detail_sr: 'Testirano sa garniturom nasadnih ključeva RAXX (8.999 RSD): iako je iznos ispod 15.000 RSD, na checkout-u stoji opcija "Besplatna dostava (Preko 15.000 RSD)". Pored toga, na sajtu nisu detektovani GA4 ni Meta Pixel, a naslov sajta je dupliran u tab-u.',
          evidence: 'Checkout DOM: proizvod 8.999 RSD -> shipping = ["Besplatna dostava (Preko 15.000 RSD)"]; hasGA4 = false, hasMetaPixel = false.',
          business_impact_sr: 'Kupci sa korpom ispod 15.000 RSD dobijaju pogrešno očekivanje da je dostava besplatna, a bez GA4/Pixela nemate uvid gde kupci odustaju.',
          quick_fix_sr: 'Proveriti pravilo minimalnog iznosa za "Besplatna dostava" u WooCommerce zonama dostave i ubaciti GA4/Meta Pixel.',
          screenshot_key: 'desktop_checkout',
          summary_tr: '8.999 RSD’lik sepette "Besplatna dostava (Preko 15.000 RSD)" çıkıyor + GA4 ve Meta Pixel hiç yok.'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Teški alati na pouzeću bez posebnog polja za stan/ulaz i validacije telefona',
          detail_sr: 'Plaćanje pouzećem je podrazumevano (AKS), polje Adresa nema odvojeno polje za stan/sprat, a polje Telefon prihvata i slova ("abc123") bez format provere.',
          evidence: 'Checkout DOM: aptField = false; COD default = true; phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod teških mašina i paketa do 50 kg iz Kragujevca jedan nepreuzet paket znači izuzetno skupu duplu poštarinu.',
          quick_fix_sr: 'Dodati validaciju formata telefona i brzu 1-klik potvrdu adrese za teže porudžbine pouzećem pre slanja AKS-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Ağır el aletlerinde kapıda ödeme varsayılan, ayrı daire alanı yok ve telefon alanı harf kabul ediyor.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta sarı bildirim zili İngilizce "Email Address *" alanının üstüne biniyor, alt menü Telefon’u kesiyor ve 8.999 RSD’lik sepette bile "Besplatna dostava (Preko 15.000 RSD)" görünüyor! GA4/Meta Pixel yok.',
      growth_opportunities_tr: '• Acil Kargo Kuralı: 15.000 RSD altı sepetlerde ücretsiz kargo görünmesi WooCommerce shipping ayarından düzeltilmeli.\n• Mobil Checkout UI: Sarı zil ve alt menü checkout’ta gizlenmeli, "Email Address" Sırpçaya çevrilmeli.\n• Analitik & Ağır COD: GA4/Pixel kurulumu + Kragujevac çıkışlı ağır makinelerde AKS öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor (GA4 yok, Meta Pixel yok), AKS Kurye',
      contact_clues: { contact_person: null, city: 'Kragujevac', legal_entity: null, couriers: ['AKS'], free_shipping_threshold: '15.000 RSD' }
    },
    outreach: {
      email_nopitch_subject: 'sitna greška na checkout-u (dostava i mobilni), B.O.S. Shop',
      email_nopitch_body: `Poštovani,\n\nDanas sam testirao mobilni checkout na bosshop.rs (ubacio sam RAXX garnituru ključeva od 8.999 RSD u korpu).\n\nPrimetiо sam 2 konkretne sitnice koje verovatno prave zbrku kupcima: za korpu od 8.999 RSD prikazuje se "Besplatna dostava (Preko 15.000 RSD)", a na telefonu žuto zvonce za obaveštenja i donji meni preklapaju polja "Email Address" i "Broj telefona". Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na bosshop.rs (RAXX garnitura 8.999 RSD) i primetio 2 sitnice: prikazuje se "Besplatna dostava (Preko 15.000 RSD)" iako je korpa ispod 15.000, a žuto zvonce na telefonu prekriva polje Email. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna greška na checkout-u (dostava i mobilni), B.O.S. Shop',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za B.O.S. Shop:\n{{REPORT_URL}}\n\nSve stavke se brzo rešavaju u WooCommerce podešavanjima, čita se za minut. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za B.O.S. Shop: {{REPORT_URL}} (čita se za minut). Nadam se da će odmah pomoći!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Uzgred, pošto šaljete teške alate i mašine iz Kragujevca, ako vam nepreuzeti paketi pouzećem nekad prave skupu duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: '8.999 RSD sepette "Preko 15.000 RSD" ücretsiz kargo hatası + sarı zilin İngilizce "Email Address" üstünü kapatması gibi çok güçlü, somut 2 kanıt kullanıldı.'
    }
  },

  // 4) KOCKE.RS (#30, audit #15)
  {
    auditId: 15,
    analysis: {
      store_summary_tr: 'Kocke.rs (kocke.rs) çocuk oyuncakları ve Lego setleri satan temiz bir WooCommerce + Woodmart mağazası. Mobil checkout’ta sağ alttaki yukarı-çık (^) butonu doğrudan "Poštanski broj *" kutusunun üstünü kapatıyor, varsayılan ödeme kapıda ödeme yerine "Plaćanje karticom", Meta Pixel yok ve BEX 2-5 iş günü teslimat sayfasında alınmayan paket uyarısı yer alıyor.',
      strengths: [
        {
          title_sr: 'Čist dizajn checkout-a sa odvojenim poljem za stan i jasnom cenom dostave (390 RSD)',
          detail_sr: 'Kupac odmah vidi tačan trošak dostave (390 RSD) i ima jasno polje za apartman/stan, što olakšava tačnu isporuku.',
          detail_tr: '390 RSD kargo ücreti net ve ayrı daire/apartman alanı hazır.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Dugme za povratak na vrh (^) preklapa polje "Poštanski broj *" na mobilnom checkout-u',
          detail_sr: 'Na mobilnom ekranu (390px) bela okrugla strelica za skrol na vrh leži direktno preko desne strane polja "Poštanski broj *". Uz to, kutija "Imate kupon?" i nepotrebno polje "Država / Region (Srbija)" guraju polje Telefon van prvog ekrana.',
          evidence: 'Mobilni snimak checkout-a (390px): scroll-to-top dugme (^) direktno preko inputa Poštanski broj; 17 vidljivih polja.',
          business_impact_sr: 'Roditelji koji kupuju igračke jednom rukom sa telefona lako slučajno tapnu strelicu i vrate se na vrh stranice usred popunjavanja adrese.',
          quick_fix_sr: 'Isključiti scroll-to-top dugme na stranici checkout-a, sakriti Državu/Region i spustiti polje za kupon ispod pregleda porudžbine.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'Sağ alttaki yukarı-çık (^) butonu mobil checkout’ta doğrudan "Poštanski broj *" alanının üstüne biniyor.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Podrazumevano plaćanje je kartica umesto pouzeća + nedostaje Meta Pixel',
          detail_sr: 'Na checkout-u je automatski izabrano "Plaćanje karticom", dok je "Plaćanje pouzećem" drugo po redu. Takođe, na sajtu je aktivan GA4 ali Meta Pixel nije detektovan.',
          evidence: 'Checkout DOM: payments = ["[DEF] Plaćanje karticom", "Plaćanje pouzećem"]; hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Kod igračaka za decu veliki deo kupaca u Srbiji preferira pouzeće, a bez Meta Pixela gubite podatke za Facebook/Instagram remarketing pred rođendane i praznike.',
          quick_fix_sr: 'Testirati "Plaćanje pouzećem" kao podrazumevanu opciju (ili jasno istaknuti obe) i dodati Meta Pixel.',
          screenshot_key: 'desktop_checkout',
          summary_tr: 'Varsayılan ödeme "Plaćanje karticom" (kapıda ödeme 2. sırada) ve Meta Pixel kurulu değil.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Rok isporuke 2-5 radnih dana (BEX) + napomena o nepreuzetim paketima + bez validacije telefona',
          detail_sr: 'Na stranici dostave stoji BEX rok 2-5 radnih dana uz napomenu oko nepreuzetih paketa, dok polje Telefon na checkout-u prihvata i slova bez provere formata.',
          evidence: 'Shipping page: BEX, "okvirno 2-5 radnih dana", retWarn = true; phoneTest.acceptedLetters = true.',
          business_impact_sr: 'Kod poklona i igračaka (npr. Biggies 45cm Jednorog - 3.850 RSD) ako paket kasni ili kurir ne dobije kupca na telefon, paket se vraća i briše zaradu.',
          quick_fix_sr: 'Dodati validaciju formata broja telefona i kratku 1-klik potvrdu adrese pre slanja BEX-om.',
          screenshot_key: 'mobile_checkout',
          summary_tr: 'BEX 2-5 iş günü teslimat + alınmayan paket uyarısı + telefon alanı format kontrolsüz.'
        }
      ],
      hook_note_tr: 'Mobil checkout’ta yukarı-çık (^) butonu doğrudan "Poštanski broj *" kutusunu kapatıyor, varsayılan ödeme kart (pouzećem 2. sırada), Meta Pixel yok ve BEX 2-5 iş günü teslimat sayfasında alınmayan paket uyarısı var.',
      growth_opportunities_tr: '• Mobil Checkout UI: Checkout’ta yukarı-çık (^) butonunu kapatıp Država alanını gizlemek.\n• CRO & Reklam: Meta Pixel kurulumu (oyuncak dikeyinde sezonluk remarketing).\n• COD & BEX: 2-5 iş günü teslimat penceresinde BEX çıkışı öncesi 1-tık adres/telefon teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, Woodmart, GA4 (Meta Pixel yok), BEX Kurye (390 RSD)',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['BEX'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilni checkout, Kocke.rs',
      email_nopitch_body: `Poštovani,\n\nDanas sam prošao kroz kocke.rs sa telefona, ubacio Biggies Jednoroga u korpu i otvorio naplatu. Forma je inače super pregledna i jasno stoji cena dostave od 390 RSD.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom, npr. bela strelica za povratak na vrh stoji direktno preko polja "Poštanski broj", a na sajtu nije povezan Meta Pixel za remarketing. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam testirao mobilni checkout na kocke.rs (Biggies Jednorog u korpi) i primetio par sitnica na telefonu, npr. strelica za povratak na vrh prekriva polje "Poštanski broj", a Meta Pixel nije povezan. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilni checkout, Kocke.rs',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-ovima koju sam pripremio za Kocke.rs:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-ovima za Kocke.rs: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, video sam na stranici dostave napomenu oko nepreuzetih paketa i BEX roka od 2-5 radnih dana. Ako vam vraćeni paketi pouzećem nekad prave duplu poštarinu, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Biggies Jednorog"), 390 RSD kargo övgüsü, yukarı-çık butonunun Poštanski broj alanını kapatması ve eksik Meta Pixel gibi net kanıtlar kullanıldı.'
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

// Remove Cloudflare-challenged B Plus (#13) so audited history stays clean
db.prepare("DELETE FROM store_audits WHERE id = 13 AND status = 'running'").run();
