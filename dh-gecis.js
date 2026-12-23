/* dh-gecis.js — UYGULAMA DÜĞMELERİ (Dil Harita · Dil Yolu · Konuşkan · Dil Sahne)
   (9 Aralık: dördüncü uygulama Dil Sahne eklendi: ?birim= / ?modul= ile aynı birimi açar)
   ====================================================================
   Her ekranın en üstünde ince bir çubuk: bulunulan uygulama vurgulu, öbür
   ikisine basınca o uygulamadaki KARŞILIK ekran açılır. Bağlam = son çalışılan
   ortak birim (dh-ilerleme.js aktif birim) + bu ekranın çalışma türü.

     Bu ekran            Dil Harita              Dil Yolu                 Konuşkan
     kalıp / cümle       index-app ?mod=         dilyolu ?mod=&tur=kalip  ?birim=&ex=sentence
     kelime              kelime-ogren            dilyolu ?mod=            ?birim=&ex=word
     konuşma             sesli-calis ?mod=       dilyolu ?mod=&tur=konusma ?birim=
     sohbet / rol        chatmodul ?mod=         dilyolu ?mod=&tur=sohbet ?birim=&ex=roleplay
     kontrol testi       modul-testi ?module=    dilyolu ?mod=&tur=kontrol ?birim=
     tekrar              tekrar.html             #tekrar/cumle            ana sayfa
     ilerleme            ilerleme.html           #tekrar/dilbilgisi       #progress
     diğer               index.html (ana)        dilyolu (birim açık)     ?birim=
   Kullanıcı modülü (Modüllerim) bağlamında: modullerim.html · dilyolu ?modul= · konuskan ?modul=
   Karşılığı yoksa (bağlam yok) uygulamanın ana sayfası açılır.

   Ders sırasında gizli: Dil Yolu tam ekran alıştırması (html.oy-acik), Konuşkan
   görüntülü ders (html.vd-acik) ve açık alıştırma paneli, odak modu (html.dh-odak).
*/
(function (global) {
  "use strict";
  if (global.DHGecis) return;
  try { if (global.top !== global) return; } catch (e) { return; }

  var sayfa = decodeURIComponent((location.pathname.split("/").pop() || "index.html")).toLowerCase() || "index.html";
  if (/^(login|basla|pwa-reset|pwa-hard-reset|google-donus|veri-gizlilik)\.html$/.test(sayfa)) return;
  var BU = sayfa === "dilyolu.html" ? "dilyolu" : sayfa === "konuskan.html" ? "konuskan" : sayfa === "dilsahne.html" ? "dilsahne" : "dilharita";

  /* v746: BİRLEŞİK 5 SEKMELİ ANA GEZİNME (Bugün · Öğren · Konuş · Tekrar · Menü)
     Eski 4 ayrı uygulama adı (Dil Harita / Dil Yolu / Konuşkan / Dil Sahne) yerine
     kullanıcı tek bir bütünsel ürün görür. İsteyen localStorage "dh-gecis-mod"="uygulama"
     ile eski 4'lü uygulama çubuğuna dönebilir. */
  var ESKI_UYG_MOD = false;
  try { ESKI_UYG_MOD = localStorage.getItem("dh-gecis-mod") === "uygulama"; } catch (e) {}
  var YENI = false;
  try {
    if (sayfa === "index.html" || sayfa === "menu.html") sessionStorage.removeItem("dh-yeni-gorunum");
    YENI = !ESKI_UYG_MOD;
  } catch (e) { YENI = !ESKI_UYG_MOD; }
  var SEKMELER = [
    { id: "bugun",  ad: "Bugün",  href: "./index.html",    ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
    { id: "ogren",  ad: "Öğren",  href: "./dilsahne.html", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v16H6.5A2.5 2.5 0 0 0 4 21.5zM20 6.5A2.5 2.5 0 0 0 17.5 4H12v16h5.5a2.5 2.5 0 0 1 2.5 1.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' },
    { id: "konus",  ad: "Konuş",  href: "./konuskan.html", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' },
    { id: "tekrar", ad: "Tekrar", href: "./tekrar.html",   ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M19 8a8 8 0 1 0 1 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    { id: "diger",  ad: "Menü",   href: "./menu.html",     ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' }
  ];
  function sekmeOf() {
    if (sayfa === "index.html" || sayfa === "" || /^(koc-paneli|ilerleme|harita|rapor|aktivite|gunluk-takip|gemini-rapor-arsivi|ogretmen-ozeti)\.html$/.test(sayfa)) return "bugun";
    if (sayfa === "yeni.html") { var h = (location.hash || "#bugun").slice(1); return SEKMELER.some(function (x) { return x.id === h; }) ? h : "bugun"; }
    if (/^(dilsahne|dilyolu|pedagoji-studyo|index-app|kelime-ogren|practice|phrasal-verbs|pv-practice|modul-testi|ders|ogren|ogrenme-yolu|ozel-ders|library|modullerim|youtube-egitim|youtube-pratik|videopractice)\.html$/.test(sayfa)) return "ogren";
    if (/^(konuskan|teacher|teacher1|sesdalga|sesli-calis|chat[a-z0-9]*|ders-defteri|nasil-derim|immersive)\.html$/.test(sayfa)) return "konus";
    if (/^(tekrar|hata-defteri|akilli-tekrar|cumle-bankam)\.html$/.test(sayfa)) return "tekrar";
    return "diger";
  }

  var DH_TUR = {
    "index-app.html": "kalip", "practice.html": "kalip", "videopractice.html": "kalip", "ders.html": "kalip", "ogren.html": "kalip", "pv-practice.html": "kalip",
    "kelime-ogren.html": "kelime", "sesli-calis.html": "konusma", "sesdalga.html": "konusma", "chatmodul.html": "sohbet", "modul-testi.html": "kontrol",
    "tekrar.html": "tekrar", "akilli-tekrar.html": "tekrar", "ilerleme.html": "ilerleme", "hata-defteri.html": "ilerleme", "koc-paneli.html": "ilerleme", "rapor.html": "ilerleme"
  };
  function buTur() {
    var h = (location.hash || "").slice(1);
    if (BU === "dilyolu") { if (/^tekrar\/dilbilgisi/.test(h)) return "ilerleme"; if (/^tekrar/.test(h)) return "tekrar"; if (/^konus/.test(h)) return "konusma"; return "ana"; }
    if (BU === "konuskan") { if (h === "progress") return "ilerleme"; if (h === "learn") return "kalip"; return "ana"; }
    if (BU === "dilsahne") { if (/^ders/.test(h)) return "kalip"; if (/^kelime/.test(h)) return "kelime"; if (/^konus/.test(h)) return "sohbet"; if (/^profil/.test(h)) return "ilerleme"; if (/^tekrar/.test(h)) return "tekrar"; return "ana"; }
    return DH_TUR[sayfa] || "ana";
  }
  /* ---------- açık modül (5 Aralık: "modül sabit kalmalı" — uygulama değişince aynı modülde devam) ---------- */
  var K_SON_PARCA = "dh-son-parca-v1";
  function modulDizin() {
    try { if (global.DHModul && global.DHModul.liste) return global.DHModul.liste() || []; } catch (e) {}
    try { return JSON.parse(localStorage.getItem("dh-modul-dizin") || "[]") || []; } catch (e) { return []; }
  }
  function modulAdi(id) { var l = modulDizin(); for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) return String(l[i].ad || ""); return ""; }
  function modulId(ad) { ad = String(ad || "").trim(); var l = modulDizin(); for (var i = 0; i < l.length; i++) if (l[i] && String(l[i].ad || "").trim() === ad) return l[i].id; return ""; }
  function birimOf(parca) { return String(parca || "").replace(/\s*·\s*P\d+\s*$/, "").trim(); }
  /* Dil Harita'da şu an açık olan modül parçası: ?mod= / ?module= ya da cümle çalışmasının başlığı */
  function dhAcikParca() {
    try { var q = new URLSearchParams(location.search), m = q.get("mod") || q.get("module") || ""; if (m) return m.trim(); } catch (e) {}
    var t = document.querySelector(".study-title"); return t ? String(t.textContent || "").trim() : "";
  }
  function baglam() {
    var a = null; try { a = global.DHIlerleme && global.DHIlerleme.aktif ? global.DHIlerleme.aktif() : JSON.parse(localStorage.getItem("dh-aktif-birim-v1") || "null"); } catch (e) {}
    /* Dil Harita'da açık modül en güncel bağlamdır (listeden açılınca URL'de ?mod= olmaz; başlıktan okunur) */
    if (BU === "dilharita") {
      var p = dhAcikParca();
      if (p && /^[A-C][12]-M\d/.test(p) && !modulId(p)) {
        a = { b: birimOf(p), m: "" };
        try { var sp = JSON.parse(localStorage.getItem(K_SON_PARCA) || "{}") || {}; sp[birimOf(p)] = p; localStorage.setItem(K_SON_PARCA, JSON.stringify(sp)); } catch (e) {}
      } else if (p) { var id = modulId(p); if (id) a = { b: "", m: id }; }
      if (p && a && (a.b || a.m)) try { global.DHIlerleme && global.DHIlerleme.aktifYap && global.DHIlerleme.aktifYap(a.b, { modul: a.m, kaynak: "dilharita" }); } catch (e) {}
    }
    return a || {};
  }
  function ilkParca(birim) {
    /* Dil Harita'da bu birimde en son açık olan parça (P3'teysen P3'e döner), yoksa ilk parça */
    try { var sp = JSON.parse(localStorage.getItem(K_SON_PARCA) || "{}") || {}; if (sp[birim]) return Promise.resolve(sp[birim]); } catch (e) {}
    var I = global.DHIlerleme;
    var dz = I && I._dizin ? I._dizin() : fetch("data/sentences/index.json").then(function (r) { return r.json(); }).then(function (ix) {
      var o = { birimler: {} }; (ix.modules || []).forEach(function (m) { var b = String(m.mod).replace(/\s*·\s*P\d+\s*$/, "").trim(); (o.birimler[b] = o.birimler[b] || { parcalar: [] }).parcalar.push(m.mod); }); return o; });
    return Promise.resolve(dz).then(function (d) { var b = d && d.birimler && d.birimler[birim]; return b && b.parcalar[0] ? b.parcalar[0] : ""; }).catch(function () { return ""; });
  }
  var e = encodeURIComponent;
  function hedef(uyg) {
    var t = buTur(), c = baglam(), b = c.b || "", m = c.m || "";
    /* 5 Aralık (kullanıcı): modül sabit kalır; seviyeden farklı olsa da aynı modül açılır (v703'teki seviye süzgeci kaldırıldı) */
    if (uyg === "dilyolu") {
      if (t === "tekrar") return Promise.resolve("./dilyolu.html#tekrar/cumle");
      if (t === "ilerleme") return Promise.resolve("./dilyolu.html#tekrar/dilbilgisi");
      if (m) return Promise.resolve("./dilyolu.html?modul=" + e(m));
      if (!b) return Promise.resolve(t === "konusma" ? "./dilyolu.html#konus" : "./dilyolu.html");
      var dt = { kalip: "kalip", kelime: "kalip", konusma: "konusma", sohbet: "sohbet", kontrol: "kontrol" }[t];
      return Promise.resolve("./dilyolu.html?mod=" + e(b) + (dt ? "&tur=" + dt : ""));
    }
    if (uyg === "dilsahne") {
      if (t === "tekrar") return Promise.resolve("./dilsahne.html#tekrar");
      if (t === "ilerleme") return Promise.resolve("./dilsahne.html#profil");
      if (t === "kelime" && !b && !m) return Promise.resolve("./dilsahne.html#kelimeler");
      if (m) return Promise.resolve("./dilsahne.html?modul=" + e(m));
      if (!b) return Promise.resolve(t === "sohbet" || t === "konusma" ? "./dilsahne.html#konus" : "./dilsahne.html");
      return Promise.resolve("./dilsahne.html?birim=" + e(b));
    }
    if (uyg === "konuskan") {
      if (t === "ilerleme") return Promise.resolve("./konuskan.html#progress");
      if (t === "tekrar") return Promise.resolve("./konuskan.html#home");
      if (m) return Promise.resolve("./konuskan.html?modul=" + e(m));
      if (!b) return Promise.resolve("./konuskan.html");
      var ex = { kalip: "sentence", kelime: "word", sohbet: "roleplay" }[t];
      return Promise.resolve("./konuskan.html?birim=" + e(b) + (ex ? "&ex=" + ex : ""));
    }
    /* Dil Harita */
    if (t === "tekrar") return Promise.resolve("./tekrar.html");
    if (t === "ilerleme") return Promise.resolve("./ilerleme.html");
    if (m) { var ma = modulAdi(m); return Promise.resolve(ma ? "./index-app.html?mod=" + e(ma) : "./modullerim.html"); }
    if (!b) return Promise.resolve(t === "konusma" ? "./sesli-calis.html" : t === "kelime" ? "./kelime-ogren.html" : "./index.html");
    if (t === "kelime") return Promise.resolve("./kelime-ogren.html");
    return ilkParca(b).then(function (p) {
      if (!p) return "./index.html";
      if (t === "konusma") return "./sesli-calis.html?mod=" + e(p);
      if (t === "sohbet") return "./chatmodul.html?mod=" + e(p);
      if (t === "kontrol") return "./modul-testi.html?module=" + e(p);
      return "./index-app.html?mod=" + e(p);
    });
  }

  var UYG = [
    { id: "dilharita", ad: "Dil Harita", kisa: "Harita", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' },
    { id: "dilyolu", ad: "Dil Yolu", kisa: "Yol", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="currentColor"/></svg>' },
    { id: "konuskan", ad: "Konuşkan", kisa: "Konuşkan", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' },
    { id: "dilsahne", ad: "Dil Sahne", kisa: "Sahne", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M3 4h18v3H3zM5 7v13M19 7v13M3 20h18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 7c2.5 4 4.5 5 7 5s4.5-1 7-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>' }
  ];
  var I = "!important";
  var CSS = ".dh-gecis{position:relative" + I + ";z-index:30;display:flex" + I + ";justify-content:center;align-items:center;margin:0 0 6px" + I + ";padding:5px 8px" + I + ";min-height:0" + I + ";height:auto" + I + ";background:#0f172a" + I + ";border:0" + I + ";border-bottom:1px solid rgba(255,255,255,.08)" + I + ";border-radius:0" + I + ";font:600 13px/1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" + I + ";box-sizing:border-box;width:100%;box-shadow:none" + I + "}" +
    ".dh-gecis-ic{display:flex" + I + ";gap:3px;padding:3px" + I + ";border-radius:999px;background:rgba(255,255,255,.08)" + I + "}" +
    ".dh-gecis a{display:inline-flex" + I + ";align-items:center;gap:6px;margin:0" + I + ";padding:6px 13px" + I + ";min-height:0" + I + ";min-width:0" + I + ";height:auto" + I + ";border:0" + I + ";border-radius:999px" + I + ";color:#cbd5e1" + I + ";background:transparent" + I + ";font:600 13px/1.1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" + I + ";letter-spacing:0" + I + ";text-decoration:none" + I + ";white-space:nowrap;box-shadow:none" + I + ";-webkit-tap-highlight-color:transparent}" +
    ".dh-gecis a svg{flex:none;width:15px;height:15px}" +
    ".dh-gecis a:hover{color:#fff" + I + ";background:rgba(255,255,255,.08)" + I + "}" +
    ".dh-gecis a[aria-current=page]{background:#fff" + I + ";color:#0f172a" + I + "}" +
    ".dh-gecis a.bekle{opacity:.6}" +
    "@media (max-width:380px){.dh-gecis a{padding:6px 9px" + I + ";gap:4px}}" +
    ".dh-gecis.dar a{padding:6px 9px" + I + ";gap:0}.dh-gecis.dar a svg{display:none}" +
    ".dh-gecis .u-kisa{display:none}.dh-gecis.dar .u-ad{display:none}.dh-gecis.dar .u-kisa{display:inline}" +
    "html.oy-acik .dh-gecis,html.vd-acik .dh-gecis,html.dh-odak .dh-gecis,html.dh-gecis-gizli .dh-gecis{display:none" + I + "}" +
    /* Konuşkan: tam yükseklikli düzen çubuk kadar kısalır */
    "html.dh-gecis-kk body{display:flex;flex-direction:column}html.dh-gecis-kk .dh-gecis{flex:none;margin:0" + I + "}html.dh-gecis-kk body>.app{height:auto;flex:1 1 auto;min-height:0}" +
    /* yeni görünümde Dil Yolu'nun kendi gezinmesi gizli (sekmeler onun yerini tutar; Dil Yolu'nun tekrar/konuş ekranları sekmelerde) */
    "html.dh-gecis-yeni .dy-nav,html.dh-gecis-yeni .dy-alt-nav{display:none" + I + "}" +
    "html.dh-gecis-yn .dh-gecis{position:sticky" + I + ";top:0;z-index:45;margin:0" + I + "}" +
    "html.dh-gecis-ds .dh-gecis{margin:0" + I + ";position:sticky" + I + ";top:0;z-index:45}html.dh-gecis-ds .ds-ust{top:var(--dh-gecis-h,44px)" + I + "}" +
    "html.dh-gecis-dy .dh-gecis{margin:0" + I + ";position:sticky" + I + ";top:0;z-index:45}html.dh-gecis-dy .dy-ust{top:var(--dh-gecis-h,44px)" + I + "}" +
    /* seviye rozeti (5 Aralık): üç uygulamada her ekranda aynı seviye */
    ".dh-gecis-sv{display:inline-flex" + I + ";align-items:center;gap:4px;flex:none;margin:0 0 0 6px" + I + ";padding:5px 10px" + I + ";min-height:0" + I + ";min-width:0" + I + ";height:auto" + I + ";border:1px solid rgba(56,189,248,.5)" + I + ";border-radius:999px" + I + ";background:rgba(56,189,248,.16)" + I + ";color:#e0f2fe" + I + ";font:700 13px/1.1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" + I + ";letter-spacing:0" + I + ";white-space:nowrap;cursor:pointer;box-shadow:none" + I + ";-webkit-tap-highlight-color:transparent}" +
    ".dh-gecis-sv small{font:600 11px/1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" + I + ";color:#9fd8f5" + I + "}" +
    ".dh-gecis.dar .dh-gecis-sv{padding:5px 8px" + I + "}.dh-gecis.dar .dh-gecis-sv small{display:none" + I + "}" +
    ".dh-gecis.dar2 a{padding:6px var(--dh-gpx,7px)" + I + ";font-size:var(--dh-gfs,12px)" + I + "}.dh-gecis.dar2 .dh-gecis-sv{padding:4px var(--dh-gpx,7px)" + I + ";font-size:var(--dh-gfs,12px)" + I + ";margin-left:4px" + I + "}" +
    ".dh-sv-pop{position:fixed;z-index:2147483000;left:50%;transform:translateX(-50%);width:min(340px,calc(100vw - 20px));box-sizing:border-box;padding:14px;border-radius:16px;background:#0f172a;color:#e2e8f0;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 40px rgba(0,0,0,.45);font:14px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:left}" +
    ".dh-sv-pop h4{margin:0 0 4px;font-size:16px;color:#fff}.dh-sv-pop p{margin:0 0 10px;color:#94a3b8;font-size:13px}" +
    ".dh-sv-pop .sv-l{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:0 0 10px}" +
    ".dh-sv-pop .sv-l button{padding:8px 0;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#e2e8f0;font:700 14px/1 system-ui,sans-serif;cursor:pointer}" +
    ".dh-sv-pop .sv-l button[aria-pressed=true]{background:#38bdf8;border-color:#38bdf8;color:#0f172a}" +
    ".dh-sv-pop .sv-alt{display:flex;justify-content:space-between;align-items:center;gap:8px}.dh-sv-pop a{color:#7dd3fc;font-size:13px}" +
    ".dh-sv-pop .sv-kapat{border:0;background:rgba(255,255,255,.08);color:#e2e8f0;border-radius:10px;padding:7px 12px;font:600 13px/1 system-ui,sans-serif;cursor:pointer}" +
    /* Dil Harita: açık modül seviyenden farklıysa ince bilgi şeridi; Cümle Çalış listesinde seviyen önce */
    ".dh-gecis-not{display:block;margin:0 0 6px;padding:7px 12px;background:#422006;color:#fde68a;border-bottom:1px solid rgba(251,191,36,.35);font:600 13px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:center}" +
    ".dh-gecis-not[hidden]{display:none" + I + "}" +
    "html.oy-acik .dh-gecis-not,html.vd-acik .dh-gecis-not,html.dh-odak .dh-gecis-not,html.dh-gecis-gizli .dh-gecis-not{display:none" + I + "}" +
    ".level-section[data-dh-sv] .level-title::after{margin-left:2px;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:800}" +
    ".level-section[data-dh-sv=sen] .level-title::after{content:'Seviyen';background:rgba(52,211,153,.18);color:#34d399}" +
    ".level-section[data-dh-sv=alt] .level-title::after{content:'tekrar';background:rgba(148,163,184,.15);color:#94a3b8}" +
    ".level-section[data-dh-sv=ust] .level-title::after{content:'seviyenin üstü';background:rgba(251,191,36,.14);color:#fbbf24}" +
    /* NOT DEFTERİ (7 Aralık): çubukta düğme; ders sırasında (çubuk gizliyken) solda küçük, yarı saydam bir sekme */
    ".dh-gecis-nd{display:inline-flex" + I + ";align-items:center;justify-content:center;flex:none;margin:0 0 0 6px" + I + ";padding:0" + I + ";width:30px" + I + ";height:30px" + I + ";min-height:0" + I + ";min-width:0" + I + ";border:1px solid rgba(255,255,255,.16)" + I + ";border-radius:999px" + I + ";background:rgba(255,255,255,.06)" + I + ";color:#e2e8f0" + I + ";cursor:pointer;box-shadow:none" + I + ";-webkit-tap-highlight-color:transparent}" +
    ".dh-gecis-nd:hover{background:rgba(255,255,255,.14)" + I + "}.dh-gecis-nd svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".dh-nd-sekme{display:none" + I + ";position:fixed;left:-16px;top:46%;z-index:2147482990;width:48px;height:48px;padding:0 0 0 16px;box-sizing:border-box;margin:0;border:1px solid rgba(255,255,255,.18);border-left:0;border-radius:0 12px 12px 0;background:rgba(15,23,42,.42);color:#fff;opacity:.55;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.12);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);transition:opacity .2s,left .2s;-webkit-tap-highlight-color:transparent}" +
    ".dh-nd-sekme:hover,.dh-nd-sekme:focus-visible{opacity:1;left:-8px}.dh-nd-sekme svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    "html.oy-acik .dh-nd-sekme,html.vd-acik .dh-nd-sekme,html.dh-odak .dh-nd-sekme,html.dh-gecis-gizli .dh-nd-sekme,html.dh-nd-tasma .dh-nd-sekme{display:inline-flex" + I + "}" +
    "html.dh-nd-tasma .dh-gecis-nd{display:none" + I + "}" +
    "@media print{.dh-gecis,.dh-sv-pop,.dh-gecis-not,.dh-nd-sekme{display:none" + I + "}}";
  var ND_SURUM = "1", ND_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8.5 12.5h7M8.5 16h5"/></svg>';
  /* not defteri dosyası ilk basışta yüklenir (Konuşkan baştan yükler) */
  var ndYukP = null;
  function ndYukle() {
    if (global.DHNotDefteri) return Promise.resolve(global.DHNotDefteri);
    if (ndYukP) return ndYukP;
    ndYukP = new Promise(function (ok, red) {
      var s = document.createElement("script"); s.src = "./dh-not-defteri.js?v=" + ND_SURUM;
      s.onload = function () { global.DHNotDefteri ? ok(global.DHNotDefteri) : red(new Error("yok")); };
      s.onerror = function () { ndYukP = null; red(new Error("yüklenemedi")); };
      document.head.appendChild(s);
    });
    return ndYukP;
  }
  function notAc(o) {
    return ndYukle().then(function (N) { return N.ac(o || {}); }, function () { alert("Not defteri açılamadı. İnternet bağlantını kontrol edip tekrar dene."); });
  }
  /* menülerdeki bağlantılar: <a href="#" data-not-defteri> (data-not-defteri="yeni" → yeni not) */
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-not-defteri]"); if (!a) return;
    ev.preventDefault(); ev.stopPropagation(); notAc(a.getAttribute("data-not-defteri") === "yeni" ? { yeni: true } : {});
  }, true);
  if (/[#&]not-defteri\b/.test(location.hash)) setTimeout(function () { notAc({}); try { history.replaceState(history.state, "", location.href.replace(/[#&]not-defteri\b/, "")); } catch (e) {} }, 600);

  /* ---------- seviye (tek kaynak: dh-profile-v1.seviye) ---------- */
  var SV = ["A1", "A2", "B1", "B2", "C1"], SV_AD = { A1: "Başlangıç", A2: "Temel", B1: "Orta", B2: "Orta üstü", C1: "İleri", C2: "Usta" };
  function seviye() {
    try {
      var l = global.DHProfile && global.DHProfile.level ? global.DHProfile.level() : null;
      if (!l || l === "auto") { var p = JSON.parse(localStorage.getItem("dh-profile-v1") || "{}") || {}; l = p.seviye && p.seviye !== "auto" ? p.seviye : (p.seviyeTesti && p.seviyeTesti.level) || ""; }
      l = String(l || "").toUpperCase(); return /^(A1|A2|B1|B2|C1|C2)$/.test(l) ? l : "";
    } catch (e) { return ""; }
  }
  function seviyeYaz(sv) {
    try {
      if (global.DHIlerleme && global.DHIlerleme.seviyeYaz) return global.DHIlerleme.seviyeYaz(sv);
      if (global.DHProfile && global.DHProfile.setLevel) return global.DHProfile.setLevel(sv);
      var p = JSON.parse(localStorage.getItem("dh-profile-v1") || "{}") || {}, t = Date.now();
      p.seviye = sv; p.seviyeTarih = t; p.guncellendi = t; localStorage.setItem("dh-profile-v1", JSON.stringify(p));
      localStorage.setItem("dh-level", sv);
      var pol = JSON.parse(localStorage.getItem("dh-teacher-policy-v1") || "null"); if (pol && typeof pol === "object") { pol.seviye = sv; localStorage.setItem("dh-teacher-policy-v1", JSON.stringify(pol)); }
      global.dispatchEvent(new CustomEvent("dh-seviye-degisti", { detail: { seviye: sv } }));
    } catch (e) {}
  }
  function svCiz() {
    var b = document.querySelector(".dh-gecis-sv"); if (!b) return;
    var l = seviye();
    b.innerHTML = "<small>Seviye</small><span>" + (l || "?") + "</span>";
    if (yerF) setTimeout(yerF, 0);
    b.title = l ? "Seviyen: " + l + " · " + SV_AD[l] + " (Dil Harita, Dil Yolu ve Konuşkan aynı seviye)" : "Seviye seçilmedi";
  }
  var yerF = null;
  /* ---------- Dil Harita ekranlarında açık modülün seviyesi (5 Aralık) ---------- */
  var SIRA = ["A1", "A2", "B1", "B2", "C1"];
  function acikModulSeviye() {
    try {
      var q = new URLSearchParams(location.search), m = q.get("mod") || q.get("module") || q.get("modul") || "";
      var r = /^([ABC][12])-M/.exec(m); if (r) return r[1];
      var t = document.querySelector(".study-title"); r = t && /\b([ABC][12])-M\d/.exec(t.textContent || ""); if (r) return r[1];
    } catch (e) {}
    return "";
  }
  function notCiz() {
    if (BU !== "dilharita") return;
    var n = document.querySelector(".dh-gecis"); if (!n) return;
    var x = document.querySelector(".dh-gecis-not");
    if (!x) { x = document.createElement("div"); x.className = "dh-gecis-not"; x.setAttribute("role", "status"); x.hidden = true; n.parentNode.insertBefore(x, n.nextSibling); }
    var sv = seviye(); if (sv === "C2") sv = "C1";
    var ms = acikModulSeviye(), a = SIRA.indexOf(ms), b = SIRA.indexOf(sv);
    var metin = a < 0 || b < 0 || a === b ? "" : a < b ? "Bu modül " + ms + " seviyesinde (tekrar). Seviyen " + sv + "." : "Bu modül " + ms + " seviyesinde, seviyenin üstünde. Seviyen " + sv + ".";
    if (x.textContent !== metin) x.textContent = metin;
    x.hidden = !metin;
  }
  /* Cümle Çalış (index-app) modül listesi: seviyen en üstte, sonra alt seviyeler (tekrar), en sonda üst seviyeler; başlıkta etiket */
  function listeSirala() {
    if (sayfa !== "index-app.html") return;
    var sv = seviye(); if (sv === "C2") sv = "C1"; var b = SIRA.indexOf(sv);
    document.querySelectorAll(".home-main > .level-section").forEach(function (sec) {
      var t = sec.querySelector(".level-badge"), l = t ? String(t.textContent || "").trim().toUpperCase() : "", a = SIRA.indexOf(l);
      if (a < 0 || b < 0) { sec.removeAttribute("data-dh-sv"); sec.style.removeProperty("order"); return; }
      var tur = a === b ? "sen" : a < b ? "alt" : "ust", o = a === b ? 0 : a < b ? 10 + (b - a) : 20 + a;
      if (sec.getAttribute("data-dh-sv") !== tur) sec.setAttribute("data-dh-sv", tur);
      if (sec.style.order !== String(o)) sec.style.order = String(o);
    });
  }
  if (BU === "dilharita") setInterval(function () { notCiz(); listeSirala(); }, 1500);
  function svKapat() { var x = document.querySelector(".dh-sv-pop"); if (x) x.remove(); }
  function modOku() {
    try { return localStorage.getItem("dh-gecis-mod") === "uygulama" ? "uygulama" : "tek"; } catch (e) { return "tek"; }
  }
  function modAyarla(m) {
    try {
      localStorage.setItem("dh-sistem-secildi", "1");
      if (m === "uygulama") localStorage.setItem("dh-gecis-mod", "uygulama");
      else localStorage.removeItem("dh-gecis-mod");
    } catch (e) {}
    location.reload();
  }
  function svAc(btn) {
    if (document.querySelector(".dh-sv-pop")) return svKapat();
    var l = seviye(), r = btn.getBoundingClientRect(), m = modOku();
    var temaTercih = (global.DHTema && global.DHTema.tercih) ? global.DHTema.tercih() : "oto";
    var sfxAcik = (global.DHTema && global.DHTema.sfxAcik) ? global.DHTema.sfxAcik() : true;
    var p = document.createElement("div"); p.className = "dh-sv-pop"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Seviyen ve Görünüm");
    p.style.top = Math.round(r.bottom + 8) + "px";
    var temaBtn = function (k, ad) {
      var ak = temaTercih === k;
      return '<button type="button" data-tema="' + k + '" aria-pressed="' + ak + '" style="padding:7px 4px;border-radius:10px;border:1px solid ' + (ak ? "#38bdf8" : "rgba(148,163,184,.35)") + ';background:' + (ak ? "rgba(56,189,248,.22)" : "transparent") + ';color:inherit;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer">' + ad + "</button>";
    };
    p.innerHTML = "<h4>Seviyen: " + (l ? l + " · " + SV_AD[l] : "seçilmedi") + "</h4>" +
      "<p>Tüm dersler, konuşma ve tekrarlar bu seviyeden gelir. Değiştirmek için seç:</p>" +
      '<div class="sv-l">' + SV.map(function (x) { return '<button type="button" data-sv="' + x + '" aria-pressed="' + (x === l) + '" title="' + SV_AD[x] + '">' + x + "</button>"; }).join("") + "</div>" +
      '<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(148,163,184,.25)">' +
        '<div style="font-size:12px;font-weight:700;opacity:.8;margin-bottom:6px">Görünüm Modu (veriler %100 ortak)</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
          '<button type="button" data-mod="tek" aria-pressed="' + (m === "tek") + '" style="padding:8px 6px;border-radius:10px;border:1px solid ' + (m === "tek" ? "#6366f1" : "rgba(148,163,184,.35)") + ';background:' + (m === "tek" ? "rgba(99,102,241,.22)" : "transparent") + ';color:inherit;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer">✨ Tek Sistem</button>' +
          '<button type="button" data-mod="uygulama" aria-pressed="' + (m === "uygulama") + '" style="padding:8px 6px;border-radius:10px;border:1px solid ' + (m === "uygulama" ? "#6366f1" : "rgba(148,163,184,.35)") + ';background:' + (m === "uygulama" ? "rgba(99,102,241,.22)" : "transparent") + ';color:inherit;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer">🗂️ 4 Uygulama</button>' +
        '</div>' +
      '</div>' +
      '<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(148,163,184,.25)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
          '<span style="font-size:12px;font-weight:700;opacity:.8">Tema Birliği &amp; Efekt</span>' +
          '<button type="button" data-sfx="1" aria-pressed="' + sfxAcik + '" style="padding:4px 9px;border-radius:999px;border:1px solid ' + (sfxAcik ? "#10b981" : "rgba(148,163,184,.35)") + ';background:' + (sfxAcik ? "rgba(16,185,129,.2)" : "transparent") + ';color:inherit;font:700 11.5px/1.2 system-ui,sans-serif;cursor:pointer">' + (sfxAcik ? "🔊 Sesler Açık" : "🔇 Sesler Kapalı") + "</button>" +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
          temaBtn("acik", "☀️ Açık") + temaBtn("koyu", "🌙 Koyu") + temaBtn("oto", "⚙️ Oto") +
        '</div>' +
      '</div>' +
      '<div class="sv-alt" style="margin-top:10px"><a href="./seviye-testi.html">Seviyeni bilmiyor musun? Seviye testi</a><button type="button" class="sv-kapat">Kapat</button></div>';
    p.addEventListener("click", function (ev) {
      var tm = ev.target.closest && ev.target.closest("[data-tema]");
      if (tm) {
        var yeniT = tm.getAttribute("data-tema");
        if (global.DHTema && global.DHTema.uygula) global.DHTema.uygula(yeniT);
        p.querySelectorAll("[data-tema]").forEach(function (b) {
          var ak = b.getAttribute("data-tema") === yeniT;
          b.setAttribute("aria-pressed", String(ak));
          b.style.borderColor = ak ? "#38bdf8" : "rgba(148,163,184,.35)";
          b.style.background = ak ? "rgba(56,189,248,.22)" : "transparent";
        });
        if (global.DHTema && global.DHTema.ses) global.DHTema.ses("tik");
        return;
      }
      var sx = ev.target.closest && ev.target.closest("[data-sfx]");
      if (sx) {
        var suan = (global.DHTema && global.DHTema.sfxAcik) ? global.DHTema.sfxAcik() : true;
        var yeniS = !suan;
        if (global.DHTema && global.DHTema.sfxAyarla) global.DHTema.sfxAyarla(yeniS);
        sx.setAttribute("aria-pressed", String(yeniS));
        sx.textContent = yeniS ? "🔊 Sesler Açık" : "🔇 Sesler Kapalı";
        sx.style.borderColor = yeniS ? "#10b981" : "rgba(148,163,184,.35)";
        sx.style.background = yeniS ? "rgba(16,185,129,.2)" : "transparent";
        if (yeniS && global.DHTema && global.DHTema.ses) global.DHTema.ses("dogru");
        return;
      }
      var md = ev.target.closest && ev.target.closest("[data-mod]");
      if (md) {
        var yeniM = md.getAttribute("data-mod");
        if (yeniM !== modOku()) modAyarla(yeniM); else svKapat();
        return;
      }
      var k = ev.target.closest && ev.target.closest("[data-sv]");
      if (ev.target.closest && ev.target.closest(".sv-kapat")) return svKapat();
      if (!k) return;
      var sv = k.getAttribute("data-sv"); if (sv === seviye()) return svKapat();
      seviyeYaz(sv); svCiz();
      p.innerHTML = "<h4>Seviyen " + sv + " oldu</h4><p>Tüm modüller artık " + sv + " seviyesinden ders verecek. Sayfa yenileniyor…</p>";
      setTimeout(function () { location.reload(); }, 900);
    });
    document.body.appendChild(p);
  }
  global.addEventListener("dh-seviye-degisti", function () { setTimeout(function () { svCiz(); notCiz(); listeSirala(); }, 0); });
  global.addEventListener("dh-cloud-synced", function () { setTimeout(svCiz, 0); });
  global.addEventListener("storage", function (e) { if (e.key === "dh-profile-v1") svCiz(); });
  document.addEventListener("click", function (ev) { var x = document.querySelector(".dh-sv-pop"); if (x && !x.contains(ev.target) && !(ev.target.closest && ev.target.closest(".dh-gecis-sv"))) svKapat(); }, true);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") svKapat(); });

  function kur() {
    if (document.querySelector(".dh-gecis") || !document.body) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var n = document.createElement("nav"); n.className = "dh-gecis" + (YENI ? " yeni" : ""); n.setAttribute("aria-label", YENI ? "Ana gezinme" : "Uygulama geçişi");
    n.setAttribute("data-kk-yazili-kalsin", "");
    if (YENI) n.innerHTML = '<div class="dh-gecis-ic">' + SEKMELER.map(function (x) {
      return '<a href="' + x.href + '" data-s="' + x.id + '"' + (x.id === sekmeOf() ? ' aria-current="page"' : "") + ">" + x.ikon + "<span>" + x.ad + "</span></a>";
    }).join("") + "</div>";
    else n.innerHTML = '<div class="dh-gecis-ic">' + UYG.map(function (u) {
      return '<a href="' + (u.id === "dilharita" ? "./index.html" : "./" + u.id + ".html") + '" data-u="' + u.id + '" title="' + u.ad + '"' + (u.id === BU ? ' aria-current="page"' : "") + ">" + u.ikon + '<span class="u-ad">' + u.ad + '</span><span class="u-kisa" aria-hidden="true">' + (u.kisa || u.ad) + "</span></a>";
    }).join("") + "</div>";
    var svb = document.createElement("button"); svb.type = "button"; svb.className = "dh-gecis-sv"; svb.setAttribute("aria-haspopup", "dialog");
    n.appendChild(svb);
    svb.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); svAc(svb); });
    var ndb = document.createElement("button"); ndb.type = "button"; ndb.className = "dh-gecis-nd"; ndb.title = "Not defterim: istediğin an not al"; ndb.setAttribute("aria-label", "Not defterim");
    ndb.innerHTML = ND_IKON; n.appendChild(ndb);
    ndb.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); notAc({ yeni: true }); });
    var nds = document.createElement("button"); nds.type = "button"; nds.className = "dh-nd-sekme"; nds.title = "Not al"; nds.setAttribute("aria-label", "Not al");
    nds.innerHTML = ND_IKON; document.body.appendChild(nds);
    nds.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); notAc({ yeni: true }); });
    n.addEventListener("click", function (ev) {
      if (YENI) {
        /* Birleşik 5 sekmede aktif ünite bağlamını Öğren ↔ Konuş arasında taşı */
        var sa = ev.target.closest && ev.target.closest("a[data-s]"); if (!sa) return;
        var sid = sa.getAttribute("data-s");
        if (sid === "ogren" || sid === "konus") {
          var c = baglam();
          if (sid === "ogren" && BU !== "dilsahne" && (c.b || c.m)) {
            ev.preventDefault();
            location.href = c.m ? ("./dilsahne.html?modul=" + e(c.m)) : ("./dilsahne.html?birim=" + e(c.b));
          } else if (sid === "konus" && BU !== "konuskan" && (c.b || c.m)) {
            ev.preventDefault();
            location.href = c.m ? ("./konuskan.html?modul=" + e(c.m)) : ("./konuskan.html?birim=" + e(c.b) + "&ex=roleplay");
          }
        }
        return;
      }
      var a = ev.target.closest && ev.target.closest("a[data-u]"); if (!a) return;
      ev.preventDefault();
      var u = a.getAttribute("data-u");
      if (u === BU) { if (BU === "dilharita" && sayfa !== "index.html") location.href = "./index.html"; return; }
      a.classList.add("bekle");
      var git = false, son = function (url) { if (git) return; git = true; location.href = url; };
      setTimeout(function () { son(a.getAttribute("href")); }, 3000);
      hedef(u).then(function (url) { son(url || a.getAttribute("href")); }, function () { son(a.getAttribute("href")); });
    });
    if (BU === "konuskan") document.documentElement.classList.add("dh-gecis-kk");
    if (BU === "dilyolu") document.documentElement.classList.add("dh-gecis-dy");
    if (BU === "dilsahne") document.documentElement.classList.add("dh-gecis-ds");
    if (sayfa === "yeni.html") document.documentElement.classList.add("dh-gecis-yn");
    if (YENI) document.documentElement.classList.add("dh-gecis-yeni");
    document.body.insertBefore(n, document.body.firstChild);
    svCiz(); notCiz(); listeSirala();
    /* Üstte sabit duran düğmeler (ör. "Menü") çubuğun üstüne binmesin: çakışan kenara boşluk bırak */
    var yer = function () {
      try {
        var r = n.getBoundingClientRect(), sag = 0, sol = 0; if (!r.height) return;
        document.querySelectorAll("body *").forEach(function (el) {
          if (el === n || n.contains(el) || !el.offsetParent && getComputedStyle(el).position !== "fixed") return;
          var c = getComputedStyle(el); if (c.position !== "fixed" || c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return;
          var q = el.getBoundingClientRect(); if (!q.width || !q.height || q.width > r.width * 0.6 || q.top >= r.bottom || q.bottom <= r.top) return;
          if (q.left > r.left + r.width / 2) sag = Math.max(sag, r.right - q.left + 6); else sol = Math.max(sol, q.right - r.left + 6);
        });
        document.documentElement.style.setProperty("--dh-gecis-h", Math.round(r.height) + "px");
        var ic = n.firstChild, svE = n.querySelector(".dh-gecis-sv"), ndE = n.querySelector(".dh-gecis-nd"), svW = function () { return (svE ? svE.getBoundingClientRect().width + 6 : 0) + (ndE && ndE.offsetWidth ? ndE.getBoundingClientRect().width + 6 : 0); };
        var sigmaz = function () { return ic.getBoundingClientRect().width + svW() > r.width - sag - sol - 16; };
        var sigdir = function () {
          n.classList.remove("dar"); n.classList.remove("dar2"); n.style.removeProperty("--dh-gfs"); n.style.removeProperty("--dh-gpx");
          if (sigmaz()) n.classList.add("dar");
          if (sigmaz()) n.classList.add("dar2");
          /* telefonda büyük yazı tipiyle hâlâ sığmıyorsa (sağ üstteki Menü düğmesi rozeti örtüyordu) yazıyı adım adım küçült */
          for (var fs = 11.5; fs >= 9.5 && sigmaz(); fs -= 0.5) { n.style.setProperty("--dh-gfs", fs + "px"); n.style.setProperty("--dh-gpx", Math.max(4, Math.round(fs - 5)) + "px"); }
        };
        /* not düğmesi çubuğa sığmıyorsa (büyük yazı) çubuktan çıkar; yerine soldaki küçük "Not al" sekmesi görünür */
        document.documentElement.classList.remove("dh-nd-tasma"); sigdir();
        if (sigmaz()) { document.documentElement.classList.add("dh-nd-tasma"); sigdir(); }
        var w = ic.getBoundingClientRect().width + svW(), bos = r.width - w;
        n.style.setProperty("padding-right", (sag ? Math.max(8, sag) : 8) + "px", "important");
        n.style.setProperty("padding-left", (sol ? Math.max(8, sol) : 8) + "px", "important");
        n.style.setProperty("justify-content", sag && !sol && bos < sag * 2 + 16 ? "flex-start" : sol && !sag && bos < sol * 2 + 16 ? "flex-end" : "center", "important");
      } catch (e) {}
    };
    yerF = yer;
    [400, 1200, 2500, 4500, 8000, 15000].forEach(function (t) { setTimeout(yer, t); }); global.addEventListener("load", function () { setTimeout(yer, 300); }); global.addEventListener("resize", function () { clearTimeout(yer._t); yer._t = setTimeout(yer, 200); });
    /* Konuşkan: alıştırma paneli açıkken (ders) gizle */
    if (BU === "konuskan") {
      var p = document.getElementById("panel");
      if (p && global.MutationObserver) {
        var bak = function () { document.documentElement.classList.toggle("dh-gecis-gizli", !p.hidden); };
        new MutationObserver(bak).observe(p, { attributes: true, attributeFilter: ["hidden"] }); bak();
      }
    }
  }
  /* Eski yeni.html bağlantıları yeni birleşik düzende doğrudan hedef sayfasını açar */
  function isaretle() { var n = document.querySelector(".dh-gecis.yeni"); if (!n) return; var s = sekmeOf(); n.querySelectorAll("a[data-s]").forEach(function (a) { if (a.getAttribute("data-s") === s) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }
  global.addEventListener("hashchange", isaretle);
  global.DHGecis = { hedef: hedef, buTur: buTur, kur: kur, isaretle: isaretle, yeni: YENI, notAc: notAc, mod: modOku, modAyarla: modAyarla };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur); else kur();
})(window);
