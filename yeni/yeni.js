/* yeni/yeni.js — YENİ GÖRÜNÜM: Bugün · Öğren · Konuş · Tekrar · Diğer
   Sekmeler (üstteki çubuk) dh-gecis.js'ten gelir; bu dosya her sekmenin içini çizer.
   Var olan ekranlar olduğu gibi açılır. Veriler ortak kayıtlardan okunur, hiçbir şey yazılmaz
   (Deniz'in günlük planı dışında: o, ana sayfadaki gibi gün içinde bir kez hazırlanır ve önbelleğe girer). */
(function (global) {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsOku(k, fb) { try { var v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function yerelGun(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var SEVIYE_AD = { A1: "Başlangıç", A2: "Temel", B1: "Orta", B2: "Orta üstü", C1: "İleri", C2: "İleri" };

  var IK = {
    bugun: '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    yol: '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="currentColor"/></svg>',
    konus: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    tekrar: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M19 8a8 8 0 1 0 1 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- veriler ---------- */
  function tekrarBekleyen() {
    return new Promise(function (res) {
      var n = 0, bitti = false, son = function () { if (!bitti) { bitti = true; res(n); } };
      setTimeout(son, 8000);
      try {
        var r = indexedDB.open("sentence-mode", 1);
        r.onupgradeneeded = function () { try { if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); } catch (e) {} };
        r.onerror = son;
        r.onsuccess = function () {
          var db = r.result, simdi = Date.now();
          try {
            var q = db.transaction("kv", "readonly").objectStore("kv").openCursor(IDBKeyRange.bound("srs:", "srs:￿"));
            q.onsuccess = function (e) {
              var c = e.target.result; if (!c) { try { db.close(); } catch (x) {} return son(); }
              var v = c.value, d = v && v.due; if (typeof d === "string") d = Date.parse(d);
              if (d && +d <= simdi) n++;
              c.continue();
            };
            q.onerror = function () { try { db.close(); } catch (x) {} son(); };
          } catch (e) { son(); }
        };
      } catch (e) { son(); }
    });
  }
  function bugunDk() {
    var g = (lsOku("dh-gun-ozet-v1", {}) || {}).gun || {}, x = g[yerelGun()] || {}, sn = 0;
    Object.keys(x.by || {}).forEach(function (k) { var s = (x.by[k] || {}).s || {}; Object.keys(s).forEach(function (b) { sn += +s[b] || 0; }); });
    return Math.round(sn / 60);
  }
  function seviye() { try { return (global.DHProfile && global.DHProfile.level && global.DHProfile.level()) || "B1"; } catch (e) { return "B1"; } }
  function birimAd(b) {
    var en = String(b || "").replace(/^[A-C][12]-M\d+[\s-]*/, "").replace(/^-/, "").trim(), tr = "";
    try { tr = global.DHModulTurkce ? global.DHModulTurkce.ad(b) : ""; } catch (e) {}
    return { en: en, tr: tr };
  }
  var _ozet = null;
  function ozet() { if (!_ozet) _ozet = global.DHIlerleme ? global.DHIlerleme.ozet().catch(function () { return {}; }) : Promise.resolve({}); return _ozet; }

  /* Kaldığın yer: son çalışılan birim (bitmemişse); bittiyse aynı seviyede ondan sonraki ilk bitmemiş birim;
     yoksa seviyendeki ilk bitmemiş birim */
  function devamBirimi(O) {
    var a = global.DHIlerleme ? global.DHIlerleme.aktif() : null, b = a && a.b;
    var bitmedi = function (k) { var x = O[k]; return x && x.dersler && x.dersler.length && x.dersBitti < x.dersler.length; };
    if (b && bitmedi(b)) return b;
    var keys = Object.keys(O), lv = seviye(), bas = 0;
    if (b && O[b]) { lv = O[b].seviye === seviye() ? lv : seviye(); var i = keys.indexOf(b); if (O[b].seviye === lv && i >= 0) bas = i + 1; }
    for (var j = bas; j < keys.length; j++) if (O[keys[j]].seviye === lv && bitmedi(keys[j])) return keys[j];
    for (j = 0; j < keys.length; j++) if (O[keys[j]].seviye === lv && bitmedi(keys[j])) return keys[j];
    return b && O[b] ? b : null;
  }

  /* ---------- parçalar ---------- */
  function baslik(t, alt) { return '<header class="yn-bas"><h1>' + esc(t) + "</h1>" + (alt ? "<p>" + esc(alt) + "</p>" : "") + "</header>"; }
  function satir(href, ad, alt, ikon) {
    return '<a class="yn-satir" href="' + esc(href) + '">' + (ikon ? '<span class="yn-satir-ikon" aria-hidden="true">' + ikon + "</span>" : "") +
      '<span class="yn-satir-yazi"><b>' + esc(ad) + "</b>" + (alt ? "<span>" + esc(alt) + "</span>" : "") + "</span>" + IK.ok + "</a>";
  }
  function grup(t, satirlar) { return '<section class="yn-grup">' + (t ? "<h2>" + esc(t) + "</h2>" : "") + '<div class="yn-liste">' + satirlar.join("") + "</div></section>"; }
  function buyuk(href, ust, ad, alt, dugme, renk) {
    return '<a class="yn-buyuk ' + (renk || "") + '" href="' + esc(href) + '"><span class="yn-buyuk-ust">' + esc(ust) + "</span><b>" + esc(ad) + "</b>" + (alt ? "<span class=\"yn-buyuk-alt\">" + esc(alt) + "</span>" : "") +
      '<span class="yn-dugme">' + esc(dugme) + "</span></a>";
  }
  function devamKarti(O, bos) {
    var b = devamBirimi(O);
    if (!b) return buyuk("./dilyolu.html", "DİL YOLU", "Öğrenmeye başla", "Seviyene uygun ilk birimden başlarsın.", "Başla", "yesil");
    var x = O[b], ad = birimAd(b), sira = (x.dersler || []).filter(function (d) { return !d.bitti; })[0];
    var alt = (ad.tr ? ad.tr + " · " : "") + (x.dersler ? x.dersBitti + "/" + x.dersler.length + " ders bitti · " : "") + "bölüm %" + x.yuzde + " · tekrar %" + (x.tekrar || 0);
    return buyuk("./dilyolu.html?mod=" + encodeURIComponent(b) + "&tur=kalip", bos ? "KALDIĞIN YER" : "DİL YOLU · KALDIĞIN YER", ad.en, alt, sira ? "Devam et · Ders " + sira.no : "Birimi tekrar et", "yesil");
  }

  /* ---------- sekmeler ---------- */
  function bugun(kap) {
    var lv = seviye(), sa = new Date().getHours();
    kap.innerHTML = baslik(sa < 12 ? "Günaydın" : sa < 18 ? "İyi günler" : "İyi akşamlar", new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })) +
      '<div id="ynDevam"><div class="yn-buyuk yn-iskelet"></div></div>' +
      '<section class="yn-grup"><h2>Deniz\'in bugünkü planı</h2><div id="ynPlan" class="yn-liste"><p class="yn-silik">Plan hazırlanıyor…</p></div></section>' +
      '<section class="yn-grup"><h2>İlerleme</h2><div class="yn-sayilar" id="ynSayi"></div>' +
      '<div class="yn-liste">' + satir("./ilerleme.html", "Ayrıntılı ilerleme", "Birimler, beceriler, son 30 gün") + satir("./koc-paneli.html", "Koçluk paneli", "Deniz: neredeyim, hedeflerim, notlar") + "</div></section>";
    Promise.all([ozet(), tekrarBekleyen()]).then(function (a) {
      var O = a[0] || {}, due = a[1];
      $("ynDevam").innerHTML = devamKarti(O, true);
      var bs = Object.keys(O).filter(function (k) { return O[k].seviye === lv; }), y = 0, db = 0, dt = 0;
      bs.forEach(function (k) { y += O[k].yuzde; db += O[k].dersBitti || 0; dt += (O[k].dersler || []).length; });
      $("ynSayi").innerHTML =
        '<div><b>' + bugunDk() + ' dk</b><span>bugün çalıştın</span></div>' +
        '<div><b>' + due + '</b><span>tekrar bekliyor</span></div>' +
        '<div><b>' + lv + ' %' + (bs.length ? Math.round(y / bs.length) : 0) + '</b><span>' + esc(SEVIYE_AD[lv] || "") + ' · ' + db + '/' + dt + ' ders</span></div>';
    });
    plan();
  }
  function betik(src, ad) {
    return new Promise(function (res) {
      if (global[ad]) return res();
      var s = document.createElement("script"); s.src = src; s.onload = function () { res(); }; s.onerror = function () { res(); }; document.head.appendChild(s);
    });
  }
  function planCiz(G) {
    var kap = $("ynPlan"); if (!kap) return;
    var D = global.DHKocDeniz;
    if (!G || !G.plan || !G.plan.length || !D) { kap.innerHTML = '<p class="yn-silik">Deniz bugünün planını hazırlıyor… Hazır olunca burada görünür.</p>'; return; }
    var dur = D.adimDurumlari(G.plan), ilk = null, no = 0;
    kap.innerHTML = (G.ozet ? '<p class="yn-deniz">“' + esc(G.ozet) + '”</p>' : "") + dur.map(function (x) {
      var aktif = !x.tamam && !ilk; if (aktif) ilk = x;
      return '<a class="yn-satir' + (x.tamam ? " bitti" : "") + (aktif ? " sonraki" : "") + '" href="./' + esc(x.url) + '"><span class="yn-satir-ikon" aria-hidden="true">' + (x.tamam ? "✓" : String(++no)) + '</span><span class="yn-satir-yazi"><b>' + esc(x.ad) + " · " + (+x.a.dk || 0) + " dk</b>" +
        (x.a.neden ? "<span>" + esc(x.a.neden) + "</span>" : "") + "</span>" + IK.ok + "</a>";
    }).join("");
  }
  function plan() {
    var onbellek = lsOku("dh-koc-gun-" + yerelGun(), null);
    betik("./dh-koc-kilavuz.js?v=3", "DHKocKilavuz")
      .then(function () { return betik("./dh-koc-beyin.js?v=10", "DHKocBeyin"); })
      .then(function () { return betik("./dh-koc-deniz.js?v=10", "DHKocDeniz"); })
      .then(function () { return betik("./dh-koc-modu.js?v=7", "DHKocModu"); })
      .then(function () {
        if (onbellek) planCiz(onbellek);
        if (!global.DHKocDeniz || !global.DHKocDeniz.gunluk) return;
        return global.DHKocDeniz.gunluk(false, function (ara) { if (!onbellek) planCiz(ara); }).then(planCiz);
      }).catch(function () { planCiz(onbellek); });
  }

  function ogren(kap) {
    kap.innerHTML = baslik("Öğren", "Birim birim 10 cümlelik dersler") + '<div id="ynDevam"><div class="yn-buyuk yn-iskelet"></div></div>' +
      grup("Başka yollarla çalış", [
        satir("./dilyolu.html", "Dil Yolu: bütün birimler", "Seviyeler, birimler, dilbilgisi haritası", IK.yol),
        satir("./index-app.html", "Cümle listesi", "Modül kartlarıyla cümle cümle çalışma"),
        satir("./kelime-ogren.html", "Kelimeler", "Kelime kartları"),
        satir("./practice.html", "Yazarak üret", "Türkçesini gör, İngilizcesini yaz; dinleyerek çalış"),
        satir("./phrasal-verbs.html", "Öbek fiiller", "Phrasal verb listesi ve alıştırması")
      ]);
    ozet().then(function (O) { $("ynDevam").innerHTML = devamKarti(O || {}, false); });
  }
  function konus(kap) {
    kap.innerHTML = baslik("Konuş", "Deniz'le konuş, telaffuzunu geliştir") +
      buyuk("./konuskan.html", "KONUŞKAN", "Deniz'le konuş", "Görüntülü ders, rol yapma, serbest sohbet", "Konuşkan'ı aç", "mavi") +
      grup("Diğer konuşma çalışmaları", [
        satir("./dilyolu.html#konus", "Konuşma pratiği", "Birimin cümlelerini sesli söyle, kelime kelime puan al"),
        satir("./teacher.html", "Cümle öğretmeni", "Bir cümleyi adım adım açıklar"),
        satir("./sesdalga.html", "Telaffuz", "Ses dalgası, düet, ağız hareketleri"),
        satir("./sesli-calis.html", "Sesli çalış", "Eller serbest: dinle, söyle"),
        satir("./chat.html", "Fotoğraflı sohbetler", "Otel, havaalanı, doktor, restoran"),
        satir("./ders-defteri.html", "Ders defterim", "Konuşkan derslerinden notlar")
      ]);
  }
  function tekrar(kap) {
    kap.innerHTML = baslik("Tekrar", "Unutmak üzere olduklarını doğru zamanda tekrar et") + '<div id="ynTekrar"><div class="yn-buyuk yn-iskelet"></div></div>' +
      grup("", [satir("#", "Not defterim", "Kendi notların; her ekranda üstteki not simgesiyle de açılır").replace("<a ", "<a data-not-defteri "),
        satir("./hata-defteri.html", "Hata defteri", "Yaptığın hatalar ve doğruları"),
        satir("./dilyolu.html#tekrar/dilbilgisi", "Dilbilgisi haritası", "Hangi konuda güçlüsün, hangisini geliştirmelisin"),
        satir("./dilyolu.html#tekrar/cumle", "Cümle bilgisi", "Zayıf, orta ve güçlü cümlelerin")]);
    tekrarBekleyen().then(function (n) {
      $("ynTekrar").innerHTML = buyuk("./tekrar.html", "TEKRAR", n ? n + " cümle tekrar bekliyor" : "Bugünlük tekrar yok", n ? "Birkaç dakikada bitir; aralıkları sistem ayarlar." : "Yine de istersen zorlandıklarını çalışabilirsin.", n ? "Tekrara başla" : "Tekrar ekranını aç", "turuncu");
    });
  }
  function diger(kap) {
    kap.innerHTML = baslik("Diğer") +
      grup("Kendi içeriğin", [satir("./modullerim.html", "Modüllerim", "Kendi ürettiğin modüller"), satir("./cumle-bankam.html", "Cümle bankam", "Kendi cümle dosyan"), satir("./foto-ekle.html", "Fotoğraftan ekle", "Fotoğraftaki cümleleri tara, ekle")]) +
      grup("Video ve okuma", [satir("./youtube-egitim.html", "YouTube eğitim", "Videodan çalışma"), satir("./videopractice.html", "Videoyla okuma", ""), satir("./library.html", "Kütüphane", "Okuma metinleri"), satir("./immersive.html", "İngilizceyi yaşa", "")]) +
      grup("Profil ve ayarlar", [satir("./seviye-testi.html", "Seviye testi", ""), satir("./profil.html", "Öğrenme profili", "Amaçlar, tercihler"), satir("./avatar-ayarlari.html", "Avatar ve ses", "Deniz'in görünüşü ve sesi"), satir("./ogretmen-ozeti.html", "Öğretmenine götür", "Aylık özet çıktısı"), satir("./kilavuz.html", "Kullanım kılavuzu", "")]) +
      grup("Sistem", [satir("./menu.html", "Bütün ekranlar (eski menü)", "Eski görünüme geçer").replace('<a ', '<a data-eski '), satir("./veri-gizlilik.html", "Gizlilik ve veri", ""), satir("./pwa-hard-reset.html", "Uygulamayı temizle", "Sorun olursa")]) +
      '<button type="button" class="yn-eski" id="ynEski">Eski görünüme dön</button>';
    $("ynEski").onclick = function () { try { sessionStorage.removeItem("dh-yeni-gorunum"); } catch (e) {} location.href = "./index.html"; };
  }

  var SEKME = { bugun: bugun, ogren: ogren, konus: konus, tekrar: tekrar, diger: diger };
  function rota() {
    var h = (location.hash || "#bugun").slice(1); if (!SEKME[h]) h = "bugun";
    var kap = $("yn"); kap.className = "yn yn-" + h; SEKME[h](kap); window.scrollTo(0, 0);
    try { global.DHGecis && global.DHGecis.isaretle && global.DHGecis.isaretle(); } catch (e) {}
  }
  global.addEventListener("hashchange", rota);
  /* başka sekmede ilerleme değişince özet yenilensin */
  global.addEventListener("dh-ilerleme", function () { _ozet = null; });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { _ozet = null; } });
  rota();
})(window);
