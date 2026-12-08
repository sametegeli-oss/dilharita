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

  /* Ortak ders boyu: 10 cümle (üç uygulamada aynı; dh-ilerleme.js + data/sentences/dersler.json) */
  var PARCA_BOY = 10;
  function parcala(ids) {
    var out = [];
    for (var i = 0; i < ids.length; i += PARCA_BOY) out.push(ids.slice(i, i + PARCA_BOY));
    if (out.length > 1 && out[out.length - 1].length < 5) { var son = out.pop(); out[out.length - 1] = out[out.length - 1].concat(son); }
    return out;
  }

  function mufredat() {
    if (_mufredat) return _mufredat;
    var planP = global.DHIlerleme && global.DHIlerleme.dersPlani ? global.DHIlerleme.dersPlani().catch(function () { return null; }) : Promise.resolve(null);
    _mufredat = Promise.all([global.DHSent ? global.DHSent.index() : fetch("data/sentences/index.json").then(function (r) { return r.json(); }), planP]).then(function (aa) {
      var ix = aa[0], plan = aa[1] || {};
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
      sira.forEach(function (b) { b.dersPlan = plan[b.ad] || null; b.dersler = dersListesi(b); b.kategori = kategori(b.ad); });
      var mf = { seviyeler: seviyeler, birimler: birimler, sira: sira, idBirim: idBirim, moduller: [], videolar: [] };
      return kullaniciModulleri(mf).catch(function () {}).then(function () { return mf; });
    });
    return _mufredat;
  }
  DY.mufredat = mufredat;

  /* ---------------- Modüllerim (dh-modul.js) ----------------
     • Bir dilbilgisi biriminden üretilmiş konulu modül → o birimin içinde "Kendi modülün" kalıp dersleri
     • Birime bağlı olmayan modül → "Modüllerim" bölümü
     • YouTube modülü → katlanır "Videolarım" bölümü
     Kayıtlar Dil Harita ile aynı yerde (dh-modul-*, bulutla eşitlenir); yeni modül bir sonraki açılışta görünür. */
  var _kulKayit = {};
  function kullaniciKayit(id) {
    if (_kulKayit[id]) return _kulKayit[id];
    var hepsi = [], byId = {}, gor = {};
    try {
      (global.DHModul.getir(id) || []).forEach(function (s0) {
        var s = temizKayit(s0); if (!s) return; byId[s.id] = s;
        var k = String(s.en).toLowerCase().replace(/\s+/g, " ").trim(); if (!gor[k]) { gor[k] = 1; hepsi.push(s); }
      });
    } catch (e) {}
    _kulKayit[id] = { hepsi: hepsi, byId: byId };
    return _kulKayit[id];
  }
  DY.kullaniciKayit = kullaniciKayit;
  function kullaniciModulleri(mf) {
    var M = global.DHModul; if (!M || !M.liste) return Promise.resolve();
    var hazir = M.hazir ? Promise.race([Promise.resolve(M.hazir()).catch(function () {}), new Promise(function (r) { setTimeout(r, 4000); })]) : Promise.resolve();
    return hazir.then(function () {
      var liste = []; try { liste = M.liste() || []; } catch (e) {}
      liste.slice().sort(function (a, b) { return (+b.tarih || 0) - (+a.tarih || 0); }).forEach(function (m) {
        if (!m || !m.id) return;
        var k = kullaniciKayit(m.id), ids = k.hepsi.map(function (s) { return s.id; });
        if (ids.length < 3) return;
        var yt = String(m.alan || "") === "YouTube" || String(m.kaynakModul || "").indexOf("YouTube:") === 0;
        var bagli = !yt && m.kaynakModul ? mf.birimler[birimAdi(m.kaynakModul)] : null;
        var ad = String(m.ad || "Modül").replace(/^[A-C][12]-M\d+\s*/, "").replace(/\s*·\s*P\d+\s*$/, "").trim() || "Modül";
        if (bagli) {
          var ch = parcala(ids), kontrolI = bagli.dersler.length - 1;
          var ek = ch.map(function (p, i) { return { id: bagli.ad + "|u|" + m.id + "|" + (i + 1), tur: "kalip", birim: bagli.ad, kullanici: m.id, ids: p, baslik: "Kendi modülün: " + (m.alan || ad), alt: (i + 1) + "/" + ch.length + " · " + p.length + " cümle", sure: 2 }; });
          bagli.dersler = bagli.dersler.slice(0, kontrolI).concat(ek, bagli.dersler.slice(kontrolI));
          (bagli.kullanicilar = bagli.kullanicilar || []).push(m.id);
          return;
        }
        var b = { ad: "M:" + m.id, kullanici: m.id, tip: yt ? "video" : "modul", seviye: String(m.level || "").toUpperCase(), tr: ad, en: (yt ? "YouTube" : (m.alan || "Modül")) + (m.level ? " · " + String(m.level).toUpperCase() : ""), parcalar: [], ids: ids, no: 0 };
        var dl = parcala(ids).map(function (p, i, a) { return { id: b.ad + "|k|P1|" + (i + 1), tur: "kalip", birim: b.ad, kullanici: m.id, ids: p, baslik: "Kalıplar", alt: (i + 1) + "/" + a.length, sure: 2 }; });
        dl.push({ id: b.ad + "|s", tur: "konusma", birim: b.ad, baslik: "Konuşma pratiği", alt: "Cümleleri sesli söyle, anında puan al", sure: 3 });
        dl.push({ id: b.ad + "|t", tur: "kontrol", birim: b.ad, baslik: "Kontrol noktası", alt: "Bu modülden 10 soru", sure: 4 });
        b.dersler = dl; b.kategori = { id: "konu", ad: "Konu" };
        mf.birimler[b.ad] = b;
        (yt ? mf.videolar : mf.moduller).push(b);
      });
    });
  }

  /* Bölümün ders listesi — kayıtlar yüklenmeden de kurulabilir (başlıklar sonra dolar). */
  function dersListesi(b) {
    var d = [{ id: b.ad + "|g", tur: "gramer", birim: b.ad, baslik: "Dilbilgisi", alt: b.tr || b.en, sure: 3 }];
    if (b.dersPlan && b.dersPlan.length) {
      /* ortak 10 cümlelik dersler (Konuşkan ve Dil Harita ile aynı) */
      var parcaOf = {}; b.parcalar.forEach(function (p) { p.ids.forEach(function (id) { parcaOf[id] = p.mod; }); });
      b.dersPlan.forEach(function (ids, i) {
        d.push({ id: b.ad + "|d|" + (i + 1), tur: "kalip", birim: b.ad, ders: i + 1, ids: ids, mod: parcaOf[ids[0]], modlar: ids.map(function (x) { return parcaOf[x]; }).filter(function (m, j, a) { return m && a.indexOf(m) === j; }), baslik: "Kalıplar", alt: "Ders " + (i + 1) + "/" + b.dersPlan.length + " · " + ids.length + " cümle", sure: 4 });
      });
    } else b.parcalar.forEach(function (p) {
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
    if (b.kullanici) { _kayit[b.ad] = Promise.resolve(kullaniciKayit(b.kullanici)); return _kayit[b.ad]; }
    _kayit[b.ad] = Promise.all(b.parcalar.map(function (p) {
      return global.DHSent ? global.DHSent.module(p.mod) : Promise.resolve([]);
    })).then(function (arr) {
      var hepsi = [], byId = {}, gorulen = {};
      /* aynı İngilizce cümle veride birden çok parçada geçebiliyor: alıştırma havuzunda bir kez */
      arr.forEach(function (a) { (a || []).forEach(function (s0) { var s = temizKayit(s0); if (s) { byId[s.id] = s; var k = String(s.en).toLowerCase().replace(/\s+/g, " ").trim(); if (!gorulen[k]) { gorulen[k] = 1; hepsi.push(s); } } }); });
      /* kalıp derslerini tekil cümlelerle yeniden böl (aynı cümlenin -V2 kopyası ayrı ders doldurmasın) */
      var ortakDers = b.dersler.some(function (d) { return d.ders; });
      var esas = b.dersler.filter(function (d) { return d.tur !== "kalip" || d.kullanici; }), yeniK = [], gor2 = {};
      if (!ortakDers) 
      b.parcalar.forEach(function (p) {
        var tekil = p.ids.filter(function (id) { var x = byId[id]; if (!x) return false; var k = String(x.en).toLowerCase().replace(/\s+/g, " ").trim(); if (gor2[k]) return false; gor2[k] = 1; return true; });
        var ch = parcala(tekil);
        ch.forEach(function (ids, i) { yeniK.push({ id: b.ad + "|k|" + p.parca + "|" + (i + 1), tur: "kalip", birim: b.ad, mod: p.mod, parca: p.parca, ids: ids, baslik: "Kalıplar", alt: p.parca + " · " + (i + 1) + "/" + ch.length, sure: 2 }); });
      });
      if (!ortakDers && yeniK.length) b.dersler = [esas[0]].concat(yeniK, esas.slice(1));
      /* başlıklar: ders parçasındaki en sık "grammar" etiketi */
      b.dersler.forEach(function (d) {
        if (d.tur !== "kalip" || d.kullanici) return;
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
  function profilSeviye() {
    try {
      var l = global.DHProfile && global.DHProfile.level ? global.DHProfile.level() : (JSON.parse(localStorage.getItem("dh-profile-v1") || "{}") || {}).seviye;
      if (l === "C2") l = "C1";   /* Dil Yolu'nda C2 yok */
      return SEVIYELER.indexOf(l) >= 0 ? l : null;
    } catch (e) { return null; }
  }
  DY.profilSeviye = profilSeviye;
  function durum() {
    var d = null; try { d = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {}
    if (!d || typeof d !== "object") d = {};
    d.v = 1; d.ders = d.ders || {}; d.kontrol = d.kontrol || {}; d.yazma = d.yazma || []; d.sohbet = d.sohbet || {}; d.konusma = d.konusma || {}; d.yerimi = d.yerimi || {};
    d.hedef = Object.assign({}, VARSAYILAN_HEDEF, d.hedef || {});
    /* Tek seviye (5 Aralık): seviye Dil Harita profilinden gelir; Hedefim'de değişince profil de değişir (ekranlar.js). */
    var pl = profilSeviye(); if (pl) d.hedef.seviye = pl;
    d.ayar = Object.assign({ resim: true, yzResim: true, hiz: 1 }, d.ayar || {});
    return d;
  }
  function kaydet(d) { d.updatedAt = Date.now(); try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
  DY.durum = durum; DY.kaydet = kaydet; DY.ANAHTAR = K;

  function dersBitti(id) { var d = durum().ders[id]; return !!(d && d.t); }
  function dersKaydet(id, skor, ek) {
    var d = durum(), eski = d.ders[id] || {};
    d.ders[id] = Object.assign({}, eski, ek || {}, { t: Date.now(), skor: Math.max(+eski.skor || 0, skor | 0), son: skor | 0, n: (eski.n || 0) + 1 });
    kaydet(d);
    /* ortak ilerleme defteri: bu türü bu birimde işaretle (kontrol testi dersSonu'nda, geçince) */
    try {
      var p = String(id).split("|"), tur = { g: "gramer", k: "kalip", d: "kalip", u: "kalip", s: "konusma", c: "sohbet", y: "yazma", t: "kontrol" }[p[1]], I = global.DHIlerleme;
      if (I && p[1] === "d" && I.dersBitti) { I.dersBitti(p[0], +p[2], { skor: skor, kaynak: "dilyolu" }); I.aktifYap(p[0], { tur: "kalip", kaynak: "dilyolu" }); }
      else if (I && tur) {
        if (p[0].indexOf("M:") === 0) { var mid = p[0].slice(2); if (tur !== "kontrol" || skor >= 70) I.isle(null, tur, { skor: skor, kaynak: "dilyolu", modul: mid }); I.aktifYap("", { modul: mid, tur: tur, kaynak: "dilyolu" }); }
        else if (tur !== "kontrol") {
          I.isle(p[0], tur, { skor: skor, kaynak: "dilyolu" }); I.aktifYap(p[0], { tur: tur, kaynak: "dilyolu" });
          if (p[1] === "u" && p[2]) I.isle(null, "kalip", { skor: skor, kaynak: "dilyolu", modul: p[2] });
        }
      }
    } catch (e) {}
    return d.ders[id];
  }
  DY.dersBitti = dersBitti; DY.dersKaydet = dersKaydet;

  /* Birim yüzdesi: ortak defter (dh-ilerleme.js) açıksa üç uygulamada aynı hesap
     (7 Aralık: bölüm % = tikli adımlar, cümle tekrarı ayrı); DY.ortakYenile() ile önceden yüklenir.
     "dh-ilerleme-mod"="eski" ya da defter yoksa eski hesap: bu uygulamada bitirilen ders oranı. */
  DY.ortak = null;
  function ortakAcik() { return !!(global.DHIlerleme && global.DHIlerleme.acik() && DY.ortak); }
  DY.ortakYenile = function (zorla) {
    if (!global.DHIlerleme || !global.DHIlerleme.acik()) return Promise.resolve(null);
    return global.DHIlerleme.ozet(zorla).then(function (o) { DY.ortak = o && Object.keys(o).length ? o : null; return DY.ortak; });
  };
  function eskiBirimYuzde(b) {
    var d = durum(), n = 0;
    b.dersler.forEach(function (x) { if (x.tur === "kontrol" ? (d.kontrol[b.ad] && d.kontrol[b.ad].gecti) : (d.ders[x.id] && d.ders[x.id].t)) n++; });
    return Math.round(n / b.dersler.length * 100);
  }
  /* Adım bitti mi (tik): burada bitirildiyse ya da karşılığı başka uygulamada yapıldıysa (ortak defter).
     kalıp dersi = ortak 10 cümlelik ders (Konuşkan cümle dersi ya da Dil Harita'da cümleleri çalışılmış);
     sohbet/konuşma/kontrol = aynı tür başka uygulamada yapılmış. Dilbilgisi ve yazma yalnız Dil Yolu'nda. */
  function kendiBitti(x) { var d = durum(); return x.tur === "kontrol" ? !!(d.kontrol[x.birim] && d.kontrol[x.birim].gecti) : !!(d.ders[x.id] && d.ders[x.id].t); }
  function disKaynak(x) {
    var o = DY.ortak && DY.ortak[x.birim]; if (!o || !global.DHIlerleme || !global.DHIlerleme.acik()) return "";
    if (x.tur === "kalip" && x.ders) { var y = (o.dersler || [])[x.ders - 1]; return y && y.bitti ? (y.k || "?") : ""; }
    if (x.tur === "sohbet" || x.tur === "konusma" || x.tur === "kontrol") { var e = o.turler && o.turler[x.tur]; return e && e.t && e.k && e.k !== "dilyolu" ? e.k : ""; }
    return "";
  }
  function adimBitti(x) { return kendiBitti(x) || !!disKaynak(x); }
  DY.kendiBitti = kendiBitti; DY.disKaynak = disKaynak; DY.adimBitti = adimBitti;
  /* 7 Aralık (kullanıcı kararı): bölüm yüzdesi = tikli adımlar / bütün adımlar; hepsi tikliyse %100.
     Cümle tekrarı ayrı gösterge (DY.ortak[b].tekrar). */
  function birimYuzde(b) {
    if (!ortakAcik()) return eskiBirimYuzde(b);
    var l = b.dersler || []; if (!l.length) return 0;
    var n = l.filter(adimBitti).length, y = Math.round(100 * n / l.length);
    return y === 100 && n < l.length ? 99 : y;
  }
  DY.birimYuzde = birimYuzde; DY.eskiBirimYuzde = eskiBirimYuzde;
  function seviyeYuzde(mf, lv) {
    var bs = mf.seviyeler[lv] || [];
    if (ortakAcik()) { if (!bs.length) return 0; var top = 0; bs.forEach(function (b) { top += birimYuzde(b); }); return Math.round(top / bs.length); }
    var t = 0, n = 0, d = durum();
    bs.forEach(function (b) { b.dersler.forEach(function (x) { t++; if (x.tur === "kontrol" ? (d.kontrol[b.ad] && d.kontrol[b.ad].gecti) : (d.ders[x.id] && d.ders[x.id].t)) n++; }); });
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
     Cümle çalışmasıyla (image-addon.js) AYNI yapı: imgQuery ile açık lisanslı arama
     Openverse → Wikimedia Commons → Wikipedia; sonuç aynı önbellekte
     (IndexedDB sentence-mode/kv, "img:"+normEn(en); bulunamazsa "NONE"). Böylece cümle
     çalışmasında bulunmuş resimler Dil Yolu'nda anında gelir. Aramalar birbirini beklemez.
     Hiçbir kaynakta yoksa ve NVIDIA bağlantısı kuruluysa arka planda yapay zekâ resmi denenir
     (ayrı sırada; dersin akışını ve öteki resimleri bekletmez). img:* buluta gitmez. */
  function normEn(x) { return (x || "").toLowerCase().replace(/\s+/g, " ").replace(/[^a-z0-9' ]/g, "").trim(); }
  function getJ(u) { return fetch(u, { headers: { Accept: "application/json" } }).then(function (r) { if (!r.ok) throw new Error("http" + r.status); return r.json(); }); }
  function openverse(q) { return getJ("https://api.openverse.org/v1/images/?q=" + encodeURIComponent(q) + "&page_size=1&mature=false").then(function (j) { var f = (j.results || [])[0]; return f ? (f.thumbnail || f.url) : null; }).catch(function () { return null; }); }
  function commons(q) { return getJ("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=" + encodeURIComponent("filetype:bitmap " + q) + "&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=600").then(function (j) { var p = (j.query && j.query.pages) || {}; for (var k in p) { var ii = p[k].imageinfo && p[k].imageinfo[0]; if (ii && ii.thumburl) return ii.thumburl; } return null; }).catch(function () { return null; }); }
  function wikipedia(q) {
    return getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srsearch=" + encodeURIComponent(q) + "&srlimit=1").then(function (sj) {
      var hit = (sj.query && sj.query.search || [])[0]; if (!hit) return null;
      return getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=600&pageids=" + hit.pageid).then(function (rj) { var p = (rj.query && rj.query.pages) || {}; for (var k in p) if (p[k].thumbnail) return p[k].thumbnail.source; return null; });
    }).catch(function () { return null; });
  }
  function ara(q) { return openverse(q).then(function (u) { return u || commons(q); }).then(function (u) { return u || wikipedia(q); }); }
  function kucult(src, boy) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () { try { var o = Math.min(1, (boy || 512) / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * o); c.height = Math.round(im.height * o); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); } catch (e) { res(src); } };
      im.onerror = function () { res(null); }; im.src = src;
    });
  }
  function istem(s) {
    var q = String(s.imgQuery || "").replace(/\bx\b/g, "").trim();
    return 'A clear, realistic, family-friendly photo that shows the meaning of this English sentence: "' + String(s.en).replace(/"/g, "") + '"' + (q ? ". Key ideas: " + q : "") + ". One coherent everyday scene, natural light. No text, no letters, no captions, no logos, no watermark.";
  }
  function nvidiaHazir() {
    try {
      if (!global.DHProviders || !global.DHProviders.generateImage) return false;
      var p = global.DHProviders.imageProxy ? global.DHProviders.imageProxy() : localStorage.getItem("dh-nvidia-image-proxy");
      var k = localStorage.getItem("nvidiaApiKeys") || "";
      return !!(p && k && k.length > 5);
    } catch (e) { return false; }
  }
  var _yzSira = Promise.resolve(), _resimBellek = {};
  function yzUret(s, anahtar) {
    var is = _yzSira.then(function () {
      return global.DHProviders.generateImage({ prompt: istem(s), seed: (ozet(s.id || s.en) % 2147483000) + 1 })
        .then(function (r) { return kucult(r.dataUrl, 512); })
        .then(function (u) { if (!u) throw new Error("bos"); return kvYaz(anahtar, u).then(function () { return { src: u, kaynak: "Yapay zekâ · NVIDIA FLUX" }; }); });
    }).catch(function () { return null; });
    _yzSira = is.then(function () {}, function () {});
    return is;
  }
  /* 5 Aralık: cümleye uyan resim araması dh-resim-ara.js'te (ilk sonucu almıyor, başlık/etiketle eşleştiriyor); önbellek "img:v4:".
     Eski "img:" kaydı yalnız data: ise (yapay zekâ / kullanıcı resmi) kullanılır; eski aramaların alakasız adresleri atlanır. */
  var _araYuk = null;
  function akilliAra(s) {
    if (!_araYuk) _araYuk = global.DHResimAra ? Promise.resolve() : new Promise(function (res) { var sc = document.createElement("script"); sc.src = "./dh-resim-ara.js?v=3"; sc.onload = sc.onerror = function () { res(); }; document.head.appendChild(sc); });
    return _araYuk.then(function () { return global.DHResimAra ? global.DHResimAra.bul(s.imgQuery, s.en) : ara(String(s.imgQuery || "").trim() || s.en); });
  }
  function resim(s) {
    if (!s || !s.en) return Promise.resolve(null);
    var ay = durum().ayar; if (!ay.resim) return Promise.resolve(null);
    var anahtar = "img:v4:" + normEn(s.en); if (anahtar === "img:v4:") return Promise.resolve(null);
    if (_resimBellek[anahtar]) return _resimBellek[anahtar];
    var p = kvOku(anahtar).then(function (u) {
      if (u) return u;
      /* eski önbellekten yalnız data: (yapay zekâ / kullanıcı resmi); v2/v3'teki adresler yeniden aranır (8 Aralık, v4) */
      var eski = ["img:v3:", "img:v2:", "img:"], n = normEn(s.en);
      var dene = function (i) { if (i >= eski.length) return Promise.resolve(null); return kvOku(eski[i] + n).then(function (e) { return e && /^data:/.test(e) ? e : dene(i + 1); }); };
      return dene(0);
    }).then(function (u) {
      if (u && u !== "NONE") return { src: u, kaynak: /^data:/.test(u) ? "Yapay zekâ" : "" };
      var aranmis = u === "NONE";
      return (aranmis ? Promise.resolve(null) : akilliAra(s)).then(function (url) {
        if (url) return kvYaz(anahtar, url).then(function () { return { src: url, kaynak: "" }; });
        if (!aranmis) kvYaz(anahtar, "NONE");
        if (ay.yzResim && nvidiaHazir()) return yzUret(s, anahtar);
        return null;
      });
    }).catch(function () { return null; });
    _resimBellek[anahtar] = p;
    p.then(function (x) { if (!x) delete _resimBellek[anahtar]; });
    return p;
  }
  /* resim yüklenemezse (bozuk adres): önbellekten düş, bir dahakine yeniden aranır */
  function resimBozuk(s) { if (!s || !s.en) return; var k = "img:v4:" + normEn(s.en); delete _resimBellek[k]; kvYaz(k, "NONE"); }
  DY.resim = resim; DY.resimBozuk = resimBozuk;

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

  /* ---------------- telaffuz farkı (kelime düzeyi) ----------------
     sesli-calis.html farkBul ile aynı yöntem: hedef cümlenin her görünen kelimesi
     birimlere açılır (I'm -> i am, 2 -> two), duyulanla en uzun ortak dizi (LCS)
     bulunur. Eşleşmeyen hedef kelimeler kırmızı, aradaki boşluklar not olur:
     "X değil, Y" / "Y atlandı" / "X fazla". Tarayıcı tanıması ses değil kelime
     duyduğu için renk "anlaşılan / anlaşılmayan kelime" demektir. */
  var KISALT = { "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is", "it's": "it is", "we're": "we are", "they're": "they are",
    "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
    "haven't": "have not", "hasn't": "has not", "hadn't": "had not", "wouldn't": "would not", "couldn't": "could not", "shouldn't": "should not",
    "can't": "can not", "cannot": "can not", "won't": "will not", "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will",
    "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have", "i'd": "i would", "you'd": "you would",
    "that's": "that is", "there's": "there is", "what's": "what is", "let's": "let us", "gonna": "going to", "wanna": "want to" };
  var SAYI_K = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  function tNorm(t) {
    return String(t || "").toLowerCase().replace(/[’‘`]/g, "'")
      .replace(/\b[a-z]+'[a-z]+\b/g, function (m) { return KISALT[m] || m.replace(/'s$/, ""); })
      .replace(/\b(gonna|wanna)\b/g, function (m) { return KISALT[m]; })
      .replace(/\b\d{1,2}\b/g, function (m) { return +m <= 20 ? SAYI_K[+m] : m; })
      .replace(/['-]/g, " ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function telaffuzTek(hedef, duyulan) {
    var gor = String(hedef || "").split(/\s+/).filter(Boolean), B = [];
    gor.forEach(function (w, d) { tNorm(w).split(" ").filter(Boolean).forEach(function (k) { B.push({ k: k, d: d }); }); });
    var H = tNorm(duyulan).split(" ").filter(Boolean), n = B.length, m = H.length, L = [], i, j;
    for (i = 0; i <= n; i++) L.push(new Array(m + 1).fill(0));
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = B[i].k === H[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var eslesen = {}, sorunlar = [], ek = [], fz = [];
    function temiz(w) { return w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, ""); }
    function bosalt() {
      if (!ek.length && !fz.length) return;
      var hs = ek.map(function (b) { return temiz(gor[b.d]); }).filter(function (w, x, a) { return a.indexOf(w) === x; }).join(" ");
      var ds = fz.join(" ");
      sorunlar.push(ek.length && fz.length ? { tur: "yerine", hedef: hs, duy: ds } : ek.length ? { tur: "eksik", hedef: hs } : { tur: "fazla", duy: ds });
      ek = []; fz = [];
    }
    i = 0; j = 0;
    while (i < n && j < m) {
      if (B[i].k === H[j]) { bosalt(); eslesen[i] = 1; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { ek.push(B[i]); i++; }
      else { fz.push(H[j]); j++; }
    }
    while (i < n) { ek.push(B[i]); i++; }
    while (j < m) { fz.push(H[j]); j++; }
    bosalt();
    var yanlis = {}; B.forEach(function (b, x) { if (!eslesen[x]) yanlis[b.d] = 1; });
    var es = Object.keys(eslesen).length;
    var puan = n ? Math.round(100 * es / Math.max(n, m)) : 0;
    return {
      puan: puan, duyulan: duyulan,
      kelimeler: gor.map(function (w, d) { return { w: w, ok: !yanlis[d], temiz: temiz(w) }; }),
      sorunlar: sorunlar, oran: n ? es / n : 0
    };
  }
  /* Birkaç tanıma adayından hedefe en yakın olanı seçer. */
  function telaffuzFarki(hedef, adaylar) {
    var en = null;
    (adaylar || []).filter(Boolean).forEach(function (t) { var f = telaffuzTek(hedef, t); if (!en || f.puan > en.puan) en = f; });
    return en || telaffuzTek(hedef, "");
  }
  function telaffuzNotu(f) {
    if (!f || !f.sorunlar.length || f.sorunlar.length > 3 || f.oran < 0.5) return "";
    return f.sorunlar.slice(0, 2).map(function (x) {
      if (x.tur === "yerine") return "“" + x.hedef + "” yerine “" + x.duy + "” duyuldu.";
      if (x.tur === "eksik") return "“" + x.hedef + "” duyulmadı (atlandı ya da anlaşılmadı).";
      return "Fazladan “" + x.duy + "” duyuldu.";
    }).join(" ");
  }
  DY.telaffuzFarki = telaffuzFarki; DY.telaffuzNotu = telaffuzNotu;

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
