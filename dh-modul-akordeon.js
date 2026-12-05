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
  var K_ACIK = "dh-modul-akordeon-v1", KAP = "dhAkordeon";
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

  var CSS = "html.dh-akordeon .home-main > .level-section:not(#dhModullerimBolum){display:none!important}" +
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

  function topla() {
    /* React'in seviye bölümlerinden veri: seviye → konu → parça kutuları */
    var sv = {}, parcalar = 0;
    document.querySelectorAll(".home-main > .level-section:not(#dhModullerimBolum)").forEach(function (sec) {
      var b = sec.querySelector(".level-badge"), l = b ? String(b.textContent || "").trim().toUpperCase() : "";
      if (SIRA.indexOf(l) < 0) return;
      var konular = sv[l] = sv[l] || { sira: [], k: {} };
      sec.querySelectorAll(".module-tile").forEach(function (t) {
        var n = t.querySelector(".module-name"), ad = n ? String(n.textContent || "").trim() : ""; if (!ad) return;
        var ka = konuAdi(ad), k = konular.k[ka];
        if (!k) { k = konular.k[ka] = { ad: ka, tiles: [], top: 0, bitti: 0 }; konular.sira.push(ka); }
        var cnt = t.querySelector(".module-count"), pr = t.querySelector(".module-prog-txt");
        var top = sayi(cnt && cnt.textContent, /(\d+)/), bt = pr ? sayi(pr.textContent, /(\d+)\s*\//) : 0;
        k.tiles.push(t); k.top += top; k.bitti += Math.min(bt, top || bt); parcalar++;
      });
    });
    /* konular modül numarasına göre (M01, M02 …), parçalar P numarasına göre */
    var no = function (x, re) { var m = re.exec(x); return m ? +m[1] : 999; };
    Object.keys(sv).forEach(function (l) {
      sv[l].sira.sort(function (a, b) { return no(a, /-M(\d+)/i) - no(b, /-M(\d+)/i) || a.localeCompare(b, "tr"); });
      sv[l].sira.forEach(function (ka) { sv[l].k[ka].tiles.sort(function (x, y) { var ax = (x.querySelector(".module-name") || x).textContent, ay = (y.querySelector(".module-name") || y).textContent; return no(ax, /·\s*P(\d+)\s*$/i) - no(ay, /·\s*P(\d+)\s*$/i); }); });
    });
    return { sv: sv, parcalar: parcalar };
  }
  function imzaOf() {
    var s = [];
    document.querySelectorAll(".home-main > .level-section:not(#dhModullerimBolum) .module-tile").forEach(function (t) {
      var n = t.querySelector(".module-name"), p = t.querySelector(".module-prog-txt");
      s.push((n ? n.textContent : "") + "|" + (p ? p.textContent : ""));
    });
    return s.length + ":" + s.join("~") + ":" + seviye();
  }
  function sonKonu() {
    try { var a = global.DHIlerleme && DHIlerleme.aktif ? DHIlerleme.aktif() : JSON.parse(localStorage.getItem("dh-aktif-birim-v1") || "null"); return a && a.b ? String(a.b) : ""; } catch (e) { return ""; }
  }

  function ciz() {
    var main = document.querySelector(".home-main"); if (!main) return;
    var yeniImza = imzaOf();
    var kap = document.getElementById(KAP);
    if (kap && kap.previousElementSibling === main && yeniImza === imza) return;
    var d = topla(); if (!d.parcalar) { document.documentElement.classList.remove("dh-akordeon"); if (kap) kap.remove(); return; }
    imza = yeniImza;
    var benim = seviye(), bi = SIRA.indexOf(benim), son = sonKonu();
    if (!acik) {
      acik = lsOku() || { sv: {}, k: {} };
      if (!acik.ilk) { acik.ilk = 1; if (benim) acik.sv[benim] = 1; }
    }
    /* son çalışılan konu her açılışta görünür */
    var sonSv = /^([ABC][12])-M/.exec(son); if (sonSv && d.sv[sonSv[1]] && d.sv[sonSv[1]].k[son]) { acik.sv[sonSv[1]] = 1; acik.k[son] = 1; }
    var sira = SIRA.filter(function (l) { return d.sv[l]; }).sort(function (a, b) {
      var o = function (l) { var x = SIRA.indexOf(l); return bi < 0 ? x : x === bi ? -1 : x < bi ? 10 + (bi - x) : 20 + x; };
      return o(a) - o(b);
    });
    var yeni = document.createElement("div"); yeni.id = KAP;
    sira.forEach(function (l) {
      var s = d.sv[l], x = SIRA.indexOf(l), tur = bi < 0 ? "" : x === bi ? "sen" : x < bi ? "alt" : "ust";
      var top = 0, bt = 0, n = 0; s.sira.forEach(function (ka) { top += s.k[ka].top; bt += s.k[ka].bitti; n += s.k[ka].tiles.length; });
      var el = document.createElement("section"); el.className = "dhak-sv" + (acik.sv[l] ? " dhak-acik" : ""); el.setAttribute("data-sv", l);
      el.innerHTML = '<button type="button" aria-expanded="' + !!acik.sv[l] + '"><span class="dhak-rozet">' + l + '</span><span class="dhak-sv-ad"><b>' + AD[l] + "</b><small>" + s.sira.length + " konu · " + n + " parça" + (top ? " · %" + Math.round(bt / top * 100) : "") + "</small></span>" +
        (tur ? '<span class="dhak-etiket ' + tur + '">' + { sen: "Seviyen", alt: "tekrar", ust: "seviyenin üstü" }[tur] + "</span>" : "") + '<span class="dhak-ok">▶</span></button><div class="dhak-ic"></div>';
      var ic = el.querySelector(".dhak-ic");
      s.sira.forEach(function (ka) {
        var k = s.k[ka], y = k.top ? Math.round(k.bitti / k.top * 100) : 0, ac = !!acik.k[ka];
        var kel = document.createElement("div"); kel.className = "dhak-k" + (ac ? " dhak-acik" : "") + (ka === son ? " son" : ""); kel.setAttribute("data-k", ka);
        kel.innerHTML = '<button type="button" aria-expanded="' + ac + '"><span class="dhak-k-ad"><b>' + esc(ka) + "</b><small>" + k.tiles.length + " parça · " + k.top + " cümle" + (ka === son ? " · son çalıştığın" : "") + '</small><span class="dhak-bar"><i style="width:' + y + '%"></i></span></span><span class="dhak-yuzde">%' + y + '</span><span class="dhak-ok">▶</span></button><div class="dhak-izgara"></div>';
        var iz = kel.querySelector(".dhak-izgara");
        k.tiles.forEach(function (t) {
          var c = t.cloneNode(true); c.removeAttribute("id"); c.setAttribute("data-dhak-kopya", "1");
          c.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); try { t.click(); } catch (e) {} });
          iz.appendChild(c);
        });
        ic.appendChild(kel);
      });
      yeni.appendChild(el);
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
