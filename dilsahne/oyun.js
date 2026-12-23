/* dilsahne/oyun.js — Kelime oyunları (9 Aralık 2026)
   --------------------------------------------------------------------
   Hafıza (kart çevir, İngilizce–Türkçe eşini bul) · Kelime avı (harf tablosunda gizli kelimeler)
   Eşleştir (iki sütun, hızlı eşleştirme, 3 tur) · Düello (rakibe karşı 10 soru, süreli)
   Kelimeler: seviyenin sözlük kelimeleri ya da Kelimelerim. Kelimelerim'deki kelimeler oyunda
   doğru/yanlış bilinince kelime tekrar kartı (wsrs:) güncellenir; seviye kelimeleri tekrar listesine
   kendiliğinden eklenmez (liste şişmesin). */
(function (global) {
  "use strict";
  var DS = global.DS, DY = global.DY, esc = DS.esc, $ = DS.$, $$ = DS.$$;
  var OYUNLAR = [
    { id: "baglam", ad: "Bağlamda Tamamla", acik: "Gerçek cümlede eksik kelimeyi/eşdizimi bağlamdan yakala (en yüksek kalıcılık).", renk: "#0F7A5A" },
    { id: "esle", ad: "Eşleştir", acik: "İki sütunu hızla eşleştir, 3 tur.", renk: "#22B07D" },
    { id: "hafiza", ad: "Hafıza", acik: "Kartları çevir, İngilizce kelimeyle Türkçesini eşleştir.", renk: "#7C5CFF" },
    { id: "duello", ad: "Düello", acik: "Rakibine karşı 10 soru, süre sınırlı.", renk: "#E2457A" },
    { id: "av", ad: "Kelime avı", acik: "Harf tablosunda gizlenen kelimeleri bul.", renk: "#FF8A3D" }
  ];
  var KAYNAK_K = "ds-oyun-kaynak";
  function kaynak() { try { return sessionStorage.getItem(KAYNAK_K) || "seviye"; } catch (e) { return "seviye"; } }

  DS.ekran("oyun", function (ana, arg) {
    if (arg) return oyunAc(ana, arg);
    var d = DS.durum(), kl = DS.kelimeListe().length, kay = kaynak();
    ana.innerHTML = '<section class="ds-sayfa"><h1>Oyunlar</h1><p class="ds-alt-baslik">Kelimeleri oynayarak pekiştir. Her oyun puan kazandırır.</p>' +
      '<div class="ds-sekmeler" role="tablist" aria-label="Kelime kaynağı"><button type="button" role="tab" data-k="seviye" aria-selected="' + (kay === "seviye") + '">Seviyemin kelimeleri (' + esc(DS.seviye()) + ")</button>" +
      '<button type="button" role="tab" data-k="benim" aria-selected="' + (kay === "benim") + '"' + (kl < 6 ? " disabled title=\"En az 6 kelime gerekiyor\"" : "") + ">Kelimelerim (" + kl + ")</button></div>" +
      '<div class="ds-oyunlar">' +
        '<a class="ds-oyun-k" href="./pedagoji-studyo.html#fiiller" style="--r:#ea580c"><span class="ds-oyun-ikon">🎬</span><b>1.180+ Hareketli Fiil &amp; Quiz</b><small>300+ hareket fiili + 881 öbek fiil canlı animasyon, Edat Birleştirici ve Hareketi Tahmin Et</small><em>Yeni · Görsel Atlas</em></a>' +
        '<a class="ds-oyun-k" href="./pedagoji-studyo.html#sahne-canli" style="--r:#4f46e5"><span class="ds-oyun-ikon">🎭</span><b>Canlı Eylem Odası (+ Sesli Komut)</b><small>Komut ver, karakter hareket etsin; Present Continuous → Perfect → Past dönüşümünü izle</small><em>Yeni · Simülatör</em></a>' +
        '<a class="ds-oyun-k" href="./pedagoji-studyo.html#oyunlar" style="--r:#0284c7"><span class="ds-oyun-ikon">🕹️</span><b>Yol Tarifi · Mutfak · Karşılaştırma</b><small>Şehir haritasında yön bul, mutfakta İngilizce tarifle pişir, sürgüyle karşılaştır</small><em>Yeni · 3 Görsel Oyun</em></a>' +
        '<a class="ds-oyun-k" href="./pedagoji-studyo.html#derinlik" style="--r:#0F7A5A"><span class="ds-oyun-ikon"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 3v18M12 8l6-3M12 13l-6-3M12 16l6-3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span><b>Kelime Ailesi, Eşdizim &amp; Resmiyet</b><small>Morphology (fiil/isim/sıfat/zarf), make/do eşdizimleri ve Günlük↔Resmi ton ölçeği</small><em>Derinlik Stüdyosu</em></a>' + OYUNLAR.map(function (o) {
        var r = d.oyun[o.id] || {};
        return '<a class="ds-oyun-k" href="#oyun/' + o.id + '" style="--r:' + o.renk + '"><span class="ds-oyun-ikon">' + oyunIkon(o.id) + "</span><b>" + esc(o.ad) + "</b><small>" + esc(o.acik) + "</small>" +
          '<em>' + (r.n ? "En iyi: " + (r.en || 0) + " · " + r.n + " kez" : "Hiç oynanmadı") + "</em></a>";
      }).join("") + "</div></section>";
    $$("[data-k]", ana).forEach(function (b) { b.onclick = function () { try { sessionStorage.setItem(KAYNAK_K, b.getAttribute("data-k")); } catch (e) {} DS.rota(); }; });
  });
  function oyunIkon(id) {
    var p = {
      baglam: '<path d="M4 6h16M4 12h6m4 0h6M4 18h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
      hafiza: '<rect x="3" y="4" width="8" height="10" rx="2" fill="currentColor" opacity=".55"/><rect x="13" y="10" width="8" height="10" rx="2" fill="currentColor"/>',
      av: '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
      esle: '<path d="M4 7h6M4 17h6M14 7h6M14 17h6M10 7l4 10M10 17l4-10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      duello: '<path d="M5 19l9-9M14 5h5v5M19 19l-9-9M10 5H5v5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    }[id];
    return '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">' + p + "</svg>";
  }

  /* kelime havuzu (kaynağa göre) */
  function kelimeler(n, maxUzun) {
    var f = function (l) { return l.filter(function (x) { return !maxUzun || x.w.length <= maxUzun; }); };
    if (kaynak() === "benim") {
      return DS.sozluk().then(function (soz) {
        var l = DS.kelimeListe().map(function (x) {
          var w = String(x.word || "").toLowerCase(), a = DS.anlamTemiz(x.meaning || "");
          if (!a) { var b = DS.sozlukBul(soz, w); a = b ? (DS.anlamSirala(b.e.anlamlar)[0] || "") : ""; }
          return { w: w, a: a.split(/[,;]/)[0].trim(), benim: true };
        }).filter(function (x) { return /^[a-z]{2,14}$/.test(x.w) && x.a && x.a.length <= 30; });
        l = f(DY.karistir(l, Date.now()));
        if (l.length >= n) return l.slice(0, n);
        return DS.kelimeHavuzu(n * 2, { sadeceSeviye: true }).then(function (e) { return l.concat(f(e)).slice(0, n); });
      });
    }
    return DS.kelimeHavuzu(n * 2, { sadeceSeviye: true }).then(function (l) { return f(l).slice(0, n); });
  }
  function benzersizAnlam(l) { var g = {}; return l.filter(function (x) { var k = x.a.toLowerCase(); if (g[k]) return false; g[k] = 1; return true; }); }

  function kabuk(ana, o, bilgi) {
    ana.innerHTML = '<section class="ds-oyun"><div class="ds-ok-ust"><a class="ds-geri-l" href="#oyun" aria-label="Oyunlara dön"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
      "<div><h1>" + esc(o.ad) + '</h1><p class="ds-ipucu">' + esc(bilgi) + '</p></div><span class="ds-oyun-skor" id="dsSkor"></span></div><div id="dsOyunAlan" class="ds-oyun-alan"><div class="ds-yukle">Kelimeler hazırlanıyor…</div></div></section>';
    return document.getElementById("dsOyunAlan");
  }
  function bitir(id, skor, ozet, oynananlar) {
    var d = DS.durum(), r = d.oyun[id] || {}, rekor = skor > (+r.en || 0);
    d.oyun[id] = { t: Date.now(), en: Math.max(+r.en || 0, skor), n: (+r.n || 0) + 1 }; DS.kaydet(d);
    var puan = Math.max(10, Math.min(40, Math.round(skor / 3))), hp = DS.puanEkle(puan, 0);
    (oynananlar || []).forEach(function (x) { if (x.benim) DS.kelimeNotla(x.w, x.ok !== false).catch(function () {}); });
    DS.basariKontrol(); DY.aktifBeceri(null);
    var al = document.getElementById("dsOyunAlan"); if (!al) return;
    al.innerHTML = '<div class="ds-sonuc kucuk"><h2>' + esc(ozet) + "</h2>" + (rekor && r.n ? '<p class="ds-rekor">Yeni rekor!</p>' : "") +
      '<div class="ds-istat"><div><b>' + skor + "</b><span>oyun puanı</span></div><div><b>+" + puan + "</b><span>günlük puan</span></div><div><b>" + hp.gun + "/" + hp.hedef + "</b><span>bugün</span></div></div>" +
      '<div class="ds-sonuc-btn"><button type="button" class="ds-btn genis" id="dsTekrarOyna">Tekrar oyna</button><a class="ds-btn genis ikincil" href="#oyun">Oyunlara dön</a></div></div>';
    $("#dsTekrarOyna").onclick = function () { DS.rota(); };
    $("#dsTekrarOyna").focus();
  }
  function oyunAc(ana, id) {
    var o = OYUNLAR.filter(function (x) { return x.id === id; })[0]; if (!o) return DS.git("oyun");
    DY.aktifBeceri("kelime");
    ({ baglam: baglam, hafiza: hafiza, av: av, esle: esle, duello: duello })[id](ana, o);
  }

  /* ---------------- Bağlamda Tamamla (v746 — Yüksek Kalıcılık SLA Oyunu) ---------------- */
  function baglam(ana, o) {
    var al = kabuk(ana, o, "Seviyendeki gerçek cümlelerde eksik kelimeyi bağlamdan seç. Dinle ve pekiştir.");
    var sv = DS.seviye();
    var DUR = new Set("a an the i you he she it we they my your his her our their this that these those is am are was were be been do does did have has had to of in on at for with from by and or but so if".split(" "));
    DY.mufredat().then(function (mf) {
      var list = (mf.seviyeler[sv] || mf.seviyeler.B1 || []).slice();
      if (!list.length) throw 0;
      var seciliBirim = DY.karistir(list, Date.now()).slice(0, 2);
      return Promise.all(seciliBirim.map(function (b) { return DY.birimKayitlari(b); }));
    }).then(function (ks) {
      var hepsi = []; ks.forEach(function (k) { hepsi = hepsi.concat((k && k.hepsi) || []); });
      var sorular = [], kelimeHavuz = [];
      hepsi.forEach(function (s) {
        if (!s || !s.en) return;
        s.en.split(/\s+/).forEach(function (w) {
          var c = w.replace(/[^A-Za-z']/g, "");
          if (c.length >= 4 && !DUR.has(c.toLowerCase()) && kelimeHavuz.indexOf(c) < 0) kelimeHavuz.push(c);
        });
      });
      DY.karistir(hepsi, Date.now()).forEach(function (s) {
        if (sorular.length >= 8 || !s || !s.en) return;
        /* v4: Önce aynı gramer/çekim sınıfından hedefli boşluk + yakın çeldiriciler */
        if (global.DHCeldirici && global.DHCeldirici.gramerSorusu && sorular.length % 2 === 0) {
          var gr = global.DHCeldirici.gramerSorusu(s, hepsi);
          if (gr && gr.options && gr.options.length >= 3) {
            sorular.push({ s: s, bosluklu: gr.display, cevap: gr.answer, ops: gr.options });
            return;
          }
        }
        var ws = s.en.split(/\s+/), aday = [];
        ws.forEach(function (w, idx) {
          var c = w.replace(/[^A-Za-z']/g, "");
          if (c.length >= 4 && !DUR.has(c.toLowerCase())) aday.push({ idx: idx, c: c });
        });
        if (!aday.length) return;
        var pick = aday[Math.floor(aday.length / 2)];
        var cel = (global.DHCeldirici && global.DHCeldirici.kelimeCeldirici)
          ? global.DHCeldirici.kelimeCeldirici(pick.c, s.en, hepsi, 3)
          : DY.karistir(kelimeHavuz.filter(function (w) { return w.toLowerCase() !== pick.c.toLowerCase(); }), Date.now() + sorular.length).slice(0, 3);
        if (cel.length < 2) return;
        sorular.push({
          s: s,
          bosluklu: ws.map(function (w, idx) { return idx === pick.idx ? "______" : w; }).join(" "),
          cevap: pick.c,
          ops: DY.karistir([pick.c].concat(cel), Date.now() + sorular.length * 13)
        });
      });
      if (sorular.length < 4) { al.innerHTML = '<div class="ds-bos">Bağlam soruları hazırlanamadı.</div>'; return; }
      var i = 0, dogru = 0, bas = Date.now(), skorEl = document.getElementById("dsSkor");
      var ingOncelik = (global.DHPedagoji && global.DHPedagoji.ingilizceOncelik) ? global.DHPedagoji.ingilizceOncelik(sv) : false;
      function soru() {
        var q = sorular[i]; if (!q) { var sn = Math.round((Date.now() - bas) / 1000); return bitir("baglam", dogru * 12 + Math.max(0, 30 - Math.floor(sn / 3)), dogru + "/" + sorular.length + " doğru · " + sn + " sn", []); }
        skorEl.textContent = (i + 1) + "/" + sorular.length + " · " + dogru + " doğru";
        al.innerHTML = '<div class="ds-soru"><p class="ds-etiket">Boşluğa hangi kelime gelir?</p>' +
          '<p class="ds-en" style="font-size:20px;line-height:1.45;margin:10px 0">' + esc(q.bosluklu) + "</p>" +
          (q.s.tr && !ingOncelik ? '<p class="ds-ipucu-tr">' + esc(q.s.tr) + "</p>" : "") +
          '<div class="ds-ops">' + q.ops.map(function (x, k) { return '<button type="button" class="ds-op" data-k="' + k + '">' + esc(x) + "</button>"; }).join("") + "</div></div>";
        $$(".ds-op", al).forEach(function (b) {
          b.onclick = function () {
            var v = q.ops[+b.getAttribute("data-k")], ok = v.toLowerCase() === q.cevap.toLowerCase();
            if (ok) dogru++;
            $$(".ds-op", al).forEach(function (x, j) { x.disabled = true; if (q.ops[j].toLowerCase() === q.cevap.toLowerCase()) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
            DY.konus(q.s.en, { hiz: 0.95 });
            DY.cevap(ok, "kelime", { hedef: q.s.en, cevap: v, kaynak: "dilsahne" });
            i++; setTimeout(soru, 1150);
          };
        });
      }
      soru();
    }).catch(function () { al.innerHTML = '<div class="ds-bos">Bağlam soruları yüklenemedi.</div>'; });
  }

  /* ---------------- Hafıza ---------------- */
  function hafiza(ana, o) {
    var al = kabuk(ana, o, "İki kart çevir. İngilizce kelime ile Türkçesi eşleşirse açık kalır.");
    kelimeler(10, 11).then(function (l) {
      l = benzersizAnlam(l).slice(0, 6);
      if (l.length < 4) { al.innerHTML = '<div class="ds-bos">Yeterli kelime bulunamadı.</div>'; return; }
      var kart = []; l.forEach(function (x, i) { kart.push({ p: i, t: x.w, en: 1 }); kart.push({ p: i, t: x.a }); });
      kart = DY.karistir(kart, Date.now());
      var acik = [], bulunan = 0, hamle = 0, bas = Date.now(), kilit = false;
      al.innerHTML = '<div class="ds-hafiza" style="--s:' + (kart.length > 10 ? 4 : 3) + '">' + kart.map(function (k, i) { return '<button type="button" class="ds-hk" data-i="' + i + '" aria-label="Kapalı kart"><span class="on"></span><span class="arka' + (k.en ? " en" : "") + '">' + esc(k.t) + "</span></button>"; }).join("") + "</div>";
      var skorEl = document.getElementById("dsSkor");
      function skorYaz() { skorEl.textContent = bulunan + "/" + l.length + " · " + hamle + " hamle"; }
      skorYaz();
      $$(".ds-hk", al).forEach(function (b) {
        b.onclick = function () {
          if (kilit || b.classList.contains("cevrik")) return;
          var k = kart[+b.getAttribute("data-i")]; b.classList.add("cevrik"); b.setAttribute("aria-label", k.t);
          if (k.en) DY.konus(k.t, { hiz: 0.95 });
          acik.push(b);
          if (acik.length < 2) return;
          hamle++; kilit = true;
          var a1 = kart[+acik[0].getAttribute("data-i")], a2 = kart[+acik[1].getAttribute("data-i")];
          if (a1.p === a2.p && a1.en !== a2.en) {
            acik.forEach(function (x) { x.classList.add("bulundu"); x.disabled = true; }); bulunan++; acik = []; kilit = false;
            DY.cevap(true, "kelime", { hedef: l[a1.p].w, cevap: l[a1.p].a, kaynak: "dilsahne" });
            skorYaz();
            if (bulunan === l.length) setTimeout(function () { var sn = Math.round((Date.now() - bas) / 1000); bitir("hafiza", Math.max(10, 100 - Math.max(0, hamle - l.length) * 6 - Math.max(0, sn - 40)), "Hepsini buldun! " + hamle + " hamle, " + sn + " sn", l.map(function (x) { return { w: x.w, benim: x.benim }; })); }, 600);
          } else {
            setTimeout(function () { acik.forEach(function (x) { x.classList.remove("cevrik"); x.setAttribute("aria-label", "Kapalı kart"); }); acik = []; kilit = false; skorYaz(); }, 850);
          }
        };
      });
    });
  }

  /* ---------------- Kelime avı ---------------- */
  function av(ana, o) {
    var al = kabuk(ana, o, "Bir kelimenin ilk ve son harfine dokun. Türkçeleri aşağıda.");
    kelimeler(14, 8).then(function (l) {
      l = benzersizAnlam(l.filter(function (x) { return x.w.length >= 3 && x.w.length <= 8; }));
      var N = 8, tablo = [], yer = [], R = Math.random;
      for (var r = 0; r < N; r++) { tablo.push([]); for (var c = 0; c < N; c++) tablo[r].push(""); }
      var YON = [[0, 1], [1, 0], [1, 1]];
      l.forEach(function (x) {
        if (yer.length >= 6) return;
        var w = x.w.toUpperCase();
        for (var dene = 0; dene < 60; dene++) {
          var y = YON[Math.floor(R() * YON.length)], r0 = Math.floor(R() * N), c0 = Math.floor(R() * N);
          var r1 = r0 + y[0] * (w.length - 1), c1 = c0 + y[1] * (w.length - 1); if (r1 >= N || c1 >= N) continue;
          var ok = true; for (var i = 0; i < w.length; i++) { var h = tablo[r0 + y[0] * i][c0 + y[1] * i]; if (h && h !== w[i]) { ok = false; break; } }
          if (!ok) continue;
          for (i = 0; i < w.length; i++) tablo[r0 + y[0] * i][c0 + y[1] * i] = w[i];
          yer.push({ x: x, w: w, r0: r0, c0: c0, r1: r1, c1: c1, bulundu: false }); break;
        }
      });
      if (yer.length < 3) { al.innerHTML = '<div class="ds-bos">Tablo kurulamadı, tekrar dene.</div>'; return; }
      var ABC = "ABCDEFGHIKLMNOPRSTUWY";
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (!tablo[r][c]) tablo[r][c] = ABC[Math.floor(R() * ABC.length)];
      al.innerHTML = '<div class="ds-av" role="grid" aria-label="Harf tablosu">' + tablo.map(function (sat, r2) { return sat.map(function (h, c2) { return '<button type="button" class="ds-avh" data-r="' + r2 + '" data-c="' + c2 + '">' + h + "</button>"; }).join(""); }).join("") + "</div>" +
        '<ul class="ds-av-ipucu">' + yer.map(function (y, i) { return '<li data-y="' + i + '"><span>' + esc(y.x.a) + "</span><b>" + y.w.length + " harf</b></li>"; }).join("") + "</ul>";
      var bas = Date.now(), ilk = null, hata = 0, bulunan = 0, skorEl = document.getElementById("dsSkor");
      skorEl.textContent = "0/" + yer.length;
      function hucre(r3, c3) { return al.querySelector('.ds-avh[data-r="' + r3 + '"][data-c="' + c3 + '"]'); }
      $$(".ds-avh", al).forEach(function (b) {
        b.onclick = function () {
          var r4 = +b.getAttribute("data-r"), c4 = +b.getAttribute("data-c");
          if (!ilk) { ilk = { r: r4, c: c4, b: b }; b.classList.add("secili"); return; }
          var a = ilk; ilk = null; a.b.classList.remove("secili");
          if (a.r === r4 && a.c === c4) return;
          var bul = null;
          yer.forEach(function (y) { if (y.bulundu) return; if ((y.r0 === a.r && y.c0 === a.c && y.r1 === r4 && y.c1 === c4) || (y.r1 === a.r && y.c1 === a.c && y.r0 === r4 && y.c0 === c4)) bul = y; });
          if (!bul) { hata++; b.classList.add("hata"); setTimeout(function () { b.classList.remove("hata"); }, 400); return; }
          bul.bulundu = true; bulunan++;
          var dr = Math.sign(bul.r1 - bul.r0), dc = Math.sign(bul.c1 - bul.c0);
          for (var i = 0; i < bul.w.length; i++) hucre(bul.r0 + dr * i, bul.c0 + dc * i).classList.add("bulundu");
          var li = al.querySelector('[data-y="' + yer.indexOf(bul) + '"]'); li.classList.add("bulundu"); li.querySelector("b").textContent = bul.x.w;
          DY.konus(bul.x.w, { hiz: 0.95 }); DY.cevap(true, "kelime", { hedef: bul.x.w, cevap: bul.x.a, kaynak: "dilsahne" });
          skorEl.textContent = bulunan + "/" + yer.length;
          if (bulunan === yer.length) setTimeout(function () { var sn = Math.round((Date.now() - bas) / 1000); bitir("av", Math.max(10, 100 - hata * 3 - Math.max(0, sn - 60)), "Hepsini buldun! " + sn + " sn", yer.map(function (y) { return { w: y.x.w, benim: y.x.benim }; })); }, 700);
        };
      });
    });
  }

  /* ---------------- Eşleştir ---------------- */
  function esle(ana, o) {
    var al = kabuk(ana, o, "Soldan bir kelime, sağdan anlamını seç. 3 tur.");
    kelimeler(18, 14).then(function (l) {
      l = benzersizAnlam(l).slice(0, 15);
      if (l.length < 6) { al.innerHTML = '<div class="ds-bos">Yeterli kelime bulunamadı.</div>'; return; }
      var turlar = []; for (var i = 0; i < l.length; i += 5) if (l.slice(i, i + 5).length >= 3) turlar.push(l.slice(i, i + 5));
      var t = 0, hata = 0, bas = Date.now(), skorEl = document.getElementById("dsSkor"), sonuc = {};
      function tur() {
        var g = turlar[t]; if (!g) { var sn = Math.round((Date.now() - bas) / 1000); return bitir("esle", Math.max(10, l.length * 7 - hata * 5 - Math.max(0, sn - 45)), "Tamamladın! " + hata + " hata, " + sn + " sn", l.map(function (x) { return { w: x.w, benim: x.benim, ok: !sonuc[x.w] }; })); }
        skorEl.textContent = "Tur " + (t + 1) + "/" + turlar.length;
        var sol = DY.karistir(g.slice(), Date.now()), sag = DY.karistir(g.slice(), Date.now() + 7), kalan = g.length, s1 = null, s2 = null;
        al.innerHTML = '<div class="ds-esle"><div class="ds-esle-s">' + sol.map(function (x) { return '<button type="button" class="ds-ek" data-w="' + esc(x.w) + '">' + esc(x.w) + "</button>"; }).join("") + '</div><div class="ds-esle-s tr">' +
          sag.map(function (x) { return '<button type="button" class="ds-ek" data-a="' + esc(x.w) + '">' + esc(x.a) + "</button>"; }).join("") + "</div></div>";
        function dene() {
          if (!s1 || !s2) return;
          var w = s1.getAttribute("data-w"), a = s2.getAttribute("data-a"), x1 = s1, x2 = s2; s1 = s2 = null;
          if (w === a) {
            x1.classList.remove("secili"); x2.classList.remove("secili"); x1.classList.add("eslesti"); x2.classList.add("eslesti"); x1.disabled = x2.disabled = true; kalan--;
            DY.cevap(true, "kelime", { hedef: w, kaynak: "dilsahne" });
            if (!kalan) { t++; setTimeout(tur, 500); }
          } else {
            hata++; sonuc[w] = 1; x1.classList.add("hata"); x2.classList.add("hata");
            DY.cevap(false, "kelime", { hedef: w, cevap: x2.textContent, kaynak: "dilsahne" });
            setTimeout(function () { x1.classList.remove("hata", "secili"); x2.classList.remove("hata", "secili"); }, 450);
          }
        }
        $$(".ds-ek[data-w]", al).forEach(function (b) { b.onclick = function () { if (s1) s1.classList.remove("secili"); s1 = b; b.classList.add("secili"); DY.konus(b.getAttribute("data-w"), { hiz: 0.95 }); dene(); }; });
        $$(".ds-ek[data-a]", al).forEach(function (b) { b.onclick = function () { if (s2) s2.classList.remove("secili"); s2 = b; b.classList.add("secili"); dene(); }; });
      }
      tur();
    });
  }

  /* ---------------- Düello ---------------- */
  var RAKIP = ["Mert", "Elif", "Can", "Zeynep", "Emre", "Ayşe", "Kaan", "Selin"];
  function duello(ana, o) {
    var al = kabuk(ana, o, "Her soruda 8 saniye. Hızlı ve doğru cevap daha çok puan.");
    kelimeler(24, 14).then(function (l) {
      l = benzersizAnlam(l);
      if (l.length < 8) { al.innerHTML = '<div class="ds-bos">Yeterli kelime bulunamadı.</div>'; return; }
      var sorular = l.slice(0, 10), rakip = RAKIP[Math.floor(Math.random() * RAKIP.length)], isabet = { A1: 0.6, A2: 0.65, B1: 0.7, B2: 0.72, C1: 0.75 }[DS.seviye()] || 0.65;
      var i = 0, ben = 0, o2 = 0, zam = null, botZ = null, sonuc = [];
      al.innerHTML = '<div class="ds-duello-bas"><div class="ds-oyuncu"><span class="ds-avatar">S</span><b>Sen</b></div><span class="ds-vs">VS</span><div class="ds-oyuncu"><span class="ds-avatar rakip">' + esc(rakip.charAt(0)) + "</span><b>" + esc(rakip) + '</b></div></div><button type="button" class="ds-btn genis" id="dsDBas">Düelloyu başlat</button>';
      $("#dsDBas").onclick = soru; $("#dsDBas").focus();
      var skorEl = document.getElementById("dsSkor");
      function skorYaz() { skorEl.innerHTML = "Sen <b>" + ben + "</b> · " + esc(rakip) + " <b>" + o2 + "</b>"; }
      function soru() {
        clearInterval(zam); clearTimeout(botZ);
        var q = sorular[i]; if (!q) return son();
        var ops = DY.karistir([q.a].concat(DY.karistir(l.filter(function (x) { return x.a !== q.a; }), Date.now()).slice(0, 3).map(function (x) { return x.a; })), Date.now());
        var kalan = 80, cevaplandi = false, botCevap = false;
        al.innerHTML = '<div class="ds-duello"><div class="ds-sure"><i style="width:100%"></i></div><p class="ds-etiket">Soru ' + (i + 1) + "/" + sorular.length + '</p><p class="ds-d-kelime">' + esc(q.w) + '</p><p class="ds-d-bot" aria-live="polite">' + esc(rakip) + " düşünüyor…</p>" +
          '<div class="ds-ops tr">' + ops.map(function (x, k) { return '<button type="button" class="ds-op" data-k="' + k + '">' + esc(x) + "</button>"; }).join("") + "</div></div>";
        skorYaz(); DY.konus(q.w, { hiz: 0.95 });
        var cub = $(".ds-sure i", al);
        zam = setInterval(function () { kalan--; cub.style.width = (kalan / 80 * 100) + "%"; if (kalan <= 0) { clearInterval(zam); if (!cevaplandi) cevap(-1); } }, 100);
        botZ = setTimeout(function () { botCevap = true; var dogru = Math.random() < isabet; if (dogru) o2 += 10 + Math.round(Math.random() * 6); var bt = $(".ds-d-bot", al); if (bt) bt.textContent = rakip + (dogru ? " doğru bildi!" : " yanıldı."); skorYaz(); }, 1800 + Math.random() * 4500);
        $$(".ds-op", al).forEach(function (b) { b.onclick = function () { if (!cevaplandi) cevap(+b.getAttribute("data-k")); }; });
        function cevap(k) {
          cevaplandi = true; clearInterval(zam);
          var ok = k >= 0 && ops[k] === q.a; if (ok) ben += 10 + Math.round(kalan / 10);
          sonuc.push({ w: q.w, benim: q.benim, ok: ok });
          $$(".ds-op", al).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.a) x.classList.add("dogru"); else if (j === k) x.classList.add("yanlis"); });
          DY.cevap(ok, "kelime", { hedef: q.w, cevap: k >= 0 ? ops[k] : "", kaynak: "dilsahne" });
          if (!botCevap) { clearTimeout(botZ); if (Math.random() < isabet) o2 += 10 + Math.round(Math.random() * 4); }
          skorYaz(); i++; setTimeout(soru, 1100);
        }
      }
      function son() {
        clearInterval(zam); clearTimeout(botZ);
        var kazan = ben > o2, ber = ben === o2;
        bitir("duello", ben, kazan ? "Kazandın! " + ben + " – " + o2 : ber ? "Berabere! " + ben + " – " + o2 : rakip + " kazandı: " + o2 + " – " + ben, sonuc);
      }
      global.addEventListener("hashchange", function h() { clearInterval(zam); clearTimeout(botZ); global.removeEventListener("hashchange", h); });
    });
  }
})(window);
