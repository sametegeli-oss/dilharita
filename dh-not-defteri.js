/* dh-not-defteri.js — NOT DEFTERİM (Dil Harita · Dil Yolu · Konuşkan ortak, 7 Aralık 2026)
   ==========================================================================================
   Konuşkan'daki not defteri buraya taşındı; üç uygulamada aynı defter.
   - Kayıt AYNI (eski notlar kaybolmaz): her not ayrı yerel anahtarda (dh-kk-not:<id>), dizin dh-kk-notlar-v1;
     bulutta users/{uid}/konuskan_notlar/<id> (DHCloudSync.notlar). Silinen not mezar taşı bırakır (90 gün).
     Not: {id, created, at, cumle?, tr?, src?, kim?, metin}
   - Açma: DHNotDefteri.ac()            → defter, en son not seçili
           DHNotDefteri.ac({yeni:true})  → yeni not yazmaya hazır; o anki cümle (baglam()) varsa nota bağlı başlar
           DHNotDefteri.ac({cumle, tr, src, kim, metin}) → o cümleyle yeni not (sohbet balonundaki not düğmesi)
     Hiç yazılmadan kapatılan yeni not (cümleli taslak dahil) silinir; sohbetten kaydedilen cümle notu kalır.
   - O anki cümle: window.dhNotBaglam() (sayfa tanımlarsa) → görünen Dil Harita kartı (.card-en/.card-tr)
     → görünen "Öğretmene sor" düğmesi (data-ogretmen-en/tr, Dil Yolu + Konuşkan).
   - Düğmeler dh-gecis.js'te (üst çubuk + ders sırasında köşedeki küçük simge); bu dosyayı gerekince yükler.
   - Konuşkan bu dosyayı baştan yükler (arka plan birleştirme), notDefteriAc() buraya yönlenir. */
