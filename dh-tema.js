/* dh-tema.js — Tek Marka Tasarım Sistemi, Mikro-Sesler, Konfeti & Başarı Sertifikası (v1)
   ======================================================================================
   1) Tek Marka Tema Yöneticisi (acik / koyu / oto):
      index.html, dilsahne.html, pedagoji-studyo.html, menu.html, koc-paneli.html,
      konuskan.html ve tekrar.html boyunca tek, göz yormayan tutarlı görünüm sağlar.
   2) Kibar Web Audio API mikro-ses efektleri (0 KB dış dosya, ayardan susturulabilir)
      + mobil dokunsal titreşim (haptic).
   3) Zarif 1.8 sn kutlama konfetisi (DHTema.konfeti).
   4) 1080×620 PNG İndirilebilir Başarı Kartı / Sertifikası (DHTema.basariKarti).
*/
(function (global) {
  "use strict";
  if (global.DHTema) return;

  var K_TEMA = "dh-tema-v1";   /* "oto" | "acik" | "koyu" */
  var K_SFX  = "dh-sfx-v1";    /* "1" (varsayılan açık) | "0" (kapalı) */

  function temaTercih() {
    try {
      var v = localStorage.getItem(K_TEMA);
      return (v === "acik" || v === "koyu" || v === "oto") ? v : "oto";
    } catch (e) { return "oto"; }
  }
  function etkinTema(tercih) {
    tercih = tercih || temaTercih();
    if (tercih === "acik" || tercih === "koyu") return tercih;
    try {
      if (global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches) return "koyu";
    } catch (e) {}
    return "acik";
  }

  /* Ortak tema CSS katmanı — yalnızca seçili tema uygulandığında dengeli renk geçişi sağlar,
     mevcut sayfa yerleşimini veya buton okunabilirliğini asla bozmaz. */
  var TEMA_CSS =
    /* Koyu tema uyumu: açık zeminli sayfalar (dilsahne, pedagoji-studyo, koc-paneli, konuskan) */
    'html[data-dh-tema="koyu"] body{--bg:#0b1220;--card:#131c2e;--ink:#f1f5f9;--muted:#94a3b8;--bd:#263449;--dh-bg:#0b1220;--dh-yuzey:#131c2e;--dh-yuzey-2:#1b273d;--dh-text:#f1f5f9;--dh-text-2:#94a3b8;--dh-cizgi:#263449;--ds-bg:#0b1220;--ds-kart:#131c2e;--ds-yazi:#f1f5f9;--ds-soluk:#94a3b8;--ds-cizgi:#263449}' +
    'html[data-dh-tema="koyu"] .pl-card,html[data-dh-tema="koyu"] .pl-tile,html[data-dh-tema="koyu"] .pl-op,html[data-dh-tema="koyu"] .pl-textarea,html[data-dh-tema="koyu"] .pl-tab{background:#131c2e;color:#f1f5f9;border-color:#263449}' +
    'html[data-dh-tema="koyu"] .pl-tab[aria-selected="true"]{background:#6366f1;border-color:#6366f1;color:#fff}' +
    'html[data-dh-tema="koyu"] .pl-rub-item,html[data-dh-tema="koyu"] .pl-msg.o{background:#1b273d;border-color:#2c3e59;color:#f1f5f9}' +
    'html[data-dh-tema="koyu"] .pl-btn.ghost{background:#1e293b;color:#e2e8f0}' +
    'html[data-dh-tema="koyu"] .pl-btn.sec{background:#1e1b4b;color:#c7d2fe;border-color:#4338ca}' +
    'html[data-dh-tema="koyu"] .pl-info-card{background:linear-gradient(135deg,#1e1b4b,#064e3b);border-color:#4338ca;color:#f1f5f9}' +
    'html[data-dh-tema="koyu"] .ds-unite,html[data-dh-tema="koyu"] .ds-tk-kart,html[data-dh-tema="koyu"] .ds-kitap,html[data-dh-tema="koyu"] .ds-oyun-k,html[data-dh-tema="koyu"] .ds-satir{background:#131c2e;color:#f1f5f9;border-color:#263449}' +
    'html[data-dh-tema="koyu"] .ds-ust,html[data-dh-tema="koyu"] .ds-alt{background:#0f172a;border-color:#263449;color:#f1f5f9}' +
    'html[data-dh-tema="koyu"] .ds-op{background:#131c2e;color:#f1f5f9;border-color:#334155}' +
    /* Açık tema uyumu: koyu zeminli ana sayfalar (index, menu) */
    'html[data-dh-tema="acik"] body{--dh-bg:#f6f7fb;--dh-yuzey:#ffffff;--dh-yuzey-2:#eef2f6;--dh-text:#0f172a;--dh-text-2:#475569;--dh-cizgi:#e2e8f0}' +
    'html[data-dh-tema="acik"] .dh-hub-btn{background:#ffffff;color:#0f172a;border-color:#cbd5e1}' +
    'html[data-dh-tema="acik"] .dh-hub-btn small{color:#475569}' +
    'html[data-dh-tema="acik"] .dh-koc-bar{background:#ecfdf5;color:#0f172a;border-color:#10b981}' +
    'html[data-dh-tema="acik"] #dhSistemCip{background:#eef2ff;color:#1e293b;border-color:#c7d2fe}' +
    'html[data-dh-tema="acik"] #dhSistemGecis{background:#4f46e5;color:#fff;border-color:#4f46e5}' +
    'html[data-dh-tema="acik"] #dhHaftaRef{background:#f0f9ff;border-color:#7dd3fc;color:#0f172a}' +
    'html[data-dh-tema="acik"] #dhHaftaRef strong{color:#0369a1}' +
    'html[data-dh-tema="acik"] #dhHaftaRef p{color:#334155}' +
    'html[data-dh-tema="acik"] #dhRefCipler button{background:#fff;color:#0f172a;border-color:#94a3b8}' +
    /* Konfeti animasyonu */
    '.dh-konfeti{position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden}' +
    '.dh-konfeti i{position:absolute;top:-14px;width:9px;height:14px;border-radius:2px;animation:dhKonfDus var(--d,1.6s) cubic-bezier(.2,.7,.3,1) forwards}' +
    '@keyframes dhKonfDus{0%{transform:translate3d(0,0,0) rotate(0deg);opacity:1}85%{opacity:1}100%{transform:translate3d(var(--x,0px),102vh,0) rotate(var(--r,540deg));opacity:0}}';

  function stilEkle() {
    if (document.getElementById("dhTemaStil")) return;
    var s = document.createElement("style");
    s.id = "dhTemaStil";
    s.textContent = TEMA_CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function uygula(tercih) {
    var t = tercih || temaTercih();
    if (tercih) {
      try { localStorage.setItem(K_TEMA, t); } catch (e) {}
    }
    stilEkle();
    /* Kullanıcı açıkça "acik" veya "koyu" seçtiyse data-dh-tema set edilir;
       "oto" iken sistem tercihine göre sadece koyu/açık uyum sağlanır (varsayılanı bozmadan). */
    var e = etkinTema(t);
    if (t === "acik" || t === "koyu") {
      document.documentElement.setAttribute("data-dh-tema", e);
    } else {
      document.documentElement.removeAttribute("data-dh-tema");
    }
    try { global.dispatchEvent(new CustomEvent("dh-tema-degisti", { detail: { tercih: t, etkin: e } })); } catch (err) {}
    return e;
  }

  /* ==================== MİKRO-SES & DOKUNSAL GERİ BİLDİRİM ==================== */
  function sfxAcik() {
    try { return localStorage.getItem(K_SFX) !== "0"; } catch (e) { return true; }
  }
  function sfxAyarla(acik) {
    try { localStorage.setItem(K_SFX, acik ? "1" : "0"); } catch (e) {}
    return !!acik;
  }

  var _ctx = null;
  function ses(tur) {
    if (!sfxAcik()) return;
    try {
      if (navigator.vibrate) {
        if (tur === "dogru") navigator.vibrate(14);
        else if (tur === "seri" || tur === "zafer") navigator.vibrate([18, 40, 22]);
        else if (tur === "yanlis") navigator.vibrate([28, 30, 28]);
      }
    } catch (e) {}
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      _ctx = _ctx || new AC();
      if (_ctx.state === "suspended") _ctx.resume();
      var now = _ctx.currentTime;
      var notalar = {
        dogru:  [[523.25, 0, 0.09], [659.25, 0.07, 0.13]],
        seri:   [[523.25, 0, 0.08], [659.25, 0.06, 0.09], [783.99, 0.12, 0.16]],
        zafer:  [[523.25, 0, 0.09], [659.25, 0.08, 0.09], [783.99, 0.16, 0.1], [1046.5, 0.25, 0.24]],
        yanlis: [[246.94, 0, 0.12], [220.00, 0.09, 0.14]],
        tik:    [[620, 0, 0.03]]
      }[tur || "dogru"] || [[523.25, 0, 0.09]];

      notalar.forEach(function (n) {
        var o = _ctx.createOscillator();
        var g = _ctx.createGain();
        o.type = tur === "yanlis" ? "triangle" : "sine";
        o.frequency.setValueAtTime(n[0], now + n[1]);
        g.gain.setValueAtTime(0.0001, now + n[1]);
        g.gain.exponentialRampToValueAtTime(tur === "tik" ? 0.04 : 0.09, now + n[1] + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n[1] + n[2]);
        o.connect(g);
        g.connect(_ctx.destination);
        o.start(now + n[1]);
        o.stop(now + n[1] + n[2] + 0.02);
      });
    } catch (e) {}
  }

  /* ==================== KONFETİ ==================== */
  function konfeti() {
    try {
      if (!document.body) return;
      stilEkle();
      var kap = document.createElement("div");
      kap.className = "dh-konfeti";
      kap.setAttribute("aria-hidden", "true");
      var renkler = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#38bdf8", "#a855f7"];
      var parca = "";
      for (var i = 0; i < 42; i++) {
        var sol = (Math.random() * 100).toFixed(1);
        var x = Math.round((Math.random() - 0.5) * 220);
        var r = Math.round(320 + Math.random() * 520);
        var d = (1.1 + Math.random() * 0.9).toFixed(2);
        var dl = (Math.random() * 0.25).toFixed(2);
        parca += '<i style="left:' + sol + '%;background:' + renkler[i % renkler.length] + ';--x:' + x + 'px;--r:' + r + 'deg;--d:' + d + 's;animation-delay:' + dl + 's"></i>';
      }
      kap.innerHTML = parca;
      document.body.appendChild(kap);
      setTimeout(function () { try { kap.remove(); } catch (e) {} }, 2300);
    } catch (e) {}
  }

  /* ==================== İNDİRİLEBİLİR BAŞARI KARTI (PNG) ==================== */
  function basariKarti(opts) {
    opts = opts || {};
    var c = document.createElement("canvas");
    c.width = 1080;
    c.height = 620;
    var x = c.getContext("2d");
    if (!x) return;

    var g = x.createLinearGradient(0, 0, 1080, 620);
    g.addColorStop(0, "#1e1b4b");
    g.addColorStop(0.55, "#4338ca");
    g.addColorStop(1, "#0f766e");
    x.fillStyle = g;
    x.fillRect(0, 0, 1080, 620);

    /* Dekoratif parlama daireleri */
    x.fillStyle = "rgba(255,255,255,0.07)";
    x.beginPath(); x.arc(920, 110, 180, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(140, 540, 210, 0, Math.PI * 2); x.fill();

    /* İç çerçeve */
    x.strokeStyle = "rgba(255,255,255,0.28)";
    x.lineWidth = 3;
    x.strokeRect(36, 36, 1008, 548);

    /* Üst rozet */
    x.fillStyle = "rgba(255,255,255,0.16)";
    x.fillRect(76, 74, 246, 42);
    x.fillStyle = "#fde68a";
    x.font = "800 18px 'Segoe UI', system-ui, sans-serif";
    x.fillText("★  DİL HARİTA BAŞARI KARTI", 94, 101);

    /* Seviye rozeti sağ üst */
    var sv = String(opts.seviye || "B1").toUpperCase();
    x.fillStyle = "#ffffff";
    x.beginPath(); x.arc(956, 116, 48, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#312e81";
    x.font = "900 34px 'Segoe UI', system-ui, sans-serif";
    x.textAlign = "center";
    x.fillText(sv, 956, 128);
    x.textAlign = "left";

    /* Başlık & Alt başlık */
    x.fillStyle = "#ffffff";
    x.font = "800 44px 'Segoe UI', system-ui, sans-serif";
    x.fillText(String(opts.baslik || "Tebrikler!"), 76, 210);

    x.fillStyle = "#e0e7ff";
    x.font = "600 24px 'Segoe UI', system-ui, sans-serif";
    x.fillText(String(opts.alt || "İngilizce yolculuğunda yeni bir kilometre taşı"), 76, 256);

    /* İstatistik kutuları */
    var ist = opts.istat || [
      { v: String(opts.skor || "%100"), l: "Başarı Skoru" },
      { v: String(opts.seviye || "B1"), l: "CEFR Seviyesi" },
      { v: new Date().toLocaleDateString("tr-TR"), l: "Tarih" }
    ];
    ist.slice(0, 3).forEach(function (it, idx) {
      var bx = 76 + idx * 316;
      x.fillStyle = "rgba(255,255,255,0.13)";
      x.fillRect(bx, 314, 290, 130);
      x.fillStyle = "#ffffff";
      x.font = "800 38px 'Segoe UI', system-ui, sans-serif";
      x.fillText(String(it.v), bx + 24, 376);
      x.fillStyle = "#cbd5e1";
      x.font = "600 18px 'Segoe UI', system-ui, sans-serif";
      x.fillText(String(it.l), bx + 24, 414);
    });

    /* Alt imza */
    x.fillStyle = "#a7f3d0";
    x.font = "700 20px 'Segoe UI', system-ui, sans-serif";
    var ad = String(opts.ad || "Dil Harita Öğrencisi");
    x.fillText(ad + " · Dil Harita (sametegeli-oss.github.io/dilharita)", 76, 534);

    try {
      var a = document.createElement("a");
      a.download = "dilharita-basari-" + sv.toLowerCase() + ".png";
      a.href = c.toDataURL("image/png");
      a.click();
    } catch (e) {}
    return c;
  }

  /* Başlangıçta uygula */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { uygula(); });
  else uygula();

  global.DHTema = {
    SURUM: "1",
    tercih: temaTercih,
    etkin: etkinTema,
    uygula: uygula,
    sfxAcik: sfxAcik,
    sfxAyarla: sfxAyarla,
    ses: ses,
    konfeti: konfeti,
    basariKarti: basariKarti
  };
})(typeof window !== "undefined" ? window : globalThis);
