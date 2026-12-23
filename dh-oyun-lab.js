/* dh-oyun-lab.js — 3 İnteraktif Görsel Dil Oyunu & Simülasyonu (v1)
   ====================================================================
   1) 🗺️ Şehir Haritasında Yol Tarifi Oyunu (Directions & Prepositions of Place)
   2) 🍳 İnteraktif Mutfak Tarifi (Emir Kipi & Pişirme Fiilleri: Chop → Pour → Stir → Boil)
   3) ⚖️ Karşılaştırma & Üstünlük Sürgüsü (Comparatives & Superlatives: big / bigger / biggest)
   Tamamen çevrimdışı, WCAG yüksek kontrast, Web Audio SFX + FSRS/dh-olay bağlı.
*/
(function (global) {
  "use strict";
  if (global.DHOyunLab) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function sfx(t) { try { if (global.DHTema && DHTema.ses) DHTema.ses(t); } catch (e) {} }
  function konf() { try { if (global.DHTema && DHTema.konfeti) DHTema.konfeti(); } catch (e) {} }
  function yay(ok, bec, h, c) {
    try { if (global.dhCevapYay) global.dhCevapYay(!!ok, bec, { hedef: h, cevap: c || "", kaynak: "oyun-lab" }); } catch (e) {}
  }

  /* ==================== 1) ŞEHİR HARİTASI YOL TARİFİ OYUNU ==================== */
  var MEKANLAR = [
    { id: "station",  ad: "🚉 Station",  x: 34,  y: 34,  bg: "#dbeafe", bd: "#2563eb" },
    { id: "bakery",   ad: "🥐 Bakery",   x: 174, y: 34,  bg: "#fef3c7", bd: "#d97706" },
    { id: "bank",     ad: "🏦 Bank",     x: 314, y: 34,  bg: "#e0e7ff", bd: "#4f46e5" },
    { id: "museum",   ad: "🏛️ Museum",   x: 454, y: 34,  bg: "#f3e8ff", bd: "#7c3aed" },
    { id: "cafe",     ad: "☕ Café",     x: 34,  y: 164, bg: "#ffedd5", bd: "#ea580c" },
    { id: "park",     ad: "🌳 Park",     x: 174, y: 164, bg: "#dcfce7", bd: "#16a34a" },
    { id: "pharmacy", ad: "💊 Pharmacy", x: 314, y: 164, bg: "#ccfbf1", bd: "#0f766e" },
    { id: "hotel",    ad: "🏨 Hotel",    x: 454, y: 164, bg: "#fce7f3", bd: "#db2777" },
    { id: "library",  ad: "📚 Library",  x: 34,  y: 288, bg: "#e0f2fe", bd: "#0284c7" },
    { id: "cinema",   ad: "🎬 Cinema",   x: 174, y: 288, bg: "#fee2e2", bd: "#dc2626" },
    { id: "hospital", ad: "🏥 Hospital", x: 314, y: 288, bg: "#ffe4e6", bd: "#e11d48" },
    { id: "post",     ad: "📮 Post Office", x: 454, y: 288, bg: "#fef9c3", bd: "#ca8a04" }
  ];
  var ROTALAR = [
    { bas: "station", hedef: "pharmacy",
      en: "Start at the Station. Go east past the Bakery, then turn south between the Bank and the Park. Stop at the building on your right—next to the Park!",
      tr: "İstasyondan başla. Fırını geçip doğuya git, Banka ile Park arasından güneye dön. Park'ın yanındaki binada dur!" },
    { bas: "library", hedef: "bank",
      en: "Start at the Library. Go north past the Café, turn east at the Station, and go straight two blocks. It is between the Bakery and the Museum.",
      tr: "Kütüphaneden başla. Kafeyi geçip kuzeye çık, İstasyondan doğuya dönüp iki blok düz git. Fırın ile Müze'nin arasında." },
    { bas: "hotel", hedef: "cinema",
      en: "Start at the Hotel. Head west past the Pharmacy and the Park, then turn south opposite the Café. It is right below the Park, next to the Library.",
      tr: "Otelden başla. Eczane ve Park'ı geçip batıya git, Kafe karşısından güneye in. Park'ın hemen altında, Kütüphane'nin yanında." },
    { bas: "post", hedef: "bakery",
      en: "Start at the Post Office. Go north past the Hotel to the Museum, then head west two blocks. Stop just east of the Station.",
      tr: "Postaneden başla. Oteli geçip Müze'ye kadar kuzeye çık, iki blok batıya git. İstasyonun hemen doğusunda dur." },
    { bas: "cafe", hedef: "hospital",
      en: "Start at the Café. Go east past the Park, then turn south at the Pharmacy. Stop between the Cinema and the Post Office.",
      tr: "Kafeden başla. Park'ı geçip doğuya git, Eczaneden güneye dön. Sinema ile Postane'nin arasında dur." },
    { bas: "museum", hedef: "library",
      en: "Start at the Museum. Go all the way west to the Station, then walk straight south past the Café to the corner.",
      tr: "Müzeden başla. Batıya doğru İstasyona kadar git, Kafeyi geçip güney köşeye in." }
  ];

  /* ==================== 2) İNTERAKTİF MUTFAK TARİFİ ==================== */
  var TARIFLER = [
    {
      ad: "🍝 Taze Domatesli Makarna",
      nesneler: [
        { id: "pot",   ad: "🍲 Pot (Tencere)",     x: 40,  y: 44 },
        { id: "board", ad: "🔪 Cutting Board",     x: 215, y: 44 },
        { id: "pan",   ad: "🍳 Frying Pan",        x: 390, y: 44 },
        { id: "oil",   ad: "🫒 Olive Oil",         x: 40,  y: 158 },
        { id: "spoon", ad: "🥄 Wooden Spoon",      x: 215, y: 158 },
        { id: "plate", ad: "🍽️ Serving Plate",     x: 390, y: 158 }
      ],
      adimlar: [
        { hedef: "pot",   en: "1. BOIL water in the large pot.",           tr: "Büyük tencerede su kaynat." },
        { hedef: "board", en: "2. CHOP the fresh tomatoes on the cutting board.", tr: "Kesme tahtasında taze domatesleri doğra." },
        { hedef: "oil",   en: "3. POUR a little olive oil for the sauce.", tr: "Sos için biraz zeytinyağı dök." },
        { hedef: "pan",   en: "4. FRY the garlic and tomatoes in the frying pan.", tr: "Tavada sarımsak ve domatesleri sotele." },
        { hedef: "spoon", en: "5. STIR the sauce gently with a wooden spoon.", tr: "Sosu tahta kaşıkla nazikçe karıştır." },
        { hedef: "plate", en: "6. SERVE the hot pasta on a clean plate!",  tr: "Sıcak makarnayı temiz bir tabakta servis et!" }
      ]
    },
    {
      ad: "☕ Sabah Kahvaltısı & Çay",
      nesneler: [
        { id: "kettle",  ad: "🫖 Kettle",         x: 40,  y: 44 },
        { id: "toaster", ad: "🍞 Toaster",        x: 215, y: 44 },
        { id: "knife",   ad: "🧈 Butter Knife",   x: 390, y: 44 },
        { id: "mug",     ad: "☕ Tea Mug",        x: 40,  y: 158 },
        { id: "lemon",   ad: "🍋 Lemon",          x: 215, y: 158 },
        { id: "honey",   ad: "🍯 Honey Jar",      x: 390, y: 158 }
      ],
      adimlar: [
        { hedef: "kettle",  en: "1. BOIL fresh water in the electric kettle.", tr: "Su ısıtıcısında taze su kaynat." },
        { hedef: "toaster", en: "2. TOAST two slices of bread in the toaster.", tr: "Ekmek kızartma makinesinde iki dilim ekmek kızart." },
        { hedef: "knife",   en: "3. SPREAD butter evenly with the butter knife.", tr: "Tereyağı bıçağıyla tereyağını eşit sür." },
        { hedef: "mug",     en: "4. POUR the hot tea into your favorite mug.", tr: "Sıcak çayı en sevdiğin kupaya dök." },
        { hedef: "lemon",   en: "5. SQUEEZE a slice of fresh lemon.",          tr: "Bir dilim taze limon sık." },
        { hedef: "honey",   en: "6. ADD a spoonful of honey and enjoy!",       tr: "Bir kaşık bal ekle ve afiyetle iç!" }
      ]
    }
  ];

  /* ==================== ANA OYUN STÜDYOSU ==================== */
  function kur(kap, opts) {
    if (!kap) return;
    opts = opts || {};
    var konus = opts.konus || function (t) {
      try { if (global.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t || "")); u.lang = "en-US"; u.rate = 0.94; speechSynthesis.speak(u); } } catch (e) {}
    };
    var sekme = "harita";

    function ciz() {
      kap.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>🕹️ İnteraktif Görsel Oyunlar &amp; Simülasyonlar</h2>' +
            '<span class="pl-badge ok">Aktif uygulama</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">İngilizce yönergeleri okuyup/dinleyerek haritada yol bul, mutfakta adım adım yemek pişir veya sürgülerle canlı karşılaştırma cümleleri üret!</p>' +
          '<div class="pl-row" style="margin-bottom:14px">' +
            '<button type="button" class="pl-btn ' + (sekme === "harita" ? "" : "ghost") + '" data-oy="harita">🗺️ Yol Tarifi Haritası</button>' +
            '<button type="button" class="pl-btn ' + (sekme === "tarif" ? "" : "ghost") + '" data-oy="tarif">🍳 İnteraktif Mutfak Tarifi</button>' +
            '<button type="button" class="pl-btn ' + (sekme === "karsi" ? "" : "ghost") + '" data-oy="karsi">⚖️ Karşılaştırma Sürgüsü</button>' +
          '</div>' +
          '<div id="oyAlan"></div>' +
        '</div>';
      kap.querySelectorAll("[data-oy]").forEach(function (b) { b.onclick = function () { sekme = b.getAttribute("data-oy"); sfx("tik"); ciz(); }; });
      var alan = kap.querySelector("#oyAlan");
      if (sekme === "harita") haritaKur(alan, konus);
      else if (sekme === "tarif") tarifKur(alan, konus);
      else karsilastirmaKur(alan, konus);
    }
    ciz();
  }

  /* ---- 1) Şehir Haritası ---- */
  function haritaKur(alan, konus) {
    var rIdx = 0, skor = 0;
    function ciz() {
      var r = ROTALAR[rIdx % ROTALAR.length];
      var basM = MEKANLAR.find(function (m) { return m.id === r.bas; });
      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px">' +
            '<span class="pl-badge">🗺️ Görev ' + ((rIdx % ROTALAR.length) + 1) + '/' + ROTALAR.length + '</span>' +
            '<span style="font-weight:800;font-size:13px;color:#0f766e">Skor: ' + skor + ' · 🧭 N↑ E→ S↓ W←</span>' +
          '</div>' +
          '<div style="padding:12px;border-radius:12px;background:#eef2ff;border:1.5px solid #818cf8;color:#1e1b4b;margin-bottom:10px">' +
            '<div style="font-size:15.5px;font-weight:800">' + esc(r.en) + '</div>' +
            '<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#4338ca">Türkçe ipucu</summary><p style="margin:4px 0 0;font-size:13px;color:#334155">' + esc(r.tr) + '</p></details>' +
            '<button type="button" class="pl-btn ok" id="hmSes" style="margin-top:8px;padding:6px 11px;font-size:12.5px">🔊 Yönergeyi Dinle</button>' +
          '</div>' +
          '<svg viewBox="0 0 580 375" width="100%" style="background:#e2e8f0;border-radius:14px;border:1.5px solid #94a3b8;display:block">' +
            /* Sokaklar */
            '<rect x="0" y="114" width="580" height="36" fill="#475569"/>' +
            '<line x1="0" y1="132" x2="580" y2="132" stroke="#facc15" stroke-width="2.5" stroke-dasharray="10 8"/>' +
            '<rect x="0" y="242" width="580" height="34" fill="#475569"/>' +
            '<line x1="0" y1="259" x2="580" y2="259" stroke="#facc15" stroke-width="2.5" stroke-dasharray="10 8"/>' +
            '<rect x="144" y="0" width="24" height="375" fill="#475569"/>' +
            '<rect x="284" y="0" width="24" height="375" fill="#475569"/>' +
            '<rect x="424" y="0" width="24" height="375" fill="#475569"/>' +
            MEKANLAR.map(function (m) {
              var basMi = m.id === r.bas;
              return '<g data-mk="' + m.id + '" style="cursor:pointer">' +
                '<rect x="' + m.x + '" y="' + m.y + '" width="104" height="70" rx="12" fill="' + m.bg + '" stroke="' + (basMi ? "#dc2626" : m.bd) + '" stroke-width="' + (basMi ? 4 : 2.5) + '"/>' +
                '<text x="' + (m.x + 52) + '" y="' + (m.y + 40) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">' + esc(m.ad) + '</text>' +
                (basMi ? '<text x="' + (m.x + 52) + '" y="' + (m.y + 60) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">● BURADASIN</text>' : '') +
              '</g>';
            }).join("") +
          '</svg>' +
          '<div id="hmNot" style="margin-top:10px"></div>' +
        '</div>';
      alan.querySelector("#hmSes").onclick = function () { konus(r.en); };
      alan.querySelectorAll("[data-mk]").forEach(function (g) {
        g.onclick = function () {
          var id = g.getAttribute("data-mk"), ok = id === r.hedef;
          yay(ok, "okuma", r.hedef, id);
          if (ok) {
            skor++; sfx("dogru"); if (skor % 3 === 0) konf();
            alan.querySelector("#hmNot").innerHTML = '<div style="padding:10px 12px;border-radius:10px;background:#dcfce7;color:#14532d;font-size:14px;display:flex;justify-content:space-between;align-items:center"><b>✓ Harika! Doğru hedefe ulaştın!</b><button type="button" class="pl-btn ok" id="hmSonr" style="padding:6px 12px;font-size:13px">Sonraki Rota →</button></div>';
            alan.querySelector("#hmSonr").onclick = function () { rIdx++; ciz(); };
          } else {
            sfx("yanlis");
            var secM = MEKANLAR.find(function (x) { return x.id === id; });
            alan.querySelector("#hmNot").innerHTML = '<div style="padding:10px 12px;border-radius:10px;background:#fee2e2;color:#7f1d1d;font-size:13.5px">✗ Orası <b>' + esc(secM ? secM.ad : id) + '</b>. Başlangıç noktasından (' + esc(basM.ad) + ') yönleri tekrar izle!</div>';
          }
        };
      });
    }
    ciz();
  }

  /* ---- 2) İnteraktif Mutfak Tarifi ---- */
  function tarifKur(alan, konus) {
    var tIdx = 0, adim = 0;
    function ciz() {
      var t = TARIFLER[tIdx], bitti = adim >= t.adimlar.length;
      var cur = t.adimlar[Math.min(adim, t.adimlar.length - 1)];
      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="margin-bottom:10px">' + TARIFLER.map(function (x, i) {
            return '<button type="button" class="pl-btn ' + (i === tIdx ? "" : "ghost") + '" data-tf="' + i + '" style="padding:6px 10px;font-size:12.5px">' + esc(x.ad) + '</button>';
          }).join("") + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-bottom:10px">' +
            t.adimlar.map(function (_, i) { return '<div style="height:8px;border-radius:99px;background:' + (i < adim ? "#10b981" : i === adim ? "#4f46e5" : "#e2e8f0") + '"></div>'; }).join("") +
          '</div>' +
          (bitti
            ? '<div style="padding:16px;border-radius:14px;background:#dcfce7;border:1.5px solid #10b981;color:#14532d;text-align:center;margin-bottom:10px"><b>👨‍🍳 Afiyet olsun! Tüm 6 emir kipi adımını kusursuz tamamladın!</b> <button type="button" class="pl-btn ok" id="tfYeni" style="margin-left:8px;padding:6px 12px;font-size:13px">↻ Tekrar Pişir</button></div>'
            : '<div style="padding:12px;border-radius:12px;background:#fef3c7;border:1.5px solid #f59e0b;color:#0f172a;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<div><div style="font-size:17px;font-weight:900;color:#92400e">' + esc(cur.en) + '</div><div style="font-size:13px;color:#78350f">' + esc(cur.tr) + '</div></div>' +
                '<button type="button" class="pl-btn ok" id="tfSes" style="padding:6px 11px;font-size:12.5px">🔊 Dinle</button>' +
              '</div>') +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">' +
            t.nesneler.map(function (n) {
              return '<button type="button" data-tn="' + n.id + '" style="padding:18px 10px;border-radius:14px;border:2px solid #cbd5e1;background:#f8fafc;color:#0f172a;font:800 15px/1.3 inherit;cursor:pointer;text-align:center">' + esc(n.ad) + '</button>';
            }).join("") +
          '</div>' +
          '<div id="tfNot" style="margin-top:10px"></div>' +
        '</div>';

      alan.querySelectorAll("[data-tf]").forEach(function (b) { b.onclick = function () { tIdx = +b.getAttribute("data-tf"); adim = 0; ciz(); }; });
      var yn = alan.querySelector("#tfYeni"); if (yn) yn.onclick = function () { adim = 0; ciz(); };
      var sb = alan.querySelector("#tfSes"); if (sb) sb.onclick = function () { konus(cur.en); };
      alan.querySelectorAll("[data-tn]").forEach(function (b) {
        b.onclick = function () {
          if (bitti) return;
          var ok = b.getAttribute("data-tn") === cur.hedef;
          yay(ok, "kelime", cur.en, b.getAttribute("data-tn"));
          if (ok) {
            adim++; sfx(adim >= t.adimlar.length ? "zafer" : "dogru");
            if (adim >= t.adimlar.length) konf();
            konus(cur.en);
            ciz();
          } else {
            sfx("yanlis");
            alan.querySelector("#tfNot").innerHTML = '<div style="padding:8px 10px;border-radius:10px;background:#fee2e2;color:#7f1d1d;font-size:13px">✗ Bu adımda gereken araç o değil—İngilizce fiile dikkat et!</div>';
          }
        };
      });
    }
    ciz();
  }

  /* ---- 3) Karşılaştırma & Üstünlük Sürgüsü ---- */
  function karsilastirmaKur(alan, konus) {
    var konu = "boyut"; /* boyut | hiz | fiyat */
    var vals = [40, 70, 95];
    var KONULAR = {
      boyut: { ad: "📦 Boyut (big / bigger / biggest)", adj: "big", comp: "bigger", sup: "the biggest", esit: "as big as", simge: ["Box A", "Box B", "Box C"], birim: "cm" },
      hiz:   { ad: "🚗 Hız (fast / faster / fastest)", adj: "fast", comp: "faster", sup: "the fastest", esit: "as fast as", simge: ["Car A", "Car B", "Car C"], birim: "km/h" },
      fiyat: { ad: "💎 Fiyat (expensive / more expensive / most expensive)", adj: "expensive", comp: "more expensive", sup: "the most expensive", esit: "as expensive as", simge: ["Hotel A", "Hotel B", "Hotel C"], birim: "$" }
    };
    function ciz() {
      var k = KONULAR[konu];
      var sirali = [0, 1, 2].map(function (i) { return { i: i, ad: k.simge[i], v: vals[i] }; }).sort(function (a, b) { return b.v - a.v; });
      var c1 = sirali[0].v === sirali[1].v
        ? (sirali[0].ad + " is " + k.esit + " " + sirali[1].ad + ".")
        : (sirali[0].ad + " is " + k.comp + " than " + sirali[1].ad + ".");
      var c2 = sirali[0].v > sirali[1].v
        ? (sirali[0].ad + " is " + k.sup + " of all three.")
        : (sirali[0].ad + " and " + sirali[1].ad + " are equally " + k.adj + ".");
      var c3 = sirali[2].v < sirali[1].v
        ? (sirali[2].ad + " is less " + k.adj + " than " + sirali[1].ad + ".")
        : (sirali[1].ad + " is " + k.esit + " " + sirali[2].ad + ".");

      alan.innerHTML =
        '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="margin-bottom:10px">' + Object.keys(KONULAR).map(function (id) {
            return '<button type="button" class="pl-btn ' + (id === konu ? "" : "ghost") + '" data-kk="' + id + '" style="padding:6px 10px;font-size:12.5px">' + esc(KONULAR[id].ad) + '</button>';
          }).join("") + '</div>' +
          '<svg viewBox="0 0 420 150" width="100%" style="background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1;display:block;margin-bottom:10px">' +
            [0, 1, 2].map(function (i) {
              var h = Math.max(22, Math.round(vals[i] * 1.1));
              var x = 44 + i * 130;
              var col = ["#4f46e5", "#0f766e", "#ea580c"][i];
              return '<rect x="' + x + '" y="' + (128 - h) + '" width="76" height="' + h + '" rx="10" fill="' + col + '"/>' +
                '<text x="' + (x + 38) + '" y="' + (120 - h) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + col + '">' + vals[i] + ' ' + k.birim + '</text>' +
                '<text x="' + (x + 38) + '" y="144" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">' + esc(k.simge[i]) + '</text>';
            }).join("") +
          '</svg>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">' +
            [0, 1, 2].map(function (i) {
              return '<label style="font-size:12px;font-weight:800;color:#334155">' + esc(k.simge[i]) + ': ' + vals[i] + '<input type="range" data-kv="' + i + '" min="20" max="100" step="5" value="' + vals[i] + '" style="width:100%"></label>';
            }).join("") +
          '</div>' +
          '<div style="padding:12px;border-radius:12px;background:#f0f9ff;border:1.5px solid #38bdf8;color:#0f172a;display:flex;flex-direction:column;gap:6px">' +
            '<div style="font-size:16px;font-weight:800">1) ' + esc(c1) + '</div>' +
            '<div style="font-size:16px;font-weight:800;color:#312e81">2) ' + esc(c2) + '</div>' +
            '<div style="font-size:14.5px;color:#334155">3) ' + esc(c3) + '</div>' +
            '<div><button type="button" class="pl-btn ok" id="krSes" style="margin-top:4px;padding:6px 12px;font-size:12.5px">🔊 Cümleleri Dinle</button></div>' +
          '</div>' +
        '</div>';
      alan.querySelectorAll("[data-kk]").forEach(function (b) { b.onclick = function () { konu = b.getAttribute("data-kk"); sfx("tik"); ciz(); }; });
      alan.querySelectorAll("[data-kv]").forEach(function (r) { r.oninput = function () { vals[+r.getAttribute("data-kv")] = +this.value; ciz(); }; });
      alan.querySelector("#krSes").onclick = function () { konus(c1 + " " + c2); };
    }
    ciz();
  }

  global.DHOyunLab = {
    SURUM: "1",
    MEKANLAR: MEKANLAR,
    ROTALAR: ROTALAR,
    TARIFLER: TARIFLER,
    kur: kur
  };
})(typeof window !== "undefined" ? window : globalThis);