(function (g) {
  "use strict";
  if (g.DHNotDefteri) return;

  var ND_IDX = "dh-kk-notlar-v1", ND_PRE = "dh-kk-not:", ND_MEZAR_MS = 90 * 864e5;
  var birlesiyor = false, bekleyen = {}, zaman = null, yenile = null;
  var TASLAK = {};   /* açık pencerede henüz yazılmamış yeni notlar: buluta gitmez */

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function temiz(o) { return JSON.parse(JSON.stringify(o)); }   /* undefined alanları at (Firestore kabul etmez) */
  function yeniId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function zamanYaz(t) {
    var d = new Date(t), n = new Date(), gn = Math.round((new Date(n.toDateString()) - new Date(d.toDateString())) / 864e5);
    var saat = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    return gn === 0 ? "Bugün " + saat : gn === 1 ? "Dün " + saat : d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " " + saat;
  }

  /* ---------------- kayıt ---------------- */
  function idx() { try { var a = JSON.parse(localStorage.getItem(ND_IDX) || "[]"); return Array.isArray(a) ? a.filter(function (x) { return x && x.id; }) : []; } catch (e) { return []; } }
  function idxYaz(a) { try { localStorage.setItem(ND_IDX, JSON.stringify(a)); } catch (e) {} }
  function oku(id) { try { return JSON.parse(localStorage.getItem(ND_PRE + id) || "null"); } catch (e) { return null; } }
  function liste() { return idx().filter(function (x) { return !x.del; }).map(function (x) { return oku(x.id); }).filter(Boolean).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); }
  function yerelYaz(n) {
    try { localStorage.setItem(ND_PRE + n.id, JSON.stringify(n)); } catch (e) { bildir("Not kaydedilemedi: cihaz deposu dolu"); return false; }
    var a = idx().filter(function (x) { return x.id !== n.id; }); a.push({ id: n.id, at: n.at }); idxYaz(a); return true;
  }
  function mezar(id, at) { try { localStorage.removeItem(ND_PRE + id); } catch (e) {} var a = idx().filter(function (x) { return x.id !== id; }); a.push({ id: id, at: at || Date.now(), del: true }); idxYaz(a); }
  function kaydet(n) { n.at = Date.now(); n = temiz(n); if (yerelYaz(n)) bulutaYaz(n.id); return n; }
  function sil(id) { mezar(id); bulutaYaz(id); }
  function bulut() { var C = g.DHCloudSync && g.DHCloudSync.notlar; return C && C.hazir && C.hazir() ? C : null; }
  function bulutaYaz(id) { bekleyen[id] = 1; clearTimeout(zaman); zaman = setTimeout(bulutGonder, 1500); }
  function bulutGonder() {
    var C = bulut(); if (!C) return Promise.resolve();
    var ids = Object.keys(bekleyen).filter(function (id) { return !TASLAK[id]; }); bekleyen = {};
    return ids.reduce(function (p, id) {
      return p.then(function () {
        var e = idx().filter(function (x) { return x.id === id; })[0]; if (!e) return;
        var v = e.del ? { id: id, at: e.at, del: true } : oku(id); if (!v) return;
        return C.kaydet(id, temiz(v)).catch(function (err) { bekleyen[id] = 1; try { console.warn("[not defteri] buluta yazılamadı", err); } catch (x) {} });
      });
    }, Promise.resolve());
  }
  function birlestir() {
    var C = bulut(); if (!C || birlesiyor) return Promise.resolve(false); birlesiyor = true;
    return Promise.resolve(C.getir()).then(function (uzak) {
      if (!uzak) return false;
      var um = {}, yerel = {}, degisti = false, simdi = Date.now();
      uzak.forEach(function (r) { if (r && r.id) um[r.id] = r; });
      idx().forEach(function (x) { yerel[x.id] = x; });
      Object.keys(um).forEach(function (id) { var r = um[id], l = yerel[id]; if (!l || (r.at || 0) > (l.at || 0)) { degisti = true; if (r.del) mezar(id, r.at); else yerelYaz(r); } });
      Object.keys(yerel).forEach(function (id) { var l = yerel[id], r = um[id]; if (TASLAK[id]) return; if (!r || (l.at || 0) > (r.at || 0)) bekleyen[id] = 1; });
      Object.keys(um).forEach(function (id) { var r = um[id]; if (r.del && simdi - (r.at || 0) > ND_MEZAR_MS) C.sil(id).catch(function () {}); });
      idxYaz(idx().filter(function (x) { return !(x.del && simdi - x.at > ND_MEZAR_MS); }));
      return bulutGonder().then(function () { if (degisti && yenile) yenile(); return true; });
    }).catch(function (err) { try { console.warn("[not defteri] buluttan okunamadı", err); } catch (x) {} return false; })
      .then(function (r) { birlesiyor = false; return r; });
  }
  g.addEventListener("dh-cloud-synced", function () { birlestir(); });

  /* ---------------- o anki cümle ---------------- */
  function gorunur(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).visibility !== "hidden"; }
  function sayfaAdi() {
    try { var t = document.querySelector(".study-title,.oy-ust-baslik"); var s = t && String(t.textContent || "").trim(); if (s) return s.slice(0, 60); } catch (e) {}
    var p = (location.pathname.split("/").pop() || "").toLowerCase();
    return p === "dilyolu.html" ? "Dil Yolu" : p === "konuskan.html" ? "Konuşkan" : "Dil Harita";
  }
  function baglam() {
    try { if (typeof g.dhNotBaglam === "function") { var b = g.dhNotBaglam(); if (b && b.cumle) return b; } } catch (e) {}
    try {
      var kart = [].slice.call(document.querySelectorAll(".card-en")).filter(gorunur)[0];
      if (kart) {
        var k = kart.parentNode && kart.parentNode.closest(".card") || kart.parentNode, tr = k && k.querySelector(".card-tr");
        var en = String(kart.innerText || kart.textContent || "").replace(/\s+/g, " ").trim();
        if (en) return { cumle: en, tr: tr ? String(tr.innerText || tr.textContent || "").replace(/\s+/g, " ").trim() : "", src: sayfaAdi() };
      }
      var og = [].slice.call(document.querySelectorAll("[data-ogretmen-en]")).filter(gorunur).pop();
      if (og && og.getAttribute("data-ogretmen-en")) return { cumle: og.getAttribute("data-ogretmen-en"), tr: og.getAttribute("data-ogretmen-tr") || "", src: sayfaAdi() };
    } catch (e) {}
    return null;
  }

  /* ---------------- görünüm ---------------- */
  var IK = {
    not: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8.5 12.5h7M8.5 16h5"/></svg>',
    kapat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arti: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    liste: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    ses: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
    geri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  /* Pencere kendi gölge kökünde (Shadow DOM): sayfanın stilleri (menu.html header, koyu input, kolay kullanım) sızmaz */
  function stil() {
    return ":host{all:initial}" +
      ".dhn-perde{--dhn-bg:#fff;--dhn-ink:#1f2937;--dhn-soft:#6b7280;--dhn-line:#e5e7eb;--dhn-yuzey:#f8fafc;--dhn-vurgu:#2563eb;--dhn-vurgu-soft:#eff6ff;" +
      "position:fixed;inset:0;z-index:2147483150;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:16px;" +
      "font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--dhn-ink);-webkit-tap-highlight-color:transparent}" +
      "@media (prefers-color-scheme:dark){.dhn-perde{--dhn-bg:#111827;--dhn-ink:#e5e7eb;--dhn-soft:#9ca3af;--dhn-line:#273244;--dhn-yuzey:#0b1220;--dhn-vurgu:#60a5fa;--dhn-vurgu-soft:#172554}}" +
      ".dhn-perde *{box-sizing:border-box}" +
      ".dhn-perde svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      ".dhn-kutu{width:min(940px,100%);height:min(640px,calc(100dvh - 32px));background:var(--dhn-bg);border:1px solid var(--dhn-line);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.3);display:flex;flex-direction:column;overflow:hidden}" +
      ".dhn-ust{display:flex;align-items:center;gap:8px;padding:10px 12px 10px 16px;border-bottom:1px solid var(--dhn-line)}" +
      ".dhn-ust b{display:inline-flex;align-items:center;gap:8px;font-size:16px;font-weight:700;white-space:nowrap}" +
      ".dhn-durum{flex:1;min-width:0;font-size:12.5px;color:var(--dhn-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".dhn-d{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 12px;border:1px solid var(--dhn-line);border-radius:999px;background:transparent;color:inherit;font:600 14px/1 inherit;font-family:inherit;cursor:pointer;white-space:nowrap}" +
      ".dhn-d:hover{background:var(--dhn-yuzey)}.dhn-d.ana{background:var(--dhn-vurgu);border-color:var(--dhn-vurgu);color:#fff}" +
      ".dhn-d.yuvarlak{width:40px;padding:0}.dhn-d.liste-d{display:none}" +
      ".dhn-govde{flex:1;min-height:0;display:grid;grid-template-columns:270px 1fr}" +
      ".dhn-liste{border-right:1px solid var(--dhn-line);display:flex;flex-direction:column;min-height:0}" +
      ".dhn-ara{margin:10px;padding:9px 12px;border:1px solid var(--dhn-line);border-radius:10px;background:var(--dhn-yuzey);color:inherit;font:inherit;font-size:14px}" +
      ".dhn-ogeler{overflow:auto;padding:0 6px 10px;display:flex;flex-direction:column;gap:3px}" +
      ".dhn-oge{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:9px 10px;border-radius:10px;border:1px solid transparent;background:none;color:inherit;font:inherit;cursor:pointer;width:100%}" +
      ".dhn-oge b{font-size:14px;font-weight:600;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}" +
      ".dhn-oge small{font-size:12px;color:var(--dhn-soft)}" +
      ".dhn-oge:hover{background:var(--dhn-yuzey)}.dhn-oge.on{background:var(--dhn-vurgu-soft);border-color:var(--dhn-vurgu)}" +
      ".dhn-bos{padding:10px;font-size:13.5px;color:var(--dhn-soft)}" +
      ".dhn-yaz{display:flex;flex-direction:column;gap:10px;padding:14px;min-height:0;overflow:auto}" +
      ".dhn-cumle{margin:0;padding:10px 12px;border-left:4px solid var(--dhn-vurgu);background:var(--dhn-yuzey);border-radius:8px;display:flex;flex-direction:column;gap:3px}" +
      ".dhn-cumle-ust{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.dhn-cumle-ust span{font-weight:600}" +
      ".dhn-cumle small{font-size:13px;color:var(--dhn-soft)}" +
      ".dhn-cumle .dhn-d{min-height:34px;width:34px;border:0}" +
      ".dhn-cikar{align-self:flex-start;border:0;background:none;color:var(--dhn-soft);font:inherit;font-size:12.5px;text-decoration:underline;cursor:pointer;padding:2px 0}" +
      ".dhn-metin{flex:1;min-height:170px;resize:none;padding:12px 14px;border:1px solid var(--dhn-line);border-radius:12px;background:var(--dhn-yuzey);color:inherit;font:inherit;font-size:16px;line-height:1.55}" +
      ".dhn-metin:focus{outline:2px solid var(--dhn-vurgu);outline-offset:1px}" +
      ".dhn-alt{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--dhn-soft)}" +
      ".dhn-alt .dhn-d{min-height:34px;font-size:13px}.dhn-alt .evet{background:#dc2626;border-color:#dc2626;color:#fff}" +
      /* telefonda: liste ya da yazma alanı (ikisi birden sığmıyor) */
      "@media (max-width:720px){.dhn-perde{padding:0;align-items:stretch}.dhn-kutu{border-radius:0;border:0;height:100dvh;max-height:none}" +
      ".dhn-govde{grid-template-columns:1fr}.dhn-liste{border-right:0;display:none}.dhn-kutu.liste-acik .dhn-liste{display:flex}.dhn-kutu.liste-acik .dhn-yaz{display:none}" +
      ".dhn-d.liste-d{display:inline-flex}.dhn-ust b span{display:none}.dhn-ust{padding-left:12px}}" +
      ".dhn-d:focus-visible,.dhn-oge:focus-visible,.dhn-ara:focus-visible{outline:2px solid var(--dhn-vurgu);outline-offset:2px}[hidden]{display:none!important}";
  }
  function bildir(m) {
    var t = document.querySelector(".dhn-tost"); if (!t) { t = document.createElement("div"); t.className = "dhn-tost"; t.setAttribute("role", "status"); t.setAttribute("data-kk-atla", "");
      t.style.cssText = "all:initial;position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483300;background:#111827;color:#fff;padding:9px 16px;border-radius:999px;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";
      document.body.appendChild(t); }
    t.textContent = m; clearTimeout(t._h); t._h = setTimeout(function () { t.remove(); }, 2600);
  }
  function sesle(m) {
    try { if (typeof g.dhNotSesle === "function") return g.dhNotSesle(m); } catch (e) {}
    try { var u = new SpeechSynthesisUtterance(m); u.lang = "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  function baslik(n) { var t = String(n.metin || "").trim().split("\n")[0]; return (n.cumle ? n.cumle : t) || "Boş not"; }

  var acikP = null, kapatF = null;
  function acik() { return !!(acikP && acikP.isConnected); }
  function kapat() { if (kapatF) kapatF(); }

  function ac(o) {
    o = o || {};
    if (acik()) kapat();
    var taslak = TASLAK;   /* bu açılışta oluşan, hiç yazılmazsa kapanınca silinecek notlar */
    var secili = null;
    /* taslak yalnız bu cihazda durur; ilk harf yazılınca kaydet() ile buluta gider */
    function yeniTaslak(b) {
      var n = temiz({ id: yeniId(), created: Date.now(), at: Date.now(), cumle: b && b.cumle || "", tr: b && b.tr || "", src: b && b.src || "", kim: b && b.kim || "", metin: "" });
      yerelYaz(n); taslak[n.id] = 1; return n;
    }
    function taslakAt(id) { try { localStorage.removeItem(ND_PRE + id); } catch (e) {} idxYaz(idx().filter(function (x) { return x.id !== id; })); delete taslak[id]; }
    if (o.cumle || o.metin) secili = kaydet({ id: yeniId(), created: Date.now(), cumle: o.cumle || "", tr: o.tr || "", src: o.src || "", kim: o.kim || "", metin: o.metin || "" });
    else if (o.yeni) secili = yeniTaslak(baglam());

    var kok = document.createElement("div"); kok.className = "dhn-kok"; kok.setAttribute("data-kk-atla", ""); kok.setAttribute("data-kk-yazili-kalsin", "");
    var sr = kok.attachShadow ? kok.attachShadow({ mode: "open" }) : kok;
    var stEl = document.createElement("style"); stEl.textContent = stil(); sr.appendChild(stEl);
    var p = document.createElement("div"); p.className = "dhn-perde"; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p.setAttribute("aria-label", "Not defterim");
    p.setAttribute("data-kk-atla", ""); p.setAttribute("data-kk-yazili-kalsin", "");
    p.innerHTML = '<div class="dhn-kutu"><header class="dhn-ust"><b>' + IK.not + "<span>Not defterim</span></b>" +
      '<span class="dhn-durum" aria-live="polite"></span>' +
      '<button type="button" class="dhn-d liste-d" data-a="liste">' + IK.liste + '<span>Notlarım</span></button>' +
      '<button type="button" class="dhn-d ana" data-a="yeni">' + IK.arti + "<span>Yeni not</span></button>" +
      '<button type="button" class="dhn-d yuvarlak" data-a="kapat" aria-label="Kapat">' + IK.kapat + "</button></header>" +
      '<div class="dhn-govde"><aside class="dhn-liste"><input type="search" class="dhn-ara" placeholder="Notlarda ara…" aria-label="Notlarda ara"><div class="dhn-ogeler"></div></aside><section class="dhn-yaz"></section></div></div>';
    /* tarayıcının üst katmanı (popover): sayfanın üst katmandaki düğmeleri (Cümle Çalış "Geri / Liste") de altta kalır */
    kok.style.cssText = "position:fixed;inset:0;margin:0;padding:0;border:0;background:transparent;width:100%;height:100%;max-width:none;max-height:none;overflow:visible;z-index:2147483150";
    var ust = typeof kok.showPopover === "function"; if (ust) kok.setAttribute("popover", "manual");
    sr.appendChild(p); document.body.appendChild(kok); acikP = kok;
    if (ust) try { kok.showPopover(); } catch (e) {}
    var q = function (s) { return p.querySelector(s); };
    var kutu = q(".dhn-kutu"), lis = q(".dhn-ogeler"), yaz = q(".dhn-yaz"), ara = q(".dhn-ara"), durum = q(".dhn-durum"), ld = q("[data-a=liste]");
    var kayZ = null;

    function listeModu(ac_) { kutu.classList.toggle("liste-acik", !!ac_); ld.innerHTML = ac_ ? IK.geri + "<span>Nota dön</span>" : IK.liste + "<span>Notlarım</span>"; ld.hidden = ac_ && !secili; }
    function listeCiz() {
      var s = ara.value.trim().toLocaleLowerCase("tr"), l = liste().filter(function (n) { return !(taslak[n.id] && !String(n.metin || "").trim()); }).filter(function (n) { return !s || [n.cumle, n.tr, n.metin, n.src].join(" ").toLocaleLowerCase("tr").indexOf(s) >= 0; });
      lis.innerHTML = l.length ? l.map(function (n) {
        return '<button type="button" class="dhn-oge' + (secili && secili.id === n.id ? " on" : "") + '" data-id="' + esc(n.id) + '"><b>' + esc(baslik(n).slice(0, 80)) + "</b><small>" + esc(zamanYaz(n.at)) + (n.src ? " · " + esc(String(n.src).slice(0, 40)) : "") + "</small></button>";
      }).join("") : '<p class="dhn-bos">' + (s ? "Eşleşen not yok." : "Henüz not yok. \"Yeni not\" ile yazmaya başla.") + "</p>";
      lis.querySelectorAll("[data-id]").forEach(function (b) { b.onclick = function () { kaydetSimdi(); sec(oku(b.getAttribute("data-id"))); listeModu(false); }; });
    }
    function kaydetSimdi() {
      clearTimeout(kayZ); var ta = yaz.querySelector("textarea"); if (!secili || !ta) return;
      if (ta.value !== (secili.metin || "")) { secili.metin = ta.value; secili = kaydet(secili); if (String(ta.value).trim()) delete taslak[secili.id]; durum.textContent = "Kaydedildi ✓"; listeCiz(); }
    }
    function sec(n) {
      secili = n;
      if (!n) { yaz.innerHTML = '<p class="dhn-bos">Soldan bir not seç ya da "Yeni not" ile yazmaya başla.</p>'; listeCiz(); return; }
      yaz.innerHTML = (n.cumle ? '<blockquote class="dhn-cumle"><div class="dhn-cumle-ust"><span>' + esc(n.cumle) + '</span><button type="button" class="dhn-d" data-a="dinle" aria-label="Seslendir">' + IK.ses + "</button></div>" +
          (n.tr ? "<small>" + esc(n.tr) + "</small>" : "") + (n.src || n.kim ? "<small>" + esc([n.kim, n.src].filter(Boolean).join(" · ")) + "</small>" : "") + "</blockquote>" +
          (taslak[n.id] && !String(n.metin || "").trim() ? '<button type="button" class="dhn-cikar" data-a="cikar">Bu cümle olmadan yaz</button>' : "") : "") +
        '<textarea class="dhn-metin" placeholder="' + (n.cumle ? "Bu cümleyle ilgili notun: anlamı, kural, kendi örneklerin…" : "Aklına geleni yaz: kelime, kural, kendi örneklerin, hatırlatmalar…") + '">' + esc(n.metin || "") + "</textarea>" +
        '<div class="dhn-alt"><span>Yazdıkça kendiliğinden kaydedilir · ' + esc(zamanYaz(n.created || n.at)) + '</span><span class="dhn-sil-yer"><button type="button" class="dhn-d" data-a="sil">Notu sil</button></span></div>';
      var ta = yaz.querySelector("textarea");
      ta.oninput = function () { durum.textContent = "Yazılıyor…"; clearTimeout(kayZ); kayZ = setTimeout(kaydetSimdi, 600); };
      var d = yaz.querySelector("[data-a=dinle]"); if (d) d.onclick = function () { sesle(n.cumle); };
      var c = yaz.querySelector("[data-a=cikar]"); if (c) c.onclick = function () { kaydetSimdi(); secili.cumle = ""; secili.tr = ""; secili.src = ""; secili.kim = ""; secili.at = Date.now(); yerelYaz(secili); sec(secili); };
      yaz.querySelector("[data-a=sil]").onclick = function (e) {
        var y = e.currentTarget.parentNode;
        y.innerHTML = '<span>Silinsin mi?</span> <button type="button" class="dhn-d evet" data-a="evet">Evet, sil</button> <button type="button" class="dhn-d" data-a="hayir">Vazgeç</button>';
        y.querySelector("[data-a=evet]").onclick = function () { clearTimeout(kayZ); if (taslak[n.id]) taslakAt(n.id); else sil(n.id); secili = null; bildir("Not silindi"); sec(liste()[0] || null); };
        y.querySelector("[data-a=hayir]").onclick = function () { sec(oku(n.id) || n); };
      };
      listeCiz();
      setTimeout(function () { try { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }, 40);
    }
    function bosSil() {
      Object.keys(taslak).forEach(function (id) { var n = oku(id); if (n && !String(n.metin || "").trim()) taslakAt(id); });
      Object.keys(taslak).forEach(function (id) { delete taslak[id]; });
    }
    function kapat_() {
      if (!acik()) return;
      kaydetSimdi(); bosSil(); kok.remove(); acikP = null; kapatF = null; yenile = null;
      document.removeEventListener("keydown", tus, true); g.removeEventListener("pagehide", kaydetSimdi);
      try { g.dispatchEvent(new CustomEvent("dh-not-defteri", { detail: { acik: false } })); } catch (e) {}
    }
    kapatF = kapat_;
    var tus = function (e) { if (e.key === "Escape" && acik()) { e.stopPropagation(); e.preventDefault(); kapat_(); } };
    document.addEventListener("keydown", tus, true);
    /* yazarken sayfanın kendi kısayolları (ör. Dil Yolu'nda Enter = Devam) çalışmasın */
    ["keydown", "keyup", "keypress"].forEach(function (t) { p.addEventListener(t, function (e) { if (e.key !== "Escape") e.stopPropagation(); }); });
    g.addEventListener("pagehide", kaydetSimdi);
    q("[data-a=kapat]").onclick = kapat_;
    p.addEventListener("pointerdown", function (e) { if (e.target === p) kapat_(); });
    q("[data-a=yeni]").onclick = function () { kaydetSimdi(); bosSil(); sec(yeniTaslak(null)); listeModu(false); };
    ld.onclick = function () { kaydetSimdi(); listeModu(!kutu.classList.contains("liste-acik")); listeCiz(); };
    ara.oninput = listeCiz;
    yenile = function () { if (secili) secili = oku(secili.id) || secili; listeCiz(); };
    if (!secili) { var ilk = liste()[0]; if (ilk) { sec(ilk); listeModu(true); } else { secili = yeniTaslak(null); sec(secili); listeModu(false); } }
    else { sec(secili); listeModu(false); }
    try { g.dispatchEvent(new CustomEvent("dh-not-defteri", { detail: { acik: true } })); } catch (e) {}
    birlestir();
    return kok;
  }

  /* Konuşkan sayfası açıkken arka planda bulutla birleştir (eskiden konuskan.js yapıyordu) */
  (function ilk() { var n = 0, t = setInterval(function () { n++; if (bulut()) { clearInterval(t); birlestir(); } else if (n > 40) clearInterval(t); }, 3000); })();

  g.DHNotDefteri = { ac: ac, kapat: kapat, acik: acik, liste: liste, baglam: baglam, birlestir: birlestir };
})(window);
