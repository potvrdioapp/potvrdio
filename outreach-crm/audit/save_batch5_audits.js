const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { applyAuditToStore } = require('./runner');

const db = new DatabaseSync(path.join(__dirname, '..', 'data', 'potvrdio_outreach.db'));
const SIG = `Srdačan pozdrav,\n\nAtil Bilge Orum\npotvrdio.online\nNovi Sad\nTel: +381 61 603 6556`;

const audits = [
  // 1) GIFTS 4 YOU (#37, audit #21)
  {
    auditId: 21,
    analysis: {
      store_summary_tr: 'Gifts 4 You (gifts4you.rs) isim ve mesaj baskılı kişiye özel hediyeler (vaftiz albümü vb.) satan bir WooCommerce mağazası. Mobil ürün sayfasında 3 satırlık breadcrumb + büyük kare görsel yüzünden fiyat (1.881–2.871 RSD) ekranın en altında kesiliyor, kişiselleştirme/sepete ekle butonu görünmüyor ve Meta Pixel yok. En kritik COD noktası: isim yazılı kişiselleştirilmiş ürün iade dönerse başka kimseye satılamaz!',
      strengths: [
        {
          title_sr: 'Odlična poruka o roku isporuke odmah ispod naslova ("stići će Vam za 48h-72h")',
          detail_sr: 'Kupci poklona uvek brinu da li će poklon stići na vreme za krštenje ili rođendan, tako da rečenica "Ako poručite poklon sada, stići će Vam za 48h-72h" odmah daje sigurnost.',
          detail_tr: 'Başlığın hemen altındaki "48h-72h içinde ulaşır" güvencesi hediye alıcısı için çok güçlü.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Na mobilnoj stranici proizvoda cena je odsečena na dnu, a dugme za korpu je van ekrana',
          detail_sr: 'Na telefonu (390x844) za "Album za slike za krštenje zlatna slova" putanja kategorija (3 reda teksta iznad slike) i velika slika guraju cenu ("1.881 RSD - 2.871 RSD") na samu donju ivicu, dok su izbor varijante, unos imena i dugme za kupovinu ispod preloma.',
          evidence: 'Mobilni snimak stranice proizvoda (390x844): 3 reda breadcrumbs + cena na dnu ekrana bez CTA dugmeta.',
          business_impact_sr: 'Kupci na telefonu moraju dodatno da skroluju da bi uopšte videli opcije personalizacije i dugme za porudžbinu.',
          quick_fix_sr: 'Skratiti ili sakriti breadcrumb putanju na mobilnom i blago smanjiti visinu slike (za ~15%) kako bi cena i početak izbora opcija stali na prvi ekran.',
          screenshot_key: 'mobile_product',
          summary_tr: '3 satırlık breadcrumb + büyük görsel yüzünden mobil ürün sayfasında fiyat alttan kesiliyor, kişiselleştirme ve sepet butonu ilk ekranda yok.'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Nedostaje Meta Pixel za remarketing poklona na Instagramu/Facebooku',
          detail_sr: 'Na sajtu radi Google Analytics (GA4), ali Meta Pixel nije detektovan u kodu stranice.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Kupci personalizovanih poklona često pregledaju ideje na telefonu pa se vrate za dan-dva; bez Pixela ih ne možete podsetiti na album koji su gledali.',
          quick_fix_sr: 'Dodati Meta Pixel za ViewContent, AddToCart i Purchase događaje.',
          screenshot_key: 'mobile_home',
          summary_tr: 'GA4 kurulu ama Meta Pixel yok (hediye dikeyinde Instagram/FB remarketing kaybı).'
        },
        {
          category: 'cod_risk',
          severity: 'high',
          title_sr: 'Personalizovani poklon sa imenom koji se vrati BEX-om ne može da se proda drugom kupcu',
          detail_sr: 'Proizvodi se izrađuju sa konkretnim imenom i datumom i šalju BEX-om. Kod plaćanja pouzećem jedan nepreuzet paket ne znači samo duplu BEX poštarinu, već i potpuni gubitak materijala i rada jer personalizovani poklon ne može nazad u prodaju.',
          evidence: 'Personalizovani album sa imenom/datumom + BEX dostava.',
          business_impact_sr: 'Svaki nepreuzet personalizovani paket na pouzeću predstavlja 100% gubitak izrade + duplu poštarinu.',
          quick_fix_sr: 'Pre početka izrade ili slanja pouzećem uvesti automatsku 1-klik potvrdu porudžbine i adrese kupca.',
          screenshot_key: 'mobile_product',
          summary_tr: 'İsim/tarih baskılı kişiselleştirilmiş hediye BEX’ten iade dönerse %100 üretim + çift kargo zararı yazar (başkasına satılamaz).'
        }
      ],
      hook_note_tr: 'Mobil ürün sayfasında 3 satırlık breadcrumb + görsel yüzünden fiyat alttan kesiliyor ve kişiselleştirme/sepet butonu ekran dışında. Meta Pixel yok. BEX + isim baskılı üründe iade = %100 çöp maliyeti + çift kargo.',
      growth_opportunities_tr: '• Mobil Ürün Sayfası: Breadcrumb’ı gizleyip görseli %15 küçülterek fiyat ve kişiselleştirme alanını ilk ekrana çekmek.\n• Remarketing: Meta Pixel kurulumu.\n• Kişiselleştirilmiş Ürün COD Koruması: Üretim/BEX çıkışı öncesi 1-tık müşteri teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, GA4 (Meta Pixel yok), BEX Kurye',
      contact_clues: { contact_person: null, city: null, legal_entity: null, couriers: ['BEX'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška za mobilnu stranicu proizvoda, Gifts 4 You',
      email_nopitch_body: `Poštovani,\n\nDanas sam pregledao gifts4you.rs sa telefona (otvorio sam Album za slike za krštenje). Sjajno mi je što odmah ispod naslova jasno piše "stići će Vam za 48h-72h".\n\nPrimetiо sam 2 sitnice na mobilnom koje mogu da spuštaju prodaju: iznad slike 3 reda putanje kategorija guraju cenu na samu donju ivicu ekrana pa se opcije personalizacije i korpa ne vide bez skrolovanja, a na sajtu nije povezan Meta Pixel za remarketing. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo! Danas sam pogledao gifts4you.rs sa telefona (Album za krštenje) i primetio par sitnica na mobilnom: 3 reda putanje iznad slike guraju cenu na dno ekrana (bez dugmeta za korpu), a Meta Pixel nije povezan. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška za mobilnu stranicu proizvoda, Gifts 4 You',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Gifts 4 You:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Gifts 4 You: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška koristila! Uzgred, pošto radite personalizovane poklone sa imenom i šaljete BEX-om, ako vam se ikad desi da kupac ne preuzme paket pouzećem (što je duplo teže jer takav poklon ne može drugome da se proda), razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu porudžbine i adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Gerçek ürün ("Album za slike za krštenje") + "48h-72h" övgüsü + 3 satırlık breadcrumb kesilmesi + eksik Meta Pixel kullanıldı; 3. adımda "kişiselleştirilmiş ürün başkasına satılamaz" köprüsü çok güçlü.'
    }
  },

  // 2) KONGA MUSIC (#40, audit #23)
  {
    auditId: 23,
    analysis: {
      store_summary_tr: 'Konga Music (kongamusic.rs, Novi Sad) gitar ve dijital piyano gibi yüksek değerli müzik aletleri satan bir WooCommerce + Elementor mağazası. Mobil ana sayfa 7.5 sn’de açılıyor, hero’nun hemen altında ürünler yerine "Pravila sajta: Za proveru dostupnosti kontaktirajte prodavnicu" bloğu duruyor, üst ve alt menüde arama/sepet/menü ikilenmiş ve Meta Pixel kurulu değil.',
      strengths: [
        {
          title_sr: 'Energičan hero baner i jasna poruka "Tvoja nova gitara!"',
          detail_sr: 'Prva slika na mobilnom odmah komunicira čime se radnja bavi, uz jasno dugme "Pogledaj više" i dobru vidljivost pretrage na vrhu.',
          detail_tr: 'Hero görseli ve "Tvoja nova gitara!" çağrısı net, üst arama çubuğu kolay erişilebilir.'
        }
      ],
      findings: [
        {
          category: 'checkout_cro',
          severity: 'high',
          title_sr: 'Odmah ispod hero banera stoji blok "Pravila sajta" umesto popularnih gitara i instrumenata',
          detail_sr: 'Na mobilnoj početnoj stranici (390x844), čim kupac krene nadole, drugi blok zauzima tekst "Pravila sajta: Za proveru dostupnosti artikala kontaktirajte prodavnicu...". Tekst je i blago odsečen iznad donje navigacije, a muzičari očekuju da odmah vide kategorije ili akcije.',
          evidence: 'Mobilni snimak početne (390x844): odmah ispod hero sekcije stoji tamni blok "Pravila sajta".',
          business_impact_sr: 'Poruka "kontaktirajte prodavnicu za proveru dostupnosti" na samom vrhu sajta obeshrabruje online kupce da uopšte ubace instrument u korpu.',
          quick_fix_sr: 'Spustiti "Pravila sajta" u footer, a odmah ispod hero banera prikazati 4 glavne kategorije (Gitare, Klavijature, Ozvučenje, Oprema) ili najprodavanije modele.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Hero’nun hemen altında ürünler yerine "Stok için mağazayı arayın / Pravila sajta" bloğu duruyor — online alıcıyı soğutuyor.'
        },
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Sporije učitavanje na mobilnom (7,5 s) + duplirani meniji (gore i dole) + bez Meta Pixela',
          detail_sr: 'Početna stranica se na mobilnom učitava oko 7,5 sekundi, u gornjem i donjem meniju su duplirani i Meni, i Pretraga, i Korpa (dve korpe sa "0" vidljive istovremeno), a na sajtu nije povezan Meta Pixel.',
          evidence: 'homeLoadMs = 7483 ms; mobilni snimak pokazuje duplu korpu, duplu pretragu i dupli meni; hasMetaPixel = false.',
          business_impact_sr: 'Preko 7 sekundi učitavanja na 4G mreži odnosi značajan deo mobilnih posetilaca pre nego što vide ponudu.',
          quick_fix_sr: 'Kompresovati slike u WebP i uključiti keširanje (cilj ispod 2,5 s), ukloniti duple ikonice iz gornjeg headera kada je aktivna donja traka i dodati Meta Pixel.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Mobil açılış 7.5 sn, üst ve alt menüde sepet/arama/menü çiftlenmiş ve Meta Pixel yok.'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Osetljivi i skupi instrumenti (gitare, klavijature) na pouzeću preko AKS-a (3-5 dana)',
          detail_sr: 'U uslovima stoji AKS dostava sa rokom 3-5 radnih dana i slanje pouzećem. Kod osetljivih i gabaritnih instrumenata svaki nepreuzet paket znači skupu duplu poštarinu i rizik oštećenja u povratnom transportu.',
          evidence: 'Shipping/Returns: AKS, "Rok isporuke za online kupovinu obično je 3-5 radnih dana" + pouzeće.',
          business_impact_sr: 'Pored duple poštarine, povrat gitare ili klavijature kroz kurirsku službu nepotrebno izlaže skup instrument riziku oštećenja.',
          quick_fix_sr: 'Za online porudžbine pouzećem poslati kratku 1-klik potvrdu adrese i dostupnosti pre pakovanja.',
          screenshot_key: 'mobile_home',
          summary_tr: 'AKS 3-5 iş günü teslimatta kırılgan gitar/piyanonun kapıda ödemeden geri dönmesi hem çift navlun hem hasar riski yaratır.'
        }
      ],
      hook_note_tr: 'Novi Sad yerel mağaza! Mobil ana sayfa 7.5 sn’de açılıyor, hero’nun hemen altında ürünler yerine "Pravila sajta" bloğu duruyor, üst+alt menüde sepet/arama çiftlenmiş ve Meta Pixel yok. Kırılgan gitarlarda AKS 3-5 gün COD riski.',
      growth_opportunities_tr: '• Mobil Ana Sayfa CRO: "Pravila sajta" bloğunu footer’a indirip hemen üstte kategori/gitar vitrini göstermek.\n• Hız & UX: 7.5 sn yükleme süresini WebP/cache ile düşürmek, çift sepet/arama ikonunu sadeleştirmek + Meta Pixel.\n• Kırılgan Ürün COD: Gitar/klavye sevkiyatında AKS öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, GA4 (Meta Pixel yok), AKS Kurye',
      contact_clues: { contact_person: null, city: 'Novi Sad', legal_entity: null, couriers: ['AKS'], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'kratka beleška iz Novog Sada za mobilni sajt, Konga Music',
      email_nopitch_body: `Poštovani,\n\nPozdrav iz Novog Sada! Danas sam otvorio kongamusic.rs sa telefona, baner "Tvoja nova gitara!" izgleda super.\n\nPrimetiо sam 2-3 konkretne sitnice na mobilnom koje mogu da vam koče online porudžbine: stranica se učitava oko 7,5 sekundi, odmah ispod banera stoji blok "Pravila sajta" umesto kategorija/gitara, a u gornjoj i donjoj traci su duplirane korpa i pretraga. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Pozdrav iz Novog Sada! Danas sam pogledao kongamusic.rs sa telefona i primetio par sitnica na mobilnom (npr. učitava se 7,5 s, odmah ispod banera stoji "Pravila sajta" umesto proizvoda, a korpa i pretraga su duplirane gore i dole). Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: kratka beleška iz Novog Sada za mobilni sajt, Konga Music',
      email_report_delivery_body: `Poštovani,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Konga Music:\n{{REPORT_URL}}\n\nČita se za minut i lako možete proslediti osobi koja održava sajt. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Konga Music: {{REPORT_URL}} (čita se za minut, može i kao PDF). Nadam se da će koristiti!`,
      email_potvrdio_bridge_body: `Drago mi je ako je beleška bila korisna! Uzgred, pošto šaljete osetljive instrumente pouzećem preko AKS-a, ako vam nepreuzeti paketi nekad prave duplu poštarinu ili brigu oko povratnog transporta, razvio sam mali WooCommerce dodatak (Potvrdio) za 1-klik potvrdu adrese pre slanja. Ako vam je ta tema aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Novi Sad komşuluk bağı + 7.5 sn açılış + "Pravila sajta" bloğunun ürünlerin önüne geçmesi + çift sepet/arama kanıtları kullanıldı.'
    }
  },

  // 3) MEDENJACI.RS (#44, audit #25)
  {
    auditId: 25,
    analysis: {
      store_summary_tr: 'Medenjaci.rs (Biljana) el yapımı süslemeli düğün/doğum günü kurabiyeleri satan bir WooCommerce + Elementor mağazası. Mobil ana sayfada (390px) 2 büyük görsel sorun var: 1) Üst header’da marka logosu görünmüyor (boş beyaz alanda sadece menü ve kırmızı sepet), 2) Ana butonun hemen altındaki hero görseli boş gri kutu olarak kalıyor — ilk ekranda tek bir kurabiye fotoğrafı bile görünmüyor! Ayrıca Meta Pixel yok.',
      strengths: [
        {
          title_sr: 'Brzo učitavanje (2,4 s) i jasno dugme za naručivanje + WhatsApp kontakt',
          detail_sr: 'Sajt se otvara veoma brzo zahvaljujući LiteSpeed-u, dugme "DOMAĆI MEDENJACI NARUČI ONLINE" je jasno istaknuto, a WhatsApp dugme u uglu olakšava brza pitanja oko dekoracije.',
          detail_tr: 'LiteSpeed sayesinde 2.4 sn’de hızlı açılıyor, sipariş butonu ve WhatsApp erişimi net.'
        }
      ],
      findings: [
        {
          category: 'mobile_ux',
          severity: 'high',
          title_sr: 'Na prvom mobilnom ekranu nema fotografije medenjaka (prazan sivi okvir) niti logotipa u headeru',
          detail_sr: 'Kada kupac otvori medenjaci.rs sa telefona (390x844), u gornjem belom delu nema logotipa brenda (samo meni i crvena korpa), a ispod crvenog dugmeta stoji veliki prazan sivi okvir gde bi trebalo da bude fotografija ukrašenih medenjaka (slika se ne učitava odmah zbog lazy-load / animacije).',
          evidence: 'Mobilni snimak početne (390x844): prazan sivi okvir ispod CTA dugmeta; bez logotipa u headeru; naslov sa 4 podvučena kurziv reda.',
          business_impact_sr: 'Ručno dekorisani medenjaci se kupuju očima — ako kupac sa telefona u prve 3 sekunde ne vidi fotografiju vaših radova, gubi se najjači adut brenda.',
          quick_fix_sr: 'Isključiti lazy-loading za glavnu hero fotografiju u LiteSpeed/Elementor podešavanjima da se slika medenjaka prikaže istog trenutka, i dodati logo u mobilni header.',
          screenshot_key: 'mobile_home',
          summary_tr: 'KRİTİK: İlk mobil ekranda hem üstte logo yok hem de ana butonun altındaki kurabiye görseli boş gri kutu olarak kalıyor!'
        },
        {
          category: 'checkout_cro',
          severity: 'medium',
          title_sr: 'Nedostaje Meta Pixel za Facebook/Instagram oglase i remarketing',
          detail_sr: 'Na sajtu je aktivan Google Analytics (GA4), ali Meta Pixel nije prisutan u kodu.',
          evidence: 'Tehnička provera: hasGA4 = true, hasMetaPixel = false.',
          business_impact_sr: 'Kod poklon-medenjaka za rođendane, krštenja i svadbe kupci često gledaju ponudu na Instagramu — bez Pixela ne možete pratiti prodaje ni vraćati zainteresovane mame.',
          quick_fix_sr: 'Povezati Meta Pixel sa WooCommerce prodavnicom.',
          screenshot_key: 'mobile_home',
          summary_tr: 'GA4 kurulu ama Meta Pixel yok (Instagram/FB reklam dönüşüm takibi eksik).'
        },
        {
          category: 'cod_risk',
          severity: 'medium',
          title_sr: 'Ručno pravljeni medenjaci za tačan datum proslave = nulta tolerancija na pogrešnu adresu',
          detail_sr: 'Kod sveže pravljenih, ručno dekorisanih medenjaka za konkretan datum rođendana ili svadbe, pogrešan broj telefona ili nepotpuna adresa na pouzeću znači da paket zakasni za slavlje ili se vrati neupotrebljiv.',
          evidence: 'Specifičan ručni/datumski asortiman ("Svadbene & Dečije Poslastice").',
          business_impact_sr: 'Vraćen paket ručno rađenih medenjaka znači izgubljen trud, materijal i nezadovoljnog kupca pred proslavu.',
          quick_fix_sr: 'Pre slanja uvesti brzu 1-klik potvrdu tačne adrese i telefona kupca.',
          screenshot_key: 'mobile_home',
          summary_tr: 'Belirli düğün/doğum günü tarihine özel el yapımı kurabiyede yanlış adres/telefon hem ürünü çöp eder hem etkinliği kaçırır.'
        }
      ],
      hook_note_tr: 'BÜYÜK GÖRSEL HATA: Mobil ana sayfada üstte logo yok ve butonun altındaki ana kurabiye görseli boş gri kutu olarak kalıyor (lazy-load hatası)! Görselle satan butik ürün için çok acil; ayrıca Meta Pixel yok. (Kurucu: Biljana)',
      growth_opportunities_tr: '• Acil Mobil Görsel Fix (5 dk): LiteSpeed/Elementor’da hero görselinin lazy-load’unu kapatmak + mobil header’a logo eklemek.\n• Remarketing: Meta Pixel kurulumu.\n• Tarih Hassas COD: Düğün/doğum günü siparişlerinde kargo çıkışı öncesi 1-tık adres teyidi.',
      tech_stack_detected: 'WooCommerce, WordPress, Elementor, LiteSpeed, GA4 (Meta Pixel yok), WhatsApp Widget',
      contact_clues: { contact_person: 'Biljana', city: null, legal_entity: null, couriers: [], free_shipping_threshold: null }
    },
    outreach: {
      email_nopitch_subject: 'sitna greška sa slikom na mobilnom, Medenjaci.rs',
      email_nopitch_body: `Poštovana Biljana,\n\nDanas sam otvorio medenjaci.rs sa telefona. Sajt se baš brzo učitava (2,4 sekunde) i super je što imate direktno WhatsApp dugme.\n\nPrimetiо sam jednu sitnicu na mobilnom koja se rešava za 5 minuta, a puno znači: na prvom ekranu ispod crvenog dugmeta umesto fotografije medenjaka stoji prazan sivi okvir (verovatno LiteSpeed lazy-load blokira prvu sliku), a gore se ne vidi logo. Napravio sam kratku belešku od 1 minut sa screenshot-om, potpuno besplatno i bez ikakve obaveze.\n\nDa li želite da vam je pošaljem?\n\n${SIG}`,
      viber_nopitch_body: `Zdravo Biljana! Danas sam otvorio medenjaci.rs sa telefona i primetio jednu sitnicu koja se lako rešava: na prvom mobilnom ekranu ispod dugmeta stoji prazan sivi okvir umesto slike medenjaka (verovatno LiteSpeed lazy-load) i gore se ne vidi logo. Napravio sam kratku belešku sa screenshot-om, potpuno besplatno. Mogu li da pošaljem ovde? Pozdrav, Atil`,
      email_report_delivery_subject: 'Re: sitna greška sa slikom na mobilnom, Medenjaci.rs',
      email_report_delivery_body: `Poštovana Biljana,\n\nEvo kratke beleške sa screenshot-om koju sam pripremio za Medenjaci.rs:\n{{REPORT_URL}}\n\nČita se za minut, a podešavanje za glavnu sliku u LiteSpeed-u se rešava bukvalno za 2 minuta. Ako bilo šta treba da pojasnim, slobodno javite.\n\n${SIG}`,
      viber_report_delivery_body: `Evo beleške sa screenshot-om za Medenjaci.rs: {{REPORT_URL}} (čita se za minut). Nadam se da će odmah pomoći!`,
      email_potvrdio_bridge_body: `Drago mi je ako je odmah pomoglo! Uzgred, pošto pravite ručno dekorisane medenjake za tačne datume proslava, ako vam se nekad desi stres oko pogrešne adrese ili kurira na pouzeću, razvio sam mali WooCommerce dodatak (Potvrdio) koji kupcu pre slanja pošalje 1-klik potvrdu adrese. Ako vam je ta tema ikad aktuelna, rado pokažem za 30 sekundi.`,
      editor_notes_tr: 'Biljana Hanım’a doğrudan hitap + görselle satan kurabiye sitesinde hero görselinin boş gri kutu çıkması (LiteSpeed lazy-load teşhisi!) çok yüksek yanıt getirir.'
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

// Clean up failed #22 (Pokupi) & Cloudflare-challenged #24 (Street Moto Shop)
db.prepare("DELETE FROM store_audits WHERE id IN (22, 24)").run();
