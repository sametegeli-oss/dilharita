/* dh-celdirici.js — Minimal-Fark (Near-Miss) Çeldirici Motoru (v1)
   --------------------------------------------------------------------
   Amaç: Çoktan seçmeli testlerde şıkların birbirinden alakasız cümleler
   olmasını önlemek. Kullanıcı tek bir anahtar kelimeyi ("train", "coffee")
   görerek doğru şıkkı eleyememeli; gerçekten zamanı, edatı, yardımcı fiili,
   kelime sırasını, olumsuzluğu veya anlam nüansını bilmelidir.

   %100 çevrimdışı, 0 ms, sıfır API maliyeti. İsteğe bağlı olarak AI ile
   desteklenebilir (kalite "weak" düşerse).
*/
(function (global) {
  "use strict";

  /* ==================== yardımcılar ==================== */
  function temizle(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[^a-z0-9çğıöşü'\s]/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  /* Eş-doğru filtresi: contraction açılımlarını tek biçime indirger
     ("I'm happy" === "I am happy" → biri diğerine çeldirici OLAMAZ!) */
  var KISALTMALAR = [
    [/\bi'm\b/g, "i am"], [/\byou're\b/g, "you are"], [/\bwe're\b/g, "we are"], [/\bthey're\b/g, "they are"],
    [/\bhe's\b/g, "he is"], [/\bshe's\b/g, "she is"], [/\bit's\b/g, "it is"], [/\bthat's\b/g, "that is"],
    [/\bthere's\b/g, "there is"], [/\bwhat's\b/g, "what is"], [/\bwhere's\b/g, "where is"], [/\bwho's\b/g, "who is"],
    [/\bi've\b/g, "i have"], [/\byou've\b/g, "you have"], [/\bwe've\b/g, "we have"], [/\bthey've\b/g, "they have"],
    [/\bi'll\b/g, "i will"], [/\byou'll\b/g, "you will"], [/\bhe'll\b/g, "he will"], [/\bshe'll\b/g, "she will"],
    [/\bwe'll\b/g, "we will"], [/\bthey'll\b/g, "they will"], [/\bit'll\b/g, "it will"],
    [/\bi'd\b/g, "i would"], [/\byou'd\b/g, "you would"], [/\bhe'd\b/g, "he would"], [/\bshe'd\b/g, "she would"],
    [/\bwe'd\b/g, "we would"], [/\bthey'd\b/g, "they would"],
    [/\bdon't\b/g, "do not"], [/\bdoesn't\b/g, "does not"], [/\bdidn't\b/g, "did not"],
    [/\bisn't\b/g, "is not"], [/\baren't\b/g, "are not"], [/\bwasn't\b/g, "was not"], [/\bweren't\b/g, "were not"],
    [/\bhaven't\b/g, "have not"], [/\bhasn't\b/g, "has not"], [/\bhadn't\b/g, "had not"],
    [/\bwon't\b/g, "will not"], [/\bwouldn't\b/g, "would not"], [/\bcan't\b/g, "cannot"], [/\bcannot\b/g, "can not"],
    [/\bcouldn't\b/g, "could not"], [/\bshouldn't\b/g, "should not"], [/\bmustn't\b/g, "must not"],
    [/\blet's\b/g, "let us"]
  ];
  function kanonik(s) {
    var t = norm(s);
    for (var i = 0; i < KISALTMALAR.length; i++) t = t.replace(KISALTMALAR[i][0], KISALTMALAR[i][1]);
    return t.replace(/\s+/g, " ").trim();
  }
  function ilkBuyuk(s) {
    s = temizle(s);
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function noktalamaKoru(orj, yeni) {
    yeni = temizle(yeni).replace(/\s+([.,!?;:])/g, "$1");
    if (!yeni) return "";
    var son = (temizle(orj).match(/[.!?]+$/) || [""])[0];
    if (son && !/[.!?]$/.test(yeni)) yeni += son;
    if (/^[A-Z]/.test(temizle(orj))) yeni = ilkBuyuk(yeni);
    return yeni;
  }
  function karistir(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function kelimeler(s) {
    return norm(s).split(" ").filter(Boolean);
  }
  var STOP = {
    the:1,a:1,an:1,is:1,are:1,am:1,was:1,were:1,be:1,been:1,to:1,of:1,in:1,on:1,at:1,for:1,
    and:1,or:1,but:1,i:1,you:1,he:1,she:1,it:1,we:1,they:1,my:1,your:1,his:1,her:1,our:1,their:1,
    this:1,that:1,these:1,those:1,do:1,does:1,did:1,have:1,has:1,had:1,will:1,would:1,can:1,could:1
  };
  function icerikKelimeleri(s) {
    return kelimeler(s).filter(function (w) { return w.length > 1 && !STOP[w]; });
  }
  function ortusmeOrani(a, b) {
    var wa = kelimeler(a), wb = kelimeler(b);
    if (!wa.length || !wb.length) return 0;
    var sb = {}; wb.forEach(function (w) { sb[w] = 1; });
    var ortak = 0; wa.forEach(function (w) { if (sb[w]) ortak++; });
    return ortak / Math.max(wa.length, wb.length);
  }
  /* Büyük/küçük harfi koruyarak kelime değiştir */
  function harfUyumlu(eski, yeni) {
    if (!eski) return yeni;
    if (eski === eski.toUpperCase() && eski.length > 1) return yeni.toUpperCase();
    if (eski.charAt(0) === eski.charAt(0).toUpperCase() && eski.charAt(0) !== eski.charAt(0).toLowerCase()) {
      return yeni.charAt(0).toUpperCase() + yeni.slice(1);
    }
    return yeni;
  }
  function tekDegistir(en, re, yeniFn) {
    var m = en.match(re);
    if (!m) return null;
    var degisti = false;
    var out = en.replace(re, function () {
      if (degisti) return arguments[0];
      degisti = true;
      return typeof yeniFn === "function" ? yeniFn.apply(null, arguments) : yeniFn;
    });
    return degisti ? noktalamaKoru(en, out) : null;
  }

  /* ==================== dilbilgisi tabloları ==================== */
  /* Düzensiz fiiller: [v1, v2, v3, ving, v3s] */
  var DUZENSIZ = [
    ["go","went","gone","going","goes"],
    ["see","saw","seen","seeing","sees"],
    ["come","came","come","coming","comes"],
    ["take","took","taken","taking","takes"],
    ["give","gave","given","giving","gives"],
    ["make","made","made","making","makes"],
    ["buy","bought","bought","buying","buys"],
    ["bring","brought","brought","bringing","brings"],
    ["think","thought","thought","thinking","thinks"],
    ["know","knew","known","knowing","knows"],
    ["find","found","found","finding","finds"],
    ["tell","told","told","telling","tells"],
    ["say","said","said","saying","says"],
    ["get","got","gotten","getting","gets"],
    ["leave","left","left","leaving","leaves"],
    ["feel","felt","felt","feeling","feels"],
    ["meet","met","met","meeting","meets"],
    ["write","wrote","written","writing","writes"],
    ["speak","spoke","spoken","speaking","speaks"],
    ["eat","ate","eaten","eating","eats"],
    ["drink","drank","drunk","drinking","drinks"],
    ["drive","drove","driven","driving","drives"],
    ["choose","chose","chosen","choosing","chooses"],
    ["forget","forgot","forgotten","forgetting","forgots"],
    ["begin","began","begun","beginning","begins"],
    ["break","broke","broken","breaking","breaks"],
    ["hear","heard","heard","hearing","hears"],
    ["understand","understood","understood","understanding","understands"],
    ["sleep","slept","slept","sleeping","sleeps"],
    ["spend","spent","spent","spending","spends"],
    ["send","sent","sent","sending","sends"],
    ["keep","kept","kept","keeping","keeps"],
    ["lose","lost","lost","losing","loses"],
    ["pay","paid","paid","paying","pays"],
    ["run","ran","run","running","runs"],
    ["sit","sat","sat","sitting","sits"],
    ["stand","stood","stood","standing","stands"],
    ["win","won","won","winning","wins"],
    ["teach","taught","taught","teaching","teaches"],
    ["catch","caught","caught","catching","catches"],
    ["fall","fell","fallen","falling","falls"],
    ["grow","grew","grown","growing","grows"],
    ["hold","held","held","holding","holds"],
    ["show","showed","shown","showing","shows"],
    ["wear","wore","worn","wearing","wears"],
    ["become","became","become","becoming","becomes"],
    ["build","built","built","building","builds"],
    ["fly","flew","flown","flying","flies"],
    ["wake","woke","woken","waking","wakes"],
    ["sell","sold","sold","selling","sells"],
    ["lend","lent","lent","lending","lends"],
    ["mean","meant","meant","meaning","means"],
    ["swim","swam","swum","swimming","swims"],
    ["sing","sang","sung","singing","sings"],
    ["throw","threw","thrown","throwing","throws"],
    ["draw","drew","drawn","drawing","draws"],
    ["ride","rode","ridden","riding","rides"],
    ["steal","stole","stolen","stealing","steals"],
    ["hide","hid","hidden","hiding","hides"]
  ];
  var FIIL_MAP = {};
  DUZENSIZ.forEach(function (r) {
    if (r[4] === "forgots") r[4] = "forgets";
    r.forEach(function (f) { FIIL_MAP[f] = r; });
  });

  /* Çok sık düzenli fiiller (3. tekil / geçmiş / -ing çeldiricisi için) */
  var SIK_FIIL = {
    work:1,live:1,like:1,love:1,want:1,need:1,play:1,study:1,watch:1,visit:1,call:1,help:1,
    ask:1,answer:1,arrive:1,finish:1,start:1,open:1,close:1,clean:1,cook:1,walk:1,talk:1,
    listen:1,wait:1,look:1,travel:1,learn:1,prefer:1,decide:1,plan:1,try:1,use:1,move:1,
    stay:1,change:1,check:1,enjoy:1,agree:1,believe:1,remember:1,expect:1,hope:1,promise:1,
    explain:1,suggest:1,recommend:1,improve:1,manage:1,prepare:1,order:1,book:1,cancel:1,
    return:1,join:1,share:1,follow:1,happen:1,seem:1,appear:1,miss:1,carry:1,worry:1
  };

  /* Kapalı gramer sınıfları (gramer boşluk soruları + yalancı taşlar için) */
  var GRAMER_SINIF = [
    ["in", "on", "at", "to", "for", "with", "from", "by", "about", "of"],
    ["since", "for", "during", "until", "before", "after", "while"],
    ["into", "onto", "through", "across", "between", "among", "under", "over", "behind", "beside"],
    ["am", "is", "are", "was", "were", "be", "been"],
    ["do", "does", "did", "done"],
    ["have", "has", "had", "having"],
    ["don't", "doesn't", "didn't", "isn't", "aren't", "wasn't", "weren't", "haven't", "hasn't"],
    ["will", "would", "can", "could", "should", "must", "might", "may"],
    ["won't", "wouldn't", "can't", "couldn't", "shouldn't", "mustn't"],
    ["a", "an", "the", "some", "any", "this", "that"],
    ["some", "any", "much", "many", "few", "little", "several", "enough", "no", "every"],
    ["this", "that", "these", "those"],
    ["who", "which", "that", "where", "whose", "whom", "what"],
    ["because", "although", "however", "despite", "while", "unless", "whereas", "therefore", "since", "until"],
    ["my", "your", "his", "her", "its", "our", "their"],
    ["me", "you", "him", "her", "us", "them"],
    ["myself", "yourself", "himself", "herself", "itself", "ourselves", "themselves"],
    ["always", "usually", "often", "sometimes", "rarely", "never", "already", "yet", "still", "just"],
    ["bored", "boring", "tired", "tiring", "interested", "interesting", "excited", "exciting", "confused", "confusing", "surprised", "surprising", "disappointed", "disappointing", "annoyed", "annoying", "worried", "worrying", "amazed", "amazing"]
  ];
  var SINIF_HARITA = {};
  GRAMER_SINIF.forEach(function (grp, idx) {
    grp.forEach(function (w) {
      if (!SINIF_HARITA[w]) SINIF_HARITA[w] = [];
      SINIF_HARITA[w].push(idx);
    });
  });

  /* Çok kısa sabit kalıplar için yakın-kalıp aileleri (A1 selamlama / günlük ifadeler) */
  var KISA_KALIP_GRUPLARI = [
    ["Good morning.", "Good afternoon.", "Good evening.", "Good night."],
    ["Hello, everyone!", "Goodbye, everyone!", "Welcome, everyone!", "Thank you, everyone!"],
    ["See you tomorrow.", "See you tonight.", "See you later.", "See you next week."],
    ["See you soon.", "See you later.", "See you tomorrow.", "See you again."],
    ["Nice to meet you.", "Nice to see you again.", "Glad to help you.", "Sorry to bother you."],
    ["How are you?", "Who are you?", "Where are you?", "How old are you?"],
    ["How are you doing?", "What are you doing?", "Where are you going?", "How have you been?"],
    ["I'm fine, thank you.", "I'm tired, thank you.", "I'm busy right now.", "I'm sorry about that."],
    ["Thank you very much.", "Excuse me very much.", "I'm sorry very much.", "You're very welcome."],
    ["You're welcome.", "You're right.", "You're late.", "You're ready."],
    ["Excuse me.", "Forgive me.", "Follow me.", "Help me."],
    ["I'm sorry.", "I'm ready.", "I'm hungry.", "I'm busy."],
    ["Yes, please.", "No, thanks.", "Yes, of course.", "No, not yet."],
    ["No, thank you.", "Yes, thank you.", "No, not at all.", "No, I'm fine."],
    ["Have a nice day.", "Have a safe trip.", "Have a good weekend.", "Have a great night."],
    ["Take care.", "Take your time.", "Take a seat.", "Take a break."],
    ["Of course.", "Not really.", "Of course not.", "Not at all."],
    ["I don't know.", "I don't mind.", "I don't think so.", "I don't care."],
    ["Never mind.", "Don't worry.", "No problem.", "Not at all."]
  ];

  /* -ed / -ing sıfat çiftleri */
  var ED_ING_CIFT = {
    bored:"boring", boring:"bored", tired:"tiring", tiring:"tired",
    interested:"interesting", interesting:"interested", excited:"exciting", exciting:"excited",
    confused:"confusing", confusing:"confused", surprised:"surprising", surprising:"surprised",
    amazed:"amazing", amazing:"amazed", disappointed:"disappointing", disappointing:"disappointed",
    annoyed:"annoying", annoying:"annoyed", worried:"worrying", worrying:"worried",
    frightened:"frightening", frightening:"frightened", relaxed:"relaxing", relaxing:"relaxed"
  };

  /* Zaman / mekan / sıklık zıtlıkları (aynı kelimeleri koruyup anlamı net değiştirir) */
  var ZIT_KELIME = {
    yesterday:["tomorrow","today"], tomorrow:["yesterday","tonight"], today:["yesterday","tomorrow"],
    tonight:["last night","tomorrow night"], morning:["evening","afternoon"], afternoon:["morning","evening"],
    evening:["morning","afternoon"], night:["morning","afternoon"],
    always:["never","rarely"], never:["always","often"], often:["rarely","never"],
    already:["yet","still"], before:["after"], after:["before"],
    here:["there"], there:["here"], early:["late"], late:["early"],
    more:["less"], less:["more"], much:["many"], many:["much"],
    some:["any"], any:["some"], few:["little"], little:["few"],
    this:["these"], these:["this"], that:["those"], those:["that"],
    everyone:["no one","someone"], everything:["nothing","something"],
    someone:["no one","everyone"], nothing:["everything","something"],
    first:["last"], last:["first"], next:["last"],
    left:["right"], up:["down"], inside:["outside"], outside:["inside"],
    cheaper:["more expensive"], bigger:["smaller"], faster:["slower"],
    older:["younger"], hotter:["colder"], better:["worse"], worse:["better"]
  };

  /* Edat değişim haritası */
  var EDAT_DEGISIM = {
    "in": ["on", "at", "to"],
    "on": ["in", "at", "of"],
    "at": ["in", "on", "to"],
    "to": ["at", "in", "for"],
    "for": ["since", "to", "during"],
    "since": ["for", "from", "during"],
    "with": ["by", "to", "from"],
    "from": ["of", "at", "since"],
    "about": ["for", "of", "on"],
    "of": ["from", "for", "on"],
    "by": ["with", "from", "at"],
    "during": ["for", "while", "since"],
    "into": ["in", "to", "onto"],
    "between": ["among", "with", "in"]
  };

  /* ==================== 1) commonMistake temizleme ==================== */
  function commonMistakeTemizle(s) {
    if (!s || !s.commonMistake) return null;
    var raw = String(s.commonMistake).trim();
    if (!raw || raw === "-") return null;
    /* "I am agree ❌ (fiil)" veya "Wrong: ... / ..." → ilk yanlış cümleyi al */
    raw = raw.replace(/\s*❌.*$/g, "").replace(/\([^)]*\)/g, "").replace(/^\s*(?:wrong|yanlış|hata)\s*:\s*/i, "").trim();
    raw = raw.split(/\s*(?:→|->|\/|\||;)\s*/)[0].trim();
    raw = raw.replace(/^["'“”]+|["'“”]+$/g, "").trim();
    if (!raw || raw.length < 4) return null;
    /* Türkçe açıklama veya not sızmışsa alma */
    if (/[çğıöşüÇĞİÖŞÜ]/.test(raw)) return null;
    var en = String(s.en || "").trim();
    var wEn = kelimeler(en).length, wCm = kelimeler(raw).length;
    if (wCm < 2) return null;
    if (wEn >= 4 && (wCm < wEn * 0.5 || wCm > wEn * 1.6)) return null;
    if (kanonik(raw) === kanonik(en)) return null;
    if (ortusmeOrani(en, raw) < 0.45) return null;
    return noktalamaKoru(en, raw);
  }

  /* ==================== 2) EN Cümle Minimal-Fark Üreteçleri ==================== */
  function uretEnAdaylar(s, mod) {
    var en = temizle(typeof s === "string" ? s : (s && s.en));
    if (!en) return [];
    var adaylar = []; /* { txt, grup, oncelik } */

    function ekle(txt, grup, oncelik) {
      if (!txt) return;
      txt = noktalamaKoru(en, txt);
      if (!txt || kanonik(txt) === kanonik(en)) return;
      /* Bozuk çift kelime veya anlamsız art arda boşluk ele */
      if (/\b([a-z]+)\s+\1\b/i.test(txt)) return;
      adaylar.push({ txt: txt, grup: grup, oncelik: oncelik || 5 });
    }

    /* A) Veri tabanındaki gerçek Türk L1 commonMistake */
    if (s && typeof s === "object") {
      var cm = commonMistakeTemizle(s);
      if (cm) ekle(cm, "cm", 10);
    }

    /* A2) Kısa sabit kalıplar (Good morning, See you tomorrow vb.) */
    var enKan = kanonik(en);
    for (var gi = 0; gi < KISA_KALIP_GRUPLARI.length; gi++) {
      var grp = KISA_KALIP_GRUPLARI[gi];
      var icinde = grp.some(function (x) { return kanonik(x) === enKan; });
      if (icinde) {
        grp.forEach(function (x) {
          if (kanonik(x) !== enKan) ekle(x, "kalip_" + gi + "_" + x.slice(0, 6), 9);
        });
      }
    }

    /* B) Türk L1 Edat & Collocation Tuzakları */
    var L1_EDAT = [
      [/\blisten(s|ed|ing)?\s+to\b/i, function (m, suf) { return "listen" + (suf || ""); }],
      [/\bwait(s|ed|ing)?\s+for\b/i, function (m, suf) { return "wait" + (suf || ""); }],
      [/\barriv(e|es|ed|ing)\s+(at|in)\b/i, function (m, suf) { return "arriv" + suf + " to"; }],
      [/\bdepend(s|ed|ing)?\s+on\b/i, function (m, suf) { return "depend" + (suf || "") + " of"; }],
      [/\binterested\s+in\b/i, "interested on"],
      [/\bgood\s+at\b/i, "good in"],
      [/\bmarried\s+to\b/i, "married with"],
      [/\bafraid\s+of\b/i, "afraid from"],
      [/\bdifferent\s+from\b/i, "different of"],
      [/\bgo(es|ing)?\s+home\b/i, function (m, suf) { return "go" + (suf || "") + " to home"; }],
      [/\bwent\s+home\b/i, "went to home"],
      [/\bexplain(s|ed|ing)?\s+(it|this|that|the)\b/i, function (m, suf, obj) { return "explain" + (suf || "") + " me " + obj; }],
      [/\blook(s|ed|ing)?\s+forward\s+to\s+([a-z]+)ing\b/i, function (m, suf, v) { return "look" + (suf || "") + " forward to " + v; }],
      [/\b(want|wants|wanted|need|needs|needed|decide|decided|hope|plan|planned|try|tried|promise|promised|expect|prefer|learn|learned)\s+to\s+([a-z]{2,})\b/i, function (m, v1, v2) { return v1 + " " + (v2.replace(/e$/, "") + "ing"); }],
      [/\b(enjoy|enjoys|enjoyed|avoid|avoided|finish|finished|suggest|suggested|keep|kept|mind)\s+([a-z]{3,})ing\b/i, function (m, v1, stem) { return v1 + " to " + stem; }]
    ];
    for (var li = 0; li < L1_EDAT.length; li++) {
      var l1res = tekDegistir(en, L1_EDAT[li][0], L1_EDAT[li][1]);
      if (l1res) ekle(l1res, "l1_prep", 9);
    }

    /* Genel edat değişimi (in/on/at/to/for/since/with/from/about/of) */
    var edatRe = /\b(in|on|at|to|for|since|with|from|about|of|by|during|into|between)\b/gi;
    var edatEslesme = [];
    var em;
    while ((em = edatRe.exec(en)) !== null) {
      /* "to + fiil (infinitive)" yerine edat olan "to + the/a/my/..." veya diğer edatları öncelikle seç */
      var wLow = em[1].toLowerCase();
      var sonrasi = en.slice(em.index + em[0].length).trim().split(/\s+/)[0] || "";
      if (wLow === "to" && !/^(the|a|an|my|your|his|her|our|their|this|that|school|work|bed|me|you|him|her|us|them|[A-Z])/i.test(sonrasi)) continue;
      edatEslesme.push({ idx: em.index, w: em[1], low: wLow });
    }
    if (edatEslesme.length) {
      var ep = edatEslesme[0];
      var alts = EDAT_DEGISIM[ep.low] || [];
      if (alts.length) {
        var rep = harfUyumlu(ep.w, alts[0]);
        ekle(en.slice(0, ep.idx) + rep + en.slice(ep.idx + ep.w.length), "prep", 8);
      }
      if (edatEslesme.length > 1) {
        var ep2 = edatEslesme[1];
        var alts2 = EDAT_DEGISIM[ep2.low] || [];
        if (alts2.length) {
          var rep2 = harfUyumlu(ep2.w, alts2[0]);
          ekle(en.slice(0, ep2.idx) + rep2 + en.slice(ep2.idx + ep2.w.length), "prep2", 6);
        }
      }
    }

    /* C) Soru & Kelime Sırası Mutasyonları */
    if (/\?$/.test(en)) {
      /* "Where do you live?" → "Where you live?" & "Where are you live?" */
      ekle(tekDegistir(en, /^(What|Where|When|Why|How|Who)\s+(do|does|did)\s+([a-z']+)/i, function (m, wh, aux, sub) { return wh + " " + sub; }), "q_order", 9);
      ekle(tekDegistir(en, /^(What|Where|When|Why|How)\s+(do|does)\s+([a-z']+)/i, function (m, wh, aux, sub) { return wh + " " + (aux.toLowerCase() === "does" ? "is" : "are") + " " + sub; }), "q_aux", 8);
      ekle(tekDegistir(en, /^(What|Where|When|Why|How)\s+(am|is|are|was|were|can|could|will|would|should|have|has)\s+([a-z']+)/i, function (m, wh, aux, sub) { return wh + " " + sub + " " + aux.toLowerCase(); }), "q_order", 9);
      /* "Do you like..." → "Are you like..." / "Does you like..." */
      ekle(tekDegistir(en, /^Do\s+(you|they|we)\s+([a-z]+)/i, function (m, sub, v) { return "Are " + sub + " " + v; }), "q_aux", 8);
      ekle(tekDegistir(en, /^Does\s+(he|she|it|[A-Z][a-z]+)\s+([a-z]+)/i, function (m, sub, v) { return "Do " + sub + " " + v; }), "q_aux", 8);
      ekle(tekDegistir(en, /^Did\s+([a-z']+)\s+([a-z]+)/i, function (m, sub, v) {
        var r = FIIL_MAP[v.toLowerCase()];
        return "Did " + sub + " " + (r ? r[1] : (v.replace(/e$/, "") + "ed"));
      }), "q_tense", 9);
      ekle(tekDegistir(en, /^(Can|Could|Would|Will|Should)\s+([a-z']+)\s+([a-z]+)/i, function (m, modW, sub, v) { return modW + " " + sub + " to " + v; }), "q_modal", 8);
      ekle(tekDegistir(en, /^Have\s+(you|they|we)\s+([a-z]+)/i, function (m, sub, v) { return "Did " + sub + " " + v; }), "q_tense", 8);
      ekle(tekDegistir(en, /^Has\s+(he|she|it)\s+([a-z]+)/i, function (m, sub, v) { return "Have " + sub + " " + v; }), "q_aux", 8);
      ekle(tekDegistir(en, /^(Are|Is|Were|Was)\s+([a-z']+)\s+/i, function (m, be, sub) {
        var swapped = { are: "Do", is: "Does", were: "Did", was: "Did" }[be.toLowerCase()] || "Do";
        return swapped + " " + sub + " ";
      }), "q_aux", 8);
    }

    /* D) Zaman, Yardımcı Fiil, Modal & Özne-Fiil Uyumu */
    /* Present Perfect: have/has/'ve + V3 → past / wrong aux / wrong participle */
    ekle(tekDegistir(en, /\b(have|'ve)\s+(never\s+|ever\s+|already\s+|just\s+)?([a-z]+)\b/i, function (m, h, adv, v) {
      if (/^(a|an|the|to|no|some|any|my|your|his|her|our|their|time|money|enough)$/i.test(v)) return m;
      return "has " + (adv || "") + v;
    }), "tense_aux", 8);
    ekle(tekDegistir(en, /\bhas\s+(never\s+|ever\s+|already\s+|just\s+)?([a-z]+)\b/i, function (m, adv, v) {
      if (/^(a|an|the|to|no|some|any|my|your|his|her|our|their)$/i.test(v)) return m;
      return "have " + (adv || "") + v;
    }), "tense_aux", 8);
    ekle(tekDegistir(en, /\b(I|You|We|They)\s+(?:have|'ve)\s+(?:already\s+|just\s+)?([a-z]+ed|been|gone|seen|done|made|taken|given|written|spoken|eaten|known|found|heard|met|lived|worked|visited|finished)\b/i, function (m, sub, v) {
      return sub + " " + (sub.toLowerCase() === "i" ? "am" : "are") + " " + v;
    }), "tense_perf", 9);

    /* Modallar: can/could/should/must/would/might/will + V1 → modal + to + V1 veya yanlış zaman/modal */
    ekle(tekDegistir(en, /\b(can|could|should|must|might|may|would|will)\s+(not\s+)?([a-z]{2,})\b/i, function (m, md, nt, v, offset) {
      if (offset === 0) return m; /* Cümle başı soru/devrik koşul (Can you..., Should freezing...) hariç */
      if (/^(be|have|not|never|always|also|just|probably|definitely|scarcely|hardly|barely|nearly|already|still|soon|often|even|only|[a-z]+ly|[a-z]+ing|the|a|an|this|that|my|your|his|her|our|their|you|he|she|we|they|it|there)$/i.test(v)) return m;
      return md + " " + (nt || "") + "to " + v;
    }), "modal_to", 8);
    ekle(tekDegistir(en, /\b(will|'ll)\s+([a-z]{2,})\b/i, function (m, w, v) {
      return "would " + v;
    }), "modal_shift", 7);
    ekle(tekDegistir(en, /\bshould\s+([a-z]{2,})\b/i, function (m, v) { return "shouldn't " + v; }), "polarity", 7);
    ekle(tekDegistir(en, /\bmust\s+([a-z]{2,})\b/i, function (m, v) { return "mustn't " + v; }), "polarity", 7);
    ekle(tekDegistir(en, /\bcan\s+([a-z]{2,})\b/i, function (m, v) { return "can't " + v; }), "polarity", 7);
    ekle(tekDegistir(en, /\bcan't\b/i, "can"), "polarity", 7);
    ekle(tekDegistir(en, /\bwon't\b/i, "will"), "polarity", 7);
    ekle(tekDegistir(en, /\bdon't\s+([a-z]+)/i, function (m, v) { return "doesn't " + v; }), "aux_agr", 8);
    ekle(tekDegistir(en, /\bdoesn't\s+([a-z]+)/i, function (m, v) { return "don't " + v; }), "aux_agr", 9);
    ekle(tekDegistir(en, /\bdidn't\s+([a-z]+)/i, function (m, v) {
      var r = FIIL_MAP[v.toLowerCase()];
      return "didn't " + (r ? r[1] : (v.replace(/e$/, "") + "ed"));
    }), "tense_did", 9);
    ekle(tekDegistir(en, /\b(don't|doesn't|didn't)\s+([a-z]+)/i, function (m, aux, v) {
      var be = aux.toLowerCase() === "doesn't" ? "isn't" : aux.toLowerCase() === "didn't" ? "wasn't" : "am not";
      if (/^am not/.test(be) && !/\bI\s+don't\b/i.test(en)) be = "aren't";
      return be + " " + v;
    }), "aux_be_trap", 8);

    /* "be" çekim / zaman / düşürme tuzakları */
    ekle(tekDegistir(en, /\b(I'm|I am)\s+([a-z]+ing)\b/i, function (m, im, ving) { return "I " + ving; }), "be_drop", 8);
    ekle(tekDegistir(en, /\b(He's|She's|It's|He is|She is|It is)\s+([a-z]+ing)\b/i, function (m, sub, ving) { return sub.split(/['\s]/)[0] + " " + ving; }), "be_drop", 8);
    ekle(tekDegistir(en, /\b(We're|They're|You're|We are|They are|You are)\s+([a-z]+ing)\b/i, function (m, sub, ving) { return sub.split(/['\s]/)[0] + " is " + ving; }), "aux_agr", 8);
    ekle(tekDegistir(en, /\b(am|is|are)\b/i, function (m, w) {
      var map = { am: "was", is: "was", are: "were" };
      return harfUyumlu(w, map[w.toLowerCase()] || "was");
    }), "tense_be", 7);
    ekle(tekDegistir(en, /\b(was|were)\b/i, function (m, w) {
      var map = { was: "is", were: "are" };
      return harfUyumlu(w, map[w.toLowerCase()] || "is");
    }), "tense_be", 8);
    ekle(tekDegistir(en, /\b(I'm|I am)\s+(not\s+)?([a-z]+)/i, function (m, im, nt, w) {
      if (nt) return "I'm " + w;
      return "I'm not " + w;
    }), "polarity_be", 6);
    ekle(tekDegistir(en, /\b(isn't|aren't|wasn't|weren't)\b/i, function (m, w) {
      var map = { "isn't":"is", "aren't":"are", "wasn't":"was", "weren't":"were" };
      return harfUyumlu(w, map[w.toLowerCase()]);
    }), "polarity_be", 7);

    /* "going to" / "used to" / "have to" */
    ekle(tekDegistir(en, /\bgoing\s+to\s+([a-z]+)/i, function (m, v) { return "go to " + v; }), "chunk", 8);
    ekle(tekDegistir(en, /\bused\s+to\s+([a-z]+)/i, function (m, v) { return "use to " + v; }), "chunk", 8);
    ekle(tekDegistir(en, /\bhave\s+to\s+([a-z]+)/i, function (m, v) { return "has to " + v; }), "aux_agr", 7);
    ekle(tekDegistir(en, /\bhas\s+to\s+([a-z]+)/i, function (m, v) { return "have to " + v; }), "aux_agr", 7);

    /* Düzensiz fiil çekim mutasyonları */
    var toks = en.split(/(\s+)/);
    for (var ti = 0; ti < toks.length; ti++) {
      var hamT = toks[ti];
      var temizT = hamT.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, "");
      var lowT = temizT.toLowerCase();
      if (!lowT) continue;
      var row = FIIL_MAP[lowT];
      if (row) {
        var onceki = (toks[ti - 2] || "").toLowerCase().replace(/[^a-z']/g, "");
        var yeniF = null;
        if (lowT === row[1] && row[1] !== row[0]) {
          /* V2 (went) → V1 (go) veya V3 (gone) */
          yeniF = row[0];
          ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, yeniF)) + toks.slice(ti + 1).join(""), "irreg_v", 8);
          if (row[2] !== row[1]) {
            ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, row[2])) + toks.slice(ti + 1).join(""), "irreg_v3", 7);
          }
        } else if (lowT === row[2] && row[2] !== row[1]) {
          /* V3 (gone) → V2 (went) */
          ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, row[1])) + toks.slice(ti + 1).join(""), "irreg_v", 8);
        } else if (lowT === row[0] && onceki !== "to") {
          /* V1 → V2 */
          if (row[1] !== row[0]) {
            ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, row[1])) + toks.slice(ti + 1).join(""), "irreg_v", 7);
          }
        } else if (lowT === row[4]) {
          /* 3. tekil -s (goes) → yalın (go) */
          ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, row[0])) + toks.slice(ti + 1).join(""), "verb_s", 8);
        } else if (lowT === row[3]) {
          /* -ing → yalın */
          ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, row[0])) + toks.slice(ti + 1).join(""), "verb_ing", 7);
        }
        break;
      }
      /* Düzenli fiil -ed / -s / -ing mutasyonu (önünde determiner/edat varsa isimdir, dokunma!) */
      var oncekiKelime = (toks[ti - 2] || "").toLowerCase().replace(/[^a-z']/g, "");
      var isimBaglami = /^(a|an|the|my|your|his|her|its|our|their|this|that|these|those|some|any|no|every|in|on|at|for|of|with|by|from|about|to|good|bad|new|old|big|small|long|short|main|open|free)$/.test(oncekiKelime);
      if (SIK_FIIL[lowT] && !isimBaglami) {
        ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, lowT.replace(/e$/, "") + "ed")) + toks.slice(ti + 1).join(""), "reg_v", 7);
        break;
      }
      if (/ed$/.test(lowT) && lowT.length > 4 && !isimBaglami) {
        var kokEd = SIK_FIIL[lowT.slice(0, -2)] ? lowT.slice(0, -2) : (SIK_FIIL[lowT.slice(0, -1)] ? lowT.slice(0, -1) : "");
        if (kokEd) {
          ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, kokEd)) + toks.slice(ti + 1).join(""), "reg_v", 8);
          break;
        }
      }
      if (/s$/.test(lowT) && !/ss$/.test(lowT) && SIK_FIIL[lowT.slice(0, -1)] && !isimBaglami) {
        var kokS = lowT.slice(0, -1);
        ekle(toks.slice(0, ti).join("") + hamT.replace(temizT, harfUyumlu(temizT, kokS)) + toks.slice(ti + 1).join(""), "verb_s", 8);
        break;
      }
    }

    /* E) -ed / -ing Sıfat, Article, Relative, Zaman/Anlam Zıtlığı */
    for (var ti2 = 0; ti2 < toks.length; ti2++) {
      var ham2 = toks[ti2], temiz2 = ham2.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""), low2 = temiz2.toLowerCase();
      if (ED_ING_CIFT[low2]) {
        ekle(toks.slice(0, ti2).join("") + ham2.replace(temiz2, harfUyumlu(temiz2, ED_ING_CIFT[low2])) + toks.slice(ti2 + 1).join(""), "ed_ing", 9);
      }
      if (ZIT_KELIME[low2]) {
        var z = ZIT_KELIME[low2][0];
        ekle(toks.slice(0, ti2).join("") + ham2.replace(temiz2, harfUyumlu(temiz2, z)) + toks.slice(ti2 + 1).join(""), "meaning_flip", 7);
      }
    }
    ekle(tekDegistir(en, /\ban\s+([aeiou][a-z]+)/i, function (m, w) { return "a " + w; }), "article", 7);
    ekle(tekDegistir(en, /\ba\s+([bcdfghjklmnpqrstvwxyz][a-z]{2,})/i, function (m, w) { return "an " + w; }), "article", 6);
    ekle(tekDegistir(en, /\b(who)\b/i, function (m, w) { return harfUyumlu(w, "which"); }), "rel", 7);
    ekle(tekDegistir(en, /\b(which)\b/i, function (m, w) { return harfUyumlu(w, "who"); }), "rel", 7);
    ekle(tekDegistir(en, /\b(Although|Though)\b/i, function (m, w) { return harfUyumlu(w, "Because"); }), "conj", 8);
    ekle(tekDegistir(en, /\b(Because)\b/i, function (m, w) { return harfUyumlu(w, "Although"); }), "conj", 8);
    ekle(tekDegistir(en, /\b(However)\b/i, function (m, w) { return harfUyumlu(w, "Therefore"); }), "conj", 8);
    ekle(tekDegistir(en, /\b(Despite)\b/i, function (m, w) { return harfUyumlu(w, "Although"); }), "conj", 8);

    /* F) Özne / İyelik Kayması (TR→EN'de "O" cinsiyetsiz olduğu için ASLA He↔She veya his↔her YAPMA!
       Bunun yerine kişi sayısını değiştir: I↔We, He/She↔They, my↔your, his/her↔their) */
    ekle(tekDegistir(en, /^I\s+(?=[a-z'])/, "We "), "subj_shift", 5);
    ekle(tekDegistir(en, /^We\s+(?=[a-z'])/, "They "), "subj_shift", 5);
    ekle(tekDegistir(en, /^He\s+(?=(?:is|was|has|does|had|will|would|can|could|should|[a-z]+ed)\b)/, "They "), "subj_shift", 5);
    ekle(tekDegistir(en, /^She\s+(?=(?:is|was|has|does|had|will|would|can|could|should|[a-z]+ed)\b)/, "They "), "subj_shift", 5);
    ekle(tekDegistir(en, /\bmy\b/i, function (m) { return harfUyumlu(m, "your"); }), "poss_shift", 5);
    ekle(tekDegistir(en, /\byour\b/i, function (m) { return harfUyumlu(m, "my"); }), "poss_shift", 5);
    ekle(tekDegistir(en, /\bhis\b/i, function (m) { return harfUyumlu(m, "their"); }), "poss_shift", 5);
    ekle(tekDegistir(en, /\bher\b/i, function (m) { return harfUyumlu(m, "their"); }), "poss_shift", 5);

    /* G) Basit şimdiki zaman olumlu → olumsuz (son çare yakın mutasyon) */
    ekle(tekDegistir(en, /^(I|You|We|They)\s+([a-z]{3,})\b/, function (m, sub, v) {
      if (/^(am|are|was|were|have|had|will|would|can|could|should|must|do|did|don't|didn't|won't|can't|never)$/i.test(v)) return m;
      return sub + " don't " + v;
    }), "polarity_gen", 4);

    return adaylar;
  }

  /* ==================== 3) Ana Cümle Çeldirici API (EN) ==================== */
  function cumleCeldirici(s, havuz, opts) {
    opts = opts || {};
    var adet = opts.adet || 3;
    var mod = opts.mod || "tanima";
    var en = temizle(typeof s === "string" ? s : (s && s.en));
    if (!en) return { liste: [], kalite: "weak", kaynaklar: [] };

    var adaylar = uretEnAdaylar(s, mod);
    /* Öncelik + hafif çeşitlilik sıralaması */
    adaylar.sort(function (a, b) { return (b.oncelik - a.oncelik) || (Math.random() - 0.5); });

    var secilen = [], kaynaklar = [], gor = {}, gruplar = {};
    gor[kanonik(en)] = 1;

    /* İlk tur: farklı gruplardan en yüksek öncelikli 3 çeldirici seç */
    for (var i = 0; i < adaylar.length && secilen.length < adet; i++) {
      var a = adaylar[i], k = kanonik(a.txt);
      if (gor[k] || gruplar[a.grup]) continue;
      gor[k] = 1; gruplar[a.grup] = 1;
      secilen.push(a.txt); kaynaklar.push(a.grup);
    }
    /* İkinci tur: hâlâ eksikse grup kısıtını gevşet */
    for (var j = 0; j < adaylar.length && secilen.length < adet; j++) {
      var a2 = adaylar[j], k2 = kanonik(a2.txt);
      if (gor[k2]) continue;
      gor[k2] = 1;
      secilen.push(a2.txt); kaynaklar.push(a2.grup);
    }

    var mutasyonSayisi = secilen.length;

    /* Havuz yedeklemesi (sadece 3'ten az kaldıysa — en yüksek içerik örtüşmesiyle!) */
    if (secilen.length < adet && Array.isArray(havuz) && havuz.length) {
      var icEn = icerikKelimeleri(en), icSet = {};
      icEn.forEach(function (w) { icSet[w] = 1; });
      var enLen = kelimeler(en).length;
      var ilkK = (kelimeler(en)[0] || "");
      var skorlu = [];
      for (var hi = 0; hi < havuz.length; hi++) {
        var h = havuz[hi], hen = temizle(typeof h === "string" ? h : (h && h.en));
        if (!hen) continue;
        var hk = kanonik(hen);
        if (gor[hk]) continue;
        var hIc = icerikKelimeleri(hen), ortak = 0;
        hIc.forEach(function (w) { if (icSet[w]) ortak++; });
        var lenFark = Math.abs(kelimeler(hen).length - enLen);
        var ayniIlk = (kelimeler(hen)[0] === ilkK) ? 3 : 0;
        var skor = ortak * 4 + ayniIlk + Math.max(0, 4 - lenFark) + Math.random() * 0.4;
        skorlu.push({ txt: hen, skor: skor, k: hk });
      }
      skorlu.sort(function (x, y) { return y.skor - x.skor; });
      for (var si = 0; si < skorlu.length && secilen.length < adet; si++) {
        if (gor[skorlu[si].k]) continue;
        gor[skorlu[si].k] = 1;
        secilen.push(skorlu[si].txt); kaynaklar.push("havuz");
      }
    }

    var kalite = mutasyonSayisi >= adet ? "strong" : (mutasyonSayisi >= 2 ? "good" : "weak");
    return { liste: secilen.slice(0, adet), kalite: kalite, kaynaklar: kaynaklar };
  }

  /* ==================== 4) TR Çeldirici (EN → TR çeviri soruları) ==================== */
  var TR_ZIT = [
    [/\bdün\b/gi, "yarın"], [/\byarın\b/gi, "dün"], [/\bbugün\b/gi, "dün"],
    [/\bşimdi\b/gi, "sonra"], [/\bsonra\b/gi, "önce"], [/\bönce\b/gi, "sonra"],
    [/\bsabah\b/gi, "akşam"], [/\bakşam\b/gi, "sabah"], [/\bgece\b/gi, "sabah"],
    [/\bher zaman\b/gi, "hiç"], [/\bhiç\b/gi, "her zaman"], [/\basla\b/gi, "her zaman"],
    [/\bburada\b/gi, "orada"], [/\borada\b/gi, "burada"],
    [/\berken\b/gi, "geç"], [/\bgeç\b/gi, "erken"],
    [/\bvar\b/gi, "yok"], [/\byok\b/gi, "var"],
    [/\bçok\b/gi, "az"], [/\bherkes\b/gi, "kimse"], [/\bkimse\b/gi, "herkes"],
    [/\bbiraz\b/gi, "çok"], [/\byeni\b/gi, "eski"], [/\beski\b/gi, "yeni"],
    [/\bgeçen hafta\b/gi, "gelecek hafta"], [/\bgelecek hafta\b/gi, "geçen hafta"],
    [/\bbenim\b/gi, "senin"], [/\bsenin\b/gi, "benim"], [/\bbizim\b/gi, "onların"],
    [/\bbana\b/gi, "sana"], [/\bsana\b/gi, "bana"]
  ];
  var TR_YUKLEM = [
    /* Olumsuz → Olumlu */
    [/m[ıiuü]yorum([.!?]*)$/i, "yorum$1"],
    [/m[ıiuü]yorsun([.!?]*)$/i, "yorsun$1"],
    [/m[ıiuü]yor([.!?]*)$/i, "yor$1"],
    [/m[ae]dim([.!?]*)$/i, "dim$1"],
    [/m[ae]din([.!?]*)$/i, "din$1"],
    [/m[ae]d[ıi]([.!?]*)$/i, "dı$1"],
    [/m[ae]y[ae]c[ae][ğg]im([.!?]*)$/i, "yeceğim$1"],
    [/\bdeğilim([.!?]*)$/i, "im$1"],
    [/\bdeğil([.!?]*)$/i, "$1"],
    /* Güvenli Türkçe yüklem dönüşümleri (ünlü daralması bozulmasın) */
    [/arıyoruz([.!?]*)$/i, "aramıyoruz$1"],
    [/arıyorum([.!?]*)$/i, "aramıyorum$1"],
    [/gidiyorum([.!?]*)$/i, "gitmiyorum$1"],
    [/geliyorum([.!?]*)$/i, "gelmiyorum$1"],
    [/yapıyorum([.!?]*)$/i, "yapmıyorum$1"],
    [/ediyorum([.!?]*)$/i, "etmiyorum$1"],
    [/çalışıyorum([.!?]*)$/i, "çalışmıyorum$1"],
    [/oluyor([.!?]*)$/i, "olmuyor$1"],
    [/([bcçdfgğhjklmnprsştvyz])ebilirim([.!?]*)$/i, "$1emem$2"],
    [/([bcçdfgğhjklmnprsştvyz])abilirim([.!?]*)$/i, "$1amam$2"],
    [/([bcçdfgğhjklmnprsştvyz])ebilir([.!?]*)$/i, "$1emez$2"],
    [/([bcçdfgğhjklmnprsştvyz])abilir([.!?]*)$/i, "$1amaz$2"],
    [/gerekir([.!?]*)$/i, "gerekmez$1"],
    [/gerekiyor([.!?]*)$/i, "gerekmiyor$1"],
    [/lazım([.!?]*)$/i, "gerek yok$1"],
    [/istiyorum([.!?]*)$/i, "istemiyorum$1"],
    [/istemiyorum([.!?]*)$/i, "istiyorum$1"],
    [/biliyorum([.!?]*)$/i, "bilmiyorum$1"],
    [/bilmiyorum([.!?]*)$/i, "biliyorum$1"],
    [/severim([.!?]*)$/i, "sevmem$1"],
    [/seviyorum([.!?]*)$/i, "sevmiyorum$1"],
    /* Zaman / Kişi / 3. tekil & çoğul yüklem değişimi */
    [/([bcçdfgğhjklmnprsştvyz])acak([.!?]*)$/i, "$1mayacak$2"],
    [/([bcçdfgğhjklmnprsştvyz])ecek([.!?]*)$/i, "$1meyecek$2"],
    [/([bcçdfgğhjklmnprsştvyz])acaktı([.!?]*)$/i, "$1mayacaktı$2"],
    [/([bcçdfgğhjklmnprsştvyz])ecekti([.!?]*)$/i, "$1meyecekti$2"],
    [/([bcçdfgğhjklmnprsştvyz])ıyoruz([.!?]*)$/i, "$1yorduk$2"],
    [/([bcçdfgğhjklmnprsştvyz])iyoruz([.!?]*)$/i, "$1yorduk$2"],
    [/([bcçdfgğhjklmnprsştvyz])uyoruz([.!?]*)$/i, "$1yorduk$2"],
    [/([bcçdfgğhjklmnprsştvyz])üyoruz([.!?]*)$/i, "$1yorduk$2"],
    [/([bcçdfgğhjklmnprsştvyz])ıyorlar([.!?]*)$/i, "$1yorlardı$2"],
    [/([bcçdfgğhjklmnprsştvyz])iyorlar([.!?]*)$/i, "$1yorlardı$2"],
    [/([bcçdfgğhjklmnprsştvyz])malıdır([.!?]*)$/i, "$1mamalıdır$2"],
    [/([bcçdfgğhjklmnprsştvyz])melidir([.!?]*)$/i, "$1memelidir$2"],
    [/([bcçdfgğhjklmnprsştvyz])malı([.!?]*)$/i, "$1mamalı$2"],
    [/([bcçdfgğhjklmnprsştvyz])meli([.!?]*)$/i, "$1memeli$2"],
    [/([bcçdfgğhjklmnprsştvyz])olmuştur([.!?]*)$/i, "$1olmamıştır$2"],
    [/([bcçdfgğhjklmnprsştvyz])mıştır([.!?]*)$/i, "$1mamıştır$2"],
    [/([bcçdfgğhjklmnprsştvyz])miştir([.!?]*)$/i, "$1memiştir$2"],
    [/([bcçdfgğhjklmnprsştvyz])muştur([.!?]*)$/i, "$1mamıştır$2"],
    [/([bcçdfgğhjklmnprsştvyz])müştür([.!?]*)$/i, "$1memiştir$2"],
    [/([bcçdfgğhjklmnprsştvyz])madı([.!?]*)$/i, "$1dı$2"],
    [/([bcçdfgğhjklmnprsştvyz])medi([.!?]*)$/i, "$1di$2"],
    [/([bcçdfgğhjklmnprsştvyz])mazdı([.!?]*)$/i, "$1ırdı$2"],
    [/([bcçdfgğhjklmnprsştvyz])mezdi([.!?]*)$/i, "$1erdi$2"],
    [/([bcçdfgğhjklmnprsştvyz])ardım([.!?]*)$/i, "$1mazdım$2"],
    [/([bcçdfgğhjklmnprsştvyz])erdim([.!?]*)$/i, "$1mezdim$2"],
    [/([bcçdfgğhjklmnprsştvyz])d[ıi]lar([.!?]*)$/i, "$1madılar$2"],
    [/([bcçdfgğhjklmnprsştvyz])t[ıi]lar([.!?]*)$/i, "$1madılar$2"],
    [/([bcçdfgğhjklmnprsştvyz])ldü([.!?]*)$/i, "$1lmedi$2"],
    [/([bcçdfgğhjklmnprsştvyz])ld[ıi]([.!?]*)$/i, "$1lmadı$2"],
    [/yorum([.!?]*)$/i, "yordum$1"],
    [/yordum([.!?]*)$/i, "yorum$1"],
    [/yorsun([.!?]*)$/i, "yorum$1"],
    [/yor([.!?]*)$/i, "yordu$1"],
    [/eceğim([.!?]*)$/i, "tim$1"],
    [/acağım([.!?]*)$/i, "tım$1"],
    [/dim([.!?]*)$/i, "din$1"],
    [/dım([.!?]*)$/i, "dın$1"],
    [/dum([.!?]*)$/i, "dun$1"],
    [/düm([.!?]*)$/i, "dün$1"],
    [/tim([.!?]*)$/i, "tin$1"],
    [/tım([.!?]*)$/i, "tın$1"]
  ];

  function trCeldirici(s, havuz, opts) {
    opts = opts || {};
    var adet = opts.adet || 3;
    var trStr = temizle(typeof s === "string" ? s : (s && s.tr));
    if (!trStr) return { liste: [], kalite: "weak" };

    var secilen = [], gor = {};
    gor[norm(trStr)] = 1;

    function ekleTr(yeni) {
      yeni = noktalamaKoru(trStr, yeni);
      if (!yeni || yeni.length < 2) return;
      var k = norm(yeni);
      if (gor[k]) return;
      gor[k] = 1;
      secilen.push(yeni);
    }

    /* 1) Türkçe zaman/yer/kişi zıtlıkları */
    for (var i = 0; i < TR_ZIT.length && secilen.length < adet; i++) {
      var m = trStr.match(TR_ZIT[i][0]);
      if (m) {
        var rep = harfUyumlu(m[0], TR_ZIT[i][1]);
        ekleTr(trStr.replace(TR_ZIT[i][0], rep));
      }
    }
    /* 2) Yüklem olumsuzluk / zaman / kişi mutasyonları */
    for (var j = 0; j < TR_YUKLEM.length && secilen.length < adet; j++) {
      if (TR_YUKLEM[j][0].test(trStr)) {
        ekleTr(trStr.replace(TR_YUKLEM[j][0], TR_YUKLEM[j][1]));
      }
    }

    var mutSay = secilen.length;

    /* 3) Eksik kalırsa havuzdan en yüksek ortak Türkçe kelime + yakın uzunluk */
    if (secilen.length < adet && Array.isArray(havuz) && havuz.length) {
      var trW = kelimeler(trStr), wSet = {};
      trW.forEach(function (w) { if (w.length > 2) wSet[w] = 1; });
      var skorlu = [];
      for (var hi = 0; hi < havuz.length; hi++) {
        var h = havuz[hi], htr = temizle(typeof h === "string" ? h : (h && h.tr));
        if (!htr) continue;
        var hk = norm(htr);
        if (gor[hk]) continue;
        var hw = kelimeler(htr), ortak = 0;
        hw.forEach(function (w) { if (wSet[w]) ortak++; });
        var lenF = Math.abs(hw.length - trW.length);
        var sonBenzer = (htr.slice(-3).toLowerCase() === trStr.slice(-3).toLowerCase()) ? 2 : 0;
        skorlu.push({ txt: htr, k: hk, skor: ortak * 4 + sonBenzer + Math.max(0, 4 - lenF) + Math.random() * 0.4 });
      }
      skorlu.sort(function (a, b) { return b.skor - a.skor; });
      for (var si = 0; si < skorlu.length && secilen.length < adet; si++) {
        if (gor[skorlu[si].k]) continue;
        gor[skorlu[si].k] = 1;
        secilen.push(skorlu[si].txt);
      }
    }
    return { liste: secilen.slice(0, adet), kalite: mutSay >= 2 ? "strong" : (mutSay >= 1 ? "good" : "weak") };
  }

  /* ==================== 5) Aynı Gramer Sınıfından Kelime Çeldirici ==================== */
  function kelimeCeldirici(cevap, cumle, havuz, adet) {
    adet = adet || 3;
    var low = String(cevap || "").toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, "");
    if (!low) return [];
    var out = [], gor = {};
    gor[low] = 1;
    function ekle(w) {
      w = String(w || "").trim();
      var wl = w.toLowerCase();
      if (!wl || gor[wl] || wl.length < 1) return;
      gor[wl] = 1;
      out.push(harfUyumlu(cevap, wl));
    }

    /* 1) Düzensiz fiil formları */
    if (FIIL_MAP[low]) {
      karistir(FIIL_MAP[low]).forEach(function (f) { if (out.length < adet) ekle(f); });
    }
    /* 2) Kapalı gramer sınıfı (edat, yardımcı fiil, modal, bağlaç, article, pronoun, -ed/-ing) */
    if (out.length < adet && SINIF_HARITA[low]) {
      var sinif = GRAMER_SINIF[SINIF_HARITA[low][0]];
      karistir(sinif).forEach(function (w) { if (out.length < adet) ekle(w); });
    }
    /* 3) Kelime Ailesi (DHKelimeDerinlik varsa) */
    if (out.length < adet && global.DHKelimeDerinlik && Array.isArray(global.DHKelimeDerinlik.AILELER)) {
      for (var ai = 0; ai < global.DHKelimeDerinlik.AILELER.length; ai++) {
        var fam = global.DHKelimeDerinlik.AILELER[ai];
        if (fam.sec && fam.sec.some(function (x) { return x.toLowerCase() === low; })) {
          karistir(fam.sec).forEach(function (x) { if (out.length < adet) ekle(x); });
          break;
        }
      }
    }
    /* 4) Düzenli çekim morfolojisi (-s / -ed / -ing / yalın) */
    if (out.length < adet && /^[a-z]{3,}$/.test(low)) {
      var kok = low;
      if (/ing$/.test(low) && low.length > 5) kok = low.slice(0, -3);
      else if (/ied$/.test(low)) kok = low.slice(0, -3) + "y";
      else if (/ed$/.test(low) && low.length > 4) kok = low.slice(0, -2);
      else if (/ies$/.test(low)) kok = low.slice(0, -3) + "y";
      else if (/s$/.test(low) && !/ss$/.test(low) && low.length > 4) kok = low.slice(0, -1);
      if (kok.length >= 3 && (SIK_FIIL[kok] || /(ed|ing)$/.test(low))) {
        var formlar = [kok, kok + (kok.slice(-1) === "e" ? "d" : "ed"), kok.replace(/e$/, "") + "ing", kok + (/(s|x|z|ch|sh)$/.test(kok) ? "es" : "s")];
        karistir(formlar).forEach(function (f) { if (out.length < adet) ekle(f); });
      }
    }
    /* 5) Havuzdan benzer son ek / benzer uzunluk kelimeler */
    if (out.length < adet && Array.isArray(havuz)) {
      var son2 = low.slice(-2);
      var adayW = [];
      havuz.forEach(function (x) {
        var metin = typeof x === "string" ? x : (x && x.en) || "";
        metin.split(/\s+/).forEach(function (t) {
          var c = t.replace(/[^A-Za-z']/g, "").toLowerCase();
          if (c.length >= 2 && !gor[c]) {
            var p = (c.slice(-2) === son2 ? 3 : 0) + Math.max(0, 3 - Math.abs(c.length - low.length));
            adayW.push({ w: c, p: p + Math.random() * 0.5 });
          }
        });
      });
      adayW.sort(function (a, b) { return b.p - a.p; });
      for (var wi = 0; wi < adayW.length && out.length < adet; wi++) ekle(adayW[wi].w);
    }
    return out.slice(0, adet);
  }

  /* ==================== 6) Hedefli Gramer Boşluk Sorusu ==================== */
  function gramerSorusu(s, havuz) {
    var en = temizle(typeof s === "string" ? s : (s && s.en));
    if (!en) return null;
    var ws = en.split(/\s+/);
    if (ws.length < 3) return null;

    var adaylar = [];
    for (var i = 0; i < ws.length; i++) {
      var temiz = ws[i].replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, "");
      var low = temiz.toLowerCase();
      if (!low || low.length < 1) continue;
      var puan = 0;
      /* Öncelik 1: Edat, Yardımcı Fiil, Modal, Bağlaç, -ed/-ing sıfat */
      if (SINIF_HARITA[low]) puan = 10;
      /* Öncelik 2: Düzensiz fiil */
      else if (FIIL_MAP[low]) puan = 9;
      /* Öncelik 3: Düzenli çekimli fiil (-ed / -ing / sık fiil) */
      else if (SIK_FIIL[low] || (low.length > 4 && /(ed|ing)$/.test(low))) puan = 7;
      else if (i > 0 && i < ws.length - 1 && low.length >= 3) puan = 2;
      if (puan > 0) adaylar.push({ idx: i, w: temiz, puan: puan + Math.random() * 1.5 });
    }
    if (!adaylar.length) return null;
    adaylar.sort(function (a, b) { return b.puan - a.puan; });

    for (var k = 0; k < Math.min(4, adaylar.length); k++) {
      var pick = adaylar[k];
      var cel = kelimeCeldirici(pick.w, en, havuz, 3);
      if (cel.length >= 3) {
        var display = ws.slice();
        display[pick.idx] = ws[pick.idx].replace(pick.w, "_____");
        var ops = karistir([pick.w].concat(cel.slice(0, 3)));
        return {
          display: display.join(" "),
          answer: pick.w,
          options: ops,
          correctIndex: ops.indexOf(pick.w)
        };
      }
    }
    return null;
  }

  /* ==================== 7) Cümle Kurma (TUR.kur) Akıllı Yalancı Taşlar ==================== */
  function yalanciTaslar(en, havuz, adet) {
    adet = adet || 2;
    var ws = temizle(en).split(/\s+/).map(function (w) { return w.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""); }).filter(Boolean);
    var mevcut = {};
    ws.forEach(function (w) { mevcut[w.toLowerCase()] = 1; });
    var sonuc = [];
    for (var i = 0; i < ws.length && sonuc.length < adet; i++) {
      var low = ws[i].toLowerCase();
      if (SINIF_HARITA[low] || FIIL_MAP[low] || SIK_FIIL[low]) {
        var cels = kelimeCeldirici(ws[i], en, [], 2);
        for (var j = 0; j < cels.length && sonuc.length < adet; j++) {
          var cl = cels[j].toLowerCase();
          if (!mevcut[cl]) {
            mevcut[cl] = 1;
            sonuc.push(cl);
          }
        }
      }
    }
    /* Eksik kalırsa havuzdan kısa/orta kelime ekle */
    if (sonuc.length < adet && Array.isArray(havuz)) {
      for (var hi = 0; hi < havuz.length && sonuc.length < adet; hi++) {
        var t = (typeof havuz[hi] === "string" ? havuz[hi] : (havuz[hi] && havuz[hi].en) || "").split(/\s+/);
        for (var ti = 0; ti < t.length && sonuc.length < adet; ti++) {
          var c = t[ti].replace(/[^A-Za-z']/g, "").toLowerCase();
          if (c.length >= 2 && !mevcut[c]) { mevcut[c] = 1; sonuc.push(c); }
        }
      }
    }
    return sonuc.slice(0, adet);
  }

  global.DHCeldirici = {
    SURUM: "1",
    cumleCeldirici: cumleCeldirici,
    trCeldirici: trCeldirici,
    kelimeCeldirici: kelimeCeldirici,
    gramerSorusu: gramerSorusu,
    yalanciTaslar: yalanciTaslar,
    kanonik: kanonik,
    ortusmeOrani: ortusmeOrani
  };
})(typeof window !== "undefined" ? window : globalThis);
