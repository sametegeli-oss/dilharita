/* dh-ogretmene-sor.js — "Öğretmene sor" düğmesi (Dil Yolu, Konuşkan; Dil Harita kendi düğmesini kullanır).
   - Düğme: <button data-ogretmen-en="…" data-ogretmen-tr="…"> — DHOgretmeneSor.dugme(en, tr) HTML üretir.
     Tıklanınca teacher.html?s=…&t=…&embed=1 aynı sayfada tam ekran açılır (Dil Harita'daki gibi).
   - Ortak açıklama: öğretmen açıklaması ders defterine (dh-ders-defteri.js, cihaz + bulut) yazılır; teacher.html
     açılırken önce oraya bakar. Yani bir cümle Dil Harita'da açıklandıysa Dil Yolu ve Konuşkan'da da aynısı gelir,
     tersi de. Açıklaması olan cümlede düğme "📘 Öğretmen açıklaması" yazar.
   - Konuşkan "cross-origin isolated" (sw.js): öğretmen çerçevesi de aynı başlıkla açılsın diye &izole=1 eklenir. */
(function (g) {
  "use strict";
  if (g.DHOgretmeneSor) return;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stil() {
    if (document.getElementById("dh-ogr-stil")) return;
    var st = document.createElement("style"); st.id = "dh-ogr-stil";
    st.textContent =
      ".dh-ogr-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid currentColor;background:transparent;color:inherit;opacity:.9;" +
      "border-radius:999px;padding:6px 14px;font:700 13px/1.2 inherit;font-family:inherit;cursor:pointer}" +
      ".dh-ogr-btn:hover{opacity:1}.dh-ogr-btn.var{border-color:#22c55e;color:#22c55e}" +
      "#dhOgrKatman{position:fixed;inset:0;z-index:2147483000;background:#0b1120;display:flex;flex-direction:column}" +
      "#dhOgrKatman .dh-ogr-ust{flex:0 0 auto;display:flex;align-items:center;padding:10px 14px;border-bottom:1px solid #ffffff14}" +
      "#dhOgrKatman .dh-ogr-ust button{display:inline-flex;align-items:center;gap:4px;height:42px;min-height:42px;cursor:pointer;border-radius:12px;padding:0 14px 0 8px;background:rgba(20,184,166,.08);border:1px solid rgba(94,234,212,.35);color:#5eead4;font:700 15px system-ui,sans-serif;box-shadow:none}" +
      "#dhOgrKatman .dh-ogr-ust button svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      "#dhOgrKatman iframe{flex:1 1 auto;width:100%;border:0;background:#0b1120}";
    (document.head || document.documentElement).appendChild(st);
  }

  var VAR = "📘 Öğretmen açıklaması", YOK = "🎓 Öğretmene sor";
  function dugme(en, tr, sinif) {
    stil();
    return '<button type="button" class="dh-ogr-btn' + (sinif ? " " + sinif : "") + '" data-ogretmen-en="' + esc(en) + '" data-ogretmen-tr="' + esc(tr || "") + '">' + YOK + "</button>";
  }

  /* açıklama var mı? (ders defteri yüklü değilse "bilinmiyor" sayılır) */
  function varMi(en) {
    if (!en || !(g.DHDefter && g.DHDefter.bul)) return Promise.resolve(false);
    return g.DHDefter.bul(en).then(function (d) { return !!(d && d.aciklama); }, function () { return false; });
  }
  function isaretle(kok) {
    var l = (kok || document).querySelectorAll ? (kok || document).querySelectorAll("button[data-ogretmen-en], .dh-ogr-btn[data-ogretmen-en]") : [];
    Array.prototype.forEach.call(l, function (b) {
      varMi(b.getAttribute("data-ogretmen-en")).then(function (v) {
        b.classList.toggle("var", v); b.textContent = v ? VAR : YOK;
        b.title = v ? "Bu cümlenin öğretmen açıklaması var (Dil Harita · Dil Yolu · Konuşkan ortak)" : "Öğretmen bu cümleyi açıklasın";
      });
    });
  }

  function kapat() {
    var k = document.getElementById("dhOgrKatman"); if (!k) return;
    k.remove(); document.body.style.overflow = "";
    try { g.dispatchEvent(new CustomEvent("dh-ogretmen-kapandi")); } catch (e) {}
    setTimeout(function () { isaretle(document); }, 300);
  }
  function ac(en, tr) {
    en = String(en || "").trim(); if (!en) return;
    stil();
    try { if (g.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    try { g.dispatchEvent(new CustomEvent("dh-ogretmen-acildi", { detail: { en: en } })); } catch (e) {}
    var url = "./teacher.html?s=" + encodeURIComponent(en) + (tr ? "&t=" + encodeURIComponent(tr) : "") + "&embed=1" +
      (g.crossOriginIsolated ? "&izole=1" : "");
    var eski = document.getElementById("dhOgrKatman"); if (eski) eski.remove();
    var k = document.createElement("div"); k.id = "dhOgrKatman";
    k.innerHTML = '<div class="dh-ogr-ust" data-kk-atla data-kk-yazili-kalsin><button type="button" data-kk-h><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg><span>Çalışmaya dön</span></button></div>';
    k.querySelector("button").onclick = kapat;
    var f = document.createElement("iframe");
    f.setAttribute("allow", "microphone; autoplay");
    f.src = url;
    k.appendChild(f);
    document.body.appendChild(k);
    document.body.style.overflow = "hidden";
  }

  g.addEventListener("message", function (e) { if (e && e.data === "dh-teacher-close") kapat(); });
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("button[data-ogretmen-en], .dh-ogr-btn[data-ogretmen-en]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    ac(b.getAttribute("data-ogretmen-en"), b.getAttribute("data-ogretmen-tr"));
  }, true);

  g.DHOgretmeneSor = { dugme: dugme, ac: ac, kapat: kapat, isaretle: isaretle, varMi: varMi };
})(window);
