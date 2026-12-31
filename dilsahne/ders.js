/* dilsahne/ders.js — Yol haritası, tekrar ekranı ve ders oynatıcısı (9 Aralık 2026)
   --------------------------------------------------------------------
   YOL: seviye → bölüm (açılır kapanır) → patika: Ders 1, Ders 2, Ders 3, Tekrar, … , Okuma, Sahne testi.
        Ders = Dil Harita'nın ortak 10 cümlelik dersi (aynı kimlik: "<birim>|d|N"; başka uygulamada bitmişse burada da ✓).
   DERS: tanıtım kartları (resim / video sahnesi, ses, yavaş ses, Türkçe, okunuş, kullanım notu) → tanıma soruları
        (duyduğunu seç, çevirisini seç) → üretim soruları (kelimelerden kur, harflerle yaz, ne dersin?) → istenirse
        sesli söyle → son sahne: bir karakterle kısa diyalog (yapay zekâ bir kez yazar, önbellekte; yoksa prova).
        Yanlış cevaplar dersin sonunda bir kez daha sorulur. Sonuç: yıldız, puan, süre; seri ekranı.
   TEKRAR: 3 derste bir, o derslerin cümleleri; #tekrar = vakti gelen tekrar kartları (srs:).
   SAHNE TESTİ: bölümden 12 soru; %70 ve üstü ortak ilerlemede "kontrol" adımını işaretler. */
