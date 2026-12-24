/* dh-interaktif.js — 5 İnteraktif İngilizce Çalışma Laboratuvarı (v1)
   ==========================================================================
   1) 🔀 Cümle Mıknatısı: Kelime taşlarıyla canlı renkli sözdizimi cümle kurma
   2) ⏱️ İnteraktif Zaman Makinesi: 8 zamanlı sürgülü canlı zaman dönüştürücü + "Zamanı Yakala!" oyunu
   3) 🔤 Düzensiz Fiil V1–V2–V3 Hız Arenası: Ses kalıbı aileleri + 60 sn zamana karşı arena
   4) 🎛️ Gramer Dönüştürücü: Olumlu/Olumsuz/Soru · Etken/Edilgen · Doğrudan/Dolaylı anahtarları
   5) 🃏 Görsel Hafıza Eşleştirme: Animasyonlu Fiiller, Öbek↔Resmi Eş Anlam ve V1↔V2 kart oyunu
   Tamamen çevrimdışı, sıfır API maliyetli, WCAG yüksek kontrastlı.
*/
(function (global) {
  "use strict";
  if (global.DHInteraktif) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function kar(a) {
    a = (a || []).slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sfx(tur) { try { if (global.DHTema && DHTema.ses) DHTema.ses(tur); } catch (e) {} }
  function konf() { try { if (global.DHTema && DHTema.konfeti) DHTema.konfeti(); } catch (e) {} }
  function yay(ok, beceri, hedef, cevap) {
    try { if (global.dhCevapYay) global.dhCevapYay(!!ok, beceri, { hedef: hedef, cevap: cevap || "", kaynak: "interaktif-lab" }); } catch (e) {}
  }

  /* ==================== VERİ 1: CÜMLE MIKNATISI ==================== */
  var MIKNATIS_CUML = [
    { sv: "A1", en: "She drinks coffee every morning.", tr: "Her sabah kahve içer.", ipucu: "Özne + Fiil + Nesne + Zaman (İngilizcede zaman cümlenin SONUNDA!)" },
    { sv: "A1", en: "Where do you live now?", tr: "Şimdi nerede yaşıyorsun?", ipucu: "Soru kelimesi + Yardımcı fiil (do) + Özne + Yalın fiil" },
    { sv: "A2", en: "We visited the museum yesterday afternoon.", tr: "Dün öğleden sonra müzeyi ziyaret ettik.", ipucu: "Özne + V2 Fiil + Nesne + Zaman" },
    { sv: "A2", en: "There are three cafes on this street.", tr: "Bu sokakta üç kafe var.", ipucu: "Varlık bildirirken 'There are' ile başla, yer ifadesi sonda." },
    { sv: "A2", en: "Did you finish your homework last night?", tr: "Dün gece ödevini bitirdin mi?", ipucu: "'Did' başa gelince ana fiil yalın (finish) kalır!" },
    { sv: "B1", en: "I have lived in Ankara since 2021.", tr: "2021'den beri Ankara'da yaşıyorum.", ipucu: "Süren durum: Özne + have + V3 + Yer + since/for" },
    { sv: "B1", en: "Could you tell me where the station is?", tr: "İstasyonun nerede olduğunu söyler misin?", ipucu: "Dolaylı soruda ikinci kısım DÜZ cümle sırasıdır ('the station is'!)." },
    { sv: "B1", en: "If it rains tomorrow, we will stay home.", tr: "Yarın yağmur yağarsa evde kalacağız.", ipucu: "First Conditional: If + Geniş Zaman, Özne + will + Fiil" },
    { sv: "B1", en: "She speaks English very fluently at work.", tr: "İşte çok akıcı İngilizce konuşur.", ipucu: "Tarz zarfı (very fluently) nesneden SONRA gelir!" },
    { sv: "B2", en: "The final report was sent by the manager.", tr: "Nihai rapor yönetici tarafından gönderildi.", ipucu: "Edilgen (Passive): Nesne + was/were + V3 + by ..." },
    { sv: "B2", en: "Had I known earlier, I would have called you.", tr: "Daha önce bilseydim seni arardım.", ipucu: "Devrik 3. tip koşul: Had + Özne + V3..." },
    { sv: "C1", en: "Not only did she finish early, she also helped us.", tr: "Sadece erken bitirmekle kalmadı, bize de yardım etti.", ipucu: "Cümle başında 'Not only' → devrik yapı (did + özne + fiil)." }
  ];

  /* ==================== VERİ 2: İNTERAKTİF ZAMAN MAKİNESİ ==================== */
  var ZAMAN_NOKTALAR = [
    { id: "past-perf", etiket: "Geçmişten Önce", ad: "Past Perfect", pos: 10, renk: "#7c3aed",
      formul: "had + V3", ipucu: "Geçmişteki başka bir olaydan DAHA ÖNCE tamamlanmış eylem." },
    { id: "past-cont", etiket: "Dün Tam 8'de", ad: "Past Continuous", pos: 24, renk: "#2563eb",
      formul: "was/were + V-ing", ipucu: "Geçmişte belli bir anda SÜRMEKTE olan eylem." },
    { id: "past-simp", etiket: "Dün (Bitti)", ad: "Past Simple", pos: 36, renk: "#0284c7",
      formul: "V2 (did + V1)", ipucu: "Belirli bir geçmiş zamanda başlayıp BİTMİŞ eylem (yesterday, ago)." },
    { id: "pres-perf", etiket: "3 Yıldır → Hâlâ", ad: "Present Perfect", pos: 48, renk: "#0f766e",
      formul: "have/has + V3", ipucu: "Geçmişte başlayıp ŞİMDİYLE bağı süren veya deneyimi vurgulayan zaman." },
    { id: "pres-simp", etiket: "Her Gün (Rutin)", ad: "Present Simple", pos: 58, renk: "#16a34a",
      formul: "V1 / V-s", ipucu: "Alışkanlıklar, genel doğrular ve düzenli rutinler." },
    { id: "pres-cont", etiket: "Şu An", ad: "Present Continuous", pos: 68, renk: "#d97706",
      formul: "am/is/are + V-ing", ipucu: "Tam konuşma anında gerçekleşen veya geçici süren eylem." },
    { id: "going-to", etiket: "Yarın (Planlı)", ad: "Be Going To", pos: 80, renk: "#ea580c",
      formul: "am/is/are going to + V1", ipucu: "Önceden planlanmış niyetler veya açık kanıta dayalı tahmin." },
    { id: "will", etiket: "Gelecek (Anlık)", ad: "Future Simple (Will)", pos: 92, renk: "#dc2626",
      formul: "will + V1", ipucu: "Konuşma anında verilen karar, söz veya genel gelecek tahmini." }
  ];

  var ZAMAN_SENARYOLAR = [
    {
      ad: "💻 Çalışmak (work)",
      cumleler: {
        "past-perf": { en: "She <u>had worked</u> here before the merger.", tr: "Birleşmeden önce burada çalışmıştı." },
        "past-cont": { en: "She <u>was working</u> on the slides at 8 PM.", tr: "Saat 8'de slaytlar üzerinde çalışıyordu." },
        "past-simp": { en: "She <u>worked</u> late yesterday.", tr: "Dün geç saate kadar çalıştı." },
        "pres-perf": { en: "She <u>has worked</u> here for three years.", tr: "Üç yıldır burada çalışıyor." },
        "pres-simp": { en: "She <u>works</u> from home on Fridays.", tr: "Cuma günleri evden çalışır." },
        "pres-cont": { en: "She <u>is working</u> on a new design right now.", tr: "Şu an yeni bir tasarım üzerinde çalışıyor." },
        "going-to":  { en: "She <u>is going to work</u> with the London team next week.", tr: "Gelecek hafta Londra ekibiyle çalışacak (planlı)." },
        "will":      { en: "Don't worry, she <u>will work</u> it out.", tr: "Merak etme, o halledecek." }
      }
    },
    {
      ad: "✈️ Seyahat (travel)",
      cumleler: {
        "past-perf": { en: "They <u>had traveled</u> to ten countries before 2020.", tr: "2020'den önce on ülkeye seyahat etmişlerdi." },
        "past-cont": { en: "They <u>were traveling</u> through Italy when I called.", tr: "Ben aradığımda İtalya'da seyahat ediyorlardı." },
        "past-simp": { en: "They <u>traveled</u> to Rome last summer.", tr: "Geçen yaz Roma'ya seyahat ettiler." },
        "pres-perf": { en: "They <u>have traveled</u> across Europe twice.", tr: "Avrupa'yı iki kez gezdiler (deneyim)." },
        "pres-simp": { en: "They <u>travel</u> by train whenever possible.", tr: "Mümkün oldukça trenle seyahat ederler." },
        "pres-cont": { en: "They <u>are traveling</u> to Berlin this morning.", tr: "Bu sabah Berlin'e seyahat ediyorlar." },
        "going-to":  { en: "They <u>are going to travel</u> to Japan in April.", tr: "Nisanda Japonya'ya seyahat edecekler (planlı)." },
        "will":      { en: "Maybe they <u>will travel</u> south next winter.", tr: "Belki gelecek kış güneye seyahat ederler." }
      }
    },
    {
      ad: "📝 Yazmak (write)",
      cumleler: {
        "past-perf": { en: "I <u>had written</u> the email before the power went out.", tr: "Elektrik kesilmeden önce e-postayı yazmıştım." },
        "past-cont": { en: "I <u>was writing</u> my notes when the bell rang.", tr: "Zil çaldığında notlarımı yazıyordum." },
        "past-simp": { en: "I <u>wrote</u> a clear summary yesterday.", tr: "Dün net bir özet yazdım." },
        "pres-perf": { en: "I <u>have written</u> three reports this week.", tr: "Bu hafta üç rapor yazdım." },
        "pres-simp": { en: "I <u>write</u> in my English journal every evening.", tr: "Her akşam İngilizce günlüğüme yazarım." },
        "pres-cont": { en: "I <u>am writing</u> the final paragraph right now.", tr: "Şu an son paragrafı yazıyorum." },
        "going-to":  { en: "I <u>am going to write</u> to the hotel tonight.", tr: "Bu akşam otele yazacağım (niyet)." },
        "will":      { en: "I <u>will write</u> you back as soon as I land.", tr: "İner inmez sana geri yazacağım (söz)." }
      }
    }
  ];

  /* ==================== VERİ 3: DÜZENSİZ FİİL AİLELERİ ==================== */
  var DUZENSIZ_AILELER = [
    { id: "iau", ad: "i → a → u Kalıbı", acik: "Sesli harf sırayla i, a, u olur: kolay ezberlenir!",
      fiiller: [
        ["begin","began","begun","başlamak"], ["drink","drank","drunk","içmek"], ["ring","rang","rung","çalmak (zil)"],
        ["sing","sang","sung","şarkı söylemek"], ["sink","sank","sunk","batmak"], ["swim","swam","swum","yüzmek"],
        ["shrink","shrank","shrunk","küçülmek"], ["run","ran","run","koşmak"]
      ] },
    { id: "ought", ad: "-ought / -aught Kalıbı", acik: "V2 ve V3 aynıdır ve /-ɔːt/ diye okunur!",
      fiiller: [
        ["buy","bought","bought","satın almak"], ["bring","brought","brought","getirmek"], ["think","thought","thought","düşünmek"],
        ["fight","fought","fought","savaşmak/mücadele"], ["catch","caught","caught","yakalamak"], ["teach","taught","taught","öğretmek"]
      ] },
    { id: "ayni", ad: "Hiç Değişmeyenler", acik: "V1 = V2 = V3 tamamen aynıdır!",
      fiiller: [
        ["cut","cut","cut","kesmek"], ["put","put","put","koymak"], ["let","let","let","izin vermek"],
        ["set","set","set","ayarlamak/kurmak"], ["cost","cost","cost","mal olmak"], ["shut","shut","shut","kapatmak"],
        ["hit","hit","hit","vurmak"], ["hurt","hurt","hurt","incitmek"], ["read","read","read","okumak (V2/V3: /rɛd/)"]
      ] },
    { id: "ew", ad: "-ew / -own Kalıbı", acik: "V2 '-ew', V3 '-own' ile biter!",
      fiiller: [
        ["fly","flew","flown","uçmak"], ["grow","grew","grown","büyümek"], ["know","knew","known","bilmek"],
        ["throw","threw","thrown","fırlatmak"], ["blow","blew","blown","esmek/üflemek"], ["draw","drew","drawn","çizmek"]
      ] },
    { id: "sik", ad: "En Sık 16 Düzensiz", acik: "Günlük İngilizcenin %70'ini oluşturan çekirdek düzensiz fiiller.",
      fiiller: [
        ["be","was/were","been","olmak"], ["go","went","gone","gitmek"], ["do","did","done","yapmak"],
        ["have","had","had","sahip olmak"], ["see","saw","seen","görmek"], ["come","came","come","gelmek"],
        ["take","took","taken","almak"], ["give","gave","given","vermek"], ["make","made","made","yapmak/üretmek"],
        ["find","found","found","bulmak"], ["tell","told","told","anlatmak"], ["speak","spoke","spoken","konuşmak"],
        ["write","wrote","written","yazmak"], ["eat","ate","eaten","yemek"], ["leave","left","left","ayrılmak"],
        ["feel","felt","felt","hissetmek"]
      ] }
  ];

  /* ==================== VERİ 4: GRAMER DÖNÜŞTÜRÜCÜ ==================== */
  var DONUSUMLER = [
    {
      kategori: "Olumlu · Olumsuz · Soru",
      ad: "Geniş Zaman (-s / does)",
      kural: "'does' devreye girince ana fiildeki '-s' eki düşer!",
      haller: [
        { k: "Olumlu", en: "She <b>works</b> in Istanbul.", tr: "İstanbul'da çalışır." },
        { k: "Olumsuz", en: "She <b>doesn't work</b> in Istanbul.", tr: "İstanbul'da çalışmaz." },
        { k: "Soru", en: "<b>Does</b> she <b>work</b> in Istanbul?", tr: "İstanbul'da çalışır mı?" }
      ]
    },
    {
      kategori: "Olumlu · Olumsuz · Soru",
      ad: "Geçmiş Zaman (V2 / did)",
      kural: "'did' veya 'didn't' gelince 'went' tekrar yalın hâle ('go') döner!",
      haller: [
        { k: "Olumlu", en: "They <b>went</b> to the concert.", tr: "Konsere gittiler." },
        { k: "Olumsuz", en: "They <b>didn't go</b> to the concert.", tr: "Konsere gitmediler." },
        { k: "Soru", en: "<b>Did</b> they <b>go</b> to the concert?", tr: "Konsere gittiler mi?" }
      ]
    },
    {
      kategori: "Etken ↔ Edilgen (Active ↔ Passive)",
      ad: "Eylemi Yapan mı, Yapılan mı Önemli?",
      kural: "Edilgende nesne başa geçer, zaman 'be' fiiline taşınır + ana fiil V3 olur.",
      haller: [
        { k: "Etken (Active)", en: "The chef <b>prepares</b> fresh pasta every morning.", tr: "Şef her sabah taze makarna hazırlar." },
        { k: "Edilgen (Passive)", en: "Fresh pasta <b>is prepared</b> every morning.", tr: "Her sabah taze makarna hazırlanır." },
        { k: "Geçmiş Edilgen", en: "Fresh pasta <b>was prepared</b> by the chef.", tr: "Taze makarna şef tarafından hazırlandı." }
      ]
    },
    {
      kategori: "Doğrudan ↔ Nazik Dolaylı Soru",
      ad: "Kibarlık & Kelime Sırası Kuralı",
      kural: "Başa 'Could you tell me...' gelince soru sırası DÜZ cümle sırasına döner!",
      haller: [
        { k: "Doğrudan (Direkt)", en: "Where <b>is the nearest pharmacy</b>?", tr: "En yakın eczane nerede?" },
        { k: "Dolaylı (Nazik)", en: "Could you tell me where <b>the nearest pharmacy is</b>?", tr: "En yakın eczanenin nerede olduğunu söyler misiniz?" },
        { k: "Do/Does Düşer!", en: "Do you know what time <b>the train leaves</b>?", tr: "Trenin saat kaçta kalktığını biliyor musunuz? ('does' yok!)" }
      ]
    },
    {
      kategori: "Günlük ↔ Resmi (Register)",
      ad: "Aynı Anlam, 3 Farklı Ortam",
      kural: "İş e-postalarında phrasal verb yerine tek kelimelik resmi karşılıklar kullanılır.",
      haller: [
        { k: "Günlük", en: "Sorry, we have to <b>put off</b> the meeting.", tr: "Kusura bakma, toplantıyı ertelememiz lazım." },
        { k: "Nötr", en: "Unfortunately, we need to <b>reschedule</b> the meeting.", tr: "Maalesef toplantıyı yeniden planlamamız gerekiyor." },
        { k: "Resmi (İş)", en: "We regret to inform you that the meeting must be <b>postponed</b>.", tr: "Toplantının ertelenmesi gerektiğini üzülerek bildiririz." }
      ]
    }
  ];

  /* ==================== VERİ 5: HAFIZA EŞLEŞTİRME DESTELERİ ==================== */
  var HAFIZA_DESTELER = {
    pv: {
      ad: "🔗 Öbek Fiil ↔ Resmi Eş Anlam",
      ciftler: [
        ["call off", "cancel (iptal etmek)"],
        ["put off", "postpone (ertelemek)"],
        ["find out", "discover (öğrenmek)"],
        ["give up", "quit (vazgeçmek)"],
        ["carry on", "continue (devam etmek)"],
        ["look into", "investigate (araştırmak)"]
      ]
    },
    anim: {
      ad: "🎬 Hareketli Fiiller ↔ Türkçe",
      ciftler: [
        ["take off", "havalanmak"],
        ["pull over", "kenara çekmek"],
        ["boil over", "kaynayıp taşmak"],
        ["work out", "spor yapmak"],
        ["wake up", "uyanmak"],
        ["calm down", "sakinleşmek"]
      ]
    },
    v1v2: {
      ad: "⚡ Düzensiz Fiil V1 ↔ V2",
      ciftler: [
        ["go", "went (gitti)"],
        ["buy", "bought (satın aldı)"],
        ["teach", "taught (öğretti)"],
        ["fly", "flew (uçtu)"],
        ["speak", "spoke (konuştu)"],
        ["choose", "chose (seçti)"]
      ]
    }
  };

  /* ==================== ANA LAB KABUĞU ==================== */
  function kur(kap, opts) {
    if (!kap) return;
    opts = opts || {};
    var konus = opts.konus || function (t) {
      try { if (global.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t || "")); u.lang = "en-US"; u.rate = 0.94; speechSynthesis.speak(u); } } catch (e) {}
    };
    var aktif = opts.baslangic || "miknatis";
    var LABLAR = [
      { id: "miknatis", ad: "🔀 Cümle Mıknatısı" },
      { id: "zaman",    ad: "⏱️ Zaman Makinesi" },
      { id: "arena",    ad: "🔤 V1-V2-V3 Hız Arenası" },
      { id: "donustur", ad: "🎛️ Gramer Dönüştürücü" },
      { id: "hafiza",   ad: "🃏 Hafıza Kartları" }
    ];

    function ciz() {
      kap.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>⚡ İnteraktif Çalışma Laboratuvarları</h2>' +
            '<span class="pl-badge ok">5 etkileşimli stüdyo</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">Sadece okumak yerine sürükle, dönüştür, zaman kaydır, eşleştir ve zamana karşı yarış — aktif üretimle kalıcı öğren!</p>' +
          '<div class="pl-row" style="margin-bottom:14px">' + LABLAR.map(function (l) {
            return '<button type="button" class="pl-btn ' + (l.id === aktif ? "" : "ghost") + '" data-il="' + l.id + '" style="padding:7px 11px;font-size:13px">' + l.ad + '</button>';
          }).join("") + '</div>' +
          '<div id="ilAlan"></div>' +
        '</div>';

      kap.querySelectorAll("[data-il]").forEach(function (b) {
        b.onclick = function () { aktif = b.getAttribute("data-il"); sfx("tik"); ciz(); };
      });
      var alan = kap.querySelector("#ilAlan");
      if (aktif === "miknatis") miknatisKur(alan, konus);
      else if (aktif === "zaman") zamanMakinesiKur(alan, konus);
      else if (aktif === "arena") arenaKur(alan, konus);
      else if (aktif === "donustur") donusturucuKur(alan, konus);
      else hafizaKur(alan, konus);
    }
    ciz();
  }

  /* ==================== LAB 1: CÜMLE MIKNATISI ==================== */
  function miknatisKur(alan, konus) {
    var idx = 0, skor = 0;
    function soru() {
      var q = MIKNATIS_CUML[idx % MIKNATIS_CUML.length];
      var hedefKel = q.en.split(/\s+/);
      var havuz = kar(hedefKel.map(function (w, i) { return { id: i, w: w }; }));
      var secilen = [];

      function ciz() {
        var mevcut = secilen.map(function (x) { return x.w; }).join(" ");
        var renkli = (secilen.length >= 3 && global.DHGorsel && DHGorsel.sozdizimiBloklari) ? DHGorsel.sozdizimiBloklari(mevcut) : "";
        alan.innerHTML =
          '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
            '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
              '<span class="pl-badge">' + esc(q.sv) + ' · Cümle ' + ((idx % MIKNATIS_CUML.length) + 1) + '/' + MIKNATIS_CUML.length + '</span>' +
              '<span style="font-weight:800;font-size:13px;color:#0f766e">Tamamlanan: ' + skor + '</span>' +
            '</div>' +
            '<div style="font-size:18px;font-weight:800;color:#1e1b4b;margin-bottom:4px">🇹🇷 ' + esc(q.tr) + '</div>' +
            '<div style="font-size:12.5px;color:#475569;margin-bottom:10px">💡 ' + esc(q.ipucu) + '</div>' +
            '<div id="mkRay" style="min-height:56px;padding:10px;border-radius:12px;border:2px dashed #6366f1;background:#f8fafc;color:#0f172a;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px">' +
              (secilen.length
                ? secilen.map(function (x, i) {
                    return '<button type="button" data-rm="' + i + '" style="padding:7px 11px;border-radius:10px;border:1.5px solid #4f46e5;background:#eef2ff;color:#1e1b4b;font:800 14.5px/1.2 inherit;cursor:pointer">' + esc(x.w) + ' ×</button>';
                  }).join("")
                : '<span style="color:#334155;font-size:13.5px;font-weight:600">Aşağıdaki kelime mıknatıslarına sırayla dokun…</span>') +
            '</div>' +
            (renkli ? '<div style="margin-bottom:10px"><div style="font-size:11px;font-weight:800;color:#475569">CANLI SÖZDİZİMİ ANALİZİ</div>' + renkli + '</div>' : '') +
            '<div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px">' +
              havuz.map(function (x) {
                var kul = secilen.some(function (s) { return s.id === x.id; });
                return '<button type="button" data-add="' + x.id + '" ' + (kul ? 'disabled' : '') + ' style="padding:8px 13px;border-radius:10px;border:1.5px solid ' + (kul ? "#e2e8f0" : "#94a3b8") + ';background:' + (kul ? "#f1f5f9" : "#ffffff") + ';color:' + (kul ? "#94a3b8" : "#0f172a") + ';font:700 14.5px/1.2 inherit;cursor:' + (kul ? "default" : "pointer") + '">' + esc(x.w) + '</button>';
              }).join("") +
            '</div>' +
            '<div class="pl-row">' +
              '<button type="button" class="pl-btn ok" id="mkKontrol"' + (secilen.length === hedefKel.length ? "" : " disabled") + '>✓ Kontrol Et</button>' +
              '<button type="button" class="pl-btn sec" id="mkIpucu">💡 Sıradaki Kelime</button>' +
              '<button type="button" class="pl-btn ghost" id="mkTemiz">↺ Sıfırla</button>' +
              '<button type="button" class="pl-btn ghost" id="mkAtla">Sonraki →</button>' +
            '</div>' +
            '<div id="mkSonuc" style="margin-top:10px"></div>' +
          '</div>';

        alan.querySelectorAll("[data-add]").forEach(function (b) {
          b.onclick = function () {
            var id = +b.getAttribute("data-add");
            var item = havuz.find(function (x) { return x.id === id; });
            if (item) { secilen.push(item); sfx("tik"); ciz(); }
          };
        });
        alan.querySelectorAll("[data-rm]").forEach(function (b) {
          b.onclick = function () { secilen.splice(+b.getAttribute("data-rm"), 1); sfx("tik"); ciz(); };
        });
        alan.querySelector("#mkTemiz").onclick = function () { secilen = []; ciz(); };
        alan.querySelector("#mkAtla").onclick = function () { idx++; soru(); };
        alan.querySelector("#mkIpucu").onclick = function () {
          var nextW = hedefKel[secilen.length]; if (!nextW) return;
          var aday = havuz.find(function (x) { return x.w === nextW && !secilen.some(function (s) { return s.id === x.id; }); });
          if (aday) { secilen.push(aday); sfx("tik"); ciz(); }
        };
        alan.querySelector("#mkKontrol").onclick = function () {
          var cev = secilen.map(function (x) { return x.w; }).join(" ");
          var ok = cev.toLowerCase() === q.en.toLowerCase();
          yay(ok, "dilbilgisi", q.en, cev);
          if (ok) { skor++; sfx("dogru"); if (skor % 3 === 0) konf(); konus(q.en); }
          else sfx("yanlis");
          alan.querySelector("#mkSonuc").innerHTML =
            '<div style="padding:10px 12px;border-radius:10px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + ';font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<span><b>' + (ok ? "✓ Kusursuz kelime sırası!" : "✗ Doğru sıra: " + esc(q.en)) + '</b></span>' +
              '<button type="button" class="pl-btn ok" id="mkDev" style="padding:6px 12px;font-size:13px">Sonraki Cümle →</button>' +
            '</div>';
          alan.querySelector("#mkDev").onclick = function () { idx++; soru(); };
        };
      }
      ciz();
    }
    soru();
  }

  /* ==================== LAB 2: İNTERAKTİF ZAMAN MAKİNESİ ==================== */
  function zamanMakinesiKur(alan, konus) {
    var senIdx = 0, zIdx = 4, oyun = false, hedef = null, skor = 0;

    function yeniGorev() {
      var s = ZAMAN_SENARYOLAR[Math.floor(Math.random() * ZAMAN_SENARYOLAR.length)];
      var z = ZAMAN_NOKTALAR[Math.floor(Math.random() * ZAMAN_NOKTALAR.length)];
      hedef = { sen: s, z: z, c: s.cumleler[z.id] };
    }

    function ciz() {
      var z = ZAMAN_NOKTALAR[zIdx];
      var sen = ZAMAN_SENARYOLAR[senIdx];
      var c = sen.cumleler[z.id];
      var okX = Math.round(24 + (z.pos / 100) * 512);
      var simdiX = Math.round(24 + 0.56 * 512);

      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:10px">' +
            '<div class="pl-row">' +
              '<button type="button" class="pl-btn ' + (!oyun ? "ok" : "sec") + '" id="zmModK" style="padding:6px 11px;font-size:12.5px">🎛️ Zaman Makinesini Keşfet</button>' +
              '<button type="button" class="pl-btn ' + (oyun ? "ok" : "sec") + '" id="zmModO" style="padding:6px 11px;font-size:12.5px">🎯 Zamanı Yakala! (Skor: ' + skor + ')</button>' +
            '</div>' +
            (!oyun ? '<div class="pl-row">' + ZAMAN_SENARYOLAR.map(function (s, i) {
              return '<button type="button" class="pl-btn ' + (i === senIdx ? "" : "ghost") + '" data-zs="' + i + '" style="padding:5px 9px;font-size:12px">' + esc(s.ad) + '</button>';
            }).join("") + '</div>' : '') +
          '</div>' +
          (oyun && hedef
            ? '<div style="padding:12px;border-radius:12px;background:#fef3c7;border:1.5px solid #f59e0b;color:#78350f;margin-bottom:10px">' +
                '<div style="font-size:12px;font-weight:800">BU TÜRKÇE CÜMLE HANGİ ZAMANA AİT? SÜRGÜYÜ KAYDIR VE KİLİTLE:</div>' +
                '<div style="font-size:18px;font-weight:800;color:#0f172a;margin-top:4px">🇹🇷 ' + esc(hedef.c.tr) + '</div>' +
              '</div>'
            : '') +
          /* Canlı SVG Zaman Çizelgesi */
          '<svg viewBox="0 0 560 88" width="100%" style="background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1;display:block;margin-bottom:10px">' +
            '<line x1="24" y1="48" x2="536" y2="48" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>' +
            '<line x1="' + simdiX + '" y1="14" x2="' + simdiX + '" y2="76" stroke="#0f172a" stroke-width="2" stroke-dasharray="4 3"/>' +
            '<text x="' + simdiX + '" y="12" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">ŞİMDİ</text>' +
            '<text x="26" y="78" font-size="10" font-weight="700" fill="#475569">← GEÇMİŞ</text>' +
            '<text x="534" y="78" text-anchor="end" font-size="10" font-weight="700" fill="#475569">GELECEK →</text>' +
            (z.id === "pres-perf" ? '<line x1="' + (simdiX - 88) + '" y1="48" x2="' + simdiX + '" y2="48" stroke="' + z.renk + '" stroke-width="9" stroke-linecap="round"/>' : '') +
            '<circle cx="' + okX + '" cy="48" r="12" fill="' + z.renk + '" stroke="#fff" stroke-width="3"/>' +
            '<text x="' + Math.min(480, Math.max(80, okX)) + '" y="30" text-anchor="middle" font-size="12" font-weight="800" fill="' + z.renk + '">' + esc(z.ad) + '</text>' +
          '</svg>' +
          /* Sürgü + 8 hızlı düğme */
          '<input id="zmSlider" type="range" min="0" max="7" value="' + zIdx + '" style="width:100%;accent-color:' + z.renk + ';cursor:pointer;margin-bottom:8px">' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:5px;margin-bottom:12px">' +
            ZAMAN_NOKTALAR.map(function (pt, i) {
              var ak = i === zIdx;
              return '<button type="button" data-zi="' + i + '" style="padding:6px 4px;border-radius:9px;border:1.5px solid ' + (ak ? pt.renk : "#cbd5e1") + ';background:' + (ak ? pt.renk : "#f8fafc") + ';color:' + (ak ? "#ffffff" : "#0f172a") + ';font:700 11.5px/1.2 inherit;cursor:pointer">' + esc(pt.etiket) + '</button>';
            }).join("") +
          '</div>' +
          (!oyun
            ? '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:2px solid ' + z.renk + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                  '<b style="font-size:15px;color:' + z.renk + '">' + esc(z.ad) + ' · <code style="background:#e2e8f0;color:#0f172a;padding:2px 6px;border-radius:6px">' + esc(z.formul) + '</code></b>' +
                  '<button type="button" class="pl-btn ok" id="zmSes" style="padding:6px 10px;font-size:12.5px">🔊 Dinle</button>' +
                '</div>' +
                '<div style="font-size:20px;font-weight:800;color:#0f172a;margin:8px 0 4px">' + c.en + '</div>' +
                '<div style="font-size:14.5px;font-weight:700;color:#0f766e">' + esc(c.tr) + '</div>' +
                '<div style="font-size:12.5px;color:#334155;margin-top:6px">💡 ' + esc(z.ipucu) + '</div>' +
              '</div>'
            : '<div class="pl-row"><button type="button" class="pl-btn ok" id="zmKilitle">🔒 Seçimimi Kilitle (' + esc(z.ad) + ')</button></div><div id="zmOyunNot" style="margin-top:10px"></div>') +
        '</div>';

      alan.querySelector("#zmModK").onclick = function () { oyun = false; ciz(); };
      alan.querySelector("#zmModO").onclick = function () { oyun = true; yeniGorev(); ciz(); };
      alan.querySelectorAll("[data-zs]").forEach(function (b) { b.onclick = function () { senIdx = +b.getAttribute("data-zs"); ciz(); }; });
      alan.querySelectorAll("[data-zi]").forEach(function (b) { b.onclick = function () { zIdx = +b.getAttribute("data-zi"); sfx("tik"); ciz(); }; });
      alan.querySelector("#zmSlider").oninput = function () { zIdx = +this.value; ciz(); };
      var sb = alan.querySelector("#zmSes");
      if (sb) sb.onclick = function () { konus(c.en.replace(/<[^>]+>/g, "")); };
      var kb = alan.querySelector("#zmKilitle");
      if (kb && hedef) kb.onclick = function () {
        var ok = z.id === hedef.z.id;
        if (ok) { skor++; sfx("dogru"); if (skor % 3 === 0) konf(); } else sfx("yanlis");
        yay(ok, "dilbilgisi", hedef.z.ad, z.ad);
        konus(hedef.c.en.replace(/<[^>]+>/g, ""));
        alan.querySelector("#zmOyunNot").innerHTML =
          '<div style="padding:10px 12px;border-radius:10px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + ';font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span><b>' + (ok ? "✓ Tam isabet!" : "✗ Doğrusu: " + esc(hedef.z.ad)) + '</b> — ' + hedef.c.en + '</span>' +
            '<button type="button" class="pl-btn ok" id="zmSonr" style="padding:6px 12px;font-size:13px">Yeni Görev →</button>' +
          '</div>';
        alan.querySelector("#zmSonr").onclick = function () { yeniGorev(); ciz(); };
      };
    }
    ciz();
  }

  /* ==================== LAB 3: DÜZENSİZ FİİL V1–V2–V3 HIZ ARENASI ==================== */
  function arenaKur(alan, konus) {
    var aileIdx = 0, mod = "aile", timer = null;
    var tumu = [];
    DUZENSIZ_AILELER.forEach(function (a) { a.fiiller.forEach(function (f) { if (!tumu.some(function (x) { return x[0] === f[0]; })) tumu.push(f); }); });

    function temizle() { if (timer) { clearInterval(timer); timer = null; } }

    function ciz() {
      temizle();
      var a = DUZENSIZ_AILELER[aileIdx];
      var rekor = 0; try { rekor = +(localStorage.getItem("dh-v3-rekor") || 0); } catch (e) {}
      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:10px">' +
            '<div class="pl-row">' +
              '<button type="button" class="pl-btn ' + (mod === "aile" ? "ok" : "sec") + '" id="arModA" style="padding:6px 11px;font-size:12.5px">🎵 Ses Kalıbı Aileleri</button>' +
              '<button type="button" class="pl-btn ' + (mod === "hiz" ? "ok" : "sec") + '" id="arModH" style="padding:6px 11px;font-size:12.5px">⚡ 60 Sn Hız Arenası</button>' +
            '</div>' +
            '<span class="pl-badge warn">🏆 Rekor: ' + rekor + '</span>' +
          '</div>' +
          '<div id="arIcerik"></div>' +
        '</div>';

      alan.querySelector("#arModA").onclick = function () { mod = "aile"; ciz(); };
      alan.querySelector("#arModH").onclick = function () { mod = "hiz"; ciz(); };
      var ic = alan.querySelector("#arIcerik");

      if (mod === "aile") {
        ic.innerHTML =
          '<div class="pl-row" style="margin-bottom:8px">' + DUZENSIZ_AILELER.map(function (x, i) {
            return '<button type="button" class="pl-btn ' + (i === aileIdx ? "" : "ghost") + '" data-ai="' + i + '" style="padding:6px 10px;font-size:12.5px">' + esc(x.ad) + '</button>';
          }).join("") + '</div>' +
          '<p style="margin:0 0 10px;font-size:13.5px;color:#334155">💡 ' + esc(a.acik) + ' Herhangi bir satıra dokununca 3 hâli birden sesli okunur.</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px">' +
            a.fiiller.map(function (f) {
              return '<button type="button" data-vsay="' + esc(f[0] + ", " + f[1].replace("/", " or ") + ", " + f[2]) + '" style="text-align:left;padding:10px 12px;border-radius:12px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#0f172a;cursor:pointer;font:inherit">' +
                '<div style="font-size:15.5px;font-weight:800;color:#312e81">' + esc(f[0]) + ' → <span style="color:#0284c7">' + esc(f[1]) + '</span> → <span style="color:#0f766e">' + esc(f[2]) + '</span></div>' +
                '<div style="font-size:12.5px;color:#475569;margin-top:2px">' + esc(f[3]) + ' 🔊</div></button>';
            }).join("") +
          '</div>';
        ic.querySelectorAll("[data-ai]").forEach(function (b) { b.onclick = function () { aileIdx = +b.getAttribute("data-ai"); ciz(); }; });
        ic.querySelectorAll("[data-vsay]").forEach(function (b) { b.onclick = function () { konus(b.getAttribute("data-vsay")); }; });
      } else {
        var sure = 60, puan = 0, seri = 0, bitti = false;
        function soruCiz() {
          if (bitti) return;
          var q = tumu[Math.floor(Math.random() * tumu.length)];
          var sorulan = Math.random() < 0.55 ? 1 : 2; /* 1=V2, 2=V3 */
          var dogru = q[sorulan];
          var cel = kar(tumu.filter(function (x) { return x[sorulan] !== dogru; })).slice(0, 3).map(function (x) { return x[sorulan]; });
          var ops = kar([dogru].concat(cel));
          ic.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:12px;background:#eef2ff;color:#1e1b4b;font-weight:800;margin-bottom:10px">' +
              '<span>⏱️ <span id="arSure">' + sure + '</span> sn</span>' +
              '<span>Puan: ' + puan + (seri >= 3 ? ' · 🔥 ' + seri + 'x' : '') + '</span>' +
            '</div>' +
            '<div style="text-align:center;margin:10px 0">' +
              '<div style="font-size:13px;color:#475569">' + esc(q[3]) + '</div>' +
              '<div style="font-size:24px;font-weight:900;color:#1e1b4b;margin:4px 0">' +
                esc(q[0]) + ' → ' + (sorulan === 1 ? '<span style="color:#4f46e5;text-decoration:underline">??? (V2)</span>' : esc(q[1])) + ' → ' + (sorulan === 2 ? '<span style="color:#0f766e;text-decoration:underline">??? (V3)</span>' : esc(q[2])) +
              '</div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">' +
              ops.map(function (o, i) { return '<button type="button" class="pl-op" data-ao="' + i + '" style="margin:0;text-align:center;font-weight:800">' + esc(o) + '</button>'; }).join("") +
            '</div>';
          ic.querySelectorAll("[data-ao]").forEach(function (b) {
            b.onclick = function () {
              var v = ops[+b.getAttribute("data-ao")], ok = v === dogru;
              if (ok) { seri++; puan += 10 + Math.min(20, seri * 2); sfx(seri >= 3 ? "seri" : "dogru"); }
              else { seri = 0; sfx("yanlis"); }
              yay(ok, "dilbilgisi", q[0] + " V" + (sorulan + 1), v);
              b.classList.add(ok ? "dogru" : "yanlis");
              setTimeout(soruCiz, ok ? 240 : 650);
            };
          });
        }
        soruCiz();
        timer = setInterval(function () {
          sure--;
          var el = ic.querySelector("#arSure");
          if (el) el.textContent = sure;
          if (sure <= 0 || !ic.isConnected) {
            temizle(); bitti = true;
            if (!ic.isConnected) return;
            var yeniRekor = puan > rekor;
            if (yeniRekor) { try { localStorage.setItem("dh-v3-rekor", String(puan)); } catch (e) {} konf(); sfx("zafer"); }
            ic.innerHTML = '<div style="text-align:center;padding:20px;border-radius:14px;background:#ecfdf5;border:1.5px solid #10b981;color:#065f46">' +
              '<h3 style="margin:0 0 6px">' + (yeniRekor ? "🏆 Yeni Rekor!" : "⚡ Süre Doldu!") + '</h3>' +
              '<div style="font-size:32px;font-weight:900;color:#0f172a">' + puan + ' puan</div>' +
              '<button type="button" class="pl-btn ok" id="arTekrar" style="margin-top:10px">↻ Tekrar Yarış</button></div>';
            ic.querySelector("#arTekrar").onclick = ciz;
          }
        }, 1000);
      }
    }
    ciz();
  }

  /* ==================== LAB 4: GRAMER DÖNÜŞTÜRÜCÜ ==================== */
  function donusturucuKur(alan, konus) {
    var dIdx = 0, hIdx = 0;
    function ciz() {
      var d = DONUSUMLER[dIdx], h = d.haller[hIdx];
      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="margin-bottom:10px">' + DONUSUMLER.map(function (x, i) {
            return '<button type="button" class="pl-btn ' + (i === dIdx ? "" : "ghost") + '" data-di="' + i + '" style="padding:6px 10px;font-size:12.5px">' + esc(x.ad) + '</button>';
          }).join("") + '</div>' +
          '<div style="font-size:12px;font-weight:800;color:#4f46e5;margin-bottom:6px">' + esc(d.kategori) + ' · ANAHTARI ÇEVİR:</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px">' +
            d.haller.map(function (x, i) {
              var ak = i === hIdx;
              return '<button type="button" data-hi="' + i + '" style="padding:10px 6px;border-radius:12px;border:2px solid ' + (ak ? "#4f46e5" : "#cbd5e1") + ';background:' + (ak ? "#4f46e5" : "#f8fafc") + ';color:' + (ak ? "#ffffff" : "#0f172a") + ';font:800 13px/1.2 inherit;cursor:pointer">' + esc(x.k) + '</button>';
            }).join("") +
          '</div>' +
          '<div style="padding:16px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1.5px solid #c7d2fe">' +
            '<div style="font-size:21px;font-weight:700;color:#0f172a;line-height:1.4">' + h.en + '</div>' +
            '<div style="font-size:14.5px;font-weight:700;color:#0f766e;margin-top:6px">🇹🇷 ' + esc(h.tr) + '</div>' +
            '<div style="font-size:13px;color:#334155;margin-top:8px;padding-top:8px;border-top:1px solid #cbd5e1">💡 <b>Kural:</b> ' + esc(d.kural) + '</div>' +
            '<div class="pl-row" style="margin-top:10px"><button type="button" class="pl-btn ok" id="dnSes" style="padding:7px 12px;font-size:13px">🔊 Sesli Dinle</button></div>' +
          '</div>' +
        '</div>';

      alan.querySelectorAll("[data-di]").forEach(function (b) { b.onclick = function () { dIdx = +b.getAttribute("data-di"); hIdx = 0; sfx("tik"); ciz(); }; });
      alan.querySelectorAll("[data-hi]").forEach(function (b) { b.onclick = function () { hIdx = +b.getAttribute("data-hi"); sfx("tik"); ciz(); }; });
      alan.querySelector("#dnSes").onclick = function () { konus(h.en.replace(/<[^>]+>/g, "")); };
    }
    ciz();
  }

  /* ==================== LAB 5: GÖRSEL HAFIZA EŞLEŞTİRME ==================== */
  function hafizaKur(alan, konus) {
    var desteKey = "pv", kartlar = [], acik = [], eslesen = {}, hamle = 0, kilit = false;

    function hazirla() {
      var d = HAFIZA_DESTELER[desteKey];
      var ham = [];
      d.ciftler.forEach(function (c, i) {
        ham.push({ pid: i, tip: "en", metin: c[0] });
        ham.push({ pid: i, tip: "tr", metin: c[1] });
      });
      kartlar = kar(ham);
      acik = []; eslesen = {}; hamle = 0; kilit = false;
    }
    hazirla();

    function ciz() {
      var tamam = Object.keys(eslesen).length === HAFIZA_DESTELER[desteKey].ciftler.length;
      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:10px">' +
            '<div class="pl-row">' + Object.keys(HAFIZA_DESTELER).map(function (k) {
              return '<button type="button" class="pl-btn ' + (k === desteKey ? "" : "ghost") + '" data-hd="' + k + '" style="padding:6px 10px;font-size:12.5px">' + esc(HAFIZA_DESTELER[k].ad) + '</button>';
            }).join("") + '</div>' +
            '<span style="font-weight:800;font-size:13px;color:#0f766e">Hamle: ' + hamle + ' · Eşleşen: ' + Object.keys(eslesen).length + '/6</span>' +
          '</div>' +
          (tamam
            ? '<div style="padding:16px;border-radius:14px;background:#dcfce7;border:1.5px solid #10b981;color:#14532d;text-align:center;margin-bottom:10px">' +
                '<b>🎉 Tüm 6 çifti ' + hamle + ' hamlede eşleştirdin!</b> ' +
                '<button type="button" class="pl-btn ok" id="hfYeni" style="margin-left:8px;padding:6px 12px;font-size:13px">↻ Yeni Oyun</button></div>'
            : '') +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px">' +
            kartlar.map(function (k, i) {
              var ac = eslesen[k.pid] || acik.indexOf(i) >= 0;
              var anim = (ac && desteKey === "anim" && k.tip === "en" && global.DHFiilMotoru)
                ? '<svg viewBox="0 0 140 100" width="84" height="58" style="display:block;margin:0 auto 4px;background:#fff;border-radius:8px">' + DHFiilMotoru.animSvg(k.metin) + '</svg>'
                : '';
              return '<button type="button" data-hk="' + i + '" ' + (eslesen[k.pid] ? 'disabled' : '') + ' style="min-height:92px;padding:8px;border-radius:12px;border:2px solid ' + (eslesen[k.pid] ? "#10b981" : ac ? "#4f46e5" : "#cbd5e1") + ';background:' + (eslesen[k.pid] ? "#ecfdf5" : ac ? "#eef2ff" : "#1e293b") + ';color:' + (ac ? "#0f172a" : "#ffffff") + ';font:800 13.5px/1.25 inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">' +
                (ac ? (anim + '<span>' + esc(k.metin) + '</span>') : '<span style="font-size:24px">?</span>') +
              '</button>';
            }).join("") +
          '</div>' +
        '</div>';

      alan.querySelectorAll("[data-hd]").forEach(function (b) { b.onclick = function () { desteKey = b.getAttribute("data-hd"); hazirla(); ciz(); }; });
      var yn = alan.querySelector("#hfYeni"); if (yn) yn.onclick = function () { hazirla(); ciz(); };
      alan.querySelectorAll("[data-hk]").forEach(function (b) {
        b.onclick = function () {
          if (kilit) return;
          var i = +b.getAttribute("data-hk");
          if (acik.indexOf(i) >= 0 || eslesen[kartlar[i].pid]) return;
          acik.push(i); sfx("tik");
          if (kartlar[i].tip === "en") konus(kartlar[i].metin);
          if (acik.length === 2) {
            hamle++;
            var a = kartlar[acik[0]], c = kartlar[acik[1]];
            if (a.pid === c.pid) {
              eslesen[a.pid] = true; acik = []; sfx("dogru");
              if (Object.keys(eslesen).length === HAFIZA_DESTELER[desteKey].ciftler.length) { sfx("zafer"); konf(); }
              ciz();
            } else {
              kilit = true; ciz();
              setTimeout(function () { acik = []; kilit = false; ciz(); }, 850);
            }
          } else ciz();
        };
      });
    }
    ciz();
  }

  global.DHInteraktif = {
    SURUM: "1",
    MIKNATIS_CUML: MIKNATIS_CUML,
    ZAMAN_NOKTALAR: ZAMAN_NOKTALAR,
    DUZENSIZ_AILELER: DUZENSIZ_AILELER,
    DONUSUMLER: DONUSUMLER,
    HAFIZA_DESTELER: HAFIZA_DESTELER,
    kur: kur
  };
})(typeof window !== "undefined" ? window : globalThis);
