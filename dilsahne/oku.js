/* dilsahne/oku.js — Okuma köşesi (9 Aralık 2026)
   --------------------------------------------------------------------
   Kitaplık: seviyenin bölümleri (her bölümün cümleleri satır satır okunur), yapay zekânın bölüm için
   bir kez yazdığı kısa hikâye (önbellekte), Dil Harita Kitaplık'taki klasikler (library.html).
   Okuyucu: her satır ayrı; satıra dokun → seslendir, "TR" → çeviri, "Hepsini dinle" → sırayla okur
   ve satırı vurgular. Bilmediğin kelimeye dokununca Dil Harita kelime penceresi açılır; oradan
   Kelimelerim'e eklenir. Bitince 3 soruluk anlama testi; okuma dakikası ve puan kaydedilir. */
(function (global) {
  "use strict";
  var DS = global.DS, DY = global.DY, esc = DS.esc, $ = DS.$, $$ = DS.$$;
  var SAYFA_BOY = 12;

  DS.ekran("oku", function (ana, arg) {
    if (arg) return okuyucu(ana, arg);
    var sv = (function () { try { var x = sessionStorage.getItem("ds-sv"); if (x && /^[ABC][12]$/.test(x)) return x; } catch (e) {} return DS.seviye(); })();
    ana.innerHTML = '<section class="ds-sayfa"><h1>Okuma köşesi</h1><p class="ds-alt-baslik">Kısa metinler, satır satır çeviri ve sesli okuma. Bilmediğin kelimeye dokun, listene ekle.</p>' +
      '<div class="ds-raf-bas"><h2>' + esc(sv) + ' bölümleri</h2><span class="ds-ipucu">Seviyeni üstteki rozetten değiştirebilirsin.</span></div><div class="ds-raf" id="dsRaf"><div class="ds-yukle">Yükleniyor…</div></div>' +
      '<div class="ds-raf-bas"><h2>Klasikler</h2></div><a class="ds-klasik" href="./library.html"><b>Dil Harita Kitaplık</b><span>Telifsiz klasik kitaplar, kelimeye dokunarak okuma</span></a></section>';
    DY.mufredat().then(function (mf) {
      var raf = document.getElementById("dsRaf"); if (!raf) return;
      var l = (mf.seviyeler[sv] || []).slice(), d = DS.durum();
      try { var a = global.DHIlerleme && global.DHIlerleme.aktif(); var ab = a && mf.birimler[a.b]; if (ab && l.indexOf(ab) > 0) { l.splice(l.indexOf(ab), 1); l.unshift(ab); } } catch (e) {}
      raf.innerHTML = l.map(function (b) {
        var n = b.ids.length, dk = Math.max(2, Math.round(n * 9 / 110)), ok = d.okuma[b.ad];
        return '<a class="ds-kitap' + (ok ? " okundu" : "") + '" href="#oku/' + encodeURIComponent(b.ad) + '"><span class="ds-kapak" style="--h:' + (DY.ozet(b.ad) % 360) + '"><b>' + esc(b.no || "") + "</b></span>" +
          '<span class="ds-kitap-ad"><b>' + esc(b.tr) + "</b><small>" + esc(b.en || "") + "</small><em>" + esc(b.seviye) + " · " + n + " satır · ~" + dk + " dk" + (ok ? " · okundu" : "") + "</em></span></a>";
      }).join("") || '<div class="ds-bos">Bu seviyede metin yok.</div>';
    });
  });

  function okuyucu(ana, arg) {
    var p = arg.split("/"), birim = p[0], hikaye = p[1] === "hikaye";
    var bas = Date.now(), O = { satir: [], sayfa: 0, dinliyor: false, b: null };
    DY.aktifBeceri("okuma");
    ana.innerHTML = '<section class="ds-okuyucu"><div class="ds-ok-ust"><a class="ds-geri-l" href="#oku" aria-label="Okuma köşesine dön"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a><div><h1 id="dsOkBas">…</h1><p id="dsOkAlt" class="ds-ipucu"></p></div></div>' +
      '<div class="ds-ok-arac"><div class="ds-sekmeler" role="tablist"><a role="tab" href="#oku/' + encodeURIComponent(birim) + '" aria-selected="' + !hikaye + '">Cümleler</a><a role="tab" href="#oku/' + encodeURIComponent(birim) + '/hikaye" aria-selected="' + hikaye + '">Hikâye</a></div>' +
      '<button type="button" class="ds-btn kucuk" id="dsOkDinle">Hepsini dinle</button><button type="button" class="ds-btn kucuk ikincil" id="dsOkTr" aria-pressed="false">Tüm çeviriler</button></div>' +
      '<div id="dsOkMetin" class="ds-ok-metin"><div class="ds-yukle">Metin hazırlanıyor…</div></div><div id="dsOkAltBar" class="ds-ok-alt"></div></section>';
    DY.mufredat().then(function (mf) {
      var b = mf.birimler[birim]; if (!b) throw new Error("yok");
      O.b = b;
      $("#dsOkBas").textContent = b.tr; $("#dsOkAlt").textContent = (b.en || "") + " · " + b.seviye;
      return DY.birimKayitlari(b).then(function (k) { return hikaye ? hikayeYaz(b, k) : k.hepsi.map(function (s) { return { en: s.en, tr: s.tr || "", s: s }; }); });
    }).then(function (sat) {
      var m = document.getElementById("dsOkMetin"); if (!m) return;
      if (sat && !Array.isArray(sat) && Array.isArray(sat.satirlar)) {
        O.sorular = sat.sorular || null;
        sat = sat.satirlar;
      }
      if (!sat || !sat.length) { m.innerHTML = '<div class="ds-bos">Bu bölümde metin yok.</div>'; return; }
      O.satir = sat; ciz();
    }).catch(function () { var m = document.getElementById("dsOkMetin"); if (m) m.innerHTML = '<div class="ds-bos">Metin yüklenemedi.</div>'; });

    function ciz() {
      var m = document.getElementById("dsOkMetin"); if (!m) return;
      var top = Math.ceil(O.satir.length / SAYFA_BOY), bas2 = O.sayfa * SAYFA_BOY, l = O.satir.slice(bas2, bas2 + SAYFA_BOY), trAcik = $("#dsOkTr").getAttribute("aria-pressed") === "true";
      /* v750: Hikâye görünümünde çizgi roman atmosfer sahnesi + konuşmacı avatarları */
      var kapakHtml = "";
      if (hikaye && O.sayfa === 0 && global.DHGorsel && O.b) {
        try {
          var sf = DHGorsel.sahneFor((O.b.tr || "") + " " + (O.b.en || "") + " " + (O.satir[0] && O.satir[0].en || ""));
          if (sf && sf.tip === "svg" && global.DHSahneler) {
            kapakHtml = '<div style="margin-bottom:12px;border-radius:14px;overflow:hidden;border:1px solid var(--ds-cizgi,#e2e8f0)">' + DHSahneler.svgCiz(DHSahneler.bul(sf.id), { kapak: true }) + '</div>';
          } else if (sf && sf.src) {
            kapakHtml = '<div style="margin-bottom:12px;border-radius:14px;overflow:hidden;border:1px solid var(--ds-cizgi,#e2e8f0)"><img src="' + esc(sf.src) + '" alt="' + esc(sf.ad || O.b.tr) + '" style="width:100%;max-height:190px;object-fit:cover;display:block"></div>';
          }
        } catch (e) {}
      }
      var konusmacilar = {};
      m.innerHTML = kapakHtml + l.map(function (x, i) {
        var avHtml = "";
        if (hikaye && x.kim && global.DHGorsel && DHGorsel.avatarFor) {
          if (!konusmacilar[x.kim]) konusmacilar[x.kim] = DHGorsel.avatarFor(x.kim + " " + ((O.b && O.b.en) || ""));
          avHtml = '<img src="' + esc(konusmacilar[x.kim]) + '" alt="' + esc(x.kim) + '" style="width:34px;height:34px;border-radius:50%;object-fit:cover;border:2px solid #c7d2fe;background:#eef2ff;flex:none;margin-top:2px">';
        }
        return '<div class="ds-satir" data-i="' + (bas2 + i) + '"' + (avHtml ? ' style="display:flex;gap:10px;align-items:flex-start"' : '') + '>' +
          avHtml +
          '<div style="flex:1;min-width:0">' +
          (x.kim ? '<span style="display:inline-block;font-size:11.5px;font-weight:800;color:#5b3fd6;margin-bottom:2px">' + esc(x.kim) + '</span>' : '') +
          '<p class="ds-s-en">' + esc(x.en) + '</p><div class="ds-s-btn"><button type="button" class="ds-s-ses" aria-label="Seslendir"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/></svg></button>' +
          (x.tr ? '<button type="button" class="ds-s-tr" aria-label="Çeviri">TR</button>' : "") + "</div>" + (x.tr ? '<p class="ds-s-trm"' + (trAcik ? "" : " hidden") + ">" + esc(x.tr) + "</p>" : "") +
          '</div></div>';
      }).join("");
      $$(".ds-satir", m).forEach(function (sd) {
        var x = O.satir[+sd.getAttribute("data-i")];
        $(".ds-s-ses", sd).onclick = function () { vurgula(sd); DY.konus(x.en, { hiz: DS.durum().ayar.hiz || 1 }).then(function () { sd.classList.remove("okunuyor"); }); };
        var t = $(".ds-s-tr", sd); if (t) t.onclick = function () { var q = $(".ds-s-trm", sd); q.hidden = !q.hidden; t.classList.toggle("on", !q.hidden); };
      });
      var alt = document.getElementById("dsOkAltBar");
      alt.innerHTML = '<span class="ds-ipucu">Sayfa ' + (O.sayfa + 1) + "/" + top + "</span>" +
        (O.sayfa > 0 ? '<button type="button" class="ds-btn ikincil" id="dsOkOnce">Önceki</button>' : "") +
        (O.sayfa < top - 1 ? '<button type="button" class="ds-btn" id="dsOkSonra">Sonraki sayfa</button>' : '<button type="button" class="ds-btn" id="dsOkBitir">Okumayı bitir</button>');
      var on = $("#dsOkOnce", alt), so = $("#dsOkSonra", alt), bi = $("#dsOkBitir", alt);
      if (on) on.onclick = function () { dur(); O.sayfa--; ciz(); window.scrollTo(0, 0); };
      if (so) so.onclick = function () { dur(); O.sayfa++; ciz(); window.scrollTo(0, 0); };
      if (bi) bi.onclick = function () { dur(); anlamaTesti(); };
    }
    function vurgula(sd) { $$(".ds-satir.okunuyor").forEach(function (x) { x.classList.remove("okunuyor"); }); sd.classList.add("okunuyor"); }
    function dur() { O.dinliyor = false; try { speechSynthesis.cancel(); } catch (e) {} var b = $("#dsOkDinle"); if (b) b.textContent = "Hepsini dinle"; }
    $("#dsOkDinle").onclick = function () {
      if (O.dinliyor) return dur();
      O.dinliyor = true; this.textContent = "Durdur";
      var l = $$(".ds-satir"), i = 0;
      (function sira() {
        if (!O.dinliyor || i >= l.length || !l[i].isConnected) { dur(); $$(".ds-satir.okunuyor").forEach(function (x) { x.classList.remove("okunuyor"); }); return; }
        var sd = l[i], x = O.satir[+sd.getAttribute("data-i")]; vurgula(sd); sd.scrollIntoView({ block: "center", behavior: "smooth" });
        DY.konus(x.en, { hiz: DS.durum().ayar.hiz || 1 }).then(function () { i++; setTimeout(sira, 350); });
      })();
    };
    $("#dsOkTr").onclick = function () { var a = this.getAttribute("aria-pressed") !== "true"; this.setAttribute("aria-pressed", a); $$(".ds-s-trm").forEach(function (q) { q.hidden = !a; }); };

    function anlamaTesti() {
      var m = document.getElementById("dsOkMetin"), alt = document.getElementById("dsOkAltBar");
      /* v747: Kurgulu hikâye/diyaloglarda GERÇEK İngilizce anlama soruları (Ana Fikir · Çıkarım · Detay) */
      if (Array.isArray(O.sorular) && O.sorular.length) {
        var qs = O.sorular, qi = 0, qDogru = 0;
        function qCiz() {
          var q = qs[qi]; if (!q) return bitir(qDogru, qs.length);
          m.innerHTML = '<div class="ds-soru"><p class="ds-etiket">' + esc(q.tur || "Anlama") + ' · ' + (qi + 1) + "/" + qs.length + '</p><p class="ds-en">' + esc(q.soru) + '</p><div class="ds-ops">' +
            q.ops.map(function (o, k) { return '<button type="button" class="ds-op" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + "</div></div>";
          alt.innerHTML = "";
          $$(".ds-op", m).forEach(function (bt) {
            bt.onclick = function () {
              var k2 = +bt.getAttribute("data-k"), ok = k2 === q.dogru; if (ok) qDogru++;
              $$(".ds-op", m).forEach(function (x, j) { x.disabled = true; if (j === q.dogru) x.classList.add("dogru"); else if (x === bt) x.classList.add("yanlis"); });
              DY.cevap(ok, "okuma", { hedef: q.soru, cevap: q.ops[k2], kaynak: "dilsahne" });
              alt.innerHTML = '<button type="button" class="ds-btn genis">Devam</button>'; var d = $("button", alt); d.onclick = function () { qi++; qCiz(); }; d.focus();
            };
          });
        }
        return qCiz();
      }
      var aday = O.satir.filter(function (x) { return x.en && x.en.split(/\s+/).length >= 4; });
      var sorular = DY.karistir(aday.slice(), Date.now()).slice(0, 3), i = 0, dogru = 0;
      var m = document.getElementById("dsOkMetin"), alt = document.getElementById("dsOkAltBar");
      if (sorular.length < 2) return bitir(0, 0);
      var DUR = new Set("a an the to of in on at for with by and or but is am are was were be been i you he she it we they my your his her our their this that".split(" "));
      function clozeYap(q) {
        var words = q.en.split(/\s+/), cands = [];
        words.forEach(function (w, idx) {
          var clean = w.replace(/[^A-Za-z']/g, "");
          if (clean.length >= 4 && !DUR.has(clean.toLowerCase())) cands.push({ idx: idx, clean: clean, raw: w });
        });
        if (!cands.length) return null;
        var pick = cands[Math.floor(cands.length / 2)];
        var pool = [];
        aday.forEach(function (other) {
          if (other === q) return;
          other.en.split(/\s+/).forEach(function (w) {
            var cl = w.replace(/[^A-Za-z']/g, "");
            if (cl.length >= 4 && cl.toLowerCase() !== pick.clean.toLowerCase() && !DUR.has(cl.toLowerCase()) && pool.indexOf(cl) < 0) pool.push(cl);
          });
        });
        if (pool.length < 2) return null;
        var blanked = words.map(function (w, idx) { return idx === pick.idx ? "______" : w; }).join(" ");
        return { blanked: blanked, cevap: pick.clean, ops: DY.karistir([pick.clean].concat(DY.karistir(pool, Date.now()).slice(0, 2)), Date.now()) };
      }
      function soru() {
        var q = sorular[i]; if (!q) return bitir(dogru, sorular.length);
        /* v746: Sadece çeviri yerine bağlamda İngilizce boşluk doldurma + anlam kontrolü */
        var cl = (i % 2 === 0 || !q.tr) ? clozeYap(q) : null;
        if (cl) {
          m.innerHTML = '<div class="ds-soru"><p class="ds-etiket">Bağlamda anlama · ' + (i + 1) + "/" + sorular.length + '</p><p class="ds-en">' + esc(cl.blanked) + '</p><div class="ds-ops">' + cl.ops.map(function (o, k) { return '<button type="button" class="ds-op" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + "</div></div>";
          alt.innerHTML = "";
          $$(".ds-op", m).forEach(function (bt) {
            bt.onclick = function () {
              var secilen = cl.ops[+bt.getAttribute("data-k")], ok = secilen.toLowerCase() === cl.cevap.toLowerCase(); if (ok) dogru++;
              $$(".ds-op", m).forEach(function (x, k) { x.disabled = true; if (cl.ops[k].toLowerCase() === cl.cevap.toLowerCase()) x.classList.add("dogru"); else if (x === bt) x.classList.add("yanlis"); });
              DY.cevap(ok, "okuma", { hedef: q.en, cevap: secilen, kaynak: "dilsahne" });
              alt.innerHTML = '<button type="button" class="ds-btn genis">Devam</button>'; var d = $("button", alt); d.onclick = function () { i++; soru(); }; d.focus();
            };
          });
          return;
        }
        var ops = DY.karistir([q.tr].concat(DY.karistir(aday.filter(function (x) { return x.tr && x.tr !== q.tr; }), Date.now()).slice(0, 2).map(function (x) { return x.tr; })), Date.now());
        m.innerHTML = '<div class="ds-soru"><p class="ds-etiket">Anladın mı? ' + (i + 1) + "/" + sorular.length + '</p><p class="ds-en">' + esc(q.en) + '</p><div class="ds-ops tr">' + ops.map(function (o, k) { return '<button type="button" class="ds-op" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + "</div></div>";
        alt.innerHTML = "";
        $$(".ds-op", m).forEach(function (bt) {
          bt.onclick = function () {
            var ok = ops[+bt.getAttribute("data-k")] === q.tr; if (ok) dogru++;
            $$(".ds-op", m).forEach(function (x, k) { x.disabled = true; if (ops[k] === q.tr) x.classList.add("dogru"); else if (x === bt) x.classList.add("yanlis"); });
            DY.cevap(ok, "okuma", { hedef: q.en, cevap: ops[+bt.getAttribute("data-k")], kaynak: "dilsahne" });
            alt.innerHTML = '<button type="button" class="ds-btn genis">Devam</button>'; var d = $("button", alt); d.onclick = function () { i++; soru(); }; d.focus();
          };
        });
      }
      soru();
    }
    function bitir(dogru, n) {
      var dk = Math.min(30, Math.max(0.5, (Date.now() - bas) / 60000)), d = DS.durum(), e = d.okuma[birim] || {};
      d.okuma[birim] = { t: Date.now(), dk: Math.round(((+e.dk || 0) + dk) * 10) / 10, n: (+e.n || 0) + 1 };
      DS.kaydet(d);
      var puan = 25 + dogru * 5, hp = DS.puanEkle(puan, dk);
      DY.ekranBitti(false); DS.basariKontrol(); DY.aktifBeceri(null);
      var sonraki = O.b ? DS.sonrakiDugum(O.b, birim + "|ds-o") : null;
      var m = document.getElementById("dsOkMetin"), alt = document.getElementById("dsOkAltBar");
      m.innerHTML = '<div class="ds-sonuc kucuk"><h2>Okuma tamam!</h2><div class="ds-istat"><div><b>+' + puan + "</b><span>puan</span></div><div><b>" + (n ? dogru + "/" + n : "—") + "</b><span>anlama</span></div><div><b>" + Math.round(dk) + " dk</b><span>okuma</span></div></div>" +
        '<p class="ds-ipucu">Bugün ' + hp.gun + "/" + hp.hedef + " puan.</p></div>";
      alt.innerHTML = (sonraki && sonraki.tip !== "oku" ? '<button type="button" class="ds-btn" id="dsOkSn">Sıradaki: ' + esc(sonraki.ad) + "</button>" : "") + '<a class="ds-btn ikincil" href="#yol">Yola dön</a>';
      var sb = $("#dsOkSn", alt); if (sb) sb.onclick = function () { DS.git("yol"); setTimeout(function () { DS.dugumAc(O.b, sonraki); }, 300); };
    }
  }

  /* bölüm için kısa hikâye: önbellekte varsa o, YZ varsa üretir, YOKSA anahtarsız CEFR diyalog/hikâye (DHHikayeler) */
  function hikayeYaz(b, k) {
    var anahtar = "sahne-oku:v1:" + b.ad;
    function cevrYedek() {
      if (global.DHHikayeler && DHHikayeler.bul) {
        var hk = DHHikayeler.bul(b.seviye, b.ad, k && k.hepsi);
        if (hk && hk.satirlar && hk.satirlar.length) {
          var h0 = document.getElementById("dsOkBas"); if (h0 && hk.baslik) h0.textContent = hk.baslik;
          var a0 = document.getElementById("dsOkAlt"); if (a0 && hk.turu) a0.textContent = hk.turu;
          return hk;
        }
      }
      return [];
    }
    return DY.kvOku(anahtar).then(function (v) {
      if (v && Array.isArray(v.satirlar) && v.satirlar.length >= 4) { if (v.baslik) { var h = document.getElementById("dsOkBas"); if (h) h.textContent = v.baslik; } return v.satirlar; }
      if (!DY.yzVar()) return cevrYedek();
      var ornek = DY.karistir(k.hepsi.slice(), DY.ozet(b.ad)).slice(0, 10).map(function (s) { return "- " + s.en; }).join("\n");
      return DY.yz([
        { role: "system", content: "You write short graded-reader stories for Turkish learners of English. Reply with JSON only." },
        { role: "user", content: "CEFR level: " + b.seviye + ". Grammar/topic focus: " + (b.en || b.tr) + ".\nUse the focus structure many times and reuse some of these sentences or their words:\n" + ornek +
          '\n\nWrite an original, warm, everyday story of 12–16 short lines (one sentence per line, max 16 words each, level ' + b.seviye + '). Give a natural Turkish translation for each line.\nJSON: {"baslik":"Turkish title","satirlar":[{"en":"...","tr":"..."}]}\nNo real people or brands.' }
      ], { max_tokens: 1400, temperature: 0.7, title: "Dil Sahne hikâye" }).then(function (t) {
        var j = DY.jsonAyikla(t && t.text || t);
        var sat = (j && Array.isArray(j.satirlar) ? j.satirlar : []).filter(function (x) { return x && x.en && String(x.en).length < 200; }).map(function (x) { return { en: String(x.en).trim(), tr: String(x.tr || "").trim() }; });
        if (sat.length < 4) return cevrYedek();
        DY.kvYaz(anahtar, { baslik: String(j.baslik || "").slice(0, 80), satirlar: sat });
        if (j.baslik) { var h2 = document.getElementById("dsOkBas"); if (h2) h2.textContent = String(j.baslik).slice(0, 80); }
        return sat;
      }).catch(function () { return cevrYedek(); });
    });
  }
})(window);