(function (global) {
  "use strict";
  var DS = global.DS, DY = global.DY, esc = DS.esc, $ = DS.$, $$ = DS.$$;

  /* ================= yardımcılar ================= */
  function sec(a, n, tohum) { return DY.karistir(a.slice(), tohum || Date.now() + Math.random()).slice(0, n); }
  function norm(x) { return String(x || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function kelimelerOf(en) { return String(en || "").replace(/[“”"]/g, "").split(/\s+/).filter(Boolean); }
  function tr(s) { return String(s.tr || "").trim(); }
  var SV_SIRA = ["A1", "A2", "B1", "B2", "C1"];

  function dugumler(b) {
    var out = [], kal = (b.dersler || []).filter(function (d) { return d.tur === "kalip"; }), grup = [], r = 0;
    kal.forEach(function (d, i) {
      out.push({ tip: "ders", id: d.id, d: d, ad: "Ders " + (i + 1), alt: d.baslik && d.baslik !== "Kalıplar" ? d.baslik : (d.ids || []).length + " cümle" });
      grup.push(d);
      if (grup.length === 3 || (i === kal.length - 1 && grup.length >= 2)) {
        r++; var ids = []; grup.forEach(function (x) { ids = ids.concat(x.ids || []); });
        out.push({ tip: "tekrar", id: b.ad + "|ds-r|" + r, ids: ids, ad: "Tekrar", alt: grup.length + " dersin cümleleri" }); grup = [];
      }
    });
    out.push({ tip: "oku", id: b.ad + "|ds-o", ad: "Okuma", alt: "Hikâye & diyalog" });
    out.push({ tip: "test", id: b.ad + "|ds-t", ad: "Sahne testi", alt: "12 soru · %70 geç" });
    if (!b.kullanici) out.push({ tip: "gorev", id: b.ad + "|ds-g", ad: "Gerçek görev", alt: "Deniz'le 3 tur · 4 boyutlu rubrik" });
    return out;
  }
  DS.dugumler = dugumler;
  function dugumBitti(n) {
    var d = DS.durum();
    if (n.tip === "ders") { if (d.ders[n.id]) return true; try { return DY.kendiBitti(n.d) || !!DY.disKaynak(n.d); } catch (e) { return false; } }
    if (n.tip === "oku") return !!d.okuma[n.id.replace(/\|ds-o$/, "")];
    if (n.tip === "test") return (+(d.ders[n.id] || {}).skor || 0) >= 70;
    if (n.tip === "gorev") { try { var im = global.DHIlerleme && DHIlerleme.birimDurum && DHIlerleme.birimDurum(n.id.replace(/\|ds-g$/, "")); return !!(im && im.sohbet); } catch (e) { return false; } }
    return !!d.ders[n.id];
  }
  DS.dugumBitti = dugumBitti;
  function birimDurum(b) {
    var n = dugumler(b), bit = n.filter(dugumBitti).length, ilk = null;
    for (var i = 0; i < n.length; i++) if (!dugumBitti(n[i])) { ilk = n[i]; break; }
    return { dugumler: n, bitti: bit, toplam: n.length, yuzde: n.length ? Math.round(bit / n.length * 100) : 0, sira: ilk };
  }
  DS.birimDurum = birimDurum;

  var IKON = {
    ders: '<path d="M7 5l11 7-11 7z" fill="currentColor"/>',
    tekrar: '<path d="M19 8a8 8 0 10 1 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    oku: '<path d="M4 5h6a3 3 0 013 3v12a2 2 0 00-2-2H4zM20 5h-6a3 3 0 00-3 3v12a2 2 0 012-2h7z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    test: '<path d="M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.4 6.7 19.3l1.1-5.9L3.4 9.3l6-.8z" fill="currentColor"/>',
    gorev: '<path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
    bitti: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function ikon(ad, boy) { return '<svg viewBox="0 0 24 24" width="' + (boy || 26) + '" height="' + (boy || 26) + '" aria-hidden="true">' + IKON[ad] + "</svg>"; }
  DS.ikon = ikon;

  /* ================= YOL ekranı ================= */
  var ACIK = {};   /* açık bölümler (bu oturum) */
  function gorSeviye() { try { var x = sessionStorage.getItem("ds-sv"); if (x) return x; } catch (e) {} return DS.seviye(); }
  DS.ekran("yol", function (ana) {
    var sv = gorSeviye();
    ana.innerHTML = '<section class="ds-kahraman" id="dsKahraman"><div class="ds-yukle">Yükleniyor…</div></section>' +
      '<div class="ds-svler" id="dsSvler" role="tablist" aria-label="Seviye"></div><div id="dsUniteler" class="ds-uniteler"></div>';
    DY.mufredat().then(function (mf) {
      return Promise.race([DY.ortakYenile ? DY.ortakYenile().catch(function () {}) : null, new Promise(function (r) { setTimeout(r, 2500); })]).then(function () { return mf; });
    }).then(function (mf) {
      if (!document.getElementById("dsUniteler")) return;
      /* uygulama geçişinden gelen bölüm */
      var hb = DS.hedefBirim; DS.hedefBirim = null;
      if (hb && mf.birimler[hb]) { var hbb = mf.birimler[hb]; sv = hbb.kullanici ? (hbb.tip === "video" ? "VID" : "MOD") : hbb.seviye; try { sessionStorage.setItem("ds-sv", sv); } catch (e) {} ACIK[hb] = 1; }
      svCiz(mf, sv);
      uniteCiz(mf, sv, hb);
      kahramanCiz(mf, sv, hb);
    }).catch(function () { var k = document.getElementById("dsKahraman"); if (k) k.innerHTML = '<div class="ds-bos">Müfredat yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.</div>'; });
  });
  function svCiz(mf, sv) {
    var p = DS.seviye(), h = SV_SIRA.map(function (x) {
      return '<button type="button" role="tab" data-sv="' + x + '" aria-selected="' + (x === sv) + '">' + x + (x === p ? "<small>Seviyen</small>" : "") + "</button>";
    }).join("");
    if (mf.moduller.length) h += '<button type="button" role="tab" data-sv="MOD" aria-selected="' + (sv === "MOD") + '">Modüllerim</button>';
    if (mf.videolar.length) h += '<button type="button" role="tab" data-sv="VID" aria-selected="' + (sv === "VID") + '">Videolarım</button>';
    var k = document.getElementById("dsSvler"); k.innerHTML = h;
    $$("[data-sv]", k).forEach(function (b) { b.onclick = function () { try { sessionStorage.setItem("ds-sv", b.getAttribute("data-sv")); } catch (e) {} DS.rota(); }; });
  }
  function birimlerOf(mf, sv) { return sv === "MOD" ? mf.moduller : sv === "VID" ? mf.videolar : (mf.seviyeler[sv] || []); }
  function siradakiBirim(mf, sv, hb) {
    var l = birimlerOf(mf, sv); if (!l.length) return null;
    if (hb && mf.birimler[hb]) return mf.birimler[hb];
    try { var a = global.DHIlerleme && global.DHIlerleme.aktif(); var ab = a && (a.m ? mf.birimler["M:" + a.m] : mf.birimler[a.b]); if (ab && l.indexOf(ab) >= 0 && birimDurum(ab).sira) return ab; } catch (e) {}
    for (var i = 0; i < l.length; i++) if (birimDurum(l[i]).sira) return l[i];
    return l[l.length - 1];
  }
  function kahramanCiz(mf, sv, hb) {
    var k = document.getElementById("dsKahraman"); if (!k) return;
    var b = siradakiBirim(mf, sv, hb), ad = DY.ad(), r = DS.rutbe();
    var selam = (function () { var s = new Date().getHours(); return s < 6 ? "İyi geceler" : s < 12 ? "Günaydın" : s < 18 ? "İyi günler" : "İyi akşamlar"; })();
    if (!b) { k.innerHTML = '<div class="ds-bos">Bu bölümde ders yok.</div>'; return; }
    var bd = birimDurum(b), n = bd.sira;
    var cando = (global.DHPedagoji && global.DHPedagoji.canDo) ? global.DHPedagoji.canDo(b.ad) : "";
    k.innerHTML = '<div class="ds-kh-ust"><div><p class="ds-kh-selam">' + esc(selam) + (ad ? ", " + esc(ad) : "") + '</p><p class="ds-kh-rutbe">' + esc(r.ad) + " · " + DS.toplamPuan() + " puan</p></div>" +
      '<a class="ds-kh-tekrar" href="#tekrar">' + ikon("tekrar", 18) + "<span>Tekrar</span></a></div>" +
      '<div class="ds-kh-kart"><span class="ds-kh-etiket">' + (n ? "Sıradaki sahne" : "Bölüm tamam") + "</span>" +
      "<h2>" + esc(n ? n.ad + (n.alt ? " · " + n.alt : "") : b.tr) + "</h2>" +
      '<p class="ds-kh-bolum">' + esc((b.no ? b.no + ". " : "") + b.tr) + (b.en && b.en !== b.tr ? " · " + esc(b.en) : "") + "</p>" +
      (cando ? '<p class="ds-kh-cando" style="margin:4px 0 10px;font-size:13px;line-height:1.4;opacity:.92">' + esc(cando) + "</p>" : "") +
      '<div class="ds-cubuk"><i style="width:' + bd.yuzde + '%"></i></div><p class="ds-kh-yuzde">Bölüm %' + bd.yuzde + " · " + bd.bitti + "/" + bd.toplam + " adım</p>" +
      '<button type="button" class="ds-btn" id="dsDevam">' + (n ? (bd.bitti ? "Devam et" : "Başla") : "Bölümü tekrar et") + "</button></div>";
    $("#dsDevam", k).onclick = function () { dugumAc(b, n || bd.dugumler[0]); };
    if (!kahramanCiz.yuklu) { kahramanCiz.yuklu = 1; DY.birimKayitlari(b).then(function () { if (document.getElementById("dsKahraman") === k) kahramanCiz(mf, sv, hb); kahramanCiz.yuklu = 0; }).catch(function () { kahramanCiz.yuklu = 0; }); }
  }
  function uniteCiz(mf, sv, hb) {
    var k = document.getElementById("dsUniteler"), l = birimlerOf(mf, sv);
    if (!l.length) { k.innerHTML = '<div class="ds-bos">Bu seviyede bölüm yok.</div>'; return; }
    var sir = siradakiBirim(mf, sv, hb);
    if (sir && !Object.keys(ACIK).some(function (x) { return l.some(function (b) { return b.ad === x; }); })) ACIK[sir.ad] = 1;
    var htmlList = l.map(function (b, i) {
      var bd = birimDurum(b), acik = !!ACIK[b.ad];
      var sarmal = (!b.kullanici && (i + 1) % 3 === 0)
        ? '<div class="ds-unite" style="padding:12px 16px;background:linear-gradient(135deg,#eef2ff,#ecfdf5);border:1px solid #c7d2fe;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' +
          '<div><b style="display:block;font-size:15px">🌀 Sarmal Sentez · Ünite ' + (i - 1) + '–' + (i + 1) + '</b><small style="color:#475569">Son 3 ünitenin kalıplarını karıştırarak kalıcılığı katla (10 soru)</small></div>' +
          '<button type="button" class="ds-btn kucuk" data-sarmal="' + (i - 2) + '">Sentez yap</button></div>'
        : "";
      var tikIkon = (global.DHGorsel && DHGorsel.uniteIkon) ? DHGorsel.uniteIkon(b) : null;
      var noHtml = bd.yuzde === 100
        ? ikon("bitti", 18)
        : (tikIkon ? '<span aria-hidden="true" style="font-size:18px;line-height:1">' + tikIkon.emoji + '</span>' : (b.no || i + 1));
      var noStil = (bd.yuzde === 100 || !tikIkon) ? "" : (' style="background:' + tikIkon.renk + '22;color:' + tikIkon.renk + ';border:1px solid ' + tikIkon.renk + '44"');
      return '<section class="ds-unite' + (bd.yuzde === 100 ? " tamam" : "") + '" data-b="' + esc(b.ad) + '">' +
        '<button type="button" class="ds-unite-b" aria-expanded="' + acik + '"><span class="ds-u-no"' + noStil + '>' + noHtml + "</span>" +
        '<span class="ds-u-ad"><b>' + esc(b.tr) + "</b><small>" + esc(b.en || "") + '</small></span><span class="ds-u-y">%' + bd.yuzde + '</span><svg class="ds-ok" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' +
        '<div class="ds-patika"' + (acik ? "" : " hidden") + "></div></section>" + sarmal;
    }).join("");
    /* Seviye mezuniyet kartı (v747) */
    var svI = SV_SIRA.indexOf(sv), sonrakiSv = (svI >= 0 && svI < SV_SIRA.length - 1) ? SV_SIRA[svI + 1] : null;
    if (svI >= 0) {
      htmlList += '<div class="ds-unite" style="padding:16px;background:linear-gradient(135deg,#5b3fd6,#0f7a5a);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
        '<div><b style="display:block;font-size:16px">🎓 ' + (sonrakiSv ? (sv + ' → ' + sonrakiSv + ' Seviye Mezuniyet Sınavı') : 'C1 Ustalık Kontrolü') + '</b>' +
        '<small style="color:rgba(255,255,255,.9)">4 beceride kendini ölç; %75 ile üst seviyeye resmen geç.</small></div>' +
        '<a class="ds-btn kucuk" style="background:#fff;color:#312e81;text-decoration:none" href="./pedagoji-studyo.html#mezuniyet">Sınava gir →</a></div>';
    }
    /* B1 İletişimsel Senaryo Üniteleri (v747 — 6 gerçek hayat köprüsü) */
    if (sv === "B1") {
      htmlList = '<div id="dsB1Senaryo"></div>' + htmlList;
    }
    k.innerHTML = htmlList;
    if (sv === "B1") b1SenaryoCiz(document.getElementById("dsB1Senaryo"));
    $$("[data-sarmal]", k).forEach(function (btn) {
      btn.onclick = function () {
        var basI = +btn.getAttribute("data-sarmal"), ucl = l.slice(basI, basI + 3);
        var coklu = ucl.map(function (ub) { return { b: ub, ids: sec(ub.ids || [], 4) }; });
        var tumIds = []; coklu.forEach(function (x) { tumIds = tumIds.concat(x.ids); });
        DS.dersBaslat({ tip: "tekrar", coklu: coklu, id: "sarmal|" + sv + "|" + basI, ids: tumIds.slice(0, 10), baslik: "Sarmal Sentez (" + sv + ")", b: ucl[0] });
      };
    });
    $$(".ds-unite", k).forEach(function (sec) {
      var b = mf.birimler[sec.getAttribute("data-b")], bt = $(".ds-unite-b", sec), p = $(".ds-patika", sec);
      function ac() { patikaCiz(p, b); DY.birimKayitlari(b).then(function () { patikaCiz(p, b); }).catch(function () {}); }
      if (ACIK[b.ad]) ac();
      bt.onclick = function () { var a = bt.getAttribute("aria-expanded") !== "true"; bt.setAttribute("aria-expanded", a); p.hidden = !a; if (a) { ACIK[b.ad] = 1; ac(); } else delete ACIK[b.ad]; };
    });
    var hedef = hb && k.querySelector('.ds-unite[data-b="' + (global.CSS && CSS.escape ? CSS.escape(hb) : hb) + '"]');
    if (hedef) setTimeout(function () { hedef.scrollIntoView({ block: "start", behavior: "smooth" }); }, 200);
  }
  function patikaCiz(p, b) {
    var bd = birimDurum(b), sira = bd.sira;
    var candoP = (global.DHPedagoji && global.DHPedagoji.canDo) ? global.DHPedagoji.canDo(b.ad) : "";
    var onTestBtn = (!b.kullanici && bd.yuzde < 70 && (b.ids || []).length >= 6)
      ? '<div style="margin:0 16px 12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="ds-btn kucuk ikincil" data-ontest="1">⚡ Bildiğini kanıtla (3 soru · temel dersleri atla)</button></div>'
      : "";
    p.innerHTML = (candoP ? '<p class="ds-ipucu" style="margin:4px 16px 10px;padding:10px 12px;border-radius:12px;background:rgba(91,63,214,.07);color:inherit;font-size:13px;line-height:1.45"><b>Hedef:</b> ' + esc(candoP) + "</p>" : "") +
      onTestBtn +
      '<ol class="ds-yolcuk">' + bd.dugumler.map(function (n, i) {
      var bit = dugumBitti(n), simdi = sira && sira.id === n.id;
      return '<li class="ds-dg tip-' + n.tip + (bit ? " bitti" : "") + (simdi ? " simdi" : "") + '" style="--i:' + i + '"><button type="button" data-n="' + i + '" aria-label="' + esc(n.ad + (n.alt ? ", " + n.alt : "") + (bit ? ", bitti" : "")) + '">' +
        '<span class="ds-dg-top">' + ikon(bit && n.tip === "ders" ? "bitti" : n.tip) + "</span>" + (simdi ? '<span class="ds-dg-bas">' + (bd.bitti ? "Devam" : "Başla") + "</span>" : "") +
        '<span class="ds-dg-ad"><b>' + esc(n.ad) + "</b>" + (n.alt ? "<small>" + esc(n.alt) + "</small>" : "") + "</span></button></li>";
    }).join("") + "</ol>" +
      (b.kullanici ? "" : '<div class="ds-unite-alt" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a href="./konuskan.html?birim=' + encodeURIComponent(b.ad) + '&ex=roleplay">Konuşkan\'da sohbet et</a> · <a href="./pedagoji-studyo.html?birim=' + encodeURIComponent(b.ad) + '#gorev">Gerçek Görev (4 Rubrik)</a></div>');
    var ot = p.querySelector("[data-ontest]");
    if (ot) ot.onclick = function () {
      DS.dersBaslat({ tip: "ontest", b: b, id: b.ad + "|ds-ot", ids: sec(b.ids || [], 3), baslik: "Ön-Test: " + b.tr });
    };
    $$("[data-n]", p).forEach(function (bt) { bt.onclick = function () { dugumAc(b, bd.dugumler[+bt.getAttribute("data-n")]); }; });
  }
  function dugumAc(b, n) {
    if (!n) return;
    if (n.tip === "oku") return DS.git("oku/" + encodeURIComponent(b.ad) + "/hikaye");
    if (n.tip === "gorev") { location.href = "./pedagoji-studyo.html?birim=" + encodeURIComponent(b.ad) + "#gorev"; return; }
    DS.dersBaslat({ tip: n.tip, b: b, n: n, id: n.id, ids: n.tip === "ders" ? n.d.ids : n.ids, baslik: n.ad + (n.alt ? " · " + n.alt : "") });
  }
  /* B1 İletişimsel Senaryo Üniteleri (data/b1-senaryolar.json) */
  var _b1P = null;
  function b1SenaryoCiz(kap) {
    if (!kap) return;
    _b1P = _b1P || fetch("./data/b1-senaryolar.json").then(function (r) { return r.json(); }).catch(function () { return null; });
    _b1P.then(function (d) {
      if (!d || !Array.isArray(d.units) || !kap.isConnected) return;
      kap.innerHTML = '<section class="ds-unite" style="padding:14px 16px;border:1px solid #a7f3d0;background:linear-gradient(180deg,#ecfdf5,#ffffff);color:#0f172a">' +
        '<div style="margin-bottom:10px"><b style="font-size:16px;color:#065f46">🌍 B1 İletişimsel Senaryo Köprüleri (6 Gerçek Hayat Ünitesi)</b>' +
        '<p class="ds-ipucu" style="margin:3px 0 0;color:#334155">B1 gramer ünitelerini gerçek hayat diyaloglarıyla birleştiren iletişimsel senaryolar:</p></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">' +
        d.units.map(function (u, idx) {
          return '<button type="button" data-b1s="' + idx + '" style="text-align:left;padding:11px 12px;border-radius:12px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font:inherit">' +
            '<b style="display:block;font-size:14px;color:#0f172a">' + esc(u.tr) + '</b>' +
            '<small style="display:block;color:#475569;font-size:12px;margin-top:2px">' + esc(u.en) + ' · ' + u.sentences.length + ' ifade</small></button>';
        }).join("") + '</div><div id="dsB1Detay" style="margin-top:10px"></div></section>';
      $$("[data-b1s]", kap).forEach(function (bt) {
        bt.onclick = function () {
          var u = d.units[+bt.getAttribute("data-b1s")], dt = $("#dsB1Detay", kap);
          if (!u || !dt) return;
          dt.innerHTML = '<div style="padding:12px;border-radius:12px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><b style="color:#0f172a">' + esc(u.tr) + ' (' + esc(u.en) + ')</b>' +
            '<button type="button" class="ds-btn kucuk" id="dsB1Calis">Ders olarak çalış →</button></div>' +
            '<p class="ds-ipucu" style="margin:0 0 10px;color:#334155"><b>Hedef:</b> ' + esc(u.canDo) + '</p>' +
            u.sentences.map(function (s, j) {
              return '<div style="padding:8px 0;border-top:1px solid #e2e8f0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:14.5px;color:#0f172a">' + esc(s.en) + '</b>' +
                '<button type="button" class="ds-btn kucuk ikincil" data-b1ses="' + j + '">🔊</button></div>' +
                '<div style="font-size:13px;color:#334155">' + esc(s.tr) + '</div>' +
                '<div style="font-size:12px;color:#b91c1c;margin-top:2px">Sık hata: ' + esc(s.commonMistake) + '</div>' +
                '<div style="font-size:12.5px;color:#0f766e;margin-top:2px">' + esc(s.aiExplain) + '</div></div>';
            }).join("") + '</div>';
          $$("[data-b1ses]", dt).forEach(function (sb) {
            sb.onclick = function () { var s = u.sentences[+sb.getAttribute("data-b1ses")]; if (s) DY.konus(s.en, { hiz: 0.96 }); };
          });
          $("#dsB1Calis", dt).onclick = function () {
            DS.dersBaslat({ tip: "ders", id: u.id + "|d|1", baslik: u.tr, customSentences: u.sentences, b: { ad: u.id + " " + u.en, tr: u.tr, en: u.en, seviye: "B1", kullanici: u.id } });
          };
        };
      });
    });
  }
  DS.dugumAc = dugumAc;
  DS.sonrakiDugum = function (b, id) {
    var n = dugumler(b), i = -1; for (var j = 0; j < n.length; j++) if (n[j].id === id) i = j;
    for (var k = i + 1; k < n.length; k++) if (!dugumBitti(n[k])) return n[k];
    for (k = 0; k < n.length; k++) if (!dugumBitti(n[k])) return n[k];
    return null;
  };

  /* ================= TEKRAR ekranı (vakti gelen kartlar) ================= */
  DS.ekran("tekrar", function (ana) {
    ana.innerHTML = '<section class="ds-sayfa"><h1>Tekrar</h1><p class="ds-alt-baslik">Unutmaya yüz tutan cümleler. Tekrar kartları Dil Harita ile ortak.</p><div id="dsTk" class="ds-kart-l"><div class="ds-yukle">Hesaplanıyor…</div></div></section>';
    Promise.all([DY.mufredat(), DY.kartlar(true)]).then(function (aa) {
      var mf = aa[0], kart = aa[1] || {}, simdi = Date.now(), vakit = [], zayif = [];
      for (var id in kart) if (kart.hasOwnProperty(id)) { var c = kart[id]; if (!c || !mf.idBirim[id]) continue; if ((+c.due || 0) <= simdi) vakit.push(id); else if (DY.olasilik(c) < 0.8) zayif.push(id); }
      vakit.sort(function (x, y) { return (+kart[x].due || 0) - (+kart[y].due || 0); });
      /* v746: FSRS-5 Akıllı Birikme Sıralaması + Leech tespiti */
      var lim = (global.DHPedagoji && global.DHPedagoji.ayar().gunlukTekrarLimit) || 25;
      var siraObj = (global.DHFSRS && DHFSRS.akilliSira)
        ? DHFSRS.akilliSira(vakit.map(function (id) { return { id: id, kart: kart[id] }; }), { limit: lim, simdi: simdi })
        : { liste: vakit.slice(0, lim).map(function (id) { return { id: id }; }), toplamBekleyen: vakit.length, bugunHedef: Math.min(lim, vakit.length), kalanBirikme: Math.max(0, vakit.length - lim), leechSayisi: 0 };
      var akilliVakit = siraObj.liste.map(function (x) { return x.id; });
      var k = document.getElementById("dsTk"); if (!k) return;
      var birikmeNot = siraObj.kalanBirikme > 0 ? "Bugünkü kritik hedef: " + siraObj.bugunHedef + " kart (birikme otomatik eritiliyor)" : "cümlenin tekrar vakti geldi";
      k.innerHTML = '<div class="ds-tk-kart"><b>' + (siraObj.kalanBirikme > 0 ? siraObj.bugunHedef : vakit.length) + "</b><span>" + birikmeNot + (siraObj.leechSayisi ? " · " + siraObj.leechSayisi + " zorlanan kart" : "") + "</span>" +
        '<button type="button" class="ds-btn" id="dsTkBas"' + (akilliVakit.length ? "" : " disabled") + ">Tekrar et" + (akilliVakit.length ? " (" + Math.min(12, akilliVakit.length) + ")" : "") + "</button></div>" +
        (siraObj.leechSayisi > 0 ? '<div class="ds-tk-kart ikinci"><b>🧲 ' + siraObj.leechSayisi + '</b><span>sülük kart (5+ kez yanlış) — ezber yerine kural kliniği önerilir</span><a class="ds-btn ikincil" style="text-decoration:none;text-align:center" href="./pedagoji-studyo.html#klinik">L1 Kliniğini aç →</a></div>' : '') +
        '<div class="ds-tk-kart ikinci"><b>' + zayif.length + '</b><span>cümle zayıflamaya başladı</span><button type="button" class="ds-btn ikincil" id="dsTkZ"' + (zayif.length ? "" : " disabled") + ">Güçlendir</button></div>" +
        (vakit.length || zayif.length ? "" : '<p class="ds-ipucu">Ders bitirdikçe cümleler buraya düşer. Şu an her şey yerli yerinde.</p>');
      function bas(ids, ad) {
        ids = ids.slice(0, 12);
        var gr = {}; ids.forEach(function (id) { var b = mf.idBirim[id]; (gr[b.ad] = gr[b.ad] || { b: b, ids: [] }).ids.push(id); });
        var lst = Object.keys(gr).map(function (x) { return gr[x]; });
        DS.dersBaslat({ tip: "tekrar", coklu: lst, id: "tekrar|" + DS.gunK(), ids: ids, baslik: ad, b: lst[0].b });
      }
      var b1 = document.getElementById("dsTkBas"), b2 = document.getElementById("dsTkZ");
      if (b1) b1.onclick = function () { bas(akilliVakit, "Akıllı tekrar"); };
      if (b2) b2.onclick = function () { bas(sec(zayif, 12), "Güçlendirme"); };
    });
  });

  /* ================= OYNATICI ================= */
  var O = null;      /* açık dersin durumu */
  var kapatiliyor = false;
  DS.oynaticiAcik = function () { return !!O; };
  DS._oyn = function () { return O; };   /* tanılama/test */
  function kok() { return document.getElementById("dsOyn"); }

  DS.dersBaslat = function (o) {
    if (O) return;
    O = { o: o, i: 0, adim: [], basla: Date.now(), not: {}, puan: 0, ilkDogru: 0, sayilan: 0, ortaToast: false, diyalog: null };
    var k = kok(); k.hidden = false; k.innerHTML = '<div class="ds-oyn-yukle"><div class="ds-perde"></div><p>Sahne hazırlanıyor…</p></div>';
    document.documentElement.classList.add("oy-acik", "ds-oyn-acik");
    try { history.pushState({ ds: 1 }, "", "#ders"); } catch (e) {}
    DY.aktifBeceri("dilbilgisi");
    var kayitP = o.customSentences ? Promise.resolve({
      hepsi: o.customSentences,
      byId: o.customSentences.reduce(function (m, x) { m[x.id] = x; return m; }, {})
    }) : (o.coklu ? Promise.all(o.coklu.map(function (g) { return DY.birimKayitlari(g.b); })).then(function (ks) {
      var hepsi = [], byId = {}; ks.forEach(function (k2) { hepsi = hepsi.concat(k2.hepsi); for (var x in k2.byId) byId[x] = k2.byId[x]; }); return { hepsi: hepsi, byId: byId };
    }) : DY.birimKayitlari(o.b));
    kayitP.then(function (kay) {
      if (!O) return;
      var ids = o.customSentences ? o.customSentences.map(function (x) { return x.id; }) : (o.ids || []);
      if (o.tip === "test") ids = sec(kay.hepsi.map(function (s) { return s.id; }), 12);
      if (o.tip === "ontest") ids = sec(kay.hepsi.map(function (s) { return s.id; }), 3);
      var cum = []; ids.forEach(function (id) { var s = kay.byId[id]; if (s && !cum.some(function (x) { return norm(x.en) === norm(s.en); })) cum.push(s); });
      if (o.tip === "tekrar" && cum.length > 10) cum = sec(cum, 10);
      if (cum.length < 2) { kapat(true); DS.toast("Bu derste yeterli cümle bulunamadı."); return; }
      O.cum = cum; O.havuz = kay.hepsi.length >= 6 ? kay.hepsi : kay.hepsi.concat(cum);
      O.adim = adimKur(o, cum);
      if (o.tip === "ders") diyalogHazirla(o, cum);
      try { if (o.b && !o.coklu && DY.modulZiyaret && o.n && o.n.d && o.n.d.mod) DY.modulZiyaret(o.n.d.mod); } catch (e) {}
      ciz();
    }).catch(function () { if (O) { kapat(true); DS.toast("Ders yüklenemedi. İnternet bağlantını kontrol et."); } });
  };

  /* ---------- adımlar ---------- */
  function yazHedef(s) {
    var w = kelimelerOf(s.en).map(function (x) { return x.replace(/[^A-Za-z]/g, ""); }).filter(function (x) { return x.length >= 3 && x.length <= 9 && !DS.DUR[x.toLowerCase()]; });
    if (!w.length) return "";
    w.sort(function (a, b) { return b.length - a.length; });
    return w[Math.min(w.length - 1, 1)] || w[0];
  }
  function uygunTur(t, s) {
    var n = kelimelerOf(s.en).length;
    if (t === "kur" && (n < 3 || n > 12)) return n > 12 ? "nedersin" : "dinle";
    if (t === "yaz" && !yazHedef(s)) return "kur";
    if (t === "nedersin" && !tr(s)) return "dinle";
    if (t === "ceviri" && !tr(s)) return "dinle";
    return t;
  }
  function adimKur(o, cum) {
    var A = [], konus = DY.dinleVar && DS.durum().ayar.konus && !(function () { try { return sessionStorage.getItem("ds-konus-yok"); } catch (e) { return ""; } })();
    if (o.tip === "ders") {
      /* v746 Mikro-Döngü (Çalışma Belleği Optimizasyonu):
         Eski 5 kart üst üste pasif "Anladım" yerine 2–3 cümlelik mikro-gruplar:
         2–3 yeni ifade tanıt → hemen aktif geri getirme → ardından karma üretim + 2 konuşma + diyalog. */
      var sv = (o.b && o.b.seviye) || DS.seviye();
      var grupBoy = /^(B2|C1|C2)$/.test(sv) ? 2 : 3;
      for (var g = 0; g < cum.length; g += grupBoy) {
        var gr = cum.slice(g, g + grupBoy);
        gr.forEach(function (s) { A.push({ tur: "kart", s: s }); });
        gr.forEach(function (s, i) { A.push({ tur: uygunTur(i % 2 ? "ceviri" : "dinle", s), s: s }); });
      }
      sec(cum, Math.min(6, cum.length)).forEach(function (s, i) { A.push({ tur: uygunTur(["kur", "yaz", "nedersin"][i % 3], s), s: s }); });
      if (konus) {
        var konusHavuz = sec(cum.filter(function (s) { return kelimelerOf(s.en).length <= 12; }).concat(cum), Math.min(2, cum.length));
        konusHavuz.forEach(function (s) { A.push({ tur: "soyle", s: s }); });
      }
      A.push({ tur: "diyalog" });
    } else {
      var T = o.tip === "ontest" ? ["nedersin", "kur", "yaz"] : (o.tip === "test" ? ["dinle", "nedersin", "kur", "ceviri", "yaz"] : ["nedersin", "dinle", "kur", "yaz", "ceviri"]);
      cum.forEach(function (s, i) { A.push({ tur: uygunTur(T[i % T.length], s), s: s }); });
      A = DY.karistir(A, Date.now());
    }
    return A;
  }

  /* ---------- çizim ---------- */
  function ilerleme() { var n = O.adim.length; return n ? Math.round(O.i / n * 100) : 0; }
  function ciz() {
    if (!O) return;
    var a = O.adim[O.i];
    if (!a) return sonuc();
    var k = kok();
    k.innerHTML = '<div class="ds-oyn-ust"><button type="button" class="ds-x" aria-label="Dersten çık">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
      '<div class="ds-oyn-cubuk" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + ilerleme() + '"><i style="width:' + ilerleme() + '%"></i></div>' +
      '<span class="ds-oyn-say">' + (O.i + 1) + "/" + O.adim.length + "</span>" +
      '<button type="button" class="ds-x ds-not-btn" aria-label="Not al" title="Not al"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 4h10l4 4v12H5z M15 4v4h4M8.5 12.5h7M8.5 16h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
      '<div class="ds-oyn-govde"></div><div class="ds-oyn-alt"></div>';
    $(".ds-x", k).onclick = cikSor;
    $(".ds-not-btn", k).onclick = function () { try { if (global.DHGecis && global.DHGecis.notAc) global.DHGecis.notAc({ yeni: true }); } catch (e) {} };
    var g = $(".ds-oyn-govde", k), alt = $(".ds-oyn-alt", k);
    (TUR[a.tur] || TUR.dinle)(a, g, alt);
    if (!O.ortaToast && O.i >= O.adim.length / 2 && O.adim.length > 8) { O.ortaToast = true; DS.toast(["Yarıyı geçtin, harika gidiyorsun!", "Sahne senin, devam!", "Çok iyi, yarısı bitti!"][Math.floor(Math.random() * 3)]); }
    var ilk = g.querySelector("[data-ilk]") || alt.querySelector("button:not([disabled])"); if (ilk) try { ilk.focus({ preventScroll: true }); } catch (e) {}
  }
  function ileri() { if (!O) return; O.i++; ciz(); }

  function sesBtn(metin, yavas) {
    return '<button type="button" class="ds-ses' + (yavas ? " yavas" : "") + '" data-ses="' + esc(metin) + '"' + (yavas ? ' data-yavas="1"' : "") + ' aria-label="' + (yavas ? "Yavaş dinle" : "Dinle") + '">' +
      (yavas ? '<span class="ds-yavas-y">0.6×</span>' :
        '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>') + "</button>";
  }
  function sesBagla(kutu) {
    $$("[data-ses]", kutu).forEach(function (b) {
      b.onclick = function () { b.classList.add("caliyor"); DY.konus(b.getAttribute("data-ses"), { hiz: b.getAttribute("data-yavas") ? 0.6 : DS.durum().ayar.hiz || 1 }).then(function () { b.classList.remove("caliyor"); }); };
    });
  }
  function soyle(metin, yavas) { return DY.konus(metin, { hiz: yavas ? 0.6 : DS.durum().ayar.hiz || 1 }); }

  function resimKutu(s) {
    var k = DS.el('<div class="ds-resim"><div class="ds-resim-bos"><span>' + esc(s.scenario || s.topic || "") + "</span></div></div>");
    if (s.videoId) {
      var bas = Math.max(0, Math.floor(+s.videoStartSeconds || 0)), son = Math.ceil(+s.videoEndSeconds || 0);
      k.innerHTML = '<button type="button" class="ds-video" aria-label="Sahneyi videoda izle"><img alt="" loading="lazy" src="https://i.ytimg.com/vi/' + encodeURIComponent(s.videoId) + '/hqdefault.jpg"><span>▶ Sahneyi izle</span></button>';
      $(".ds-video", k).onclick = function () {
        k.innerHTML = '<iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Video sahnesi" src="https://www.youtube.com/embed/' + encodeURIComponent(s.videoId) + "?autoplay=1&rel=0&playsinline=1&start=" + bas + (son > bas ? "&end=" + (son + 1) : "") + '"></iframe>';
      };
      return k;
    }
    Promise.resolve(DY.resim(s)).then(function (r) {
      if (!r || !r.src || !k.isConnected && !O) return;
      var img = new Image(); img.alt = ""; img.decoding = "async";
      img.onload = function () { k.innerHTML = ""; k.appendChild(img); if (r.kaynak) k.appendChild(DS.el('<small class="ds-resim-k">' + esc(r.kaynak) + "</small>")); k.classList.add("dolu"); };
      img.onerror = function () { DY.resimBozuk(s); };
      img.src = r.src;
    }).catch(function () {});
    return k;
  }

  /* kullanım notu: veride açıklama varsa o; yoksa alanlardan; istenirse yapay zekâ (önbellekte) */
  function notMetni(s) {
    var a = String(s.aiExplain || "").trim();
    if (a.length >= 30) return a;
    var p = [];
    if (s.pattern) p.push("Kalıp: " + s.pattern);
    if (s.grammar) p.push("Yapı: " + s.grammar);
    return p.join(" · ");
  }
  function notKutu(s) {
    var m = notMetni(s), zengin = String(s.aiExplain || "").trim().length >= 30;
    var k = DS.el('<div class="ds-not"><b>Ne zaman söylenir?</b><p></p></div>');
    $("p", k).textContent = m || "Bu cümlenin kullanım notu yok.";
    if (s.commonMistake && /❌/.test(s.commonMistake)) k.appendChild(DS.el('<p class="ds-hata-not">Sık hata: <s>' + esc(String(s.commonMistake).replace(/\s*❌\s*/g, "")) + "</s></p>"));
    /* v750: İnteraktif Zaman Çizelgesi / Edat Görsel Diyagramı (çevrimdışı SVG) */
    if (global.DHGorsel && DHGorsel.gramerDiyagram) {
      try {
        var dHtml = DHGorsel.gramerDiyagram(s);
        if (dHtml) k.appendChild(DS.el('<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#5b3fd6">🗺️ Görsel şemayı göster</summary><div style="margin-top:6px">' + dHtml + '</div></details>'));
      } catch (e) {}
    }
    if (!zengin && DY.yzVar()) {
      var bt = DS.el('<button type="button" class="ds-btn kucuk ikincil">Öğretmen açıklasın</button>'); k.appendChild(bt);
      var anahtar = "sahne-acik:v1:" + s.id;
      DY.kvOku(anahtar).then(function (v) { if (v) { $("p", k).textContent = v; bt.remove(); } });
      bt.onclick = function () {
        bt.disabled = true; bt.textContent = "Yazıyor…";
        DY.yz([{ role: "system", content: "Sen Türk öğrencilere İngilizce öğreten sıcak, net bir öğretmensin. Cevabın yalnız Türkçe düz metin, en çok 3 kısa cümle. Noktalama ve büyük harf konusunda uyarı yazma." },
          { role: "user", content: "Cümle: \"" + s.en + "\" (Türkçesi: " + (s.tr || "") + ", seviye " + (s.level || "") + ").\nBu cümle günlük hayatta hangi durumda söylenir, kalıbın anahtar noktası nedir? Örnek bir durum ver." }], { max_tokens: 260, temperature: 0.4, title: "Dil Sahne açıklama" })
          .then(function (t) { t = String(t && t.text || t || "").trim(); if (!t) throw 0; $("p", k).textContent = t; bt.remove(); DY.kvYaz(anahtar, t); })
          .catch(function () { bt.disabled = false; bt.textContent = "Öğretmen açıklasın"; DS.toast("Açıklama alınamadı. Biraz sonra tekrar dene."); });
      };
    }
    if (global.DHOgretmeneSor && DHOgretmeneSor.dugme) {
      var ogrSatir = DS.el('<div class="ds-not-aksiyon" style="margin-top:8px">' + DHOgretmeneSor.dugme(s.en, tr(s)) + "</div>");
      k.appendChild(ogrSatir);
      DHOgretmeneSor.isaretle(ogrSatir);
    }
    return k;
  }

  /* ---------- soru türleri ---------- */
  var TUR = {};
  TUR.kart = function (a, g, alt) {
    var s = a.s;
    var sv = s.level || (O && O.o && O.o.b && O.o.b.seviye) || DS.seviye();
    var trOkunus = (global.DHPedagoji && global.DHPedagoji.trOkunusAcik) ? global.DHPedagoji.trOkunusAcik(sv) : false;
    var ingOncelik = (global.DHPedagoji && global.DHPedagoji.ingilizceOncelik) ? global.DHPedagoji.ingilizceOncelik(sv) : false;
    var gorselCevirisiz = false;
    try { gorselCevirisiz = !!(global.DHPedagoji && DHPedagoji.ayar().gorselCevirisiz); } catch (e) {}
    var gizleTr = ingOncelik || gorselCevirisiz;
    g.innerHTML = '<div class="ds-kartt"><p class="ds-etiket">Yeni ifade' + (gorselCevirisiz ? ' · Görsel Öncelikli' : ingOncelik ? ' · İngilizce öncelikli' : '') + "</p></div>";
    var kt = $(".ds-kartt", g);
    kt.appendChild(resimKutu(s));
    kt.appendChild(DS.el('<div class="ds-en-satir"><p class="ds-en card-en">' + esc(s.en) + "</p>" + sesBtn(s.en) + sesBtn(s.en, true) + "</div>"));
    if (s.ipa || (trOkunus && s.trPron)) {
      kt.appendChild(DS.el('<p class="ds-ipa">' + esc(s.ipa || "") + (trOkunus && s.trPron ? ' <span>· “' + esc(s.trPron) + "”</span>" : "") + "</p>"));
    }
    /* v754–v755: Cümlede hareket fiili varsa gerçek foto/video + canlı animasyon + YouGlish klip göster */
    if (global.DHFiilMotoru && DHFiilMotoru.cumledeFiilBul && DHFiilMotoru.animSvg) {
      var mf = DHFiilMotoru.cumledeFiilBul(s.en);
      if (mf) {
        var mSorgu = mf.sorgu || mf.en;
        var mBox = DS.el('<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;margin:6px 0;border-radius:12px;background:var(--dh-yuzey-2,#f8fafc);border:1px solid var(--ds-cizgi,#cbd5e1)">' +
          '<div data-mterm="' + esc(mf.en) + '" data-msorgu="' + esc(mSorgu) + '" style="position:relative;width:88px;height:62px;flex:none;background:#fff;border-radius:8px;border:1px solid #e2e8f0;overflow:hidden;display:grid;place-items:center">' +
            '<svg viewBox="0 0 140 100" width="76" height="54">' + DHFiilMotoru.animSvg(mf) + '</svg>' +
          '</div>' +
          '<div style="flex:1;font-size:12.5px;line-height:1.35"><b style="color:var(--ds-mor-metin,#312e81)">🎬 ' + esc(mSorgu) + '</b>' + (mf.tr ? '<div style="opacity:.85">' + esc(mf.en + ' · ' + mf.tr) + '</div>' : '') + '</div>' +
          '<button type="button" class="ds-btn kucuk ikincil" data-dsklip="' + esc(mf.en) + '" data-dsklip-tr="' + esc(mf.tr || "") + '" data-dsklip-q="' + esc(mSorgu) + '" style="min-height:34px;padding:4px 9px;font-size:12px">🎞️ Video</button></div>');
        kt.appendChild(mBox);
        var kb = $("[data-dsklip]", mBox);
        if (kb) kb.onclick = function () { if (global.DHMedya && DHMedya.klipModalAc) DHMedya.klipModalAc(kb.getAttribute("data-dsklip"), kb.getAttribute("data-dsklip-tr"), kb.getAttribute("data-dsklip-q")); };
        if (global.DHMedya && DHMedya.bagla) DHMedya.bagla(mBox);
      }
    }
    /* v759: Cümleye özel GIF üretici + kayıtlı özel GIF gösterimi */
    if (global.DHGifUretici && DHGifUretici.modalAc) {
      var cgWrap = DS.el('<div style="margin:6px 0"><div class="ds-ozel-gif"></div><button type="button" class="ds-btn kucuk ikincil" style="min-height:34px;padding:4px 10px;font-size:12px">✨ Bu Cümleye Özel GIF Üret</button></div>');
      kt.appendChild(cgWrap);
      var cgSlot = $(".ds-ozel-gif", cgWrap), cgBtn = $("button", cgWrap);
      function ozelGoster(u) {
        if (!u || !cgSlot) return;
        cgSlot.innerHTML = '<div style="margin-bottom:6px;border-radius:12px;overflow:hidden;border:1.5px solid #cbd5e1;max-width:260px"><img src="' + esc(u) + '" alt="' + esc(s.en) + '" style="width:100%;height:auto;display:block"></div>';
      }
      if (global.DHMedya && DHMedya.ozelGifOku) {
        DHMedya.ozelGifOku(s.en).then(function (rec) { if (rec && rec.url) ozelGoster(rec.url); });
      }
      cgBtn.onclick = function () {
        DHGifUretici.modalAc(s.en, tr(s), s.en, function (u) { ozelGoster(u); });
      };
    }
    /* v750–v751: İsteğe bağlı Sözdizimi Renk Blokları + Tonlama & Melodi Eğrisi */
    if (global.DHGorsel && DHGorsel.sozdizimiBloklari) {
      var sz = DHGorsel.sozdizimiBloklari(s.en);
      if (sz) kt.appendChild(DS.el('<details style="margin:4px 0 6px"><summary style="cursor:pointer;font-size:12px;font-weight:700;color:#4f46e5">🧱 Cümle yapısı (renkli bloklar)</summary>' + sz + '</details>'));
    }
    if (global.DHGorsel && DHGorsel.tonlamaEgrisi) {
      var tn = DHGorsel.tonlamaEgrisi(s.en);
      if (tn) kt.appendChild(DS.el('<details style="margin:0 0 8px"><summary style="cursor:pointer;font-size:12px;font-weight:700;color:#0f766e">🎵 Tonlama &amp; vurgu melodisi</summary><div style="margin-top:4px">' + tn + '</div></details>'));
    }
    if (tr(s)) {
      if (gizleTr) {
        var cevWrap = DS.el('<div style="margin:6px 0 8px"><button type="button" class="ds-btn kucuk ikincil" id="dsKartTrBtn">Türkçe çeviriyi göster</button><p class="ds-tr card-tr" id="dsKartTrMetin" hidden style="margin-top:8px">' + esc(tr(s)) + "</p></div>");
        kt.appendChild(cevWrap);
        var tb = $("#dsKartTrBtn", cevWrap), tm = $("#dsKartTrMetin", cevWrap);
        tb.onclick = function () { tm.hidden = !tm.hidden; tb.textContent = tm.hidden ? "Türkçe çeviriyi göster" : "Türkçeyi gizle"; };
      } else {
        kt.appendChild(DS.el('<p class="ds-tr card-tr">' + esc(tr(s)) + "</p>"));
      }
    }
    if (global.DHGunluk && DHGunluk.gunlukKutuEl) {
      var gk = DHGunluk.gunlukKutuEl(s.en, tr(s));
      if (gk) kt.appendChild(gk);
    }
    kt.appendChild(notKutu(s));
    sesBagla(g);
    alt.innerHTML = '<button type="button" class="ds-btn genis" data-ilk>Anladım</button>';
    $("button", alt).onclick = ileri;
    soyle(s.en);
  };
  function secenekler(s, alan, n, mod) {
    /* v5: Minimal-fark çeldiriciler — tek kelimeyle şık elemeyi engeller */
    if (global.DHCeldirici) {
      if (alan === "en" && global.DHCeldirici.cumleCeldirici) {
        var rEn = global.DHCeldirici.cumleCeldirici(s, O.havuz, { adet: n, mod: mod || "nedersin" });
        if (rEn && rEn.liste && rEn.liste.length >= Math.min(2, n)) {
          return DY.karistir(rEn.liste.slice(0, n).concat([s.en]), Date.now() + Math.random());
        }
      } else if (alan === "tr" && global.DHCeldirici.trCeldirici) {
        var rTr = global.DHCeldirici.trCeldirici(s, O.havuz, { adet: n });
        if (rTr && rTr.liste && rTr.liste.length >= Math.min(2, n)) {
          return DY.karistir(rTr.liste.slice(0, n).concat([s.tr]), Date.now() + Math.random());
        }
      }
    }
    var hedefN = kelimelerOf(s.en).length, kendi = norm(s[alan]);
    var aday = O.havuz.filter(function (x) { return x[alan] && norm(x[alan]) !== kendi && norm(x.en) !== norm(s.en); });
    var yakin = aday.filter(function (x) { return Math.abs(kelimelerOf(x.en).length - hedefN) <= 3; });
    var l = sec(yakin.length >= n ? yakin : aday, n).map(function (x) { return x[alan]; });
    var gor = {}; l = l.filter(function (x) { var k2 = norm(x); if (gor[k2]) return false; gor[k2] = 1; return true; });
    return DY.karistir(l.concat([s[alan]]), Date.now() + Math.random());
  }
  function coktanSecmeli(a, g, alt, o) {
    var ops = secenekler(a.s, o.alan, 3, o.mod);
    g.innerHTML = '<div class="ds-soru"><p class="ds-etiket">' + esc(o.etiket) + "</p>" + (o.ust || "") + '<div class="ds-ops' + (o.alan === "tr" ? " tr" : "") + '" role="radiogroup">' +
      ops.map(function (x, i) { return '<button type="button" role="radio" aria-checked="false" class="ds-op" data-i="' + i + '"' + (i === 0 ? " data-ilk" : "") + ">" + esc(x) + "</button>"; }).join("") + "</div></div>";
    if (o.resim) $(".ds-soru", g).insertBefore(resimKutu(a.s), $(".ds-ops", g));
    sesBagla(g);
    alt.innerHTML = '<button type="button" class="ds-btn genis" disabled>Kontrol et</button>';
    var secili = -1, kb = $("button", alt);
    $$(".ds-op", g).forEach(function (b) { b.onclick = function () { $$(".ds-op", g).forEach(function (x) { x.setAttribute("aria-checked", "false"); }); b.setAttribute("aria-checked", "true"); secili = +b.getAttribute("data-i"); kb.disabled = false; }; });
    kb.onclick = function () {
      if (secili < 0) return;
      var v = ops[secili], ok = norm(v) === norm(a.s[o.alan]);
      $$(".ds-op", g).forEach(function (x, i) { x.disabled = true; if (norm(ops[i]) === norm(a.s[o.alan])) x.classList.add("dogru"); else if (i === secili) x.classList.add("yanlis"); });
      cevapla(a, ok, v, o.beceri);
    };
  }
  TUR.dinle = function (a, g, alt) {
    coktanSecmeli(a, g, alt, { alan: "en", mod: "dinleme", etiket: "Duyduğunu seç", beceri: "dinleme", ust: '<div class="ds-dinle-ust">' + sesBtn(a.s.en).replace("ds-ses", "ds-ses buyuk") + sesBtn(a.s.en, true) + "</div>" });
    setTimeout(function () { soyle(a.s.en); }, 250);
  };
  TUR.ceviri = function (a, g, alt) {
    coktanSecmeli(a, g, alt, { alan: "tr", mod: "ceviri", etiket: "Doğru çeviriyi seç", beceri: "okuma", ust: '<div class="ds-en-satir"><p class="ds-en">' + esc(a.s.en) + "</p>" + sesBtn(a.s.en) + "</div>" });
  };
  TUR.nedersin = function (a, g, alt) {
    coktanSecmeli(a, g, alt, { alan: "en", mod: "nedersin", etiket: "Bu durumda ne dersin?", beceri: "kelime", resim: true, ust: '<p class="ds-durum">' + esc(tr(a.s)) + "</p>" });
  };
  TUR.kur = function (a, g, alt) {
    var dogru = kelimelerOf(a.s.en), yalanci = [];
    if (global.DHCeldirici && global.DHCeldirici.yalanciTaslar) {
      yalanci = global.DHCeldirici.yalanciTaslar(a.s.en, O.havuz, 2);
    } else {
      O.havuz.some(function (x) { if (norm(x.en) === norm(a.s.en)) return false; kelimelerOf(x.en).forEach(function (w) { if (yalanci.length < 2 && !dogru.some(function (d) { return norm(d) === norm(w); }) && /^[A-Za-z']{2,}$/.test(w.replace(/[.,!?]/g, ""))) yalanci.push(w.replace(/[.,!?]$/, "")); }); return yalanci.length >= 2 && Math.random() < 0.5; });
    }
    var tas = DY.karistir(dogru.concat(yalanci).map(function (w, i) { return { w: w, i: i }; }), Date.now());
    g.innerHTML = '<div class="ds-soru"><p class="ds-etiket">Duyduğun cümleyi kur</p><div class="ds-dinle-ust">' + sesBtn(a.s.en).replace("ds-ses", "ds-ses buyuk") + sesBtn(a.s.en, true) + "</div>" +
      (tr(a.s) ? '<p class="ds-ipucu-tr">' + esc(tr(a.s)) + "</p>" : "") + '<div class="ds-kur-hat" aria-label="Cümlen" aria-live="polite"></div><div class="ds-taslar"></div></div>';
    var hat = $(".ds-kur-hat", g), tl = $(".ds-taslar", g), dizi = [];
    tas.forEach(function (t, j) {
      var b = DS.el('<button type="button" class="ds-tas"' + (j === 0 ? " data-ilk" : "") + ">" + esc(t.w) + "</button>");
      b.onclick = function () {
        if (b.parentNode === tl) { dizi.push(t); var c = DS.el('<button type="button" class="ds-tas secili">' + esc(t.w) + "</button>"); c.onclick = function () { dizi.splice(dizi.indexOf(t), 1); c.remove(); b.classList.remove("kullanildi"); b.disabled = false; kontrolDurum(); }; c._t = t; hat.appendChild(c); b.classList.add("kullanildi"); b.disabled = true; }
        kontrolDurum();
      };
      tl.appendChild(b);
    });
    sesBagla(g);
    alt.innerHTML = '<button type="button" class="ds-btn genis" disabled>Kontrol et</button>';
    var kb = $("button", alt);
    function kontrolDurum() { kb.disabled = !dizi.length; }
    kb.onclick = function () {
      var v = dizi.map(function (t) { return t.w; }).join(" "), ok = norm(v) === norm(a.s.en);
      $$(".ds-tas", g).forEach(function (x) { x.disabled = true; });
      hat.classList.add(ok ? "dogru" : "yanlis");
      cevapla(a, ok, v, "yazma");
    };
    setTimeout(function () { soyle(a.s.en); }, 250);
  };
  TUR.yaz = function (a, g, alt) {
    var hw = yazHedef(a.s), w = hw.toLowerCase(), harf = w.split("");
    var ek = "abcdefghiklmnoprstuwy".split("").filter(function (c) { return w.indexOf(c) < 0; });
    harf = harf.concat(sec(ek, 3));
    harf = DY.karistir(harf.map(function (c, i) { return { c: c, i: i }; }), Date.now());
    var re = new RegExp("\\b" + hw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
    var cumle = esc(a.s.en).replace(re, '<span class="ds-bosluk" aria-label="boşluk">' + hw.split("").map(function () { return "<i></i>"; }).join("") + "</span>");
    g.innerHTML = '<div class="ds-soru"><p class="ds-etiket">Eksik kelimeyi yaz</p><div class="ds-en-satir"><p class="ds-en ds-yaz-cumle no-wordpop">' + cumle + "</p>" + sesBtn(a.s.en) + "</div>" +
      (tr(a.s) ? '<p class="ds-ipucu-tr">' + esc(tr(a.s)) + "</p>" : "") +
      '<div class="ds-klavye">' + harf.map(function (h, j) { return '<button type="button" class="ds-harf" data-j="' + j + '"' + (j === 0 ? " data-ilk" : "") + ">" + esc(h.c) + "</button>"; }).join("") +
      '<button type="button" class="ds-harf sil" aria-label="Sil">⌫</button></div></div>';
    var yazilan = [], kutular = $$(".ds-bosluk i", g);
    function goster() { kutular.forEach(function (k2, i) { k2.textContent = yazilan[i] ? yazilan[i].c : ""; k2.classList.toggle("dolu", !!yazilan[i]); }); kb.disabled = yazilan.length !== w.length; }
    sesBagla(g);
    alt.innerHTML = '<button type="button" class="ds-btn genis" disabled>Kontrol et</button>';
    var kb = $("button", alt);
    $$(".ds-harf[data-j]", g).forEach(function (b) { b.onclick = function () { if (yazilan.length >= w.length) return; var h = harf[+b.getAttribute("data-j")]; yazilan.push({ c: h.c, b: b }); b.disabled = true; goster(); }; });
    $(".ds-harf.sil", g).onclick = function () { var x = yazilan.pop(); if (x) x.b.disabled = false; goster(); };
    kb.onclick = function () {
      var v = yazilan.map(function (x) { return x.c; }).join(""), ok = v === w;
      $$(".ds-harf", g).forEach(function (x) { x.disabled = true; });
      $(".ds-bosluk", g).classList.add(ok ? "dogru" : "yanlis");
      cevapla(a, ok, v, "yazma", { dogruGoster: hw });
    };
  };
  TUR.soyle = function (a, g, alt) {
    g.innerHTML = '<div class="ds-soru"><p class="ds-etiket">Sesli söyle</p><div class="ds-en-satir"><p class="ds-en">' + esc(a.s.en) + "</p>" + sesBtn(a.s.en) + sesBtn(a.s.en, true) + "</div>" +
      (tr(a.s) ? '<p class="ds-ipucu-tr">' + esc(tr(a.s)) + "</p>" : "") +
      '<button type="button" class="ds-mik" data-ilk aria-label="Konuşmaya başla"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0012 0M12 17v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
      '<p class="ds-duyulan" aria-live="polite">Mikrofona dokun ve cümleyi söyle.</p></div>';
    sesBagla(g);
    alt.innerHTML = '<button type="button" class="ds-btn genis ikincil">Şimdi konuşamıyorum</button>';
    $("button", alt).onclick = function () { a.atlandi = true; try { sessionStorage.setItem("ds-konus-yok", "1"); } catch (e) {} DS.toast("Bu oturumda sesli söyleme sorusu gelmeyecek."); ileri(); };
    var mik = $(".ds-mik", g), du = $(".ds-duyulan", g), dinliyor = false, dur = null, deneme = 0;
    mik.onclick = function () {
      if (dinliyor) { if (dur) dur(); return; }
      dinliyor = true; mik.classList.add("dinliyor"); du.textContent = "Dinliyorum…";
      DY.dinle({ ara: function (t) { du.textContent = t; }, dur: function (f) { dur = f; } }).then(function (r) {
        dinliyor = false; mik.classList.remove("dinliyor");
        var t = r.metin || "", adaylar = [t].concat(r.alt || []), puan = 0;
        adaylar.forEach(function (x) { puan = Math.max(puan, DY.benzerlik(a.s.en, x)); });
        deneme++;
        if (!t) { du.textContent = "Sesini duyamadım, tekrar dene."; return; }
        var ok = puan >= 0.75;
        du.innerHTML = "<b>Duyduğum:</b> " + esc(t) + " · %" + Math.round(puan * 100);
        if (ok || deneme >= 2) cevapla(a, ok, t, "konusma", { yeniden: false });
        else DS.toast("Biraz daha net söyle, bir hakkın daha var.");
      }, function (e) {
        dinliyor = false; mik.classList.remove("dinliyor");
        du.textContent = e && e.code === "not-allowed" ? "Mikrofon izni yok. Tarayıcı ayarlarından izin verebilirsin." : "Mikrofon açılamadı.";
      });
    };
  };

  /* ---------- son sahne: diyalog ---------- */
  function diyalogAnahtar(o) { return "sahne-diyalog:v1:" + o.id; }
  function diyalogGecerli(j) {
    if (!j || !Array.isArray(j.satirlar) || j.satirlar.length < 4 || j.satirlar.length > 12) return false;
    return j.satirlar.every(function (x) { return x && typeof x.en === "string" && x.en.length < 160 && (x.kim === "o" || (x.kim === "sen" && Array.isArray(x.yanlis) && x.yanlis.length >= 2)); }) && j.satirlar.some(function (x) { return x.kim === "sen"; });
  }
  function diyalogHazirla(o, cum) {
    O.diyalogP = DY.kvOku(diyalogAnahtar(o)).then(function (v) {
      if (diyalogGecerli(v)) return v;
      if (!DY.yzVar()) return null;
      var lv = (o.b && o.b.seviye) || DS.seviye();
      var hedef = cum.slice(0, 8).map(function (s, i) { return (i + 1) + ") " + s.en; }).join("\n");
      return DY.yz([
        { role: "system", content: "You write short, natural English mini-dialogues for Turkish learners. Reply with JSON only, no commentary." },
        { role: "user", content: "CEFR level: " + lv + ".\nTarget sentences (the LEARNER should say 3 or 4 of them, exactly or nearly exactly):\n" + hedef +
          "\n\nWrite a 6–8 line dialogue in one everyday real-life scene where these sentences fit naturally. A character speaks first, then turns alternate. Character lines: max 14 words, level " + lv + ".\n" +
          "For every learner line give 2 wrong replies that are grammatical but clearly do not fit the moment (not grammar traps).\n" +
          'JSON shape: {"sahne":"one-line scene in Turkish","karakter":"English first name","rol":"role in Turkish, e.g. garson","satirlar":[{"kim":"o","en":"...","tr":"Turkish translation"},{"kim":"sen","en":"...","tr":"...","yanlis":["...","..."]}]}\nNo real people or brand names.' }
      ], { max_tokens: 900, temperature: 0.6, title: "Dil Sahne diyalog" }).then(function (t) {
        var j = DY.jsonAyikla(t && t.text || t);
        if (!diyalogGecerli(j)) return null;
        j.satirlar = j.satirlar.map(function (x) { return { kim: x.kim, en: String(x.en).trim(), tr: String(x.tr || "").trim(), yanlis: (x.yanlis || []).slice(0, 2).map(String) }; });
        j.yz = 1; DY.kvYaz(diyalogAnahtar(o), j); return j;
      }).catch(function () { return null; });
    }).catch(function () { return null; });
  }
  /* yapay zekâ yoksa: prova — karakter durumu Türkçe söyler, sen İngilizcesini seçersin */
  function provaKur(cum) {
    var sc = sec(cum, Math.min(4, cum.length)), sat = [];
    sc.forEach(function (s) {
      var y = secenekler(s, "en", 2).filter(function (x) { return norm(x) !== norm(s.en); }).slice(0, 2);
      sat.push({ kim: "o", en: "", tr: "Şunu söylemek istiyorsun: “" + tr(s) + "”" }); sat.push({ kim: "sen", en: s.en, tr: tr(s), yanlis: y });
    });
    return { sahne: "Prova: Deniz durumları söylüyor, sen İngilizcesini seçiyorsun.", karakter: "Deniz", rol: "öğretmen", satirlar: sat, prova: 1 };
  }
  TUR.diyalog = function (a, g, alt) {
    g.innerHTML = '<div class="ds-oyn-yukle kucuk"><div class="ds-perde"></div><p>Son sahne kuruluyor…</p></div>'; alt.innerHTML = "";
    Promise.race([O.diyalogP || Promise.resolve(null), new Promise(function (r) { setTimeout(function () { r(null); }, 9000); })]).then(function (j) {
      if (!O || O.adim[O.i] !== a) return;
      j = j || provaKur(O.cum); O.diyalog = j;
      var harf = (j.karakter || "D").charAt(0).toUpperCase();
      g.innerHTML = '<div class="ds-diyalog"><p class="ds-etiket">Son sahne' + (j.prova ? " · prova" : "") + "</p>" + '<p class="ds-sahne">' + esc(j.sahne || "") + "</p>" +
        '<div class="ds-kisi"><span class="ds-avatar">' + esc(harf) + "</span><b>" + esc(j.karakter || "Deniz") + "</b>" + (j.rol ? "<small>" + esc(j.rol) + "</small>" : "") + '</div><div class="ds-sohbet" aria-live="polite"></div></div>';
      var sb = $(".ds-sohbet", g), i = 0, hataVar = false;
      function balon(x, sen) {
        var b = DS.el('<div class="ds-balon ' + (sen ? "sen" : "o") + '"><p class="' + (x.en ? "ds-b-en" : "ds-b-tr-yalniz") + '">' + esc(x.en || x.tr) + "</p>" + (x.en && x.tr ? '<button type="button" class="ds-b-cevir">Çeviri</button><p class="ds-b-tr" hidden>' + esc(x.tr) + "</p>" : "") + (x.en ? sesBtn(x.en) : "") + "</div>");
        var cv = $(".ds-b-cevir", b); if (cv) cv.onclick = function () { var p = $(".ds-b-tr", b); p.hidden = !p.hidden; cv.textContent = p.hidden ? "Çeviri" : "Gizle"; };
        sb.appendChild(b); sesBagla(b); b.scrollIntoView({ block: "end", behavior: "smooth" });
        return b;
      }
      function adim() {
        var x = j.satirlar[i];
        if (!x) { alt.innerHTML = '<button type="button" class="ds-btn genis">Sahneyi bitir</button>'; $("button", alt).onclick = function () { a.puan = hataVar ? 5 : 10; O.puan += a.puan; ileri(); }; $("button", alt).focus(); return; }
        if (x.kim === "o") { balon(x, false); if (x.en) soyle(x.en); i++; alt.innerHTML = ""; setTimeout(adim, x.en ? 900 : 400); return; }
        var ops = DY.karistir([x.en].concat(x.yanlis.slice(0, 2)), Date.now());
        alt.innerHTML = '<div class="ds-cevaplar">' + ops.map(function (o2, k2) { return '<button type="button" class="ds-op" data-k="' + k2 + '">' + esc(o2) + "</button>"; }).join("") + "</div>";
        $$(".ds-op", alt).forEach(function (b) {
          b.onclick = function () {
            var v = ops[+b.getAttribute("data-k")];
            if (norm(v) === norm(x.en)) { i++; alt.innerHTML = ""; balon(x, true); soyle(x.en).then(function () { setTimeout(adim, 250); }); }
            else { b.classList.add("yanlis"); b.disabled = true; hataVar = true; DS.toast("Bu cevap sahneye uymuyor, bir daha dene."); }
          };
        });
        var f = $(".ds-op", alt); if (f) f.focus({ preventScroll: true });
      }
      adim();
    });
  };

  /* ---------- cevap ve geri bildirim ---------- */
  function cevapla(a, ok, verilen, beceri, ek) {
    ek = ek || {};
    var s = a.s, n = O.not[s.id] = O.not[s.id] || { ilk: null, son: false };
    if (!a.yeniden) { O.sayilan++; if (ok) O.ilkDogru++; if (n.ilk === null) n.ilk = ok; }
    if (n.ilk === null) n.ilk = ok;
    n.son = ok;
    var p = ok ? (a.yeniden ? 2 : 4) : 0; O.puan += p;
    DY.cevap(ok, beceri, { hedef: s.en, cevap: verilen || "", konular: s.grammar ? [s.grammar] : [], kaynak: "dilsahne" });
    if (!ok) { DY.hata(s, verilen, { source: "dilsahne" }); if (!a.yeniden && ek.yeniden !== false) O.adim.push(Object.assign({}, a, { yeniden: true })); }
    var k = kok(), alt = $(".ds-oyn-alt", k);
    var ogrYanlis = (!ok && global.DHOgretmeneSor && DHOgretmeneSor.dugme) ? " " + DHOgretmeneSor.dugme(s.en, tr(s)) : "";
    var gb = DS.el('<div class="ds-geri ' + (ok ? "ok" : "yanlis") + '" role="status"><div class="ds-geri-ic"><b>' + (ok ? ["Harika!", "Doğru!", "Çok iyi!", "Aynen öyle!"][Math.floor(Math.random() * 4)] : "Doğrusu:") + "</b>" +
      (ok ? "" : '<p class="ds-geri-en">' + esc(ek.dogruGoster ? ek.dogruGoster + " → " + s.en : s.en) + "</p>" + (tr(s) ? '<p class="ds-geri-tr">' + esc(tr(s)) + "</p>" : "")) +
      (ok ? "" : '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px">' + sesBtn(s.en) + ogrYanlis + "</div>") + '</div><button type="button" class="ds-btn genis">Devam</button></div>');
    alt.innerHTML = ""; alt.appendChild(gb); sesBagla(gb);
    if (!ok && global.DHOgretmeneSor && DHOgretmeneSor.isaretle) DHOgretmeneSor.isaretle(gb);
    var b = $(".ds-btn", gb); b.onclick = ileri; b.focus({ preventScroll: true });
    if (ok) {
      O._seri = (O._seri || 0) + 1;
      if (global.DHTema) global.DHTema.ses(O._seri >= 3 && O._seri % 3 === 0 ? "seri" : "dogru");
      else try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {}
    } else {
      O._seri = 0;
      if (global.DHTema) global.DHTema.ses("yanlis");
      soyle(s.en);
    }
  }

  /* ---------- çıkış ---------- */
  function cikSor() {
    if (!O) return;
    if (O.i === 0) return kapat();
    DS.acPanel('<h3>Dersten çıkılsın mı?</h3><p>Bu dersteki ilerlemen kaydedilmez. Cevapların ve hataların yine de tekrar listene işlendi.</p><div class="ds-panel-btn"><button type="button" class="ds-btn" id="dsKal">Devam et</button><button type="button" class="ds-btn ikincil tehlike" id="dsCik">Çık</button></div>', function (p) {
      $("#dsKal", p).onclick = DS.kapatPanel; $("#dsCik", p).onclick = function () { DS.kapatPanel(); kapat(); };
      $(".ds-panel-kapat", p).hidden = true;
    });
  }
  function kapat(sessiz) {
    if (!O) return;
    O = null; kapatiliyor = true;
    var k = kok(); k.hidden = true; k.innerHTML = "";
    document.documentElement.classList.remove("oy-acik", "ds-oyn-acik");
    try { speechSynthesis.cancel(); } catch (e) {}
    DY.aktifBeceri(null);
    if (location.hash === "#ders") { try { history.back(); } catch (e) {} setTimeout(function () { kapatiliyor = false; if (location.hash === "#ders") { history.replaceState(null, "", "#yol"); DS.rota(); } }, 400); }
    else { kapatiliyor = false; DS.rota(); }
  }
  DS.dersKapat = kapat;
  global.addEventListener("popstate", function () {
    if (kapatiliyor || !O) return;
    try { history.pushState({ ds: 1 }, "", "#ders"); } catch (e) {}
    if (document.querySelector(".ds-panel")) { DS.kapatPanel(); return; }
    if (O.bitti) kapat(); else cikSor();
  });

  /* ---------- sonuç ---------- */
  function sonuc() {
    var o = O.o, sure = Math.round((Date.now() - O.basla) / 1000), oran = O.sayilan ? O.ilkDogru / O.sayilan : 1;
    var skor = Math.round(oran * 100), yildiz = skor >= 90 ? 3 : skor >= 70 ? 2 : 1, gecti = o.tip === "ontest" ? skor === 100 : (o.tip !== "test" || skor >= 70);
    O.bitti = true;
    var tamamPuan = o.tip === "ontest" ? (gecti ? 40 : 5) : (o.tip === "test" ? (gecti ? 30 : 10) : 20);
    var puan = O.puan + tamamPuan;
    var d = DS.durum(), eski = d.ders[o.id] || {}, ilkBugun = !(d.gun[DS.gunK()] || {}).p;
    d.ders[o.id] = { t: Date.now(), skor: Math.max(+eski.skor || 0, skor), son: skor, yildiz: Math.max(+eski.yildiz || 0, yildiz), n: (+eski.n || 0) + 1 };
    /* Ünite Ön-Testi 3/3 geçildiyse: temel cümle derslerini otomatik tamamlandı işaretle! */
    if (o.tip === "ontest" && gecti && o.b && Array.isArray(o.b.dersler)) {
      o.b.dersler.filter(function (dd) { return dd.tur === "kalip"; }).forEach(function (dd) {
        d.ders[dd.id] = { t: Date.now(), skor: 100, son: 100, yildiz: 3, n: 1, atlandi: 1 };
        try { if (global.DHIlerleme && DHIlerleme.dersBitti && dd.ders) DHIlerleme.dersBitti(o.b.ad, dd.ders, { skor: 100, kaynak: "ontest" }); } catch (e) {}
      });
    }
    DS.kaydet(d);
    var hp = DS.puanEkle(puan, sure / 60);
    /* tekrar kartları: ilk denemede doğru → bildi; sonradan doğru → zorlandı; hiç → bilemedi */
    Object.keys(O.not).forEach(function (id) { var x = O.not[id]; DY.kartNotla(id, x.ilk ? 3 : x.son ? 2 : 1).catch(function () {}); });
    ortakIsle(o, skor, gecti);
    try { if (global.StudyTracker && global.StudyTracker.recordActivity) global.StudyTracker.recordActivity("lesson", 1, { source: "dilsahne" }); } catch (e) {}
    DY.ekranBitti(false);
    var kalkan = DS.kalkanKazan(); DS.basariKontrol();
    DY.aktifBeceri(null);
    var b = o.b, bd = b && !o.coklu ? birimDurum(b) : null, sonraki = b && !o.coklu ? DS.sonrakiDugum(b, o.id) : null;
    var dk = Math.floor(sure / 60), sn = sure % 60;
    var k = kok();
    k.innerHTML = '<div class="ds-sonuc"><div class="ds-yildizlar" aria-label="' + yildiz + ' yıldız">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= yildiz ? "on" : "") + '" style="--d:' + i + '">' + ikon("test", 46) + "</span>"; }).join("") + "</div>" +
      "<h2>" + (o.tip === "ontest" ? (gecti ? "⚡ Bildiğini kanıtladın! Temel dersler atlandı" : "Bu bölümde öğreneceklerin var") : o.tip === "test" ? (gecti ? "Sahne testini geçtin!" : "Bu sefer olmadı") : yildiz === 3 ? "Kusursuz performans!" : yildiz === 2 ? "Alkışlar senin için!" : "Sahneyi tamamladın") + "</h2>" +
      (o.tip === "ontest" ? '<p class="ds-ipucu">' + (gecti ? "3/3 doğru! Doğrudan Okuma ve Gerçek Görev adımına geçebilirsin." : "3/3 gerekirdi — kısa derslerle adım adım ilerleyelim.") + "</p>" : "") +
      (o.tip === "test" && !gecti ? '<p class="ds-ipucu">Geçmek için %70 gerekiyor. Dersleri tekrar edip yeniden dene.</p>' : "") +
      '<div class="ds-istat"><div><b>+' + puan + "</b><span>puan</span></div><div><b>%" + skor + "</b><span>ilk denemede doğru</span></div><div><b>" + (dk ? dk + " dk " : "") + sn + " sn</b><span>süre</span></div></div>" +
      (bd ? '<div class="ds-sonuc-bolum"><span>' + esc(b.tr) + '</span><div class="ds-cubuk"><i style="width:' + bd.yuzde + '%"></i></div><small>Bölüm %' + bd.yuzde + "</small></div>" : "") +
      '<details class="ds-ozet-l"><summary>Bu derste geçen cümleler (' + O.cum.length + ")</summary><ul>" + O.cum.map(function (s) {
        var x = O.not[s.id]; return '<li class="' + (x ? (x.ilk ? "ok" : "zor") : "") + '"><div><p class="ds-en">' + esc(s.en) + "</p><small>" + esc(tr(s)) + "</small></div>" + sesBtn(s.en) + "</li>";
      }).join("") + "</ul></details>" +
      '<div class="ds-sonuc-btn">' + (sonraki ? '<button type="button" class="ds-btn genis" id="dsSonraki">Sıradaki: ' + esc(sonraki.ad) + "</button>" : "") + (gecti && yildiz >= 2 ? '<button type="button" class="ds-btn genis ikincil" id="dsBasariKart">🏅 Başarı Kartı İndir (PNG)</button>' : '') + '<button type="button" class="ds-btn genis ' + (sonraki ? "ikincil" : "") + '" id="dsYola">Yola dön</button></div></div>';
    sesBagla(k);
    if (gecti && yildiz >= 2 && global.DHTema) { global.DHTema.ses("zafer"); if (yildiz === 3 || o.tip === "test" || o.tip === "ontest") global.DHTema.konfeti(); }
    var bk = document.getElementById("dsBasariKart");
    if (bk) bk.onclick = function () {
      if (global.DHTema) global.DHTema.basariKarti({ baslik: (b && b.tr) || o.baslik || "Sahne Tamamlandı", alt: "Dil Sahne · " + (o.baslik || "Ders"), seviye: (b && b.seviye) || DS.seviye(), skor: "%" + skor });
    };
    var bitir = function (sonra) {
      var go = function () { kapat(); if (sonra) setTimeout(function () { DS.dugumAc(b, sonraki); }, 450); };
      if (ilkBugun || kalkan || hp.yeniUlasti) seriEkrani(ilkBugun, kalkan, hp, go); else go();
    };
    var y = document.getElementById("dsYola"); y.onclick = function () { bitir(false); };
    var sbt = document.getElementById("dsSonraki"); if (sbt) sbt.onclick = function () { bitir(true); };
    (sbt || y).focus();
  }
  function ortakIsle(o, skor, gecti) {
    var I = global.DHIlerleme; if (!I || !o.b || o.coklu) return;
    try {
      var b = o.b, mid = b.kullanici || "";
      if (o.tip === "ders") {
        var dd = o.n && o.n.d;
        if (dd && dd.ders && !mid) { I.dersBitti(b.ad, dd.ders, { skor: skor, kaynak: "dilsahne" }); I.aktifYap(b.ad, { tur: "kalip", kaynak: "dilsahne" }); }
        else if (mid) { I.isle(null, "kalip", { skor: skor, kaynak: "dilsahne", modul: mid }); I.aktifYap("", { modul: mid, tur: "kalip", kaynak: "dilsahne" }); }
        else { I.isle(b.ad, "kalip", { skor: skor, kaynak: "dilsahne" }); I.aktifYap(b.ad, { tur: "kalip", kaynak: "dilsahne" }); if (dd && dd.kullanici) I.isle(null, "kalip", { skor: skor, kaynak: "dilsahne", modul: dd.kullanici }); }
      } else if (o.tip === "test" && gecti) {
        if (mid) I.isle(null, "kontrol", { skor: skor, kaynak: "dilsahne", modul: mid }); else I.isle(b.ad, "kontrol", { skor: skor, kaynak: "dilsahne" });
      }
    } catch (e) {}
  }
  function seriEkrani(ilkBugun, kalkan, hp, devam) {
    var r = DS.seri(), d = DS.durum(), k = kok();
    var hafta = "", gl = DS.doluGunler(), bg = DS.gunK();
    for (var i = 6; i >= 0; i--) { var g = DS.gunEkle(bg, -i), dt = new Date(+g.slice(0, 4), +g.slice(5, 7) - 1, +g.slice(8)); hafta += '<span class="' + (gl[g] === 2 ? "kalkan" : gl[g] ? "dolu" : "") + (i === 0 ? " bugun" : "") + '"><i>' + "PSÇPCCP".charAt((dt.getDay() + 6) % 7) + "</i>" + (gl[g] === 2 ? DS.KALKAN : gl[g] ? DS.ALEV : "") + "</span>"; }
    k.innerHTML = '<div class="ds-seri-ekran"><div class="ds-seri-alev">' + DS.ALEV.replace(/width="18" height="18"/, 'width="120" height="120"') + "<b>" + r.n + "</b></div>" +
      "<h2>" + (r.n > 1 ? r.n + " günlük seri!" : "Seri başladı!") + "</h2>" +
      "<p>" + (ilkBugun ? "Bugünün ilk sahnesini tamamladın. Yarın da gel, seri büyüsün." : "Bugün de sahnedesin.") + "</p>" +
      '<div class="ds-hafta">' + hafta + "</div>" +
      (kalkan ? '<p class="ds-kalkan-kazan">' + DS.KALKAN + " Seri kalkanı kazandın! Bir gün çalışamazsan serini korur. (" + d.kalkan.n + "/2)</p>" : "") +
      '<div class="ds-hedef-kutu">' + DS.halka(hp.gun, hp.hedef, 56) + "<div><b>" + Math.min(hp.gun, 9999) + " / " + hp.hedef + " puan</b><small>" + (hp.gun >= hp.hedef ? "Günlük hedef tamam!" : "Günlük hedefe " + (hp.hedef - hp.gun) + " puan kaldı") + "</small></div></div>" +
      '<button type="button" class="ds-btn genis" id="dsSeriTamam">Devam</button></div>';
    var b = document.getElementById("dsSeriTamam"); b.onclick = devam; b.focus();
  }
})(window);
