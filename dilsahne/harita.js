/* dilsahne/harita.js — Dil Bilgisi Hâkimiyet Haritası + 3 Kova Cümle Dağarcığı (v1)
   --------------------------------------------------------------------
   Dil Yolu'nun iki benzersiz gücünü Tek Sistem'in (Dil Sahne) içine taşır:
     1) Dil Bilgisi Hâkimiyet Haritası: 110 üniteyi kategori kategori FSRS
        hatırlama olasılığı + son 30 gün hata sayısına göre 5 düzeyde
        (Pratik gerekiyor / Gelişiyor / İyi / Öğrenildi / Henüz öğrenilmedi)
        gösterir; tek tıkla en zayıf konuda pratik başlatır.
     2) 3 Kova Cümle Dağarcığı: Tüm ekranlarda çalışılan cümleleri FSRS
        gücüne göre 3 kovada (İyi bilmediğin / Orta / İyi bildiğin) gruplar,
        seviyeye göre süzer, dinletir ve tek tıkla gözden geçirtir.
   Veriler %100 ortaktır (DY.kartlar / LearningErrorDB / DHSent). */
(function (global) {
  "use strict";
  var DS = global.DS, DY = global.DY;
  if (!DS || !DY) return;
  var esc = DS.esc, $ = DS.$, $$ = DS.$$;

  var DURUM_AD = {
    pratik: "Pratik gerekiyor",
    gelisiyor: "Gelişiyor",
    iyi: "İyi",
    ogrenildi: "Öğrenildi",
    yok: "Henüz öğrenilmedi"
  };
  var RENK = {
    pratik: "#E07A6B",
    gelisiyor: "#F2C14E",
    iyi: "#5B8DEF",
    ogrenildi: "#22B07D"
  };

  function birimDurumHesapla(b, kartlar, hataSay) {
    var n = 0, r = 0, ogr = 0;
    (b.ids || []).forEach(function (id) {
      var k = kartlar[id];
      if (k) { n++; r += DY.olasilik(k); if ((k.rep || 0) >= 2) ogr++; }
    });
    if (!n) return { durum: "yok", n: 0, ort: 0, hata: 0 };
    var ort = r / n, h = hataSay[b.ad] || 0, kapsama = b.ids.length ? n / b.ids.length : 0;
    var drm = (ort < 0.6 || h >= 3) ? "pratik"
      : (kapsama >= 0.9 && (b.ids.length ? ogr / b.ids.length : 0) >= 0.9 && ort >= 0.85) ? "ogrenildi"
      : ort >= 0.8 ? "iyi" : "gelisiyor";
    return { durum: drm, n: n, ort: ort, hata: h };
  }

  function hataSayilari(mf) {
    if (!global.LearningErrorDB || !global.LearningErrorDB.all) return Promise.resolve({});
    return Promise.resolve(global.LearningErrorDB.all()).then(function (arr) {
      var o = {}, sinir = Date.now() - 30 * 864e5;
      (arr || []).forEach(function (r) {
        if (!r) return;
        var t = Date.parse(r.updatedAt || r.createdAt || "") || 0;
        if (t < sinir) return;
        var b = r.module ? DY.birimAdi(r.module) : (r.sentenceId && mf.idBirim[r.sentenceId] ? mf.idBirim[r.sentenceId].ad : "");
        if (b) o[b] = (o[b] || 0) + 1;
      });
      return o;
    }).catch(function () { return {}; });
  }

  var altSekme = "dilbilgisi";
  var cumleSuzgec = "hepsi", cumleSeviye = "", cumleSayfa = 1;

  DS.ekran("harita", function (ana, arg) {
    if (arg === "cumle" || arg === "dilbilgisi") altSekme = arg;
    ana.innerHTML = '<section class="ds-sayfa">' +
      '<h1>Hâkimiyet Haritası</h1>' +
      '<p class="ds-alt-baslik">Dil Harita’nın tüm ekranlarında çalıştığın konular ve cümleler — tek ortak hafıza (FSRS-5).</p>' +
      '<div class="ds-sekmeler" role="tablist" aria-label="Harita görünümü">' +
        '<button type="button" role="tab" data-hm="dilbilgisi" aria-selected="' + (altSekme === "dilbilgisi") + '">🗺️ Dil Bilgisi Haritası</button>' +
        '<button type="button" role="tab" data-hm="cumle" aria-selected="' + (altSekme === "cumle") + '">📦 Cümle Dağarcığı (3 Kova)</button>' +
      '</div>' +
      '<div id="dsHaritaIc"><div class="ds-yukle">Hesaplanıyor…</div></div>' +
      '</section>';

    $$("[data-hm]", ana).forEach(function (b) {
      b.onclick = function () {
        altSekme = b.getAttribute("data-hm");
        DS.git("harita/" + altSekme);
      };
    });

    DY.mufredat().then(function (mf) {
      var ic = document.getElementById("dsHaritaIc");
      if (!ic) return;
      if (altSekme === "cumle") cumleKovaCiz(ic, mf);
      else dilbilgisiHaritaCiz(ic, mf);
    }).catch(function () {
      var ic = document.getElementById("dsHaritaIc");
      if (ic) ic.innerHTML = '<div class="ds-bos">Müfredat yüklenemedi.</div>';
    });
  });

  function dilbilgisiHaritaCiz(ic, mf) {
    Promise.all([DY.kartlar(true), hataSayilari(mf)]).then(function (aa) {
      if (!ic.isConnected) return;
      var kartlar = aa[0] || {}, hs = aa[1] || {};
      var say = { pratik: 0, gelisiyor: 0, iyi: 0, ogrenildi: 0, yok: 0 };
      var gruplar = {}, enZayif = null;
      (mf.sira || []).forEach(function (b) {
        var d = birimDurumHesapla(b, kartlar, hs);
        b._hd = d;
        say[d.durum]++;
        var kid = (b.kategori && b.kategori.id) || "diger";
        (gruplar[kid] = gruplar[kid] || []).push(b);
        if (d.durum !== "yok" && (!enZayif || (d.durum === "pratik" && enZayif._hd.durum !== "pratik") || (d.ort < enZayif._hd.ort && (d.durum === "pratik") === (enZayif._hd.durum === "pratik")))) {
          enZayif = b;
        }
      });

      var ogrenilen = (mf.sira || []).length - say.yok;
      var dilim = ["pratik", "gelisiyor", "iyi", "ogrenildi"];
      var top = dilim.reduce(function (x, k) { return x + say[k]; }, 0) || 1;
      var ac = 0;
      var halka = '<svg viewBox="0 0 42 42" width="112" height="112" style="flex:none" aria-hidden="true">' +
        '<circle cx="21" cy="21" r="15.9" fill="none" stroke="rgba(148,163,184,.25)" stroke-width="6"/>' +
        dilim.map(function (k) {
          var p = say[k] / top * 100;
          var s = '<circle cx="21" cy="21" r="15.9" fill="none" stroke="' + RENK[k] + '" stroke-width="6" stroke-dasharray="' + p.toFixed(2) + " " + (100 - p).toFixed(2) + '" stroke-dashoffset="' + (25 - ac).toFixed(2) + '"/>';
          ac += p;
          return s;
        }).join("") + '</svg>';

      var katListe = (DY.KATEGORILER || []).filter(function (k) { return gruplar[k.id] && gruplar[k.id].length; });

      /* v750: 110 Konuluk Görsel Isı Haritası (A1→C1 tüm üniteler tek renk ızgarasında) */
      var isiRenk = { yok: "rgba(148,163,184,.28)", pratik: "#E07A6B", gelisiyor: "#F2C14E", iyi: "#5B8DEF", ogrenildi: "#22B07D" };
      var isiSatirlar = ["A1", "A2", "B1", "B2", "C1"].map(function (sv) {
        var ul = (mf.sira || []).filter(function (x) { return x.seviye === sv; });
        if (!ul.length) return "";
        return '<div style="display:flex;align-items:center;gap:8px">' +
          '<b style="width:26px;font-size:11.5px;opacity:.8;flex:none">' + sv + '</b>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;flex:1">' +
          ul.map(function (b) {
            var d = b._hd;
            return '<button type="button" data-hkonu="' + esc(b.ad) + '" title="' + esc((b.tr || b.en) + " — " + DURUM_AD[d.durum]) + '" aria-label="' + esc((b.tr || b.en) + ", " + DURUM_AD[d.durum]) + '" style="width:16px;height:16px;border-radius:4px;border:0;padding:0;background:' + (isiRenk[d.durum] || isiRenk.yok) + ';cursor:pointer"></button>';
          }).join("") +
          '</div></div>';
      }).join("");

      ic.innerHTML =
        '<div class="ds-unite" style="padding:14px 16px;margin:0 0 14px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap"><b style="font-size:14.5px">🔥 110 Konu Hâkimiyet Isı Haritası (A1 → C1)</b><small class="ds-ipucu" style="margin:0">Her kare bir ünite; dokunup çalış</small></div>' +
          '<div style="display:grid;gap:6px">' + isiSatirlar + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:16px">' +
          '<div class="ds-unite" style="padding:16px;margin:0">' +
            '<div style="font-size:32px;font-weight:800;line-height:1">' + ogrenilen + ' <small style="font-size:15px;font-weight:600;opacity:.65">/ ' + (mf.sira || []).length + ' konu</small></div>' +
            '<p class="ds-ipucu" style="margin:8px 0 12px">Her gün kısa bir pratik, en zayıf konunu kalıcı hâle getirir.</p>' +
            (enZayif
              ? '<button type="button" class="ds-btn" id="dsHaritaPratik">⚡ En zayıf konuyu çalış</button><p class="ds-ipucu" style="margin:8px 0 0">Sıradaki: <b>' + esc(enZayif.tr || enZayif.en) + '</b> (' + esc(enZayif.seviye) + ')</p>'
              : '<a class="ds-btn" style="text-decoration:none;display:inline-block" href="#yol">İlk derse başla →</a>') +
          '</div>' +
          '<div class="ds-unite" style="padding:16px;margin:0;display:flex;align-items:center;gap:16px;flex-wrap:wrap">' +
            halka +
            '<ul style="list-style:none;margin:0;padding:0;font-size:13.5px;display:grid;gap:5px;flex:1;min-width:150px">' +
              dilim.map(function (k) {
                return '<li style="display:flex;align-items:center;gap:8px"><span style="width:10px;height:10px;border-radius:50%;background:' + RENK[k] + ';flex:none"></span><span style="flex:1">' + DURUM_AD[k] + '</span><b>' + say[k] + '</b></li>';
              }).join("") +
              '<li style="display:flex;align-items:center;gap:8px;opacity:.7"><span style="width:10px;height:10px;border-radius:50%;background:rgba(148,163,184,.5);flex:none"></span><span style="flex:1">Henüz öğrenilmedi</span><b>' + say.yok + '</b></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;gap:10px">' +
          katListe.map(function (k, idx) {
            var list = gruplar[k.id];
            var calisilan = list.filter(function (x) { return x._hd.durum !== "yok"; }).length;
            return '<details class="ds-unite" style="padding:12px 14px;margin:0"' + (idx === 0 ? " open" : "") + '>' +
              '<summary style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px">' +
                '<span>' + esc(k.ad) + '</span>' +
                '<span class="ds-ipucu" style="margin:0">' + calisilan + '/' + list.length + ' konu</span>' +
              '</summary>' +
              '<div style="display:grid;gap:6px;margin-top:10px">' +
                list.map(function (b) {
                  var d = b._hd;
                  var bg = RENK[d.durum] || "rgba(148,163,184,.35)";
                  return '<button type="button" data-hkonu="' + esc(b.ad) + '" style="width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--ds-cizgi,#e2e8f0);background:transparent;color:inherit;cursor:pointer;display:flex;align-items:center;gap:10px;font:inherit">' +
                    '<span style="font-size:11.5px;font-weight:800;padding:3px 7px;border-radius:7px;background:rgba(91,63,214,.12);color:#5b3fd6;flex:none">' + esc(b.seviye) + '</span>' +
                    '<span style="flex:1;min-width:0"><b style="display:block;font-size:14px">' + esc(b.tr || b.en) + '</b><small style="opacity:.7;font-size:12px">' + esc(b.en) + (d.n ? ' · %' + Math.round(d.ort * 100) + ' hatırlama' : '') + (d.hata ? ' · ' + d.hata + ' hata' : '') + '</small></span>' +
                    '<span style="font-size:11.5px;font-weight:700;padding:4px 8px;border-radius:999px;background:' + bg + '22;color:' + (RENK[d.durum] || "inherit") + ';white-space:nowrap">' + DURUM_AD[d.durum] + '</span>' +
                  '</button>';
                }).join("") +
              '</div>' +
            '</details>';
          }).join("") +
        '</div>';

      function konuCalis(b) {
        if (!b) return;
        DY.birimKayitlari(b).then(function (kay) {
          var sira = (kay.hepsi || []).slice().sort(function (x, y) { return DY.olasilik(kartlar[x.id]) - DY.olasilik(kartlar[y.id]); });
          var ids = sira.slice(0, 10).map(function (x) { return x.id; });
          DS.dersBaslat({ tip: "tekrar", b: b, id: "harita|" + b.ad, ids: ids, baslik: "Dil bilgisi pratiği · " + (b.tr || b.en) });
        }).catch(function () { DS.toast("Konu cümleleri yüklenemedi."); });
      }

      var pb = $("#dsHaritaPratik", ic);
      if (pb && enZayif) pb.onclick = function () { konuCalis(enZayif); };

      $$("[data-hkonu]", ic).forEach(function (bt) {
        bt.onclick = function () {
          var b = mf.birimler[bt.getAttribute("data-hkonu")];
          if (!b) return;
          var d = b._hd || {};
          DS.acPanel(
            '<h3>' + esc(b.tr || b.en) + '</h3>' +
            '<p class="ds-ipucu">' + esc(b.seviye + " · Bölüm " + b.no + " · " + b.en) + '</p>' +
            '<p>Durum: <b>' + DURUM_AD[d.durum || "yok"] + '</b>' +
              (d.n ? ' · ' + d.n + '/' + b.ids.length + ' cümle çalışıldı · %' + Math.round((d.ort || 0) * 100) + ' hatırlama' : '') +
              (d.hata ? ' · son 30 günde ' + d.hata + ' hata' : '') + '</p>' +
            '<div class="ds-panel-btn">' +
              '<button type="button" class="ds-btn" id="dsHpPratik">⚡ Zayıf cümleleri çalış</button>' +
              '<button type="button" class="ds-btn ikincil" id="dsHpYol">Bölüme git</button>' +
            '</div>',
            function (p) {
              $("#dsHpPratik", p).onclick = function () { DS.kapatPanel(); konuCalis(b); };
              $("#dsHpYol", p).onclick = function () {
                DS.kapatPanel();
                DS.hedefBirim = b.ad;
                try { sessionStorage.setItem("ds-sv", b.seviye); } catch (e) {}
                DS.git("yol");
              };
            }
          );
        };
      });
    });
  }

  function cumleKovaCiz(ic, mf) {
    DY.kartlar(true).then(function (kartlar) {
      if (!ic.isConnected) return;
      kartlar = kartlar || {};
      var ids = Object.keys(kartlar).filter(function (id) { return mf.idBirim[id]; });
      var kova = { 1: [], 2: [], 3: [] };
      ids.forEach(function (id) { kova[DY.gucSeviyesi(kartlar[id]) || 1].push(id); });
      var top = ids.length;

      function kovaBtn(n, ad, renk, sayi) {
        var sec = cumleSuzgec === n;
        var y = top ? Math.round(sayi / top * 100) : 0;
        return '<button type="button" data-kova="' + n + '" style="text-align:left;padding:12px 14px;border-radius:14px;border:2px solid ' + (sec ? renk : "var(--ds-cizgi,#e2e8f0)") + ';background:' + (sec ? renk + "18" : "transparent") + ';color:inherit;cursor:pointer;font:inherit">' +
          '<b style="display:block;font-size:22px;color:' + renk + '">' + sayi + '</b>' +
          '<span style="font-size:13px;font-weight:700">' + ad + '</span>' +
          '<div style="height:5px;border-radius:99px;background:rgba(148,163,184,.2);margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.max(4, y) + '%;background:' + renk + '"></i></div>' +
        '</button>';
      }

      var liste = cumleSuzgec === "hepsi" ? ids : (kova[cumleSuzgec] || []);
      if (cumleSeviye) liste = liste.filter(function (id) { return mf.idBirim[id] && mf.idBirim[id].seviye === cumleSeviye; });
      liste.sort(function (a, b) { return DY.olasilik(kartlar[a]) - DY.olasilik(kartlar[b]); });

      ic.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">' +
          kovaBtn("1", "İyi bilmediğin", "#E07A6B", kova[1].length) +
          kovaBtn("2", "Orta düzey", "#F2A93B", kova[2].length) +
          kovaBtn("3", "İyi bildiğin", "#22B07D", kova[3].length) +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px">' +
          '<select id="dsKovaSuz" style="padding:9px 11px;border-radius:10px;border:1px solid var(--ds-cizgi,#cbd5e1);background:transparent;color:inherit;font:inherit">' +
            '<option value="hepsi">Tümü (' + top + ')</option>' +
            '<option value="1">İyi bilmediğin (' + kova[1].length + ')</option>' +
            '<option value="2">Orta düzey (' + kova[2].length + ')</option>' +
            '<option value="3">İyi bildiğin (' + kova[3].length + ')</option>' +
          '</select>' +
          '<select id="dsKovaSv" style="padding:9px 11px;border-radius:10px;border:1px solid var(--ds-cizgi,#cbd5e1);background:transparent;color:inherit;font:inherit">' +
            '<option value="">Tüm seviyeler</option>' +
            ["A1", "A2", "B1", "B2", "C1"].map(function (s) { return '<option value="' + s + '"' + (cumleSeviye === s ? " selected" : "") + '>' + s + '</option>'; }).join("") +
          '</select>' +
          '<button type="button" class="ds-btn kucuk" id="dsKovaGozden"' + (liste.length ? "" : " disabled") + '>🔁 En zayıf 8 cümleyi gözden geçir</button>' +
        '</div>' +
        '<div id="dsKovaListe"><div class="ds-yukle">Cümleler getiriliyor…</div></div>';

      $("#dsKovaSuz", ic).value = cumleSuzgec;
      $("#dsKovaSuz", ic).onchange = function () { cumleSuzgec = this.value; cumleSayfa = 1; cumleKovaCiz(ic, mf); };
      $("#dsKovaSv", ic).onchange = function () { cumleSeviye = this.value; cumleSayfa = 1; cumleKovaCiz(ic, mf); };
      $$("[data-kova]", ic).forEach(function (b) {
        b.onclick = function () {
          var v = b.getAttribute("data-kova");
          cumleSuzgec = (cumleSuzgec === v) ? "hepsi" : v;
          cumleSayfa = 1;
          cumleKovaCiz(ic, mf);
        };
      });
      $("#dsKovaGozden", ic).onclick = function () {
        var secIds = liste.slice(0, 8);
        if (!secIds.length) return;
        var gr = {};
        secIds.forEach(function (id) { var b = mf.idBirim[id]; if (b) (gr[b.ad] = gr[b.ad] || { b: b, ids: [] }).ids.push(id); });
        var lst = Object.keys(gr).map(function (x) { return gr[x]; });
        if (!lst.length) return;
        DS.dersBaslat({ tip: "tekrar", coklu: lst, id: "kova|" + DS.gunK(), ids: secIds, baslik: "Cümle dağarcığı gözden geçirme", b: lst[0].b });
      };

      var goster = liste.slice(0, cumleSayfa * 35);
      if (!goster.length) {
        $("#dsKovaListe", ic).innerHTML = '<div class="ds-bos">Bu süzgeçte henüz çalışılmış cümle yok. Ders yaptıkça cümlelerin burada güç seviyesine göre toplanır.</div>';
        return;
      }
      if (!global.DHSent || !global.DHSent.byIds) {
        $("#dsKovaListe", ic).innerHTML = '<div class="ds-bos">Cümle deposu yüklenemedi.</div>';
        return;
      }
      global.DHSent.byIds(goster).then(function (byId) {
        var kl = $("#dsKovaListe", ic); if (!kl) return;
        kl.innerHTML = '<div style="display:grid;gap:7px">' + goster.map(function (id) {
          var s = byId[id]; if (!s) return "";
          var g = DY.gucSeviyesi(kartlar[id]) || 1;
          var r = g === 3 ? "#22B07D" : g === 2 ? "#F2A93B" : "#E07A6B";
          var et = g === 3 ? "İyi" : g === 2 ? "Orta" : "Zayıf";
          return '<details class="ds-unite" style="padding:10px 12px;margin:0">' +
            '<summary style="cursor:pointer;display:flex;align-items:center;gap:10px">' +
              '<button type="button" data-hses="' + esc(s.en) + '" aria-label="Dinle" style="border:1px solid var(--ds-cizgi,#cbd5e1);background:transparent;color:inherit;border-radius:8px;padding:4px 8px;cursor:pointer;flex:none">🔊</button>' +
              '<span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">' + esc(s.en) + '</b><small style="opacity:.75">' + esc(s.tr) + '</small></span>' +
              '<span style="font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:' + r + '22;color:' + r + ';flex:none">' + et + '</span>' +
            '</summary>' +
            '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--ds-cizgi,#e2e8f0);font-size:13px">' +
              (s.aiExplain ? '<p style="margin:0 0 4px">' + esc(s.aiExplain) + '</p>' : '') +
              (s.commonMistake && s.commonMistake !== "-" ? '<p style="margin:0 0 4px;color:#b91c1c">Sık hata: ' + esc(s.commonMistake) + '</p>' : '') +
              '<small style="opacity:.65">' + esc(s.module || "") + '</small>' +
            '</div>' +
          '</details>';
        }).join("") + '</div>' +
        (liste.length > goster.length ? '<button type="button" class="ds-btn ikincil genis" id="dsKovaDaha" style="margin-top:10px">Daha fazla göster (' + (liste.length - goster.length) + ')</button>' : '');

        $$("[data-hses]", kl).forEach(function (b) {
          b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); DY.konus(b.getAttribute("data-hses"), { hiz: 0.94 }); };
        });
        var daha = $("#dsKovaDaha", kl);
        if (daha) daha.onclick = function () { cumleSayfa++; cumleKovaCiz(ic, mf); };
      });
    });
  }
})(window);
