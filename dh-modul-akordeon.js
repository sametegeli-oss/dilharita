/* dh-modul-akordeon.js — Cümle Çalış (index-app) modül listesi akordeon (5 Aralık, kullanıcı isteği)
   Seviye grubu (A1…C1) → konu grubu (ör. "B2-M01 Present Perfect Continuous", P1–P4 parçaları) → parça kutuları.
   Seviyen açık ve en üstte; son çalıştığın konu açık gelir; açık/kapalı durumu hatırlanır.

   REACT'E DOKUNULMAZ: uygulamanın kendi .level-section bölümleri gizlenir (yalnız html sınıfıyla CSS),
   kutuların kopyası bizim listemizde gösterilir; kopyaya dokununca asıl (gizli) React kutusu tıklanır.
   Modüllerim bölümü (dh-modul-vitrin.js, #dhModullerimBolum) olduğu gibi kalır.
   Geri dönüş: localStorage dh-modul-liste = "eski". */
(function (global) {
  "use strict";
  if (global.__dhAkordeon) return; global.__dhAkordeon = true;
  try { if (localStorage.getItem("dh-modul-liste") === "eski") return; } catch (e) {}
  var SIRA = ["A1", "A2", "B1", "B2", "C1"], AD = { A1: "Başlangıç", A2: "Temel", B1: "Orta", B2: "Orta üstü", C1: "İleri" };
  var K_ACIK = "dh-modul-akordeon-v2", KAP = "dhAkordeon";
  var acik = null, imza = "", zam = null;

  function lsOku() { try { return JSON.parse(localStorage.getItem(K_ACIK) || "null"); } catch (e) { return null; } }
  function lsYaz() { try { localStorage.setItem(K_ACIK, JSON.stringify(acik)); } catch (e) {} }
  function seviye() {
    var l = ""; try { l = global.DHProfile && DHProfile.level ? DHProfile.level() : (JSON.parse(localStorage.getItem("dh-profile-v1") || "{}") || {}).seviye; } catch (e) {}
    l = String(l || "").toUpperCase(); if (l === "C2") l = "C1"; return SIRA.indexOf(l) >= 0 ? l : "";
  }
  function konuAdi(ad) { return String(ad || "").replace(/\s*·\s*P\d+\s*$/i, "").trim(); }
  function sayi(t, re) { var m = re.exec(String(t || "")); return m ? +m[1] : 0; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var CSS = "html.dh-akordeon .home-main > .level-section:not(#dhModullerimBolum){display:none!important}html.dh-akordeon-benim #dhModullerimBolum{display:none!important}" +
    ".dhak-k .dhak-k{background:var(--bg-soft,#0f172a)}.dhak-ic>.module-tile{border-style:dashed}" +
    "#" + KAP + "{display:flex;flex-direction:column;gap:12px;padding-top:12px}" +
    ".dhak-sv{border:1px solid var(--border,#ffffff14);border-radius:16px;background:var(--bg-soft,#0f172a);overflow:hidden}" +
    ".dhak-sv>button,.dhak-k>button{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:10px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".dhak-sv>button{padding:14px 14px}" +
    ".dhak-sv>button:focus-visible,.dhak-k>button:focus-visible{outline:2px solid #60a5fa;outline-offset:-2px}" +
    ".dhak-rozet{background:var(--accent-strong,#3b82f6);color:#fff;border-radius:8px;padding:3px 10px;font-size:14px;font-weight:800}" +
    ".dhak-sv-ad{display:flex;flex-direction:column;min-width:0;flex:1}.dhak-sv-ad b{font-size:15px;color:var(--text,#e8eef7)}.dhak-sv-ad small{font-size:12px;color:var(--muted,#93a4bd)}" +
    ".dhak-etiket{padding:2px 9px;border-radius:99px;font-size:12px;font-weight:800;white-space:nowrap}" +
    ".dhak-etiket.sen{background:rgba(52,211,153,.18);color:#34d399}.dhak-etiket.alt{background:rgba(148,163,184,.15);color:#94a3b8}.dhak-etiket.ust{background:rgba(251,191,36,.14);color:#fbbf24}" +
    ".dhak-ok{flex:none;width:22px;text-align:center;color:var(--muted,#93a4bd);font-size:14px;transition:transform .15s}" +
    ".dhak-acik>button .dhak-ok{transform:rotate(90deg)}" +
    ".dhak-ic{display:none;padding:0 10px 10px;flex-direction:column;gap:8px}.dhak-acik>.dhak-ic{display:flex}" +
    ".dhak-k{border:1px solid var(--border,#ffffff14);border-radius:13px;background:var(--surface,#131c30)}" +
    ".dhak-k>button{padding:12px 12px}" +
    ".dhak-k-ad{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.dhak-k-ad b{font-size:14px;line-height:1.3;color:var(--text,#e8eef7)}.dhak-k-ad small{font-size:12px;color:var(--muted,#93a4bd)}" +
    ".dhak-bar{display:block;height:5px;border-radius:99px;background:var(--surface-2,#1a2540);overflow:hidden;margin-top:3px}.dhak-bar i{display:block;height:100%;background:#34d399;border-radius:99px}" +
    ".dhak-yuzde{flex:none;font-size:12px;font-weight:800;color:var(--muted,#93a4bd)}" +
    ".dhak-k.son{border-color:rgba(52,211,153,.55)}" +
    ".dhak-izgara{display:none;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;padding:0 10px 10px}.dhak-k.dhak-acik>.dhak-izgara{display:grid}" +
    ".dhak-izgara .module-tile{padding:12px}";

  /* ---- ortak yardımcılar ---- */
  var no = function (x, re) { var m = re.exec(x); return m ? +m[1] : 999; };
  function tileAd(t) { var n = t.querySelector(".module-name"); return n ? String(n.textContent || "").trim() : ""; }
  function tileSay(t) {
    var cnt = t.querySelector(".module-count"), pr = t.querySelector(".module-prog-txt");
    var top = sayi(cnt && cnt.textContent, /(\d+)/), bt = pr ? sayi(pr.textContent, /(\d+)\s*\//) : 0;
    return { top: top, bitti: Math.min(bt, top || bt) };
  }
  function parcaNo(t) { var a = tileAd(t), m = /·\s*P(\d+)(?:\s*·|\s*$)/i.exec(a); return m ? +m[1] : 999; }
  /* grup düğümü: {ad, alt:{}, sira:[], tiles:[], top, bitti, n} */
  function dugum(ad) { return { ad: ad, alt: {}, sira: [], tiles: [], top: 0, bitti: 0, n: 0 }; }
  function ekle(kok, yol, t) {
    var d = kok, s = tileSay(t);
    kok.top += s.top; kok.bitti += s.bitti; kok.n++;
    yol.forEach(function (ad) {
      if (!d.alt[ad]) { d.alt[ad] = dugum(ad); d.sira.push(ad); }
      d = d.alt[ad]; d.top += s.top; d.bitti += s.bitti; d.n++;
    });
    d.tiles.push(t);
  }
  function sirala(d, konuSirasi) {
    d.sira.sort(konuSirasi ? function (a, b) { return no(a, /-M(\d+)/i) - no(b, /-M(\d+)/i) || a.localeCompare(b, "tr"); } : function (a, b) { return a.localeCompare(b, "tr"); });
    d.tiles.sort(function (x, y) { return parcaNo(x) - parcaNo(y); });
    d.sira.forEach(function (a) { sirala(d.alt[a], true); });
  }

  /* React'in seviye bölümleri: seviye → konu → parçalar */
  function topla() {
    var sv = {}, parcalar = 0;
    document.querySelectorAll(".home-main > .level-section:not(#dhModullerimBolum)").forEach(function (sec) {
      var b = sec.querySelector(".level-badge"), l = b ? String(b.textContent || "").trim().toUpperCase() : "";
      if (SIRA.indexOf(l) < 0) return;
      var kok = sv[l] = sv[l] || dugum(l);
      sec.querySelectorAll(".module-tile").forEach(function (t) { var ad = tileAd(t); if (!ad) return; ekle(kok, [konuAdi(ad)], t); parcalar++; });
    });
    Object.keys(sv).forEach(function (l) { sirala(sv[l], true); });
    return { sv: sv, parcalar: parcalar };
  }
  /* Benim (Modüllerim, dh-modul-vitrin) bölümü: alan (ör. "islami ibadetler") → kaynak konu (ör. "A2-M18 Airport") → parçalar.
     Alanı olmayanlar (video vb.) kendi adıyla tek grup → parçalar. Bilgi DHModul dizininden, yoksa addan. */
  function benimTopla() {
    var sec = document.getElementById("dhModullerimBolum"); if (!sec) return null;
    var dizin = {}; try { (global.DHModul && DHModul.liste ? DHModul.liste() : []).forEach(function (x) { if (x && x.ad) dizin[String(x.ad).trim()] = x; }); } catch (e) {}
    var kok = dugum("Benim"), uret = null;
    sec.querySelectorAll(".module-tile").forEach(function (t) {
      if (t.hasAttribute("data-dh-uret")) { uret = t; return; }
      var ad = tileAd(t); if (!ad) return;
      var x = dizin[ad] || {}, seg = ad.split(/\s*·\s*/), pi = -1;
      for (var i = seg.length - 1; i > 0; i--) if (/^P\d+$/i.test(seg[i])) { pi = i; break; }
      var temel = pi > 0 ? seg.slice(0, pi).join(" · ") : ad;
      var alan = String(x.alan || (pi > 0 ? seg.slice(pi + 1).join(" · ") : "")).trim();
      /* video modüllerinde kaynak "YouTube:<id>:P5" gibi bir kimlik: konu olarak videonun adı kullanılır */
      var km = String(x.kaynakModul || "").trim(); if (/^youtube:/i.test(km) || /:P\d+$/i.test(km)) km = "";
      var kaynak = konuAdi(km) || temel;
      ekle(kok, alan && alan !== kaynak ? [alan, kaynak] : [kaynak], t);
    });
    if (!kok.n) return null;
    sirala(kok, false);
    return { kok: kok, uret: uret };
  }
  function imzaOf() {
    var s = [];
    document.querySelectorAll(".home-main > .level-section .module-tile").forEach(function (t) {
      var p = t.querySelector(".module-prog-txt"); s.push(tileAd(t) + "|" + (p ? p.textContent : ""));
    });
    return s.length + ":" + s.join("~") + ":" + seviye();
  }
  function sonKonu() {
    try { var a = global.DHIlerleme && DHIlerleme.aktif ? DHIlerleme.aktif() : JSON.parse(localStorage.getItem("dh-aktif-birim-v1") || "null"); return a && a.b ? String(a.b) : ""; } catch (e) { return ""; }
  }
  function yuzde(d) { return d.top ? Math.round(d.bitti / d.top * 100) : 0; }
  /* Kopyaya dokununca asıl kutu tıklanır. Asıl kutu sayfadan kopmuş olabilir (Modüllerim vitrini bölümünü yeniden kurarken
     React kutularını yerinden söküyor; 5 Aralık: telefonda "modüle tıklıyorum açılmıyor"). Bu yüzden asıl kutu dokunma anında
     adından yeniden bulunur; bulunamazsa ya da 1,5 sn içinde modül açılmazsa index-app.html?mod=<ad> ile açılır (mod-autopen). */
  function asilBul(t, ad) {
    if (t && t.isConnected) return t;
    var l = document.querySelectorAll(".module-tile:not([data-dhak-kopya])");
    for (var i = 0; i < l.length; i++) if (tileAd(l[i]) === ad && !(l[i].closest && l[i].closest("#" + KAP))) return l[i];
    return null;
  }
  function kopya(t) {
    var c = t.cloneNode(true), ad = tileAd(t), href = t.getAttribute && t.getAttribute("href");
    c.removeAttribute("id"); c.setAttribute("data-dhak-kopya", "1");
    if (c.tagName === "A") c.removeAttribute("href");
    c.addEventListener("click", function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (href) { location.href = href; return; }
      var hedef = "./index-app.html?mod=" + encodeURIComponent(ad), a = asilBul(t, ad);
      if (!a) { location.href = hedef; return; }
      try { a.click(); } catch (e) {}
      setTimeout(function () {
        if (!document.querySelector(".study-title") && document.getElementById(KAP) && document.getElementById(KAP).isConnected) location.href = hedef;
      }, 1500);
    });
    return c;
  }
  /* bir grup kutusu (konu ya da alt grup); içinde alt gruplar varsa onlar, yoksa parça kutuları */
  function grupEl(d, yol, son) {
    var key = yol.join("/"), ac = !!acik.k[key], y = yuzde(d), altSay = d.sira.length;
    var el = document.createElement("div"); el.className = "dhak-k" + (ac ? " dhak-acik" : "") + (d.ad === son ? " son" : ""); el.setAttribute("data-k", key);
    var bilgi = altSay ? altSay + " konu · " + d.n + " parça" : d.tiles.length + " parça";
    el.innerHTML = '<button type="button" aria-expanded="' + ac + '"><span class="dhak-k-ad"><b>' + esc(d.ad) + "</b><small>" + bilgi + " · " + d.top + " cümle" + (d.ad === son ? " · son çalıştığın" : "") + '</small><span class="dhak-bar"><i style="width:' + y + '%"></i></span></span><span class="dhak-yuzde">%' + y + '</span><span class="dhak-ok">▶</span></button>';
    if (altSay) {
      var ic = document.createElement("div"); ic.className = "dhak-ic";
      d.sira.forEach(function (a) { ic.appendChild(grupEl(d.alt[a], yol.concat(a), son)); });
      el.appendChild(ic);
    }
    if (d.tiles.length) {
      var iz = document.createElement("div"); iz.className = "dhak-izgara";
      d.tiles.forEach(function (t) { iz.appendChild(kopya(t)); });
      el.appendChild(iz);
    }
    return el;
  }
  function bolumEl(key, rozet, ad, alt, etiket, ac, icerik) {
    var el = document.createElement("section"); el.className = "dhak-sv" + (ac ? " dhak-acik" : ""); el.setAttribute("data-sv", key);
    el.innerHTML = '<button type="button" aria-expanded="' + ac + '"><span class="dhak-rozet">' + esc(rozet) + '</span><span class="dhak-sv-ad"><b>' + esc(ad) + "</b><small>" + alt + "</small></span>" +
      (etiket ? '<span class="dhak-etiket ' + etiket[0] + '">' + etiket[1] + "</span>" : "") + '<span class="dhak-ok">▶</span></button>';
    var ic = document.createElement("div"); ic.className = "dhak-ic"; icerik.forEach(function (x) { ic.appendChild(x); }); el.appendChild(ic);
    return el;
  }

  function ciz() {
    var main = document.querySelector(".home-main");
    if (!main) {
      /* modül açıldı (React liste yerine çalışma ekranını çizdi): listemiz çalışma ekranının arasında kalmasın */
      var eski = document.getElementById(KAP); if (eski) eski.remove();
      document.documentElement.classList.remove("dh-akordeon", "dh-akordeon-benim"); return;
    }
    var yeniImza = imzaOf();
    var kap = document.getElementById(KAP);
    if (kap && kap.previousElementSibling === main && yeniImza === imza) return;
    var d = topla(), bn = benimTopla();
    if (!d.parcalar && !bn) { document.documentElement.classList.remove("dh-akordeon", "dh-akordeon-benim"); if (kap) kap.remove(); return; }
    imza = yeniImza;
    var benim = seviye(), bi = SIRA.indexOf(benim), son = sonKonu();
    if (!acik) acik = lsOku() || { sv: {}, k: {} };
    if (!acik.ilk) { acik.ilk = 1; if (benim) acik.sv[benim] = 1; }
    if (!acik.benimIlk) { acik.benimIlk = 1; acik.sv.BENIM = 1; }
    /* son çalışılan konu her açılışta görünür */
    var sonSv = /^([ABC][12])-M/.exec(son); if (sonSv && d.sv[sonSv[1]] && d.sv[sonSv[1]].alt[son]) { acik.sv[sonSv[1]] = 1; acik.k[sonSv[1] + "/" + son] = 1; }
    var yeni = document.createElement("div"); yeni.id = KAP;
    if (bn) {
      var ic = bn.kok.sira.map(function (a) { return grupEl(bn.kok.alt[a], ["BENIM", a], son); });
      if (bn.uret) ic.push(kopya(bn.uret));
      yeni.appendChild(bolumEl("BENIM", "Benim", "Modüllerim", bn.kok.sira.length + " grup · " + bn.kok.n + " modül" + (bn.kok.top ? " · %" + yuzde(bn.kok) : ""), null, !!acik.sv.BENIM, ic));
    }
    var sira = SIRA.filter(function (l) { return d.sv[l]; }).sort(function (a, b) {
      var o = function (l) { var x = SIRA.indexOf(l); return bi < 0 ? x : x === bi ? -1 : x < bi ? 10 + (bi - x) : 20 + x; };
      return o(a) - o(b);
    });
    sira.forEach(function (l) {
      var s = d.sv[l], x = SIRA.indexOf(l), tur = bi < 0 ? "" : x === bi ? "sen" : x < bi ? "alt" : "ust";
      var ic = s.sira.map(function (ka) { return grupEl(s.alt[ka], [l, ka], son); });
      yeni.appendChild(bolumEl(l, l, AD[l], s.sira.length + " konu · " + s.n + " parça" + (s.top ? " · %" + yuzde(s) : ""), tur ? [tur, { sen: "Seviyen", alt: "tekrar", ust: "seviyenin üstü" }[tur]] : null, !!acik.sv[l], ic));
    });
    yeni.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".dhak-sv>button,.dhak-k>button"); if (!b) return;
      var kutu = b.parentNode, ac = !kutu.classList.contains("dhak-acik");
      kutu.classList.toggle("dhak-acik", ac); b.setAttribute("aria-expanded", ac);
      if (kutu.classList.contains("dhak-sv")) acik.sv[kutu.getAttribute("data-sv")] = ac ? 1 : 0; else acik.k[kutu.getAttribute("data-k")] = ac ? 1 : 0;
      lsYaz();
    });
    if (kap) kap.replaceWith(yeni); else main.parentNode.insertBefore(yeni, main.nextSibling);
    document.documentElement.classList.add("dh-akordeon");
    document.documentElement.classList.toggle("dh-akordeon-benim", !!bn);
  }
  function planla() { if (zam) return; zam = setTimeout(function () { zam = null; try { ciz(); } catch (e) { document.documentElement.classList.remove("dh-akordeon"); } }, 150); }
  function baslat() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var root = document.getElementById("root") || document.body;
    new MutationObserver(function (ms) {
      /* kendi listemizdeki değişiklikler (kopyalara eklenen rozetler) yeniden çizim tetiklemesin */
      for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (!(t.closest && t.closest("#" + KAP))) { planla(); return; } }
    }).observe(root, { childList: true, subtree: true, characterData: true });
    global.addEventListener("dh-seviye-degisti", function () { imza = ""; planla(); });
    planla();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", baslat); else baslat();
})(window);
