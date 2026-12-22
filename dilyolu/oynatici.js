/* dilyolu/oynatici.js — Dil Yolu ders oynatıcısı
   =====================================================================
   Ders akışı (Busuu'nun kelime ve dilbilgisi derslerinden uyarlandı):
     KALIP DERSİ    her cümle için: tanıt → bağlamda anla (D/Y) → zorlaşarak
                    hatırla (2 şık → önceki kalıp çeldirici → harf dizme
                    ipuçlu → ipuçsuz → kelime sıralama); sonda karışık eşleştirme
     DİLBİLGİSİ     önce örnek (dinle+tamamla, anlam), SONRA kısa kural kartı,
                    sonra "hangisi doğru", boşluk; iki tur; sonda eşleştirme
     KONTROL        karışık 10 soru, ipucu yok
     TEKRAR         zayıf kartlardan hatırlama soruları
   Her cevaptan sonra tam cümle (sesli) + Türkçesi + tek satır "neden".
   İçerik tamamen koddan, veriden üretilir: yapay zekâ çağrısı yok.
   ===================================================================== */
(function (global) {
  "use strict";
  var DY = global.DY; if (!DY || DY.oyna) return;
  var esc = DY.esc;

  /* ---------------- içerik çözümleme ---------------- */
  var DURAK = new Set("a an the i you he she it we they me him her us them my your his its our their this that these those is am are was were be been being do does did have has had will would can could shall should may might must not no yes and or but so if when while to of in on at for with from by as about into than then there here what who whom which why how very too also just".split(" "));
  var SAYI = new Set("one two three four five six seven eight nine ten eleven twelve twenty thirty hundred thousand million first second third once twice".split(" "));
  function tokenlar(en) { return String(en || "").trim().split(/\s+/).filter(Boolean); }
  function sade(t) { return String(t || "").toLowerCase().replace(/[’`]/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, ""); }
  function noktalamaAyir(t) { var m = /^([^A-Za-z0-9']*)(.*?)([^A-Za-z0-9']*)$/.exec(t); return { on: m[1], govde: m[2], son: m[3] }; }

  /* Cümlenin "anahtar" sözcüğü: kalıp/collocation/görsel sorgusunda geçen içerik sözcüğü */
  function anahtar(s, yasak) {
    var t = tokenlar(s.en), ip = (String(s.collocations || "") + " " + String(s.imgQuery || "") + " " + String(s.pattern || "")).toLowerCase();
    var adaylar = [];
    t.forEach(function (tok, i) {
      var g = noktalamaAyir(tok).govde, k = sade(g);
      if (!k || k.length < 3 || DURAK.has(k) || /\d/.test(k) || (yasak && yasak.has(k))) return;
      var puan = k.length / 10;
      if (ip.indexOf(k.slice(0, Math.max(4, k.length - 2))) >= 0) puan += 3;
      if (i === 0) puan -= 0.5;
      if (i > 0 && /^[A-Z]/.test(g)) puan -= 3.5;          /* özel isim (London, Monday) anahtar olmasın */
      if (SAYI.has(k)) puan -= 3;
      adaylar.push({ i: i, kelime: g, k: k, puan: puan });
    });
    adaylar.sort(function (a, b) { return b.puan - a.puan; });
    return adaylar[0] || null;
  }

  /* commonMistake'ten dilbilgisi farkı: doğru parça / yanlış parça / yanlış cümle.
     Yalnız ❌ ile işaretli örnekler (✔️ "bu da olur" örnekleri hata değildir).
     Hizalama: ortak baş + ortak son; olmazsa en ucuz "çapa" (en az 2 sözcük birlikte
     eşleşen ya da hatanın sonuna kadar giden yer). Yanlış cümle doğru cümlenin
     bağlamıyla yeniden kurulur (kesik hata örnekleri de tam cümle olur). */
  function buyuk(x) { x = String(x || ""); return x.charAt(0).toUpperCase() + x.slice(1); }
  function hataFarki(s) {
    var ham = String(s.commonMistake || "");
    if (!/❌|✗|✘/.test(ham) || /✔|✅/.test(ham) || /\s\/\s/.test(ham)) return null;
    var mt = ham.replace(/❌|✗|✘/g, "").replace(/\([^)]*\)/g, "").replace(/\.{3}|…/g, " ").trim();
    if (!mt || mt.length < 3 || /[çğıöşüİ]/.test(mt)) return null;
    var tam = /[.?!]$/.test(mt);
    var e = tokenlar(s.en), m = tokenlar(mt), E = e.map(sade), M = m.map(sade), p = 0;
    while (p < e.length && p < m.length && E[p] === M[p]) p++;
    if (p >= m.length && p >= e.length) return null;
    var q = 0;
    while (q < e.length - p && q < m.length - p && E[e.length - 1 - q] === M[m.length - 1 - q]) q++;
    var dj, dk; /* doğru: e[p:dj], yanlış: m[p:dk], sonrası ortak */
    if (q > 0 && e.length - q - p <= 3 && m.length - q - p <= 3) { dj = e.length - q; dk = m.length - q; }
    else {
      var en = null;
      for (var k = p; k < m.length; k++) for (var j = p; j < e.length; j++) {
        if (!M[k] || M[k] !== E[j]) continue;
        var L = 0; while (k + L < m.length && j + L < e.length && M[k + L] === E[j + L]) L++;
        if (L < 2 && k + L < m.length) continue;
        if (!tam && k + L < m.length) continue;   /* kesik örnekte tek fark olmalı; sonrası da tutmalı */
        var bedel = (k - p) + (j - p);
        if (!en || bedel < en.b) en = { b: bedel, k: k, j: j, L: L };
      }
      if (en) {
        dj = en.j; dk = en.k;
        /* tam cümle olan hata örneğinde çapadan sonrası da tutmuyorsa (ör. sözcük sırası) parça sorusu yapılmaz, yalnız "hangisi doğru" */
        if (tam && !(en.k + en.L === m.length && en.j + en.L === e.length)) return { bas: p, dogru: "", yanlis: "", yanlisCumle: buyuk(m.join(" ")), tamHata: ham, tam: true };
      }
      else if ((tam || e.length - p <= 1) && e.length - p <= 3 && m.length - p <= 3) { dj = e.length; dk = m.length; }
      else return null;
    }
    var dogruP = e.slice(p, dj), yanlisP = m.slice(p, dk);
    if (!dogruP.length && !yanlisP.length) return null;
    if (dogruP.length > 3 || yanlisP.length > 3) return null;
    var yanlisCumle = e.slice(0, p).concat(yanlisP, e.slice(dj)).join(" ");
    yanlisCumle = buyuk(yanlisCumle);
    if (/[.?!]$/.test(s.en) && !/[.?!]$/.test(yanlisCumle)) yanlisCumle += s.en.slice(-1);
    if (sade(yanlisCumle.replace(/\s+/g, "")) === sade(s.en.replace(/\s+/g, ""))) return null;
    return { bas: p, dogru: dogruP.join(" "), yanlis: yanlisP.join(" "), yanlisCumle: yanlisCumle, tamHata: ham };
  }
  DY.anahtar = anahtar; DY.hataFarki = hataFarki;

  /* cümleyi bir parçası boşluk olacak biçimde böl */
  function bosluklu(s, bas, uzunluk) {
    var t = tokenlar(s.en);
    var on = t.slice(0, bas).join(" "), parca = t.slice(bas, bas + uzunluk).join(" "), son = t.slice(bas + uzunluk).join(" ");
    var n = noktalamaAyir(parca);
    return { on: on + (n.on ? " " + n.on : ""), cevap: n.govde, son: (n.son || "") + (son ? " " + son : "") };
  }

  /* ---------------- adım üreticileri ---------------- */
  function tanit(s, a) { return { tur: "tanit", s: s, anahtar: a }; }
  function dy(s, digerleri, r) {
    var dogru = r() < 0.55 || !digerleri.length, d = digerleri[Math.floor(r() * digerleri.length)];
    return { tur: "dy", s: s, ifade: dogru ? s.tr : d.tr, cevap: dogru };
  }
  function boslukKelime(s, a, celdirici, dinle) {
    if (!a) return null;
    var b = bosluklu(s, a.i, 1), sec = [b.cevap];
    if (celdirici && sade(celdirici) !== sade(b.cevap)) sec.push(celdirici);
    if (sec.length < 2) sec.push(benzerBicim(b.cevap));
    return { tur: "bosluk", s: s, on: b.on, son: b.son, cevap: b.cevap, secenek: DY.karistir(sec.filter(Boolean)), dinle: !!dinle };
  }
  function boslukGramer(s, f, dinle) {
    if (!f || !f.dogru || !f.yanlis) return null;
    var t = tokenlar(s.en), n = f.dogru.split(" ").length;
    var on = t.slice(0, f.bas).join(" "), son = t.slice(f.bas + n).join(" ");
    var cevap = f.dogru, yan = f.yanlis;
    var nn = noktalamaAyir(cevap); cevap = nn.govde; son = (nn.son || "") + (son ? " " + son : "");
    var yy = noktalamaAyir(yan).govde;
    if (!yy || !cevap) return null;
    if (sade(yy) === sade(cevap)) return null;
    return { tur: "bosluk", s: s, on: on, son: son, cevap: cevap, secenek: DY.karistir([cevap, yy]), dinle: !!dinle, gramer: true };
  }
  /* basit biçim çeldiricisi: -s/-ed/-ing ekle ya da at */
  function benzerBicim(w) {
    var k = String(w);
    if (/ing$/i.test(k)) return k.replace(/ing$/i, "");
    if (/ed$/i.test(k)) return k.replace(/ed$/i, "ing");
    if (/s$/i.test(k) && k.length > 3) return k.replace(/s$/i, "");
    return k + "s";
  }
  function harf(s, a, ipucu) {
    if (!a) return null;
    var b = bosluklu(s, a.i, 1), w = b.cevap;
    if (!/^[A-Za-z][A-Za-z'-]{2,13}$/.test(w)) return null;
    var bas = ipucu ? w.charAt(0) : "", kalan = w.slice(bas.length);
    var harfler = kalan.split("").filter(function (c) { return /[A-Za-z]/.test(c); });
    return { tur: "harf", s: s, on: b.on, son: b.son, cevap: w, bas: bas, kalan: kalan, karisik: DY.karistir(harfler.map(function (c) { return c.toLowerCase(); })) };
  }
  function sirala(s) {
    var t = tokenlar(s.en.replace(/[.!?]+$/, ""));
    if (t.length < 3) return null;
    var parcalar = t;
    if (t.length > 8) { parcalar = []; var boy = Math.ceil(t.length / 7); for (var i = 0; i < t.length; i += boy) parcalar.push(t.slice(i, i + boy).join(" ")); }
    var k = DY.karistir(parcalar); var deneme = 0;
    while (k.join(" ") === parcalar.join(" ") && deneme++ < 5) k = DY.karistir(parcalar);
    return { tur: "sirala", s: s, parcalar: parcalar, karisik: k, son: (s.en.match(/[.!?]+$/) || [""])[0] };
  }
  function hangisi(s, f, ek) {
    if (!f && !(global.DHCeldirici && global.DHCeldirici.cumleCeldirici)) return null;
    var sec = [s.en];
    if (f && f.yanlisCumle && sade(f.yanlisCumle) !== sade(s.en)) sec.push(f.yanlisCumle);
    if (global.DHCeldirici && global.DHCeldirici.cumleCeldirici) {
      var r = global.DHCeldirici.cumleCeldirici(s, [], { adet: 3, mod: "tanima" });
      if (r && r.liste) {
        r.liste.forEach(function (x) {
          if (sec.length < 3 && !sec.some(function (y) { return sade(y) === sade(x); })) sec.push(x);
        });
      }
    }
    if (sec.length < 2) return null;
    return { tur: "hangisi", s: s, secenek: DY.karistir(sec), cevap: s.en };
  }
  function dinleSec(s, havuz, r) {
    if (global.DHCeldirici && global.DHCeldirici.cumleCeldirici) {
      var cr = global.DHCeldirici.cumleCeldirici(s, havuz, { adet: 2, mod: "dinleme" });
      if (cr && cr.liste && cr.liste.length >= 2) {
        return { tur: "dinle", s: s, secenek: DY.karistir([s.en].concat(cr.liste.slice(0, 2))), cevap: s.en };
      }
    }
    var diger = havuz.filter(function (x) { return x.id !== s.id && x.en !== s.en; });
    diger.sort(function (a, b) { return Math.abs(a.en.length - s.en.length) - Math.abs(b.en.length - s.en.length); });
    var sec = [s.en].concat(diger.slice(0, 6).sort(function () { return r() - 0.5; }).slice(0, 2).map(function (x) { return x.en; }));
    if (sec.length < 2) return null;
    return { tur: "dinle", s: s, secenek: DY.karistir(sec), cevap: s.en };
  }
  function eslestir(liste) {
    var c = liste.slice(0, 4).map(function (s) { return { s: s, en: s.en, tr: s.tr }; });
    if (c.length < 2) return null;
    return { tur: "eslestir", ciftler: c, sol: DY.karistir(c.map(function (x, i) { return i; })), sag: DY.karistir(c.map(function (x, i) { return i; })) };
  }
  function kural(baslik, ornekler, birim) {
    var s0 = ornekler[0] || {};
    var kalip = (ornekler.map(function (s) { return s.pattern; }).filter(function (p) { return p && p !== "-"; })[0]) || "";
    var aciklama = ornekler.map(function (s) { return s.aiExplain; }).filter(Boolean)[0] || "";
    var dikkat = ornekler.map(function (s) { return s.commonMistake; }).filter(function (m) { return m && m !== "-"; })[0] || "";
    return { tur: "kural", baslik: baslik, kalip: kalip, aciklama: aciklama, dikkat: dikkat, ornekler: ornekler.slice(0, 3), birimTr: birim && birim.tr, s: s0 };
  }

  /* KALIP dersi */
  function kalipDersi(ders, kayit) {
    var r = DY.rastgele(ders.id + "|" + (DY.durum().ders[ders.id] ? DY.durum().ders[ders.id].n || 0 : 0));
    var gor = {}, liste = ders.ids.map(function (id) { return kayit.byId[id]; }).filter(function (s) { if (!s) return false; var k = s.en.toLowerCase(); if (gor[k]) return false; gor[k] = 1; return true; });
    var adim = [], onceki = null, yasak = new Set();
    liste.forEach(function (s, i) {
      var a = anahtar(s, yasak); if (a) yasak.add(a.k);
      s.__a = a;
      adim.push(tanit(s, a));
      adim.push(dy(s, liste.filter(function (x) { return x !== s; }), r));
      var g = null, f = hataFarki(s);
      if (i === 0) g = boslukKelime(s, a, liste[1] && liste[1].__a ? liste[1].__a.kelime : (liste[1] && anahtar(liste[1]) || {}).kelime, true);
      else if (i === 1) g = boslukKelime(s, a, onceki && onceki.__a && onceki.__a.kelime);
      else if (i === 2) g = harf(s, a, true);
      else if (i === 3) g = harf(s, a, false) || sirala(s);
      else if (i === 4) g = sirala(s);
      else g = hangisi(s, f) || harf(s, a, false) || sirala(s);
      g = g || boslukKelime(s, a, onceki && onceki.__a && onceki.__a.kelime) || sirala(s);
      if (g) adim.push(g);
      onceki = s;
    });
    var e = eslestir(DY.karistir(liste, ders.id).slice(0, 4)); if (e) adim.push(e);
    return { adimlar: adim, cumleler: liste };
  }

  /* DİLBİLGİSİ dersi */
  function gramerDersi(ders, birim, kayit, secili) {
    var r = DY.rastgele(ders.id + "|" + Date.now());
    var hepsi = secili || kayit.hepsi;
    var farkli = hepsi.map(function (s) { return { s: s, f: hataFarki(s) }; }).filter(function (x) { return x.f; });
    var gruplar = {}, sira = [];
    farkli.forEach(function (x) { var g = x.s.grammar || "—"; if (!gruplar[g]) { gruplar[g] = []; sira.push(g); } gruplar[g].push(x); });
    sira.sort(function (a, b) { return gruplar[b].length - gruplar[a].length; });
    var adim = [], kullanilan = [];
    sira.slice(0, 2).forEach(function (g) {
      var xs = DY.karistir(gruplar[g], ders.id + g).filter(function (x) { return kullanilan.indexOf(x.s) < 0; }).slice(0, 3);
      if (xs.length < 2) return;
      var a = xs[0], b = xs[1], c = xs[2] || xs[0];
      var t1 = boslukGramer(a.s, a.f, true); if (t1) adim.push(t1);
      adim.push(dy(b.s, hepsi.filter(function (s) { return s !== b.s; }), r));
      adim.push(kural(g, xs.map(function (x) { return x.s; }), birim));
      var t2 = hangisi(c.s, c.f); if (t2) adim.push(t2);
      var t3 = boslukGramer(b.s, b.f, false); if (t3) adim.push(t3);
      xs.forEach(function (x) { kullanilan.push(x.s); });
    });
    if (adim.length < 4) {
      /* konu bölümü (hata farkı yok): anahtar kalıplarla örnekten kurala */
      var xs2 = DY.karistir(hepsi, ders.id).slice(0, 5);
      adim = [];
      xs2.slice(0, 2).forEach(function (s, i) { var a = anahtar(s); adim.push(boslukKelime(s, a, (anahtar(xs2[i + 1] || xs2[0]) || {}).kelime, true) || sirala(s)); });
      adim.push(kural(birim.tr || birim.en, xs2.slice(0, 3), birim));
      xs2.slice(2, 5).forEach(function (s) { adim.push(sirala(s) || boslukKelime(s, anahtar(s), null)); });
      adim = adim.filter(Boolean); kullanilan = xs2;
    }
    var e = eslestir(DY.karistir(kullanilan, ders.id).slice(0, 4)); if (e) adim.push(e);
    var son = kullanilan[kullanilan.length - 1]; var sr = son && sirala(son); if (sr) adim.push(sr);
    return { adimlar: adim, cumleler: kullanilan };
  }

  /* KONTROL NOKTASI */
  function kontrol(birim, kayit) {
    var r = DY.rastgele(birim.ad + Date.now());
    var havuz = DY.karistir(kayit.hepsi).slice(0, 10), adim = [];
    var turlar = ["hangisi", "bosluk", "sirala", "dy", "dinle", "harf", "hangisi", "bosluk", "dinle", "sirala"];
    havuz.forEach(function (s, i) {
      var f = hataFarki(s), a = anahtar(s), t = turlar[i % turlar.length], g = null;
      if (t === "hangisi") g = hangisi(s, f);
      else if (t === "bosluk") g = f ? boslukGramer(s, f, false) : boslukKelime(s, a, benzerBicim(a ? a.kelime : ""));
      else if (t === "sirala") g = sirala(s);
      else if (t === "dy") g = dy(s, kayit.hepsi.filter(function (x) { return x !== s; }), r);
      else if (t === "dinle") g = dinleSec(s, kayit.hepsi, r);
      else if (t === "harf") g = harf(s, a, false);
      g = g || sirala(s) || boslukKelime(s, a, null);
      if (g) { g.sinav = true; adim.push(g); }
    });
    return { adimlar: adim, cumleler: havuz };
  }

  /* TEKRAR (zayıf kartlar) */
  function tekrar(liste) {
    var adim = [], r = DY.rastgele(Date.now());
    liste.forEach(function (s, i) {
      var f = hataFarki(s), a = anahtar(s), g = null, t = i % 4;
      if (t === 0) g = f ? boslukGramer(s, f, true) : boslukKelime(s, a, benzerBicim(a ? a.kelime : ""), true);
      else if (t === 1) g = harf(s, a, false);
      else if (t === 2) g = sirala(s);
      else g = hangisi(s, f) || dinleSec(s, liste, r);
      g = g || sirala(s) || boslukKelime(s, a, null);
      if (g) adim.push(g);
    });
    var e = eslestir(DY.karistir(liste).slice(0, 4)); if (e) adim.push(e);
    return { adimlar: adim, cumleler: liste };
  }
  /* KONUŞMA PRATİĞİ: bölümden 6 cümle, sesli söyleme + bir dinleme */
  function konusmaDersi(birim, kayit) {
    var liste = DY.karistir(kayit.hepsi, birim.ad + DY.bugun()).filter(function (s) { return s.en.split(" ").length <= 12; }).slice(0, 6);
    var adim = [];
    liste.forEach(function (s, i) { if (i === 3) { var d = dinleSec(s, kayit.hepsi, DY.rastgele(s.id)); if (d) adim.push(d); } adim.push({ tur: "soyle", s: s }); });
    return { adimlar: adim, cumleler: liste };
  }
  DY.kur = { konusma: konusmaDersi, kalip: kalipDersi, gramer: gramerDersi, kontrol: kontrol, tekrar: tekrar, hatirla: function (s, i) { var a = anahtar(s), f = hataFarki(s); return [harf(s, a, false), sirala(s), hangisi(s, f), boslukKelime(s, a, benzerBicim(a ? a.kelime : ""))].filter(Boolean)[i % 2]; } };

  /* ---------------- oynatıcı arayüzü ---------------- */
  var OVGU = ["Harika!", "Başardın!", "Bravo!", "İşte bu!", "Müthiş!", "İyi iş çıkardın!", "Çok iyi!"];
  var IKON = {
    kapat: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    ses: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    oynat: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    yerimi: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 3h12v18l-6-4-6 4z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>',
    ampul: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0012 3z" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/></svg>',
    mik: '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0012 0M12 17v4M9 21h6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    tik: '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3L17 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    carpi: '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };
  DY.IKON = IKON;

  function sesCubugu(metin, otomatik) {
    return '<div class="oy-ses" data-ses="' + esc(metin) + '"' + (otomatik ? ' data-oto="1"' : "") + '><button type="button" class="oy-ses-oynat" aria-label="Dinle">' + IKON.oynat + '</button><span class="oy-ses-iz"><i></i></span><button type="button" class="oy-ses-hiz" aria-label="Hız">1x</button></div>';
  }
  function resimKutu(s, kucuk) {
    return '<div class="oy-resim' + (kucuk ? " kucuk" : "") + '" data-resim="' + esc(s.id) + '"><div class="oy-resim-bos"><span>' + esc((s.imgQuery || s.topic || "").split(",")[0]) + '</span></div></div>';
  }
  function vurgula(en, kelime) {
    if (!kelime) return esc(en);
    var t = tokenlar(en), bulundu = false;
    return t.map(function (tok) { var n = noktalamaAyir(tok); if (!bulundu && n.govde === kelime) { bulundu = true; return esc(n.on) + "<b>" + esc(n.govde) + "</b>" + esc(n.son); } return esc(tok); }).join(" ");
  }

  var aktif = null;
  function oyna(ayar) {
    return new Promise(function (bitti) {
      var kok = document.getElementById("oynatici");
      if (!kok) { kok = document.createElement("div"); kok.id = "oynatici"; document.body.appendChild(kok); }
      var st = {
        ayar: ayar, adimlar: ayar.adimlar.slice(), i: 0, toplamIlk: ayar.adimlar.filter(sayilir).length, dogru: 0, yanlis: 0,
        bas: Date.now(), hata: {}, tekrarEklenen: {}, bitti: bitti, kilit: false
      };
      aktif = st;
      var tst = document.getElementById("dyToast"); if (tst) tst.hidden = true;
      DY.aktifBeceri(ayar.beceri || null);
      document.documentElement.classList.add("oy-acik");
      kok.hidden = false;
      /* kontrol noktası (sınav) sırasında kelime penceresi açılmasın, cevabı vermesin */
      kok.classList.toggle("no-wordpop", ayar.gecme != null);
      kok.innerHTML =
        '<div class="oy" role="dialog" aria-label="' + esc(ayar.baslik || "Ders") + '">' +
        '<header class="oy-ust"><button type="button" class="oy-kapat" aria-label="Dersten çık">' + IKON.kapat + '</button>' +
        '<div class="oy-bar"><i></i></div><button type="button" class="oy-ipucu" aria-label="Kuralı göster" hidden>' + IKON.ampul + '</button></header>' +
        '<main class="oy-govde"><div class="oy-ic" id="oyIc"></div></main>' +
        '<footer class="oy-alt" id="oyAlt"></footer></div>';
      kok.querySelector(".oy-kapat").onclick = function () { cikisSor(st); };
      kok.querySelector(".oy-ipucu").onclick = function () { var k = st.sonKural; if (k) kuralPenceresi(k); };
      try { history.pushState({ dyOy: 1 }, ""); } catch (e) {}
      st.popstate = function () { if (aktif === st) { try { history.pushState({ dyOy: 1 }, ""); } catch (e) {} if (document.getElementById("dhOgrKatman") && global.DHOgretmeneSor) { DHOgretmeneSor.kapat(); return; } if (global.DHNotDefteri && DHNotDefteri.acik()) { DHNotDefteri.kapat(); return; } cikisSor(st); } };
      global.addEventListener("popstate", st.popstate);
      st.tus = function (e) { if (document.getElementById("dhOgrKatman")) return; if (e.key === "Enter") { var b = document.querySelector("#oyAlt .oy-devam:not([disabled])"); if (b) { e.preventDefault(); b.click(); } } };
      document.addEventListener("keydown", st.tus);
      ciz(st);
    });
  }
  DY.oyna = oyna;
  function sayilir(a) { return a && a.tur !== "tanit" && a.tur !== "kural"; }

  function kapat(st, sonuc) {
    aktif = null; DY.aktifBeceri(null);
    try { speechSynthesis.cancel(); } catch (e) {}
    global.removeEventListener("popstate", st.popstate);
    document.removeEventListener("keydown", st.tus);
    var kok = document.getElementById("oynatici"); if (kok) { kok.hidden = true; kok.innerHTML = ""; }
    document.documentElement.classList.remove("oy-acik");
    try { if (history.state && history.state.dyOy) history.back(); } catch (e) {}
    st.bitti(sonuc);
  }
  function cikisSor(st) {
    if (st.sonEkran) return kapat(st, st.sonuc);
    pencere('<h3>Dersten çıkılsın mı?</h3><p>Bu dersteki ilerlemen kaydedilmeyecek.</p>', [
      { yazi: "Derse devam et", birincil: true },
      { yazi: "Çık", fn: function () { kapat(st, null); } }
    ]);
  }
  function pencere(html, dugmeler) {
    var p = document.createElement("div"); p.className = "dy-pencere";
    p.innerHTML = '<div class="dy-pencere-ic">' + html + '<div class="dy-pencere-dg"></div></div>';
    var dg = p.querySelector(".dy-pencere-dg");
    (dugmeler || [{ yazi: "Tamam", birincil: true }]).forEach(function (d) {
      var b = document.createElement("button"); b.type = "button"; b.className = "dy-btn" + (d.birincil ? " birincil" : " ikincil"); b.textContent = d.yazi;
      b.onclick = function () { p.remove(); if (d.fn) d.fn(); }; dg.appendChild(b);
    });
    p.addEventListener("click", function (e) { if (e.target === p) p.remove(); });
    document.body.appendChild(p); return p;
  }
  DY.pencere = pencere;
  function kuralPenceresi(k) { pencere(kuralHtml(k, true), [{ yazi: "Kapat", birincil: true }]); baglaSes(document.querySelector(".dy-pencere")); }

  function ilerle(st) {
    var n = st.adimlar.length, i = Math.min(st.i, n);
    var bar = document.querySelector("#oynatici .oy-bar i"); if (bar) bar.style.width = Math.round(i / Math.max(1, n) * 100) + "%";
  }

  function ciz(st) {
    ilerle(st);
    if (st.i >= st.adimlar.length) return bitis(st);
    var a = st.adimlar[st.i], ic = document.getElementById("oyIc"), alt = document.getElementById("oyAlt");
    st.kilit = false; st.cevaplandi = false;
    alt.className = "oy-alt"; alt.innerHTML = "";
    ic.className = "oy-ic tur-" + a.tur; ic.scrollTop = 0;
    var gov = document.querySelector("#oynatici .oy-govde"); if (gov) gov.scrollTop = 0;
    var html = "";
    switch (a.tur) {
      case "tanit": html = cizTanit(a); break;
      case "dy": html = cizDY(a); break;
      case "bosluk": html = cizBosluk(a); break;
      case "harf": html = cizHarf(a); break;
      case "sirala": html = cizSirala(a); break;
      case "hangisi": html = cizHangisi(a); break;
      case "dinle": html = cizDinle(a); break;
      case "kural": html = kuralHtml(a); st.sonKural = a; var ip = document.querySelector("#oynatici .oy-ipucu"); if (ip) ip.hidden = false; break;
      case "eslestir": html = cizEslestir(a); break;
      case "soyle": html = cizSoyle(a); break;
    }
    ic.innerHTML = html;
    baglaSes(ic); baglaResim(ic);
    if (global.DHOgretmeneSor) DHOgretmeneSor.isaretle(ic);
    if (a.tur === "tanit" || a.tur === "kural") devamDugmesi(st, alt, "Devam");
    baglaAdim(st, a, ic, alt);
    var oto = ic.querySelector(".oy-ses[data-oto]"); if (oto) setTimeout(function () { sesCal(oto); }, 250);
  }

  function devamDugmesi(st, alt, yazi, pasif) {
    var b = document.createElement("button"); b.type = "button"; b.className = "dy-btn birincil oy-devam"; b.textContent = yazi || "Devam";
    if (pasif) b.disabled = true;
    b.onclick = function () { if (b.disabled) return; if (b.__fn) return b.__fn(); st.i++; ciz(st); };
    var k = document.createElement("div"); k.className = "oy-alt-ic"; k.appendChild(b); alt.appendChild(k);
    return b;
  }

  /* --- çizimler --- */
  function baslik(t) { return '<h2 class="oy-baslik">' + esc(t) + "</h2>"; }
  /* öğretmen açıklaması: Dil Harita · Konuşkan ile ortak (dh-ogretmene-sor.js + ders defteri) */
  function ogretmen(s) { return s && s.en && global.DHOgretmeneSor ? '<div class="oy-ogretmen">' + DHOgretmeneSor.dugme(s.en, s.tr) + "</div>" : ""; }
  function cizTanit(a) {
    var s = a.s, y = DY.durum().yerimi[s.id];
    var cip = [];
    if (s.pattern && s.pattern !== "-" && !/❌|✔|✅/.test(s.pattern)) cip.push('<span class="oy-cip">' + esc(s.pattern) + "</span>");
    if (s.collocations && s.collocations !== "-" && !/❌|✔|✅/.test(s.collocations)) cip.push('<span class="oy-cip ince">' + esc(s.collocations) + "</span>");
    return baslik("Şimdi de yeni bir kalıp gelsin!") +
      '<div class="oy-kart">' + resimKutu(s) +
      '<button type="button" class="oy-yerimi' + (y ? " on" : "") + '" data-yerimi="' + esc(s.id) + '" aria-label="Kaydet">' + IKON.yerimi + "</button>" +
      sesCubugu(s.en, true) +
      '<div class="oy-tanit-metin"><p class="oy-en">' + vurgula(s.en, a.anahtar && a.anahtar.kelime) + '</p><p class="oy-tr">' + esc(s.tr) + "</p>" +
      (s.ipa ? '<p class="oy-ipa">' + esc(s.ipa) + "</p>" : "") +
      (cip.length ? '<div class="oy-cipler">' + cip.join("") + "</div>" : "") + ogretmen(s) + "</div></div>";
  }
  function cizDY(a) {
    return baslik("Doğru mu yoksa yanlış mı?") +
      '<div class="oy-kart">' + resimKutu(a.s, true) + sesCubugu(a.s.en, true) + '<p class="oy-metin">' + esc(a.s.en) + "</p></div>" +
      '<p class="oy-ifade">' + esc(a.ifade) + "</p>" +
      '<div class="oy-ikili"><button type="button" class="oy-sec" data-dy="1">Doğru</button><button type="button" class="oy-sec" data-dy="0">Yanlış</button></div>';
  }
  function cizBosluk(a) {
    return baslik(a.dinle ? "Dinle ve cümleyi tamamla." : "Cümleyi tamamla.") +
      (a.dinle ? '<div class="oy-kart ince">' + resimKutu(a.s, true) + sesCubugu(a.s.en, true) + "</div>" : "") +
      '<p class="oy-cumle">' + esc(a.on) + ' <span class="oy-bosluk" data-bosluk></span> ' + esc(a.son) + "</p>" +
      (a.sinav ? "" : '<p class="oy-ipucu-tr">' + esc(a.s.tr) + "</p>") +
      '<div class="oy-cipler oy-secenek">' + a.secenek.map(function (x) { return '<button type="button" class="oy-parca" data-v="' + esc(x) + '">' + esc(x === "—" ? "(hiçbiri)" : x) + "</button>"; }).join("") + "</div>";
  }
  function cizHarf(a) {
    var kutu = a.kalan.split("").map(function (c) { return /[A-Za-z]/.test(c) ? '<span class="oy-harf-kutu" data-h></span>' : '<span class="oy-harf-sabit">' + esc(c) + "</span>"; }).join("");
    return baslik("Harfleri sırayla seç.") +
      '<div class="oy-kart ince">' + resimKutu(a.s, true) + sesCubugu(a.s.en, false) + "</div>" +
      '<p class="oy-cumle">' + esc(a.on) + ' <span class="oy-harfler' + (a.kalan.length > 7 ? " uzun" : "") + '">' + (a.bas ? '<span class="oy-harf-sabit bas">' + esc(a.bas) + "</span>" : "") + kutu + "</span> " + esc(a.son) + "</p>" +
      '<p class="oy-ipucu-tr">' + esc(a.s.tr) + "</p>" +
      '<div class="oy-cipler oy-taslar">' + a.karisik.map(function (c, i) { return '<button type="button" class="oy-tas" data-i="' + i + '">' + esc(c) + "</button>"; }).join("") + "</div>";
  }
  function cizSirala(a) {
    return baslik("Kelimeleri sıraya koy.") +
      '<p class="oy-ipucu-tr buyuk">' + esc(a.s.tr) + "</p>" +
      '<div class="oy-dizi" data-dizi></div>' +
      '<div class="oy-cipler oy-taslar">' + a.karisik.map(function (c, i) { return '<button type="button" class="oy-parca" data-i="' + i + '">' + esc(c) + "</button>"; }).join("") + "</div>";
  }
  function cizHangisi(a) {
    return baslik("Hangisi doğru?") + (a.sinav ? "" : '<p class="oy-ipucu-tr">' + esc(a.s.tr) + "</p>") +
      '<div class="oy-liste">' + a.secenek.map(function (x) { return '<button type="button" class="oy-secenek-satir" data-v="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + "</div>";
  }
  function cizDinle(a) {
    return baslik("Dinle ve duyduğun cümleyi seç.") +
      '<div class="oy-buyuk-ses"><button type="button" class="oy-buyuk-oynat" data-ses-b="' + esc(a.s.en) + '" aria-label="Dinle">' + IKON.ses + "</button></div>" +
      '<div class="oy-liste">' + a.secenek.map(function (x) { return '<button type="button" class="oy-secenek-satir" data-v="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + "</div>";
  }
  function cizSoyle(a) {
    return baslik("Cümleyi sesli söyle.") +
      '<div class="oy-kart ince">' + resimKutu(a.s, true) + sesCubugu(a.s.en, true) + '<p class="oy-metin buyuk">' + esc(a.s.en) + '</p><p class="oy-tr">' + esc(a.s.tr) + "</p></div>" +
      '<div class="oy-mikrofon"><button type="button" class="oy-mik" data-mik aria-label="Konuş">' + IKON.mik + '</button><p class="oy-mik-durum" data-mikd>' + (DY.dinleVar ? "Dinledikten sonra mikrofona bas ve cümleyi söyle." : "Bu tarayıcıda konuşma tanıma yok. Cümleyi sesli söyleyip “Söyledim”e bas.") + '</p><p class="oy-duyulan" data-duy></p></div>';
  }
  function kuralHtml(k, pencereMi) {
    return (pencereMi ? "<h3>" + esc(k.baslik) + "</h3>" : baslik(k.baslik)) +
      '<div class="oy-kural">' +
      (k.birimTr ? '<p class="oy-kural-konu">' + esc(k.birimTr) + "</p>" : "") +
      (k.kalip ? '<div class="oy-kural-kalip">' + esc(k.kalip) + "</div>" : "") +
      (k.aciklama ? '<p class="oy-kural-ac">' + esc(k.aciklama) + "</p>" : "") +
      '<div class="oy-kural-ornek">' + k.ornekler.map(function (s) { return '<div class="oy-ornek"><button type="button" class="oy-mini-ses" data-ses-b="' + esc(s.en) + '" aria-label="Dinle">' + IKON.ses + '</button><div><p class="oy-en">' + esc(s.en) + '</p><p class="oy-tr">' + esc(s.tr) + "</p></div></div>"; }).join("") + "</div>" +
      (k.dikkat ? '<div class="oy-kural-dikkat"><b>Dikkat:</b> ' + esc(k.dikkat) + "</div>" : "") + "</div>";
  }
  function cizEslestir(a) {
    return baslik("Çiftleri eşleştir.") +
      '<div class="oy-eslestir"><div class="oy-es-kol">' + a.sol.map(function (i) { return '<button type="button" class="oy-es" data-sol="' + i + '">' + esc(a.ciftler[i].en) + "</button>"; }).join("") +
      '</div><div class="oy-es-kol">' + a.sag.map(function (i) { return '<button type="button" class="oy-es" data-sag="' + i + '">' + esc(a.ciftler[i].tr) + "</button>"; }).join("") + "</div></div>";
  }

  /* --- ses ve resim bağlama --- */
  function sesCal(el) {
    var m = el.getAttribute("data-ses"), hiz = +(el.getAttribute("data-hiz") || 1);
    el.classList.add("caliyor");
    var iz = el.querySelector(".oy-ses-iz i"); if (iz) { iz.style.transition = "none"; iz.style.width = "0"; void iz.offsetWidth; iz.style.transition = "width " + Math.max(1.2, m.split(" ").length * 0.38 / hiz) + "s linear"; iz.style.width = "100%"; }
    DY.konus(m, { hiz: hiz }).then(function () { el.classList.remove("caliyor"); });
  }
  function baglaSes(kok) {
    if (!kok) return;
    kok.querySelectorAll(".oy-ses").forEach(function (el) {
      el.querySelector(".oy-ses-oynat").onclick = function () { sesCal(el); };
      el.querySelector(".oy-ses-hiz").onclick = function () { var h = el.getAttribute("data-hiz") === "0.75" ? 1 : 0.75; el.setAttribute("data-hiz", h); this.textContent = h === 1 ? "1x" : "0.75x"; sesCal(el); };
    });
    kok.querySelectorAll("[data-ses-b]").forEach(function (b) { b.onclick = function () { b.classList.add("caliyor"); DY.konus(b.getAttribute("data-ses-b")).then(function () { b.classList.remove("caliyor"); }); }; });
  }
  DY.baglaSes = baglaSes;
  function baglaResim(kok) {
    kok.querySelectorAll("[data-resim]").forEach(function (el) {
      var id = el.getAttribute("data-resim"), s = aktifCumle(id); if (!s) return;
      /* resim 6 sn'de gelmezse boş kutu yer kaplamasın; sonradan gelirse yine gösterilir */
      var bekle = setTimeout(function () { if (!el.classList.contains("hazir")) el.classList.add("yok"); }, 6000);
      DY.resim(s).then(function (r) {
        if (!r || !el.isConnected) { clearTimeout(bekle); el.classList.add("yok"); return; }
        var im = new Image(); im.alt = ""; im.decoding = "async";
        im.onload = function () { clearTimeout(bekle); el.classList.remove("yok"); el.classList.add("hazir"); };
        im.onerror = function () { el.classList.add("yok"); DY.resimBozuk(s); };
        im.src = r.src; el.appendChild(im);
        if (r.kaynak && !el.classList.contains("kucuk")) { var c = document.createElement("small"); c.className = "oy-resim-kaynak"; c.textContent = r.kaynak; el.appendChild(c); }
      });
    });
  }
  function aktifCumle(id) {
    if (!aktif) return null;
    var a = aktif.adimlar; for (var i = 0; i < a.length; i++) { if (a[i].s && a[i].s.id === id) return a[i].s; }
    return null;
  }

  /* --- cevap mantığı --- */
  function baglaAdim(st, a, ic, alt) {
    if (a.tur === "tanit") {
      var y = ic.querySelector("[data-yerimi]");
      if (y) y.onclick = function () { var d = DY.durum(); if (d.yerimi[a.s.id]) delete d.yerimi[a.s.id]; else d.yerimi[a.s.id] = Date.now(); DY.kaydet(d); y.classList.toggle("on"); };
      return;
    }
    if (a.tur === "dy") {
      ic.querySelectorAll("[data-dy]").forEach(function (b) { b.onclick = function () { if (st.kilit) return; var ok = (b.getAttribute("data-dy") === "1") === a.cevap; b.classList.add(ok ? "dogru" : "yanlis"); if (!ok) { var d = ic.querySelector('[data-dy="' + (a.cevap ? 1 : 0) + '"]'); if (d) d.classList.add("dogru"); } sonuc(st, a, ok, ok ? "" : (a.cevap ? "Doğru" : "Yanlış"), { anlam: true }); }; });
      return;
    }
    if (a.tur === "bosluk") {
      var slot = ic.querySelector("[data-bosluk]");
      ic.querySelectorAll(".oy-secenek .oy-parca").forEach(function (b) {
        b.onclick = function () {
          if (st.kilit) return;
          var v = b.getAttribute("data-v"); slot.textContent = v === "—" ? "∅" : v; slot.classList.add("dolu");
          b.classList.add("secildi");
          var ok = sade(v) === sade(a.cevap);
          slot.classList.add(ok ? "dogru" : "yanlis");
          sonuc(st, a, ok, (a.on + " " + (v === "—" ? "" : v) + " " + a.son).replace(/\s+/g, " ").trim());
        };
      });
      return;
    }
    if (a.tur === "harf") {
      var kutular = Array.prototype.slice.call(ic.querySelectorAll("[data-h]")), dolu = [];
      ic.querySelectorAll(".oy-tas").forEach(function (b) {
        b.onclick = function () {
          if (st.kilit || b.disabled) return;
          var k = kutular[dolu.length]; if (!k) return;
          k.textContent = b.textContent; k.classList.add("dolu"); dolu.push(b); b.disabled = true; b.classList.add("bos");
          if (dolu.length === kutular.length) {
            var yazilan = a.bas + a.kalan.split("").map(function (c, i) { return c; }).join("");
            var harfler = dolu.map(function (x) { return x.textContent; }), j = 0;
            yazilan = a.bas + a.kalan.split("").map(function (c) { return /[A-Za-z]/.test(c) ? harfler[j++] : c; }).join("");
            var ok = yazilan.toLowerCase() === a.cevap.toLowerCase();
            kutular.forEach(function (x) { x.classList.add(ok ? "dogru" : "yanlis"); });
            sonuc(st, a, ok, (a.on + " " + yazilan + " " + a.son).replace(/\s+/g, " ").trim());
          }
        };
      });
      ic.querySelector(".oy-harfler").onclick = function (e) {
        if (st.kilit || !dolu.length) return;
        var son = kutular[dolu.length - 1]; if (e.target !== son) return;
        son.textContent = ""; son.classList.remove("dolu"); var b = dolu.pop(); b.disabled = false; b.classList.remove("bos");
      };
      return;
    }
    if (a.tur === "sirala") {
      var dizi = ic.querySelector("[data-dizi]"), secim = [];
      var kontrol = devamDugmesi(st, alt, "Kontrol et", true);
      function guncelle() {
        dizi.innerHTML = secim.map(function (i, n) { return '<button type="button" class="oy-parca dizide" data-n="' + n + '">' + esc(a.karisik[i]) + "</button>"; }).join("");
        dizi.querySelectorAll("[data-n]").forEach(function (b) { b.onclick = function () { if (st.kilit) return; var n = +b.getAttribute("data-n"), i = secim[n]; secim.splice(n, 1); var t = ic.querySelector('.oy-taslar [data-i="' + i + '"]'); if (t) { t.disabled = false; t.classList.remove("bos"); } guncelle(); }; });
        kontrol.disabled = secim.length !== a.karisik.length;
      }
      ic.querySelectorAll(".oy-taslar [data-i]").forEach(function (b) { b.onclick = function () { if (st.kilit || b.disabled) return; secim.push(+b.getAttribute("data-i")); b.disabled = true; b.classList.add("bos"); guncelle(); }; });
      kontrol.__fn = function () {
        var yazilan = secim.map(function (i) { return a.karisik[i]; }).join(" ");
        var ok = sade(yazilan.replace(/\s+/g, "")) === sade(a.parcalar.join(" ").replace(/\s+/g, ""));
        dizi.classList.add(ok ? "dogru" : "yanlis");
        sonuc(st, a, ok, yazilan + a.son);
      };
      return;
    }
    if (a.tur === "hangisi" || a.tur === "dinle") {
      if (a.tur === "dinle") { var bb = ic.querySelector("[data-ses-b]"); setTimeout(function () { if (bb) bb.click(); }, 300); }
      ic.querySelectorAll(".oy-secenek-satir").forEach(function (b) {
        b.onclick = function () {
          if (st.kilit) return; var v = b.getAttribute("data-v"), ok = v === a.cevap;
          b.classList.add(ok ? "dogru" : "yanlis");
          if (!ok) ic.querySelectorAll(".oy-secenek-satir").forEach(function (x) { if (x.getAttribute("data-v") === a.cevap) x.classList.add("dogru"); });
          sonuc(st, a, ok, v, a.tur === "dinle" ? { beceri: "dinleme" } : null);
        };
      });
      return;
    }
    if (a.tur === "soyle") {
      var mik = ic.querySelector("[data-mik]"), drm = ic.querySelector("[data-mikd]"), duy = ic.querySelector("[data-duy]"), metinEl = ic.querySelector(".oy-metin");
      var gec = devamDugmesi(st, alt, DY.dinleVar ? "Şimdi konuşamıyorum" : "Söyledim");
      gec.classList.remove("birincil"); gec.classList.add("ikincil");
      gec.__fn = function () { if (DY.dinleVar) { st.i++; ciz(st); } else soyleKaydet(st, a, true); };
      var durdur = null, dinliyor = false;
      var dinle = function () {
        if (st.kilit || dinliyor) return;
        try { speechSynthesis.cancel(); } catch (e) {}
        dinliyor = true; mik.classList.add("dinliyor"); drm.textContent = "Dinliyorum… Bitince tekrar bas."; duy.textContent = "";
        DY.dinle({ ara: function (t) { duy.textContent = t; }, dur: function (f) { durdur = f; } }).then(function (r) {
          dinliyor = false; mik.classList.remove("dinliyor");
          if (aktif !== st || st.adimlar[st.i] !== a) return;
          if (!r.metin) { drm.textContent = "Ses duyamadım. Mikrofona basıp tekrar dene."; return; }
          var f = DY.telaffuzFarki(a.s.en, [r.metin].concat(r.alt || []));
          a.deneme = (a.deneme || 0) + 1;
          if (a.puan == null || f.puan > a.puan) { a.puan = f.puan; a.enIyiMetin = f.duyulan; }
          metinEl.innerHTML = f.kelimeler.map(function (k) { return '<span class="oy-tk ' + (k.ok ? "iyi" : "kotu") + '"' + (k.ok ? "" : ' data-tk="' + esc(k.temiz) + '" role="button" tabindex="0" title="Dinle"') + ">" + esc(k.w) + "</span>"; }).join(" ");
          metinEl.querySelectorAll("[data-tk]").forEach(function (x) { x.onclick = function () { DY.konus(x.getAttribute("data-tk"), { hiz: 0.7 }); }; });
          duy.textContent = "Duyduğum: “" + f.duyulan + "”";
          drm.textContent = "Tekrar denemek için mikrofona bas.";
          soyleGeriBildirim(st, a, f, dinle);
        }).catch(function (e) {
          dinliyor = false; mik.classList.remove("dinliyor");
          drm.textContent = e && e.code === "not-allowed" ? "Mikrofon izni verilmedi. Tarayıcı ayarlarından izin ver ya da “Şimdi konuşamıyorum”a bas." : "Mikrofon başlatılamadı. Tekrar dene.";
        });
      };
      mik.onclick = function () {
        if (st.kilit) return;
        if (!DY.dinleVar) { gec.__fn(); return; }
        if (dinliyor) { if (durdur) durdur(); return; }
        dinle();
      };
      return;
    }
    if (a.tur === "eslestir") {
      var secSol = null, kalan = a.ciftler.length, hataVar = false;
      ic.querySelectorAll("[data-sol]").forEach(function (b) { b.onclick = function () { if (b.disabled || st.kilit) return; ic.querySelectorAll("[data-sol]").forEach(function (x) { x.classList.remove("secili"); }); b.classList.add("secili"); secSol = b; DY.konus(a.ciftler[+b.getAttribute("data-sol")].en); }; });
      ic.querySelectorAll("[data-sag]").forEach(function (b) {
        b.onclick = function () {
          if (b.disabled || st.kilit || !secSol) return;
          var i = +secSol.getAttribute("data-sol"), j = +b.getAttribute("data-sag");
          if (i === j) {
            secSol.classList.remove("secili"); secSol.classList.add("eslesti"); b.classList.add("eslesti"); secSol.disabled = true; b.disabled = true; secSol = null;
            if (--kalan === 0) sonuc(st, a, !hataVar, "", { eslestirme: true });
          } else {
            hataVar = true; b.classList.add("salla"); secSol.classList.add("salla");
            var sl = secSol; setTimeout(function () { b.classList.remove("salla"); sl.classList.remove("salla"); }, 450);
            hataSay(st, a.ciftler[i].s);
          }
        };
      });
    }
  }

  function hataSay(st, s) { if (!s) return; st.hata[s.id] = (st.hata[s.id] || 0) + 1; }

  function sonuc(st, a, ok, yazilan, ek) {
    if (st.kilit) return; st.kilit = true; ek = ek || {};
    var ilk = !a.__tekrar;
    if (sayilir(a) && ilk) { if (ok) st.dogru++; else st.yanlis++; }
    if (!ok && a.s) hataSay(st, a.s);
    var beceri = ek.beceri || st.ayar.beceri || "kelime";
    if (a.s && !ek.eslestirme) {
      DY.cevap(ok, ek.anlam ? "okuma" : beceri, { hedef: a.s.en, cevap: yazilan || "", konular: a.s.grammar ? [a.s.grammar] : [] });
      if (!ok && !ek.anlam && !ek.soyle && yazilan && st.ayar.hataKaydet !== false) DY.hata(a.s, yazilan);
    }
    /* yanlış bilinen kalıp ders sonunda başka biçimde bir kez daha sorulur (sınavda değil) */
    if (!ok && a.s && !a.sinav && !ek.soyle && !st.tekrarEklenen[a.s.id] && st.ayar.tekrarla !== false) {
      st.tekrarEklenen[a.s.id] = 1;
      var yeni = DY.kur.hatirla(a.s, st.i + 1); if (yeni && yeni.tur !== a.tur) { yeni.__tekrar = true; st.adimlar.push(yeni); }
    }
    geriBildirim(st, a, ok, ek);
  }

  /* Konuşma adımı: her denemeden sonra sonuç gösterilir ama adım kilitlenmez;
     "Tekrar dene" ile yeniden söylenir. İlerlemeye yalnız en iyi deneme yazılır (Devam'da). */
  function soyleGeriBildirim(st, a, f, dinle) {
    var alt = document.getElementById("oyAlt"), ok = f.puan >= 70, iyi = a.puan >= 70;
    alt.className = "oy-alt acik " + (ok ? "dogru" : "yanlis");
    var not = DY.telaffuzNotu(f);
    var baslikYazi = ok ? (f.puan >= 90 ? OVGU[Math.floor(Math.random() * OVGU.length)] : "Anlaşıldı") : "Biraz daha";
    var satir = "Anlaşılma %" + f.puan + (a.deneme > 1 ? " · en iyi denemen %" + a.puan : "") + ".";
    var kirmizi = f.kelimeler.some(function (k) { return !k.ok; });
    alt.innerHTML = '<div class="oy-gb"><div class="oy-gb-baslik">' + (ok ? IKON.tik : IKON.carpi) + "<b>" + esc(baslikYazi) + "</b></div>" +
      '<p class="oy-gb-neden">' + esc(satir) + (not ? " " + esc(not) : "") + (kirmizi ? " Kırmızı kelimelere dokunup yavaş dinleyebilirsin." : "") + "</p></div>";
    var k = document.createElement("div"); k.className = "oy-alt-ic";
    var t = document.createElement("button"); t.type = "button"; t.className = "dy-btn ikincil oy-tekrar-dene"; t.textContent = "Tekrar dene";
    t.onclick = function () { alt.className = "oy-alt"; alt.innerHTML = ""; var d = devamDugmesi(st, alt, iyi ? "Devam" : "Geç"); d.__fn = function () { soyleKaydet(st, a); }; if (!iyi) { d.classList.remove("birincil"); d.classList.add("ikincil"); } dinle(); };
    k.appendChild(t); alt.appendChild(k);
    var d = devamDugmesi(st, alt, "Devam"); d.__fn = function () { soyleKaydet(st, a); };
    alt.lastChild.remove(); k.appendChild(d);
    if (!ok) setTimeout(function () { if (aktif === st && st.adimlar[st.i] === a && !st.kilit) DY.konus(a.s.en); }, 250);
  }
  function soyleKaydet(st, a, soylendi) {
    if (st.kilit) return; st.kilit = true;
    var ok = soylendi ? true : (a.puan || 0) >= 70;
    if (sayilir(a) && !a.__tekrar) { if (ok) st.dogru++; else st.yanlis++; }
    if (!ok && a.s) hataSay(st, a.s);
    if (a.s) DY.cevap(ok, "konusma", { hedef: a.s.en, cevap: soylendi ? a.s.en : (a.enIyiMetin || ""), konular: a.s.grammar ? [a.s.grammar] : [] });
    st.i++; ciz(st);
  }

  function geriBildirim(st, a, ok, ek) {
    var alt = document.getElementById("oyAlt");
    alt.className = "oy-alt acik " + (ok ? "dogru" : "yanlis");
    var s = a.s, neden = "";
    if (ek.soyle) neden = a.puan != null ? (ok ? "Telaffuzun anlaşıldı (%" + a.puan + ")." : "Anlaşılma %" + a.puan + ". Dinleyip bir kez daha dene; sonra devam edebilirsin.") : "";
    else if (s) {
      if (!ok && a.tur === "hangisi" || (!ok && a.gramer)) neden = s.commonMistake && s.commonMistake !== "-" ? "Sık yapılan hata: " + s.commonMistake : (s.aiExplain || "");
      else neden = s.aiExplain || "";
    }
    var baslikYazi = ok ? OVGU[Math.floor(Math.random() * OVGU.length)] : (a.tur === "dy" ? "Doğru cevap: " + (a.cevap ? "Doğru" : "Yanlış") : "Doğru cevap");
    var govde = "";
    if (s && !ek.eslestirme) govde = '<div class="oy-gb-cumle"><button type="button" class="oy-mini-ses" data-ses-b="' + esc(s.en) + '" aria-label="Dinle">' + IKON.ses + '</button><div><p class="oy-en">' + esc(s.en) + '</p><p class="oy-tr">' + esc(s.tr) + "</p></div></div>";
    if (ek.eslestirme) neden = ok ? "Bütün çiftleri ilk denemede eşleştirdin." : "Karıştırdığın cümleler ders sonunda tekrar listene eklendi.";
    alt.innerHTML = '<div class="oy-gb"><div class="oy-gb-baslik">' + (ok ? IKON.tik : IKON.carpi) + "<b>" + esc(baslikYazi) + "</b></div>" + govde + (neden ? '<p class="oy-gb-neden">' + esc(neden) + "</p>" : "") + (s && !ek.eslestirme ? ogretmen(s) : "") + "</div>";
    baglaSes(alt);
    if (global.DHOgretmeneSor) DHOgretmeneSor.isaretle(alt);
    devamDugmesi(st, alt, "Devam");
    if (s && !ek.eslestirme && !ok) setTimeout(function () { if (st.kilit && aktif === st) DY.konus(s.en); }, 200);
  }

  /* --- bitiş ekranı --- */
  function bitis(st) {
    st.sonEkran = true;
    var ayar = st.ayar, sure = Date.now() - st.bas;
    var toplam = st.dogru + st.yanlis, skor = toplam ? Math.round(st.dogru / toplam * 100) : 100;
    var cumleler = (ayar.cumleler || []).map(function (s) { return { s: s, hata: st.hata[s.id] || 0 }; });
    st.sonuc = { skor: skor, dogru: st.dogru, toplam: toplam, sureMs: sure, cumleler: cumleler };
    var ic = document.getElementById("oyIc"), alt = document.getElementById("oyAlt");
    var bar = document.querySelector("#oynatici .oy-bar i"); if (bar) bar.style.width = "100%";
    var ad = DY.ad();
    var dk = Math.floor(sure / 60000), sn = Math.round(sure / 1000) % 60;
    var gecti = ayar.gecme == null || skor >= ayar.gecme;
    ic.className = "oy-ic tur-bitis";
    ic.innerHTML =
      '<div class="oy-bitis">' + bitisResmi(gecti) +
      "<h2>" + (gecti ? "Bravo" + (ad ? " " + esc(ad) : "") + "!" : "Az kaldı" + (ad ? ", " + esc(ad) : "") + "!") + "</h2>" +
      (ayar.altBaslik ? '<p class="oy-bitis-alt">' + esc(ayar.altBaslik(st.sonuc, gecti)) + "</p>" : "") +
      '<div class="oy-bitis-kutular"><div><span>Skor</span><b>%' + skor + ' <i class="dy-guc g' + (skor >= 85 ? 3 : skor >= 60 ? 2 : 1) + '"><u></u><u></u><u></u></i></b></div><div><span>Süre</span><b>' + dk + ":" + String(sn).padStart(2, "0") + "</b></div>" +
      (ayar.yildiz ? '<div><span>Doğru</span><b>' + st.dogru + "/" + toplam + "</b></div>" : "") + "</div>" +
      (cumleler.length && ayar.listeGoster !== false ?
        '<div class="oy-bitis-liste"><div class="oy-bitis-liste-b"><span>TEKRAR LİSTENE EKLENDİ</span><b>+' + cumleler.length + "</b></div>" +
        cumleler.map(function (c) { return '<div class="oy-bitis-satir"><button type="button" class="oy-mini-ses" data-ses-b="' + esc(c.s.en) + '">' + IKON.ses + '</button><div><p class="oy-en">' + esc(c.s.en) + '</p><p class="oy-tr">' + esc(c.s.tr) + "</p></div>" + (c.hata ? '<span class="oy-bitis-hata" title="Bu derste yanlış">' + c.hata + "×</span>" : '<span class="oy-bitis-ok">✓</span>') + "</div>"; }).join("") + "</div>" : "") +
      "</div>";
    baglaSes(ic);
    alt.className = "oy-alt"; alt.innerHTML = "";
    var b = devamDugmesi(st, alt, "Devam");
    b.__fn = function () { kapat(st, st.sonuc); };
    try { if (gecti && global.StudyTracker && global.StudyTracker.recordActivity) global.StudyTracker.recordActivity("lesson", 1, { source: "dilyolu" }); } catch (e) {}
  }
  function bitisResmi(gecti) {
    return '<svg class="oy-bitis-resim" viewBox="0 0 220 150" aria-hidden="true">' +
      '<ellipse cx="110" cy="132" rx="96" ry="12" fill="var(--dh-marka-zemin)"/>' +
      '<path d="M18 128 C60 120 70 92 110 92 S160 64 200 40" stroke="var(--dh-marka)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="2 18"/>' +
      '<path d="M18 128 C60 120 70 92 110 92 S160 64 200 40" stroke="var(--dh-marka)" stroke-width="4" fill="none" stroke-linecap="round" opacity=".35"/>' +
      '<line x1="196" y1="44" x2="196" y2="8" stroke="var(--dh-text-2)" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M197 9 L222 17 L197 26 Z" fill="' + (gecti ? "var(--dh-seri)" : "var(--dh-text-3)") + '"/>' +
      '<g fill="#F5B82E"><path d="M60 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M150 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M92 54l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" opacity=".7"/></g>' +
      '<circle cx="110" cy="92" r="9" fill="var(--dh-marka)"/><circle cx="110" cy="92" r="4" fill="#fff"/></svg>';
  }
})(window);
