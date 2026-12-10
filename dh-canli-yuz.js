/* dh-canli-yuz.js — Dil Harita "canlı yüz" avatar motoru (deneme, v1)
   ====================================================================
   ESKİ SİSTEMİN SINIRLARI (ölçüldü, 17 Kasım)
     - Her ağız şekli ayrı üretilmiş TAM bir fotoğraftı; kareler birbirine
       hizalı değildi (yüz 18 px'e kadar kayıyor, %3 büyüyüp küçülüyordu)
       → konuşurken yüz titriyordu.
     - Sadece ağız oynuyordu; kaş, göz, baş ve duygu yoktu.

   BU MOTOR
     1) TEK taban fotoğraf + tabana hizalanmış, yumuşak kenarlı ağız/göz
        parçaları (assets/avatars_v4/<avatar>/). Yüz artık hiç kaymaz.
     2) Fotoğraf WebGL'de bir ızgara örgüsüyle gerçek zamanlı ESNETİLİR:
        kaşlar, göz kapakları, dudak köşeleri (gülümseme/üzüntü), bakış,
        baş eğme / sallama / çevirme ve öne eğilme sürekli değerlerle oynar.
     3) Duygu ön ayarları + jestler + boşta canlılık (nefes, göz kırpma,
        küçük baş hareketleri, bakış kaymaları).
     4) Konuşma: metin cümlelere bölünür; her cümle kendi duygusu ve
        jestiyle okunur. Ağız şekilleri DHViseme (viseme-lang.js) varsa
        dile duyarlı, yoksa basit eşlemeyle seçilir.

   API
     var y = DHCanliYuz.olustur(canvas, { yol: "./assets/avatars_v4/teacher/" });
     y.hazir.then(...)
     y.duygu(ad, guc, sureMs)      // "notr","mutlu","cesaret","merak","dusunceli","dinleyen","sefkatli","karisik","heyecanli","uzgun","ofkeli",
                                   // "anlayisli","saskin","ciddi","gururlu"
     y.jest(ad)                    // "onay","hayir","egil","one_egil","dusun","kas","iki_onay"
     y.ayar(parametreler)          // ham parametreler (kaydırıcılar için)
     y.profil({ifade, enerji, jest})   // 0..1 değerleri
     y.konus(cumleler, {ses, hiz}) // [{metin, duygu, guc, jest, dil}] → Promise
     y.sustur(); y.dinle(acik); y.yikil();
*/
(function (global) {
  "use strict";
  if (global.DHCanliYuz) return;

  /* ── Tarayıcı sesi sağlığı (DHSes) ──────────────────────────────
     Bazı bilgisayarlarda Chrome'da Windows'un yerel sesleri (Microsoft David,
     Tolga…) bozuk: cümle hiç başlamadan "bitti" der, ses çıkmaz. Böyle bir
     ses bir kez görülünce "bozuk" diye işaretlenir (3 gün), aynı cümle
     hemen çalışan bir sonraki sesle okunur ve o ses bir daha seçilmez.
     İngilizcede doğal Google sesleri, varsa, yerel seslerden önce gelir. */
  /* DHSes artık dh-ses.js'te (bütün site); o yüklenmediyse yedek tanım */
  if (!global.DHSes) (function () {
  var SES_SAGLIK = "dh-ses-saglik-v1", SES_BOZUK_MS = 3 * 864e5;
  function sesSaglikOku() { try { return JSON.parse(localStorage.getItem(SES_SAGLIK) || "{}") || {}; } catch (e) { return {}; } }
  function sesBozukMu(ad) { var k = sesSaglikOku()[ad]; return !!(k && k.bozuk && Date.now() - (k.at || 0) < SES_BOZUK_MS); }
  function sesIsaretle(ad, bozuk) { if (!ad) return; var k = sesSaglikOku(); if (bozuk) k[ad] = { bozuk: true, at: Date.now() }; else if (k[ad]) delete k[ad]; else return; try { localStorage.setItem(SES_SAGLIK, JSON.stringify(k)); } catch (e) {} }
  function sesAday(dil, tercihAd) {
    var vs = []; try { vs = global.speechSynthesis.getVoices() || []; } catch (e) {}
    var re = dil === "tr" ? /^tr/i : /^en/i, uygun = vs.filter(function (v) { return re.test(v.lang) && !sesBozukMu(v.name); });
    var sira = [];
    function ekle(v) { if (v && sira.indexOf(v) < 0) sira.push(v); }
    if (tercihAd) ekle(uygun.find(function (v) { return v.name === tercihAd; }));
    if (dil !== "tr") { try { var g = JSON.parse(localStorage.getItem("dh-voice:__global__") || "null"); if (g && g.name) ekle(uygun.find(function (v) { return v.name === g.name; })); } catch (e) {} }
    var ana = dil === "tr" ? /tr-TR/i : /en-US/i;
    /* Deniz erkek: iki dil arasında konuşmacı değişmiş gibi olmasın diye erkek sesler önce */
    var erkek = /\bmale\b|david|mark|george|guy|ryan|james|daniel|tolga|ahmet|piper/i, kadin = /female|zira|hazel|susan|samantha|karen|libby|aria|jenny|emel|filiz/i;
    uygun.filter(function (v) { return /Google/i.test(v.name) && erkek.test(v.name) && !kadin.test(v.name); }).forEach(ekle);
    uygun.filter(function (v) { return erkek.test(v.name) && !kadin.test(v.name); }).forEach(ekle);
    uygun.filter(function (v) { return /Google/i.test(v.name) && ana.test(v.lang); }).forEach(ekle);
    uygun.filter(function (v) { return /Google/i.test(v.name); }).forEach(ekle);
    uygun.filter(function (v) { return ana.test(v.lang); }).forEach(ekle);
    uygun.forEach(ekle);
    return sira;
  }
  /* bir cümlenin sonucu: başladıysa ses sağlam; başlamadan hemen bittiyse ya da sentez hatasıysa bozuk */
  function sesSonuc(ad, basladi, gecenMs, hata) {
    if (!ad) return false;
    if (basladi) { sesIsaretle(ad, false); return false; }
    if ((hata && /synthesis|voice|audio-hardware|language-unavailable/.test(hata)) || (!hata && gecenMs < 400)) { sesIsaretle(ad, true); try { console.warn("[DHSes] bozuk ses atlandı:", ad); } catch (e) {} return true; }
    return false;
  }
  /* ses düzeyi dengesi: internetten gelen Google sesleri yerel/eklenti seslerinden belirgin kısık çıkar */
  function sesHacim(v) { return v && (/Google/i.test(v.name) || v.localService === false) ? 1 : 0.72; }
  global.DHSes = { hacim: sesHacim, aday: sesAday, sec: function (dil, ad) { return sesAday(dil, ad)[0] || null; }, bozukMu: sesBozukMu, isaretle: sesIsaretle, sonuc: sesSonuc,
    sifirla: function () { try { localStorage.removeItem(SES_SAGLIK); } catch (e) {} } };
  })();

  /* ---------- Duygu ön ayarları (hedef parametreler) ---------- */
  var DUYGULAR = {
    notr:      {},
    mutlu:     { smile: 0.95, squint: 0.45, browOuterUp: 0.15, roll: 2.0, pitch: -0.08 },
    cesaret:   { smile: 0.6, browInnerUp: 0.35, browOuterUp: 0.2, roll: 1.5, lean: 0.25 },
    merak:     { browInnerUp: 0.55, browOuterUp: 0.6, roll: 5.0, lean: 0.55, smile: 0.15, gazeY: -0.1 },
    dusunceli: { browDown: 0.25, browAsym: 0.35, gazeX: -0.55, gazeY: -0.55, roll: -3.0, frown: 0.1, yaw: -0.15 },
    anlayisli: { browInnerUp: 0.75, smile: 0.25, roll: 4.5, squint: 0.15, pitch: 0.1 },
    saskin:    { browInnerUp: 1.0, browOuterUp: 1.0, squint: -0.6, pitch: -0.15, lean: -0.2 },
    ciddi:     { browDown: 0.55, frown: 0.25, squint: 0.25, pitch: 0.12 },
    gururlu:   { smile: 0.75, pitch: -0.25, browOuterUp: 0.25, roll: -1.5 },
    dinleyen:  { smile: 0.2, browInnerUp: 0.2, lean: 0.3, roll: 2.5 },
    sefkatli:  { smile: 0.35, browInnerUp: 0.5, roll: 3.5, squint: 0.1, pitch: 0.05 },
    karisik:   { browAsym: 0.6, browDown: 0.15, frown: 0.15, roll: -4.0, gazeX: 0.1 },
    heyecanli: { smile: 1.0, browOuterUp: 0.4, browInnerUp: 0.3, lean: 0.35, pitch: -0.1 },
    uzgun:     { browInnerUp: 0.8, frown: 0.3, pitch: 0.15, gazeY: 0.15 },
    gulme:     { smile: 1.0, squint: 0.5, browOuterUp: 0.2, roll: 3.0, pitch: -0.12, lean: 0.1 },
    ofkeli:    { browDown: 0.8, frown: 0.4, squint: 0.35, pitch: 0.1 }
  };
  var DUYGU_ADI = { notr: "Nötr", mutlu: "Mutlu", gulme: "Gülme", cesaret: "Cesaretlendirici", merak: "Merak", dusunceli: "Düşünceli",
    anlayisli: "Anlayışlı", saskin: "Şaşkın", ciddi: "Ciddi", gururlu: "Gururlu",
    dinleyen: "Dinleyen", sefkatli: "Şefkatli", karisik: "Kafası karışık", heyecanli: "Heyecanlı", uzgun: "Üzgün", ofkeli: "Öfkeli" };
  var PARAMS = ["smile","frown","browInnerUp","browOuterUp","browDown","browAsym","squint","gazeX","gazeY","roll","pitch","yaw","lean"];

  /* ---------- Jestler: zamana bağlı eklemeler ---------- */
  function egri(t, noktalar) {   // [[t,v],...] doğrusal + yumuşatma
    if (t <= noktalar[0][0]) return noktalar[0][1];
    for (var i = 1; i < noktalar.length; i++) {
      if (t <= noktalar[i][0]) {
        var a = noktalar[i - 1], b = noktalar[i], u = (t - a[0]) / (b[0] - a[0]);
        u = u * u * (3 - 2 * u);
        return a[1] + (b[1] - a[1]) * u;
      }
    }
    return noktalar[noktalar.length - 1][1];
  }
  var JESTLER = {
    onay:     { sure: 650,  f: function (t) { return { pitch: egri(t, [[0,0],[0.3,0.55],[0.65,-0.08],[1,0]]) }; } },
    iki_onay: { sure: 1100, f: function (t) { return { pitch: egri(t, [[0,0],[0.18,0.5],[0.38,0],[0.58,0.45],[0.8,-0.05],[1,0]]) }; } },
    hayir:    { sure: 900,  f: function (t) { return { yaw: egri(t, [[0,0],[0.2,0.35],[0.45,-0.35],[0.7,0.25],[1,0]]) }; } },
    egil:     { sure: 1400, f: function (t) { return { roll: egri(t, [[0,0],[0.25,6],[0.75,6],[1,0]]) }; } },
    one_egil: { sure: 1600, f: function (t) { return { lean: egri(t, [[0,0],[0.25,0.8],[0.75,0.8],[1,0]]) }; } },
    dusun:    { sure: 1500, f: function (t) { var v = egri(t, [[0,0],[0.2,1],[0.8,1],[1,0]]); return { gazeX: -0.6 * v, gazeY: -0.6 * v, browAsym: 0.4 * v, roll: -2 * v }; } },
    bakSol:   { sure: 1700, f: function (t) { var v = egri(t, [[0,0],[0.15,1],[0.8,1],[1,0]]); return { gazeX: 1.0 * v, yaw: 0.15 * v }; } },
    bakSag:   { sure: 1700, f: function (t) { var v = egri(t, [[0,0],[0.15,1],[0.8,1],[1,0]]); return { gazeX: -1.0 * v, yaw: -0.15 * v }; } },
    bakAsagi: { sure: 1500, f: function (t) { var v = egri(t, [[0,0],[0.2,1],[0.75,1],[1,0]]); return { gazeY: 0.75 * v, pitch: 0.12 * v }; } },
    bakOne:   { sure: 1800, f: function (t) { var v = egri(t, [[0,0],[0.25,1],[0.75,1],[1,0]]); return { lean: 0.35 * v, browInnerUp: 0.1 * v }; } },
    basYukari:{ sure: 2200, f: function (t) { var v = egri(t, [[0,0],[0.3,1],[0.7,1],[1,0]]); return { pitch: -0.28 * v, gazeY: -0.3 * v }; } },
    basAsagi: { sure: 2000, f: function (t) { var v = egri(t, [[0,0],[0.3,1],[0.7,1],[1,0]]); return { pitch: 0.22 * v, gazeY: 0.25 * v }; } },
    bakYukari:{ sure: 1400, f: function (t) { var v = egri(t, [[0,0],[0.2,1],[0.75,1],[1,0]]); return { gazeY: -0.8 * v, gazeX: 0.2 * v, browOuterUp: 0.2 * v }; } },
    gez:      { sure: 3000, f: function (t) { var x = egri(t, [[0,0],[0.15,0.85],[0.4,0.85],[0.55,-0.85],[0.8,-0.85],[1,0]]); return { gazeX: 1.1 * x, yaw: 0.35 * x, gazeY: -0.1 * Math.abs(x) }; } },
    kas:      { sure: 1200, f: function (t) { var v = egri(t, [[0,0],[0.35,1],[0.6,1],[1,0]]); v = v * v * (3 - 2 * v); return { browInnerUp: 0.4 * v, browOuterUp: 0.4 * v }; } },   /* yumuşak ve ölçülü: ani/aşırı kaş kalkışı olmasın */
    /* vurgu: vurgulu kelimede küçük baş inişi + kaş kalkması (konuşurken kendiliğinden) */
    vurgu:    { sure: 420,  f: function (t) { var v = egri(t, [[0,0],[0.3,1],[1,0]]); return { pitch: 0.2 * v, browInnerUp: 0.35 * v, browOuterUp: 0.3 * v }; } }
  };
  var JEST_ADI = { vurgu: "Vurgu", onay: "Baş sallama", iki_onay: "İki kez onay", hayir: "Hayır (baş çevirme)", egil: "Başı yana eğme",
    one_egil: "Öne eğilme", dusun: "Düşünme (yukarı bakış)", kas: "Kaş kaldırma" };

  /* ---------- Viseme → parça ---------- */
  var BASIT = { a: "a", e: "e", i: "i", o: "o", u: "u", ö: "o", ü: "u", ı: "i",
    m: "mbp", b: "mbp", p: "mbp", f: "fv", v: "fv", l: "l", r: "e", w: "u", y: "i",
    s: "i", z: "i", t: "e", d: "e", n: "e", k: "e", g: "e", c: "e", ç: "e", ş: "u", j: "u", h: "a" };
  function basitDizi(metin) {
    var out = [], s = String(metin || "").toLowerCase();
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === "t" && s[i + 1] === "h") { out.push("th"); i++; continue; }
      if (/[.!?…]/.test(c)) { out.push("idle", "idle", "idle"); continue; }
      if (/[,;:]/.test(c)) { out.push("idle"); continue; }
      if (c === " ") { if (out[out.length - 1] !== "idle" && Math.random() < 0.3) out.push("idle"); continue; }
      out.push(BASIT[c] || "e");
    }
    return out;
  }
  function visemeDizi(metin, dil) {
    try {
      if (global.DHViseme && DHViseme.shapes) {
        var sh = DHViseme.shapes(metin, dil === "tr" ? "tr" : "en");
        if (sh && sh.length) { var d = sh.map(function (x) { return x.shape || x; }); d.ci = sh.map(function (x) { return x.ci || 0; }); return d; }
      }
    } catch (e) {}
    return basitDizi(metin);
  }

  /* Ağız düzeni: harf başına şekil dizisi, en kısa süre kuralıyla yeniden zamanlanır.
     - Ünlüler en önemli: kısa bir ünlü komşu ünsüze yutulmaz, gerekirse komşudan süre alır (harf atlanmaz).
     - Dudak kapanışı (m-b-p, f-v) kısa da olsa görünür kalır (en az ~65 ms).
     - Diğer kısa şekiller (r, n, t, k…) önemli komşuya katılır: saniyede ~6 değişim, titreme yok.
     - "a" resimleri konuşma ölçüsünde (orta açık) çizildi; ayrıca kısaltılmaz. */
  var ONEM = { a: 3, o: 3, u: 2.9, e: 2.7, i: 2.6, mbp: 2.8, fv: 2.6, sc: 2.2, sz: 2, tdn: 2, l: 2, kg: 1.9, th: 1.9, idle: 1 },
      EN_AZ_MS = { a: 72, o: 72, u: 72, e: 72, i: 72, mbp: 55, fv: 55, sc: 50, sz: 46, tdn: 46, l: 46, kg: 46, th: 46 };
  function agizDuzen(d, km) {
    var ALT = 2, alt = km / ALT, i, j, k;
    var enAz = function (x) { return Math.max(1, Math.round((EN_AZ_MS[x] || 80) / alt)); }, on = function (x) { return ONEM[x] || 1.2; };
    var R = [];
    for (i = 0; i < d.length; i++) { if (R.length && R[R.length - 1].s === d[i]) R[R.length - 1].n += ALT; else R.push({ s: d[i], n: ALT }); }
    for (var tur = 0; tur < 800; tur++) {
      j = -1;
      for (i = 0; i < R.length; i++) if (!R[i].kal && R[i].n < enAz(R[i].s) && (j < 0 || on(R[i].s) < on(R[j].s))) j = i;
      if (j < 0) break;
      var r = R[j], kom = [R[j - 1], R[j + 1]].filter(Boolean); if (!kom.length) break;
      var iyi = kom[0]; if (kom[1] && on(kom[1].s) > on(iyi.s)) iyi = kom[1];
      if (on(r.s) > on(iyi.s) || (on(r.s) >= 2.6 && on(iyi.s) < 3)) {
        var gerek = enAz(r.s) - r.n, veren = kom.filter(function (x) { return x.n - gerek >= enAz(x.s); }).sort(function (a, b) { return b.n - a.n; })[0];
        if (veren) { veren.n -= gerek; r.n += gerek; continue; }
        if (on(r.s) >= 1.9) { r.kal = true; continue; }   /* harf şekli kısa da olsa kalır (atlanmaz) */
      }
      iyi.n += r.n; R.splice(j, 1);
      for (i = R.length - 1; i > 0; i--) if (R[i].s === R[i - 1].s) { R[i - 1].n += R[i].n; R.splice(i, 1); }
    }
    var o = [];
    R.forEach(function (x) { for (k = 0; k < x.n; k++) o.push(x.s); });
    if (d.ci) { o.ci = []; for (k = 0; k < o.length; k++) o.ci.push(d.ci[Math.min(d.ci.length - 1, Math.floor(k / ALT))]); }
    return { dizi: o, kareMs: alt };
  }

  /* Kullanıcının avatar ayarları (avatar-ayarlari.html): tüm avatarlar okur, değişince anında uygulanır.
     Değerler: ifade/enerji/jest 0..1 · basHareket, bakis, nefes, dinlemeOnay, dinlemeHareket, kirpma, sesDuygu 0..2 (1 = varsayılan) · sesPerde 0.8..1.2 */
  var KA_ANAHTAR = "dh-avatar-ayar-v1", KA = {};
  function kaOku() { try { KA = JSON.parse(localStorage.getItem(KA_ANAHTAR) || "{}") || {}; } catch (e) { KA = {}; } }
  kaOku();
  try { global.addEventListener("storage", function (e) { if (e.key === KA_ANAHTAR) { kaOku(); kaDinleyiciler.forEach(function (f) { try { f(); } catch (er) {} }); } }); } catch (e) {}
  var kaDinleyiciler = [];
  function ka(ad, vars) { var v = KA[ad]; return typeof v === "number" && isFinite(v) ? v : vars; }
  /* her duygunun varsayılan sesi: [ses perdesi, hız] (tarayıcı sesi) ve doğal ses (Gemini) etiketi */
  var SES_VARS = { heyecanli: [1.45, 1.3], mutlu: [1.27, 1.15], saskin: [1.45, 1.09], merak: [1.18, 1], cesaret: [1.21, 1.12], gururlu: [1.12, 0.97],
    uzgun: [0.7, 0.7], sefkatli: [0.91, 0.8], anlayisli: [0.94, 0.88], dusunceli: [0.85, 0.76], ciddi: [0.78, 0.82], ofkeli: [0.73, 1.12], karisik: [1.12, 0.82], dinleyen: [1, 0.92], notr: [1, 1] };
  var ETIKET_VARS = { mutlu: "cheerful, smiling, upbeat", heyecanli: "very excited, energetic, faster", merak: "curious, rising intonation", saskin: "surprised, astonished",
    dusunceli: "thoughtful, slower, with small pauses", anlayisli: "gentle, understanding, softer", sefkatli: "warm, caring, soft and slow", uzgun: "sad, empathetic, quiet and slow",
    ciddi: "serious, firm, slower", ofkeli: "annoyed, stern, sharp", cesaret: "encouraging, upbeat, energetic", gururlu: "proud, warm, beaming", karisik: "puzzled, hesitant", dinleyen: "calm, relaxed" };
  /* duygu bazlı kullanıcı ayarı: KA.duygular[ad] = { yuz, bas, perde, hiz, etiket } */
  function kd(duygu, ad, vars) { var o = KA.duygular && KA.duygular[duygu], v = o && o[ad]; return typeof v === "number" && isFinite(v) ? v : (typeof v === "string" && v ? v : vars); }
  function duyguSesi(duygu) {   /* [perde, hız]: kullanıcı ayarladıysa o, yoksa varsayılan × genel şiddet */
    var vv = SES_VARS[duygu] || [1, 1], k = ka("sesDuygu", 1);
    return [kd(duygu, "perde", 1 + (vv[0] - 1) * k), kd(duygu, "hiz", 1 + (vv[1] - 1) * k)];
  }
  function duyguEtiketi(duygu) {
    var e = kd(duygu, "etiket", ETIKET_VARS[duygu] || ""); if (!e) return "";
    if (KA.duygular && KA.duygular[duygu] && KA.duygular[duygu].etiket) return e;   /* kullanıcının yazdığı tarif olduğu gibi */
    var k = ka("sesDuygu", 1); return k < 0.6 ? e.split(",")[0] : k > 1.35 && !/^very /.test(e) ? "very " + e : e;
  }

  var sinirVar = false;   /* tarayıcı kelime sınırı (onboundary) bildiriyor mu — ilk bildirimde öğrenilir */
  /* ---------- Yardımcılar ---------- */
  /* avatar görsellerinin sürümü: görseller yenilenince artır (önbellekte eski kopya kalmasın) */
  var GORSEL_SURUM = "20261127a";
  function yukle(src) { if (src.indexOf("?") < 0 && !/^(data|blob):/.test(src)) src += "?v=" + GORSEL_SURUM; return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).then(function () { res(im); }, function () { res(im); }); }; im.onerror = rej; im.src = src; }); }
  function ort(P, ids) { var x = 0, y = 0; ids.forEach(function (i) { x += P[i][0]; y += P[i][1]; }); return [x / ids.length, y / ids.length]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var hareketAz = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function olustur(canvas, sec) {
    sec = sec || {};
    var yol = sec.yol || "./assets/avatars_v4/teacher/";
    var gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: !!sec.ekranGoruntusu });
    var durum = { hazir: false, yikildi: false };
    var face, W, H, taban, parcalar = {};
    var cmp = document.createElement("canvas"), cx;
    var N = 96, verts, uvs, idx, temel, headW, faceW, gozW, kollar = [], maskeImg = null;
    var prog, posBuf, uvBuf, idxBuf, tex, uLoc, aPosLoc = -1, sesZarf = 0;

    /* parametre durumu */
    var cur = {}, hedef = {}, ham = {};
    PARAMS.forEach(function (p) { cur[p] = 0; hedef[p] = 0; ham[p] = 0; });
    var profil = { ifade: 0.7, enerji: 0.55, jest: 0.6 }, profilVars = { ifade: 0.7, enerji: 0.55, jest: 0.6 };
    function profilUygula(sessiz) { ["ifade", "enerji", "jest"].forEach(function (k) { profil[k] = Math.max(0, Math.min(1, +ka(k, profilVars[k]))); }); if (!sessiz && typeof api !== "undefined" && api && durum && durum.duygu) try { api.duygu(durum.duygu, durum.guc); } catch (e) {} }
    profilUygula(true);
    kaDinleyiciler.push(function () { profilUygula(); });
    var aktifJestler = [];
    var agiz = { a: "idle", b: "idle", t: 1 }, gozKirp = 0;
    /* duygu fotoğrafları: her duygu için ayrı, tabana hizalı fotoğraf (varsa) */
    var fotolar = {}, agizSetleri = {}, kirpSetleri = {}, bakisSet = {}, bak = { x: 0, y: 0, w: 0 }, foto = { a: "notr", b: "notr", t: 1 }, fotoAcik = sec.fotolar !== false;
    var YUZ_P = ["smile", "frown", "browInnerUp", "browOuterUp", "browDown", "browAsym", "squint"];
    function baskin() { return foto.t >= 0.5 ? foto.b : foto.a; }
    /* eksik ağız şekli: önce aynı duygu setinde en yakın şekle, sonra nötr sete düş (ör. setinde "sz" yoksa "i") */
    var YEDEK = { sz: ["i", "e"], sc: ["u", "o"], tdn: ["i", "e"], kg: ["e", "a"], th: ["i"], fv: ["mbp"], l: ["e"], u: ["o"], o: ["u"], a: ["e"], e: ["a"], i: ["e"] };
    function agizParca(sekil) {
      var d = baskin(), set = (face.duyguAgiz && agizSetleri[face.duyguAgiz[d]]) || parcalar;
      var zincir = [sekil].concat(YEDEK[sekil] || []);
      for (var i = 0; i < zincir.length; i++) if (set[zincir[i]]) return set[zincir[i]];
      for (i = 0; i < zincir.length; i++) if (parcalar[zincir[i]]) return parcalar[zincir[i]];
      return null;
    }
    function kirpParca() { if (/^don/.test(foto.b) || /^don/.test(foto.a) && foto.t < 1) return null; var d = baskin(); return (face.duyguKirpma && kirpSetleri[face.duyguKirpma[d]]) || parcalar.blink; }
    var duyguSoz = {}, agizSoz = {}, kirpSoz = {};
    function agizSetYukle(s) {
      if (!s || !face || !face.agizSetleri || !face.agizSetleri[s]) return Promise.resolve();
      if (agizSoz[s]) return agizSoz[s];
      var set = agizSetleri[s] = agizSetleri[s] || {}, ps = [];
      Object.keys(face.agizSetleri[s]).forEach(function (k) {
        var pr = face.agizSetleri[s][k];
        ps.push(yukle(yol + pr.dosya).then(function (im) { set[k] = { img: im, x: pr.x, y: pr.y }; }, function () {}));
      });
      return (agizSoz[s] = Promise.all(ps));
    }
    function kirpYukle(k) {
      if (!k || !face || !face.kirpma || !face.kirpma[k]) return Promise.resolve();
      if (kirpSoz[k]) return kirpSoz[k];
      var pr = face.kirpma[k];
      return (kirpSoz[k] = yukle(yol + pr.dosya).then(function (im) { kirpSetleri[k] = { img: im, x: pr.x, y: pr.y }; }, function () {}));
    }
    function duyguYukle(ad) {
      if (!ad || ad === "notr" || !face) return Promise.resolve();
      if (fotolar[ad]) return Promise.resolve();
      if (duyguSoz[ad]) return duyguSoz[ad];
      var ps = [];
      if (face.duygular && face.duygular[ad]) ps.push(yukle(yol + face.duygular[ad].dosya).then(function (im) { fotolar[ad] = im; }, function () {}));
      if (face.duyguAgiz && face.duyguAgiz[ad]) ps.push(agizSetYukle(face.duyguAgiz[ad]));
      if (face.duyguKirpma && face.duyguKirpma[ad]) ps.push(kirpYukle(face.duyguKirpma[ad]));
      if (!ps.length) return Promise.resolve();
      return (duyguSoz[ad] = Promise.all(ps).then(function () {
        if (!durum.yikildi && durum.duygu === ad && fotoAcik && (durum.guc == null || durum.guc >= 0.45)) fotoHedef(ad);
      }));
    }
    function tumFotolariYukle() {
      if (!face) return Promise.resolve(api);
      var ps = [];
      Object.keys(face.duygular || {}).forEach(function (k) { ps.push(duyguYukle(k)); });
      Object.keys(face.agizSetleri || {}).forEach(function (s) { ps.push(agizSetYukle(s)); });
      Object.keys(face.kirpma || {}).forEach(function (k) { ps.push(kirpYukle(k)); });
      return Promise.all(ps).then(function () { return api; });
    }
    function fotoHedef(ad) { if (ad && ad !== "notr" && !fotolar[ad]) duyguYukle(ad); if (!fotolar[ad]) ad = "notr"; if (ad === foto.b) return; foto.a = foto.t >= 0.5 ? foto.b : foto.a; foto.b = ad; foto.t = 0; }
    var konusma = null, dinleme = false, acilisYapildi = false;
    /* övgü varsa Deniz ÖNCE alkışlar, video bitince cevabı okur */
    var OVGU = /harika|aferin|bravo|tebrik|mükemmel|süpersin|çok güzel|well done|excellent|great job|perfect/i;
    function alkisMi(c) { return !!c && (c.jest === "alkis" || OVGU.test(c.metin || "") || (c.altlar || []).some(function (a) { return a.jest === "alkis" || OVGU.test(a.metin || ""); })); }
    function alkisBitti(benim) { var t0 = performance.now(); return new Promise(function (r) { (function b() { if (benim.iptal || konusma !== benim || (!klip.oyn && !klip.bekle) || performance.now() - t0 > 12000) return setTimeout(r, 300); setTimeout(b, 100); })(); }); }
    /* DİNLEME DURUŞLARI (24 Kasım): dinlerken tek sabit poz yerine 4-8 sn'de bir yumuşakça değişen duruşlar —
       öne eğilip dikkatle dinleme, başı sağa/sola yatırma, hafif geri çekilip düşünme. Güç: ayar "dinlemeHareket" (0..2). */
    var DINLEME_POZ = [
      { ad: "one",   w: 3, lean: 0.95, roll: 2,  pitch: 0.08, smile: 0.15, browInnerUp: 0.2 },
      { ad: "sag",   w: 2, lean: 0.5,  roll: 11, pitch: 0.03, smile: 0.2,  browInnerUp: 0.3 },
      { ad: "sol",   w: 2, lean: 0.5,  roll: -10, pitch: 0.03, smile: 0.2,  browInnerUp: 0.25 },
      { ad: "geri",  w: 1, lean: -0.15, roll: 3, pitch: -0.06, smile: 0.1, browOuterUp: 0.2 },
      { ad: "dusun", w: 1, lean: 0.5,  roll: 5,  pitch: 0.04, smile: 0.05, browAsym: 0.3, jest: "dusun" }
    ];
    var dp = { hedef: null, an: { lean: 0.35, roll: 2.5, pitch: 0, smile: 0, browInnerUp: 0.15, browOuterUp: 0, browAsym: 0 }, sonraki: 0, onceki: "" };
    function dinlemePozSec(simdi) {
      var aday = DINLEME_POZ.filter(function (x) { return x.ad !== dp.onceki; }), top = 0, i;
      aday.forEach(function (x) { top += x.w; });
      var r = Math.random() * top, sec = aday[0];
      for (i = 0; i < aday.length; i++) { r -= aday[i].w; if (r <= 0) { sec = aday[i]; break; } }
      dp.hedef = sec; dp.onceki = sec.ad; dp.sonraki = simdi + 4000 + Math.random() * 4000;
      if (sec.jest) setTimeout(function () { if (dinleme) api.jest(sec.jest, 0.45); }, 600);
    }
    var t0 = performance.now(), sonKirp = t0, sonrakiKirp = t0 + 2500, sakkad = { x: 0, y: 0, t: t0 + 1500 }, bakisKac = t0 + 5000, sonVurgu = 0, dinleNod = t0 + 2500, bostaJest = t0 + 9000, gezJest = t0 + 4000, sessizBas = t0;
    /* konuşma hareket planlayıcısı: baş duruşu ve bakış, ifade öbekleri gibi 1-3 sn'de bir yeni hedefe yumuşakça geçer */
    var hp = { yatik: 0, yaw: 0, roll: 0, pitch: 0, gx: 0, gy: 0, ty: 0, tr: 0, tp: 0, tgx: 0, tgy: 0, yan: 0, pozT: t0 + 800, yawT: t0 + 600, yanT: t0 + 3000, bakT: t0 + 1500, bakBit: 0 };
    /* Gerçek ses (Gemini) çalmak için ses bağlamı + çözümleyici: ağız sesin şiddetiyle oynar */
    var sesAc = null, sesAnaliz = null, sesVeri = null;
    function sesBagi() {
      if (!sesAc) { var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null; sesAc = new AC(); sesAnaliz = sesAc.createAnalyser(); sesAnaliz.fftSize = 1024; sesAnaliz.connect(sesAc.destination); sesVeri = new Float32Array(sesAnaliz.fftSize); }
      if (sesAc.state === "suspended") { try { sesAc.resume(); } catch (e) {} }
      return sesAc;
    }
    function sesSeviye() { if (!sesAnaliz) return 0; sesAnaliz.getFloatTimeDomainData(sesVeri); var t = 0; for (var i = 0; i < sesVeri.length; i++) t += sesVeri[i] * sesVeri[i]; return Math.sqrt(t / sesVeri.length); }
    function vurgula(simdi) { if (simdi - sonVurgu < 1100) return; sonVurgu = simdi; api.jest("vurgu", 0.6 + profil.ifade * 0.5); }

    /* ---------------- WebGL kurulum ---------------- */
    function shader(tip, kaynak) { var s = gl.createShader(tip); gl.shaderSource(s, kaynak); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    function kur() {
      var vs = "attribute vec2 aPos; attribute vec2 aUV; uniform vec2 uSize; uniform vec3 uCam; varying vec2 vUV;" +
        "void main(){ vec2 p=(aPos-uCam.xy)*uCam.z+uCam.xy; vec2 c=p/uSize*2.0-1.0; gl_Position=vec4(c.x,-c.y,0.0,1.0); vUV=aUV; }";
      /* netlik: hafif keskinleştirme (unsharp mask); kenar saydamlığı korunur */
      var fs = "precision mediump float; varying vec2 vUV; uniform sampler2D uTex; uniform vec2 uTx; uniform float uK;" +
        "void main(){ vec4 c=texture2D(uTex,vUV); vec3 b=(texture2D(uTex,vUV+vec2(uTx.x,0.0)).rgb+texture2D(uTex,vUV-vec2(uTx.x,0.0)).rgb+texture2D(uTex,vUV+vec2(0.0,uTx.y)).rgb+texture2D(uTex,vUV-vec2(0.0,uTx.y)).rgb)*0.25;" +
        " gl_FragColor=vec4(clamp(c.rgb+(c.rgb-b)*uK*c.a,0.0,1.0),c.a); }";
      prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
      uLoc = { size: gl.getUniformLocation(prog, "uSize"), cam: gl.getUniformLocation(prog, "uCam"), tx: gl.getUniformLocation(prog, "uTx"), k: gl.getUniformLocation(prog, "uK") };
      /* ızgara */
      var n1 = N + 1; temel = new Float32Array(n1 * n1 * 2); uvs = new Float32Array(n1 * n1 * 2); verts = new Float32Array(n1 * n1 * 2);
      for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) { var k = (j * n1 + i) * 2; temel[k] = i / N * W; temel[k + 1] = j / N * H; uvs[k] = i / N; uvs[k + 1] = j / N; }
      var ix = []; for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = j * n1 + i, b = a + 1, c = a + n1, d = c + 1; ix.push(a, b, c, b, d, c); }
      idx = new Uint16Array(ix);
      posBuf = gl.createBuffer(); uvBuf = gl.createBuffer(); idxBuf = gl.createBuffer();
      aPosLoc = gl.getAttribLocation(prog, "aPos"); gl.enableVertexAttribArray(aPosLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf); gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
      var aUV = gl.getAttribLocation(prog, "aUV"); gl.enableVertexAttribArray(aUV); gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform2f(uLoc.size, W, H); gl.uniform2f(uLoc.tx, 1 / W, 1 / H); gl.uniform1f(uLoc.k, sec.keskin != null ? sec.keskin : 0.7);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    /* ---------------- Yüz kolları (deformasyon tutamakları) ---------------- */
    function kollariKur() {
      var P = face.noktalar68;
      var gozL = ort(P, [36, 37, 38, 39, 40, 41]), gozR = ort(P, [42, 43, 44, 45, 46, 47]);
      var yanakL = [(P[31][0] + P[2][0]) / 2 + 6, (P[31][1] + P[2][1]) / 2 + 18], yanakR = [(P[35][0] + P[14][0]) / 2 - 6, (P[35][1] + P[14][1]) / 2 + 18];
      var iod = gozR[0] - gozL[0];            /* gözler arası: ölçek */
      var s = iod / 165;                      /* öğretmen fotoğrafında ~165 px */
      function kol(ad, nokta, sx, sy, syAlt, koru) { kollar.push({ ad: ad, x: nokta[0], y: nokta[1], sx: sx * s, sy: sy * s, syAlt: (syAlt || sy) * s, koru: !!koru, dx: 0, dy: 0 }); }
      /* kaşlar: yukarıya (alına) geniş, aşağıya (gözlüğe) çok dar etki eder */
      kol("kasIcL", P[21], 22, 14, 3.5, true); kol("kasIcR", P[22], 22, 14, 3.5, true);
      kol("kasOrtaL", P[19], 24, 14, 3.5, true); kol("kasOrtaR", P[24], 24, 14, 3.5, true);
      kol("kasDisL", P[17], 22, 14, 3.5, true); kol("kasDisR", P[26], 22, 14, 3.5, true);
      kol("ustKapakL", ort(P, [37, 38]), 16, 6); kol("ustKapakR", ort(P, [43, 44]), 16, 6);
      kol("altKapakL", ort(P, [40, 41]), 16, 6); kol("altKapakR", ort(P, [46, 47]), 16, 6);
      kol("irisL", gozL, 7, 6); kol("irisR", gozR, 7, 6);
      kol("koseL", P[48], 15, 13, 13, true); kol("koseR", P[54], 15, 13, 13, true);
      kol("yanakL", yanakL, 26, 22, 22, true); kol("yanakR", yanakR, 26, 22, 22, true);
      kol("ustDudak", P[51], 18, 8, 8, true); kol("altDudak", P[57], 18, 9, 9, true);
      /* baş maskesi: fotoğraftan çıkarılmış (baş + saç = 1, boyun yumuşak, omuz = 0).
         Saç ve baş birlikte, bozulmadan döner; fon saydam olduğu için arkada bükülme olmaz. */
      var merkez = [ (P[0][0] + P[16][0]) / 2, (P[19][1] + P[8][1]) / 2 - 20 * s ];
      var rx = (P[16][0] - P[0][0]) * 0.72, ry = (P[8][1] - P[19][1]) * 1.1;
      var pivot = [merkez[0], P[8][1] + 40 * s];
      var n1 = N + 1; headW = new Float32Array(n1 * n1); faceW = new Float32Array(n1 * n1); gozW = new Float32Array(n1 * n1);
      var burun = P[30], md = null, mw = 0, mh = 0;
      if (maskeImg) { var mc = document.createElement("canvas"); mw = mc.width = maskeImg.naturalWidth; mh = mc.height = maskeImg.naturalHeight; var mx = mc.getContext("2d"); mx.drawImage(maskeImg, 0, 0); md = mx.getImageData(0, 0, mw, mh).data; }
      function maske(x, y) {
        var u = Math.max(0, Math.min(mw - 1.001, x / W * mw - 0.5)), v = Math.max(0, Math.min(mh - 1.001, y / H * mh - 0.5));
        var i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
        function g(a, b) { return md[((b * mw) + a) * 4] / 255; }
        return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv;
      }
      var gz = face.gozluk, ss = function (e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
      for (var v = 0; v < n1 * n1; v++) {
        var x = temel[v * 2], y = temel[v * 2 + 1], w;
        if (md) w = maske(x, y);
        else { var dx = (x - merkez[0]) / rx, dy = (y - merkez[1]) / ry, r = Math.sqrt(dx * dx + dy * dy); w = r < 0.8 ? 1 : r > 1.2 ? 0 : 1 - (r - 0.8) / 0.4; w = w * w * (3 - 2 * w); }
        headW[v] = w;
        var fx = (x - burun[0]) / (rx * 0.55), fy = (y - burun[1]) / (ry * 0.5);
        faceW[v] = Math.exp(-(fx * fx + fy * fy));
        /* gözlük bölgesi: kaş / yanak / ağız hareketleri gözlüğü esnetmesin */
        gozW[v] = gz ? ss(gz[0] - 6, gz[0] + 6, x) * (1 - ss(gz[2] - 6, gz[2] + 6, x)) * ss(gz[1] - 4, gz[1] + 6, y) * (1 - ss(gz[3] - 6, gz[3] + 6, y)) : 0;
      }
      durum.pivot = pivot; durum.s = s; durum.merkez = merkez;
    }

    /* parametre → kol yer değiştirmeleri (px, taban ölçeğinde) */
    function kollariAyarla(p) {
      var s = durum.s, K = {};
      kollar.forEach(function (k) { k.dx = 0; k.dy = 0; K[k.ad] = k; });
      var ic = p.browInnerUp * 9 - p.browDown * 8, dis = p.browOuterUp * 8 - p.browDown * 3, asym = p.browAsym * 7;   /* kaşlar ölçülü: eskiden 17/15/12 aşırıydı */
      K.kasIcL.dy -= ic * s; K.kasIcR.dy -= ic * s;
      K.kasIcL.dx += p.browDown * 5 * s; K.kasIcR.dx -= p.browDown * 5 * s;
      K.kasOrtaL.dy -= (ic + dis) * 0.5 * s + asym * s; K.kasOrtaR.dy -= (ic + dis) * 0.5 * s - asym * 0.4 * s;
      K.kasDisL.dy -= dis * s + asym * s; K.kasDisR.dy -= dis * s;
      var sq = p.squint + p.smile * 0.35;
      K.altKapakL.dy -= sq * 4.5 * s; K.altKapakR.dy -= sq * 4.5 * s;
      K.ustKapakL.dy += Math.max(0, sq) * 1.5 * s - Math.max(0, -p.squint) * 2.5 * s - p.browInnerUp * 1 * s;
      K.ustKapakR.dy += Math.max(0, sq) * 1.5 * s - Math.max(0, -p.squint) * 2.5 * s - p.browInnerUp * 1 * s;
      /* göz yaması (Gemini kareleri) yalnız nötr fotoğrafta; yama ne kadar görünüyorsa iris kaydırması o kadar azalır */
      var GY = { notr: 1, dinleyen: 1, cesaret: 1, sefkatli: 1, anlayisli: 1 }, nw = (GY[foto.b] ? (GY[foto.a] ? 1 : foto.t) : (GY[foto.a] ? 1 - foto.t : 0));
      bak.w = (bakisSet.sol && bakisSet.yukari) ? nw : 0;
      bak.x = Math.round(Math.max(-1, Math.min(1, p.gazeX / 0.6)) * 20) / 20; bak.y = Math.round(Math.max(-1, Math.min(1, p.gazeY / 0.6)) * 20) / 20;
      var yamaVar = bak.w > 0.01 && Math.max(Math.abs(bak.x), Math.abs(bak.y)) > 0.3, gx = yamaVar ? 0 : p.gazeX * 6 * s * (1 - bak.w), gy = yamaVar ? 0 : p.gazeY * 4 * s * (1 - bak.w);
      K.irisL.dx += gx; K.irisR.dx += gx; K.irisL.dy += gy; K.irisR.dy += gy;
      var sm = p.smile, fr = p.frown;
      K.koseL.dx -= (sm * 10 - fr * 2) * s; K.koseR.dx += (sm * 10 - fr * 2) * s;
      K.koseL.dy -= (sm * 12 - fr * 11) * s; K.koseR.dy -= (sm * 12 - fr * 11) * s;
      K.yanakL.dy -= sm * 7 * s; K.yanakR.dy -= sm * 7 * s;
      K.yanakL.dx -= sm * 1.5 * s; K.yanakR.dx += sm * 1.5 * s;
      K.ustDudak.dy -= (sm * 1.2 + sesZarf * 0.65) * s; K.altDudak.dy += (fr * 1.5 + sesZarf * 2.8) * s;
    }

    function deforme(p, zaman) {
      kollariAyarla(p);
      var ak = []; for (var ki = 0; ki < kollar.length; ki++) if (kollar[ki].dx || kollar[ki].dy) ak.push(kollar[ki]);
      var akLen = ak.length, n = (N + 1) * (N + 1), piv = durum.pivot, s = durum.s;
      var rollR = p.roll * Math.PI / 180, cs = Math.cos(rollR), sn = Math.sin(rollR);
      var pitchY = p.pitch * 14 * s, pitchS = p.pitch * 0.015, yawX = p.yaw * 16 * s;   /* dikey basılma ve aşağıdaki yatay daralma küçük: büyük değerler yüzü hareket ederken küçülmüş gösteriyordu */
      for (var v = 0; v < n; v++) {
        var x0 = temel[v * 2], y0 = temel[v * 2 + 1], x = x0, y = y0, ox = 0, oy = 0;
        for (var k = 0; k < akLen; k++) {
          var h = ak[k];
          var ddx = (x - h.x) / h.sx, ddy = (y - h.y) / (y > h.y ? h.syAlt : h.sy), d2 = ddx * ddx + ddy * ddy;
          if (d2 > 9) continue;
          var w = Math.exp(-0.5 * d2); if (h.koru) w *= 1 - gozW[v]; ox += h.dx * w; oy += h.dy * w;
        }
        x += ox; y += oy;
        var hw = headW[v];
        if (hw > 0) {
          /* baş sallama (pitch): yüz aşağı kayar ve dikeyde hafif basılır; burun daha çok (derinlik hissi) */
          var fw = faceW[v];
          var py = y + (pitchY * (0.55 + 0.45 * fw) + (y - piv[1]) * pitchS * -1) * hw;
          var px = x + yawX * (0.35 + 0.65 * fw) * hw - (x - durum.merkez[0]) * Math.abs(p.yaw) * 0.012 * hw;
          /* yana eğme (roll): boyun ekseni etrafında */
          var rx = px - piv[0], ry = py - piv[1];
          var nx = piv[0] + rx * cs - ry * sn, ny = piv[1] + rx * sn + ry * cs;
          x = px + (nx - px) * hw; y = py + (ny - py) * hw;
        }
        verts[v * 2] = x; verts[v * 2 + 1] = y;
      }
    }

    /* ---------------- Doku (taban + ağız + göz) ---------------- */
    var sonDoku = "";
    /* kısa video klip (Gemini/Veo, tabana hizalı, saydam arka plan): dinlerken ara sıra saçını düzeltir */
    var klip = { v: null, oyn: false, bekle: false, w: 0, sonraki: performance.now() + 25000 + Math.random() * 20000 };
    var klipler = {}, KLIP_SOL = true;   /* sola dönüş: bas-sol(-az/-orta) */
    /* kliplere eşlik eden ses: videonun saniyesine bağlı (ellerin birleştiği anlar ölçüldü) */
    var KLIP_SES = { alkis: [2.33, 2.88, 3.43, 4.08, 4.63, 5.13] }, alkisTampon = null;
    function alkisSesi(n) {   /* dosyasız alkış: kısa, süzülmüş gürültü patlaması (ağzı oynatmasın diye çözümleyiciye değil doğrudan çıkışa) */
      var ac = sesBagi(); if (!ac || sec.klipSes === false) return;
      try {
        if (!alkisTampon) { alkisTampon = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.3), ac.sampleRate); var d = alkisTampon.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        var t = ac.currentTime + 0.005, hacim = (sec.klipSesGuc == null ? 0.55 : sec.klipSesGuc) * (0.85 + Math.random() * 0.3);
        [[0, 1], [0.011, 0.45], [0.024, 0.2]].forEach(function (k) {
          var src = ac.createBufferSource(); src.buffer = alkisTampon;
          var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1100 + Math.random() * 900; bp.Q.value = 0.9;
          var hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 350;
          var g = ac.createGain(), t0 = t + k[0];
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(hacim * k[1], t0 + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09 + Math.random() * 0.03);
          src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(ac.destination);
          src.start(t0, Math.random() * 0.15); src.stop(t0 + 0.14);
        });
      } catch (e) {}
    }
    /* son oynayan 3 parçayı tekrar seçme (uzun derste "bunu az önce yaptı" hissi olmasın) */
    var sonKlipler = [];
    function tekrarsiz(liste) { var uy = liste.filter(function (x) { return sonKlipler.indexOf(x) < 0; }); if (!uy.length) uy = liste; return uy[Math.floor(Math.random() * uy.length)]; }
    function klipOynat(ad) {
      ad = ad || "sac-duzelt";
      if (klip.oyn || klip.bekle || sec.klip === false || (klip.hata || 0) >= 2) return;
      if (!klipler[ad]) { var v = klipler[ad] = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto";
        v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
        /* Android Chrome görünmeyen videoyu oynatmıyor/bekletiyor: sayfaya küçük ve neredeyse saydam ekle */
        v.style.cssText = "position:fixed;left:0;bottom:0;width:4px;height:4px;opacity:0.01;pointer-events:none;z-index:-1";
        try { document.body.appendChild(v); } catch (e) {} v.crossOrigin = "anonymous"; v.src = yol + ad + ".webm?v=" + GORSEL_SURUM;
        v.onended = v.onerror = function () { if (klip.v === v) { klip.oyn = false; klip.bekle = false; sonDoku = ""; klip.onceki = null; klipSonrasi(); } }; }
      sonKlipler.unshift(ad); sonKlipler.length = Math.min(sonKlipler.length, 3);
      klip.v = klipler[ad]; klip.ad = ad; klip.sesI = 0; try { klip.v.currentTime = 0; } catch (e) {} klip.bekle = true; klip.t0 = performance.now();
      klip.onceki = foto.b; fotoHedef("notr"); aktifJestler = []; sonrakiKirp = Math.max(sonrakiKirp, performance.now() + 8000);   /* video tam bu yüzle başlar ve biter: önce düz yüze geç */   /* önce baş nötre döner, sonra video başlar */
    }
    function klipSonrasi() {   /* göz de ağız gibi düz başlangıçta: bakış/sakkad sıfır, 2 sn yeni bakış yok */
      var sm = performance.now(); klip.dondur = sm + 500; sakkad.x = 0;   /* fotoğrafa dönünce 0,5 sn hiç kıpırdama */
      sakkad.x = 0; sakkad.y = 0; sakkad.t = sm + 2000; hp.gx = hp.gy = hp.tgx = hp.tgy = 0; cur.gazeX = cur.gazeY = 0;
      aktifJestler = aktifJestler.filter(function (j) { return false; }); gezJest = Math.max(gezJest, sm + 4000); sonrakiKirp = Math.max(sonrakiKirp, sm + 1800);
    }
    function klipBaslat() {
      klip.bekle = false; klip.t1 = performance.now(); klip.ct = -1; klip.ctT = klip.t1; var pr = klip.v.play(); klip.oyn = true;
      if (pr && pr.catch) pr.catch(function () { klip.oyn = false; });
    }
    /* gerçek baş çevirme: Gemini'nin yan dönük fotoğraflarına geçip geri döner (saç ve kulak yandan görünür) */
    function basCevir(yonler) {
      var onceki = /^don/.test(foto.b) ? "notr" : foto.b, i = 0;
      (function adim() {
        if (konusma || i >= yonler.length) { if (/^don/.test(foto.b)) fotoHedef(onceki); return; }
        var y = yonler[i++]; fotoHedef("don" + y); api.jest("bak" + y, 0.8);
        setTimeout(adim, 1300 + Math.random() * 700);
      })();
    }
    function dokuCiz() {
      if (klip.oyn) {
        /* kare hazır değilse (arama/tampon) fotoğrafa dönme: son video karesi ekranda kalsın — aksi hâlde titreme */
        if (klip.v.readyState < 2 || klip.v.seeking) return;
        cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.clearRect(0, 0, W, H); cx.drawImage(klip.v, 0, 0, W, H); sonDoku = "";
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cmp); return;
      }
      var anahtar = foto.a + foto.b + foto.t.toFixed(2) + "|" + agiz.a + "|" + agiz.b + "|" + agiz.t.toFixed(2) + "|" + gozKirp.toFixed(2) + "|" + bak.x + "," + bak.y + "," + bak.w.toFixed(2);
      if (anahtar === sonDoku) return;
      sonDoku = anahtar;
      cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.clearRect(0, 0, W, H);
      if (foto.t >= 1 || foto.a === foto.b) cx.drawImage(fotolar[foto.b] || taban, 0, 0);
      else { cx.drawImage(fotolar[foto.a] || taban, 0, 0); cx.globalAlpha = foto.t; cx.drawImage(fotolar[foto.b] || taban, 0, 0); cx.globalAlpha = 1; }
      cx.globalCompositeOperation = "source-atop";   /* parçalar kişinin dışına taşmasın */
      function ciz(pr, a) { if (!pr || a <= 0.01) return; cx.globalAlpha = Math.min(1, a); cx.drawImage(pr.img, pr.x, pr.y); }
      var pa = agiz.a !== "idle" && agizParca(agiz.a), pb = agiz.b !== "idle" && agizParca(agiz.b);
      if (pb) { ciz(pa, 1); ciz(pb, agiz.t); } else ciz(pa, 1 - agiz.t);   /* eski şekil altta tam, yenisi üstüne açılır: iki yarı saydam ağız üst üste binmesin */
      if (bak.w > 0.01) {   /* göz yaması: eşikli ve tek yönlü (yarı saydam üst üste binme bulanıklık yapıyordu) */
        var ax = Math.abs(bak.x), ay = Math.abs(bak.y), esik = function (v) { v = Math.max(0, Math.min(1, (v - 0.3) / 0.15)); return v * v * (3 - 2 * v); };
        if (ax >= ay) ciz(bak.x > 0 ? bakisSet.sol : bakisSet.sag, esik(ax) * bak.w); else ciz(bak.y < 0 ? bakisSet.yukari : bakisSet.asagi, esik(ay) * bak.w);
      }
      ciz(kirpParca(), gozKirp);
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cmp);
    }

    /* ---------------- Döngü ---------------- */
    function gurultu(t, f, faz) { return Math.sin(t * f + faz) * 0.6 + Math.sin(t * f * 2.13 + faz * 1.7) * 0.3 + Math.sin(t * f * 0.47 + faz * 0.3) * 0.1; }
    function kare(simdi) {
      if (durum.yikildi) return;
      /* görünmüyorsa çizme; konuşmuyorken ve video oynamıyorken 24-30 FPS yeterli (pil ve ısınma tasarrufu) */
      var bostaFps = (!konusma && !klip.oyn && !klip.bekle) ? (durum.fps || (dinleme ? 30 : 24)) : (durum.fps || 0);
      if (durum.duraklat || (bostaFps && simdi - (durum.sonCizim || 0) < 1000 / bostaFps)) { if (durum.duraklat) durum.son = simdi; requestAnimationFrame(kare); return; }
      durum.sonCizim = simdi;
      var dt = Math.min(0.05, (simdi - (durum.son || simdi)) / 1000); durum.son = simdi;
      var t = (simdi - t0) / 1000;
      /* hedefe yumuşak yaklaşma: enerji yüksekse daha hızlı */
      var hiz = 1 - Math.exp(-dt * (3.5 + profil.enerji * 6));
      PARAMS.forEach(function (p) { cur[p] = lerp(cur[p], hedef[p] + ham[p], hiz); });
      var p = {}; PARAMS.forEach(function (k) { p[k] = cur[k]; });
      /* jestler */
      var jg = 0.6 + profil.enerji * 0.6;
      aktifJestler = aktifJestler.filter(function (j) {
        var u = (simdi - j.bas) / j.sure; if (u >= 1) return false;
        var d = j.f(u); for (var k in d) p[k] = (p[k] || 0) + d[k] * jg * j.guc; return true;
      });
      /* boşta canlılık: küçük baş hareketleri, nefes, bakış kaymaları */
      if (!hareketAz) {
        var canli = 0.6 + profil.enerji * 0.8 + (konusma ? 0.6 : 0);
        canli *= ka("basHareket", 1);
        p.roll += gurultu(t, 0.55, 1.3) * 0.7 * canli;
        p.yaw += gurultu(t, 0.4, 4.1) * 0.05 * canli;
        p.pitch += gurultu(t, 0.5, 2.2) * 0.04 * canli + (konusma ? Math.sin(t * 7.5) * 0.015 : 0);
        if (konusma && simdi > bakisKac) {
          /* uzun konuşmada arada kısa bakış kaçırma (düşünür gibi), sonra tekrar kameraya */
          bakisKac = simdi + 3800 + Math.random() * 4200;
          sakkad.x = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.2); sakkad.y = -0.12 - Math.random() * 0.15; sakkad.t = simdi + 450 + Math.random() * 300;
        } else if (simdi > sakkad.t) { sakkad.x = (Math.random() - 0.5) * (konusma ? 0.2 : 0.35); sakkad.y = (Math.random() - 0.5) * 0.2; sakkad.t = simdi + 900 + Math.random() * 2200; }
        /* konuşurken: baş sağa-sola döner, eğilir; gözler çoğunlukla kameradadır ama ara ara aşağı (düşünürken)
           ya da yana kayar, baş da bakışı biraz izler. Dinlerken aynı şey çok daha sakin. */
        /* Değerler gerçek bir konuşma videosundan ölçüldü (yüz noktaları, 5 kare/sn):
           baş yana eğikliği ±15°'ye kadar ve çoğu zaman bir yana yatık, 2-4 sn'de bir yön değiştirir;
           sağa-sola dönüş saniyede ~1 kez yön değiştirir; göz konuşurken sık sık aşağı kayar. */
        var mod = konusma ? 1 : dinleme ? 0.35 : 0.2, en = 0.8 + profil.enerji * 0.4;
        if (simdi > hp.yawT) {   /* sağa-sola dönüş: sık ve küçük-orta */
          hp.yawT = simdi + (konusma ? 600 + Math.random() * 800 : 2000 + Math.random() * 3000);
          var gs = (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;   /* ~normal dağılım, σ≈0.55 */
          hp.ty = Math.random() < 0.25 ? gs * 0.3 : Math.max(-1.3, Math.min(1.3, gs * 1.3));
          hp.tp = (Math.random() - 0.4) * 0.22;
        }
        if (simdi > hp.yanT) { hp.yanT = simdi + 6000 + Math.random() * 6000; hp.yan = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 8); }   /* cümle öbeklerinde kalıcı yana yatıklık */
        if (simdi > hp.pozT) { hp.pozT = simdi + (konusma ? 1400 + Math.random() * 1600 : 3000 + Math.random() * 3000); hp.tr = Math.max(-15, Math.min(15, hp.yan + (Math.random() - 0.5) * 13)); }
        if (simdi > hp.bakT) {
          if (hp.bakBit && simdi < hp.bakBit) { /* süren bakış */ }
          else if (hp.bakBit) { hp.bakBit = 0; hp.tgx = 0; hp.tgy = 0; hp.bakT = simdi + (konusma ? 700 + Math.random() * 1500 : 2500 + Math.random() * 4000) / Math.max(0.25, ka("bakis", 1)); }
          else {
            var r2 = Math.random();
            if (konusma && r2 < 0.45) { hp.tgx = (Math.random() - 0.5) * 0.35; hp.tgy = 0.5 + Math.random() * 0.4; hp.bakBit = simdi + 400 + Math.random() * 700; }   /* aşağı bakış */
            else if (r2 < (konusma ? 0.7 : 0.3)) { hp.tgx = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.35); hp.tgy = (Math.random() - 0.6) * 0.3; hp.bakBit = simdi + 300 + Math.random() * 600; }   /* yana kısa bakış */
            else { hp.tgx = 0; hp.tgy = 0; hp.bakBit = simdi + 700; }
            hp.bakT = simdi;
            if (hp.tgy > 0.4 && Math.random() < 0.5) sonrakiKirp = simdi + 120;   /* aşağı bakarken göz kapağı da iner */
          }
        }
        var yk = 1 - Math.exp(-dt / 0.33), rk = 1 - Math.exp(-dt / 0.7), gk = 1 - Math.exp(-dt / 0.08);   /* baş yavaş, eğiklik daha yavaş, göz hızlı */
        hp.yaw += ((hp.ty + hp.gx * 0.3) * mod * en - hp.yaw) * yk; hp.roll += (hp.tr * mod * en - hp.roll) * rk; hp.pitch += ((hp.tp + hp.gy * 0.12) * mod - hp.pitch) * yk;
        hp.gx += (hp.tgx * (konusma || dinleme ? 1 : 0.6) - hp.gx) * gk; hp.gy += (hp.tgy * (konusma || dinleme ? 1 : 0.6) - hp.gy) * gk;
        var kBas = ka("basHareket", 1) * kd(durum.duygu || "notr", "bas", 1), kBak = ka("bakis", 1);
        /* baş yatıklığı: genel yana eğilme miktarı (çarpan) + seçili duygunun sabit eğimi (derece, - sola / + sağa) */
        hp.yatik += (kd(durum.duygu || "notr", "yatik", 0) - hp.yatik) * (1 - Math.exp(-dt / 0.5));
        p.yaw += hp.yaw * kBas; p.roll += hp.roll * kBas * ka("basYatik", 1) + hp.yatik; p.pitch += hp.pitch * kBas;
        p.yaw = Math.max(-1.1, Math.min(1.1, p.yaw)); p.roll = Math.max(-20, Math.min(20, p.roll));   /* güvenli sınır: görüntü kenarı açılmasın */
        if (konusma) { p.gazeX += hp.gx * kBak; p.gazeY += hp.gy * kBak; }
        else { p.gazeX += (sakkad.x + hp.gx * 0.5) * kBak; p.gazeY += (sakkad.y + hp.gy * 0.5) * kBak; }
        if (dinleme) {
          if (!dp.hedef || simdi > dp.sonraki) dinlemePozSec(simdi);
          if (simdi > klip.sonraki) { klip.sonraki = simdi + 40000 + Math.random() * 50000; if (foto.b === "notr" || foto.b === "dinleyen") klipOynat(); }
          var kDh = ka("dinlemeHareket", 1), dk2 = 1 - Math.exp(-dt / 0.9);   /* duruşlar arası ~1 sn yumuşak geçiş */
          ["lean", "roll", "pitch", "smile", "browInnerUp", "browOuterUp", "browAsym"].forEach(function (k) {
            var h = (dp.hedef[k] || 0) * (k === "smile" || k.indexOf("brow") === 0 ? 1 : kDh);
            dp.an[k] += (h - dp.an[k]) * dk2; p[k] += dp.an[k];
          });
          /* dinlerken ara ara küçük baş onayı ("hı hı"), bazen hafif gülümseme */
          var kOn = ka("dinlemeOnay", 1);
          if (kOn > 0.05 && simdi > dinleNod) { dinleNod = simdi + (2600 + Math.random() * 3200) / kOn; api.jest("onay", (0.22 + Math.random() * 0.18) * Math.min(1.6, 0.6 + kOn * 0.4)); if (Math.random() < 0.35) api.jest("kas", 0.25); }
        } else {
          dinleNod = Math.max(dinleNod, simdi + 1200);
          /* dinleme bitince duruş yavaşça nötre döner (bir anda geri sıçramasın) */
          if (dp.hedef) { var dk3 = 1 - Math.exp(-dt / 0.6), sonda = 0; for (var kk in dp.an) { dp.an[kk] += (0 - dp.an[kk]) * dk3; p[kk] += dp.an[kk]; sonda += Math.abs(dp.an[kk]); } if (sonda < 0.01) dp.hedef = null; }
        }
        /* boşta (ne konuşuyor ne dinliyor): uzun aralıklarla küçük doğal hareket */
        if (konusma) { sessizBas = simdi; klip.basSay = 0; }   /* Deniz en son ne zaman konuştu: uzun beklemede baş çevirir */
        /* boştayken ve dinlerken ara ara sağa sola bakar, gözlerini gezdirir */
        if (!konusma && !klip.oyn && !klip.bekle && simdi > gezJest) { gezJest = simdi + (dinleme ? 15000 + Math.random() * 12000 : 10000 + Math.random() * 8000) / Math.max(0.25, ka("bakis", 1)); var g = Math.random(); if (simdi - sessizBas > 10000 && simdi > (klip.basSonra || 0) && (g < 0.75 || !klip.basSay)) { klip.basSay = (klip.basSay || 0) + 1; klip.basSonra = simdi + 9000 + Math.random() * 17000; var rs = Math.random(); if (klip.basSay % 3 === 0) klipOynat(tekrarsiz(["sac-az1", "sac-az2", "sac-az3", "sac-az4", "yaklas-az1", "yaklas-az2", "yaklas-az3", "yaklas-az4"])); /* beklerken her 3 harekette bir (alkış parçaları kullanıcı isteğiyle çıkarıldı): el kaldırma/yaklaşma videosunun ilk %6/9/12/15i rastgele ileri-geri, %20 yavaş, sessiz */ else { var yon = KLIP_SOL && !(klip.basSay % 2) ? "bas-sol" : "bas-sag"; klipOynat(tekrarsiz([yon + "-az", yon + "-orta", yon])); }   /* bazen az, bazen orta, bazen tam dönüş */ } else { var sec2 = ["bakYukari", "bakYukari", "bakOne", "bakOne", "basYukari", "basAsagi", "bakAsagi", "bakSol", "bakSag", "gez"]; api.jest(sec2[Math.floor(Math.random() * sec2.length)], 1); } }
        if (!konusma && !dinleme && simdi > bostaJest) { bostaJest = simdi + 7000 + Math.random() * 7000; var r = Math.random(); api.jest(r < 0.4 ? "egil" : r < 0.7 ? "kas" : "onay", 0.25); }
      }
      /* göz kırpma: düzensiz, yarım-kapalı-yarım */
      if (simdi > sonrakiKirp) { sonKirp = simdi; sonrakiKirp = simdi + (konusma ? 1700 + Math.random() * 2600 : 2600 + Math.random() * 3800) / Math.max(0.3, ka("kirpma", 1)); }
      var kb = simdi - sonKirp; gozKirp = kb < 70 ? kb / 70 : kb < 130 ? 1 : kb < 230 ? 1 - (kb - 130) / 100 : 0;
      /* konuşma: ağız dizisi */
      if (konusma) konusmaKare(simdi, dt);
      else { sesZarf *= Math.exp(-dt * 18); if (sesZarf < 0.002) sesZarf = 0; if (agiz.b !== "idle" || agiz.t < 1) { if (agiz.b !== "idle") { agiz.a = agiz.b; agiz.b = "idle"; agiz.t = 0; } agiz.t = Math.min(1, agiz.t + dt / 0.12); } }
      if (foto.t < 1) foto.t = Math.min(1, foto.t + dt / (/^don/.test(foto.a + foto.b) ? 0.16 : 0.35));
      var kDur = klip.oyn || klip.bekle || simdi < (klip.dondur || 0); klip.w += ((kDur ? 1 : 0) - klip.w) * (1 - Math.exp(-dt / (kDur ? 0.18 : 0.6))); if (simdi < (klip.dondur || 0)) klip.w = 1;
      /* telefonda video önceden yüklenmeyebilir: hazır olmasını beklemeden oynat (ilk kare zaten düz yüz); takılırsa vazgeç — donma olmasın */
      if (klip.bekle && klip.w > 0.97 && foto.t >= 1) klipBaslat();
      if (klip.bekle && simdi - klip.t0 > 3000) { klip.bekle = false; klipSonrasi(); klip.dondur = 0; klip.hata = (klip.hata || 0) + 1; }
      if (klip.oyn) { var ct = klip.v.currentTime; var ks = KLIP_SES[klip.ad]; while (ks && klip.sesI < ks.length && ct >= ks[klip.sesI]) { if (ct - ks[klip.sesI] < 0.3) alkisSesi(klip.sesI); klip.sesI++; } if (ct !== klip.ct) { klip.ct = ct; klip.ctT = simdi; } else if (simdi - klip.ctT > 1000) { try { klip.v.pause(); } catch (e) {} klip.oyn = false; sonDoku = ""; klipSonrasi(); klip.dondur = 0; klip.hata = (klip.hata || 0) + 1; } }   /* video ilerlemiyor: bekleme, devam et */
      if (klip.oyn && simdi - klip.t1 > ((klip.v.duration > 0 && isFinite(klip.v.duration) ? klip.v.duration : 5) * 1000 + 2500)) { try { klip.v.pause(); } catch (e) {} klip.oyn = false; sonDoku = ""; klipSonrasi(); }
      if (klip.w > 0.001) { var kw = klip.oyn || simdi < (klip.dondur || 0) ? 0 : 1 - klip.w; PARAMS.forEach(function (k) { p[k] *= kw; }); }
      deforme(p, t);
      dokuCiz();
      /* nefes: ~4,5 sn'de bir; konuşurken biraz daha sık ve sığ. Hafif büyüme + omuzlarla birlikte yukarı kalkma */
      var kNef = ka("nefes", 1), nefesF = Math.sin(t * (konusma ? 1.75 : 1.4)), nefes = hareketAz ? 0 : nefesF * (konusma ? 0.0028 : 0.0042) * kNef;
      var nefesY = hareketAz ? 0 : -nefesF * (konusma ? 1.2 : 2.0) * durum.s * kNef;
      var zoom = 1 + Math.max(-0.3, p.lean) * 0.025 + nefes;   /* öne eğilme hafif yakınlaştırır; büyük olunca konuşmaya geçişte yüz küçülüyor gibi görünüyordu */
      /* çizim çözünürlüğü ekrandaki boyuta göre (en çok 2 kat): CSS ile büyütülünce oluşan bulanıklık azalır */
      if (!durum.boyT || simdi - durum.boyT > 1000) { durum.boyT = simdi; try { var rb = canvas.getBoundingClientRect(), olc = Math.min(2, Math.max(1, rb.width * (window.devicePixelRatio || 1) / W)); olc = Math.round(olc * 4) / 4; if (Math.round(W * olc) !== canvas.width) { canvas.width = Math.round(W * olc); canvas.height = Math.round(H * olc); } } catch (e) {} }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(uLoc.cam, durum.merkez[0], durum.merkez[1] + 40 * durum.s + nefesY, zoom);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      durum.p = p;
      requestAnimationFrame(kare);
    }

    /* ---------------- Konuşma ---------------- */
    function konusmaKare(simdi, dt) {
      var k = konusma, c = k.cumle; if (!c || !c.dizi) return;
      /* kelime sınırı düzeltmesi yavaşça uygulanır: ağız ileri geri sıçramasın */
      if (c.duzeltHedef != null) { c.duzelt = (c.duzelt || 0) + (c.duzeltHedef - (c.duzelt || 0)) * Math.min(1, dt * 4); }
      var gecen = simdi - c.bas + (c.duzelt || 0);
      var i = Math.min(c.dizi.length - 1, Math.max(0, Math.floor(gecen / c.kareMs)));
      var sekil = c.konusuyor && !c.bekle ? c.dizi[i] : "idle";
      if (c.sesli && c.konusuyor) {
        /* gerçek ses zarfı (RMS): duraklamalarda ağız kapanır, kısık hecede açıklık daralır, çene ses şiddetiyle esner */
        var sv = sesSeviye(); c.ort = c.ort == null ? Math.max(0.02, sv) : c.ort * 0.94 + sv * 0.06;
        var hedefZarf = Math.min(1, sv / Math.max(0.032, (c.ort || 0.04) * 1.65));
        sesZarf += (hedefZarf - sesZarf) * Math.min(1, dt * 26);
        if (sv < 0.0085) c.sessizMs = (c.sessizMs || 0) + dt * 1000; else if (sv > 0.014) c.sessizMs = 0;
        if (c.sessizMs > 55) { sekil = "idle"; sesZarf *= 0.5; }
        else if (c.ort && sv < c.ort * 0.52) { if (sekil === "a") sekil = "e"; else if (sekil === "o") sekil = "u"; }
        if (sv > 0.05 && sv > c.ort * 1.9 && Math.random() < 0.45) vurgula(simdi);
      } else {
        sesZarf *= Math.exp(-dt * 18); if (sesZarf < 0.002) sesZarf = 0;
      }
      if (sekil === "th" && !parcalar.th) sekil = "e";
      if (sekil !== "idle" && !agizParca(sekil)) sekil = "idle";
      if (sekil !== agiz.b && agiz.t >= 0.5) { agiz.a = agiz.b; agiz.b = sekil; agiz.t = 0; }
      agiz.t = Math.min(1, agiz.t + dt / 0.065);
    }
    /* Ses listesi ilk açılışta boş gelebilir: o an seçilen ses yerine varsayılan (çoğu zaman
       internetten gelen, gecikmeli) ses kullanılır ve ağız sesten önce başlardı. */
    var sesListesi = null;
    function seslerHazir() {
      if (sesListesi) return sesListesi;
      sesListesi = new Promise(function (res) {
        try { if ((speechSynthesis.getVoices() || []).length) return res(); } catch (e) { return res(); }
        var bitti = false; function tamam() { if (!bitti) { bitti = true; res(); } }
        try { speechSynthesis.addEventListener("voiceschanged", tamam, { once: true }); } catch (e) {}
        setTimeout(tamam, 1200);
      });
      return sesListesi;
    }
    function sesSec(dil) {
      if (global.DHSes) return global.DHSes.sec(dil === "tr" ? "tr" : "en", dil === "tr" ? sec.sesAdiTr : sec.sesAdi);
      var vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
      var hedefDil = dil === "tr" ? /^tr/i : /^en/i;
      var uygun = vs.filter(function (v) { return hedefDil.test(v.lang); });
      var tercih = sec.sesAdi && uygun.find(function (v) { return v.name === sec.sesAdi; });
      if (!tercih && dil !== "tr") { try { var g = JSON.parse(localStorage.getItem("dh-voice:__global__") || "null"); if (g && g.name) tercih = uygun.find(function (v) { return v.name === g.name; }); } catch (e) {} }
      return tercih || uygun.find(function (v) { return dil === "tr" ? /tr-TR/i.test(v.lang) : /en-US/i.test(v.lang); }) || uygun[0] || null;
    }
    function dilBul(metin) { return /[çğışöüÇĞİŞÖÜ]/.test(metin) || /\b(ve|bir|bu|çok|için|değil|ama|şimdi|harika|aferin|doğru|yanlış)\b/i.test(metin) ? "tr" : "en"; }
    /* ses ölçümü: son 60 parça bu cihazda (dh-ses-olcum-v1). Ayarlar → Deniz'in sesi → "Ses ölçümü" gösterir. */
    var olcSon = 0, ANDROID_YZ = /Android/i.test((global.navigator && navigator.userAgent) || "");
    function sesOlcumBasla(c, dil, v, gecikme) {
      try {
        var t = performance.now(), mik = null; try { mik = !!global.__dhMikAkis || (typeof micLive !== "undefined" && !!micLive); } catch (e) {}
        var o = { _t: t, z: new Date().toISOString().slice(11, 19), ara: olcSon ? Math.round(t - olcSon) : null, d: dil, s: v ? v.name : "-", yerel: v ? v.localService !== false : null,
          g: gecikme, n: c.metin.length, m: c.metin.slice(0, 24), etk: global.__dhSesEtiket || "", mik: mik };
        return o;
      } catch (e) { return null; }
    }
    function sesOlcumBitir(o, durum) {
      if (!o || o._bitti) return; o._bitti = true;
      try {
        var t = performance.now(); o.e = Math.round(t - o._t); o.du = durum; olcSon = t; delete o._t; delete o._bitti;
        var a = JSON.parse(localStorage.getItem("dh-ses-olcum-v1") || "[]"); a.push(o); localStorage.setItem("dh-ses-olcum-v1", JSON.stringify(a.slice(-60)));
      } catch (e) {}
    }
    function cumleSoyle(c, hizOrani) {
      return new Promise(function (res) {
        var dil = c.dil || dilBul(c.metin);
        c.dizi = visemeDizi(c.metin, dil);
        var msHarf = (dil === "tr" ? 62 : 58) / (hizOrani || 1);
        /* gerçek ses varsa zamanlama sesin kendi süresinden, yoksa tahmini konuşma hızından */
        var toplamMs = c.sesTampon ? c.sesTampon.duration * 1000 : (c.sessiz && c.sureMs ? c.sureMs : c.metin.length * msHarf);
        c.kareMs = Math.max(30, toplamMs / Math.max(1, c.dizi.length));
        /* Harf başına bir şekil saniyede 15-20 değişim demek: göz bunu titreme olarak görür.
           Kareleri ~120 ms'lik gruplara topla, her grupta en belirgin şekli göster. */
        /* ağız şekilleri en kısa süre kuralıyla yeniden zamanlanır (titreme yok, harf atlanmaz, ağız hep açık kalmaz) */
        if (c.dizi.length > 1) { var dz = agizDuzen(c.dizi, c.kareMs); c.dizi = dz.dizi; c.kareMs = dz.kareMs; }
        c.bas = performance.now(); c.konusuyor = false;
        /* insanlar cümle başında sık göz kırpar; soru cümlesinin sonunda kaşlar hafif kalkar */
        if (Math.random() < 0.55) sonrakiKirp = performance.now() + 60 + Math.random() * 120;
        if (/\?\s*$/.test(c.metin) && !c.jest) setTimeout(function () { if (konusma && konusma.cumle === c) { api.jest("kas", 0.45); if (Math.random() < 0.6) api.jest("one_egil", 0.5); } }, Math.max(250, c.metin.length * (msHarf || 60) * 0.7));   /* soru sorarken öne eğilir */
        konusma.cumle = c;
        /* duygu biraz ÖNCE başlar, jest cümleyle birlikte */
        if (c.duygu) api.duygu(c.duygu, c.guc == null ? 0.8 : c.guc);
        if (c.jest && JESTLER[c.jest]) setTimeout(function () { if (konusma) api.jest(c.jest); }, c.jestZaman === "son" ? Math.max(300, c.metin.length * msHarf * 0.75) : 150);
        var bitti = false; function son() { if (bitti) return; bitti = true; c.konusuyor = false; setTimeout(res, 140); }
        if (c.sesTampon) { sesleOku(); return; }
        /* sessiz konuşma: ses başka yerden çalıyor ya da kapalı; ağız verilen süre boyunca oynar */
        if (c.sessiz) { c.konusuyor = true; c.bas = performance.now(); setTimeout(son, c.sureMs || c.metin.length * msHarf); return; }
        seslerHazir().then(function () { if (!bitti && konusma && konusma.cumle === c) baslat(); else son(); });
        function sesleOku() {
          var ac = sesBagi(); if (!ac) { c.sesTampon = null; seslerHazir().then(baslat); return; }
          /* tarayıcı sesi kullanıcı dokunmadan açmadıysa (otomatik oynatma engeli) tarayıcı sesine dön */
          if (ac.state !== "running") {
            Promise.race([ac.resume().catch(function () {}), new Promise(function (r) { setTimeout(r, 300); })]).then(function () {
              if (ac.state === "running") oynat(); else { c.sesTampon = null; seslerHazir().then(baslat); }
            });
            return;
          }
          oynat();
        }
        function oynat() {
          var ac = sesAc;
          var sure = c.sesTampon.duration;
          var src = ac.createBufferSource(); src.buffer = c.sesTampon; src.connect(sesAnaliz);
          c.sesKaynak = src; c.sesli = true; c.duzelt = 0; c.duzeltHedef = null;
          src.onended = function () { if (c._olc) c._olc.son = Math.round(performance.now() - c._olc._t); son(); };
          if (c._olc) c._olc.k = Math.round(performance.now() - c._olc._t);   /* çalma başladı (ölçüm) */
          src.start();
          c.bas = performance.now() + ((ac.outputLatency || ac.baseLatency || 0) * 1000); c.konusuyor = true;
          /* blok içindeki cümlelerin duygu ve jestleri, metindeki yerlerine göre zamanlanır */
          (c.altlar || []).forEach(function (a) { setTimeout(function () { if (konusma && konusma.cumle === c) { if (a.duygu) api.duygu(a.duygu, a.guc == null ? 0.8 : a.guc); if (a.jest && JESTLER[a.jest]) api.jest(a.jest); if (a.oncesi) try { a.oncesi(); } catch (e) {} } }, Math.max(0, a.oran * sure * 1000 - 120)); });
          setTimeout(son, sure * 1000 + 1500);
        }
        function baslat() {
        var u; try { u = new SpeechSynthesisUtterance(c.metin); } catch (e) { u = null; }
        if (!u || !global.speechSynthesis) { c.konusuyor = true; c.bas = performance.now(); setTimeout(son, c.metin.length * msHarf); return; }
        var v = sesSec(dil); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = dil === "tr" ? "tr-TR" : "en-US";
        u.__dhSesYonetimli = true;   /* kendi yeniden denemesini yapar: dh-ses.js dokunmasın */
        u.volume = global.DHSes ? DHSes.hacim(v) : 1;
        /* internetten gelen ses: tarayıcı "başladı" der ama ses ~0,35 sn sonra duyulur; kelime sinyalleri de erken gelir.
           Bu seslerde ağız sabit gecikmeyle başlar ve kelime sinyaline göre düzeltilmez. */
        var agSesi = !!(v && v.localService === false), AG_GECIKME = 380;
        /* kullanıcının "Ağız ve ses uyumu" ayarı (ses başına, ms): varsa her şeyden önce gelir.
           > 0: ses ağızdan bu kadar sonra duyulur → ağız bekler, kelime sinyalleri de bu kadar kaydırılır. < 0: ağız öne alınır. */
        var kGec = global.DHSes && DHSes.gecikme && v ? DHSes.gecikme(v.name) : null, kAyar = kGec != null;
        var gecikme = kAyar ? kGec : (agSesi ? AG_GECIKME : 0);
        /* SES ÖLÇÜMÜ (yalnız kayıt, davranışı değiştirmez): her parçada "başladı", ilk kelime ve bitiş zamanı */
        var olc = sesOlcumBasla(c, dil, v, gecikme);
        var sesT0 = performance.now(), sesAd = v ? v.name : "", deneme = c._sesDeneme || 0, guncel = function () { return deneme === (c._sesDeneme || 0); };
        u.rate = hizOrani || 1;
        /* tarayıcı sesinde duygu: ses yüksekliği ve hız hafifçe değişir (ayarlardan kapatılabilir) */
        /* [ses yüksekliği, hız] — belirgin ama doğal sınırlar içinde; bazı tarayıcı sesleri yüksekliği yok sayar, hız her zaman işler */
        var sdAcik = ka("sesDuygu", 1) > 0.02; try { if (localStorage.getItem("dh-ses-duygu") === "0") sdAcik = false; } catch (e) {}
        /* Telefonda (Android) ses motoru perde ya da hız her değiştiğinde kendini baştan hazırlıyor: parça başına ~3 sn gecikme
           (Ses hız testi: aynı ayarla 0,3-0,6 sn, perde 1,4 → 2,75 sn, hız 1,15 → 2,9 sn). Telefonda bütün parçalar aynı perde
           ve hızla okunur (ayarlardaki ses perdesi ve konuşma hızı); duygu yalnız yüzde görünür. */
        /* Telefonda (Android) perde ve hız hep 1: "Dil geçişi testi" (Android 10) — perde 0,94 iken her Türkçe↔İngilizce
           geçişte motor sesi baştan hazırlıyor (2-6 sn); perde ve hız 1 iken geçiş 0,2-0,6 sn. */
        if (ANDROID_YZ) { u.pitch = 1; u.rate = 1; sdAcik = false; }
        else if (!sdAcik && ka("sesPerde", 1) !== 1) u.pitch = Math.max(0, Math.min(2, ka("sesPerde", 1)));
        if (sdAcik) {
          var sd = c.duygu && !c.sesNotr ? duyguSesi(c.duygu) : [1, 1], ty = sd[0], hz = sd[1];   /* sesNotr: örnek cümle — duygu tonu yok */
          if (/\?\s*$/.test(c.metin)) ty *= 1.1;                       /* soru: ses yükselir */
          if (/!\s*$/.test(c.metin)) { ty *= 1.08; hz *= 1.08; }         /* ünlem: canlı */
          if (/(\.\.\.|…)\s*$/.test(c.metin)) hz *= 0.92;               /* üç nokta: yavaşlar */
          hz *= 0.96 + Math.random() * 0.08;                             /* her cümle aynı tempoda olmasın */
          ty *= ka("sesPerde", 1);
          u.pitch = Math.max(0, Math.min(2, ty)); u.rate = Math.max(0.55, Math.min(1.8, (hizOrani || 1) * hz));
        }
        u.onboundary = function (ev) {
          if (olc && olc.k == null) olc.k = Math.round(performance.now() - olc._t);
          if ((agSesi && !kAyar) || !ev || typeof ev.charIndex !== "number" || !c.metin.length) return;
          var anSimdi = performance.now() + Math.max(0, gecikme);   /* sinyal, sesin duyulduğu andan bu kadar önce gelir */
          sinirVar = true;
          /* uzun kelimelerde ara ara vurgu jesti */
          var kel = (c.metin.slice(ev.charIndex).match(/^[\p{L}'’-]+/u) || [""])[0];
          if (kel.length >= 6 && Math.random() < 0.35) vurgula(performance.now());
          /* kelime sınırında ağzı metindeki konuma hizala */
          var kareNo = ev.charIndex / c.metin.length * c.dizi.length;
          if (c.dizi.ci) { kareNo = 0; while (kareNo < c.dizi.ci.length && c.dizi.ci[kareNo] < ev.charIndex) kareNo++; }
          var beklenen = kareNo * c.kareMs;
          /* ilk kelime gerçekten okunmaya başladı: ağzı tam bu ana bağla */
          if (c.bekle) { c.bas = anSimdi - beklenen; c.duzelt = 0; c.duzeltHedef = null; c._basAyar = true;
            if (gecikme > 0) return;   /* ağız, ses duyulana dek kapalı kalır (zamanlayıcı açar) */
            c.bekle = false; clearTimeout(c.bekleZ); return; }
          var gecen = anSimdi - c.bas;
          var fark = beklenen - gecen - (c.duzelt || 0);
          if (Math.abs(fark) > 180) c.duzeltHedef = beklenen - gecen;   /* küçük sapmalar yok sayılır */
        };
        /* ses yoksa / hata verirse: sessiz okuma (ağız yine metin süresince oynar) */
        var basladi = false, sessiz = false, sessizZ = null;
        function sessizOku() { if (sessiz || bitti || !guncel()) return; sessiz = true; c.konusuyor = true; c.bekle = false; c.bas = performance.now(); c.duzelt = 0; c.duzeltHedef = null; sessizZ = setTimeout(son, c.metin.length * msHarf); }
        u.onstart = function () {
          if (olc && olc.b == null) olc.b = Math.round(performance.now() - olc._t);
          c._sonT = performance.now() + Math.max(4000, c.metin.length * msHarf * 2.2 + 2000);
          /* ses geç geldiyse sessiz okumayı bırak, sese yeniden hizalan */
          if (sessiz) { clearTimeout(sessizZ); sessiz = false; }
          basladi = true; c.bas = performance.now(); c.konusuyor = true; c.duzelt = 0; c.duzeltHedef = null;
          /* bu tarayıcı kelime sınırı bildiriyorsa ağız ilk kelimenin gerçekten duyulduğu anda başlar */
          if (gecikme > 0) { c._basAyar = false; c.bekle = true; c.bekleZ = setTimeout(function () { if (c.bekle) { c.bekle = false; if (!c._basAyar) c.bas = performance.now(); } }, gecikme); }
          else if (gecikme < 0) { c.bas = performance.now() + gecikme; }
          else if (sinirVar) { c.bekle = true; c.bekleZ = setTimeout(function () { if (c.bekle) { c.bekle = false; c.bas = performance.now(); } }, 800); }
        };
        /* bozuk ses (başlamadan bitti): işaretle ve aynı cümleyi sıradaki sesle bir kez daha dene */
        function yenidenDene() { c._sesDeneme = (c._sesDeneme || 0) + 1; if (c._sesDeneme <= 3 && !bitti && konusma && konusma.cumle === c && sesSec(dil)) { baslat(); return true; } return false; }
        u.onend = function () { sesOlcumBitir(olc, basladi ? 'tamam' : 'başlamadı');
          /* telefonda (Android) ses motoru bazen "başladı" demeden okuyup bitiriyor: ses çaldı, ağız şimdi oynamamalı */
          if (!basladi && !sessiz && ANDROID_YZ) { son(); return; }
          if (basladi) { if (global.DHSes) DHSes.sonuc(sesAd, true); son(); return; }
          if (global.DHSes && DHSes.sonuc(sesAd, false, performance.now() - sesT0) && yenidenDene()) return; sessizOku(); };
        u.onerror = function (ev) { sesOlcumBitir(olc, "hata: " + (ev && ev.error || "?")); if (ev && (ev.error === "interrupted" || ev.error === "canceled")) { son(); return; }
          if (!basladi && global.DHSes && DHSes.sonuc(sesAd, false, performance.now() - sesT0, ev && ev.error) && yenidenDene()) return; sessizOku(); };
        /* güvenlik: ses hiç başlamazsa ya da bitiş gelmezse */
        /* ses motoru hâlâ hazırlanıyorsa (telefonda olabiliyor) ağız kapalı bekler; motor boşsa ya da 10 sn geçtiyse sessiz okumaya geçer */
        (function basBekle(n) { setTimeout(function () {
          if (basladi || bitti || !guncel()) return;
          var mesgul = false; try { mesgul = !!(speechSynthesis.speaking || speechSynthesis.pending); } catch (e) {}
          /* telefonda (Android) ağız yalnız "başladı" sinyaliyle oynar: motor okurken bekler, motor boşaldıysa sıradaki parçaya geçer */
          if (ANDROID_YZ) { if (mesgul) { basBekle(n + 1); return; } if (olc) olc.du = 'düştü'; son(); return; }
          if (mesgul && n < 16) { basBekle(n + 1); return; }
          if (olc) olc.sessiz = 1; sessizOku();
        }, n ? 500 : 2500); })(0);
        /* güvenlik bitişi: süre sesin BAŞLADIĞI andan sayılır (telefonda ses 5 sn geç başlayınca cümle yarıda kesiliyordu) */
        var SURE = Math.max(4000, c.metin.length * msHarf * 2.2 + 2000);
        (function sonBekle(ms) { setTimeout(function () {
          if (!guncel() || bitti) return;
          if (!basladi && !sessiz) { sonBekle(SURE); return; }
          if (c._sonT && performance.now() < c._sonT - 50) { sonBekle(c._sonT - performance.now()); return; }
          son(); }, ms); })(SURE);
        /* Ses motorunun sırasında eski, bitmemiş konuşma kaldıysa (telefonda birikiyordu: yeni parça 8-20 sn sonra başlıyordu)
           önce sırayı temizle, kısa bir aradan sonra konuş — "Tekrar söyle"nin düzgün çalışmasının sebebi buydu. */
        var temizle = false; try { temizle = !!(speechSynthesis.speaking || speechSynthesis.pending); } catch (e) {}
        if (temizle) { if (olc) olc.tem = 1; try { speechSynthesis.cancel(); } catch (e) {} }
        setTimeout(function () {
          if (bitti || !guncel() || !konusma || konusma.cumle !== c) return;
          try { speechSynthesis.speak(u); } catch (e) { son(); }
        }, temizle ? 150 : 0);
        }
      });
    }

    /* ---------- Doğal ses (Gemini TTS) — Dil Harita'daki Gemini anahtarıyla ----------
       Kota bilgisi Konuşkan ile ortak tutulur (dh-gemini-kota-v1): o gün dolan model atlanır. */
    var TTS_MODELLER = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"], dogalKapali = false, ttsBellek = {};
    function bugun() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function kotaOku() { try { var k = JSON.parse(localStorage.getItem("dh-gemini-kota-v1") || "{}"); return k.gun === bugun() ? (k.m || {}) : {}; } catch (e) { return {}; } }
    function kotaDoldu(m) { var k = kotaOku(); k[m] = 1; if (global.DHKullanim) { var gy = new Date(); gy.setHours(24, 0, 0, 0); global.DHKullanim.kaydet("gemini-ses", m, { dolu: +gy }); } try { localStorage.setItem("dh-gemini-kota-v1", JSON.stringify({ gun: bugun(), m: k })); } catch (e) {} }
    function anahtarlar() { try { return (JSON.parse(localStorage.getItem("geminiApiKeys") || "[]") || []).filter(Boolean); } catch (e) { return []; } }
    function dogalSesKullanilir() {
      if (dogalKapali || !anahtarlar().length) return false;
      try { var a = JSON.parse(localStorage.getItem("dh-konuskan-video-v1") || "{}"); if (a.ses === "tarayici") return false; } catch (e) {}
      return true;
    }
    function dogalSes(metin, sesAdi) {
      if (!sesAdi) { try { sesAdi = (JSON.parse(localStorage.getItem("dh-konuskan-video-v1") || "{}").sesAdi) || "Charon"; } catch (e) { sesAdi = "Charon"; } }
      var anahtar = sesAdi + "|" + metin; if (ttsBellek[anahtar]) return ttsBellek[anahtar];
      var keys = anahtarlar(), kota = kotaOku(), modeller = TTS_MODELLER.filter(function (m) { return !kota[m]; });
      var p = (function dene(mi, ki, hepsiDolu) {
        if (mi >= modeller.length) { dogalKapali = true; return Promise.reject({ code: "rate" }); }
        if (ki >= keys.length) { if (hepsiDolu) kotaDoldu(modeller[mi]); return dene(mi + 1, 0, true); }
        return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + modeller[mi] + ":generateContent?key=" + encodeURIComponent(keys[ki]), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: metin }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: sesAdi } } } } })
        }).then(function (res) {
          var KUL = global.DHKullanim;
          if (res.status === 429) return res.text().then(function (t) { if (KUL) KUL.kaydet("gemini-ses", modeller[mi], { hata: 1 }); return dene(mi, ki + 1, hepsiDolu && /PerDay/i.test(t)); });
          if (!res.ok) { if (KUL) KUL.kaydet("gemini-ses", modeller[mi], { hata: 1 }); return dene(mi, ki + 1, false); }
          if (KUL) KUL.kaydet("gemini-ses", modeller[mi], { istek: 1, ok: true });
          return res.json().then(function (d) {
            var parts = (((d.candidates || [])[0] || {}).content || {}).parts || [], p0 = parts.filter(function (x) { return x.inlineData && x.inlineData.data; })[0];
            if (!p0) return dene(mi, ki + 1, false);
            var b = atob(p0.inlineData.data), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
            var buf = u.buffer;
            if (!/wav/i.test(p0.inlineData.mimeType || "")) {
              var hz = +(((p0.inlineData.mimeType || "").match(/rate=(\d+)/) || [])[1] || 24000), v = new DataView(new ArrayBuffer(44 + u.length)), y = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
              y(0, "RIFF"); v.setUint32(4, 36 + u.length, true); y(8, "WAVE"); y(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); y(36, "data"); v.setUint32(40, u.length, true);
              new Uint8Array(v.buffer, 44).set(u); buf = v.buffer;
            }
            return api.sesCoz(buf);
          });
        }, function () { return dene(mi, ki + 1, false); });
      })(0, 0, true);
      ttsBellek[anahtar] = p; p.catch(function () { delete ttsBellek[anahtar]; });
      return p;
    }

    var api = {
      klip: klipOynat, basCevir: basCevir, tumFotolariYukle: tumFotolariYukle,
      DUYGULAR: DUYGULAR, DUYGU_ADI: DUYGU_ADI, JESTLER: JESTLER, JEST_ADI: JEST_ADI, PARAMS: PARAMS,
      duygu: function (ad, guc) {
        var d = DUYGULAR[ad] || {}, ham0 = guc == null ? 0.8 : guc; guc = ham0 * (0.45 + profil.ifade * 0.95) * kd(ad, "yuz", 1);
        if (fotoAcik && ad && ad !== "notr" && !fotolar[ad] && ham0 >= 0.45) duyguYukle(ad);
        /* duygunun fotoğrafı varsa yüz ifadesini fotoğraf verir; esnetme yalnız baş duruşu ve bakış için kalır */
        var fotoVar = fotoAcik && fotolar[ad] && ham0 >= 0.45;
        fotoHedef(fotoVar ? ad : "notr");
        PARAMS.forEach(function (p) { hedef[p] = (d[p] || 0) * guc * (fotoVar && YUZ_P.indexOf(p) >= 0 ? 0.15 : 1); });
        durum.duygu = ad; durum.guc = ham0;
      },
      jest: function (ad, guc) { var j = JESTLER[ad]; if (!j) return; aktifJestler.push({ bas: performance.now(), sure: j.sure / (0.7 + profil.enerji * 0.6), f: j.f, guc: guc == null ? 1 : guc }); },
      ayar: function (p) { for (var k in p) if (k in ham) ham[k] = +p[k] || 0; },
      profil: function (p) { profilVars = Object.assign({}, profilVars, p); profilUygula(); },
      dinle: function (acik) { dinleme = !!acik; },
      duraklat: function (d) { durum.duraklat = !!d; },
      cizimHizi: function (fps) { durum.fps = fps || 0; },
      /* tarayıcı sesi tercihi, dil başına: { en: "ses adı", tr: "ses adı" } (boş = otomatik) */
      sesTercih: function (o) { o = o || {}; if ("en" in o) sec.sesAdi = o.en || undefined; if ("tr" in o) sec.sesAdiTr = o.tr || undefined; },
      fotoKullan: function (acik) { fotoAcik = !!acik; if (durum.duygu) api.duygu(durum.duygu, durum.guc); },
      durum: function () { return { klip: { oyn: klip.oyn, bekle: klip.bekle, v: klip.v && klip.v.src.split('/').pop(), rs: klip.v && klip.v.readyState }, sessiz: Math.round(performance.now() - sessizBas), duygu: durum.duygu, p: durum.p, profil: profil, agiz: agiz.b }; },
      /* akış halinde konuşma: cümleler geldikçe eklenir (ekle), bitince bitir() çağrılır */
      konusAkis: function (o) {
        o = o || {}; api.sustur(o.sesiKesme === false ? { sesKesme: false } : null);
        var liste = [], bekleyen = null, kapandi = false;
        var benim = konusma = { liste: liste, cumle: null, iptal: false, cozucu: function () { if (bekleyen) { var r = bekleyen; bekleyen = null; r(); } } };
        var i = 0;
        function sonraki() {
          if (benim.iptal || konusma !== benim) return Promise.resolve();
          if (i >= liste.length) {
            if (!kapandi) return new Promise(function (r) { bekleyen = r; }).then(sonraki);
            konusma = null; setTimeout(function () { if (!konusma && !dinleme) api.duygu(o.sonDuygu || "notr", 0.6); }, 600); return Promise.resolve();
          }
          if (i === 0 && !benim.klipBekledi && (klip.oyn || klip.bekle)) { benim.klipBekledi = true; return alkisBitti(benim).then(sonraki); }   /* oynayan videonun ortasında konuşmaya başlama */
          if (!acilisYapildi && sec.acilisKlip !== false) { acilisYapildi = true; klipOynat("yaklas"); if (klip.oyn || klip.bekle) return alkisBitti(benim).then(sonraki); }   /* sohbetin ilk açılışında Deniz önce kameraya yaklaşır */
          if (!benim.alkisti && alkisMi(liste[i])) { benim.alkisti = true; klipOynat("alkis"); if (klip.oyn || klip.bekle) return alkisBitti(benim).then(sonraki); }
          var c = Object.assign({}, liste[i++]);
          if (o.oncesi) try { o.oncesi(c, i - 1); } catch (e) {}
          /* jest sıklığına göre kendiliğinden küçük baş sallamaları */
          if (!c.jest && !c.sesTampon && Math.random() < profil.jest * (c.metin && c.metin.length > 140 ? 0.25 : 0.45) && !/\?\s*$/.test(c.metin))   /* uzun açıklamada daha sakin */ { c.jest = "onay"; c.jestZaman = "son"; }
          if (c._sesP && !c.sesTampon) {
            /* doğal ses (önceden istenmiş) hazır olunca; olmazsa tarayıcı sesiyle */
            var tB = performance.now(), olc = sesOlcumBasla(c, c.dil || dilBul(c.metin), null, 0);
            c._olc = olc;
            var bekleMs = c._sesBekleMs || 9000;   /* cihaz sesi (yalnız Piper) seçiliyse uzun bekler, tarayıcı sesine geçmez */
            if (bekleMs > 9000) api.duygu("dusunceli", 0.4);
            return Promise.race([c._sesP, new Promise(function (_, r) { setTimeout(function () { r({ code: "gec" }); }, bekleMs); })])
              .then(function (buf) { c.sesTampon = buf; if (olc) { olc.s = "cihaz sesi"; olc.b = Math.round(performance.now() - tB); } },
                function (e) { if (olc) { olc.s = "cihaz sesi"; olc.du = e && e.code === "gec" ? Math.round(bekleMs / 1000) + " sn'de hazır değil → tarayıcı" : "hata → tarayıcı"; } })
              .then(function () { if (benim.iptal || konusma !== benim) return; return cumleSoyle(c, o.hiz || 1).then(function () { if (olc) sesOlcumBitir(olc, olc.du || "tamam"); }).then(sonraki); });
          }
          return cumleSoyle(c, o.hiz || 1).then(sonraki);
        }
        var bitis = sonraki();
        return {
          ekle: function (c) { if (benim.iptal) return; liste.push(c); benim.cozucu(); },
          bitir: function () { kapandi = true; benim.cozucu(); },
          bekleyen: function () { return liste.length - i; },
          aktif: function () { return konusma === benim && !benim.iptal; },
          bitti: bitis
        };
      },
      konus: function (cumleler, o) {
        o = o || {};
        var hamListe = (Array.isArray(cumleler) ? cumleler : [{ metin: String(cumleler) }]).map(function (c) { return Object.assign({}, c); });
        /* karma TR+EN cümleleri (ör. Türkçe anlatım içindeki [[...]] ya da tırnaklı İngilizce örnek) kendi dilinde okut */
        var liste = [];
        hamListe.forEach(function (c) {
          if (!c.sesTampon && !c._sesP && !c.sessiz && !c.dilSabit && c.metin) {
            var alt = karmaBol(c.metin, c.dil);
            if (alt.length > 1) {
              alt.forEach(function (p, idx) {
                liste.push(Object.assign({}, c, { metin: p.metin, dil: p.dil, jest: idx === 0 ? c.jest : null, sesNotr: p.ornek ? true : c.sesNotr }));
              });
              return;
            }
            if (alt.length === 1 && !c.dil) c.dil = alt[0].dil;
          }
          liste.push(c);
        });
        /* doğal ses: tüm cümlelerin sesi baştan, aynı anda istenir (konuşurken arada boşluk olmasın) */
        if (o.dogal && dogalSesKullanilir()) liste.forEach(function (c) { if (!c.sesTampon && !c.sessiz) { c._sesP = dogalSes(c.metin, o.sesAdi); c._sesP.catch(function () {}); } });
        var k = api.konusAkis(o);
        liste.forEach(function (c) { k.ekle(c); });
        k.bitir(); return k.bitti;
      },
      /* sesleri sessizce ısıt: ilk gerçek cümle soğuk ses motoru yüzünden geç başlamasın (kullanıcı dokunuşunda çağır) */
      isit: function () {
        try { sesBagi(); } catch (e) {}
        if (!global.speechSynthesis) return;
        seslerHazir().then(function () {
          ["en", "tr"].forEach(function (d) {
            try { var u = new SpeechSynthesisUtterance(d === "tr" ? "merhaba" : "hello"); var v = sesSec(d); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = d === "tr" ? "tr-TR" : "en-US";
              u.volume = 0; u.rate = 1.6; u.onboundary = function () { sinirVar = true; };
              /* telefonda ısıtma Deniz'in kendi hız ve perdesiyle: farklı ayar, ilk cümleden önce motoru yeniden hazırlatır */
              if (ANDROID_YZ) { u.rate = 1; u.pitch = 1; }   /* derste de perde ve hız 1 (dil geçişi hızlı kalsın) */
              speechSynthesis.speak(u); } catch (e) {}
          });
        });
      },
      /* sustur({ sesKesme:false }): yalnız avatarı durdur, sayfanın kendi çaldığı tarayıcı sesine dokunma */
      sustur: function (so) { if (konusma) { konusma.iptal = true; try { if (konusma.cumle && konusma.cumle.sesKaynak) konusma.cumle.sesKaynak.stop(); } catch (e) {} if (konusma.cozucu) konusma.cozucu(); } konusma = null; if (!(so && so.sesKesme === false)) { try { speechSynthesis.cancel(); } catch (e) {} } },
      /* gerçek ses verisini (wav vb.) motorun ses bağlamında çöz */
      /* ölçüm için (Ses hız testi → dil geçişi): avatarın ses bağlantısını (Web Audio) askıya al / aç; durumunu döndürür */
      sesBaglami: function (ac) {
        if (ac === true) sesBagi();
        if (!sesAc) return Promise.resolve("yok");
        var p = ac === false ? sesAc.suspend() : ac === true ? sesAc.resume() : null;
        return Promise.resolve(p).catch(function () {}).then(function () { return sesAc.state; });
      },
      /* anlık kelime sınırıyla canlı yüzü dış sese hizala (ör. teacher.html kendi TTS'ini çalarken) */
      hizala: function (charIndex, metinUzunlugu) {
        if (!konusma || !konusma.cumle || !konusma.cumle.dizi || !metinUzunlugu) return;
        var c = konusma.cumle, dz = c.dizi, kareNo = charIndex / metinUzunlugu * dz.length;
        if (dz.ci) { kareNo = 0; while (kareNo < dz.ci.length && dz.ci[kareNo] < charIndex) kareNo++; }
        var beklenen = kareNo * c.kareMs, gecen = performance.now() - c.bas;
        var fark = beklenen - gecen - (c.duzelt || 0);
        if (Math.abs(fark) > 120) c.duzeltHedef = beklenen - gecen;
      },
      sesCoz: function (ab) { var ac = sesBagi(); if (!ac) return Promise.reject(new Error("ses yok")); return new Promise(function (res, rej) { var p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }); },
      yikil: function () {
        durum.yikildi = true; api.sustur();
        Object.keys(klipler).forEach(function (k) {
          var v = klipler[k]; if (!v) return;
          try { v.pause(); v.onended = v.onerror = null; v.removeAttribute("src"); v.load(); if (v.parentNode) v.parentNode.removeChild(v); } catch (e) {}
        });
        klipler = {}; klip.v = null; klip.oyn = false; klip.bekle = false;
        try { if (sesAc && sesAc.state !== "closed") sesAc.close(); } catch (e) {}
        sesAc = null; sesAnaliz = null; sesVeri = null;
      }
    };

    api.hazir = fetch(yol + "face.json?v=" + GORSEL_SURUM).then(function (r) { return r.json(); }).then(function (f) {
      face = f; W = f.boyut[0]; H = f.boyut[1];
      canvas.width = W; canvas.height = H;
      cmp.width = W; cmp.height = H; cx = cmp.getContext("2d");
      var isler = [yukle(yol + f.taban).then(function (im) { taban = im; })];
      if (f.basMaske) isler.push(yukle(yol + f.basMaske).then(function (im) { maskeImg = im; }, function () {}));
      Object.keys(f.parcalar).forEach(function (k) { var pr = f.parcalar[k]; isler.push(yukle(yol + pr.dosya).then(function (im) { parcalar[k] = { img: im, x: pr.x, y: pr.y }; })); });
      return Promise.all(isler);
    }).then(function () {
      if (!gl) throw new Error("Bu tarayıcıda WebGL yok");
      /* ekrandaki gerçek boyuta göre uyarlanabilir ızgara yoğunluğu: küçük widget'ta 4 kat daha az köşe hesabı */
      if (sec.izgara) N = Math.max(24, Math.min(128, +sec.izgara || 96));
      else { try { var r0 = canvas.getBoundingClientRect(), gw = r0 && r0.width || 0; if (gw > 0 && gw <= 220) N = 48; else if (gw > 0 && gw <= 380) N = 72; } catch (e) {} }
      kur(); kollariKur(); durum.hazir = true;
      fotolar.notr = taban;
      requestAnimationFrame(kare);
      /* kademeli yükleme: açılışta yalnız bakış yamaları + temel öğretmen duyguları (cesaret, mutlu, dinleyen) yüklenir;
         diğer 12 duygu ve ağız setleri istendiği anda (duyguYukle) arka planda indirilir (~108 yerine ~24 dosya) */
      var ek = [], f = face;
      Object.keys(f.bakis || {}).forEach(function (k) { var pr = f.bakis[k]; ek.push(yukle(yol + pr.dosya).then(function (im) { bakisSet[k] = { img: im, x: pr.x, y: pr.y }; }, function () {})); });
      ["cesaret", "mutlu", "dinleyen"].forEach(function (ad) { ek.push(duyguYukle(ad)); });
      if (sec.tumunuYukle) ek.push(tumFotolariYukle());
      api.fotolarHazir = Promise.all(ek).then(function () { if (durum.duygu) api.duygu(durum.duygu, durum.guc); return api; });
      return api;
    });
    return api;
  }

  /* ---------- Karma (TR + EN) cümle parçalayıcı ----------
     Türkçe açıklama içindeki [[...]] veya tırnaklı İngilizce örnekleri ("She works in a bank.")
     ayrı alt parçalara ayırır; böylece İngilizce örnek Türkçe sesle bozuk okunmaz ve doğru viseme alır. */
  var TR_BELIRTEC = /[çğışöüÇĞİŞÖÜ]|(?:^|[^\p{L}\d])(ve|bir|bu|çok|için|değil|ama|şimdi|harika|aferin|doğru|yanlış|burada|örneğin|mesela|kalıp|cümle|olarak|kullanılır|demek|yani)(?=$|[^\p{L}\d])/iu;
  var EN_KELIME = /\b(the|a|an|is|am|are|was|were|be|been|being|have|has|had|do|does|did|will|would|shall|should|can|could|may|might|must|going|want|like|love|need|work|works|worked|live|go|went|gone|see|saw|seen|make|take|come|know|think|get|give|use|find|tell|ask|seem|feel|try|leave|call|in|on|at|to|for|from|with|by|about|into|over|after|before|since|ever|never|already|just|yet|if|when|while|because|although|despite|however|don't|doesn't|didn't|won't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|i'm|you're|we're|they're|he's|she's|it's|i've|you've|we've|i'll|i'd)\b/i;
  function ingilizceOrnekMi(ic) {
    ic = String(ic || "").trim();
    if (!ic || ic.length < 2 || /[çğışöüÇĞİŞÖÜ]/.test(ic) || TR_BELIRTEC.test(ic)) return false;
    if (!/[A-Za-z]/.test(ic)) return false;
    return EN_KELIME.test(ic) || /^[A-Za-z][A-Za-z0-9'’,\-?!.\s]*\s+[A-Za-z]{2,}[A-Za-z0-9'’,\-?!.\s]*$/.test(ic);
  }
  function karmaBol(metin, varsayilanDil) {
    var s = String(metin || "").replace(/\s+/g, " ").trim();
    if (!s) return [];
    var anaDil = varsayilanDil || (TR_BELIRTEC.test(s) ? "tr" : "en");
    if (anaDil !== "tr" && s.indexOf("[[") < 0) return [{ metin: s.replace(/\[\[|\]\]/g, ""), dil: anaDil }];
    var re = /\[\[([^\]]+)\]\]|["“«]([A-Za-z][^"”»\n]{1,140})["”»]|(?:^|[\s(])'([A-Za-z](?:[^'\n]|'(?=[A-Za-z])){1,140})'(?=[\s.,;:!?)"]|$)/g;
    var out = [], son = 0, m;
    function ekle(parca, dil, ornek) {
      parca = String(parca || "").replace(/^[\s,;:\-–—]+|[\s]+$/g, "").trim();
      if (!parca || !/[\p{L}\d]/u.test(parca)) return;
      if (out.length && out[out.length - 1].dil === dil && !ornek && !out[out.length - 1].ornek) {
        out[out.length - 1].metin += " " + parca;
      } else {
        out.push({ metin: parca, dil: dil, ornek: !!ornek });
      }
    }
    while ((m = re.exec(s))) {
      var tam = m[0], bas = m.index, onEk = "";
      if (m[3] != null && /^[\s(]/.test(tam)) { onEk = tam[0]; bas += 1; }
      var ic = (m[1] != null ? m[1] : (m[2] != null ? m[2] : m[3])).trim();
      var kesinEn = m[1] != null || ingilizceOrnekMi(ic);
      if (!kesinEn) continue;
      if (bas > son) ekle(s.slice(son, bas), anaDil, false);
      else if (onEk.trim()) ekle(onEk, anaDil, false);
      ekle(ic, "en", true);
      son = m.index + tam.length;
    }
    if (son < s.length) ekle(s.slice(son), anaDil, false);
    return out.length ? out : [{ metin: s.replace(/\[\[|\]\]/g, ""), dil: anaDil }];
  }

  /* ---------- Davranış etiketleyici (kurallı, pedagojik bağlama duyarlı) ----------
     Her cümleye bir duygu ve jest önerir. Yapay zekâ etiket verirse o kullanılır.
     Not: JS'de \b Türkçe harflerde (ç,ğ,ı,ö,ş,ü,İ) çalışmadığı için Unicode sınır kullanılır. */
  function trSinir(kalip) { return new RegExp("(?:^|[^\\p{L}\\d])(?:" + kalip + ")(?=$|[^\\p{L}\\d])", "iu"); }
  var KURAL = [
    { re: /❌|(?:^|[^\p{L}\d])(sakın|asla\s+deme|böyle\s+denmez|sık\s+yapılan\s+hata|tipik\s+hata|common\s+mistake|don't\s+say|never\s+say)(?=$|[^\p{L}\d])/iu, duygu: "ciddi", jest: "hayir", guc: 0.78 },
    { re: trSinir("great|excellent|perfect|well done|exactly|correct|good job|amazing|fantastic|nice|brilliant|harika|mükemmel|aferin|süper|süpersin|tebrik|tebrikler|doğru|çok iyi|bravo|aynen öyle"), duygu: "mutlu", jest: "iki_onay", guc: 0.9 },
    { re: trSinir("proud|i'm proud|gurur|çok geliştin|büyük ilerleme"), duygu: "gururlu", jest: "onay", guc: 0.9 },
    { re: trSinir("not quite|almost|close|mistake|wrong|try again|neredeyse|yanlış|hata|tekrar dene|olmadı|karıştırılır|karıştırma"), duygu: "anlayisli", jest: "egil", guc: 0.78 },
    { re: trSinir("zor\\s+görünebilir|endişelenme|korkma|çok\\s+normal|zamanla|adım\\s+adım|no\\s+worries|it's\\s+okay|take\\s+your\\s+time"), duygu: "sefkatli", jest: "egil", guc: 0.75 },
    { re: trSinir("careful|be careful|remember|important|watch out|key point|dikkat|önemli|unutma|püf\\s+nokta|püf\\s+noktası|anahtar\\s+nokta|kural"), duygu: "ciddi", jest: "onay", guc: 0.72 },
    { re: trSinir("farkı|oysa|aksine|türkçede|ingilizcede\\s+ise|karşılık|whereas|unlike|difference\\s+between|instead\\s+of"), duygu: "merak", jest: "one_egil", guc: 0.68 },
    { re: trSinir("örneğin|mesela|örnek\\s+olarak|şu\\s+durumda|ne\\s+zaman\\s+söylenir|for\\s+example|for\\s+instance|imagine"), duygu: "cesaret", jest: "kas", guc: 0.65 },
    { re: trSinir("unfortunately|sorry|sad|maalesef|üzgünüm|ne yazık"), duygu: "anlayisli", jest: null, guc: 0.8 },
    { re: trSinir("hmm|let me think|let's see|i wonder|düşüneyim|bakalım|acaba"), duygu: "dusunceli", jest: "dusun", guc: 0.8 },
    { re: trSinir("wow|really\\?|no way|incredible|vay|gerçekten mi|inanılmaz|şaşırtıcı"), duygu: "saskin", jest: "kas", guc: 0.88 },
    { re: trSinir("you can|keep going|don't worry|let's try|you're improving|yapabilirsin|devam|merak etme|hadi|birlikte"), duygu: "cesaret", jest: "onay", guc: 0.8 }
  ];
  function cumlelereBol(metin) {
    var ham = String(metin || "").replace(/\s+/g, " ").trim().match(/[^.!?…]+[.!?…]*["”»')\]]*\s*/g) || [];
    var out = [];
    ham.forEach(function (parca) {
      var p = parca.trim(); if (!p) return;
      /* Tırnak veya [[...]] içindeki örnek cümlenin noktasından sonra dış Türkçe cümle devam ediyorsa ("She works." deriz.) bölme */
      if (out.length && /["”»'\]]$/.test(out[out.length - 1]) && (/^[a-zçğıöşü❌(,;:]/u.test(p))) {
        out[out.length - 1] += " " + p;
      } else {
        out.push(p);
      }
    });
    return out;
  }
  function etiketle(metin) {
    var sonJest = null;
    return cumlelereBol(metin).map(function (s, idx) {
      var secim = null;
      for (var i = 0; i < KURAL.length; i++) if (KURAL[i].re.test(s)) { secim = { metin: s, duygu: KURAL[i].duygu, jest: KURAL[i].jest, guc: KURAL[i].guc, kaynak: "kural" }; break; }
      if (!secim) {
        if (/\?\s*$/.test(s)) secim = { metin: s, duygu: "merak", jest: idx % 2 ? "egil" : "kas", guc: 0.72, kaynak: "kural" };
        else if (/!\s*$/.test(s)) secim = { metin: s, duygu: "mutlu", jest: "onay", guc: 0.72, kaynak: "kural" };
        else secim = { metin: s, duygu: idx === 0 ? "cesaret" : (idx % 3 === 1 ? "dinleyen" : "cesaret"), jest: idx === 0 ? "one_egil" : null, guc: idx === 0 ? 0.55 : 0.4, kaynak: "kural" };
      }
      /* arka arkaya aynı baş jestini tekrarlama: mekanik görüntüyü önler */
      if (secim.jest && secim.jest === sonJest) secim.jest = null;
      else if (secim.jest) sonJest = secim.jest;
      return secim;
    });
  }
  /* Yapay zekâ ile etiketleme (Dil Harita anahtarlarıyla, varsa) */
  function yapayZekaEtiketle(metin) {
    var cumleler = cumlelereBol(metin);
    if (!global.DHProviders || !DHProviders.chat) return Promise.resolve(etiketle(metin));
    var prompt = "You direct the facial expressions of a friendly English teacher avatar. For each sentence choose ONE emotion from: " + Object.keys(DUYGULAR).join(", ") +
      " and ONE gesture from: " + Object.keys(JESTLER).join(", ") + ", or null. Also an intensity 0.3-1. Consider the meaning and the teaching situation (praise, correction, question, explanation). " +
      "Return ONLY JSON: {\"tags\":[{\"i\":0,\"duygu\":\"...\",\"jest\":\"...\",\"guc\":0.8}]}\nSentences:\n" + cumleler.map(function (s, i) { return i + ") " + s; }).join("\n");
    return DHProviders.chat([{ role: "system", content: "Reply with valid JSON only." }, { role: "user", content: prompt }], { json: true, fast: true, max_tokens: 1500, temperature: 0.3 })
      .then(function (txt) {
        var t = String(txt || "").replace(/^```(?:json)?/i, "").replace(/```$/, ""); var a = t.indexOf("{"), b = t.lastIndexOf("}");
        var j = JSON.parse(t.slice(a, b + 1)); var kur = etiketle(metin);
        (j.tags || []).forEach(function (x) { var c = kur[+x.i]; if (!c) return; if (DUYGULAR[x.duygu]) c.duygu = x.duygu; c.jest = JESTLER[x.jest] ? x.jest : null; if (x.guc) c.guc = Math.max(0.2, Math.min(1, +x.guc)); c.kaynak = "yapay zekâ"; });
        return kur;
      }).catch(function () { return etiketle(metin); });
  }

  global.DHAvatarAyar = { anahtar: KA_ANAHTAR, oku: function () { kaOku(); return Object.assign({}, KA); },
    yaz: function (o) { KA = Object.assign({}, o || {}); try { localStorage.setItem(KA_ANAHTAR, JSON.stringify(KA)); } catch (e) {} kaDinleyiciler.forEach(function (f) { try { f(); } catch (er) {} }); },
    deger: ka, duygu: kd, duyguSesi: duyguSesi, duyguEtiketi: duyguEtiketi, SES_VARS: SES_VARS, ETIKET_VARS: ETIKET_VARS };
  global.DHCanliYuz = { olustur: olustur, etiketle: etiketle, yapayZekaEtiketle: yapayZekaEtiketle, cumlelereBol: cumlelereBol, karmaBol: karmaBol, DUYGULAR: DUYGULAR, DUYGU_ADI: DUYGU_ADI, JESTLER: JESTLER, JEST_ADI: JEST_ADI };
})(window);
