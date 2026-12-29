/* dh-gorsel.js — Çevrimdışı Pedagojik Görsellik Motoru (v1)
   ====================================================================
   Çift Kodlama (Dual Coding) ilkesiyle dil öğrenmeyi somutlaştıran,
   %100 çevrimdışı, 0 ms, sıfır API maliyetli SVG görsel kütüphanesi:
     1) Zaman Çizelgesi (Timeline) diyagramları (10 temel zaman/yapı)
     2) Edat Mekân Şeması (in / on / at / into / through / over / under / between / among / behind / beside)
     3) Sözdizimi Renk Blokları (Özne · Yardımcı · Fiil · Nesne · Yer/Zaman)
     4) Ağız & Dil Konumu (Sagittal) Telaffuz diyagramları (/θ/ /w/ /v/ /iː/ /ɪ/ /æ/ /ɛ/ stress)
     5) Kelime Ailesi SVG Zihin Haritası (Mind-Map) & Resmiyet Termometresi
     6) 110 Ünite için Tematik SVG İkonları
     7) Çizgi Roman Karakter Avatar & Atmosfer Eşleştiricisi
*/
(function (global) {
  "use strict";
  if (global.DHGorsel) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ==================== 1) ZAMAN ÇİZELGELERİ (TIMELINE SVG) ==================== */
  var ZAMANLAR = [
    {
      id: "past-simple",
      ad: "Past Simple",
      tr: "Belirli Geçmiş Zaman",
      formul: "S + V2 (didn't + V1)",
      ornek: "I went to London three years ago.",
      ipucu: "Geçmişte başlayıp bitmiş, zamanı belli TEK bir nokta (yesterday, ago, last night).",
      re: /\b(past simple|simple past|was\/were|irregular verb|yesterday|last night|ago)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="220" y1="22" x2="220" y2="82" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="105" cy="54" r="10" fill="#ef4444" stroke="#fff" stroke-width="2.5"/>' +
        '<path d="M105 39 L105 25" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="65" y="6" width="80" height="20" rx="10" fill="#fee2e2"/>' +
        '<text x="105" y="20" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">ago / yesterday</text>' +
        '<text x="220" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">ŞİMDİ</text>' +
        '<text x="50" y="76" text-anchor="middle" font-size="10" fill="#64748b">Geçmiş</text>' +
        '<text x="300" y="76" text-anchor="middle" font-size="10" fill="#64748b">Gelecek</text>'
    },
    {
      id: "present-perfect",
      ad: "Present Perfect",
      tr: "Bugünle Bağlantılı Geçmiş",
      formul: "have / has + V3",
      ornek: "She has lived here since 2021.",
      ipucu: "Geçmişte başlayıp ŞİMDİ'ye ulaşan köprü (since, for, yet, already, ever).",
      re: /\b(present perfect|for\/since|ever\/never|just\/already\/yet|since \d|have\/has \+ v3)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="220" y1="20" x2="220" y2="82" stroke="#0f7a5a" stroke-width="2.5" stroke-dasharray="4 3"/>' +
        '<rect x="92" y="45" width="128" height="18" rx="9" fill="#10b981" opacity=".28"/>' +
        '<line x1="98" y1="54" x2="210" y2="54" stroke="#059669" stroke-width="5" stroke-linecap="round"/>' +
        '<polygon points="219,54 207,47 207,61" fill="#059669"/>' +
        '<circle cx="96" cy="54" r="7" fill="#059669" stroke="#fff" stroke-width="2"/>' +
        '<rect x="108" y="8" width="106" height="20" rx="10" fill="#dcfce7"/>' +
        '<text x="161" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#047857">since / for / yet</text>' +
        '<text x="220" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#0f7a5a">ŞİMDİ (etkisi var)</text>'
    },
    {
      id: "past-continuous",
      ad: "Past Continuous",
      tr: "Geçmişte Süren Eylem + Kesen Olay",
      formul: "was / were + V-ing  (when V2)",
      ornek: "I was cooking when you called.",
      ipucu: "Uzun süren bir arka plan dalgası (was/were + -ing) ve onu kesen kısa olay (when + V2).",
      re: /\b(past continuous|was\/were \+ -ing|while|when .* called)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="245" y1="20" x2="245" y2="82" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<path d="M55 54 Q70 38 85 54 T115 54 T145 54 T175 54 T205 54" fill="none" stroke="#6366f1" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="130" y1="30" x2="130" y2="74" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="130" cy="54" r="6" fill="#ef4444" stroke="#fff" stroke-width="2"/>' +
        '<text x="130" y="21" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b91c1c">when V2 (kesti)</text>' +
        '<text x="128" y="87" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4f46e5">was/were + -ing (sürüyordu)</text>' +
        '<text x="245" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">ŞİMDİ</text>'
    },
    {
      id: "present-continuous",
      ad: "Present Continuous",
      tr: "Şimdiki Zaman (Tam Şu An)",
      formul: "am / is / are + V-ing",
      ornek: "She is reading a book right now.",
      ipucu: "Eylem tam ŞİMDİ çizgisinin üzerinde dalgalanarak sürüyor (now, right now, currently).",
      re: /\b(present continuous|right now|at the moment|currently)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="180" y1="18" x2="180" y2="82" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="4 3"/>' +
        '<path d="M122 54 Q137 36 152 54 T182 54 T212 54 T238 54" fill="none" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="180" cy="54" r="6.5" fill="#0284c7" stroke="#fff" stroke-width="2"/>' +
        '<rect x="132" y="6" width="96" height="20" rx="10" fill="#e0f2fe"/>' +
        '<text x="180" y="20" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">TAM ŞİMDİ</text>' +
        '<text x="180" y="95" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0369a1">am/is/are + -ing</text>'
    },
    {
      id: "present-simple",
      ad: "Present Simple",
      tr: "Geniş Zaman (Alışkanlık / Gerçek)",
      formul: "S + V1 / V-s",
      ornek: "I drink coffee every morning.",
      ipucu: "Hem geçmişte hem bugün hem gelecekte düzenli tekrarlanan noktalar (always, usually, every day).",
      re: /\b(present simple|simple present|routine|habit|frequency|adverbs of frequency|every morning|usually|always)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="180" y1="22" x2="180" y2="82" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<g fill="#7c3aed" stroke="#fff" stroke-width="2">' +
          '<circle cx="60" cy="54" r="7"/><circle cx="100" cy="54" r="7"/><circle cx="140" cy="54" r="7"/>' +
          '<circle cx="180" cy="54" r="7"/><circle cx="220" cy="54" r="7"/><circle cx="260" cy="54" r="7"/><circle cx="300" cy="54" r="7"/>' +
        '</g>' +
        '<rect x="108" y="8" width="144" height="20" rx="10" fill="#ede9fe"/>' +
        '<text x="180" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#5b21b6">always · every day · usually</text>' +
        '<text x="180" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">ŞİMDİ (düzenli tekrar)</text>'
    },
    {
      id: "past-perfect",
      ad: "Past Perfect",
      tr: "Geçmişin Geçmişi",
      formul: "had + V3  (before V2)",
      ornek: "The train had left when we arrived.",
      ipucu: "Geçmişteki iki olaydan DAHA ÖNCE gerçekleşen 1. olay = had + V3; 2. olay = V2.",
      re: /\b(past perfect|had \+ v3|had already|had finished|had been)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="275" y1="20" x2="275" y2="82" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="95" cy="54" r="10" fill="#7c3aed" stroke="#fff" stroke-width="2.5"/>' +
        '<text x="95" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">1</text>' +
        '<circle cx="195" cy="54" r="10" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/>' +
        '<text x="195" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">2</text>' +
        '<path d="M110 54 L178 54" stroke="#7c3aed" stroke-width="2" stroke-dasharray="3 3"/>' +
        '<text x="95" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#6d28d9">had + V3</text>' +
        '<text x="195" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b45309">V2 (sonra)</text>' +
        '<text x="275" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">ŞİMDİ</text>'
    },
    {
      id: "future",
      ad: "Future (will / going to)",
      tr: "Gelecek Zaman (Anlık Karar vs Plan)",
      formul: "will + V1  /  be going to + V1",
      ornek: "I'm going to study tonight. / I'll help you!",
      ipucu: "Planlı niyet = going to; konuşma anında verilen karar/söz = will.",
      re: /\b(future|going to|will \+|will be|future continuous|future perfect)\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="120" y1="20" x2="120" y2="82" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<path d="M120 44 Q190 14 255 44" fill="none" stroke="#0f7a5a" stroke-width="3" stroke-dasharray="5 3"/>' +
        '<circle cx="262" cy="54" r="10" fill="#0f7a5a" stroke="#fff" stroke-width="2.5"/>' +
        '<rect x="198" y="6" width="124" height="20" rx="10" fill="#dcfce7"/>' +
        '<text x="260" y="20" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">will / going to</text>' +
        '<text x="120" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">ŞİMDİ</text>'
    },
    {
      id: "used-to",
      ad: "Used to (Eski Alışkanlık)",
      tr: "Eskiden Yapardım (Artık Değil)",
      formul: "used to + V1",
      ornek: "I used to live near the sea.",
      ipucu: "Geçmişte düzenli olan ama ŞİMDİ artık geçerli olmayan durum veya alışkanlık.",
      re: /\bused to\b/i,
      svg:
        '<line x1="20" y1="54" x2="340" y2="54" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<polygon points="340,54 331,49 331,59" fill="#94a3b8"/>' +
        '<line x1="210" y1="20" x2="210" y2="82" stroke="#64748b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<g fill="#f59e0b" stroke="#fff" stroke-width="2"><circle cx="60" cy="54" r="7"/><circle cx="95" cy="54" r="7"/><circle cx="130" cy="54" r="7"/><circle cx="165" cy="54" r="7"/></g>' +
        '<line x1="185" y1="36" x2="185" y2="72" stroke="#ef4444" stroke-width="3"/>' +
        '<text x="185" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#b91c1c">bitti!</text>' +
        '<text x="270" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">artık yok</text>' +
        '<text x="210" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">ŞİMDİ</text>'
    },
    {
      id: "conditional",
      ad: "Conditionals (Koşul Köprüsü)",
      tr: "Koşul → Sonuç İlişkisi",
      formul: "If + koşul, sonuç",
      ornek: "If it rains, we'll stay home. / If I had known, I would have left.",
      ipucu: "1. Tip: Gerçek olasılık · 2. Tip: Hayali şimdi · 3. Tip: Değişmez geçmiş pişmanlığı.",
      re: /\b(conditional|if clause|mixed conditional|third conditional|second conditional|had i known|but for)\b/i,
      svg:
        '<rect x="24" y="30" width="118" height="44" rx="14" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>' +
        '<text x="83" y="49" text-anchor="middle" font-size="11.5" font-weight="800" fill="#5b21b6">IF (Koşul)</text>' +
        '<text x="83" y="64" text-anchor="middle" font-size="10" fill="#6d28d9">V1 · V2 · had V3</text>' +
        '<line x1="146" y1="52" x2="205" y2="52" stroke="#5b21b6" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="215,52 201,44 201,60" fill="#5b21b6"/>' +
        '<rect x="218" y="30" width="118" height="44" rx="14" fill="#dcfce7" stroke="#059669" stroke-width="2"/>' +
        '<text x="277" y="49" text-anchor="middle" font-size="11.5" font-weight="800" fill="#047857">SONUÇ</text>' +
        '<text x="277" y="64" text-anchor="middle" font-size="10" fill="#065f46">will · would · would have</text>'
    }
  ];

  function zamanHtml(z) {
    if (!z) return "";
    return '<div class="dhg-card" style="background:var(--dhg-bg,#f8fafc);border:1px solid var(--dhg-bd,#e2e8f0);border-radius:14px;padding:12px;color:#0f172a">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">' +
        '<b style="font-size:14px;color:#312e81">' + esc(z.ad) + ' · <span style="font-weight:600;color:#475569">' + esc(z.tr) + '</span></b>' +
        '<code style="font-size:11.5px;background:#eef2ff;color:#4338ca;padding:2px 8px;border-radius:999px;font-weight:700">' + esc(z.formul) + '</code>' +
      '</div>' +
      '<svg viewBox="0 0 360 104" width="100%" style="max-width:440px;display:block;margin:4px auto" role="img" aria-label="' + esc(z.ad) + ' zaman çizelgesi">' + z.svg + '</svg>' +
      '<p style="margin:6px 0 0;font-size:12.5px;color:#334155;line-height:1.4">' + esc(z.ipucu) + '</p>' +
    '</div>';
  }

  /* ==================== 2) EDAT MEKÂN ŞEMASI ==================== */
  var EDATLAR = [
    { w: "in", tr: "içinde (kapalı alan)", ornek: "The keys are in the box.",
      svg: '<rect x="26" y="28" width="48" height="40" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><circle cx="50" cy="48" r="9" fill="#ef4444"/>' },
    { w: "on", tr: "üstünde (yüzeye temas)", ornek: "The cup is on the table.",
      svg: '<rect x="22" y="48" width="56" height="24" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><circle cx="50" cy="39" r="9" fill="#ef4444"/>' },
    { w: "at", tr: "tam noktada / konum", ornek: "Meet me at the bus stop.",
      svg: '<line x1="18" y1="62" x2="82" y2="62" stroke="#94a3b8" stroke-width="2"/><path d="M50 22 C39 22 32 30 32 40 C32 52 50 64 50 64 C50 64 68 52 68 40 C68 30 61 22 50 22Z" fill="#ef4444"/><circle cx="50" cy="39" r="6" fill="#fff"/>' },
    { w: "under", tr: "altında", ornek: "The cat is under the chair.",
      svg: '<rect x="22" y="28" width="56" height="16" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><circle cx="50" cy="58" r="9" fill="#ef4444"/>' },
    { w: "over", tr: "üzerinden / üstünde (temassız)", ornek: "The plane flew over the city.",
      svg: '<rect x="28" y="48" width="44" height="22" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><path d="M20 34 Q50 10 80 34" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/><polygon points="82,36 72,34 78,26" fill="#ef4444"/>' },
    { w: "into", tr: "içine doğru hareket", ornek: "She walked into the room.",
      svg: '<rect x="44" y="28" width="40" height="40" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><circle cx="24" cy="48" r="7" fill="#ef4444"/><line x1="31" y1="48" x2="58" y2="48" stroke="#ef4444" stroke-width="3"/><polygon points="64,48 55,42 55,54" fill="#ef4444"/>' },
    { w: "through", tr: "bir uçtan diğerine içinden", ornek: "The train went through the tunnel.",
      svg: '<rect x="30" y="26" width="40" height="44" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5" opacity=".8"/><line x1="12" y1="48" x2="80" y2="48" stroke="#ef4444" stroke-width="3" stroke-dasharray="4 3"/><polygon points="88,48 77,42 77,54" fill="#ef4444"/>' },
    { w: "between", tr: "iki şeyin arasında", ornek: "The bank is between the cafe and the post office.",
      svg: '<rect x="14" y="34" width="22" height="32" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><rect x="64" y="34" width="22" height="32" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><circle cx="50" cy="50" r="9" fill="#ef4444"/>' },
    { w: "behind", tr: "arkasında", ornek: "He parked behind the building.",
      svg: '<circle cx="38" cy="42" r="10" fill="#ef4444"/><rect x="34" y="34" width="42" height="34" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5" opacity=".92"/>' },
    { w: "beside", tr: "yanında / bitişiğinde", ornek: "Sit beside me, please.",
      svg: '<rect x="20" y="32" width="32" height="36" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><circle cx="68" cy="50" r="10" fill="#ef4444"/>' }
  ];

  function edatKarti(e) {
    return '<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1;color:#0f172a">' +
      '<svg viewBox="0 0 100 78" width="76" height="58" style="flex:none;background:#fff;border-radius:10px;border:1px solid #e2e8f0" role="img" aria-label="' + esc(e.w) + ' konumu">' + e.svg + '</svg>' +
      '<div><b style="font-size:15px;color:#1d4ed8">' + esc(e.w) + '</b> <span style="font-size:12.5px;color:#475569">· ' + esc(e.tr) + '</span>' +
      '<div style="font-size:13px;color:#0f172a;margin-top:2px">' + esc(e.ornek) + '</div></div></div>';
  }

  /* ==================== 3) SÖZDİZİMİ RENK BLOKLARI (v3 — ÇOK-TÜMCELİ + DEVRİK + GERÇEK FİİL TANIYICI) ==================== */
  var AUX = new Set("am is are was were be been being do does did have has had will would can could should must might may shall not n't don't doesn't didn't isn't aren't wasn't weren't haven't hasn't hadn't won't wouldn't can't couldn't shouldn't mustn't mightn't".split(" "));
  var BE_SET = new Set("am is are was were".split(" "));
  var SUBJ = new Set("i you he she it we they this that these those there everyone everybody someone somebody anyone anybody noone nobody everything something anything nothing".split(" "));
  var SUBJ_CONTR = new Set("i'm you're we're they're he's she's it's there's that's i've you've we've they've i'll you'll he'll she'll we'll they'll it'll i'd you'd he'd she'd we'd they'd".split(" "));
  var DET = new Set("the a an my your his her its our their this that these those some any every each many much several few both all no another other two three four five".split(" "));
  var PREP = new Set("in on at to for with from by about of into onto through over under between behind beside across along around near toward towards against without within during".split(" "));
  var CONJ = new Set("when while whereas because although though since until till unless if before after than that which who whom whose where but yet so".split(" "));
  var WH = new Set("what where when why who whom whose which how".split(" "));
  var INV_ADV = new Set("hardly scarcely barely rarely seldom never little only nowhere neither nor".split(" "));
  var ADV = new Set("not only hardly scarcely barely rarely seldom never always usually often sometimes already yet still just ever also even really very quite too almost nearly quickly slowly carefully loudly quietly happily easily suddenly finally immediately probably certainly actually however therefore meanwhile fortunately unfortunately".split(" "));
  var TIME = new Set("today yesterday tomorrow tonight now soon early late ago last next morning afternoon evening night weekend week month year days weeks months years hours minutes".split(" "));
  var NON_VERB = new Set("the a an my your his her its our their this that these those in on at to for with from by of into onto and or but if when while because although though before after since until than as bed red shed sled speed seed thing king wing spring morning evening building meeting nothing everything something anything during according harbour harbor storm boat boats weather water food italian english turkish french german spanish".split(" "));
  var COMMON_VERBS = new Set((
    "be have do say go get make know think take see come want use find give tell work call try ask need feel become leave left put mean meant keep kept let begin began begun seem help talk turn start started show shown hear heard play run ran move live believe bring brought happen write wrote written sit sat stand stood lose lost pay paid meet met include continue set learn learnt learned change lead led understand understood watch follow stop create speak spoke spoken read spend spent grow grew grown open walk win won offer remember love consider appear buy bought wait serve die send sent expect build built stay fall fell fallen cut reach kill remain suggest raise pass sell sold require report decide pull break broke broken drive drove driven eat ate eaten drink drank drunk sleep slept wake woke woken wear wore worn choose chose chosen fly flew flown swim swam swum sing sang sung throw threw thrown catch caught teach taught fight fought hold held ride rode ridden draw drew drawn rise rose risen shake shook shaken steal stole stolen tear tore torn forget forgot forgotten forgive forgave forgiven freeze froze frozen hide hid hidden bite bit bitten blow blew blown ring rang rung sink sank sunk arrive finish visit cook clean study travel rain snow enjoy prefer promise manage hope plan agree refuse afford avoid miss check lock paint fix pour chop push lift climb jump dance smile laugh cry sneeze cough shout whisper wave clap hug type sign deliver borrow lend share exchange weigh measure present negotiate vote protect count connect separate search"
  ).split(" "));

  function temiz(raw) {
    return String(raw || "").toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, "");
  }

  function fiilMi(low) {
    if (!low || low.length < 2) return false;
    if (DET.has(low) || SUBJ.has(low) || PREP.has(low) || CONJ.has(low) || AUX.has(low) || NON_VERB.has(low)) return false;
    if (COMMON_VERBS.has(low)) return true;
    /* DHFiilMotoru yüklüyse 307 fiilin tüm V1/V2/V3/-ing/-s çekimlerini tanı */
    if (global.DHFiilMotoru && DHFiilMotoru.TEMEL_FIILLER) {
      if (!fiilMi._idx) {
        var idx = new Set();
        DHFiilMotoru.TEMEL_FIILLER.forEach(function (f) {
          idx.add(f.v1); if (f.v2) idx.add(f.v2); if (f.v3) idx.add(f.v3);
          idx.add(f.v1 + "s"); idx.add(f.v1 + "es"); idx.add(f.v1 + "ing");
          if (f.v1.slice(-1) === "e") idx.add(f.v1.slice(0, -1) + "ing");
          if (/[^aeiou][aeiou][bcdfghlmnprstvwz]$/.test(f.v1)) idx.add(f.v1 + f.v1.slice(-1) + "ing");
        });
        fiilMi._idx = idx;
      }
      if (fiilMi._idx.has(low)) return true;
    }
    /* Düzenli fiil ekleri: -ed, -ing, -s/-es (kök tanınıyorsa veya tipik fiil eki) */
    if (low.length >= 4 && /ed$/.test(low) && !/(red|bed|shed|seed|speed|hundred|tired|bored|excited|interested|surprised|worried|confused|crowded|married|wicked)$/.test(low)) return true;
    if (low.length >= 5 && /ing$/.test(low) && !/(thing|morning|evening|building|meeting|wedding|ceiling|feeling|meaning|nothing|something|anything|everything|interesting|boring|exciting|amazing)$/.test(low)) return true;
    if (low.length >= 4 && /s$/.test(low) && COMMON_VERBS.has(low.slice(0, -1))) return true;
    if (low.length >= 5 && /es$/.test(low) && COMMON_VERBS.has(low.slice(0, -2))) return true;
    if (low.length >= 5 && /ies$/.test(low) && COMMON_VERBS.has(low.slice(0, -3) + "y")) return true;
    return false;
  }

  function tumceEtiketle(parca) {
    var n = parca.length;
    var lows = parca.map(temiz);
    var roller = new Array(n).fill("nesne");

    /* Yardımcı kontrolü: cümlede devrik yapı (Inversion) veya Soru var mı? */
    var ilkAux = -1;
    for (var a = 0; a < Math.min(n, 4); a++) {
      if (AUX.has(lows[a]) && lows[a] !== "not" && lows[a] !== "n't") { ilkAux = a; break; }
    }
    var devrikMi = (ilkAux === 0) ||
      (ilkAux === 1 && (INV_ADV.has(lows[0]) || WH.has(lows[0]))) ||
      (ilkAux === 2 && ((lows[0] === "not" && lows[1] === "only") || (lows[0] === "no" && lows[1] === "sooner") || (lows[0] === "only" && (TIME.has(lows[1]) || ADV.has(lows[1]) || CONJ.has(lows[1])))));

    /* Bu tümcede yardımcıdan sonra gerçek bir ana fiil var mı? (linking "is happy" vs "is running") */
    function ilerideAnaFiilVar(bas) {
      for (var k = bas; k < n; k++) {
        if (fiilMi(lows[k])) return true;
      }
      return false;
    }

    var fiilBulundu = false;
    var ozneBulundu = false;
    var yerModu = false;
    var i = 0;

    if (devrikMi) {
      /* 1) Devrik zarf / soru kelimesi (Hardly / No sooner / Not only / Where / Have...) */
      while (i < ilkAux) {
        roller[i] = "zarf";
        i++;
      }
      /* 2) Yardımcı fiil(ler) */
      var auxLinking = BE_SET.has(lows[i]) && !ilerideAnaFiilVar(i + 1);
      roller[i] = auxLinking ? "fiil" : "yard";
      if (auxLinking) fiilBulundu = true;
      i++;
      /* 3) Devrik ÖZNE öbeği (ör. "the boats", "I", "she", "my brother") — ana fiile kadar! */
      while (i < n && !fiilBulundu) {
        var lw = lows[i];
        if (AUX.has(lw)) { roller[i] = "yard"; i++; continue; }
        if (ADV.has(lw) && ozneBulundu) { roller[i] = "zarf"; i++; continue; }
        if (fiilMi(lw) && ozneBulundu) {
          roller[i] = "fiil";
          fiilBulundu = true;
          i++;
          break;
        }
        roller[i] = "ozne";
        if (!DET.has(lw)) ozneBulundu = true;
        i++;
      }
    } else {
      /* Başta zaman/cümle zarfı varsa (Yesterday, / Actually, / Usually,) */
      while (i < n - 1 && (TIME.has(lows[i]) || ADV.has(lows[i])) && /,$/.test(parca[i])) {
        roller[i] = TIME.has(lows[i]) ? "yer" : "zarf";
        i++;
      }
      /* Emir kipi kontrolü: doğrudan fiille başlıyorsa (Open the door / Don't touch...) */
      if (i < n && fiilMi(lows[i]) && !DET.has(lows[i]) && !SUBJ.has(lows[i]) && !SUBJ_CONTR.has(lows[i])) {
        roller[i] = "fiil";
        fiilBulundu = true;
        i++;
      }
      /* Standart SVO: ÖZNE öbeğini topla → Yardımcı → Ana Fiil */
      while (i < n && !fiilBulundu) {
        var w = lows[i];
        if (SUBJ_CONTR.has(w)) {
          roller[i] = "ozne";
          ozneBulundu = true;
          i++;
          continue;
        }
        if (AUX.has(w)) {
          if (BE_SET.has(w) && !ilerideAnaFiilVar(i + 1)) {
            roller[i] = "fiil";
            fiilBulundu = true;
          } else {
            roller[i] = "yard";
          }
          i++;
          continue;
        }
        if (ADV.has(w) && ozneBulundu) {
          roller[i] = "zarf";
          i++;
          continue;
        }
        if (fiilMi(w) && ozneBulundu) {
          roller[i] = "fiil";
          fiilBulundu = true;
          i++;
          break;
        }
        roller[i] = "ozne";
        if (!DET.has(w)) ozneBulundu = true;
        i++;
      }
    }

    /* Ana fiilden sonrası: mastar ("to cook"), fiil edatı ("sat down"), nesne, yer/zaman, zarf */
    while (i < n) {
      var wl = lows[i];
      /* "learning to cook" / "going to study" / "decided to swim" -> "to + fiil" = Fiil zinciri */
      if (wl === "to" && i + 1 < n && fiilMi(lows[i + 1]) && !yerModu) {
        roller[i] = "fiil";
        roller[i + 1] = "fiil";
        i += 2;
        continue;
      }
      /* Öbek fiil parçacığı: fiilden hemen sonra up/down/out/off/away/back/over/in/on */
      if (i > 0 && roller[i - 1] === "fiil" && /^(up|down|out|off|away|back|over|in|on)$/.test(wl) && (i + 1 >= n || DET.has(lows[i + 1]) || PREP.has(lows[i + 1]) || TIME.has(lows[i + 1]))) {
        roller[i] = "fiil";
        i++;
        continue;
      }
      if (PREP.has(wl)) {
        yerModu = true;
        roller[i] = "yer";
        i++;
        continue;
      }
      if (TIME.has(wl)) {
        roller[i] = "yer";
        i++;
        continue;
      }
      if (ADV.has(wl) && !yerModu) {
        roller[i] = "zarf";
        i++;
        continue;
      }
      roller[i] = yerModu ? "yer" : "nesne";
      i++;
    }

    return parca.map(function (raw, idx) { return { raw: raw, rol: roller[idx] }; });
  }

  function sozdizimiAnaliz(en) {
    var ws = String(en || "").trim().split(/\s+/).filter(Boolean);
    if (ws.length < 3 || ws.length > 28) return [];
    var out = [];
    var buf = [];

    function bosalt() {
      if (!buf.length) return;
      out = out.concat(tumceEtiketle(buf));
      buf = [];
    }

    function ilerideFiilVar(bas) {
      for (var k = bas; k < ws.length; k++) {
        var lk = temiz(ws[k]);
        if (fiilMi(lk) || AUX.has(lk)) return true;
      }
      return false;
    }

    for (var i = 0; i < ws.length; i++) {
      var raw = ws[i], low = temiz(raw);
      /* Başta veya virgülden hemen sonra gelen bağlaç (If / Although / but / so...) */
      if (buf.length === 0 && CONJ.has(low) && !WH.has(low) && low !== "that") {
        out.push({ raw: raw, rol: "baglac" });
        continue;
      }
      /* Tümce ortasında bağlaç: when, while, because, although, if, before, after, than, but, so... */
      var baglacBol = false;
      if (buf.length >= 2 && CONJ.has(low)) {
        if (low === "that") {
          /* "buy that blue jacket" (işaret sıfatı) vs "know that she left" (bağlaç): ileride fiil varsa bağlaç! */
          baglacBol = ilerideFiilVar(i + 1);
        } else if (low === "before" || low === "after" || low === "since" || low === "until") {
          baglacBol = (i + 2 < ws.length) && (SUBJ.has(temiz(ws[i + 1])) || SUBJ_CONTR.has(temiz(ws[i + 1])) || DET.has(temiz(ws[i + 1])));
        } else {
          baglacBol = true;
        }
      }
      /* "and" / "or" sadece arkasından yeni özne geliyorsa tümce böler */
      if (buf.length >= 2 && (low === "and" || low === "or") && i + 2 < ws.length && (SUBJ.has(temiz(ws[i + 1])) || SUBJ_CONTR.has(temiz(ws[i + 1])))) {
        baglacBol = true;
      }
      if (baglacBol) {
        bosalt();
        out.push({ raw: raw, rol: "baglac" });
        continue;
      }
      buf.push(raw);
      /* Virgül sonrası yeni tümce başlıyorsa (ör. "If it rains tomorrow, we will stay...") böl */
      if (/,$/.test(raw) && buf.length >= 2 && i + 2 < ws.length) {
        var nx = temiz(ws[i + 1]);
        if (SUBJ.has(nx) || SUBJ_CONTR.has(nx) || DET.has(nx) || CONJ.has(nx)) {
          bosalt();
        }
      }
    }
    bosalt();
    return out;
  }

  function sozdizimiBloklari(en) {
    var sonuc = sozdizimiAnaliz(en);
    if (!sonuc.length) return "";
    var rolRenk = {
      ozne:   { ad: "Özne",      bg: "#dbeafe", fg: "#1e40af", bd: "#93c5fd" },
      yard:   { ad: "Yardımcı",  bg: "#ede9fe", fg: "#5b21b6", bd: "#c4b5fd" },
      fiil:   { ad: "Fiil",      bg: "#ffe4e6", fg: "#9f1239", bd: "#fda4af" },
      nesne:  { ad: "Nesne",     bg: "#dcfce7", fg: "#166534", bd: "#86efac" },
      yer:    { ad: "Yer/Zaman", bg: "#ffedd5", fg: "#9a3412", bd: "#fdba74" },
      baglac: { ad: "Bağlaç",    bg: "#fef3c7", fg: "#92400e", bd: "#fcd34d" },
      zarf:   { ad: "Zarf/Soru", bg: "#cffafe", fg: "#155e75", bd: "#67e8f9" }
    };
    var chips = sonuc.map(function (it) {
      var r = rolRenk[it.rol] || rolRenk.nesne;
      return '<span style="display:inline-flex;flex-direction:column;align-items:center;padding:4px 8px;border-radius:9px;background:' + r.bg + ';border:1px solid ' + r.bd + ';color:' + r.fg + '">' +
        '<b style="font-size:13.5px;line-height:1.2">' + esc(it.raw) + '</b>' +
        '<small style="font-size:9.5px;font-weight:700;opacity:.9">' + r.ad + '</small></span>';
    }).join("");
    return '<div style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0">' + chips + '</div>';
  }

  /* ==================== 4) AĞIZ & DİL KONUMU (TELAFFUZ SVG) ==================== */
  var SESLER = {
    th: {
      kod: "/θ/ · /ð/",
      baslik: "Peltek TH (think · three · this)",
      ipucu: "Dil ucu üst ve alt ön dişlerin ARASINA hafifçe değip hava sürtünerek çıkar.",
      renk: "#7c3aed",
      dil: "M 24 80 Q 48 56 76 58 Q 92 59 102 53 Q 92 67 74 72 Q 50 78 26 88 Z",
      dudakUst: "M 92 38 Q 108 38 110 47",
      dudakAlt: "M 92 66 Q 108 66 110 57",
      hava: '<path d="M104 52 L126 52" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="3 2"/><polygon points="131,52 123,48 123,56" fill="#7c3aed"/>'
    },
    w: {
      kod: "/w/",
      baslik: "Yuvarlak Dudak W (wine · west · water)",
      ipucu: "Dudaklar öpücük gibi İLERİ yuvarlanır; dişler alt dudağa ASLA değmez!",
      renk: "#0284c7",
      dil: "M 24 82 Q 44 64 62 66 Q 76 68 86 72 Q 70 80 48 86 Z",
      dudakUst: "M 92 36 Q 116 34 118 48",
      dudakAlt: "M 92 68 Q 116 70 118 56",
      hava: '<circle cx="117" cy="52" r="5" fill="none" stroke="#0284c7" stroke-width="2.5"/><text x="120" y="34" font-size="9" font-weight="800" fill="#0284c7">yuvarlak</text>'
    },
    v: {
      kod: "/v/ · /f/",
      baslik: "Diş-Dudak V (vine · vest · very)",
      ipucu: "Üst ön dişler alt dudağın İÇ kenarına hafifçe temas eder ve hava titreşir.",
      renk: "#059669",
      dil: "M 24 82 Q 52 72 78 72 Q 86 72 88 76 Q 70 84 40 88 Z",
      dudakUst: "M 90 36 Q 106 38 107 47",
      dudakAlt: "M 88 67 Q 99 63 97 53",
      hava: '<circle cx="96" cy="52" r="4" fill="#ef4444"/><text x="104" y="68" font-size="9" font-weight="800" fill="#b91c1c">diş=dudak</text>'
    },
    i_uzun: {
      kod: "/iː/",
      baslik: "Uzun Gergin İ (sheep · leave · feel)",
      ipucu: "Dil damağa ÇOK yakın ve önde; dudaklar hafif gülümser gibi yana gerilir, ses uzar.",
      renk: "#db2777",
      dil: "M 24 78 Q 52 38 82 46 Q 90 48 88 58 Q 70 72 28 86 Z",
      dudakUst: "M 92 38 Q 106 40 107 47",
      dudakAlt: "M 92 64 Q 106 62 107 55",
      hava: '<path d="M110 51 L130 51" stroke="#db2777" stroke-width="3"/><text x="112" y="42" font-size="9" font-weight="800" fill="#be185d">uzun</text>'
    },
    i_kisa: {
      kod: "/ɪ/",
      baslik: "Kısa Gevşek I-İ (ship · live · fill)",
      ipucu: "Dil daha aşağıda ve gevşek; çene biraz açılır, ses çok KISA kesilir.",
      renk: "#ea580c",
      dil: "M 24 80 Q 52 54 78 58 Q 88 60 85 68 Q 66 78 28 88 Z",
      dudakUst: "M 92 38 Q 106 41 107 48",
      dudakAlt: "M 92 68 Q 106 66 107 58",
      hava: '<path d="M110 53 L120 53" stroke="#ea580c" stroke-width="3"/><text x="110" y="43" font-size="9" font-weight="800" fill="#c2410c">kısa</text>'
    },
    ae: {
      kod: "/æ/ vs /ɛ/",
      baslik: "Geniş Açık Æ (bad · cat · map)",
      ipucu: "Çene belirgin biçimde AŞAĞI düşer, dil düz ve alçaktadır ('bed'e göre çok daha açık!).",
      renk: "#d97706",
      dil: "M 24 84 Q 54 72 82 72 Q 90 72 86 78 Q 64 88 28 90 Z",
      dudakUst: "M 92 34 Q 106 38 107 46",
      dudakAlt: "M 92 78 Q 108 74 109 64",
      hava: '<path d="M117 44 L117 68" stroke="#d97706" stroke-width="2.5"/><polygon points="117,73 113,65 121,65" fill="#d97706"/><text x="122" y="59" font-size="8.5" font-weight="800" fill="#b45309">açık</text>'
    }
  };

  function agizHtml(key) {
    var s = SESLER[key];
    if (!s) return "";
    return '<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid #e2e8f0;color:#0f172a">' +
      '<svg viewBox="0 0 144 98" width="112" height="76" style="flex:none;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0" role="img" aria-label="' + esc(s.baslik) + '">' +
        /* Baş / damak silueti */
        '<path d="M16 14 L82 14 Q96 14 96 34 L94 42" fill="none" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<path d="M22 30 Q62 18 90 36" fill="none" stroke="#cbd5e1" stroke-width="3"/>' +
        /* Üst ve alt dişler */
        '<rect x="89" y="39" width="7" height="10" rx="2" fill="#fff" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="89" y="56" width="7" height="9" rx="2" fill="#fff" stroke="#64748b" stroke-width="1.5"/>' +
        /* Dil */
        '<path d="' + s.dil + '" fill="' + s.renk + '" opacity=".78"/>' +
        /* Dudaklar */
        '<path d="' + s.dudakUst + '" fill="none" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="' + s.dudakAlt + '" fill="none" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>' +
        s.hava +
        '<text x="12" y="92" font-size="11" font-weight="800" fill="' + s.renk + '">' + esc(s.kod) + '</text>' +
      '</svg>' +
      '<div style="min-width:0"><b style="font-size:13.5px;color:' + s.renk + ';display:block">' + esc(s.baslik) + '</b>' +
      '<small style="font-size:12.5px;color:#334155;line-height:1.35;display:block;margin-top:2px">' + esc(s.ipucu) + '</small></div></div>';
  }

  function fonetikCiftDiyagram(grup) {
    var g = String(grup || "");
    if (/θ/.test(g)) return agizHtml("th");
    if (/w/i.test(g) && /v/i.test(g)) return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin:8px 0">' + agizHtml("w") + agizHtml("v") + '</div>';
    if (/iː/.test(g) || /ɪ/.test(g)) return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin:8px 0">' + agizHtml("i_uzun") + agizHtml("i_kisa") + '</div>';
    if (/æ/.test(g)) return agizHtml("ae");
    if (/vurg/i.test(g)) {
      return '<div style="padding:10px 14px;border-radius:12px;background:#fff;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:center;gap:18px;margin:8px 0;color:#0f172a">' +
        '<div style="text-align:center"><small style="color:#64748b;font-weight:700;display:block">İSİM</small><span style="display:inline-flex;align-items:flex-end;gap:4px;margin-top:4px"><i style="width:26px;height:26px;border-radius:50%;background:#5b3fd6;display:block"></i><i style="width:14px;height:14px;border-radius:50%;background:#cbd5e1;display:block"></i></span><b style="display:block;font-size:12px;margin-top:3px">PRE-sent</b></div>' +
        '<span style="font-size:20px;color:#94a3b8">↔</span>' +
        '<div style="text-align:center"><small style="color:#64748b;font-weight:700;display:block">FİİL</small><span style="display:inline-flex;align-items:flex-end;gap:4px;margin-top:4px"><i style="width:14px;height:14px;border-radius:50%;background:#cbd5e1;display:block"></i><i style="width:26px;height:26px;border-radius:50%;background:#0f7a5a;display:block"></i></span><b style="display:block;font-size:12px;margin-top:3px">pre-SENT</b></div></div>';
    }
    return "";
  }

  /* ==================== 5) ZİHİN HARİTASI SVG & RESMİYET TERMOMETRESİ ==================== */
  function zihinHaritasi(aile) {
    if (!aile) return "";
    var dallar = [
      { etiket: "FİİL", val: aile.v, x: 76, y: 40, c: "#2563eb", bg: "#dbeafe" },
      { etiket: "İSİM", val: aile.n, x: 284, y: 40, c: "#059669", bg: "#dcfce7" },
      { etiket: "SIFAT", val: aile.adj, x: 76, y: 152, c: "#7c3aed", bg: "#ede9fe" },
      { etiket: "ZARF", val: aile.adv, x: 284, y: 152, c: "#d97706", bg: "#fef3c7" }
    ];
    return '<svg viewBox="0 0 360 192" width="100%" style="max-width:460px;display:block;margin:8px auto" role="img" aria-label="' + esc(aile.kok) + ' kelime ailesi zihin haritası">' +
      dallar.map(function (d) {
        return '<path d="M180 96 Q' + ((180 + d.x) / 2) + ' ' + d.y + ' ' + d.x + ' ' + d.y + '" fill="none" stroke="' + d.c + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>';
      }).join("") +
      dallar.map(function (d) {
        var g = d.val && d.val !== "—";
        return '<g class="dhg-node" data-say-node="' + (g ? esc(d.val) : "") + '" style="cursor:' + (g ? "pointer" : "default") + '">' +
          '<rect x="' + (d.x - 62) + '" y="' + (d.y - 24) + '" width="124" height="48" rx="14" fill="' + d.bg + '" stroke="' + d.c + '" stroke-width="2"/>' +
          '<text x="' + d.x + '" y="' + (d.y - 6) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="' + d.c + '">' + d.etiket + '</text>' +
          '<text x="' + d.x + '" y="' + (d.y + 12) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">' + esc(d.val || "—") + '</text>' +
        '</g>';
      }).join("") +
      '<circle cx="180" cy="96" r="38" fill="#1e293b" stroke="#fff" stroke-width="3"/>' +
      '<text x="180" y="93" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">' + esc(String(aile.kok || "").toUpperCase()) + '</text>' +
      '<text x="180" y="109" text-anchor="middle" font-size="9.5" font-weight="600" fill="#cbd5e1">' + esc(String(aile.tr || "").slice(0, 14)) + '</text>' +
    '</svg>';
  }

  function resmiyetOlcegi(r) {
    if (!r) return "";
    return '<div style="margin-top:8px">' +
      '<div style="height:8px;border-radius:999px;background:linear-gradient(90deg,#10b981 0%,#3b82f6 50%,#7c3aed 100%);margin-bottom:6px;position:relative">' +
        '<span style="position:absolute;left:10%;top:-3px;width:14px;height:14px;border-radius:50%;background:#10b981;border:2px solid #fff"></span>' +
        '<span style="position:absolute;left:48%;top:-3px;width:14px;height:14px;border-radius:50%;background:#3b82f6;border:2px solid #fff"></span>' +
        '<span style="position:absolute;left:86%;top:-3px;width:14px;height:14px;border-radius:50%;background:#7c3aed;border:2px solid #fff"></span>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11.5px;text-align:center">' +
        '<div style="color:#047857"><b>Günlük</b><br>' + esc(r.gunluk) + '</div>' +
        '<div style="color:#1d4ed8"><b>Nötr</b><br>' + esc(r.notr) + '</div>' +
        '<div style="color:#6d28d9"><b>Resmi</b><br>' + esc(r.resmi) + '</div>' +
      '</div></div>';
  }

  /* ==================== 6) ÜNİTE TEMATİK İKONLARI ==================== */
  var IKON_KURALLARI = [
    [/selam|greeting|daily expression|günlük ifade|tanış/i, "#8b5cf6", "👋"],
    [/zaman|saat|tarih|time|date|number|sayı/i, "#0ea5e9", "🕒"],
    [/havaliman|uçuş|airport|flight/i, "#2563eb", "✈️"],
    [/otel|konakla|hotel/i, "#0d9488", "🏨"],
    [/restoran|yemek|yiyecek|içecek|kafe|food|restaurant|cafe|order/i, "#ea580c", "🍽️"],
    [/doktor|sağlık|hastane|ilaç|doctor|health|medical/i, "#e11d48", "🩺"],
    [/alışveriş|fiyat|mağaza|shopping|store/i, "#db2777", "🛍️"],
    [/hava|mevsim|weather|season/i, "#0284c7", "⛅"],
    [/seyahat|yol|yön|ulaşım|travel|direction|transport/i, "#16a34a", "🧭"],
    [/ev|oda|aile|eşya|family|home|house|room/i, "#d97706", "🏠"],
    [/iş|kariyer|ofis|toplantı|e-posta|proje|müzakere|lider|work|job|office|meeting|email|business|strategy/i, "#334155", "💼"],
    [/telefon|call|phone/i, "#0891b2", "📞"],
    [/hobi|spor|film|kitap|hobby|sport|movie|book|leisure/i, "#7c3aed", "🎬"],
    [/hata|sorun|problem|mistake|error|fix/i, "#b91c1c", "🔧"],
    [/akademik|bilim|argüman|eleştir|academic|science|essay|research|debate|evidence/i, "#4338ca", "🎓"],
    [/edat|preposition|place|mekân|konum/i, "#0f766e", "📍"],
    [/koşul|conditional|if /i, "#6d28d9", "🔀"],
    [/pasif|edilgen|passive/i, "#475569", "🔄"],
    [/aktar|reported|soru|question|indirect/i, "#0369a1", "💬"],
    [/kelime|eşdizim|phrasal|collocation|idiom|vocabulary/i, "#059669", "🧩"],
    [/geçmiş|past|anılar/i, "#dc2626", "⏪"],
    [/gelecek|future|plan/i, "#15803d", "⏩"],
    [/şimdi|present|continuous|habit|rutin|routine/i, "#4f46e5", "⚡"],
    [/duygu|sev|feeling|like|wish|dilek/i, "#ec4899", "❤️"],
    [/mod|modal|must|should|can|could|advice|obligation/i, "#ca8a04", "⚖️"]
  ];

  function uniteIkon(b) {
    var metin = (typeof b === "string" ? b : ((b && b.tr) || "") + " " + ((b && b.en) || ""));
    for (var i = 0; i < IKON_KURALLARI.length; i++) {
      if (IKON_KURALLARI[i][0].test(metin)) {
        return { renk: IKON_KURALLARI[i][1], emoji: IKON_KURALLARI[i][2] };
      }
    }
    return { renk: "#5b3fd6", emoji: "📘" };
  }

  /* ==================== 7) ÇİZGİ ROMAN AVATAR & SAHNE EŞLEŞTİRME ==================== */
  function avatarFor(rol) {
    var s = String(rol || "").toLowerCase();
    if (/hava|uçuş|airport|flight|pilot|check-in/.test(s)) return "./assets/avatars_v3/airport/idle.webp";
    if (/doktor|sağlık|doctor|hekim|nurse|ecz/.test(s)) return "./assets/avatars_v3/doctor/idle.webp";
    if (/otel|resepsiyon|hotel|room/.test(s)) return "./assets/avatars_v3/hotel/idle.webp";
    if (/restoran|garson|kafe|cafe|waiter|barista|food|yemek/.test(s)) return "./assets/avatars_v3/restaurant/idle.webp";
    if (/müdür|yönet|cfo|işe alım|iş|meeting|interview|office|mert|can|emre|alex|mark|david/.test(s)) return "./assets/avatars_v3/teacher1/idle.webp";
    if (/elif|zeynep|ayşe|selin|sara|emma|lisa|anna|claire/.test(s)) return "./assets/avatars_v3/teacher2/idle.webp";
    return "./assets/avatars_v3/teacher/idle.webp";
  }

  function sahneFor(metin) {
    var s = String(metin || "").toLowerCase();
    if (/havaliman|uçuş|airport|flight|passport|luggage|bagaj|bilet/.test(s)) return { tip: "svg", id: "havalimani" };
    if (/doktor|sağlık|doctor|hospital|headache|medicine|ilaç|hasta/.test(s)) return { tip: "svg", id: "doktor" };
    if (/otel|hotel|oda|resepsiyon|room|key card|check-in/.test(s)) return { tip: "svg", id: "otel" };
    if (/ofis|toplantı|iş|proje|müdür|office|meeting|email|interview|report|strategy|board/.test(s)) return { tip: "svg", id: "ofis" };
    if (/mutfak|yemek|pişir|kitchen|cook|breakfast|dinner|fridge/.test(s)) return { tip: "svg", id: "mutfak" };
    if (/kafe|kahve|restoran|sipariş|cafe|coffee|restaurant|croissant|tea/.test(s)) return { tip: "svg", id: "kafe" };
    if (/kütüphane|kitap|okul|ders|library|book|study|read/.test(s)) return { tip: "img", src: "./assets/ortam/kutuphane/plaka.jpg", ad: "Kütüphane" };
    return { tip: "img", src: "./assets/ortam/bogaz/plaka.jpg", ad: "İstanbul Boğazı" };
  }

  /* Cümle için otomatik en uygun görsel gramer kartı (ders.js notKutu'da kullanılır) */
  function gramerDiyagram(s) {
    if (!s) return "";
    var birlesik = [s.grammar || "", s.pattern || "", s.en || ""].join(" ");
    for (var i = 0; i < ZAMANLAR.length; i++) {
      if (ZAMANLAR[i].re.test(birlesik)) return zamanHtml(ZAMANLAR[i]);
    }
    var mEdat = /\b(between|through|into|behind|beside|under|over)\b/i.exec(s.en || "");
    if (mEdat) {
      var e = EDATLAR.find(function (x) { return x.w === mEdat[1].toLowerCase(); });
      if (e) return edatKarti(e);
    }
    return "";
  }

  /* ==================== 8) CÜMLE MELODİSİ & TONLAMA EĞRİSİ ==================== */
  var FONK_K = new Set("a an the to of in on at for with from by about into and or but so if is am are was were be been do does did have has had will would can could should i you he she it we they my your his her our their this that".split(" "));
  function tonlamaEgrisi(en) {
    var metin = String(en || "").trim();
    var ws = metin.split(/\s+/).filter(Boolean);
    if (ws.length < 2 || ws.length > 16) return "";
    var soru = /\?$/.test(metin);
    var whSoru = soru && /^(what|where|when|why|who|whom|whose|which|how)\b/i.test(metin);
    var yukselen = soru && !whSoru;
    var kural = yukselen
      ? "Evet/Hayır sorusu: sonda ses YÜKSELİR ↗"
      : whSoru
        ? "Wh- sorusu (What/Where/How): sonda ses DÜŞER ↘"
        : "Düz cümle: içerik kelimeleri vurgulu, sonda ses DÜŞER ↘";

    var W = Math.max(320, ws.length * 64), H = 96;
    var pts = ws.map(function (raw, i) {
      var low = raw.toLowerCase().replace(/[^a-z']/g, "");
      var vurgulu = !FONK_K.has(low) && low.length >= 2;
      var x = Math.round(32 + (i * (W - 64)) / Math.max(1, ws.length - 1));
      var y = vurgulu ? 32 : 52;
      if (i === ws.length - 1) y = yukselen ? 18 : 66;
      else if (i === ws.length - 2 && vurgulu) y = yukselen ? 42 : 26;
      return { x: x, y: y, w: raw, vurgulu: vurgulu };
    });
    var d = "M" + pts[0].x + " " + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var mx = Math.round((pts[i - 1].x + pts[i].x) / 2);
      d += " C" + mx + " " + pts[i - 1].y + "," + mx + " " + pts[i].y + "," + pts[i].x + " " + pts[i].y;
    }
    var sonOk = yukselen
      ? '<text x="' + (W - 14) + '" y="22" font-size="16" font-weight="800" fill="#10b981">↗</text>'
      : '<text x="' + (W - 14) + '" y="70" font-size="16" font-weight="800" fill="#6366f1">↘</text>';

    return '<div style="padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;color:#0f172a;overflow-x:auto">' +
      '<div style="font-size:11.5px;font-weight:800;color:' + (yukselen ? "#047857" : "#4338ca") + ';margin-bottom:4px">🎵 ' + esc(kural) + '</div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="min-width:' + Math.min(W, 300) + 'px;max-height:96px;display:block" role="img" aria-label="Tonlama eğrisi">' +
        '<path d="' + d + '" fill="none" stroke="' + (yukselen ? "#10b981" : "#6366f1") + '" stroke-width="3" stroke-linecap="round"/>' +
        pts.map(function (p) {
          return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (p.vurgulu ? 7 : 4) + '" fill="' + (p.vurgulu ? "#5b3fd6" : "#94a3b8") + '" stroke="#fff" stroke-width="2"/>' +
            '<text x="' + p.x + '" y="88" text-anchor="middle" font-size="' + (p.vurgulu ? 12 : 10.5) + '" font-weight="' + (p.vurgulu ? 800 : 500) + '" fill="' + (p.vurgulu ? "#0f172a" : "#64748b") + '">' + esc(p.w) + '</text>';
        }).join("") +
        sonOk +
      '</svg></div>';
  }

  /* ==================== 9) SÜRÜKLE-BIRAK EDAT LABORATUVARI ==================== */
  var EDAT_GOREVLER = [
    { id: "on", en: "Put the ball ON the table.", tr: "Topu masanın ÜSTÜNE koy.", x: 165, y: 122, r: 44 },
    { id: "under", en: "Put the ball UNDER the table.", tr: "Topu masanın ALTINA koy.", x: 165, y: 205, r: 46 },
    { id: "over", en: "Hold the ball OVER the table.", tr: "Topu masanın ÜZERİNDE (temassız) tut.", x: 165, y: 58, r: 44 },
    { id: "in", en: "Put the ball IN the blue box.", tr: "Topu mavi kutunun İÇİNE koy.", x: 355, y: 175, r: 42 },
    { id: "between", en: "Put the ball BETWEEN the two boxes.", tr: "Topu iki kutunun ARASINA koy.", x: 432, y: 182, r: 38 },
    { id: "beside", en: "Put the ball BESIDE the green box.", tr: "Topu yeşil kutunun YANINA (sağına) koy.", x: 562, y: 186, r: 44 },
    { id: "behind", en: "Put the ball BEHIND the blue box.", tr: "Topu mavi kutunun ARKASINA (üst kenarına) koy.", x: 355, y: 118, r: 40 }
  ];

  function edatSurukleKur(kap, konusFn) {
    if (!kap) return;
    var idx = 0, skor = 0;
    function ciz() {
      var g = EDAT_GOREVLER[idx % EDAT_GOREVLER.length];
      kap.innerHTML =
        '<div style="padding:14px;border-radius:16px;background:#f8fafc;border:1px solid #cbd5e1;color:#0f172a">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
            '<div><b style="font-size:17px;color:#312e81">🎯 ' + esc(g.en) + '</b><div style="font-size:13px;color:#475569">' + esc(g.tr) + ' · Skor: ' + skor + '</div></div>' +
            '<div style="display:flex;gap:6px"><button type="button" class="pl-btn sec" id="edSes" style="padding:6px 10px;font-size:12.5px">🔊 Dinle</button><button type="button" class="pl-btn ghost" id="edAtla" style="padding:6px 10px;font-size:12.5px">Sonraki →</button></div>' +
          '</div>' +
          '<svg id="edSvg" viewBox="0 0 620 260" width="100%" style="background:linear-gradient(180deg,#e0f2fe 0%,#f8fafc 74%,#e2d2b8 74%);border-radius:14px;border:1px solid #cbd5e1;touch-action:none;user-select:none;display:block">' +
            /* Masa */
            '<rect x="92" y="138" width="146" height="16" rx="5" fill="#b45309" stroke="#78350f" stroke-width="2"/>' +
            '<rect x="106" y="154" width="12" height="72" fill="#78350f"/><rect x="212" y="154" width="12" height="72" fill="#78350f"/>' +
            '<text x="165" y="150" text-anchor="middle" font-size="10" font-weight="800" fill="#fef3c7">TABLE</text>' +
            /* Mavi kutu (içi açık) */
            '<rect x="315" y="142" width="80" height="82" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>' +
            '<text x="355" y="214" text-anchor="middle" font-size="10" font-weight="800" fill="#1d4ed8">BLUE BOX</text>' +
            /* Yeşil kutu */
            '<rect x="468" y="142" width="68" height="82" rx="8" fill="#dcfce7" stroke="#059669" stroke-width="3"/>' +
            '<text x="502" y="214" text-anchor="middle" font-size="10" font-weight="800" fill="#047857">GREEN</text>' +
            /* İpucu hedefleri (dokunarak da yerleştirebilmek için) */
            EDAT_GOREVLER.map(function (z) {
              return '<circle class="ed-zone" data-zid="' + z.id + '" cx="' + z.x + '" cy="' + z.y + '" r="22" fill="rgba(99,102,241,0.10)" stroke="rgba(99,102,241,0.35)" stroke-width="1.5" stroke-dasharray="4 3" style="cursor:pointer"/>';
            }).join("") +
            /* Sürüklenebilir kırmızı top */
            '<g id="edTop" transform="translate(52,58)" style="cursor:grab">' +
              '<circle r="21" fill="#ef4444" stroke="#fff" stroke-width="3"/>' +
              '<circle cx="-6" cy="-6" r="5" fill="#fca5a5" opacity=".8"/>' +
            '</g>' +
          '</svg>' +
          '<p id="edMsg" style="margin:8px 0 0;font-size:13.5px;font-weight:700;color:#475569">Kırmızı topu sürükle ve doğru yere bırak (veya kesikli hedef noktasına dokun).</p>' +
        '</div>';

      var svg = kap.querySelector("#edSvg"), top = kap.querySelector("#edTop"), msg = kap.querySelector("#edMsg");
      var bx = 52, by = 58, suruk = false;
      function pos(ev) {
        var r = svg.getBoundingClientRect();
        return { x: (ev.clientX - r.left) * 620 / r.width, y: (ev.clientY - r.top) * 260 / r.height };
      }
      function koy(x, y) {
        bx = Math.max(24, Math.min(596, x));
        by = Math.max(24, Math.min(236, y));
        top.setAttribute("transform", "translate(" + Math.round(bx) + "," + Math.round(by) + ")");
      }
      function kontrol(x, y) {
        var dist = Math.hypot(x - g.x, y - g.y);
        if (dist <= g.r + 12) {
          koy(g.x, g.y);
          skor++;
          msg.style.color = "#15803d";
          msg.textContent = "✓ Harika! " + g.en;
          if (global.DHTema) global.DHTema.ses("dogru");
          if (konusFn) konusFn("Great! The ball is " + g.id + (g.id === "between" ? " the boxes." : g.id === "in" || g.id === "behind" ? " the blue box." : g.id === "beside" ? " the green box." : " the table."), 0.96);
          setTimeout(function () { idx++; ciz(); }, 1350);
        } else {
          var yakin = EDAT_GOREVLER.slice().sort(function (a, b) { return Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y); })[0];
          msg.style.color = "#b91c1c";
          msg.textContent = "✗ Burası '" + yakin.id.toUpperCase() + "' konumu — tekrar dene: " + g.tr;
          if (global.DHTema) global.DHTema.ses("yanlis");
        }
      }

      top.addEventListener("pointerdown", function (ev) {
        suruk = true;
        top.style.cursor = "grabbing";
        try { top.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      svg.addEventListener("pointermove", function (ev) {
        if (!suruk) return;
        var p = pos(ev);
        koy(p.x, p.y);
      });
      svg.addEventListener("pointerup", function (ev) {
        if (!suruk) return;
        suruk = false;
        top.style.cursor = "grab";
        var p = pos(ev);
        kontrol(p.x, p.y);
      });
      kap.querySelectorAll(".ed-zone").forEach(function (z) {
        z.addEventListener("click", function () {
          var zObj = EDAT_GOREVLER.find(function (o) { return o.id === z.getAttribute("data-zid"); });
          if (zObj) { koy(zObj.x, zObj.y); kontrol(zObj.x, zObj.y); }
        });
      });
      kap.querySelector("#edSes").onclick = function () { if (konusFn) konusFn(g.en, 0.94); };
      kap.querySelector("#edAtla").onclick = function () { idx++; ciz(); };
      if (konusFn) konusFn(g.en, 0.95);
    }
    ciz();
  }

  /* ==================== 10) İNTERAKTİF 4 PANELLİ ÇİZGİ ROMAN DİYALOGLARI ==================== */
  var CIZGI_ROMANLAR = [
    {
      id: "cr-kafe", ad: "Kafede Yanlış Sipariş", sv: "A2–B1", sahne: "kafe", karakter: "Barista Deniz",
      kareler: [
        { ifade: "base", soz: "Here you go—one large iced mocha with whipped cream!", tr: "Buyurun—kremalı büyük bir buzlu moka!",
          sec: [
            { en: "Excuse me, I actually ordered a hot americano.", ok: true, tepki: "Oh, I'm so sorry! Let me make a fresh hot americano right away." },
            { en: "Give me coffee hot now.", ok: false, tepki: "Uh, sure… A politer way is 'Excuse me, I ordered a hot americano.'" }
          ] },
        { ifade: "anlayisli-kirp", soz: "Would you like oat milk or regular milk on the side?", tr: "Yanında yulaf sütü mü normal süt mü istersiniz?",
          sec: [
            { en: "No milk, thanks—I drink it black.", ok: true, tepki: "Got it! One black americano coming right up." },
            { en: "I am not want milk.", ok: false, tepki: "Remember: 'I don't want milk' (not 'I am not want')." }
          ] },
        { ifade: "dinleyen-kirp", soz: "Since I mixed up your order, would you like a croissant on the house?", tr: "Siparişinizi karıştırdığım için ikramımız olarak bir kruvasan ister misiniz?",
          sec: [
            { en: "That's really kind of you—yes, please!", ok: true, tepki: "My pleasure! Enjoy your coffee and warm croissant." },
            { en: "Free bread yes.", ok: false, tepki: "More natural: 'That's very kind of you—yes, please!'" }
          ] },
        { ifade: "base", soz: "Everything looks good? Let me know if you need the Wi-Fi password!", tr: "Her şey yolunda mı? Wi-Fi şifresi gerekirse haber verin!",
          sec: [
            { en: "Thanks so much! Could I have the password, actually?", ok: true, tepki: "Of course! It's written on your receipt. Have a wonderful day!" },
            { en: "Where Wi-Fi?", ok: false, tepki: "Try: 'Could I have the Wi-Fi password, please?'" }
          ] }
      ]
    },
    {
      id: "cr-havalimani", ad: "Havalimanında Kapı Değişikliği", sv: "B1–B2", sahne: "havalimani", karakter: "Görevli Deniz",
      kareler: [
        { ifade: "ciddi-kirp", soz: "Attention! Flight TK412 to London has just moved from Gate B4 to Gate C12.", tr: "Dikkat! Londra uçuşu B4 kapısından C12'ye alındı.",
          sec: [
            { en: "Excuse me, how long does it take to walk to Gate C12?", ok: true, tepki: "About ten minutes—take the moving walkway on your right." },
            { en: "How many time to C12?", ok: false, tepki: "Use 'How long does it take to get to Gate C12?'" }
          ] },
        { ifade: "dinleyen-kirp", soz: "Do you have your boarding pass and passport ready for inspection?", tr: "Biniş kartınız ve pasaportunuz kontrol için hazır mı?",
          sec: [
            { en: "Yes, here they are. Is the flight still boarding on time?", ok: true, tepki: "Yes, boarding closes in twenty minutes, so you'll make it easily." },
            { en: "Yes, I am have passport.", ok: false, tepki: "Say 'Yes, I have it right here' (no 'am' before 'have')." }
          ] },
        { ifade: "anlayisli-kirp", soz: "Your carry-on bag looks slightly full—would you like to check it for free?", tr: "Kabin çantanız biraz dolu görünüyor—ücretsiz bagaja vermek ister misiniz?",
          sec: [
            { en: "I have my laptop inside, so I'd rather keep it with me.", ok: true, tepki: "No problem at all! Just place it under the seat in front of you." },
            { en: "No, laptop in bag, I take.", ok: false, tepki: "Very natural phrasing: 'I'd rather keep it with me.'" }
          ] },
        { ifade: "base", soz: "You're all set! Enjoy your flight to London.", tr: "Her şey hazır! Londra uçuşunuzun tadını çıkarın.",
          sec: [
            { en: "Thank you so much for your help!", ok: true, tepki: "Safe travels!" },
            { en: "Thanks for help me.", ok: false, tepki: "Use 'Thank you for your help' or 'Thanks for helping me.'" }
          ] }
      ]
    },
    {
      id: "cr-ofis", ad: "Ofiste Son Dakika Sunumu", sv: "B2–C1", sahne: "toplanti", karakter: "Direktör Deniz",
      kareler: [
        { ifade: "ciddi-kirp", soz: "The client moved our meeting up by an hour. Are the Q3 slides ready?", tr: "Müşteri toplantıyı bir saat öne çekti. Q3 slaytları hazır mı?",
          sec: [
            { en: "Almost—I just need ten minutes to double-check the final numbers.", ok: true, tepki: "Great, take ten minutes and I'll handle the opening remarks." },
            { en: "Wait ten minute, I check numbers.", ok: false, tepki: "In a professional setting, say 'I just need ten minutes to double-check.'" }
          ] },
        { ifade: "dinleyen-kirp", soz: "Should we highlight the cost savings first, or start with customer growth?", tr: "Önce maliyet tasarrufunu mu vurgulayalım, müşteri büyümesiyle mi başlayalım?",
          sec: [
            { en: "Starting with customer growth sets a stronger tone before discussing costs.", ok: true, tepki: "Smart call—that frames the budget as an investment." },
            { en: "Customer growth very good first.", ok: false, tepki: "Upgrade: 'Starting with customer growth sets a stronger tone.'" }
          ] },
        { ifade: "anlayisli-kirp", soz: "What if they push back on the two-week delivery timeline?", tr: "İki haftalık teslim takvimine itiraz ederlerse ne deriz?",
          sec: [
            { en: "We can propose a phased rollout so they receive the core module next week.", ok: true, tepki: "Brilliant backup plan. Let's add one slide for that option." },
            { en: "We say two week is must.", ok: false, tepki: "Diplomatic phrasing: 'We can propose a phased rollout.'" }
          ] },
        { ifade: "base", soz: "The client loved the presentation—well done!", tr: "Müşteri sunuma bayıldı—harika iş!",
          sec: [
            { en: "Thanks! It was a real team effort.", ok: true, tepki: "Let's celebrate with coffee after we send the follow-up notes!" },
            { en: "Yes I am very success.", ok: false, tepki: "Natural workplace reply: 'Thanks! It was a real team effort.'" }
          ] }
      ]
    }
  ];

  function cizgiRomanKur(kap, konusFn) {
    if (!kap) return;
    var secIdx = 0, kareNo = 0, dogruSay = 0, gecmis = [];
    function ciz() {
      var h = CIZGI_ROMANLAR[secIdx];
      var bitti = kareNo >= h.kareler.length;
      var k = h.kareler[Math.min(kareNo, h.kareler.length - 1)];
      var sahneSvg = (global.DHSahneler && DHSahneler.svgCiz) ? DHSahneler.svgCiz(DHSahneler.bul(h.sahne), { kapak: true }) : "";
      var avSrc = "./assets/avatars_v4/teacher/" + (k.ifade || "base") + ".webp";

      kap.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px"><h2>💬 4 Panelli İnteraktif Çizgi Roman</h2><span class="pl-badge">' + esc(h.sv) + '</span></div>' +
          '<div class="pl-row" style="margin-bottom:10px">' + CIZGI_ROMANLAR.map(function (x, i) {
            return '<button type="button" class="pl-btn ' + (i === secIdx ? "" : "ghost") + '" data-cr="' + i + '" style="padding:6px 10px;font-size:12.5px">' + esc(x.ad) + '</button>';
          }).join("") + '</div>' +
          /* 4 kare ilerleme şeridi */
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px">' +
            h.kareler.map(function (_, i) {
              var bg = i < kareNo ? "#10b981" : (i === kareNo ? "#5b3fd6" : "#e2e8f0");
              return '<div style="height:8px;border-radius:99px;background:' + bg + '"></div>';
            }).join("") +
          '</div>' +
          /* Çizgi roman karesi */
          '<div style="position:relative;border-radius:16px;overflow:hidden;border:2px solid #1e293b;background:#0f172a;margin-bottom:12px">' +
            '<div style="opacity:.45;max-height:210px;overflow:hidden">' + sahneSvg + '</div>' +
            '<div style="position:absolute;inset:0;display:flex;align-items:flex-end;gap:12px;padding:14px;background:linear-gradient(180deg,rgba(15,23,42,.15),rgba(15,23,42,.82))">' +
              '<img src="' + esc(avSrc) + '" alt="' + esc(h.karakter) + '" style="width:74px;height:74px;border-radius:16px;object-fit:cover;border:3px solid #fff;background:#eef2ff;flex:none">' +
              '<div style="background:#fff;color:#0f172a;padding:10px 13px;border-radius:16px 16px 16px 4px;border:2px solid #1e293b;flex:1;box-shadow:0 4px 12px rgba(0,0,0,.2)">' +
                '<div style="font-size:11px;font-weight:800;color:#5b3fd6;margin-bottom:2px">KARE ' + Math.min(kareNo + 1, 4) + '/4 · ' + esc(h.karakter) + '</div>' +
                '<div style="font-size:15px;font-weight:700;line-height:1.35">' + esc(bitti ? "Tebrikler! Çizgi roman sahnesini tamamladın." : k.soz) + '</div>' +
                (!bitti ? '<div style="font-size:12px;color:#475569;margin-top:3px">' + esc(k.tr) + '</div>' : '') +
              '</div>' +
            '</div>' +
          '</div>' +
          (bitti
            ? '<div style="padding:14px;border-radius:14px;background:#dcfce7;color:#14532d"><b>🎉 Sahne Tamamlandı: ' + dogruSay + '/4 doğal yanıt!</b><div class="pl-row" style="margin-top:10px"><button type="button" class="pl-btn" id="crTekrar">Tekrar oyna</button><button type="button" class="pl-btn ok" id="crKart">🏅 Başarı Kartı İndir (PNG)</button></div></div>'
            : '<div><div class="pl-row" style="justify-content:space-between;margin-bottom:8px"><b style="font-size:14px">Sen ne derdin?</b><button type="button" class="pl-btn sec" id="crSes" style="padding:5px 10px;font-size:12.5px">🔊 Dinle</button></div>' +
                k.sec.map(function (s, i) {
                  return '<button type="button" class="pl-op" data-cs="' + i + '">' + esc(s.en) + '</button>';
                }).join("") +
                '<div id="crGeri"></div></div>') +
        '</div>';

      kap.querySelectorAll("[data-cr]").forEach(function (b) {
        b.onclick = function () { secIdx = +b.getAttribute("data-cr"); kareNo = 0; dogruSay = 0; gecmis = []; ciz(); };
      });
      if (bitti) {
        if (global.DHTema) { global.DHTema.ses("zafer"); global.DHTema.konfeti(); }
        kap.querySelector("#crTekrar").onclick = function () { kareNo = 0; dogruSay = 0; ciz(); };
        kap.querySelector("#crKart").onclick = function () {
          if (global.DHTema) global.DHTema.basariKarti({ baslik: h.ad, alt: "4 Panelli İnteraktif Çizgi Roman Tamamlandı", seviye: h.sv.split("–")[0], skor: dogruSay + "/4" });
        };
        return;
      }
      if (konusFn) konusFn(k.soz, 0.95);
      kap.querySelector("#crSes").onclick = function () { if (konusFn) konusFn(k.soz, 0.95); };
      kap.querySelectorAll("[data-cs]").forEach(function (b) {
        b.onclick = function () {
          var s = k.sec[+b.getAttribute("data-cs")];
          kap.querySelectorAll("[data-cs]").forEach(function (x, j) {
            x.disabled = true;
            if (k.sec[j].ok) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis");
          });
          if (s.ok) { dogruSay++; if (global.DHTema) global.DHTema.ses("dogru"); }
          else if (global.DHTema) global.DHTema.ses("yanlis");
          if (konusFn) konusFn(s.tepki, 0.96);
          kap.querySelector("#crGeri").innerHTML = '<div style="margin-top:8px;padding:11px 13px;border-radius:12px;background:' + (s.ok ? "#dcfce7" : "#fef3c7") + ';color:#0f172a"><b>' + esc(h.karakter) + ':</b> ' + esc(s.tepki) + '<div style="margin-top:8px"><button type="button" class="pl-btn" id="crIleri">Sonraki kare →</button></div></div>';
          kap.querySelector("#crIleri").onclick = function () { kareNo++; ciz(); };
        };
      });
    }
    ciz();
  }

  /* ==================== 11) 5 EKSENLİ GÖRSEL BECERİ RADARI (SVG) ==================== */
  function beceriSkorlariOku() {
    var eksenler = [
      { id: "dinleme", ad: "Dinleme", href: "./pedagoji-studyo.html#fonetik" },
      { id: "konusma", ad: "Konuşma", href: "./konuskan.html" },
      { id: "okuma", ad: "Okuma", href: "./dilsahne.html#oku" },
      { id: "yazma", ad: "Yazma", href: "./pedagoji-studyo.html#yazma" },
      { id: "dilbilgisi", ad: "Dilbilgisi", href: "./dilsahne.html#harita" }
    ];
    var yeni = { dinleme: { d: 0, t: 0 }, konusma: { d: 0, t: 0 }, okuma: { d: 0, t: 0 }, yazma: { d: 0, t: 0 }, dilbilgisi: { d: 0, t: 0 } };
    var eski = { dinleme: { d: 0, t: 0 }, konusma: { d: 0, t: 0 }, okuma: { d: 0, t: 0 }, yazma: { d: 0, t: 0 }, dilbilgisi: { d: 0, t: 0 } };
    try {
      var raw = JSON.parse(localStorage.getItem("dh-olay-v1") || "null");
      var gunler = (raw && raw.gunler) || (raw && raw.days) || {};
      var now = Date.now();
      Object.keys(gunler).forEach(function (gk) {
        var dt = Date.parse(gk); if (!dt) return;
        var farkGun = (now - dt) / 86400000;
        if (farkGun > 35) return;
        var hedef = farkGun <= 7 ? yeni : eski;
        var bc = (gunler[gk] && gunler[gk].beceri) || {};
        Object.keys(bc).forEach(function (b) {
          var key = b === "kelime" ? "dilbilgisi" : b;
          if (!hedef[key]) return;
          hedef[key].d += +(bc[b].d || bc[b].dogru || 0);
          hedef[key].t += +(bc[b].t || bc[b].toplam || 0);
        });
      });
    } catch (e) {}
    return eksenler.map(function (e) {
      var y = yeni[e.id], es = eski[e.id];
      var yVal = y.t ? Math.round(Math.min(100, (y.d / y.t) * 75 + Math.min(25, y.t * 2))) : 25;
      var eVal = es.t ? Math.round(Math.min(100, (es.d / es.t) * 75 + Math.min(25, es.t * 1.2))) : 20;
      return { id: e.id, ad: e.ad, href: e.href, buHafta: yVal, gecenAy: eVal, sayi: y.t };
    });
  }

  function beceriRadari(opts) {
    opts = opts || {};
    var veri = beceriSkorlariOku();
    var cx = 160, cy = 128, R = 86;
    function pt(i, oran) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [cx + R * oran * Math.cos(a), cy + R * oran * Math.sin(a)];
    }
    function poly(oranlar) {
      return oranlar.map(function (o, i) { var p = pt(i, o); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    }
    var izgaralar = [0.25, 0.5, 0.75, 1].map(function (r) {
      return '<polygon points="' + poly([r, r, r, r, r]) + '" fill="none" stroke="rgba(148,163,184,.35)" stroke-width="1"/>';
    }).join("");
    var eksenCiz = veri.map(function (_, i) {
      var p = pt(i, 1);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="rgba(148,163,184,.3)" stroke-width="1"/>';
    }).join("");
    var gecenPoly = '<polygon points="' + poly(veri.map(function (v) { return Math.max(0.15, v.gecenAy / 100); })) + '" fill="rgba(148,163,184,.22)" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>';
    var buPoly = '<polygon points="' + poly(veri.map(function (v) { return Math.max(0.18, v.buHafta / 100); })) + '" fill="rgba(99,102,241,.28)" stroke="#6366f1" stroke-width="2.6"/>';
    var noktalar = veri.map(function (v, i) {
      var p = pt(i, Math.max(0.18, v.buHafta / 100));
      var lp = pt(i, 1.24);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="#10b981" stroke="#fff" stroke-width="1.5"/>' +
        '<a href="' + v.href + '"><text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="currentColor" style="cursor:pointer">' + esc(v.ad) + '</text></a>';
    }).join("");

    var enZayif = veri.slice().sort(function (a, b) { return a.buHafta - b.buHafta; })[0];
    return '<div style="text-align:center">' +
      '<svg viewBox="0 0 320 258" width="100%" style="max-width:330px;display:block;margin:0 auto" role="img" aria-label="5 eksenli beceri radarı">' +
        izgaralar + eksenCiz + gecenPoly + buPoly + noktalar +
      '</svg>' +
      '<div style="display:flex;justify-content:center;gap:14px;font-size:12px;margin-top:2px;opacity:.85">' +
        '<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#6366f1;margin-right:4px"></i>Bu hafta</span>' +
        '<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#94a3b8;margin-right:4px"></i>Önceki ay</span>' +
      '</div>' +
      (enZayif ? '<p style="margin:8px 0 0;font-size:12.5px">En hızlı yükseltebileceğin beceri: <a href="' + enZayif.href + '" style="font-weight:800;color:#6366f1">' + esc(enZayif.ad) + ' çalış →</a></p>' : '') +
    '</div>';
  }

  /* ==================== 12) KULLANICI SESİ AKUSTİK HARİTALAMA & KARŞILAŞTIRMA ==================== */
  function tahminF0(buf, sr) {
    var n = buf.length;
    if (!n || !sr) return { rms: 0, f0: 0 };
    var mean = 0, i;
    for (i = 0; i < n; i++) mean += buf[i];
    mean /= n;
    var sumSq = 0;
    for (i = 0; i < n; i++) { var d = buf[i] - mean; sumSq += d * d; }
    var rms = Math.sqrt(sumSq / n);
    if (rms < 0.011) return { rms: rms, f0: 0 };

    var minLag = Math.max(16, Math.floor(sr / 420));
    var maxLag = Math.min(Math.floor(n / 2) - 2, Math.floor(sr / 75));
    if (maxLag <= minLag) return { rms: rms, f0: 0 };

    var corr = new Float32Array(maxLag + 1);
    var dipGecti = false, globalMax = 0;
    var peaks = [];
    for (var lag = minLag; lag <= maxLag; lag++) {
      var num = 0, e1 = 0, e2 = 0;
      var lim = n - lag;
      for (i = 0; i < lim; i += 2) {
        var a = buf[i] - mean;
        var b = buf[i + lag] - mean;
        num += a * b;
        e1 += a * a;
        e2 += b * b;
      }
      var denom = Math.sqrt(e1 * e2);
      var r = denom > 1e-9 ? (num / denom) : 0;
      corr[lag] = r;
      if (r < 0.35) dipGecti = true;
    }
    /* İlk inişi (lag=0 tepesinin kuyruğunu) geç, sonra yerel tepeleri topla */
    var bas = minLag;
    while (bas < maxLag - 1 && corr[bas] >= 0.35 && corr[bas] >= corr[bas + 1]) bas++;
    for (lag = Math.max(minLag + 1, bas); lag < maxLag; lag++) {
      if (corr[lag] >= 0.46 && corr[lag] >= corr[lag - 1] && corr[lag] >= corr[lag + 1]) {
        peaks.push({ lag: lag, val: corr[lag] });
        if (corr[lag] > globalMax) globalMax = corr[lag];
      }
    }
    if (!peaks.length) return { rms: rms, f0: 0 };
    /* Oktav kaymasını önlemek için en yüksek tepenin %88'ine ulaşan İLK (en küçük lag) tepeyi seç */
    var bestLag = peaks[0].lag;
    var esik = globalMax * 0.88;
    for (i = 0; i < peaks.length; i++) {
      if (peaks[i].val >= esik) { bestLag = peaks[i].lag; break; }
    }
    /* Parabolik ince ayar */
    var refined = bestLag;
    if (bestLag > minLag && bestLag < maxLag) {
      var c0 = corr[bestLag - 1], c1 = corr[bestLag], c2 = corr[bestLag + 1];
      var dnm = (c0 - 2 * c1 + c2);
      if (Math.abs(dnm) > 1e-6) refined = bestLag + 0.5 * (c0 - c2) / dnm;
    }
    var f0 = sr / Math.max(minLag, refined);
    if (f0 < 75 || f0 > 420) f0 = 0;
    return { rms: rms, f0: f0 };
  }

  function medyan(arr) {
    if (!arr.length) return 0;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function karelerdenHarita(kareler, toplamSn) {
    var N = 40;
    if (!kareler || !kareler.length) {
      return {
        gecerli: false, toplamSn: toplamSn || 0, aktifSn: 0, basSn: 0, bitSn: toplamSn || 0,
        enerji: new Array(N).fill(0), pitch: new Array(N).fill(null), duraksamalar: [],
        yarimTon: 0, ortHz: 0
      };
    }
    var maxRms = 0, i;
    for (i = 0; i < kareler.length; i++) if (kareler[i].rms > maxRms) maxRms = kareler[i].rms;
    var thr = Math.max(0.012, maxRms * 0.13);
    var basIdx = 0, bitIdx = kareler.length - 1;
    while (basIdx < bitIdx && kareler[basIdx].rms < thr) basIdx++;
    while (bitIdx > basIdx && kareler[bitIdx].rms < thr) bitIdx--;
    if (bitIdx - basIdx < 3) { basIdx = 0; bitIdx = kareler.length - 1; }
    basIdx = Math.max(0, basIdx - 1);
    bitIdx = Math.min(kareler.length - 1, bitIdx + 1);

    var aktif = kareler.slice(basIdx, bitIdx + 1);
    var basSn = aktif[0].t;
    var bitSn = Math.max(basSn + 0.25, aktif[aktif.length - 1].t);
    var aktifSn = Math.max(0.25, bitSn - basSn);

    /* Ara duraksama tespiti (>= 280 ms sessizlik) */
    var duraksamalar = [];
    var durThr = Math.max(0.01, maxRms * 0.11);
    var pBas = -1;
    for (i = 1; i < aktif.length - 1; i++) {
      if (aktif[i].rms < durThr) {
        if (pBas < 0) pBas = i;
      } else if (pBas >= 0) {
        var dt = aktif[i].t - aktif[pBas].t;
        if (dt >= 0.28) {
          var ortaT = (aktif[pBas].t + aktif[i].t) / 2;
          duraksamalar.push({ oran: Math.max(0.04, Math.min(0.96, (ortaT - basSn) / aktifSn)), sn: dt });
        }
        pBas = -1;
      }
    }

    /* 40 eşit parçaya (bin) özetle */
    var enerji = [], hamF0 = [];
    for (var b = 0; b < N; b++) {
      var t0 = basSn + (b / N) * aktifSn;
      var t1 = basSn + ((b + 1) / N) * aktifSn;
      var rmsSum = 0, rmsSay = 0, f0s = [];
      for (i = 0; i < aktif.length; i++) {
        var kf = aktif[i];
        if (kf.t >= t0 && (kf.t < t1 || b === N - 1)) {
          rmsSum += kf.rms; rmsSay++;
          if (kf.f0 > 75 && kf.f0 < 420) f0s.push(kf.f0);
        }
      }
      if (!rmsSay) {
        var yak = aktif[Math.min(aktif.length - 1, Math.floor((b / N) * aktif.length))];
        rmsSum = yak.rms; rmsSay = 1;
        if (yak.f0 > 75 && yak.f0 < 420) f0s.push(yak.f0);
      }
      enerji.push(maxRms > 1e-6 ? Math.min(1, (rmsSum / rmsSay) / maxRms) : 0);
      hamF0.push(f0s.length ? medyan(f0s) : 0);
    }

    /* 3-nokta medyan filtresi (oktav sıçramalarını temizle) */
    var temizF0 = hamF0.map(function (v, idx) {
      if (!v) return 0;
      var kom = [v];
      if (idx > 0 && hamF0[idx - 1]) kom.push(hamF0[idx - 1]);
      if (idx < N - 1 && hamF0[idx + 1]) kom.push(hamF0[idx + 1]);
      return medyan(kom);
    });

    /* Semiton aralığı ve 0..1 normalizasyon */
    var stList = [];
    var hzTop = 0, hzSay = 0;
    for (i = 0; i < N; i++) {
      if (temizF0[i] > 0) {
        stList.push(12 * Math.log(temizF0[i] / 100) / Math.LN2);
        hzTop += temizF0[i]; hzSay++;
      }
    }
    var stSira = stList.slice().sort(function (a, b) { return a - b; });
    var p10 = stSira.length ? stSira[Math.floor(stSira.length * 0.1)] : 0;
    var p90 = stSira.length ? stSira[Math.min(stSira.length - 1, Math.floor(stSira.length * 0.9))] : 6;
    var yarimTon = Math.max(0, p90 - p10);
    var span = Math.max(3.5, yarimTon);
    var alt = p10 - Math.max(0, (3.5 - yarimTon) / 2);

    var pitch = temizF0.map(function (f) {
      if (!f) return null;
      var st = 12 * Math.log(f / 100) / Math.LN2;
      return Math.max(0.05, Math.min(0.95, (st - alt) / span));
    });

    /* Kısa sessiz boşlukları (<= 3 bin) yumuşak ara değerle doldur */
    for (i = 0; i < N; i++) {
      if (pitch[i] === null) {
        var sol = i - 1, sag = i + 1;
        while (sag < N && pitch[sag] === null) sag++;
        if (sol >= 0 && sag < N && (sag - sol) <= 4) {
          var t = (i - sol) / (sag - sol);
          pitch[i] = pitch[sol] + (pitch[sag] - pitch[sol]) * t;
        }
      }
    }

    return {
      gecerli: maxRms > 0.008,
      toplamSn: toplamSn || bitSn,
      aktifSn: aktifSn,
      basSn: basSn,
      bitSn: bitSn,
      enerji: enerji,
      pitch: pitch,
      duraksamalar: duraksamalar,
      yarimTon: Number(yarimTon.toFixed(1)),
      ortHz: hzSay ? Math.round(hzTop / hzSay) : 0
    };
  }

  function sesHaritasiAnaliz(kaynak) {
    if (!kaynak) return karelerdenHarita([], 0);
    if (kaynak.getChannelData && kaynak.sampleRate) {
      var pcm = kaynak.getChannelData(0);
      var sr = kaynak.sampleRate;
      var win = Math.min(2048, Math.max(512, Math.round(sr * 0.032)));
      var hop = Math.max(256, Math.round(sr * 0.022));
      if (pcm.length / hop > 220) hop = Math.floor(pcm.length / 220);
      var kareler = [];
      for (var pos = 0; pos + win <= pcm.length; pos += hop) {
        var r = tahminF0(pcm.subarray(pos, pos + win), sr);
        kareler.push({ t: (pos + win / 2) / sr, rms: r.rms, f0: r.f0 });
      }
      return karelerdenHarita(kareler, kaynak.duration || (pcm.length / sr));
    }
    if (Array.isArray(kaynak.kareler)) {
      return karelerdenHarita(kaynak.kareler, kaynak.toplamSn || 0);
    }
    return karelerdenHarita([], 0);
  }

  function sesKarsilastirmaHaritasi(en, analiz, opts) {
    opts = opts || {};
    var metin = String(en || "").trim();
    var ws = metin.split(/\s+/).filter(Boolean);
    if (!ws.length) return { html: "", tonlamaUyum: 0, sonYorum: "", dinamikYorum: "" };

    var soru = /\?$/.test(metin);
    var whSoru = soru && /^(what|where|when|why|who|whom|whose|which|how)\b/i.test(metin);
    var yukselen = soru && !whSoru;

    var W = Math.max(360, ws.length * 64), H = 148;
    var padX = 28, topY = 18, botY = 104, spanY = botY - topY;

    /* Hedef tonlama noktaları (0..1 yükseklik) */
    var refPts = ws.map(function (raw, i) {
      var low = raw.toLowerCase().replace(/[^a-z']/g, "");
      var vurgulu = !FONK_K.has(low) && low.length >= 2;
      var oran = ws.length > 1 ? i / (ws.length - 1) : 0.5;
      var yuk = vurgulu ? 0.72 : 0.45;
      if (i === ws.length - 1) yuk = yukselen ? 0.92 : 0.20;
      else if (i === ws.length - 2 && vurgulu) yuk = yukselen ? 0.55 : 0.82;
      return { x: Math.round(padX + oran * (W - padX * 2)), y: Math.round(botY - yuk * spanY), yuk: yuk, w: raw, vurgulu: vurgulu };
    });

    /* Hedef bezier yolu */
    var refD = "M" + refPts[0].x + " " + refPts[0].y;
    for (var i = 1; i < refPts.length; i++) {
      var mx = Math.round((refPts[i - 1].x + refPts[i].x) / 2);
      refD += " C" + mx + " " + refPts[i - 1].y + "," + mx + " " + refPts[i].y + "," + refPts[i].x + " " + refPts[i].y;
    }

    /* Kullanıcı verisini çiz + karşılaştır */
    var N = (analiz && analiz.enerji && analiz.enerji.length) || 40;
    var barSvg = "", userPaths = "", durSvg = "";
    var tonlamaUyum = 0, sonYorum = "", dinamikYorum = "";

    if (analiz && analiz.gecerli) {
      /* 1) Ses enerjisi / vurgu dalga çubukları */
      var barW = Math.max(3, ((W - padX * 2) / N) - 2);
      for (i = 0; i < N; i++) {
        var bx = padX + (i / Math.max(1, N - 1)) * (W - padX * 2) - barW / 2;
        var eVal = analiz.enerji[i] || 0;
        var bh = Math.max(2, Math.round(eVal * (spanY * 0.62)));
        var by = botY - bh;
        barSvg += '<rect x="' + bx.toFixed(1) + '" y="' + by + '" width="' + barW.toFixed(1) + '" height="' + bh + '" rx="2" fill="rgba(249,115,22,' + (0.14 + eVal * 0.34).toFixed(2) + ')"/>';
      }

      /* 2) Kullanıcı perde (pitch) eğrisi */
      var segs = [], cur = [];
      for (i = 0; i < N; i++) {
        var pVal = analiz.pitch[i];
        if (pVal !== null && typeof pVal === "number") {
          var ux = padX + (i / Math.max(1, N - 1)) * (W - padX * 2);
          var uy = botY - pVal * spanY;
          cur.push({ x: ux, y: uy, v: pVal, idx: i });
        } else if (cur.length) {
          segs.push(cur); cur = [];
        }
      }
      if (cur.length) segs.push(cur);

      segs.forEach(function (sg) {
        if (sg.length === 1) {
          userPaths += '<circle cx="' + sg[0].x.toFixed(1) + '" cy="' + sg[0].y.toFixed(1) + '" r="3.5" fill="#ea580c"/>';
          return;
        }
        var d = "M" + sg[0].x.toFixed(1) + " " + sg[0].y.toFixed(1);
        for (var k = 1; k < sg.length; k++) {
          var cxm = ((sg[k - 1].x + sg[k].x) / 2).toFixed(1);
          d += " Q" + sg[k - 1].x.toFixed(1) + " " + sg[k - 1].y.toFixed(1) + "," + cxm + " " + ((sg[k - 1].y + sg[k].y) / 2).toFixed(1);
        }
        var son = sg[sg.length - 1];
        d += " L" + son.x.toFixed(1) + " " + son.y.toFixed(1);
        userPaths += '<path d="' + d + '" fill="none" stroke="#ea580c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
      });

      /* 3) Duraksama işaretleri */
      (analiz.duraksamalar || []).forEach(function (dr) {
        var dx = padX + dr.oran * (W - padX * 2);
        durSvg += '<line x1="' + dx.toFixed(1) + '" y1="' + topY + '" x2="' + dx.toFixed(1) + '" y2="' + botY + '" stroke="#d97706" stroke-width="1.6" stroke-dasharray="3 3"/>' +
          '<rect x="' + (dx - 16).toFixed(1) + '" y="' + (topY - 2) + '" width="32" height="14" rx="7" fill="#fef3c7" stroke="#f59e0b" stroke-width="1"/>' +
          '<text x="' + dx.toFixed(1) + '" y="' + (topY + 8) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">⏸' + dr.sn.toFixed(1) + 's</text>';
      });

      /* 4) Akustik Tonlama Uyumu & Sonda Yükselme/Düşme Analizi */
      var farkTop = 0, farkSay = 0;
      var ortaP = [], sonP = [];
      for (i = 0; i < N; i++) {
        var pv = analiz.pitch[i];
        if (pv === null || typeof pv !== "number") continue;
        var pos = (i / Math.max(1, N - 1)) * (refPts.length - 1);
        var i0 = Math.floor(pos), i1 = Math.min(refPts.length - 1, i0 + 1);
        var f = pos - i0;
        var refYuk = refPts[i0].yuk + (refPts[i1].yuk - refPts[i0].yuk) * f;
        farkTop += Math.abs(pv - refYuk);
        farkSay++;
        if (i >= Math.floor(N * 0.35) && i < Math.floor(N * 0.78)) ortaP.push(pv);
        if (i >= Math.floor(N * 0.78)) sonP.push(pv);
      }
      var ortFark = farkSay ? (farkTop / farkSay) : 0.32;
      var ortaOrt = ortaP.length ? ortaP.reduce(function (a, b) { return a + b; }, 0) / ortaP.length : 0.5;
      var sonOrt = sonP.length ? sonP.reduce(function (a, b) { return a + b; }, 0) / sonP.length : 0.5;
      var sonFark = sonOrt - ortaOrt;
      var sonDogru = yukselen ? (sonFark > 0.04) : (sonFark < -0.02);

      var sekilPuan = Math.max(35, Math.min(96, Math.round((1 - ortFark * 1.35) * 100)));
      tonlamaUyum = Math.max(38, Math.min(98, sekilPuan + (sonDogru ? 8 : -7)));

      if (yukselen) {
        sonYorum = sonDogru ? "Evet/Hayır sorusu sonunda sesini güzelce yükselttin ↗" : "Soru sonunda sesin düz/düşük kaldı — son kelimede biraz yükselt ↗";
      } else {
        sonYorum = sonDogru ? "Cümle sonunda sesini doğal biçimde düşürdün ↘" : "Cümle sonunda sesin yüksek kaldı — son kelimeyi biraz daha sakin düşür ↘";
      }
      dinamikYorum = analiz.yarimTon >= 4.5
        ? "Canlı ve doğal tonlama aralığı (" + analiz.yarimTon + " yarım ton)"
        : (analiz.yarimTon >= 2.5
          ? "Dengeli tonlama (" + analiz.yarimTon + " yarım ton) — vurgulu kelimeleri biraz daha belirginleştir"
          : "Tonlama biraz düz/monoton (" + analiz.yarimTon + " yarım ton) — kalın kelimelerde sesini yükseltip alçalt");
    }

    var eslesme = opts.eslesme || null;
    var kelimeSvg = refPts.map(function (p, idx) {
      var renk = "#0f172a";
      if (eslesme && typeof eslesme[idx] === "boolean") renk = eslesme[idx] ? "#15803d" : "#b91c1c";
      else if (!p.vurgulu) renk = "#475569";
      return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (p.vurgulu ? 5.5 : 3) + '" fill="' + (p.vurgulu ? "#6366f1" : "#94a3b8") + '" opacity=".85" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + p.x + '" y="128" text-anchor="middle" font-size="' + (p.vurgulu ? 12 : 10.5) + '" font-weight="' + (p.vurgulu ? 800 : 600) + '" fill="' + renk + '">' + esc(p.w) + '</text>';
    }).join("");

    var html =
      '<div style="padding:12px 14px;border-radius:14px;background:#ffffff;color:#0f172a;border:1.5px solid #cbd5e1;margin:10px 0">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">' +
          '<b style="font-size:13.5px;color:#1e1b4b">🗺️ Ses &amp; Tonlama Haritan (Hedef vs Senin Sesin)</b>' +
          '<div style="display:flex;gap:10px;font-size:11.5px;font-weight:700;color:#334155;flex-wrap:wrap">' +
            '<span><i style="display:inline-block;width:14px;height:0;border-top:2.5px dashed #6366f1;vertical-align:middle;margin-right:4px"></i>Hedef melodi</span>' +
            '<span><i style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#ea580c;vertical-align:middle;margin-right:4px"></i>Senin ses eğrin</span>' +
            '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:rgba(249,115,22,.4);vertical-align:middle;margin-right:4px"></i>Ses şiddeti</span>' +
          '</div>' +
        '</div>' +
        '<div style="overflow-x:auto">' +
          '<svg id="glVoiceMapSvg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="min-width:' + Math.min(W, 320) + 'px;max-height:152px;display:block;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0" role="img" aria-label="Kullanıcı sesi ve hedef tonlama karşılaştırma haritası">' +
            /* Yatay kılavuz çizgileri */
            '<line x1="' + padX + '" y1="' + topY + '" x2="' + (W - padX) + '" y2="' + topY + '" stroke="#e2e8f0" stroke-width="1"/>' +
            '<line x1="' + padX + '" y1="' + Math.round((topY + botY) / 2) + '" x2="' + (W - padX) + '" y2="' + Math.round((topY + botY) / 2) + '" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3"/>' +
            '<line x1="' + padX + '" y1="' + botY + '" x2="' + (W - padX) + '" y2="' + botY + '" stroke="#cbd5e1" stroke-width="1.2"/>' +
            '<text x="6" y="' + (topY + 4) + '" font-size="8.5" font-weight="700" fill="#64748b">Tiz</text>' +
            '<text x="6" y="' + (botY - 2) + '" font-size="8.5" font-weight="700" fill="#64748b">Pes</text>' +
            barSvg +
            '<path d="' + refD + '" fill="none" stroke="' + (yukselen ? "#10b981" : "#6366f1") + '" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round" opacity=".9"/>' +
            userPaths +
            durSvg +
            kelimeSvg +
            /* Canlı oynatma imleci (Playhead) */
            '<g id="glPlayhead" style="opacity:0;pointer-events:none">' +
              '<line x1="' + padX + '" y1="' + (topY - 4) + '" x2="' + padX + '" y2="' + (botY + 4) + '" stroke="#dc2626" stroke-width="2.2"/>' +
              '<circle cx="' + padX + '" cy="' + (topY - 4) + '" r="4" fill="#dc2626"/>' +
            '</g>' +
          '</svg>' +
        '</div>' +
        (analiz && analiz.gecerli
          ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin-top:9px;font-size:12.5px">' +
              '<div style="padding:8px 10px;border-radius:10px;background:#eef2ff;color:#1e1b4b;border:1px solid #c7d2fe"><b>🎵 Tonlama Uyumu: %' + tonlamaUyum + '</b><div style="font-size:11.5px;color:#334155;margin-top:2px">' + esc(sonYorum) + '</div></div>' +
              '<div style="padding:8px 10px;border-radius:10px;background:#fff7ed;color:#7c2d12;border:1px solid #fed7aa"><b>🔊 Vurgu Dinamiği: ' + analiz.yarimTon + ' yarım ton</b><div style="font-size:11.5px;color:#431407;margin-top:2px">' + esc(dinamikYorum) + '</div></div>' +
              '<div style="padding:8px 10px;border-radius:10px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0"><b>⏱️ Konuşma Akışı: ' + analiz.aktifSn.toFixed(1) + ' sn</b><div style="font-size:11.5px;color:#064e3b;margin-top:2px">' + (analiz.duraksamalar.length ? (analiz.duraksamalar.length + ' ara duraksama tespit edildi') : 'Kesintisiz akıcı ritim!') + (analiz.ortHz ? (' · Ort. ' + analiz.ortHz + ' Hz') : '') + '</div></div>' +
            '</div>'
          : '<div style="margin-top:8px;font-size:12.5px;color:#92400e">Ses seviyesi çok düşük algılandı — mikrofona biraz daha yakın konuşup tekrar dene.</div>') +
      '</div>';

    return {
      html: html,
      tonlamaUyum: tonlamaUyum,
      sonYorum: sonYorum,
      dinamikYorum: dinamikYorum,
      padX: padX,
      W: W
    };
  }

  global.DHGorsel = {
    SURUM: "4",
    ZAMANLAR: ZAMANLAR,
    EDATLAR: EDATLAR,
    SESLER: SESLER,
    EDAT_GOREVLER: EDAT_GOREVLER,
    CIZGI_ROMANLAR: CIZGI_ROMANLAR,
    zamanHtml: zamanHtml,
    edatKarti: edatKarti,
    sozdizimiAnaliz: sozdizimiAnaliz,
    sozdizimiBloklari: sozdizimiBloklari,
    agizHtml: agizHtml,
    fonetikCiftDiyagram: fonetikCiftDiyagram,
    zihinHaritasi: zihinHaritasi,
    resmiyetOlcegi: resmiyetOlcegi,
    uniteIkon: uniteIkon,
    avatarFor: avatarFor,
    sahneFor: sahneFor,
    gramerDiyagram: gramerDiyagram,
    tonlamaEgrisi: tonlamaEgrisi,
    tahminF0: tahminF0,
    sesHaritasiAnaliz: sesHaritasiAnaliz,
    sesKarsilastirmaHaritasi: sesKarsilastirmaHaritasi,
    edatSurukleKur: edatSurukleKur,
    cizgiRomanKur: cizgiRomanKur,
    beceriRadari: beceriRadari,
    beceriSkorlariOku: beceriSkorlariOku
  };
})(typeof window !== "undefined" ? window : globalThis);
