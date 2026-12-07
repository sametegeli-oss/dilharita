/* dh-ilerleme.js — ORTAK İLERLEME DEFTERİ (Dil Harita · Dil Yolu · Konuşkan)
   ====================================================================
   Ortak birim = Dil Harita müfredatındaki modül serisi ("B1-M23 Past Cont.";
   parça eki " · P1" atılır). Üç uygulama da ilerlemeyi bu anahtarla yazar/okur.

   BİRİM YÜZDESİ (7 Aralık, kullanıcı kararı: "tikler bitince bölüm %100 olsun, cümle tekrarı ayrı gösterge"):
     yuzde  = ADIMLAR: ortak 10 cümlelik dersler + dilbilgisi, konuşma, sohbet, yazma, kontrol testi
              (Dil Yolu bölüm listesindeki adımlar; kelime türü zorunlu değil, Dil Yolu'nda adımı yok).
              Kullanıcı modülü (ders planı yok): kalıp, konuşma, kontrol.  adim:{yapilan, toplam}
     tekrar = CÜMLE TEKRARI (ayrı gösterge): öğrenilen + görülen×0,5 / cümle sayısı (aşağıdaki tanımla).
   ESKİ BİRİM YÜZDESİ (v714'e kadar; artık yalnız "tekrar" + türler bilgisi olarak duruyor):
     %60 CÜMLE BİLGİSİ — birimin cümlelerinden öğrenilenler (hangi uygulamada
         çalışılırsa çalışılsın: srs:/sentence:/prog: kayıtları; profile.js ile
         aynı yorum). Öğrenilen = 1, görülmüş ama henüz öğrenilmemiş = 0,5.
         -V2 kimlikli cümleler aslıyla tek sayılır.
     %40 ÇALIŞMA TÜRLERİ — kalıp, dilbilgisi, kelime, konuşma, sohbet/rol yapma,
         yazma, kontrol testi. Bir tür hangi uygulamada yapılırsa yapılsın sayılır;
         ama başka uygulamadaki dersi "tamamlandı" YAPMAZ (her uygulama kendi
         ders işaretlerini tutar).

   KAYIT  localStorage "dh-ilerleme-v1" (bulutla eşitlenir, cloud-sync mergeIlerleme)
     { v:1, b:{ "<birim>":{ "<tür>":{t,s,k,n} } }, m:{ "<kullanıcı modül id>":{...} },
       aktarim:{ dilyolu:t, konuskan:t }, updatedAt }
   AKTİF BİRİM  localStorage "dh-aktif-birim-v1" {b, m, tur, kaynak, t} (bu cihaz)
   GERİ DÖNÜŞ   localStorage "dh-ilerleme-mod" = "eski" → ekranlar eski yüzdeye döner.

   API (window.DHIlerleme)
     birimAdi(mod)                  "B1-M23 Past Cont. · P2" → "B1-M23 Past Cont."
     isle(birim, tur, {skor, kaynak, modul})   çalışma türünü işaretler
     turler(birim) / modulTurleri(id)
     ozet()  → Promise {birim: {yuzde, cumle:{ogrenilen, goruldu, toplam}, turler:{..}, tamam}}
     yuzde(birim) → Promise sayı
     aktif() / aktifYap(birim, {tur, kaynak, modul})
     acik()  → false ise eski davranış ("dh-ilerleme-mod"="eski")
*/
(function (global) {
  "use strict";
  if (global.DHIlerleme) return;

  var K = "dh-ilerleme-v1", K_AKTIF = "dh-aktif-birim-v1", K_MOD = "dh-ilerleme-mod";
  var TURLER = ["kalip", "gramer", "kelime", "konusma", "sohbet", "yazma", "kontrol"];
  var TUR_AD = { kalip: "Kalıp / cümle", gramer: "Dilbilgisi", kelime: "Kelime", konusma: "Konuşma", sohbet: "Sohbet / rol yapma", yazma: "Yazma", kontrol: "Kontrol testi" };
  var ADIM_TURLER = ["gramer", "konusma", "sohbet", "yazma", "kontrol"], MODUL_TURLER = ["kalip", "konusma", "kontrol"];

  function lsOku(k, fb) { try { var v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function lsYaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function birimAdi(mod) { return String(mod || "").replace(/\s*·\s*P\d+\s*$/, "").trim(); }
  function acik() { try { return localStorage.getItem(K_MOD) !== "eski"; } catch (e) { return true; } }

  function oku() {
    var d = lsOku(K, null);
    if (!d || typeof d !== "object") d = { v: 1, b: {}, m: {}, aktarim: {} };
    d.b = d.b || {}; d.m = d.m || {}; d.aktarim = d.aktarim || {};
    return d;
  }
  var _ozet = null;
  function yaz(d) {
    d.updatedAt = Date.now(); lsYaz(K, d); _ozet = null;
    try { global.dispatchEvent(new CustomEvent("dh-ilerleme", { detail: {} })); } catch (e) {}
  }
  function girdi(eski, skor, kaynak, ek) {
    eski = eski || {};
    var s = skor == null ? (+eski.s || 0) : Math.max(+eski.s || 0, Math.round(+skor || 0));
    return Object.assign({}, eski, { t: Date.now(), s: s, k: kaynak || eski.k || "", n: (+eski.n || 0) + (ek && ek.sayma ? 0 : 1) });
  }

  /* Çalışma türünü işaretle. opt.modul verilirse kullanıcı modülüne yazar. */
  function isle(birim, tur, opt) {
    opt = opt || {};
    if (TURLER.indexOf(tur) < 0) return null;
    var d = oku(), hedef;
    if (opt.modul) { hedef = d.m[opt.modul] = d.m[opt.modul] || {}; }
    else { birim = yeniAd(birim); if (!birim) return null; hedef = d.b[birim] = d.b[birim] || {}; }
    hedef[tur] = girdi(hedef[tur], opt.skor, opt.kaynak, opt);
    yaz(d);
    return hedef[tur];
  }
  /* Toplu aktarım (eski kayıtlar): [{birim|modul, tur, t, s, k}] — daha yeni kayıt varsa dokunulmaz. */
  function toplu(liste) {
    var d = oku(), deg = false;
    (liste || []).forEach(function (x) {
      if (!x || TURLER.indexOf(x.tur) < 0) return;
      var h = x.modul ? (d.m[x.modul] = d.m[x.modul] || {}) : (x.birim ? (d.b[yeniAd(x.birim)] = d.b[yeniAd(x.birim)] || {}) : null);
      if (!h) return;
      var e = h[x.tur];
      if (!e) { h[x.tur] = { t: +x.t || Date.now(), s: +x.s || 0, k: x.k || "", n: 1 }; deg = true; }
    });
    if (deg) yaz(d);
    return deg;
  }
  function turler(birim) { return Object.assign({}, oku().b[birimAdi(birim)] || {}); }
  function modulTurleri(id) { return Object.assign({}, oku().m[id] || {}); }

  /* ---------- aktif birim (üç uygulama düğmesi için) ---------- */
  function aktif() { return lsOku(K_AKTIF, null); }
  function aktifYap(birim, opt) {
    opt = opt || {};
    var v = { b: birim ? yeniAd(birim) : "", m: opt.modul || "", tur: opt.tur || "", kaynak: opt.kaynak || "", t: Date.now() };
    if (!v.b && !v.m) return;
    lsYaz(K_AKTIF, v);
  }

  /* ---------- eski kayıtların bir kerelik aktarımı ---------- */
  var DY_KOD = { g: "gramer", k: "kalip", s: "konusma", c: "sohbet", y: "yazma", t: "kontrol" };
  function dilYoluAktar(d) {
    var y = lsOku("dh-dilyolu-v1", null); if (!y) return false;
    var deg = false;
    Object.keys(y.ders || {}).forEach(function (id) {
      var r = y.ders[id]; if (!r || !r.t) return;
      var p = id.split("|"), b = p[0], tur = DY_KOD[p[1]];
      if (!b || !tur) return;
      var h = d.b[b] = d.b[b] || {}, e = h[tur];
      if (!e || (+e.t || 0) < (+r.t || 0)) { h[tur] = { t: +r.t, s: Math.max(+(e && e.s) || 0, +r.skor || 0), k: "dilyolu", n: Math.max(+(e && e.n) || 0, +r.n || 1) }; deg = true; }
    });
    Object.keys(y.kontrol || {}).forEach(function (b) {
      var r = y.kontrol[b]; if (!r || !r.gecti) return;
      var h = d.b[b] = d.b[b] || {};
      if (!h.kontrol) { h.kontrol = { t: +r.t || Date.now(), s: +r.best || 0, k: "dilyolu", n: +r.n || 1 }; deg = true; }
    });
    (y.yazma || []).forEach(function (r) {
      if (!r || !r.birim) return; var h = d.b[r.birim] = d.b[r.birim] || {};
      if (!h.yazma) { h.yazma = { t: +r.t || Date.now(), s: +r.puan || +r.skor || 0, k: "dilyolu", n: 1 }; deg = true; }
    });
    return deg;
  }
  /* ---------- birim takma adları (4 Aralık: yanlış adlı küçük parçalar doğru birime taşındı) ----------
     Eski addaki ilerleme yeni ada aktarılır. Birim düzeyindeki türler (gramer, konuşma, sohbet, yazma,
     kontrol, kalıp) taşınır; ders numaraları (d1, d2…) yeni birimde başka cümlelere denk geldiği için
     taşınmaz (cümle bilgisi zaten srs:<id> kayıtlarından gelir). Bulut eski adı geri getirirse yine taşınır. */
  var TAKMA = {
    "B1-M05 Second Conditional": "B1-M06 Second Conditional", "B1-M15 Meetings": "B2-M15-Meeting",
    "B2-M02 Future Perfect": "B2-M03 Future Perfect", "B2-M05 Advanced Modals": "B2-M09 Advanced Modals",
    "B2-M08 Advanced Modals": "B2-M09 Advanced Modals", "B2-M05 Conditionals Advanced": "B2-M06 Conditionals Advanced",
    "B2-M05 Noun Clauses Advanced": "B2-M07 Noun Clauses Advanced"
  };
  ["Decision", "Responsibility", "Weather", "Economy", "Achievement", "Habits", "Social", "Work", "Business",
    "Communication", "Personal", "Health", "Travel", "Life", "Problem", "Attention", "Chance", "Friendship",
    "General", "Tech", "Nature", "Daily", "Education"].forEach(function (t) { TAKMA["B2-M12-" + t] = "B2-M12 Collocations"; });
  function yeniAd(b) { b = birimAdi(b); return TAKMA[b] || b; }
  function birlestirGirdi(a, b) {
    if (!a) return b; if (!b) return a;
    return { t: Math.max(+a.t || 0, +b.t || 0), s: Math.max(+a.s || 0, +b.s || 0), k: (+a.t || 0) >= (+b.t || 0) ? a.k : b.k, n: (+a.n || 0) + (+b.n || 0) };
  }
  function takmaAdTasi(d) {
    var deg = false;
    Object.keys(d.b).forEach(function (eski) {
      var yeni = TAKMA[eski]; if (!yeni) return;
      var h = d.b[yeni] = d.b[yeni] || {}, e = d.b[eski] || {};
      TURLER.forEach(function (tur) { if (e[tur]) h[tur] = birlestirGirdi(h[tur], e[tur]); });
      delete d.b[eski]; deg = true;
    });
    try {
      var a = lsOku(K_AKTIF, null);
      if (a && a.b && TAKMA[a.b]) { a.b = TAKMA[a.b]; lsYaz(K_AKTIF, a); }
      var y = lsOku("dh-dilyolu-v1", null), ydeg = false;
      if (y) {
        Object.keys(y.ders || {}).forEach(function (id) {
          var p = id.split("|"), yeni = TAKMA[p[0]]; if (!yeni) return;
          if (/^[gscyt]$/.test(p[1] || "")) { var nid = [yeni].concat(p.slice(1)).join("|"); if (!y.ders[nid]) y.ders[nid] = y.ders[id]; }
          delete y.ders[id]; ydeg = true;
        });
        ["kontrol", "sohbet", "konusma", "yerimi"].forEach(function (alan) {
          var o = y[alan]; if (!o || typeof o !== "object" || Array.isArray(o)) return;
          Object.keys(o).forEach(function (b) { var yeni = TAKMA[b]; if (!yeni) return; if (!o[yeni]) o[yeni] = o[b]; delete o[b]; ydeg = true; });
        });
        (y.yazma || []).forEach(function (r) { if (r && TAKMA[r.birim]) { r.birim = TAKMA[r.birim]; ydeg = true; } });
        if (ydeg) { y.updatedAt = Date.now(); lsYaz("dh-dilyolu-v1", y); }
      }
      var k = lsOku("dh-konuskan-v1", null), kdeg = false;
      if (k && k.done && typeof k.done === "object") {
        Object.keys(k.done).forEach(function (key) {
          var m = /^B:(.+)\|([^|]*)$/.exec(key); if (!m || !TAKMA[m[1]]) return;
          var nk = "B:" + TAKMA[m[1]] + "|" + m[2]; if (!k.done[nk]) k.done[nk] = k.done[key];
          delete k.done[key]; kdeg = true;
        });
        if (kdeg) { k.updatedAt = Date.now(); lsYaz("dh-konuskan-v1", k); }
      }
    } catch (e) {}
    return deg;
  }

  /* ---------- tek seviye (5 Aralık) ----------
     Dil Harita profili, Dil Yolu "Hedefim" ve Konuşkan artık aynı seviyeyi kullanır: dh-profile-v1.seviye.
     Bir kerelik eşitleme auth-guard.js'te (sayfa betiklerinden önce çalışsın diye). */
  var SEVIYELER = ["A1", "A2", "B1", "B2", "C1", "C2"];
  function seviyeYaz(sv) {
    if (SEVIYELER.indexOf(sv) < 0) return false;
    if (global.DHProfile && global.DHProfile.setLevel) return global.DHProfile.setLevel(sv);
    var p = lsOku("dh-profile-v1", {}) || {}, t = Date.now();
    p.seviye = sv; p.seviyeTarih = t; p.guncellendi = t; lsYaz("dh-profile-v1", p);
    try { localStorage.setItem("dh-level", sv); } catch (e) {}
    var pol = lsOku("dh-teacher-policy-v1", null); if (pol && typeof pol === "object") { pol.seviye = sv; lsYaz("dh-teacher-policy-v1", pol); }
    try { global.dispatchEvent(new CustomEvent("dh-seviye-degisti", { detail: { seviye: sv } })); } catch (e) {}
    return true;
  }
  function aktarimlar() {
    try {
      var d = oku(), deg = false;
      if (takmaAdTasi(d)) deg = true;
      if (!d.aktarim.dilyolu) { dilYoluAktar(d); d.aktarim.dilyolu = Date.now(); deg = true; }
      if (deg) yaz(d);
    } catch (e) {}
  }

  /* ---------- cümle bilgisi (profile.js learned/touched ile aynı yorum) ---------- */
  var _ham = null, _hamT = 0;
  function hamOku() {
    if (_ham && Date.now() - _hamT < 20000) return _ham;
    _hamT = Date.now();
    _ham = new Promise(function (res) {
      var out = { srs: {}, sent: {}, prog: {} }, bitti = false;
      var son = function () { if (!bitti) { bitti = true; res(out); } };
      setTimeout(son, 12000);
      try {
        if (!global.indexedDB) return son();
        var r = global.indexedDB.open("sentence-mode", 1);
        r.onerror = son;
        r.onupgradeneeded = function () { try { if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); } catch (e) {} };
        r.onsuccess = function () {
          var db = r.result;
          if (!db.objectStoreNames.contains("kv")) { try { db.close(); } catch (e) {} return son(); }
          try {
            var q = db.transaction("kv", "readonly").objectStore("kv").openCursor();
            q.onsuccess = function (e) {
              var c = e.target.result;
              if (!c) { try { db.close(); } catch (e2) {} return son(); }
              var k = String(c.key);
              if (k.indexOf("srs:") === 0) out.srs[k.slice(4)] = c.value;
              else if (k.indexOf("sentence:") === 0) out.sent[k.slice(9)] = c.value;
              else if (k.indexOf("prog:sentence:") === 0) out.prog[k.slice(14)] = c.value;
              c.continue();
            };
            q.onerror = function () { try { db.close(); } catch (e3) {} son(); };
          } catch (e4) { son(); }
        };
      } catch (e5) { son(); }
    });
    return _ham;
  }
  function ogrenildi(R, id) {
    var p = R.prog[id]; if (p && p.status === 2) return true;
    var m = R.sent[id]; if (m && m[0] === 2) return true;
    var s = R.srs[id]; return !!(s && (s.rep || 0) >= 2);
  }
  function goruldu(R, id) { return !!(R.prog[id] || R.sent[id] || R.srs[id]); }

  var _dizin = null;
  function dizin() {
    if (_dizin) return _dizin;
    _dizin = (global.DHSent && global.DHSent.index ? global.DHSent.index() : fetch("data/sentences/index.json").then(function (r) { return r.json(); }))
      .then(function (ix) {
        var birimler = {}, sira = [];
        ((ix && ix.modules) || []).forEach(function (m) {
          var ad = birimAdi(m.mod), b = birimler[ad];
          if (!b) { b = birimler[ad] = { ad: ad, seviye: m.lvl, parcalar: [], gruplar: {} }; sira.push(b); }
          b.parcalar.push(m.mod);
          (m.ids || []).forEach(function (id) { var g = String(id).replace(/-V2$/i, ""); (b.gruplar[g] = b.gruplar[g] || []).push(id); });
        });
        return { birimler: birimler, sira: sira };
      })
      .catch(function (e) { _dizin = null; throw e; });
    return _dizin;
  }

  /* ---------- ORTAK DERSLER (10 cümle) ----------
     data/sentences/dersler.json (tools/dersler-uret.py): {b:{birim:[[id..10],..]}}. Dosyada olmayan birim
     (dizine yeni eklenmiş) için dizinden kurulur: kimlik sırası, -V2 kopya aslıyla tek, 10'ar, sonda <5 kalırsa öncekine. */
  var DERS_BOY = 10, _plan = null;
  function bol(ids) {
    var out = []; for (var i = 0; i < ids.length; i += DERS_BOY) out.push(ids.slice(i, i + DERS_BOY));
    if (out.length > 1 && out[out.length - 1].length < 5) { var son = out.pop(); out[out.length - 1] = out[out.length - 1].concat(son); }
    return out;
  }
  function dersPlani() {
    if (_plan) return _plan;
    var dosya = fetch("data/sentences/dersler.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    _plan = Promise.all([dizin(), dosya]).then(function (a) {
      var D = a[0], F = (a[1] && a[1].b) || {}, out = {};
      D.sira.forEach(function (b) {
        if (F[b.ad] && F[b.ad].length) { out[b.ad] = F[b.ad]; return; }
        var ids = Object.keys(b.gruplar).map(function (g) { return b.gruplar[g][0]; });
        if (ids.length) out[b.ad] = bol(ids);
      });
      return out;
    }).catch(function (e) { _plan = null; throw e; });
    return _plan;
  }
  /* Bir ders bitti (hangi uygulamada olursa olsun): birim kaydına "d<no>" olarak yazılır, kalıp türü de işaretlenir. */
  function dersBitti(birim, no, opt) {
    opt = opt || {}; birim = yeniAd(birim); if (!birim || !(no > 0)) return null;
    var d = oku(), h = d.b[birim] = d.b[birim] || {};
    h["d" + no] = girdi(h["d" + no], opt.skor, opt.kaynak, opt);
    h.kalip = girdi(h.kalip, opt.skor, opt.kaynak, opt);
    yaz(d); return h["d" + no];
  }
  /* Ders durumu: kayıtlı bitiş (d<no>) ya da dersin bütün cümleleri bir yerde çalışılmış (Dil Harita cümle çalışması dahil). */
  function dersDurum(plan, R, kayit) {
    kayit = kayit || {};
    return (plan || []).map(function (ids, i) {
      var no = i + 1, e = kayit["d" + no];
      if (e && e.t) return { no: no, ids: ids, bitti: true, k: e.k || "", t: e.t };
      var hepsi = ids.length && ids.every(function (id) { return goruldu(R, id) || goruldu(R, id + "-V2") || goruldu(R, String(id).replace(/-V2$/i, "")); });
      return { no: no, ids: ids, bitti: !!hepsi, k: hepsi ? "cumle" : "" };
    });
  }

  function hesapla(b, R, kayit, dersler) {
    var gr = Object.keys(b.gruplar), og = 0, go = 0;
    gr.forEach(function (g) {
      var ids = b.gruplar[g];
      if (ids.some(function (id) { return ogrenildi(R, id); })) og++;
      else if (ids.some(function (id) { return goruldu(R, id); })) go++;
    });
    var C = gr.length ? (og + go * 0.5) / gr.length : 0;
    var tk = kayit || {}, yapilan = TURLER.filter(function (t) { return tk[t] && tk[t].t; });
    /* bölüm yüzdesi = biten adımlar / bütün adımlar (tiklerle aynı) */
    var gerekli = dersler ? ADIM_TURLER : MODUL_TURLER, top = gerekli.length + (dersler ? dersler.length : 0);
    var bit = gerekli.filter(function (t) { return tk[t] && tk[t].t; }).length + (dersler ? dersler.filter(function (x) { return x.bitti; }).length : 0);
    var y = top ? Math.round(100 * bit / top) : 0;
    if (y === 100 && bit < top) y = 99;
    var tekrar = Math.round(100 * C); if (tekrar === 100 && og < gr.length) tekrar = 99;
    return { yuzde: y, adim: { yapilan: bit, toplam: top }, tekrar: tekrar, cumle: { ogrenilen: og, goruldu: go, toplam: gr.length }, turler: tk, yapilan: yapilan, tamam: y === 100 };
  }

  function ozet(zorla) {
    if (_ozet && !zorla) return _ozet;
    if (zorla) _ham = null;
    aktarimlar();
    _ozet = Promise.all([dizin(), hamOku(), dersPlani().catch(function () { return {}; })]).then(function (a) {
      var D = a[0], R = a[1], P = a[2] || {}, d = oku(), out = {};
      D.sira.forEach(function (b) {
        var dl = dersDurum(P[b.ad], R, d.b[b.ad]);
        var x = out[b.ad] = hesapla(b, R, d.b[b.ad], dl.length ? dl : null); x.seviye = b.seviye;
        x.dersler = dl;
        x.dersBitti = x.dersler.filter(function (y) { return y.bitti; }).length;
      });
      return out;
    }).catch(function () { _ozet = null; return {}; });
    return _ozet;
  }
  function yuzde(birim) { return ozet().then(function (o) { var x = o[birimAdi(birim)]; return x ? x.yuzde : 0; }); }

  /* Kullanıcı modülü (Modüllerim) yüzdesi: kendi cümleleri + türler */
  function modulOzet(id, ids) {
    return hamOku().then(function (R) {
      var b = { gruplar: {} }; (ids || []).forEach(function (x) { b.gruplar[x] = [x]; });
      return hesapla(b, R, oku().m[id]);
    });
  }

  /* ---------- Dil Harita ekranlarında kendiliğinden kayıt ----------
     ?mod= ile açılan bir çalışma ekranında 5 cevap verilince ya da ekran
     "bitti" deyince o birimin ilgili türü işaretlenir. Dil Yolu ve Konuşkan
     kendi kayıtlarını doğrudan yazar. */
  var SAYFA_TUR = {
    "index-app.html": "kalip", "practice.html": "kalip", "videopractice.html": "kalip", "kelime-ogren.html": "kelime",
    "ders.html": "kalip", "ogren.html": "kalip", "sesli-calis.html": "konusma", "sesdalga.html": "konusma",
    "chatmodul.html": "sohbet", "modul-testi.html": "kontrol", "pv-practice.html": "kalip"
  };
  function sayfam() { var p = (location.pathname.split("/").pop() || "index.html").toLowerCase(); return p || "index.html"; }
  function otomatik() {
    var sayfa = sayfam(), tur = SAYFA_TUR[sayfa];
    if (!tur) return;
    var mod = ""; try { mod = new URLSearchParams(location.search).get("mod") || ""; } catch (e) {}
    var birimF = function () {
      if (mod) return birimAdi(mod);
      /* cümle çalışması (React) — başlıktaki modül adı */
      var t = document.querySelector(".study-title");
      var m = t && /([ABC][12]-M\d+[^·]*)/.exec(t.textContent || "");
      return m ? birimAdi(m[1]) : "";
    };
    var n = 0, ok = 0, islendi = {};
    var kaydetF = function (bitti) {
      var b = birimF(); if (!b) return;
      if (islendi[b]) return;
      if (tur === "kontrol") { if (!(bitti || n >= 8) || (n && ok / n < 0.7)) return; }
      else if (!(n >= 5 || bitti)) return;
      islendi[b] = 1; isle(b, tur, { skor: n ? ok / n * 100 : null, kaynak: sayfa }); aktifYap(b, { tur: tur, kaynak: sayfa });
    };
    global.addEventListener("dh-cevap", function (e) { var x = e.detail || {}; n++; if (x.ok) ok++; kaydetF(false); });
    global.addEventListener("dh-ekran-bitti", function () { kaydetF(true); });
    if (mod) aktifYap(birimAdi(mod), { tur: tur, kaynak: sayfa });
  }

  global.DHIlerleme = {
    TURLER: TURLER, TUR_AD: TUR_AD, ADIM_TURLER: ADIM_TURLER,
    birimAdi: birimAdi, acik: acik, TAKMA: TAKMA, yeniAd: yeniAd, seviyeYaz: seviyeYaz,
    isle: isle, toplu: toplu, dersBitti: dersBitti, dersPlani: dersPlani, DERS_BOY: DERS_BOY, turler: turler, modulTurleri: modulTurleri,
    ozet: ozet, yuzde: yuzde, modulOzet: modulOzet,
    aktif: aktif, aktifYap: aktifYap,
    _oku: oku, _hesapla: hesapla, _dizin: dizin
  };
  try { otomatik(); } catch (e) {}

  /* ---------- Dil Harita modül kartlarına ortak yüzde rozeti (cümle çalışması) ---------- */
  function rozetler() {
    if (!acik() || sayfam() !== "index-app.html") return;
    var st = document.createElement("style");
    st.textContent = ".dh-ortak-rozet{display:block;margin-top:6px;font-size:.78em;font-weight:700;color:#5eead4;line-height:1.2}.dh-ortak-rozet i{display:block;height:4px;border-radius:3px;background:rgba(94,234,212,.18);margin-top:3px;overflow:hidden}.dh-ortak-rozet i b{display:block;height:100%;background:#2dd4bf}";
    (document.head || document.documentElement).appendChild(st);
    var O = null, bekle = null;
    var ciz = function () {
      if (!O) return;
      var l = document.querySelectorAll(".module-tile");
      for (var i = 0; i < l.length; i++) {
        var n = l[i].querySelector(".module-name"); if (!n) continue;
        var x = O[birimAdi(n.textContent)], r = l[i].querySelector(":scope > .dh-ortak-rozet");
        if (!x || (!x.yuzde && !x.dersBitti && !x.tekrar)) { if (r) r.remove(); continue; }
        var yazi = "Bölüm %" + x.yuzde + (x.dersler && x.dersler.length ? " · ders " + x.dersBitti + "/" + x.dersler.length + (x.dersBitti ? " ✓" : "") : "") + " · tekrar %" + x.tekrar;
        if (r && r.getAttribute("data-y") === x.yuzde + "-" + x.dersBitti + "-" + x.tekrar) continue;
        if (!r) { r = document.createElement("span"); r.className = "dh-ortak-rozet"; l[i].appendChild(r); }
        r.setAttribute("data-y", x.yuzde + "-" + x.dersBitti + "-" + x.tekrar);
        r.title = "Bölüm adımları " + x.adim.yapilan + "/" + x.adim.toplam + " · cümle tekrarı %" + x.tekrar + " (" + x.cumle.ogrenilen + "/" + x.cumle.toplam + " öğrenildi)";
        r.innerHTML = yazi + '<i><b style="width:' + x.yuzde + '%"></b></i>';
      }
    };
    var yenile = function () { ozet().then(function (o) { O = o; ciz(); }); };
    new MutationObserver(function () { if (bekle) return; bekle = setTimeout(function () { bekle = null; ciz(); }, 200); })
      .observe(document.documentElement, { childList: true, subtree: true });
    global.addEventListener("dh-ilerleme", function () { setTimeout(yenile, 300); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { _ham = null; _ozet = null; yenile(); } });
    yenile();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { try { rozetler(); } catch (e) {} });
  else { try { rozetler(); } catch (e) {} }
  /* başka sekmede/bulutta değişince özet yenilensin */
  global.addEventListener("storage", function (e) { if (e.key === K) _ozet = null; });
})(window);
