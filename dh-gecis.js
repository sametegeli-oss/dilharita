/* dh-gecis.js — ÜÇ UYGULAMA DÜĞMESİ (Dil Harita · Dil Yolu · Konuşkan)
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
  var BU = sayfa === "dilyolu.html" ? "dilyolu" : sayfa === "konuskan.html" ? "konuskan" : "dilharita";

  /* YENİ GÖRÜNÜM (deneme, yeni.html): o sekmeden açılan ekranlarda üç uygulama yerine
     Bugün · Öğren · Konuş · Tekrar · Diğer sekmeleri. Eski ana sayfa ya da menü açılınca işaret silinir. */
  var YENI = false;
  try {
    if (sayfa === "index.html" || sayfa === "menu.html") sessionStorage.removeItem("dh-yeni-gorunum");
    YENI = sayfa === "yeni.html" || sessionStorage.getItem("dh-yeni-gorunum") === "1";
  } catch (e) {}
  var SEKMELER = [
    { id: "bugun", ad: "Bugün", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
    { id: "ogren", ad: "Öğren", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="currentColor"/></svg>' },
    { id: "konus", ad: "Konuş", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' },
    { id: "tekrar", ad: "Tekrar", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M19 8a8 8 0 1 0 1 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    { id: "diger", ad: "Diğer", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>' }
  ];
  function sekmeOf() {
    if (sayfa === "yeni.html") { var h = (location.hash || "#bugun").slice(1); return SEKMELER.some(function (x) { return x.id === h; }) ? h : "bugun"; }
    if (/^(dilyolu|index-app|kelime-ogren|practice|phrasal-verbs|pv-practice|modul-testi|ders|ogren|ogrenme-yolu)\.html$/.test(sayfa)) return "ogren";
    if (/^(konuskan|teacher|teacher1|sesdalga|sesli-calis|chat[a-z0-9]*|ders-defteri|nasil-derim)\.html$/.test(sayfa)) return "konus";
    if (/^(tekrar|hata-defteri|akilli-tekrar)\.html$/.test(sayfa)) return "tekrar";
    if (/^(ilerleme|koc-paneli|harita|rapor|aktivite|gunluk-takip|gemini-rapor-arsivi)\.html$/.test(sayfa)) return "bugun";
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
    return DH_TUR[sayfa] || "ana";
  }
  function baglam() {
    var a = null; try { a = global.DHIlerleme && global.DHIlerleme.aktif ? global.DHIlerleme.aktif() : JSON.parse(localStorage.getItem("dh-aktif-birim-v1") || "null"); } catch (e) {}
    /* Dil Harita'da ?mod= ile açılmış ekranın modülü en güncel bağlamdır */
    if (BU === "dilharita") { try { var m = new URLSearchParams(location.search).get("mod"); if (m && /^[A-C][12]-M/.test(m)) a = { b: m.replace(/\s*·\s*P\d+\s*$/, "").trim(), m: "" }; } catch (e) {} }
    return a || {};
  }
  function ilkParca(birim) {
    var I = global.DHIlerleme;
    var dz = I && I._dizin ? I._dizin() : fetch("data/sentences/index.json").then(function (r) { return r.json(); }).then(function (ix) {
      var o = { birimler: {} }; (ix.modules || []).forEach(function (m) { var b = String(m.mod).replace(/\s*·\s*P\d+\s*$/, "").trim(); (o.birimler[b] = o.birimler[b] || { parcalar: [] }).parcalar.push(m.mod); }); return o; });
    return Promise.resolve(dz).then(function (d) { var b = d && d.birimler && d.birimler[birim]; return b && b.parcalar[0] ? b.parcalar[0] : ""; }).catch(function () { return ""; });
  }
  var e = encodeURIComponent;
  function hedef(uyg) {
    var t = buTur(), c = baglam(), b = c.b || "", m = c.m || "";
    if (uyg === "dilyolu") {
      if (t === "tekrar") return Promise.resolve("./dilyolu.html#tekrar/cumle");
      if (t === "ilerleme") return Promise.resolve("./dilyolu.html#tekrar/dilbilgisi");
      if (m && !b) return Promise.resolve("./dilyolu.html?modul=" + e(m));
      if (!b) return Promise.resolve(t === "konusma" ? "./dilyolu.html#konus" : "./dilyolu.html");
      var dt = { kalip: "kalip", kelime: "kalip", konusma: "konusma", sohbet: "sohbet", kontrol: "kontrol" }[t];
      return Promise.resolve("./dilyolu.html?mod=" + e(b) + (dt ? "&tur=" + dt : ""));
    }
    if (uyg === "konuskan") {
      if (t === "ilerleme") return Promise.resolve("./konuskan.html#progress");
      if (t === "tekrar") return Promise.resolve("./konuskan.html#home");
      if (m && !b) return Promise.resolve("./konuskan.html?modul=" + e(m));
      if (!b) return Promise.resolve("./konuskan.html");
      var ex = { kalip: "sentence", kelime: "word", sohbet: "roleplay" }[t];
      return Promise.resolve("./konuskan.html?birim=" + e(b) + (ex ? "&ex=" + ex : ""));
    }
    /* Dil Harita */
    if (t === "tekrar") return Promise.resolve("./tekrar.html");
    if (t === "ilerleme") return Promise.resolve("./ilerleme.html");
    if (m && !b) return Promise.resolve("./modullerim.html");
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
    { id: "dilharita", ad: "Dil Harita", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' },
    { id: "dilyolu", ad: "Dil Yolu", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="currentColor"/></svg>' },
    { id: "konuskan", ad: "Konuşkan", ikon: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 6.5C5 5 6.2 4 7.6 4h8.8C17.8 4 19 5 19 6.5v6c0 1.5-1.2 2.5-2.6 2.5H12l-4.5 4v-4C6 15 5 14 5 12.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' }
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
    "html.oy-acik .dh-gecis,html.vd-acik .dh-gecis,html.dh-odak .dh-gecis,html.dh-gecis-gizli .dh-gecis{display:none" + I + "}" +
    /* Konuşkan: tam yükseklikli düzen çubuk kadar kısalır */
    "html.dh-gecis-kk body{display:flex;flex-direction:column}html.dh-gecis-kk .dh-gecis{flex:none;margin:0" + I + "}html.dh-gecis-kk body>.app{height:auto;flex:1 1 auto;min-height:0}" +
    /* yeni görünümde Dil Yolu'nun kendi gezinmesi gizli (sekmeler onun yerini tutar; Dil Yolu'nun tekrar/konuş ekranları sekmelerde) */
    "html.dh-gecis-yeni .dy-nav,html.dh-gecis-yeni .dy-alt-nav{display:none" + I + "}" +
    "html.dh-gecis-yn .dh-gecis{position:sticky" + I + ";top:0;z-index:45;margin:0" + I + "}" +
    "html.dh-gecis-dy .dh-gecis{margin:0" + I + ";position:sticky" + I + ";top:0;z-index:45}html.dh-gecis-dy .dy-ust{top:var(--dh-gecis-h,44px)" + I + "}" +
    "@media print{.dh-gecis{display:none" + I + "}}";

  function kur() {
    if (document.querySelector(".dh-gecis") || !document.body) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var n = document.createElement("nav"); n.className = "dh-gecis" + (YENI ? " yeni" : ""); n.setAttribute("aria-label", YENI ? "Sekmeler" : "Uygulama geçişi");
    if (YENI) n.innerHTML = '<div class="dh-gecis-ic">' + SEKMELER.map(function (x) {
      return '<a href="./yeni.html#' + x.id + '" data-s="' + x.id + '"' + (x.id === sekmeOf() ? ' aria-current="page"' : "") + ">" + x.ikon + "<span>" + x.ad + "</span></a>";
    }).join("") + "</div>";
    else n.innerHTML = '<div class="dh-gecis-ic">' + UYG.map(function (u) {
      return '<a href="' + (u.id === "dilharita" ? "./index.html" : "./" + u.id + ".html") + '" data-u="' + u.id + '"' + (u.id === BU ? ' aria-current="page"' : "") + ">" + u.ikon + "<span>" + u.ad + "</span></a>";
    }).join("") + "</div>";
    n.addEventListener("click", function (ev) {
      if (YENI) return;   /* sekmeler düz bağlantı */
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
    if (sayfa === "yeni.html") document.documentElement.classList.add("dh-gecis-yn");
    if (YENI) document.documentElement.classList.add("dh-gecis-yeni");
    document.body.insertBefore(n, document.body.firstChild);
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
        var ic = n.firstChild; n.classList.remove("dar");
        if (ic.getBoundingClientRect().width > r.width - sag - sol - 16) n.classList.add("dar");
        var w = ic.getBoundingClientRect().width, bos = r.width - w;
        n.style.setProperty("padding-right", (sag ? Math.max(8, sag) : 8) + "px", "important");
        n.style.setProperty("padding-left", (sol ? Math.max(8, sol) : 8) + "px", "important");
        n.style.setProperty("justify-content", sag && !sol && bos < sag * 2 + 16 ? "flex-start" : sol && !sag && bos < sol * 2 + 16 ? "flex-end" : "center", "important");
      } catch (e) {}
    };
    [400, 1200, 2500, 4500, 8000].forEach(function (t) { setTimeout(yer, t); }); global.addEventListener("resize", function () { clearTimeout(yer._t); yer._t = setTimeout(yer, 200); });
    /* Konuşkan: alıştırma paneli açıkken (ders) gizle */
    if (BU === "konuskan") {
      var p = document.getElementById("panel");
      if (p && global.MutationObserver) {
        var bak = function () { document.documentElement.classList.toggle("dh-gecis-gizli", !p.hidden); };
        new MutationObserver(bak).observe(p, { attributes: true, attributeFilter: ["hidden"] }); bak();
      }
    }
  }
  /* Yeni görünümde eski ana sayfaya/menüye giden bağlantılar (alt çubuk, "Dil Harita" düğmeleri) yeni görünümde kalır.
     Bilerek eskiye dönen bağlantılar data-eski taşır. */
  if (YENI) document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]"); if (!a || a.hasAttribute("data-eski") || a.closest(".dh-gecis")) return;
    var h = a.getAttribute("href") || "", m = /^(?:\.\/)?(index|menu)\.html(?:[?#].*)?$/.exec(h.replace(location.origin + location.pathname.replace(/[^/]*$/, ""), ""));
    if (!m || /[?&]/.test(h)) return;
    ev.preventDefault(); location.href = "./yeni.html#" + (m[1] === "menu" ? "diger" : "bugun");
  }, true);
  function isaretle() { var n = document.querySelector(".dh-gecis.yeni"); if (!n) return; var s = sekmeOf(); n.querySelectorAll("a[data-s]").forEach(function (a) { if (a.getAttribute("data-s") === s) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }
  global.addEventListener("hashchange", isaretle);
  global.DHGecis = { hedef: hedef, buTur: buTur, kur: kur, isaretle: isaretle, yeni: YENI };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur); else kur();
})(window);
