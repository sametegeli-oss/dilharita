/* dilsahne/profil.js — Profil, Kelimelerim + kelime antrenmanı, Konuş (senaryo kataloğu) (9 Aralık 2026)
   --------------------------------------------------------------------
   PROFİL: rütbe (toplam puana göre), istatistikler, son 7 gün, 28 günlük meydan okuma, rozetler, ayarlar.
   KELİMELERİM: Dil Harita'nın kelime listesi (dh-word-study-list-v1, kelime penceresinden eklenenler dahil);
     antrenman: vakti gelen → zayıf → yeni kelimeler, 4 soru türü, wsrs: kartını günceller.
   KONUŞ: kategori × seviye × süre senaryo kataloğu; seçilen senaryo Konuşkan'da sesli rol yapma olarak açılır
     (konuskan.html?rol=ozel, senaryo localStorage "dh-ds-rol"). */
(function (global) {
  "use strict";
  var DS = global.DS, DY = global.DY, esc = DS.esc, $ = DS.$, $$ = DS.$$;
  var SV = ["A1", "A2", "B1", "B2", "C1"];

  /* ================= PROFİL ================= */
  DS.ekran("profil", function (ana) {
    var d = DS.durum(), s = DS.sayilar(), r = DS.rutbe(), ad = DY.ad(), top = DS.toplamPuan(), okDk = 0;
    for (var k in d.okuma) if (d.okuma.hasOwnProperty(k)) okDk += +d.okuma[k].dk || 0;
    var bg = DS.gunK(), gunler = [], enCok = 1;
    for (var i = 6; i >= 0; i--) { var g = DS.gunEkle(bg, -i), p = (d.gun[g] || {}).p || 0; enCok = Math.max(enCok, p, d.hedef.gunPuan); gunler.push({ g: g, p: p }); }
    ana.innerHTML = '<section class="ds-sayfa ds-profil">' +
      '<div class="ds-pr-ust"><span class="ds-avatar buyuk">' + esc((ad || "S").charAt(0).toUpperCase()) + "</span><div><h1>" + esc(ad || "Sahnedeki öğrenci") + "</h1>" +
      '<p class="ds-rutbe"><b>' + esc(r.ad) + "</b> · " + top + " puan</p>" + (r.sonraki ? '<div class="ds-cubuk"><i style="width:' + r.yuzde + '%"></i></div><small>' + esc(r.sonraki) + " için " + (r.ust - top) + " puan</small>" : "<small>En yüksek rütbe!</small>") + "</div></div>" +
      '<div class="ds-istat-l">' + [
        [top, "toplam puan"], [s.seri, "günlük seri"], [d.kalkan.n, "seri kalkanı"], [s.ders, "biten sahne"],
        ["…", "öğrenilen kelime", "dsOgr"], [Math.round(okDk), "okuma dakikası"], [s.oyun, "oyun"], [Object.keys(d.basari).length + "/" + DS.ROZET.length, "rozet"]
      ].map(function (x) { return "<div><b" + (x[2] ? ' id="' + x[2] + '"' : "") + ">" + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>" +
      '<h2>5 Eksenli Beceri Radarı</h2><div class="ds-unite" style="padding:14px;margin:0 0 14px">' + ((global.DHGorsel && DHGorsel.beceriRadari) ? DHGorsel.beceriRadari() : '') + '</div>' +
      '<h2>Son 7 gün</h2><div class="ds-grafik" role="img" aria-label="Son 7 günün puanları">' + gunler.map(function (x) {
        var dt = new Date(+x.g.slice(0, 4), +x.g.slice(5, 7) - 1, +x.g.slice(8));
        return '<div class="ds-gr-s"><span class="ds-gr-d" style="height:' + Math.round(x.p / enCok * 100) + '%"><em>' + (x.p || "") + "</em></span><i>" + "PSÇPCCP".charAt((dt.getDay() + 6) % 7) + "</i></div>";
      }).join("") + '<span class="ds-gr-hedef" style="bottom:calc(26px + (100% - 42px) * ' + (d.hedef.gunPuan / enCok).toFixed(3) + ')" title="Günlük hedef"></span></div>' +
      '<h2>28 günlük meydan okuma</h2><div id="dsMeydan"></div>' +
      '<h2>Rozetler</h2><div class="ds-rozetler">' + DS.ROZET.map(function (z) {
        var al = d.basari[z.id], v = Math.min(z.hedef, z.sayi(s));
        return '<div class="ds-rozet' + (al ? " alindi" : "") + '"><span class="ds-rz-ikon">' + DS.ikon("test", 26) + "</span><b>" + esc(z.ad) + "</b><small>" + esc(z.acik) + "</small>" + (al ? "" : '<div class="ds-cubuk ince"><i style="width:' + Math.round(v / z.hedef * 100) + '%"></i></div><em>' + v + "/" + z.hedef + "</em>") + "</div>";
      }).join("") + "</div>" +
      '<h2>Kelimelerim</h2><a class="ds-klasik" href="#kelimeler"><b>' + DS.kelimeListe().length + ' kelime</b><span>Listeni gör, kelime antrenmanı yap</span></a>' +
      '<h2>Ayarlar</h2><div class="ds-ayarlar">' +
      '<label class="ds-ayar"><span>Derslerde sesli söyleme sorusu<small>Mikrofonla cümleyi söylersin</small></span><input type="checkbox" id="dsAyKonus"' + (d.ayar.konus ? " checked" : "") + "></label>" +
      '<div class="ds-ayar"><span>Ses hızı</span><div class="ds-sekmeler kucuk">' + [0.8, 1, 1.15].map(function (h) { return '<button type="button" data-hiz="' + h + '" aria-pressed="' + (+d.ayar.hiz === h) + '">' + (h === 1 ? "Normal" : h < 1 ? "Yavaş" : "Hızlı") + "</button>"; }).join("") + "</div></div>" +
      "</div></section>";
    DY.kvOnek("wsrs:").then(function (m) { var n = 0; for (var w in m) if (m.hasOwnProperty(w) && m[w] && (+m[w].rep || 0) >= 2) n++; var e = document.getElementById("dsOgr"); if (e) e.textContent = n; }).catch(function () {});
    meydanCiz();
    $("#dsAyKonus").onchange = function () { var dd = DS.durum(); dd.ayar.konus = this.checked; DS.kaydet(dd, true); try { sessionStorage.removeItem("ds-konus-yok"); } catch (e) {} DS.toast(this.checked ? "Sesli söyleme soruları açık." : "Sesli söyleme soruları kapalı."); };
    $$("[data-hiz]", ana).forEach(function (b) {
      b.onclick = function () { var h = +b.getAttribute("data-hiz"), dd = DS.durum(); dd.ayar.hiz = h; DS.kaydet(dd, true); $$("[data-hiz]", ana).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); DY.konus("This is the new speed.", { hiz: h }); };
    });
  });
  function meydanCiz() {
    var k = document.getElementById("dsMeydan"); if (!k) return;
    var d = DS.durum(), bas = d.hedef.meydan;
    if (!bas) {
      k.innerHTML = '<div class="ds-meydan-bos"><p>28 gün boyunca her gün en az bir sahne (ders, okuma ya da oyun). Alışkanlık 4 haftada oturur.</p><button type="button" class="ds-btn" id="dsMBas">Meydan okumayı başlat</button></div>';
      $("#dsMBas").onclick = function () { var dd = DS.durum(); dd.hedef.meydan = DS.gunK(); DS.kaydet(dd, true); meydanCiz(); DS.toast("Meydan okuma başladı. Bol şans!"); };
      return;
    }
    var gl = DS.doluGunler(), bugun = DS.gunK(), dolu = 0, h = "";
    for (var i = 0; i < 28; i++) {
      var g = DS.gunEkle(bas, i), gec = g < bugun, bg = g === bugun, ok = !!gl[g]; if (ok) dolu++;
      h += '<span class="' + (ok ? "dolu" : gec ? "kacti" : "") + (bg ? " bugun" : "") + '" title="' + g + '">' + (i + 1) + "</span>";
    }
    var bitti = DS.gunEkle(bas, 27) < bugun;
    k.innerHTML = '<div class="ds-meydan">' + h + '</div><p class="ds-ipucu">' + dolu + "/28 gün" + (bitti ? (dolu >= 24 ? " · Tebrikler, meydan okumayı tamamladın!" : " · Süre doldu.") + ' <button type="button" class="ds-link" id="dsMYeni">Yeniden başlat</button>' : "") + "</p>";
    var y = $("#dsMYeni"); if (y) y.onclick = function () { var dd = DS.durum(); dd.hedef.meydan = DS.gunK(); DS.kaydet(dd, true); meydanCiz(); };
  }

  /* ================= KELİMELERİM ================= */
  DS.ekran("kelimeler", function (ana) {
    var l = DS.kelimeListe().slice().sort(function (a, b) { return (+b.updatedAt || +b.createdAt || 0) - (+a.updatedAt || +a.createdAt || 0); });
    ana.innerHTML = '<section class="ds-sayfa"><div class="ds-ok-ust"><a class="ds-geri-l" href="#profil" aria-label="Profile dön"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a><div><h1>Kelimelerim</h1><p class="ds-ipucu">Dil Harita kelime listenle aynı. Herhangi bir ekranda kelimeye dokunup ekleyebilirsin.</p></div></div>' +
      '<div class="ds-kl-ust"><button type="button" class="ds-btn" id="dsKAnt"' + (l.length ? "" : " disabled") + '>Kelime antrenmanı</button><button type="button" class="ds-btn ikincil" id="dsKGor" aria-pressed="false">🖼️ Görsel Kartlar</button><form id="dsKEkle" class="ds-kl-ekle"><input type="text" id="dsKYeni" placeholder="Kelime ekle (ör. borrow)" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Eklenecek kelime"><button type="submit" class="ds-btn ikincil">Ekle</button></form></div>' +
      '<input type="search" class="ds-ara" id="dsKAra" placeholder="Listede ara" aria-label="Listede ara"' + (l.length > 8 ? "" : " hidden") + '><div id="dsKAnt2"></div><ul class="ds-kl" id="dsKl"></ul></section>';
    var kartlar = {}, gorselIzgara = false;
    function ciz(f) {
      f = String(f || "").toLowerCase().trim();
      var u = document.getElementById("dsKl"); if (!u) return;
      var g = l.filter(function (x) { return !f || String(x.word).indexOf(f) >= 0 || String(x.meaning || "").toLowerCase().indexOf(f) >= 0; });
      if (gorselIzgara) {
        /* Zorlanan (zayıf/leech) kelimeler kırmızı çerçeveyle en üstte, ustalaştıkların yeşil rozetle */
        g = g.slice().sort(function (a, b) {
          var ca = kartlar[a.word], cb = kartlar[b.word];
          var la = (ca && (+ca.lapses || 0) >= 3) ? 0 : (ca ? (DY.gucSeviyesi(ca) || 1) : 1);
          var lb = (cb && (+cb.lapses || 0) >= 3) ? 0 : (cb ? (DY.gucSeviyesi(cb) || 1) : 1);
          return la - lb;
        });
        u.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;list-style:none;padding:0";
        u.innerHTML = g.slice(0, 120).map(function (x) {
          var c = kartlar[x.word], gc = c ? DY.gucSeviyesi(c) : 0, leech = c && (+c.lapses || 0) >= 3;
          var bd = leech ? "#ef4444" : gc === 3 ? "#10b981" : gc === 2 ? "#f59e0b" : "var(--ds-cizgi,#cbd5e1)";
          var badge = leech ? "🔴 Zorlanan" : gc === 3 ? "🟢 Usta" : gc === 2 ? "🟡 Orta" : "⚪ Yeni";
          var hue = (DY.ozet ? DY.ozet(x.word) : x.word.charCodeAt(0) * 19) % 360;
          return '<li style="display:flex;flex-direction:column;padding:10px;border-radius:14px;border:2px solid ' + bd + ';background:var(--dh-yuzey,#ffffff);color:var(--dh-text,#0f172a);gap:6px">' +
            '<div data-kfoto="' + esc(x.word) + '" style="height:82px;border-radius:10px;background:linear-gradient(135deg,hsl(' + hue + ',70%,92%),hsl(' + ((hue + 40) % 360) + ',65%,86%));display:grid;place-items:center;font-size:28px;font-weight:800;color:hsl(' + hue + ',55%,32%);overflow:hidden">' + esc(String(x.word || "?").charAt(0).toUpperCase()) + '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="font-size:15px">' + esc(x.word) + '</b><button type="button" class="ds-s-ses" data-w="' + esc(x.word) + '" aria-label="Seslendir" style="padding:3px">🔊</button></div>' +
            '<span style="font-size:12.5px;opacity:.85">' + esc(DS.anlamTemiz(x.meaning) || "—") + '</span>' +
            '<small style="font-size:11px;font-weight:700;margin-top:auto">' + badge + '</small></li>';
        }).join("") || '<li class="ds-bos">Listen boş.</li>';
        if (global.DHResimAra && DHResimAra.bul) {
          $$("[data-kfoto]", u).slice(0, 18).forEach(function (box) {
            var kw = box.getAttribute("data-kfoto");
            if (!/^[a-z]{3,14}$/i.test(kw)) return;
            DHResimAra.bul(kw, kw).then(function (url) {
              if (!url || !box.isConnected) return;
              box.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(kw) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">';
            }).catch(function () {});
          });
        }
      } else {
        u.style.cssText = "";
        u.innerHTML = g.slice(0, 300).map(function (x) {
          var c = kartlar[x.word], gc = c ? DY.gucSeviyesi(c) : 0;
          return '<li><div><b>' + esc(x.word) + "</b><span>" + esc(DS.anlamTemiz(x.meaning) || "—") + "</span>" + (x.sentence ? "<small>" + esc(x.sentence) + "</small>" : "") + "</div>" +
            '<span class="ds-guc g' + gc + '" title="' + ["Henüz çalışılmadı", "Zayıf", "Orta", "Güçlü"][gc] + '"><i></i><i></i><i></i></span><button type="button" class="ds-s-ses" data-w="' + esc(x.word) + '" aria-label="Seslendir"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/></svg></button></li>';
        }).join("") || '<li class="ds-bos">' + (l.length ? "Bulunamadı." : "Listen boş. Bir metinde kelimeye dokun ya da yukarıdan ekle.") + "</li>";
      }
      $$("[data-w]", u).forEach(function (b) { b.onclick = function () { DY.konus(b.getAttribute("data-w"), { hiz: 0.9 }); }; });
    }
    $("#dsKGor").onclick = function () {
      gorselIzgara = !gorselIzgara;
      this.setAttribute("aria-pressed", gorselIzgara);
      this.textContent = gorselIzgara ? "📋 Liste Görünümü" : "🖼️ Görsel Kartlar";
      ciz($("#dsKAra") && $("#dsKAra").value);
    };
    ciz();
    DY.kvOnek("wsrs:").then(function (m) { kartlar = m || {}; ciz($("#dsKAra") && $("#dsKAra").value); }).catch(function () {});
    $("#dsKAra").oninput = function () { ciz(this.value); };
    $("#dsKEkle").onsubmit = function (e) {
      e.preventDefault(); var w = $("#dsKYeni").value.trim().toLowerCase(); if (!w) return;
      if (!/^[a-z][a-z' -]{0,40}$/.test(w)) return DS.toast("Yalnız İngilizce harfler.");
      DS.anlam(w).then(function (a) {
        if (!a) DS.toast("Sözlükte bulunamadı; anlamsız eklendi.");
        return DS.kelimeEkle(w, a, "");
      }).then(function (ok) { if (ok) { DS.toast("Eklendi: " + w); DS.rota(); } });
    };
    $("#dsKAnt").onclick = function () { antrenman(document.getElementById("dsKAnt2"), l, kartlar); };
  });

  function antrenman(kutu, liste, kartlar) {
    var simdi = Date.now();
    DY.aktifBeceri("kelime");
    DS.sozluk().then(function (soz) {
      var l = liste.map(function (x) {
        var a = DS.anlamTemiz(x.meaning); if (!a) { var b = DS.sozlukBul(soz, x.word); a = b ? (DS.anlamSirala(b.e.anlamlar)[0] || "") : ""; }
        return { w: String(x.word).toLowerCase(), a: a.split(/[,;]/)[0].trim(), c: kartlar[String(x.word).toLowerCase()] };
      }).filter(function (x) { return x.a && /^[a-z][a-z' -]*$/.test(x.w); });
      if (l.length < 2) { DS.toast("Antrenman için anlamı bilinen en az 2 kelime gerekiyor."); return; }
      var vakit = l.filter(function (x) { return x.c && (+x.c.due || 0) <= simdi; }), zayif = l.filter(function (x) { return x.c && (+x.c.due || 0) > simdi && DY.olasilik(x.c) < 0.8; }), yeni = l.filter(function (x) { return !x.c; });
      var sec = DY.karistir(vakit, simdi).concat(DY.karistir(zayif, simdi + 1), DY.karistir(yeni, simdi + 2));
      if (sec.length < 10) sec = sec.concat(DY.karistir(l.filter(function (x) { return sec.indexOf(x) < 0; }), simdi + 3));
      sec = sec.slice(0, 10);
      var yanlisHavuz = l.length >= 4 ? l : l.concat([{ w: "window", a: "pencere" }, { w: "river", a: "nehir" }, { w: "bread", a: "ekmek" }]);
      var i = 0, dogru = 0;
      kutu.innerHTML = '<div class="ds-ant"></div>'; var al = $(".ds-ant", kutu);
      kutu.scrollIntoView({ block: "start", behavior: "smooth" });
      function soru() {
        var q = sec[i]; if (!q) return son();
        var tur = ["entr", "tren", "dinle", "yaz"][i % 4]; if (tur === "yaz" && (q.w.length > 10 || /[ '-]/.test(q.w))) tur = "entr";
        var digr = DY.karistir(yanlisHavuz.filter(function (x) { return x.w !== q.w && x.a !== q.a; }), Date.now()).slice(0, 3);
        var ust = "", ops = [], dogruOp = "";
        if (tur === "entr") { ust = '<p class="ds-d-kelime">' + esc(q.w) + "</p>"; ops = [q.a].concat(digr.map(function (x) { return x.a; })); dogruOp = q.a; }
        else if (tur === "tren") { ust = '<p class="ds-d-kelime tr">' + esc(q.a) + "</p>"; ops = [q.w].concat(digr.map(function (x) { return x.w; })); dogruOp = q.w; }
        else if (tur === "dinle") { ust = '<button type="button" class="ds-ses buyuk" id="dsAntSes" aria-label="Dinle"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/></svg></button>'; ops = [q.w].concat(digr.map(function (x) { return x.w; })); dogruOp = q.w; }
        ops = DY.karistir(ops, Date.now());
        al.innerHTML = '<p class="ds-etiket">Kelime ' + (i + 1) + "/" + sec.length + " · " + { entr: "Anlamını seç", tren: "İngilizcesini seç", dinle: "Duyduğunu seç", yaz: "Yaz" }[tur] + "</p>" + ust +
          (tur === "yaz" ? '<p class="ds-d-kelime tr">' + esc(q.a) + '</p><form class="ds-kl-ekle" id="dsAntF"><input type="text" id="dsAntY" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="İngilizcesini yaz"><button type="submit" class="ds-btn">Kontrol</button></form>' :
            '<div class="ds-ops' + (tur === "entr" ? " tr" : "") + '">' + ops.map(function (o, k) { return '<button type="button" class="ds-op" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + "</div>") + '<div class="ds-ant-alt"></div>';
        if (tur === "dinle" || tur === "entr") DY.konus(q.w, { hiz: 0.9 });
        var sb = $("#dsAntSes", al); if (sb) sb.onclick = function () { DY.konus(q.w, { hiz: 0.9 }); };
        function sonuc(ok, v) {
          if (ok) dogru++;
          DS.kelimeNotla(q.w, ok).catch(function () {});
          DY.cevap(ok, "kelime", { hedef: q.w, cevap: v || "", kaynak: "dilsahne" });
          var alt = $(".ds-ant-alt", al);
          alt.innerHTML = '<p class="' + (ok ? "ds-ok-y" : "ds-yanlis-y") + '">' + (ok ? "Doğru!" : "Doğrusu: <b>" + esc(q.w) + "</b> = " + esc(q.a)) + '</p><button type="button" class="ds-btn">Devam</button>';
          var b = $("button", alt); b.onclick = function () { i++; soru(); }; b.focus();
          if (!ok) DY.konus(q.w, { hiz: 0.9 });
        }
        if (tur === "yaz") { var inp = $("#dsAntY", al); inp.focus(); $("#dsAntF", al).onsubmit = function (e) { e.preventDefault(); var v = inp.value.trim().toLowerCase(); if (!v) return; inp.disabled = true; $("#dsAntF button", al).disabled = true; sonuc(v === q.w, v); }; }
        else $$(".ds-op", al).forEach(function (b) { b.onclick = function () { var v = ops[+b.getAttribute("data-k")], ok = v === dogruOp; $$(".ds-op", al).forEach(function (x, k) { x.disabled = true; if (ops[k] === dogruOp) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); }); sonuc(ok, v); }; });
      }
      function son() {
        var puan = dogru * 5, hp = DS.puanEkle(puan, 0); DS.basariKontrol(); DY.aktifBeceri(null);
        al.innerHTML = '<div class="ds-sonuc kucuk"><h2>Antrenman bitti</h2><div class="ds-istat"><div><b>' + dogru + "/" + sec.length + "</b><span>doğru</span></div><div><b>+" + puan + "</b><span>puan</span></div><div><b>" + hp.gun + "/" + hp.hedef + '</b><span>bugün</span></div></div><button type="button" class="ds-btn" id="dsAntT">Listeye dön</button></div>';
        $("#dsAntT").onclick = function () { DS.rota(); };
      }
      soru();
    });
  }

  /* ================= KONUŞ: senaryo kataloğu ================= */
  var KAT = [["gunluk", "Günlük hayat"], ["seyahat", "Seyahat"], ["alisveris", "Alışveriş"], ["is", "İş"], ["saglik", "Sağlık"], ["sosyal", "Sosyal"]];
  /* [id, kategori, en düşük seviye, dk, başlık, kısa açıklama, karakter (İngilizce), görevler] */
  var SENARYO = [
    ["kahve", "gunluk", "A1", 4, "Kahve sipariş et", "Kafede içecek ve atıştırmalık söyle.", "a cheerful barista in a small neighbourhood café", ["Order a drink", "Choose a size", "Ask how much it is"]],
    ["firin", "gunluk", "A1", 4, "Fırında ekmek al", "Taze ekmek ve poğaça iste.", "a friendly baker at a local bakery early in the morning", ["Ask for bread", "Ask what is fresh today", "Pay and say goodbye"]],
    ["tanisma", "sosyal", "A1", 5, "Yeni biriyle tanış", "Adını, nereli olduğunu, ne iş yaptığını anlat.", "a friendly person you meet at a community event", ["Say your name", "Say where you are from", "Ask one question about them"]],
    ["yol", "seyahat", "A1", 4, "Yol sor", "Müzeye ya da istasyona nasıl gidileceğini sor.", "a helpful local on a busy street", ["Ask where the station is", "Ask if it is far", "Thank them"]],
    ["otel", "seyahat", "A2", 6, "Otele giriş yap", "Rezervasyonunu söyle, kahvaltı saatini sor.", "a polite hotel receptionist", ["Say you have a booking", "Ask about breakfast time", "Ask for the Wi-Fi password"]],
    ["restoran", "gunluk", "A2", 6, "Restoranda yemek", "Masa iste, yemek seç, hesabı öde.", "a waiter at a busy family restaurant", ["Ask for a table for two", "Order a main dish", "Ask for the bill"]],
    ["market", "alisveris", "A1", 4, "Markette bir şey bul", "Aradığın ürünün yerini sor.", "a shop assistant in a supermarket", ["Ask where the milk is", "Ask about a cheaper one", "Say thank you"]],
    ["kiyafet", "alisveris", "A2", 5, "Kıyafet dene", "Beden ve renk sor, prova et.", "a shop assistant in a clothes shop", ["Ask for another size", "Ask about another colour", "Ask if you can try it on"]],
    ["iade", "alisveris", "B1", 6, "Ürünü iade et", "Sorunu anlat, değişim ya da para iadesi iste.", "a calm customer service assistant", ["Explain what is wrong", "Ask for a refund or exchange", "Agree on a solution"]],
    ["doktor", "saglik", "A2", 6, "Doktora derdini anlat", "Şikâyetini ve ne zamandır sürdüğünü söyle.", "a kind family doctor", ["Describe how you feel", "Say how long it has lasted", "Ask what you should do"]],
    ["eczane", "saglik", "A2", 5, "Eczanede ilaç iste", "Baş ağrısı için ilaç ve kullanımını sor.", "a pharmacist", ["Say what the problem is", "Ask how often to take it", "Ask if it makes you sleepy"]],
    ["randevu", "saglik", "B1", 5, "Telefonla randevu al", "Uygun gün ve saat ayarla.", "a receptionist at a dental clinic on the phone", ["Ask for an appointment", "Suggest a day and time", "Confirm the details"]],
    ["havalimani", "seyahat", "A2", 6, "Havalimanında check-in", "Bavul, koltuk ve kapı bilgisi.", "an airline check-in agent", ["Give your destination", "Ask for a window seat", "Ask about the gate"]],
    ["kayip", "seyahat", "B1", 7, "Kayıp bavulu bildir", "Bavulunu tarif et, iletişim bilgisi ver.", "an airport lost-luggage officer", ["Explain your bag is missing", "Describe the bag", "Ask when it will arrive"]],
    ["komsu", "sosyal", "A2", 5, "Komşunla sohbet", "Yeni komşuna kendini tanıt, çaya davet et.", "a friendly new neighbour", ["Introduce yourself", "Ask about the neighbourhood", "Invite them for tea"]],
    ["plan", "sosyal", "A2", 5, "Hafta sonu planı yap", "Bir arkadaşınla ne yapacağınıza karar verin.", "a close friend who likes making plans", ["Suggest an activity", "Agree on a time", "Decide where to meet"]],
    ["ozur", "sosyal", "B1", 5, "Geç kaldığın için özür dile", "Nedenini açıkla, telafi öner.", "a friend who has been waiting for you at a café", ["Apologise", "Explain why you are late", "Offer to make it up"]],
    ["mulakat", "is", "B1", 8, "İş görüşmesi", "Kendini tanıt, deneyimini anlat, soru sor.", "a hiring manager interviewing a candidate for an office job", ["Introduce yourself", "Talk about a past success", "Ask a question about the job"]],
    ["toplanti", "is", "B1", 6, "Toplantıda güncelleme ver", "Ekibe kısa durum bilgisi ver.", "a team leader running a weekly meeting", ["Give a short update", "Mention a problem", "Agree on the next step"]],
    ["izin", "is", "B1", 5, "Yöneticinden izin iste", "Neden izin istediğini nazikçe anlat.", "a busy but fair manager", ["Ask for a day off", "Explain the reason", "Offer a plan for your work"]],
    ["musteri", "is", "B2", 7, "Müşteri şikâyetini çöz", "Sinirli bir müşteriyi sakinleştir.", "an unhappy customer whose order arrived late", ["Listen and apologise", "Explain what happened", "Offer a solution"]],
    ["ev", "gunluk", "B1", 7, "Ev kiralama", "Kira, faturalar ve taşınma tarihini sor.", "a landlord showing a flat", ["Ask about the rent", "Ask what is included", "Ask when you can move in"]],
    ["tartisma", "sosyal", "B2", 8, "Nazikçe itiraz et", "Bir fikre katılmadığını kibarca söyle.", "a colleague with a strong opinion about remote work", ["Say you see it differently", "Give a reason", "Find a middle ground"]],
    ["sunum", "is", "C1", 8, "Fikrini savun", "Bir projeyi ikna edici biçimde anlat.", "a sceptical investor listening to a short pitch", ["Explain the idea", "Answer a tough question", "Ask for the next meeting"]]
  ];
  DS.SENARYO = SENARYO;
  function senaryoBaslat(x) {
    var lv = DS.seviye();
    var r = { id: x[0], t: x[4], r: x[6] + ". The learner is at CEFR " + lv + "; keep your English at that level and stay in the scene.", tasks: x[7], at: Date.now() };
    try { localStorage.setItem("dh-ds-rol", JSON.stringify(r)); } catch (e) {}
    var d = DS.durum(), e = d.oyun["senaryo"] || {}; d.oyun["senaryo"] = { t: Date.now(), en: +e.en || 0, n: (+e.n || 0) + 1 }; DS.kaydet(d);
    DS.puanEkle(10, 0);
    location.href = "./konuskan.html?rol=ozel";
  }
  DS.ekran("konus", function (ana) {
    var sv = DS.seviye(), svI = SV.indexOf(sv), kat = "hepsi", sure = 0, tumu = false;
    try { kat = sessionStorage.getItem("ds-kat") || "hepsi"; } catch (e) {}
    var gunun = SENARYO.filter(function (x) { return SV.indexOf(x[2]) <= svI; }); gunun = gunun[DY.ozet(DS.gunK()) % Math.max(1, gunun.length)] || SENARYO[0];
    ana.innerHTML = '<section class="ds-sayfa"><h1>Konuş</h1><p class="ds-alt-baslik">Bir senaryo seç; Konuşkan\'da bir karakterle sesli konuşursun. Yapay zekâ anahtarı gerekir.</p>' +
      '<div class="ds-gunun"><span class="ds-etiket">Günün sahnesi</span><h2>' + esc(gunun[4]) + "</h2><p>" + esc(gunun[5]) + '</p><p class="ds-ipucu">' + esc(gunun[2]) + " · ~" + gunun[3] + ' dk</p><button type="button" class="ds-btn" id="dsGunun">Sahneye çık</button></div>' +
      '<div class="ds-sekmeler kaydir" role="tablist" aria-label="Kategori"><button type="button" data-kat="hepsi">Hepsi</button>' + KAT.map(function (k) { return '<button type="button" data-kat="' + k[0] + '">' + esc(k[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="ds-filtre"><label><input type="checkbox" id="dsTumSv"> Üst seviyeleri de göster</label><label>Süre <select id="dsSure"><option value="0">Hepsi</option><option value="5">5 dk ve altı</option><option value="7">7 dk ve altı</option></select></label></div>' +
      '<div class="ds-senaryolar" id="dsSen"></div>' +
      '<h2>Bölümünle konuş</h2><div class="ds-kisayol" id="dsBolumK"></div></section>';
    $("#dsGunun").onclick = function () { senaryoBaslat(gunun); };
    function ciz() {
      $$("[data-kat]", ana).forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-kat") === kat); });
      var l = SENARYO.filter(function (x) { return (kat === "hepsi" || x[1] === kat) && (tumu || SV.indexOf(x[2]) <= svI) && (!sure || x[3] <= sure); });
      $("#dsSen").innerHTML = l.map(function (x) {
        var ust = SV.indexOf(x[2]) > svI;
        return '<button type="button" class="ds-senaryo" data-id="' + x[0] + '"><span class="ds-sn-kat">' + esc((KAT.filter(function (k) { return k[0] === x[1]; })[0] || [0, ""])[1]) + "</span><b>" + esc(x[4]) + "</b><small>" + esc(x[5]) + "</small><em>" + esc(x[2]) + (ust ? " · seviyenin üstü" : "") + " · ~" + x[3] + " dk · " + x[7].length + " görev</em></button>";
      }).join("") || '<div class="ds-bos">Bu filtreyle senaryo yok.</div>';
      $$(".ds-senaryo", ana).forEach(function (b) { b.onclick = function () { senaryoBaslat(SENARYO.filter(function (x) { return x[0] === b.getAttribute("data-id"); })[0]); }; });
    }
    $$("[data-kat]", ana).forEach(function (b) { b.onclick = function () { kat = b.getAttribute("data-kat"); try { sessionStorage.setItem("ds-kat", kat); } catch (e) {} ciz(); }; });
    $("#dsTumSv").onchange = function () { tumu = this.checked; ciz(); };
    $("#dsSure").onchange = function () { sure = +this.value; ciz(); };
    ciz();
    var a = null; try { a = global.DHIlerleme && global.DHIlerleme.aktif(); } catch (e) {}
    var bk = $("#dsBolumK");
    bk.innerHTML = (a && a.b ? '<a class="ds-klasik" href="./konuskan.html?birim=' + encodeURIComponent(a.b) + '&ex=roleplay"><b>Bölüm sohbeti</b><span>' + esc(DY.bolumTr(a.b) || a.b) + " · Konuşkan</span></a>" : "") +
      '<a class="ds-klasik" href="./konuskan.html"><b>Deniz ile ders</b><span>Konuşkan: görüntülü ders, karakterler, münazara</span></a>';
  });
})(window);
