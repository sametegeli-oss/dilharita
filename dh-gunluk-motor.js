/* dh-gunluk-motor.js — v1 (v770)
   ==========================================================================
   3 çekirdek pedagojik motor tek hafif dosyada:
     1) 🧭 Tek Düğmelik "Bugünün 15 Dakikalık Akışı" (index.html koç akışı)
     2) 💬 "Günlük Hayatta Nasıl Denir?" (Aktif ↔ Pasif / Resmi ↔ Doğal katmanı)
     3) 🧠 İnatçı Kart (Leech) Kurtarma Modalı (L1 kök neden + hafıza ipucu + GIF)
   Tamamen çevrimdışı çalışır; AI anahtarı varsa kalıcı önbellekli zenginleştirme sunar.
*/
(function (global) {
  "use strict";
  if (global.DHGunluk) return;

  var K_GUNLUK_CACHE = "dh-gunluk-cache-v1";
  var K_LEECH_CACHE  = "dh-leech-cache-v1";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isoDay() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function normKey(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
  }
  function readJson(k, def) {
    try { return JSON.parse(localStorage.getItem(k) || "null") || def; } catch (e) { return def; }
  }
  function writeJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function konus(metin, hiz) {
    try {
      if (!global.speechSynthesis || !metin) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(metin));
      u.lang = "en-US";
      u.rate = hiz || 0.94;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function aiVar() {
    try { return !!(global.DHProviders && DHProviders.chat && (!DHProviders.realHasAnyKey || DHProviders.realHasAnyKey())); } catch (e) { return false; }
  }
  function aiSor(sistem, istem, maxTok) {
    if (!aiVar()) return Promise.resolve(null);
    return Promise.race([
      global.DHProviders.chat([{ role: "system", content: sistem }, { role: "user", content: istem }], { max_tokens: maxTok || 360, temperature: 0.35, title: "Günlük Dil & Hafıza Koçu" }),
      new Promise(function (r) { setTimeout(function () { r(null); }, 13000); })
    ]).then(function (t) { return typeof t === "string" ? t : (t && t.text) || null; }).catch(function () { return null; });
  }
  function jsonCoz(t) {
    if (!t) return null;
    if (typeof t === "object") return t;
    var s = String(t).trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var i = s.indexOf("{"), j = s.lastIndexOf("}");
    if (i < 0 || j <= i) return null;
    try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { return null; }
  }

  /* =========================================================================
     1) 💬 "GÜNLÜK HAYATTA NASIL DENİR?" (AKTİF ↔ PASİF / RESMİ ↔ DOĞAL)
     ========================================================================= */
  var RESMI_SOZLUK = [
    [/\bcommence(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "started" : e === "s" ? "starts" : e === "ing" ? "starting" : "start"; }],
    [/\bterminate(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "ended" : e === "s" ? "ends" : e === "ing" ? "ending" : "end"; }],
    [/\bpurchase(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "bought" : e === "s" ? "buys" : e === "ing" ? "buying" : "buy"; }],
    [/\breside(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "lived" : e === "s" ? "lives" : e === "ing" ? "living" : "live"; }],
    [/\bassist(ed|s|ing)?\b/gi, function (_, e) { return e === "ed" ? "helped" : e === "s" ? "helps" : e === "ing" ? "helping" : "help"; }],
    [/\binquire(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "asked" : e === "s" ? "asks" : e === "ing" ? "asking" : "ask"; }],
    [/\brequire(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "needed" : e === "s" ? "needs" : e === "ing" ? "needing" : "need"; }],
    [/\bobtain(ed|s|ing)?\b/gi, function (_, e) { return e === "ed" ? "got" : e === "s" ? "gets" : e === "ing" ? "getting" : "get"; }],
    [/\bpostpone(d|s|ing)?\b/gi, function (_, e) { return e === "d" ? "put off" : e === "s" ? "puts off" : e === "ing" ? "putting off" : "put off"; }],
    [/\bsufficient\b/gi, "enough"],
    [/\bapproximately\b/gi, "about"],
    [/\bprior to\b/gi, "before"],
    [/\bin order to\b/gi, "to"],
    [/\bnevertheless\b/gi, "still / even so"],
    [/\bfurthermore\b/gi, "also"],
    [/\bconsequently\b/gi, "so"],
    [/\bhowever,\s*/gi, "But "],
    [/\bregret to inform you that\b/gi, "am sorry to tell you that"],
    [/\bthe rain began\b/gi, "it started to rain"],
    [/\bput up the tent\b/gi, "set up the tent"]
  ];

  function basHarf(s) {
    s = String(s || "").trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function gunlukKarsilik(en) {
    var ham = String(en || "").trim();
    if (!ham || ham.split(/\s+/).length < 3) return null;

    var key = normKey(ham);
    var cache = readJson(K_GUNLUK_CACHE, {});
    if (cache[key] && cache[key].gunluk) return cache[key];

    /* 1) Devrik / Edebî kalıplar (C1/C2 pasif tanıma → günlük B1 konuşma karşılığı) */
    var m;
    if ((m = ham.match(/^\s*(?:scarcely|hardly|barely)\s+had\s+(\S+(?:\s+\S+)?)\s+(.+?)\s+when\s+(.+)$/i))) {
      var g1 = "As soon as " + m[1].toLowerCase() + " " + m[2].trim() + ", " + m[3].trim();
      g1 = g1.replace(/\bput up the tent\b/i, "set up the tent").replace(/\bthe rain began\b/i, "it started to rain");
      return { resmi: true, tur: "edebi", etiket: "📖 Edebî / Devrik → 💬 Günlükte böyle denir", gunluk: basHarf(g1), aciklama: "Konuşurken 'As soon as...' kullan; 'Scarcely/Hardly had... when...' yapısını görünce tanıman yeterli." };
    }
    if ((m = ham.match(/^\s*no\s+sooner\s+had\s+(\S+(?:\s+\S+)?)\s+(.+?)\s+than\s+(.+)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Edebî / Devrik → 💬 Günlükte böyle denir", gunluk: basHarf("As soon as " + m[1].toLowerCase() + " " + m[2].trim() + ", " + m[3].trim()), aciklama: "'No sooner had... than...' yazınsal yapıdır; günlük konuşmada 'As soon as...' doğal karşılanır." };
    }
    if ((m = ham.match(/^\s*not\s+only\s+(did|had|does|do|is|are|was|were)\s+(\S+)\s+(.+?)(?:,\s*but\s+|\s+but\s+)(.+)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Vurgulu Devrik → 💬 Günlükte böyle denir", gunluk: basHarf(m[2] + " " + m[3].trim() + ", and " + m[4].replace(/\balso\b/i, "also").trim()), aciklama: "Günlük konuşmada düz cümle + 'and also' çok daha doğal akar." };
    }
    if ((m = ham.match(/^\s*(seldom|rarely)\s+(have|has|had|do|does|did)\s+(\S+)\s+(.+)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Resmi Devrik → 💬 Günlükte böyle denir", gunluk: basHarf(m[3] + " rarely " + m[4].trim()), aciklama: "Özne + 'rarely / hardly ever' sırası günlük konuşmanın standart hâlidir." };
    }
    if ((m = ham.match(/^\s*never\s+(have|had)\s+(\S+)\s+(.+)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Dramatik Devrik → 💬 Günlükte böyle denir", gunluk: basHarf(m[2] + " " + m[1].toLowerCase() + " never " + m[3].trim()), aciklama: "Günlükte 'I've never...' düz sırasıyla söylenir." };
    }
    if ((m = ham.match(/^\s*little\s+did\s+(\S+)\s+know\s*(.*)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Hikâye Dili → 💬 Günlükte böyle denir", gunluk: basHarf(m[1] + " had no idea " + m[2].trim()), aciklama: "Konuşmada 'had no idea' çok daha doğal ve sıktır." };
    }
    if ((m = ham.match(/^\s*had\s+(\S+)\s+known\s*(.+?),\s*(.+)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Resmi Koşul → 💬 Günlükte böyle denir", gunluk: basHarf("If " + m[1].toLowerCase() + " had known " + m[2].trim() + ", " + m[3].trim()), aciklama: "'Had I known...' resmîdir; günlük konuşmada 'If I had known...' kullanılır." };
    }
    if ((m = ham.match(/^\s*were\s+(\S+)\s+to\s+(.+?),\s*(.+)$/i))) {
      return { resmi: true, tur: "edebi", etiket: "📖 Resmi Koşul → 💬 Günlükte böyle denir", gunluk: basHarf("If " + m[1].toLowerCase() + " " + m[2].trim() + ", " + m[3].trim()), aciklama: "'Were I to...' yerine konuşmada doğrudan 'If I...' kalıbı kullanılır." };
    }
    if ((m = ham.match(/^\s*should\s+you\s+(.+?),\s*(.+)$/i))) {
      return { resmi: true, tur: "resmi", etiket: "💼 Resmi Yazışma → 💬 Günlükte böyle denir", gunluk: basHarf("If you " + m[1].trim() + ", " + m[2].trim()), aciklama: "'Should you need...' iş e-postalarında kullanılır; konuşmada 'If you need...' doğaldır." };
    }
    if (/^\s*(under no circumstances|in no way|only after|only when|not until)\b/i.test(ham)) {
      return { resmi: true, tur: "edebi", etiket: "📖 Resmi / Devrik Yapı", gunluk: "You should never... / Only after..., (düz sıra)", aciklama: "Bu tür başa alınan olumsuz/vurgulu devrik yapılar pasif tanıma içindir; konuşurken düz özne + fiil sırasını kullan." };
    }

    /* 2) Resmi kelime içeren cümleler */
    var donus = ham;
    var degisti = false;
    for (var i = 0; i < RESMI_SOZLUK.length; i++) {
      var onceki = donus;
      donus = donus.replace(RESMI_SOZLUK[i][0], RESMI_SOZLUK[i][1]);
      if (donus !== onceki) degisti = true;
    }
    if (degisti && normKey(donus) !== key) {
      return {
        resmi: true,
        tur: "resmi",
        etiket: "💼 Resmi / Kitabî → 💬 Günlük konuşmada",
        gunluk: basHarf(donus),
        aciklama: "Yazılı/resmî ifadeyi günlük sohbette bu daha sade hâliyle kullanabilirsin."
      };
    }
    return null;
  }

  function gunlukKutuEl(en, tr) {
    var bil = gunlukKarsilik(en);
    if (!bil) return null;
    var el = document.createElement("div");
    el.className = "dh-gunluk-kutu";
    el.style.cssText = "margin:8px 0;padding:11px 13px;border-radius:12px;background:#ecfdf5;border:1.5px solid #34d399;color:#0f172a;text-align:left;font-size:13.5px;line-height:1.45";
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">' +
        '<span style="font-size:11.5px;font-weight:800;color:#065f46">' + esc(bil.etiket || "💬 Günlük konuşmada en doğal hâli") + '</span>' +
        '<div style="display:flex;gap:5px">' +
          '<button type="button" data-gksay style="padding:3px 8px;border-radius:8px;border:1px solid #34d399;background:#ffffff;color:#065f46;font:700 11.5px/1.2 inherit;cursor:pointer">🔊 Dinle</button>' +
          (aiVar() && !bil.ai ? '<button type="button" data-gkai style="padding:3px 8px;border-radius:8px;border:1px solid #818cf8;background:#eef2ff;color:#312e81;font:700 11.5px/1.2 inherit;cursor:pointer">✨ AI Doğal Hâli</button>' : '') +
        '</div>' +
      '</div>' +
      '<div data-gkmetin style="font-size:15.5px;font-weight:800;color:#0f172a">' + esc(bil.gunluk) + '</div>' +
      '<div data-gkacik style="font-size:12px;color:#334155;margin-top:3px">' + esc(bil.aciklama || "") + '</div>';

    var sb = el.querySelector("[data-gksay]");
    if (sb) sb.onclick = function () { konus(el.querySelector("[data-gkmetin]").textContent, 0.94); };
    var ab = el.querySelector("[data-gkai]");
    if (ab) ab.onclick = async function () {
      ab.disabled = true; ab.textContent = "⏳…";
      var raw = await aiSor(
        "Sen Türk öğrencilere doğal günlük İngilizce öğreten bir koçsun. Yalnız JSON döndür.",
        'Cümle: "' + en + '"\nTürkçe: "' + (tr || "") + '"\nJSON: {"gunluk":"Günlük sohbette anadili İngilizce olan birinin söyleyeceği en doğal B1 eşdeğer cümle","aciklama":"Farkı 1 kısa Türkçe cümlede açıkla"}',
        220
      );
      var j = jsonCoz(raw);
      if (j && j.gunluk) {
        el.querySelector("[data-gkmetin]").textContent = j.gunluk;
        if (j.aciklama) el.querySelector("[data-gkacik]").textContent = j.aciklama;
        var cache = readJson(K_GUNLUK_CACHE, {});
        cache[normKey(en)] = { resmi: true, ai: true, etiket: "💬 Günlük konuşmada en doğal hâli (AI · Hafızadan)", gunluk: j.gunluk, aciklama: j.aciklama || bil.aciklama };
        var ks = Object.keys(cache);
        if (ks.length > 300) delete cache[ks[0]];
        writeJson(K_GUNLUK_CACHE, cache);
        ab.textContent = "✓ Kaydedildi";
      } else {
        ab.disabled = false; ab.textContent = "✨ AI Doğal Hâli";
      }
    };
    return el;
  }

  /* =========================================================================
     2) 🧠 İNATÇI KART (LEECH) KURTARMA MODALI (L1 KÖK NEDEN + MNEMONIC + GIF)
     ========================================================================= */
  function l1Teshis(en, tr) {
    var s = String(en || "");
    if (/^\s*(scarcely|hardly|barely|no sooner|seldom|rarely|not only|little did|never have|never had)\b/i.test(s)) {
      return {
        tur: "Devrik Edebî Yapı (Inversion)",
        neden: "Olumsuz/sınırlayıcı zarf cümle başına gelince İngilizcede yardımcı fiil özneden önce gelir (had we...).",
        ipucu: "Bunu konuşurken ezbere üretmeye çalışma — sadece görünce tanı; konuşurken 'As soon as...' kullan!",
        klinik: "word-order"
      };
    }
    if (/\b(have|has)\s+(been\s+)?[a-z]+(ed|en|nt|wn|ne)\b|\b(since|for|yet|already)\b/i.test(s)) {
      return {
        tur: "Present Perfect vs Geçmiş Zaman",
        neden: "Türkçede hem '-di' hem 'süren geçmiş' tek zamanla anlatılır; İngilizce bugüne bağlı etkiyi have/has + V3 ile ayırır.",
        ipucu: "Cümlede 'since / for / yet / already' veya bugüne uzanan etki varsa → have/has + V3 köprüsünü kur!",
        klinik: "tense-contrast"
      };
    }
    if (/\b(depend(?:s|ed|ing)? on|listen(?:s|ed|ing)? to|married to|good at|bad at|explain(?:s|ed|ing)? .* to|discuss(?:es|ed|ing)?|interested in|afraid of|look(?:s|ed|ing)? forward to)\b/i.test(s)) {
      return {
        tur: "Fiil + Edat Eşleşmesi (L1 Girişimi)",
        neden: "Türkçe ekler (-e/-de/-den/-ile) İngilizce edatlarla birebir örtüşmez (ör. married TO, depend ON, discuss Ø).",
        ipucu: "Fiili tek başına değil, edatıyla birlikte TEK KELİME gibi blok hâlinde sesli tekrar et!",
        klinik: "prepositions"
      };
    }
    if (/\b(could you tell me|do you know|i don't know|wonder)\s+(where|what|when|why|how|if|whether)\b/i.test(s)) {
      return {
        tur: "Dolaylı Soru Kelime Sırası",
        neden: "Soru cümlesi baştaki 'Could you tell me' içinde zaten sorulduğu için ikinci kısım DÜZ cümle sırasına döner.",
        ipucu: "İlk parça soru, ikinci parça düz cümle: '...where the station IS' (is the station ❌).",
        klinik: "word-order"
      };
    }
    if (/\b(a|an|the)\s+[a-z]+\b/i.test(s) && /\b(advice|information|sun|moon|engineer|doctor|teacher)\b/i.test(s)) {
      return {
        tur: "Tanımlıklar (a / an / the / Ø)",
        neden: "Türkçede 'the' karşılığı olmadığı için belirli nesneler ve meslekler (a teacher) kolayca atlanır.",
        ipucu: "İki kişi de HANGİ nesneden bahsedildiğini biliyorsa 'the', tekil genel/meslek ise 'a/an' ekle.",
        klinik: "articles"
      };
    }
    return {
      tur: "Kalıp & Akış Pekiştirme",
      neden: "Cümleyi kelime kelime Türkçeden çevirmek yerine 2–3 kelimelik anlam bloklarına bölmek hatırlamayı 2 kat hızlandırır.",
      ipucu: "Gözünü kapat, cümleyi kendi yaşadığın gerçek bir ana (ofis, ev, seyahat) yerleştirip 2 kez sesli söyle.",
      klinik: "be-traps"
    };
  }

  function leechKurtarAc(en, tr, opts) {
    opts = opts || {};
    var eski = document.getElementById("dhLeechModal");
    if (eski) eski.remove();

    var key = normKey(en);
    var cache = readJson(K_LEECH_CACHE, {});
    var kay = cache[key] || null;
    var diag = l1Teshis(en, tr);
    var gun = gunlukKarsilik(en);

    var ov = document.createElement("div");
    ov.id = "dhLeechModal";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483550;background:rgba(10,15,30,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto";
    ov.innerHTML =
      '<div style="width:min(580px,100%);max-height:92vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:20px;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.4);font:500 14.5px/1.5 Figtree,system-ui,sans-serif">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
          '<div><span style="display:inline-block;padding:3px 9px;border-radius:99px;background:#fef3c7;color:#92400e;font-size:11.5px;font-weight:800">🧩 İnatçı Kart Kurtarma · ' + esc(diag.tur) + '</span>' +
          '<h3 style="margin:6px 0 0;font-size:18px;font-weight:800;color:#0f172a">Bu cümleyi tek seferde kalıcılaştır</h3></div>' +
          '<button type="button" id="dhLkKapat" style="width:36px;height:36px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:18px;cursor:pointer">✕</button>' +
        '</div>' +

        '<div style="padding:13px 14px;border-radius:14px;background:#eef2ff;border:1.5px solid #a5b4fc;color:#0f172a;margin-bottom:10px">' +
          '<div style="font-size:18px;font-weight:800;color:#1e1b4b">' + esc(en) + '</div>' +
          (tr ? '<div style="font-size:14px;font-weight:700;color:#0f766e;margin-top:4px">🇹🇷 ' + esc(tr) + '</div>' : '') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' +
            '<button type="button" id="dhLkSesY" style="padding:6px 10px;border-radius:9px;border:1px solid #818cf8;background:#fff;color:#312e81;font:700 12px/1.2 inherit;cursor:pointer">🐢 Yavaş Dinle (0.72×)</button>' +
            '<button type="button" id="dhLkSesN" style="padding:6px 10px;border-radius:9px;border:0;background:#4f46e5;color:#fff;font:700 12px/1.2 inherit;cursor:pointer">🔊 Doğal Dinle</button>' +
          '</div>' +
        '</div>' +

        '<div id="dhLkDiag" style="padding:12px 14px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1;color:#0f172a;margin-bottom:10px">' +
          '<div style="font-size:12px;font-weight:800;color:#b45309;margin-bottom:4px">🩺 NEDEN ZORLANIYORUZ? (TÜRKÇE L1 ANALİZİ)</div>' +
          '<div id="dhLkNeden" style="font-size:13.5px;color:#0f172a">' + esc((kay && kay.neden) || diag.neden) + '</div>' +
          '<div style="font-size:12px;font-weight:800;color:#0f766e;margin:10px 0 4px">🧠 HAFIZA İPUCU (MNEMONIC)</div>' +
          '<div id="dhLkIpucu" style="font-size:13.5px;color:#0f172a;font-weight:600">' + esc((kay && kay.ipucu) || diag.ipucu) + '</div>' +
          (gun ? '<div style="margin-top:10px;padding:9px 11px;border-radius:10px;background:#ecfdf5;border:1px solid #86efac;color:#065f46;font-size:13px"><b>💬 Günlük Konuşma Karşılığı:</b> ' + esc(gun.gunluk) + '</div>' : '') +
        '</div>' +

        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
          (aiVar() ? '<button type="button" id="dhLkAi" style="flex:1;min-width:170px;padding:10px 12px;border-radius:11px;border:0;background:#4f46e5;color:#fff;font:800 13px/1.2 inherit;cursor:pointer">' + (kay ? '✨ AI Hafıza Hikâyesini Yenile' : '✨ AI Hafıza Hikâyesi Üret') + '</button>' : '') +
          (global.DHGifUretici && DHGifUretici.modalAc ? '<button type="button" id="dhLkGif" style="flex:1;min-width:170px;padding:10px 12px;border-radius:11px;border:0;background:#0f766e;color:#fff;font:800 13px/1.2 inherit;cursor:pointer">🎬 Bu Cümleye Özel GIF Üret</button>' : '') +
          '<a href="./pedagoji-studyo.html?tur=' + encodeURIComponent(diag.klinik) + '&leech=' + encodeURIComponent(en) + '#klinik" style="flex:1;min-width:160px;padding:10px 12px;border-radius:11px;border:1.5px solid #f59e0b;background:#fef3c7;color:#78350f;font:800 13px/1.2 inherit;text-decoration:none;text-align:center">🩺 L1 Kliniğinde Çöz →</a>' +
        '</div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid #e2e8f0">' +
          '<span id="dhLkDurum" style="font-size:12px;font-weight:700;color:#0f766e"></span>' +
          '<button type="button" id="dhLkTamam" style="padding:9px 15px;border-radius:10px;border:0;background:#15803d;color:#fff;font:800 13px/1.2 inherit;cursor:pointer">✓ Anladım, Devam Et</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);
    function kapat() { ov.remove(); }
    ov.querySelector("#dhLkKapat").onclick = kapat;
    ov.onclick = function (e) { if (e.target === ov) kapat(); };
    ov.querySelector("#dhLkSesY").onclick = function () { konus(en, 0.72); };
    ov.querySelector("#dhLkSesN").onclick = function () { konus(en, 0.94); };

    var gifBtn = ov.querySelector("#dhLkGif");
    if (gifBtn) gifBtn.onclick = function () {
      DHGifUretici.modalAc(en, tr || "", en, function () {
        ov.querySelector("#dhLkDurum").textContent = "✓ Özel GIF bu cümleye kalıcı bağlandı!";
      });
    };

    var aiBtn = ov.querySelector("#dhLkAi");
    if (aiBtn) aiBtn.onclick = async function () {
      aiBtn.disabled = true; aiBtn.textContent = "⏳ Hafıza ipucu hazırlanıyor…";
      var raw = await aiSor(
        "Sen Türk yetişkinlere İngilizce öğreten bir hafıza ve SLA koçusun. Yalnız JSON döndür.",
        'Zorlanan cümle: "' + en + '"\nTürkçesi: "' + (tr || "") + '"\nJSON: {"neden":"Türkçe düşünen birinin bu cümlede neden takıldığını 1-2 kısa cümlede açıkla","ipucu":"Bu cümleyi asla unutturmayacak yaratıcı, somut, 2 cümlelik Türkçe hafıza hikâyesi / görsel çağrışım"}',
        320
      );
      var j = jsonCoz(raw);
      if (j && (j.neden || j.ipucu)) {
        if (j.neden) ov.querySelector("#dhLkNeden").textContent = j.neden;
        if (j.ipucu) ov.querySelector("#dhLkIpucu").textContent = j.ipucu;
        var c2 = readJson(K_LEECH_CACHE, {});
        c2[key] = { neden: j.neden || diag.neden, ipucu: j.ipucu || diag.ipucu, t: Date.now() };
        writeJson(K_LEECH_CACHE, c2);
        ov.querySelector("#dhLkDurum").textContent = "✓ AI hafıza ipucu kalıcı olarak kaydedildi!";
      } else {
        ov.querySelector("#dhLkDurum").textContent = "AI yanıt veremedi; çevrimdışı analiz gösteriliyor.";
      }
      aiBtn.disabled = false; aiBtn.textContent = "✨ AI Hafıza Hikâyesini Yenile";
    };

    ov.querySelector("#dhLkTamam").onclick = function () {
      if (typeof opts.onReset === "function") {
        try { opts.onReset(); } catch (e) {}
      }
      kapat();
    };
  }

  /* =========================================================================
     3) 🧭 TEK DÜĞMELİK "BUGÜNÜN 15 DAKİKALIK AKIŞI" (INDEX.HTML)
     ========================================================================= */
  function akisDurum() {
    var gun = isoDay();
    var k = "dh-akis-v1-" + gun;
    var kay = readJson(k, { done: {} });
    var gece = readJson("dh-gece-son-v1", null);
    var sabahBekliyor = !!(gece && !gece.morningDone && gece.items && gece.items.length && (Date.now() - (+gece.ts || 0) < 36 * 3600000));
    var tkGun = readJson("dh-tekrar-gun-" + gun, null);
    var gunMetin = readJson("dh-gunun-metni-v1", null);
    var golgeSay = +(localStorage.getItem("dh-golge-gun-" + gun) || 0);
    var saat = new Date().getHours();

    /* Otomatik tamamlanma algılama */
    var d1 = !!(kay.done.adim1 || (gece && gece.morningDone && gece.date === gun) || (tkGun && (+tkGun.yapilan || 0) >= 5));
    var d2 = !!(kay.done.adim2);
    try {
      var ds = readJson("dh-dilsahne-v1", null);
      if (ds && ds.gun && ds.gun[gun] && (+ds.gun[gun].ok || 0) >= 1) d2 = true;
    } catch (e) {}
    var d3 = !!(kay.done.adim3 || golgeSay >= 2);
    var d4 = !!(kay.done.adim4 || (gunMetin && gunMetin.date === gun && gunMetin.okundu));

    var adimlar = [
      { id: "adim1", dk: 2, ad: sabahBekliyor ? "☀️ Sabah Sabitleme" : "🔁 Acil Tekrar", href: sabahBekliyor ? "./gece.html?sabah=1" : "./tekrar.html?plan=1", done: d1 },
      { id: "adim2", dk: 5, ad: "📘 Günlük Ders", href: "./dilsahne.html", done: d2 },
      { id: "adim3", dk: 4, ad: "🎙️ Gölgeleme", href: "./pedagoji-studyo.html#golgeleme", done: d3 },
      { id: "adim4", dk: 4, ad: "📰 Günün Metni", href: "./pedagoji-studyo.html#gunun-metni", done: d4 }
    ];
    var bittiSay = adimlar.filter(function (a) { return a.done; }).length;
    var siradaki = adimlar.find(function (a) { return !a.done; }) || null;
    var aksamMod = saat >= 20 || !siradaki;
    return { gun: gun, key: k, adimlar: adimlar, bittiSay: bittiSay, siradaki: siradaki, aksamMod: aksamMod };
  }

  function akisIsaretle(adimId) {
    var gun = isoDay(), k = "dh-akis-v1-" + gun;
    var kay = readJson(k, { done: {} });
    kay.done = kay.done || {};
    kay.done[adimId] = Date.now();
    writeJson(k, kay);
  }

  function akisKutuKur(kap) {
    if (!kap) return;
    function ciz() {
      var st = akisDurum();
      var pct = Math.round((st.bittiSay / st.adimlar.length) * 100);
      var ctaAd = st.siradaki
        ? ("▶ Sıradaki: " + st.siradaki.ad + " (" + st.siradaki.dk + " dk) →")
        : "🌙 Harika! Akşam 10 dk Gece Pekiştirme →";
      var ctaHref = st.siradaki ? st.siradaki.href : "./gece.html";

      kap.innerHTML =
        '<div style="padding:15px 16px;border-radius:18px;border:1.5px solid rgba(99,102,241,.42);background:linear-gradient(145deg,#131936,#0f2933);color:#f8fafc;box-shadow:0 10px 28px rgba(15,23,42,.22)">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
            '<div><span style="font-size:11px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:#a5b4fc">🧭 Tek Akış Günlük Ritim · 15 Dakika</span>' +
            '<div style="font-size:16.5px;font-weight:800;color:#ffffff;margin-top:2px">' + (st.bittiSay === 4 ? "🎉 Bugünün 15 dakikalık akışı tamam!" : ("Bugün " + st.bittiSay + "/4 adım tamamlandı")) + '</div></div>' +
            '<a href="./pedagoji-studyo.html#karne" style="padding:6px 10px;border-radius:99px;background:rgba(255,255,255,.12);color:#e0e7ff;font:700 12px/1 inherit;text-decoration:none">📊 CEFR Karnem</a>' +
          '</div>' +
          '<div style="height:6px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;margin-bottom:11px">' +
            '<div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#34d399,#818cf8);border-radius:99px;transition:width .35s"></div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-bottom:12px">' +
            st.adimlar.map(function (a) {
              return '<a href="' + a.href + '" data-akis-step="' + a.id + '" style="display:flex;align-items:center;justify-content:space-between;gap:4px;padding:8px 10px;border-radius:11px;border:1px solid ' + (a.done ? "rgba(52,211,153,.55)" : "rgba(255,255,255,.18)") + ';background:' + (a.done ? "rgba(16,185,129,.18)" : "rgba(255,255,255,.07)") + ';color:#ffffff;font:700 12.5px/1.2 inherit;text-decoration:none">' +
                '<span>' + (a.done ? "✓ " : "") + esc(a.ad) + '</span><small style="opacity:.75;font-size:11px">' + a.dk + 'd</small></a>';
            }).join("") +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<a href="' + ctaHref + '" style="flex:1;min-width:210px;display:inline-flex;align-items:center;justify-content:center;padding:11px 16px;border-radius:12px;background:#ffffff;color:#1e1b4b!important;font:800 14px/1.2 inherit;text-decoration:none">' + esc(ctaAd) + '</a>' +
            (st.aksamMod && st.siradaki ? '<a href="./gece.html" style="padding:11px 13px;border-radius:12px;background:rgba(246,199,110,.18);border:1px solid rgba(246,199,110,.45);color:#fde68a!important;font:800 13px/1.2 inherit;text-decoration:none">🌙 Gece Modu</a>' : '') +
          '</div>' +
        '</div>';
    }
    ciz();
  }

  global.DHGunluk = {
    SURUM: "1",
    gunlukKarsilik: gunlukKarsilik,
    gunlukKutuEl: gunlukKutuEl,
    l1Teshis: l1Teshis,
    leechKurtarAc: leechKurtarAc,
    akisDurum: akisDurum,
    akisIsaretle: akisIsaretle,
    akisKutuKur: akisKutuKur
  };
})(typeof window !== "undefined" ? window : globalThis);
