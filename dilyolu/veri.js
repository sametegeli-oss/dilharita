/* dilyolu/veri.js — Dil Yolu veri katmanı (window.DY)
   =====================================================================
   Dil Yolu, Dil Harita'nın modül verisini (data/sentences) Busuu tarzı
   bölümler ve kısa derslerle sunar. Kendi ilerleme kutusu YOKTUR:
     • tekrar kartları  → IndexedDB "sentence-mode"/"kv", srs:<cümleId>  (DHFSRS.notla)
     • cevaplar         → window.dhCevapYay  (dh-olay.js: süre + beceri + koç)
     • hatalar          → LearningErrorDB (hata defteri)
     • koç modu         → "dh-ekran-bitti" olayı
   Yalnız Dil Yolu'na özgü olanlar (bitirilen dersler, kontrol noktası
   puanları, hedef, yazma geçmişi) "dh-dilyolu-v1" anahtarında tutulur ve
   cloud-sync.js (mergeDilYolu) ile cihazlar arasında birleştirilir.
   ===================================================================== */
(function (global) {
  "use strict";
  if (global.DY) return;
  var DY = global.DY = {};

  /* ---------------- küçük yardımcılar ---------------- */
  var GUN = 864e5;
  function bugun() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function karistir(a, tohum) {
    a = a.slice(); var r = tohum == null ? Math.random : rastgele(tohum);
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function rastgele(tohum) { var s = (typeof tohum === "number" ? tohum : ozet(String(tohum))) >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
  function ozet(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  DY.esc = esc; DY.karistir = karistir; DY.rastgele = rastgele; DY.ozet = ozet; DY.bugun = bugun;

  /* ---------------- seviye ve bölüm adları ---------------- */
  var SEVIYELER = ["A1", "A2", "B1", "B2", "C1"];
  var SEVIYE_AD = { A1: "Başlangıç", A2: "Temel", B1: "Orta", B2: "Orta Üstü", C1: "İleri" };
  DY.SEVIYELER = SEVIYELER; DY.SEVIYE_AD = SEVIYE_AD;

  /* Bölümün İngilizce adı → Türkçe açıklama. Kaynak: modul-turkce.js (index-app'teki kartlarla aynı ad). */
  function bolumTr(birim) {
    var b = String(birim || "").replace(/^[A-C][12]-M\d+[\s-]*/, "").trim(), tr = "";
    try { var M = global.DHModulTurkce; if (M) tr = (M.TR && (M.TR[b] || M.TR["-" + b.replace(/^-/, "")])) || M.ad(birim) || ""; } catch (e) {}
    return tr;
  }
  function bolumEn(birim) { var b = String(birim || "").replace(/^[A-C][12]-M\d+[\s-]*/, "").trim(); return b.charAt(0) === "-" ? b.slice(1) : b; }
  DY.bolumTr = bolumTr; DY.bolumEn = bolumEn;

  /* Dilbilgisi haritası kategorileri (146 bölüm kendi müfredatımızdan gruplanır) */
  var KATEGORI = [
    ["olmak", "Olmak fiili ve sahiplik", /be verb|have \/ has|there is/i],
    ["simdiki", "Şimdiki ve geniş zaman", /pres\. cont|present continuous future|present simple/i],
    ["gecmis", "Geçmiş zamanlar", /past simple|past cont|past perfect|used to/i],
    ["perfect", "Present perfect", /present perfect|for \/ since|yet \/ already/i],
    ["gelecek", "Gelecek zaman", /future|will/i],
    ["kip", "Kip fiilleri", /modal|can|could|deduction|requests/i],
    ["kosul", "Koşul cümleleri", /conditional/i],
    ["edilgen", "Edilgen yapı", /passive/i],
    ["yancumle", "Yan cümleler ve aktarma", /relative|noun clause|report/i],
    ["belirleyici", "Tanımlıklar ve miktar", /article|demonstrative|possessive|some ?\/ ?any|much ?\/ ?many|how much|quantifier|count/i],
    ["sifat", "Sıfat, zarf ve edat", /comparative|superlative|adj vs adv|too|preposition/i],
    ["ileri", "İleri yapılar", /inversion|cleft|ellipsis|participle|nominal|hedging|discourse|cohesion|verbal structure|substitution/i],
    ["tekrar", "Tekrar ve sık hatalar", /review|error/i],
    ["konu", "Konular ve durumlar", /.*/]
  ];
  function kategori(birim) { var en = bolumEn(birim); for (var i = 0; i < KATEGORI.length; i++) if (KATEGORI[i][2].test(en)) return { id: KATEGORI[i][0], ad: KATEGORI[i][1] }; return { id: "konu", ad: "Konular ve durumlar" }; }
  DY.kategori = kategori; DY.KATEGORILER = KATEGORI.map(function (k) { return { id: k[0], ad: k[1] }; });

  /* ---------------- müfredat: index → seviyeler → bölümler ---------------- */
  var _mufredat = null;
  function birimAdi(mod) { return String(mod).replace(/\s*·\s*P\d+\s*$/, "").trim(); }
  function parca(mod) { var m = /·\s*(P\d+)\s*$/.exec(String(mod)); return m ? m[1] : "P1"; }
  DY.birimAdi = birimAdi; DY.parca = parca;

  var PARCA_BOY = 6;
  function parcala(ids) {
    var out = [];
    for (var i = 0; i < ids.length; i += PARCA_BOY) out.push(ids.slice(i, i + PARCA_BOY));
    if (out.length > 1 && out[out.length - 1].length < 3) { var son = out.pop(); out[out.length - 1] = out[out.length - 1].concat(son); }
    return out;
  }

  function mufredat() {
    if (_mufredat) return _mufredat;
    _mufredat = (global.DHSent ? global.DHSent.index() : fetch("data/sentences/index.json").then(function (r) { return r.json(); })).then(function (ix) {
      var seviyeler = {}, birimler = {}, sira = [], idBirim = {};
      SEVIYELER.forEach(function (s) { seviyeler[s] = []; });
      (ix.modules || []).forEach(function (m) {
        var lv = m.lvl, ad = birimAdi(m.mod);
        if (!seviyeler[lv]) return;
        var b = birimler[ad];
        if (!b) { b = birimler[ad] = { ad: ad, seviye: lv, tr: bolumTr(ad), en: bolumEn(ad), parcalar: [], ids: [], no: 0 }; seviyeler[lv].push(b); sira.push(b); b.no = seviyeler[lv].length; }
        var p = { mod: m.mod, parca: parca(m.mod), ids: (m.ids || []).slice() };
        b.parcalar.push(p); b.ids = b.ids.concat(p.ids);
        p.ids.forEach(function (id) { idBirim[id] = b; });
      });
      sira.forEach(function (b) { b.dersler = dersListesi(b); b.kategori = kategori(b.ad); });
      return { seviyeler: seviyeler, birimler: birimler, sira: sira, idBirim: idBirim };
    });
    return _mufredat;
  }
  DY.mufredat = mufredat;

  /* Bölümün ders listesi — kayıtlar yüklenmeden de kurulabilir (başlıklar sonra dolar). */
  function dersListesi(b) {
    var d = [{ id: b.ad + "|g", tur: "gramer", birim: b.ad, baslik: "Dilbilgisi", alt: b.tr || b.en, sure: 3 }];
    b.parcalar.forEach(function (p) {
      var ch = parcala(p.ids);
      ch.forEach(function (ids, i) {
        d.push({ id: b.ad + "|k|" + p.parca + "|" + (i + 1), tur: "kalip", birim: b.ad, mod: p.mod, parca: p.parca, ids: ids, baslik: "Kalıplar", alt: p.parca + " · " + (i + 1) + "/" + ch.length, sure: 2 });
      });
    });
    d.push({ id: b.ad + "|s", tur: "konusma", birim: b.ad, baslik: "Konuşma pratiği", alt: "Cümleleri sesli söyle, anında puan al", sure: 3 });
    d.push({ id: b.ad + "|c", tur: "sohbet", birim: b.ad, baslik: "Deniz ile sohbet", alt: "Bu bölümün yapısını gerçek bir konuşmada kullan", sure: 5 });
    d.push({ id: b.ad + "|y", tur: "yazma", birim: b.ad, baslik: "Yazma görevi", alt: "Kısa bir metin yaz, yapay zekâ düzeltsin", sure: 5 });
    d.push({ id: b.ad + "|t", tur: "kontrol", birim: b.ad, baslik: "Kontrol noktası", alt: "Dil becerilerini test et", sure: 4 });
    return d;
  }

  /* Bölümün bütün kayıtları (parça dosyaları) */
  var _kayit = {};
  function birimKayitlari(b) {
    if (_kayit[b.ad]) return _kayit[b.ad];
    _kayit[b.ad] = Promise.all(b.parcalar.map(function (p) {
      return global.DHSent ? global.DHSent.module(p.mod) : Promise.resolve([]);
    })).then(function (arr) {
      var hepsi = [], byId = {}, gorulen = {};
      /* aynı İngilizce cümle veride birden çok parçada geçebiliyor: alıştırma havuzunda bir kez */
      arr.forEach(function (a) { (a || []).forEach(function (s0) { var s = temizKayit(s0); if (s) { byId[s.id] = s; var k = String(s.en).toLowerCase().replace(/\s+/g, " ").trim(); if (!gorulen[k]) { gorulen[k] = 1; hepsi.push(s); } } }); });
      /* kalıp derslerini tekil cümlelerle yeniden böl (aynı cümlenin -V2 kopyası ayrı ders doldurmasın) */
      var esas = b.dersler.filter(function (d) { return d.tur !== "kalip"; }), yeniK = [], gor2 = {};
      b.parcalar.forEach(function (p) {
        var tekil = p.ids.filter(function (id) { var x = byId[id]; if (!x) return false; var k = String(x.en).toLowerCase().replace(/\s+/g, " ").trim(); if (gor2[k]) return false; gor2[k] = 1; return true; });
        var ch = parcala(tekil);
        ch.forEach(function (ids, i) { yeniK.push({ id: b.ad + "|k|" + p.parca + "|" + (i + 1), tur: "kalip", birim: b.ad, mod: p.mod, parca: p.parca, ids: ids, baslik: "Kalıplar", alt: p.parca + " · " + (i + 1) + "/" + ch.length, sure: 2 }); });
      });
      if (yeniK.length) b.dersler = [esas[0]].concat(yeniK, esas.slice(1));
      /* başlıklar: ders parçasındaki en sık "grammar" etiketi */
      b.dersler.forEach(function (d) {
        if (d.tur !== "kalip") return;
        var say = {}, en = "", top = 0;
        d.ids.forEach(function (id) { var g = byId[id] && byId[id].grammar; if (g) { say[g] = (say[g] || 0) + 1; if (say[g] > top) { top = say[g]; en = g; } } });
        if (en) d.baslik = en;
        var konu = d.ids.map(function (id) { return byId[id] && byId[id].topic; }).filter(Boolean)[0];
        if (konu && konu !== "General") d.konu = konu;
      });
      var gs = {}; hepsi.forEach(function (s) { if (s.grammar) gs[s.grammar] = (gs[s.grammar] || 0) + 1; });
      b.gramerler = Object.keys(gs).sort(function (x, y) { return gs[y] - gs[x]; });
      return { hepsi: hepsi, byId: byId };
    }).catch(function (e) { delete _kayit[b.ad]; throw e; });
    return _kayit[b.ad];
  }
  DY.birimKayitlari = birimKayitlari;

  /* Veride açıklama notu taşıyan kayıtlar var: "(future perfect)", "→ daha iyi…", "Summary:".
     Sondaki/ortadaki parantez notları atılır; cümle olmayanlar derslere alınmaz. */
  function temizKayit(s) {
    if (!s || !s.id || !s.en) return null;
    var en = String(s.en);
    if (/→|=>|\bvs\.?\s|Summary:|^\s*(Using|Confusing|Mixing)\b|\s-\s.*\s-\s/.test(en)) return null;
    var t = en.replace(/\s*\([^)]*\)/g, "").replace(/\s+([.,!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
    if (!t || !/[a-z]/i.test(t) || t.split(" ").length < 2 || t.split(" ").length > 32) return null;
    if (/[()]/.test(t)) return null;
    if (t === en) return s;
    var c = Object.assign({}, s); c.en = t; return c;
  }
  DY.temizKayit = temizKayit;

  /* ---------------- Dil Yolu durumu (dh-dilyolu-v1) ---------------- */
  var K = "dh-dilyolu-v1";
  var VARSAYILAN_HEDEF = { gunDk: 10, haftaDk: 60, seviye: "C1", tarih: "2028-01-24" };
  function durum() {
    var d = null; try { d = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {}
    if (!d || typeof d !== "object") d = {};
    d.v = 1; d.ders = d.ders || {}; d.kontrol = d.kontrol || {}; d.yazma = d.yazma || []; d.sohbet = d.sohbet || {}; d.konusma = d.konusma || {}; d.yerimi = d.yerimi || {};
    d.hedef = Object.assign({}, VARSAYILAN_HEDEF, d.hedef || {});
    d.ayar = Object.assign({ resim: true, yzResim: true, hiz: 1 }, d.ayar || {});
    return d;
  }
  function kaydet(d) { d.updatedAt = Date.now(); try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
  DY.durum = durum; DY.kaydet = kaydet; DY.ANAHTAR = K;

  function dersBitti(id) { var d = durum().ders[id]; return !!(d && d.t); }
  function dersKaydet(id, skor, ek) {
    var d = durum(), eski = d.ders[id] || {};
    d.ders[id] = Object.assign({}, eski, ek || {}, { t: Date.now(), skor: Math.max(+eski.skor || 0, skor | 0), son: skor | 0, n: (eski.n || 0) + 1 });
    kaydet(d); return d.ders[id];
  }
  DY.dersBitti = dersBitti; DY.dersKaydet = dersKaydet;

  function birimYuzde(b) {
    var d = durum(), n = 0;
    b.dersler.forEach(function (x) { if (x.tur === "kontrol" ? (d.kontrol[b.ad] && d.kontrol[b.ad].gecti) : (d.ders[x.id] && d.ders[x.id].t)) n++; });
    return Math.round(n / b.dersler.length * 100);
  }
  DY.birimYuzde = birimYuzde;
  function seviyeYuzde(mf, lv) {
    var t = 0, n = 0, d = durum();
    (mf.seviyeler[lv] || []).forEach(function (b) { b.dersler.forEach(function (x) { t++; if (x.tur === "kontrol" ? (d.kontrol[b.ad] && d.kontrol[b.ad].gecti) : (d.ders[x.id] && d.ders[x.id].t)) n++; }); });
    return t ? Math.round(n / t * 100) : 0;
  }
  DY.seviyeYuzde = seviyeYuzde;

  /* ---------------- tekrar kartları (IndexedDB sentence-mode/kv) ---------------- */
  function kvAc() {
    return new Promise(function (res) {
      try {
        var r = indexedDB.open("sentence-mode", 1);
        r.onupgradeneeded = function () { try { if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); } catch (e) {} };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function kvOku(k) { return kvAc().then(function (db) { return new Promise(function (res) { if (!db) return res(null); try { var q = db.transaction("kv", "readonly").objectStore("kv").get(k); q.onsuccess = function () { res(q.result == null ? null : q.result); db.close(); }; q.onerror = function () { res(null); db.close(); }; } catch (e) { res(null); } }); }); }
  function kvYaz(k, v) { return kvAc().then(function (db) { return new Promise(function (res) { if (!db) return res(false); try { var tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, k); tx.oncomplete = function () { res(true); db.close(); }; tx.onerror = function () { res(false); db.close(); }; } catch (e) { res(false); } }); }); }
  function kvOnek(on) {
    return kvAc().then(function (db) {
      return new Promise(function (res) {
        var out = {}; if (!db) return res(out);
        try {
          var q = db.transaction("kv", "readonly").objectStore("kv").openCursor(IDBKeyRange.bound(on, on + "￿"));
          q.onsuccess = function (e) { var c = e.target.result; if (!c) { db.close(); return res(out); } out[String(c.key).slice(on.length)] = c.value; c.continue(); };
          q.onerror = function () { db.close(); res(out); };
        } catch (e) { res(out); }
      });
    });
  }
  DY.kvOku = kvOku; DY.kvYaz = kvYaz; DY.kvOnek = kvOnek;

  var _srs = null;
  function kartlar(yenile) { if (!_srs || yenile) _srs = kvOnek("srs:"); return _srs; }
  DY.kartlar = kartlar;

  /* Hatırlama olasılığı (0–1): FSRS'in kendi hesabı */
  function olasilik(k) {
    if (!k) return 0;
    try { if (global.DHFSRS) return global.DHFSRS.olasilik(k); } catch (e) {}
    var s = +k.interval || 0, son = +k.last || 0; if (!s || !son) return 0;
    return Math.pow(1 + (Date.now() - son) / GUN / (9 * s), -1);
  }
  DY.olasilik = olasilik;
  function gucSeviyesi(k) { if (!k) return 0; var r = olasilik(k); if ((k.rep || 0) === 0 && (k.lapses || 0) > 0) return 1; return r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1; }
  DY.gucSeviyesi = gucSeviyesi;

  /* not: 1 = bilemedi, 2 = zorlandı, 3 = bildi */
  function kartNotla(id, not) {
    return kvOku("srs:" + id).then(function (eski) {
      var yeni;
      if (global.DHFSRS) yeni = global.DHFSRS.notla(eski, not);
      else {
        yeni = Object.assign({ rep: 0, ef: 2.5, interval: 0, due: 0, last: 0, lapses: 0 }, eski || {});
        var simdi = Date.now();
        if (not === 1) { yeni.rep = 0; yeni.interval = 0; yeni.lapses++; yeni.due = simdi; }
        else { yeni.rep++; yeni.interval = yeni.rep === 1 ? 1 : yeni.rep === 2 ? 4 : Math.round(yeni.interval * yeni.ef); yeni.due = simdi + yeni.interval * GUN; }
        yeni.last = simdi;
      }
      return kvYaz("srs:" + id, yeni).then(function () { _srs = null; return yeni; });
    });
  }
  DY.kartNotla = kartNotla;

  /* Bugün çalışılan modül: DHProfile.nextModule bunu "bugünün modülü" sayar */
  function modulZiyaret(mod) {
    try { var k = "dh-mod-visited-v1", v = JSON.parse(localStorage.getItem(k) || "{}") || {}; v[mod] = new Date().toISOString().slice(0, 10); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    try { if (global.DHProfile && global.DHProfile.invalidate) global.DHProfile.invalidate(); } catch (e) {}
  }
  DY.modulZiyaret = modulZiyaret;

  /* ---------------- ortak kayıtlara bildirim ---------------- */
  function cevap(ok, beceri, ek) { try { if (global.dhCevapYay) global.dhCevapYay(!!ok, beceri, Object.assign({ kaynak: "dilyolu" }, ek || {})); } catch (e) {} }
  function hata(s, yanlis, ek) {
    try {
      if (!global.LearningErrorDB || !s) return;
      global.LearningErrorDB.add(Object.assign({
        source: "dilyolu", target: s.en, answer: yanlis || "", sentenceTR: s.tr || "", sentenceId: s.id,
        module: s.module || "", level: s.level || "", grammar: s.grammar || "", aiExplain: s.aiExplain || "", grade: "hard", score: 0
      }, ek || {}));
    } catch (e) {}
  }
  DY.cevap = cevap; DY.hata = hata;
  function aktifBeceri(b) { DY._beceri = b || null; }
  DY.aktifBeceri = aktifBeceri;
  global.dhAktifBeceri = function () { return DY._beceri || false; };  /* ders dışında süre sayılmaz */

  function ekranBitti(bos) { try { global.dispatchEvent(new CustomEvent("dh-ekran-bitti", { detail: { bos: !!bos } })); } catch (e) {} }
  DY.ekranBitti = ekranBitti;

  /* ---------------- etkin süre (dh-olay) ---------------- */
  function gunler(n) { try { return global.DHOlay ? global.DHOlay.gunler(n) : []; } catch (e) { return []; } }
  function gunDk(g) { var s = 0, x = (g && g.s) || {}; for (var k in x) if (x.hasOwnProperty(k)) s += +x[k] || 0; return Math.round(s / 60); }
  DY.gunler = gunler; DY.gunDk = gunDk;
  function haftaOzeti() {
    var g = gunler(7), simdi = new Date(), gunNo = (simdi.getDay() + 6) % 7; /* Pazartesi = 0 */
    var hafta = g.slice(7 - (gunNo + 1));
    var gunlerHafta = [];
    for (var i = 0; i < 7; i++) gunlerHafta.push(i < hafta.length ? { tarih: hafta[i].tarih, dk: gunDk(hafta[i]) } : { tarih: "", dk: null });
    var toplam = gunlerHafta.reduce(function (a, x) { return a + (x.dk || 0); }, 0);
    return { gunler: gunlerHafta, toplam: toplam, bugun: gunNo, bugunDk: gunlerHafta[gunNo] ? gunlerHafta[gunNo].dk || 0 : 0 };
  }
  DY.haftaOzeti = haftaOzeti;

  function seri() {
    /* bugün henüz çalışılmadıysa seri dünden sayılır (gün bitmeden kırılmış görünmesin) */
    try {
      var t = JSON.parse(localStorage.getItem("dh-study-tracker-v1") || "null"), days = (t && t.days) || {}, n = 0, d = new Date();
      function dolu(x) { return x && (x.lessons > 0 || x.sentences > 0 || x.videos > 0 || x.reviews > 0 || x.minutes > 0); }
      function k(dt) { return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); }
      if (!dolu(days[k(d)])) d.setDate(d.getDate() - 1);
      for (var i = 0; i < 3650; i++) { if (!dolu(days[k(d)])) break; n++; d.setDate(d.getDate() - 1); }
      return n;
    } catch (e) { return 0; }
  }
  DY.seri = seri;

  /* ---------------- resimler ----------------
     Sıra: cihazdaki kayıt → NVIDIA FLUX (Worker + anahtar) → Pollinations (ücretsiz)
           → Openverse (açık lisanslı arama) → resimsiz kart. Buluta yazılmaz. */
  var IMG_DB = "dh-dilyolu";
  function imgDb() {
    return new Promise(function (res) {
      try { var r = indexedDB.open(IMG_DB, 1); r.onupgradeneeded = function () { r.result.createObjectStore("img"); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); }
    });
  }
  function imgOku(k) { return imgDb().then(function (db) { return new Promise(function (res) { if (!db) return res(null); try { var q = db.transaction("img", "readonly").objectStore("img").get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } }); }); }
  function imgYaz(k, v) { return imgDb().then(function (db) { if (!db) return; try { db.transaction("img", "readwrite").objectStore("img").put(v, k); } catch (e) {} }); }
  function kucult(src, boy) {
    return new Promise(function (res) {
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () { try { var o = Math.min(1, (boy || 512) / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * o); c.height = Math.round(im.height * o); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); } catch (e) { res(src); } };
      im.onerror = function () { res(null); }; im.src = src;
    });
  }
  function istem(s) {
    var q = String(s.imgQuery || "").replace(/\bx\b/g, "").trim();
    return 'A clear, realistic, family-friendly photo that shows the meaning of this English sentence: "' + String(s.en).replace(/"/g, "") + '"' + (q ? ". Key ideas: " + q : "") + ". One coherent everyday scene, natural light. No text, no letters, no captions, no logos, no watermark.";
  }
  function proxy() { try { return global.DHProviders && global.DHProviders.imageProxy ? global.DHProviders.imageProxy() : String(localStorage.getItem("dh-nvidia-image-proxy") || "").replace(/\/+$/, ""); } catch (e) { return ""; } }
  function nvidiaAnahtarVar() { try { var a = JSON.parse(localStorage.getItem("nvidiaApiKeys") || "[]"); return Array.isArray(a) ? a.filter(Boolean).length > 0 : !!a; } catch (e) { return !!localStorage.getItem("nvidiaApiKeys"); } }
  function pollinations(s) {
    var p = proxy(), seed = (ozet(s.id) % 2147483000) + 1;
    if (p) {
      return fetch(p + "/pollinations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: istem(s), seed: seed }) })
        .then(function (r) { if (!r.ok) throw new Error("p" + r.status); return r.blob(); })
        .then(function (b) { return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.readAsDataURL(b); }); })
        .then(function (u) { return kucult(u, 512); })
        .then(function (u) { if (!u) throw new Error("bos"); return { src: u, kaynak: "Yapay zekâ · Pollinations" }; });
    }
    var url = "https://gen.pollinations.ai/image/" + encodeURIComponent(istem(s)) + "?model=flux&width=512&height=512&seed=" + seed + "&nologo=true&private=true";
    return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res({ src: url, kaynak: "Yapay zekâ · Pollinations" }); }; im.onerror = function () { rej(new Error("pol")); }; im.src = url; setTimeout(function () { rej(new Error("zaman")); }, 30000); });
  }
  function openverse(s) {
    var q = String(s.imgQuery || "").split(",")[0].trim() || String(s.en).split(" ").slice(0, 3).join(" ");
    return fetch("https://api.openverse.org/v1/images/?page_size=1&mature=false&q=" + encodeURIComponent(q))
      .then(function (r) { return r.json(); })
      .then(function (j) { var x = j && j.results && j.results[0]; if (!x) throw new Error("yok"); return { src: x.thumbnail || x.url, kaynak: (x.creator ? x.creator + " · " : "") + (x.license ? "CC " + String(x.license).toUpperCase() : "Openverse") }; });
  }
  var _resimSira = Promise.resolve(), _resimBellek = {};
  function resim(s) {
    if (!s || !s.id) return Promise.resolve(null);
    var ay = durum().ayar; if (!ay.resim) return Promise.resolve(null);
    if (_resimBellek[s.id]) return _resimBellek[s.id];
    var p = imgOku(s.id).then(function (k) {
      if (k && k.src) return k;
      /* üretim sırayla yapılır: aynı anda çok istek kotayı ve ağı yorar */
      var is = _resimSira.then(function () {
        var zincir = Promise.reject(new Error("bas"));
        if (ay.yzResim && global.DHProviders && global.DHProviders.generateImage && nvidiaAnahtarVar() && proxy()) {
          zincir = global.DHProviders.generateImage({ prompt: istem(s), seed: (ozet(s.id) % 2147483000) + 1 })
            .then(function (r) { return kucult(r.dataUrl, 512); })
            .then(function (u) { if (!u) throw new Error("bos"); return { src: u, kaynak: "Yapay zekâ · NVIDIA FLUX" }; });
        }
        if (ay.yzResim) zincir = zincir.catch(function () { return pollinations(s); });
        zincir = zincir.catch(function () { return openverse(s); });
        return zincir.then(function (x) { x.t = Date.now(); imgYaz(s.id, x); return x; }).catch(function () { return null; });
      });
      _resimSira = is.catch(function () {});
      return is;
    });
    _resimBellek[s.id] = p;
    p.then(function (x) { if (!x) delete _resimBellek[s.id]; });
    return p;
  }
  DY.resim = resim;

  /* ---------------- ses ---------------- */
  var _ses = null;
  function enSes() {
    if (_ses) return _ses;
    try {
      var v = speechSynthesis.getVoices() || [];
      var tercih = v.filter(function (x) { return /^en[-_]US/i.test(x.lang) && /google/i.test(x.name); })[0] || v.filter(function (x) { return /^en[-_](US|GB)/i.test(x.lang); })[0] || v.filter(function (x) { return /^en/i.test(x.lang); })[0];
      if (tercih) _ses = tercih;
    } catch (e) {}
    return _ses;
  }
  try { speechSynthesis.onvoiceschanged = function () { _ses = null; }; } catch (e) {}
  function konus(metin, opt) {
    opt = opt || {};
    return new Promise(function (res) {
      try {
        if (!global.speechSynthesis) return res(false);
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(metin || ""));
        u.lang = opt.lang || "en-US"; var v = opt.lang && !/^en/i.test(opt.lang) ? null : enSes(); if (v) u.voice = v;
        u.rate = opt.hiz || durum().ayar.hiz || 1; u.pitch = 1;
        var bitti = false; function son() { if (!bitti) { bitti = true; res(true); } }
        u.onend = son; u.onerror = son; setTimeout(son, 15000);
        speechSynthesis.speak(u);
      } catch (e) { res(false); }
    });
  }
  DY.konus = konus;

  /* ---------------- konuşma tanıma ---------------- */
  DY.dinleVar = !!(global.SpeechRecognition || global.webkitSpeechRecognition);
  function dinle(opt) {
    opt = opt || {};
    return new Promise(function (res, rej) {
      var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (!SR) return rej({ code: "yok" });
      var r = new SR(); r.lang = opt.lang || "en-US"; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
      var son = "", alt = [];
      r.onresult = function (e) {
        var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
        son = t; if (opt.ara) opt.ara(t);
        var last = e.results[e.results.length - 1]; if (last && last.isFinal) { alt = []; for (var j = 0; j < last.length; j++) alt.push(last[j].transcript); }
      };
      r.onerror = function (e) { if (e.error === "no-speech") res({ metin: "", alt: [] }); else rej({ code: e.error || "hata" }); };
      r.onend = function () { res({ metin: son, alt: alt }); };
      try { r.start(); } catch (e) { rej({ code: "baslamadi" }); }
      if (opt.dur) opt.dur(function () { try { r.stop(); } catch (e) {} });
    });
  }
  DY.dinle = dinle;

  /* ---------------- metin karşılaştırma ---------------- */
  function kelimeler(s) { return String(s || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean); }
  function benzerlik(hedef, soylenen) {
    var a = kelimeler(hedef), b = kelimeler(soylenen); if (!a.length) return 0;
    var m = []; for (var i = 0; i <= a.length; i++) { m.push(new Array(b.length + 1).fill(0)); }
    for (i = 1; i <= a.length; i++) for (var j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
    var lcs = m[a.length][b.length];
    return Math.round(lcs / Math.max(a.length, b.length) * 100);
  }
  DY.kelimeler = kelimeler; DY.benzerlik = benzerlik;

  /* ---------------- yapay zekâ ---------------- */
  function yzVar() { try { return !!(global.DHProviders && (global.DHProviders.realHasAnyKey ? global.DHProviders.realHasAnyKey() : true)); } catch (e) { return false; } }
  function yz(mesajlar, opt) {
    if (!global.DHProviders || !global.DHProviders.chat) return Promise.reject({ code: "no_ai" });
    return global.DHProviders.chat(mesajlar, Object.assign({ title: "Dil Yolu", temperature: 0.4, max_tokens: 1500 }, opt || {}));
  }
  function jsonAyikla(t) {
    var s = String(t || "").replace(/```(?:json)?|```/gi, "").trim(), m = s.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : s);
  }
  DY.yzVar = yzVar; DY.yz = yz; DY.jsonAyikla = jsonAyikla;

  /* ---------------- kullanıcı adı ---------------- */
  function ad() {
    try { var p = global.DHProfile && global.DHProfile.get(); if (p && (p.ad || p.isim)) return String(p.ad || p.isim).split(" ")[0]; } catch (e) {}
    try { var u = global.DHCloudSync && global.DHCloudSync.user; if (u && u.displayName) return String(u.displayName).split(" ")[0]; if (u && u.email) return String(u.email).split("@")[0]; } catch (e) {}
    return "";
  }
  DY.ad = ad;
})(window);
