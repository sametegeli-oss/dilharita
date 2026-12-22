/* dilsahne/cekirdek.js — Dil Sahne çekirdeği (9 Aralık 2026)
   ====================================================================
   Dil Sahne, Dil Harita müfredatını "sahne sahne" öğretir: yol haritası (her bölümde
   kısa dersler, 3 derste bir tekrar, okuma ve sahne testi), okuma köşesi, kelime oyunları,
   konuşma senaryoları, Kelimelerim ve profil (puan, seri, kalkan, rozetler).

   Veri katmanı Dil Yolu'nun DY'sidir (dilyolu/veri.js): müfredat, cümle kayıtları, resim, ses,
   konuşma tanıma, tekrar kartları (srs:), yapay zekâ. Ortak kayıtlar:
     • cevaplar dh-olay (DY.cevap … kaynak "dilsahne"), hatalar hata defteri (DY.hata)
     • cümle tekrar kartları srs:<id> (DY.kartNotla), kelime kartları wsrs:<kelime> (DHFSRS)
     • Kelimelerim = Dil Harita'nın kelime listesi (dh-word-study-list-v1, DHWordStudyList)
     • ders bitince ortak ilerleme (DHIlerleme.dersBitti / isle)
   Kendi kaydı yalnız localStorage "dh-dilsahne-v1" (bulutta mergeDilSahne):
     { v, ders:{id:{t,skor,yildiz,n}}, okuma:{id:{t,dk,n}}, oyun:{id:{t,en,n}}, kelime:{}, basari:{id:{t}},
       gun:{YYYY-MM-DD:{p,dk,ok}}, kalkan:{n,t,kul:[gün]}, hedef:{gunPuan}, ayar:{hiz,konus,tr}, setAt, updatedAt }
*/
(function (global) {
  "use strict";
  var DY = global.DY;
  var DS = global.DS = global.DS || {};
  var K = "dh-dilsahne-v1";
  DS.K = K;
  DS.DY = DY;
  var esc = DY.esc;
  DS.esc = esc;
  DS.$ = function (s, k) { return (k || document).querySelector(s); };
  DS.$$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  DS.el = function (h) { var t = document.createElement("template"); t.innerHTML = String(h).trim(); return t.content.firstElementChild; };

  /* ---------------- tarih ---------------- */
  function gunK(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function gunEkle(k, n) { var p = k.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return gunK(d); }
  DS.gunK = gunK; DS.gunEkle = gunEkle;

  /* ---------------- durum ---------------- */
  var VARSAYILAN_AYAR = { hiz: 1, konus: true, tr: true };
  function durum() {
    var d = null; try { d = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {}
    if (!d || typeof d !== "object") d = {};
    d.v = 1;
    ["ders", "okuma", "oyun", "kelime", "basari", "gun"].forEach(function (k) { if (!d[k] || typeof d[k] !== "object") d[k] = {}; });
    d.kalkan = Object.assign({ n: 0, t: 0, kul: [] }, d.kalkan || {});
    d.hedef = Object.assign({ gunPuan: 50 }, d.hedef || {});
    d.ayar = Object.assign({}, VARSAYILAN_AYAR, d.ayar || {});
    return d;
  }
  function kaydet(d, ayarDegisti) {
    d.updatedAt = Date.now(); if (ayarDegisti) d.setAt = d.updatedAt;
    try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {}
    ustCiz();
  }
  DS.durum = durum; DS.kaydet = kaydet;

  /* ---------------- puan / günlük hedef ---------------- */
  function gun(d, k) { k = k || gunK(); var g = d.gun[k] = d.gun[k] || { p: 0, dk: 0, ok: 0 }; return g; }
  DS.puanEkle = function (p, dk) {
    var d = durum(), g = gun(d);
    var once = g.p >= d.hedef.gunPuan;
    g.p += Math.max(0, p | 0); if (dk) g.dk = Math.round(((+g.dk || 0) + dk) * 10) / 10;
    if (p > 0 || dk) g.ok = 1;
    kaydet(d);
    return { gun: g.p, hedef: d.hedef.gunPuan, yeniUlasti: !once && g.p >= d.hedef.gunPuan };
  };
  DS.bugunPuan = function () { var d = durum(); return (d.gun[gunK()] || {}).p || 0; };
  DS.toplamPuan = function () { var d = durum(), t = 0; for (var k in d.gun) if (d.gun.hasOwnProperty(k)) t += +d.gun[k].p || 0; return t; };

  /* ---------------- seri ve kalkan ----------------
     Seri = arka arkaya çalışılan günler (Dil Harita'nın günlük kaydı + Dil Sahne puanı).
     Kalkan: seri 7'nin katına ulaşınca 1 kalkan (en çok 2). Bir gün boş kalırsa kalkan o günü korur. */
  function doluGunler() {
    var s = {};
    try {
      var t = JSON.parse(localStorage.getItem("dh-study-tracker-v1") || "null"), days = (t && t.days) || {};
      for (var k in days) if (days.hasOwnProperty(k)) { var x = days[k]; if (x && (x.lessons > 0 || x.sentences > 0 || x.videos > 0 || x.reviews > 0 || x.minutes > 0)) s[k] = 1; }
    } catch (e) {}
    var d = durum();
    for (var g in d.gun) if (d.gun.hasOwnProperty(g) && (d.gun[g].p > 0 || d.gun[g].ok)) s[g] = 1;
    (d.kalkan.kul || []).forEach(function (g) { s[g] = 2; });
    return s;
  }
  function seriHesap() {
    var s = doluGunler(), k = gunK(), bugun = !!s[k], n = 0;
    if (!bugun) k = gunEkle(k, -1);
    while (s[k] && n < 3650) { n++; k = gunEkle(k, -1); }
    return { n: n, bugun: bugun };
  }
  /* açılışta: dün boşsa ve önceki gün doluysa, kalkan dünü korur */
  function kalkanKontrol() {
    var d = durum(), s = doluGunler(), dun = gunEkle(gunK(), -1), kullan = 0;
    if (d.kalkan.n > 0 && !s[dun]) {
      if (s[gunEkle(dun, -1)]) { d.kalkan.n--; d.kalkan.kul.push(dun); kullan = 1; }
      else if (d.kalkan.n >= 2 && !s[gunEkle(dun, -1)] && s[gunEkle(dun, -2)]) { d.kalkan.n -= 2; d.kalkan.kul.push(gunEkle(dun, -1), dun); kullan = 2; }
      if (kullan) d.kalkan.t = Date.now();
    }
    if (kullan) { d.kalkan.kul = d.kalkan.kul.slice(-60); kaydet(d); setTimeout(function () { DS.toast("Seri kalkanın serini korudu (" + kullan + " gün)."); }, 1200); }
  }
  /* ders bitince: seri 7'nin katıysa kalkan kazan */
  DS.kalkanKazan = function () {
    var r = seriHesap(), d = durum();
    if (r.n > 0 && r.n % 7 === 0 && d.kalkan.sonGun !== gunK() && d.kalkan.n < 2) { d.kalkan.n++; d.kalkan.sonGun = gunK(); d.kalkan.t = Date.now(); kaydet(d); return true; }
    return false;
  };
  DS.seri = seriHesap;
  DS.doluGunler = doluGunler;

  /* ---------------- rütbe ---------------- */
  var RUTBE = [[0, "Seyirci"], [150, "Figüran"], [500, "Yardımcı oyuncu"], [1200, "Oyuncu"], [2500, "Başrol"], [5000, "Yıldız"], [10000, "Efsane"]];
  DS.rutbe = function (p) {
    p = p == null ? DS.toplamPuan() : p; var i = 0; while (i + 1 < RUTBE.length && p >= RUTBE[i + 1][0]) i++;
    var son = i + 1 >= RUTBE.length;
    return { ad: RUTBE[i][1], no: i + 1, alt: RUTBE[i][0], ust: son ? RUTBE[i][0] : RUTBE[i + 1][0], sonraki: son ? "" : RUTBE[i + 1][1], yuzde: son ? 100 : Math.round((p - RUTBE[i][0]) / (RUTBE[i + 1][0] - RUTBE[i][0]) * 100) };
  };

  /* ---------------- toast ---------------- */
  var toastT = null;
  DS.toast = function (m, sure) {
    var t = document.getElementById("dsToast"); if (!t) return;
    t.textContent = m; t.hidden = false; t.classList.remove("cik"); void t.offsetWidth; t.classList.add("gir");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add("cik"); setTimeout(function () { t.hidden = true; t.classList.remove("gir", "cik"); }, 260); }, sure || 2600);
  };

  /* ---------------- seviye ---------------- */
  DS.seviye = function () { return DY.profilSeviye() || "A1"; };

  /* ---------------- sözlük ve Kelimelerim ---------------- */
  var _soz = null;
  DS.sozluk = function () {
    if (_soz) return _soz;
    var wp = global.DHWordPop && global.DHWordPop.analiz && global.DHWordPop.analiz.sozluk;
    _soz = (wp ? Promise.resolve(wp()) : fetch("./data/dictionary.json").then(function (r) { return r.json(); })).then(function (d) { return d || {}; }).catch(function () { _soz = null; return {}; });
    return _soz;
  };
  function anlamTemiz(a) { return String(a || "").replace(/\s*\[[^\]]*\]\s*/g, " ").replace(/\s{2,}/g, " ").trim(); }
  DS.anlamTemiz = anlamTemiz;
  /* sözlükte ilk anlam bazen yan anlam ("worst: yenmek", "web: etrafına ağ çekmek"): ad/sıfat/zarf anlamı varsa o öne alınır */
  function anlamSirala(l) {
    l = (l || []).slice(0, 4); var gor = {}, a = [], b = [];
    l.forEach(function (x) { var t = anlamTemiz(x); if (!t || gor[t] || /[()]/.test(t)) return; gor[t] = 1; (/\[(i|s|zf)\.\]/.test(x) ? a : b).push(t); });
    return a.concat(b);
  }
  DS.anlamSirala = anlamSirala;
  /* bir kelimenin yalın biçimi sözlükte yoksa -s/-es/-ed/-ing atılarak denenir */
  DS.sozlukBul = function (soz, w) {
    w = String(w || "").toLowerCase().replace(/[^a-z' -]/g, "").trim(); if (!w) return null;
    var aday = [w, w.replace(/'s$/, ""), w.replace(/ies$/, "y"), w.replace(/es$/, ""), w.replace(/s$/, ""), w.replace(/ied$/, "y"), w.replace(/ed$/, ""), w.replace(/ed$/, "e"), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/(.)\1ing$/, "$1"), w.replace(/(.)\1ed$/, "$1")];
    for (var i = 0; i < aday.length; i++) if (aday[i] && soz[aday[i]]) return { kelime: aday[i], e: soz[aday[i]] };
    return null;
  };
  DS.anlam = function (w) {
    return DS.sozluk().then(function (soz) {
      var b = DS.sozlukBul(soz, w); if (!b) return "";
      return anlamSirala(b.e.anlamlar).slice(0, 2).join(", ");
    });
  };
  DS.kelimeListe = function () {
    try { if (global.DHWordStudyList) return global.DHWordStudyList.all() || []; } catch (e) {}
    try { var x = JSON.parse(localStorage.getItem("dh-word-study-list-v1") || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; }
  };
  DS.kelimeVar = function (w) { w = String(w || "").toLowerCase(); return DS.kelimeListe().some(function (x) { return x && x.word === w; }); };
  DS.kelimeEkle = function (w, anlam, cumle) {
    w = String(w || "").toLowerCase().trim(); if (!/^[a-z][a-z' -]*$/.test(w)) return Promise.resolve(false);
    return (anlam ? Promise.resolve(anlam) : DS.anlam(w)).then(function (a) {
      var info = { word: w, meaning: a || "", sentence: cumle || "" };
      try {
        if (global.DHWordStudyList) global.DHWordStudyList.add(info);
        else {
          var l = DS.kelimeListe(); if (!l.some(function (x) { return x.word === w; })) { l.push({ word: w, meaning: info.meaning, sentence: info.sentence, createdAt: Date.now(), updatedAt: Date.now() }); localStorage.setItem("dh-word-study-list-v1", JSON.stringify(l)); }
        }
      } catch (e) { return false; }
      var d = durum(); d.kelime[w] = { t: Date.now(), k: "dilsahne" }; kaydet(d);
      basariKontrol();
      return true;
    });
  };
  /* kelime tekrar kartı (wsrs:) — Dil Harita'nın kelime tekrarıyla aynı kayıt */
  DS.kelimeNotla = function (w, ok) {
    var k = "wsrs:" + String(w).toLowerCase();
    return DY.kvOku(k).then(function (eski) {
      var y;
      if (global.DHFSRS) y = global.DHFSRS.notla(eski, ok ? 3 : 1, { hataAralik: 1 });
      else { y = Object.assign({ rep: 0, ef: 2.5, interval: 0, due: 0, last: 0, lapses: 0 }, eski || {}); var n = Date.now(); if (ok) { y.rep++; y.interval = y.rep === 1 ? 1 : y.rep === 2 ? 3 : Math.round(y.interval * y.ef); } else { y.rep = 0; y.interval = 1; y.lapses++; } y.last = n; y.due = n + y.interval * 864e5; }
      return DY.kvYaz(k, y).then(function () { return y; });
    });
  };

  /* İngilizce metni dokunulabilir kelimelere böler (Dil Harita kelime penceresi düz metne dokununca açılır) */
  DS.kelimeli = function (metin) { return esc(metin); };

  /* oyunlar ve okuma için kelime havuzu: Kelimelerim (anlamı olan) + seviyenin sözlük kelimeleri */
  var DUR = { the: 1, a: 1, an: 1, and: 1, or: 1, but: 1, to: 1, of: 1, in: 1, on: 1, at: 1, is: 1, are: 1, am: 1, was: 1, were: 1, be: 1, it: 1, i: 1, you: 1, he: 1, she: 1, we: 1, they: 1, my: 1, your: 1, his: 1, her: 1, our: 1, their: 1, this: 1, that: 1, for: 1, with: 1, do: 1, does: 1, did: 1, not: 1, have: 1, has: 1, had: 1, me: 1, him: 1, them: 1, us: 1, so: 1, if: 1, will: 1, can: 1, would: 1, there: 1, here: 1, what: 1, who: 1 };
  DS.DUR = DUR;
  DS.kelimeHavuzu = function (n, opt) {
    opt = opt || {};
    var sv = opt.seviye || DS.seviye();
    return DS.sozluk().then(function (soz) {
      var out = [], gor = {};
      function ekle(w, a) {
        w = String(w || "").toLowerCase().trim(); if (!w || gor[w] || !/^[a-z]{3,12}$/.test(w) || DUR[w]) return;
        a = anlamTemiz(a); if (!a) return; a = a.split(/[,;]/)[0].trim(); if (!a || a.length > 28) return;
        gor[w] = 1; out.push({ w: w, a: a });
      }
      var kel = DS.kelimeListe().slice().sort(function () { return Math.random() - 0.5; });
      if (!opt.sadeceSeviye) kel.forEach(function (x) { if (out.length < Math.ceil(n / 2)) { var b = DS.sozlukBul(soz, x.word); ekle(x.word, x.meaning || (b && anlamSirala(b.e.anlamlar)[0])); } });
      var ad = []; for (var w in soz) if (soz.hasOwnProperty(w) && soz[w] && soz[w].seviye === sv) ad.push(w);
      if (ad.length < n * 2) for (var w2 in soz) if (soz.hasOwnProperty(w2) && soz[w2] && (+soz[w2].frekans || 0) > 30) ad.push(w2);
      ad = DY.karistir(ad, opt.tohum || Date.now());
      for (var i = 0; i < ad.length && out.length < n; i++) { ekle(ad[i], anlamSirala(soz[ad[i]].anlamlar)[0]); }
      return out.slice(0, n);
    });
  };

  /* ---------------- rozetler ---------------- */
  var ROZET = [
    { id: "ilk-ders", ad: "Perde açıldı", acik: "İlk dersini bitir", sayi: function (s) { return s.ders; }, hedef: 1 },
    { id: "ders10", ad: "Sahne tozu", acik: "10 ders bitir", sayi: function (s) { return s.ders; }, hedef: 10 },
    { id: "ders50", ad: "Repertuvar", acik: "50 ders bitir", sayi: function (s) { return s.ders; }, hedef: 50 },
    { id: "yildiz3", ad: "Kusursuz performans", acik: "Bir dersi 3 yıldızla bitir", sayi: function (s) { return s.yildiz3; }, hedef: 1 },
    { id: "seri3", ad: "Üç gece üst üste", acik: "3 günlük seri", sayi: function (s) { return s.seri; }, hedef: 3 },
    { id: "seri7", ad: "Bir haftalık turne", acik: "7 günlük seri", sayi: function (s) { return s.seri; }, hedef: 7 },
    { id: "seri30", ad: "Sezon boyu", acik: "30 günlük seri", sayi: function (s) { return s.seri; }, hedef: 30 },
    { id: "okur", ad: "Kitap kurdu", acik: "5 metin oku", sayi: function (s) { return s.okuma; }, hedef: 5 },
    { id: "oyun", ad: "Oyun ustası", acik: "10 oyun oyna", sayi: function (s) { return s.oyun; }, hedef: 10 },
    { id: "kelime25", ad: "Söz dağarcığı", acik: "Kelimelerim'e 25 kelime", sayi: function (s) { return s.kelime; }, hedef: 25 },
    { id: "test", ad: "Prömiyer", acik: "Bir sahne testini geç", sayi: function (s) { return s.test; }, hedef: 1 },
    { id: "hedef", ad: "Günlük alkış", acik: "Günlük puan hedefine ulaş", sayi: function (s) { return s.hedefGun; }, hedef: 1 }
  ];
  DS.ROZET = ROZET;
  DS.sayilar = function () {
    var d = durum(), s = { ders: 0, yildiz3: 0, okuma: 0, oyun: 0, test: 0, hedefGun: 0 };
    for (var k in d.ders) if (d.ders.hasOwnProperty(k)) { var x = d.ders[k]; if (/\|ds-t$/.test(k)) { if ((+x.skor || 0) >= 70) s.test++; } else s.ders++; if ((+x.yildiz || 0) >= 3) s.yildiz3++; }
    for (k in d.okuma) if (d.okuma.hasOwnProperty(k)) s.okuma++;
    for (k in d.oyun) if (d.oyun.hasOwnProperty(k)) s.oyun += +d.oyun[k].n || 0;
    for (k in d.gun) if (d.gun.hasOwnProperty(k) && (+d.gun[k].p || 0) >= d.hedef.gunPuan) s.hedefGun++;
    s.kelime = DS.kelimeListe().length; s.seri = seriHesap().n;
    return s;
  };
  function basariKontrol() {
    var d = durum(), s = DS.sayilar(), yeni = [];
    ROZET.forEach(function (r) { if (!d.basari[r.id] && r.sayi(s) >= r.hedef) { d.basari[r.id] = { t: Date.now() }; yeni.push(r); } });
    if (yeni.length) { kaydet(d); setTimeout(function () { DS.toast("Yeni rozet: " + yeni.map(function (r) { return r.ad; }).join(", ")); }, 900); }
    return yeni;
  }
  DS.basariKontrol = basariKontrol;

  /* ---------------- üst çubuk: seri + günlük hedef halkası ---------------- */
  function halka(p, h, boy) {
    boy = boy || 30; var r = boy / 2 - 3, c = 2 * Math.PI * r, o = Math.min(1, h ? p / h : 0);
    return '<svg width="' + boy + '" height="' + boy + '" viewBox="0 0 ' + boy + " " + boy + '" aria-hidden="true"><circle cx="' + boy / 2 + '" cy="' + boy / 2 + '" r="' + r + '" fill="none" stroke="var(--ds-cizgi)" stroke-width="4"/>' +
      '<circle cx="' + boy / 2 + '" cy="' + boy / 2 + '" r="' + r + '" fill="none" stroke="' + (o >= 1 ? "var(--ds-yesil)" : "var(--ds-mor)") + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (c * o).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 ' + boy / 2 + " " + boy / 2 + ')"/></svg>';
  }
  DS.halka = halka;
  var ALEV = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2c1 4 5 5.5 5 10.5A5 5 0 017 12.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9z" fill="#FF8A3D"/></svg>';
  var KALKAN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" fill="#7BC4FF" stroke="#3B8FD9" stroke-width="1.5"/></svg>';
  DS.ALEV = ALEV; DS.KALKAN = KALKAN;
  function ustCiz() {
    var s = document.getElementById("dsSeri"), h = document.getElementById("dsHedef"); if (!s || !h) return;
    var r = seriHesap(), d = durum(), p = (d.gun[gunK()] || {}).p || 0;
    s.innerHTML = ALEV + "<b>" + r.n + "</b>" + (d.kalkan.n ? '<span class="ds-kalkan-say">' + KALKAN + d.kalkan.n + "</span>" : "");
    s.classList.toggle("sonuk", !r.bugun);
    s.setAttribute("aria-label", "Seri " + r.n + " gün" + (d.kalkan.n ? ", " + d.kalkan.n + " kalkan" : ""));
    h.innerHTML = halka(p, d.hedef.gunPuan, 30) + "<span>" + p + "<small>/" + d.hedef.gunPuan + "</small></span>";
    h.setAttribute("aria-label", "Bugün " + p + " puan, hedef " + d.hedef.gunPuan);
  }
  DS.ustCiz = ustCiz;

  /* ---------------- gezinme ---------------- */
  /* v749: Tek Sistem modunda Konuş zaten üst ana sekmede olduğu için Dil Sahne içinde
     Dil Yolu'nun benzersiz Hâkimiyet Haritası (Dil Bilgisi + 3 Kova Cümle) sekmesi görünür;
     Klasik 4 Uygulama modunda eski "Konuş" sekmesi aynen korunur (#harita yine erişilebilir). */
  var TEK_SISTEM = true;
  try { TEK_SISTEM = localStorage.getItem("dh-gecis-mod") !== "uygulama"; } catch (e) {}
  var SEKME = [
    { id: "yol", ad: "Yol", ikon: '<path d="M6 20c0-4 4-4 6-8s6-4 6-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="6" cy="20" r="2" fill="currentColor"/><circle cx="18" cy="4" r="2" fill="currentColor"/>' },
    { id: "oku", ad: "Oku", ikon: '<path d="M4 5h6a3 3 0 013 3v12a2 2 0 00-2-2H4zM20 5h-6a3 3 0 00-3 3v12a2 2 0 012-2h7z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>' },
    { id: "oyun", ad: "Oyunlar", ikon: '<rect x="3" y="7" width="18" height="11" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5v4M6 12.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="17.5" cy="14" r="1.2" fill="currentColor"/>' },
    TEK_SISTEM
      ? { id: "harita", ad: "Harita", ikon: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' }
      : { id: "konus", ad: "Konuş", ikon: '<path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
    { id: "profil", ad: "Profil", ikon: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' }
  ];
  function navCiz() {
    var h = SEKME.map(function (x) { return '<a href="#' + x.id + '" data-git="' + x.id + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + x.ikon + "</svg><span>" + x.ad + "</span></a>"; }).join("");
    DS.$$(".ds-nav,.ds-alt").forEach(function (n) { n.innerHTML = h; });
  }
  var EKRAN = {};
  DS.ekran = function (ad, f) { EKRAN[ad] = f; };
  DS.git = function (h) { if (location.hash === "#" + h) rota(); else location.hash = h; };
  function rota() {
    if (DS.oynaticiAcik && DS.oynaticiAcik()) return;
    var h = decodeURIComponent((location.hash || "#yol").slice(1)) || "yol";
    var p = h.split("/"), ad = p[0];
    if (/^ders$/.test(ad)) { ad = "yol"; try { history.replaceState(null, "", "#yol"); } catch (e) {} }
    if (!EKRAN[ad]) ad = "yol";
    var sek = { kelimeler: "profil", tekrar: "yol" }[ad] || ad;
    DS.$$(".ds-nav a,.ds-alt a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-git") === sek); });
    var ana = document.getElementById("dsAna");
    DY.aktifBeceri(null);
    ana.innerHTML = ""; ana.className = "ds-ana ds-e-" + ad;
    try { EKRAN[ad](ana, p.slice(1).join("/")); } catch (e) { ana.innerHTML = '<div class="ds-bos">Bu ekran açılamadı. Sayfayı yenile.</div>'; try { console.error(e); } catch (x) {} }
    if (!rota.ilk) window.scrollTo(0, 0);
    rota.ilk = false;
    ustCiz();
  }
  rota.ilk = true;
  DS.rota = rota;
  global.addEventListener("hashchange", rota);

  /* üstteki seri ve hedef düğmeleri */
  function ustPanel(tur) {
    var d = durum(), r = seriHesap(), p = (d.gun[gunK()] || {}).p || 0, gunler = doluGunler(), k = gunK(), h = "";
    var hafta = ""; for (var i = 6; i >= 0; i--) { var g = gunEkle(k, -i), dt = new Date(+g.slice(0, 4), +g.slice(5, 7) - 1, +g.slice(8)); hafta += '<span class="' + (gunler[g] === 2 ? "kalkan" : gunler[g] ? "dolu" : "") + (i === 0 ? " bugun" : "") + '"><i>' + "PSÇPCCP".charAt((dt.getDay() + 6) % 7) + "</i>" + (gunler[g] === 2 ? KALKAN : gunler[g] ? ALEV : "") + "</span>"; }
    if (tur === "seri") h = '<h3>' + ALEV + " " + r.n + " günlük seri</h3><p>" + (r.bugun ? "Bugün çalıştın, serin güvende." : "Bugün henüz çalışmadın. Bir ders serini sürdürür.") + '</p><div class="ds-hafta">' + hafta + "</div>" +
      '<p class="ds-kalkan-bilgi">' + KALKAN + " <b>" + d.kalkan.n + " kalkan</b> · Seri her 7 günde bir kalkan kazandırır (en çok 2). Bir gün çalışamazsan kalkan serini korur.</p>";
    else h = "<h3>Günlük hedef</h3><p>Bugün <b>" + p + "</b> puan topladın. Hedefin günde <b>" + d.hedef.gunPuan + "</b> puan.</p>" +
      '<div class="ds-hedef-sec">' + [30, 50, 80, 120].map(function (x) { return '<button type="button" data-hp="' + x + '" aria-pressed="' + (x === d.hedef.gunPuan) + '">' + x + "<small>" + { 30: "Rahat", 50: "Düzenli", 80: "Ciddi", 120: "Yoğun" }[x] + "</small></button>"; }).join("") + "</div>" +
      '<p class="ds-ipucu">Bir ders yaklaşık 60–100, bir oyun 20–40, bir okuma 30–50 puan.</p>';
    acPanel(h, function (kutu) {
      DS.$$("[data-hp]", kutu).forEach(function (b) { b.onclick = function () { var dd = durum(); dd.hedef.gunPuan = +b.getAttribute("data-hp"); kaydet(dd, true); kapatPanel(); DS.toast("Günlük hedef: " + dd.hedef.gunPuan + " puan"); if (/^#?(yol|profil)?$/.test(location.hash.replace("#", ""))) rota(); }; });
    });
  }
  function acPanel(html, kur) {
    kapatPanel();
    var p = DS.el('<div class="ds-panel" role="dialog" aria-modal="true"><div class="ds-panel-ic">' + html + '<button type="button" class="ds-btn ikincil ds-panel-kapat">Kapat</button></div></div>');
    document.body.appendChild(p);
    p.addEventListener("click", function (e) { if (e.target === p || (e.target.closest && e.target.closest(".ds-panel-kapat"))) kapatPanel(); });
    if (kur) kur(p);
    var f = p.querySelector("button"); if (f) f.focus();
  }
  function kapatPanel() { DS.$$(".ds-panel").forEach(function (x) { x.remove(); }); }
  DS.acPanel = acPanel; DS.kapatPanel = kapatPanel;
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") kapatPanel(); });

  /* ---------------- başlangıç ---------------- */
  DS.baslat = function () {
    navCiz();
    document.getElementById("dsSeri").onclick = function () { ustPanel("seri"); };
    document.getElementById("dsHedef").onclick = function () { ustPanel("hedef"); };
    kalkanKontrol(); ustCiz();
    /* ?birim= / ?modul= (uygulama geçişi): o bölüm yol haritasında açılır */
    try {
      var q = new URLSearchParams(location.search), b = q.get("birim"), m = q.get("modul");
      if (b || m) {
        DS.hedefBirim = b ? b : "M:" + m;
        history.replaceState(null, "", location.pathname + "#yol");
        try { if (global.DHIlerleme) global.DHIlerleme.aktifYap(b || "", { modul: m || "", kaynak: "dilsahne" }); } catch (e) {}
      }
    } catch (e) {}
    rota();
    global.addEventListener("dh-cloud-synced", function () { ustCiz(); });
    global.addEventListener("storage", function (e) { if (e.key === K) ustCiz(); });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(DS.baslat, 0); });
  else setTimeout(DS.baslat, 0);
})(window);
