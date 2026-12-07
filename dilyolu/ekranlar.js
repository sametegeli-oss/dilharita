/* dilyolu/ekranlar.js — Dil Yolu ekranları
   Öğren (zaman çizelgesi) · Tekrar (dil bilgisi haritası, cümle bilgisi) · Konuş ·
   haftalık hedef paneli · Deniz ile sohbet · yazma görevi · kontrol noktası sonucu */
(function (global) {
  /* 5 Aralık (kullanıcı): yapay zekâ sohbetinde noktalama ve büyük/küçük harf ASLA hata sayılmaz.
     Yalnız bunlarda farklı olan düzeltmeler gösterilmez, hata defterine yazılmaz. */
  function bicimsiz(t) { return String(t || "").toLowerCase().replace(/[\u2019\u2018`´]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function yalnizBicim(a, b) { return bicimsiz(a) === bicimsiz(b); }
  /* 5 Aralık (kullanıcı): yapay zekâ sohbeti seviyeye göre — A1'de kısa, basit cümle, temel kelime, tek kolay soru */
  var SEVIYE_REHBER = {"A1": "LEVEL A1 (absolute beginner). Every English sentence you write: 3-8 words, only present simple, 'be', 'have', 'there is' and 'can', only the most common everyday words (family, food, home, colours, numbers, days, weather, feelings like happy/sad/tired). No past or future tenses, no idioms, no phrasal verbs, no 'if/because/that/which' clauses, no 'how are you feeling'. Ask ONE short easy question (for example 'Are you tired today?', 'Is your house big?'). Never put two questions in one sentence.", "A2": "LEVEL A2 (elementary). Sentences of 5-12 words; present simple, present continuous, past simple, 'going to', 'can/could'; common everyday words; no idioms, no perfect tenses, no conditionals, no passive. Ask ONE simple question.", "B1": "LEVEL B1 (intermediate). Clear everyday English, sentences up to about 15 words; present perfect, first and second conditional, common phrasal verbs are fine; avoid rare words and idioms. One question at a time.", "B2": "LEVEL B2 (upper intermediate). Natural English with a range of tenses; occasional common idioms; keep replies concise.", "C1": "LEVEL C1 (advanced). Rich, natural, idiomatic English; still concise."};

  "use strict";
  var DY = global.DY; if (!DY || DY.basla) return;
  var esc = DY.esc, IK = DY.IKON;
  var $ = function (id) { return document.getElementById(id); };
  var mf = null, acikBirim = {}, secSeviye = null, hedefDers = null, urlMod = null;

  var TUR = {
    gramer: { etiket: "DİLBİLGİSİ", renk: "g", ikon: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 4h10l4 4v12H5z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M8 12h8M8 16h5M8 8h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    kalip: { etiket: "", renk: "k", ikon: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 6h16v10H9l-5 4z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M8 10h8M8 13h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    konusma: { etiket: "KONUŞMA PRATİĞİ", renk: "s", ikon: '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0012 0M12 17v4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>' },
    sohbet: { etiket: "YZ İLE SOHBET", renk: "c", ikon: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 5h12v8H8l-4 3z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M10 15v1h7l3 3V9h-2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>' },
    yazma: { etiket: "YAZMA", renk: "y", ikon: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 20l4-1 11-11-3-3L5 16z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M14 7l3 3" stroke="currentColor" stroke-width="1.8"/></svg>' },
    kontrol: { etiket: "", renk: "t", ikon: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 3v18M6 4h11l-2 4 2 4H6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>' }
  };
  var TIK = '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 12.5l4.2 4L19 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function bekle(html) { $("dyAna").innerHTML = '<div class="dy-bekle">' + (html || '<span class="dy-donen"></span>') + "</div>"; }
  function bildir(m) { var t = $("dyToast"); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(t._z); t._z = setTimeout(function () { t.hidden = true; }, 3200); }
  DY.bildir = bildir;

  /* ================= YÖNLENDİRME ================= */
  function rota() {
    var h = (location.hash || "#ogren").slice(1).split("/");
    document.querySelectorAll("[data-git]").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-git") === h[0]); });
    if (h[0] === "tekrar") return tekrarEkrani(h[1] || "dilbilgisi");
    if (h[0] === "konus") return konusEkrani();
    return ogrenEkrani();
  }

  /* ================= ÖĞREN: ZAMAN ÇİZELGESİ ================= */
  function birimBul(mod) { if (!mf || !mod) return null; return mf.birimler[DY.birimAdi(mod)] || null; }
  function siradakiDers(b) { for (var i = 0; i < b.dersler.length; i++) if (!dersBittiMi(b.dersler[i])) return b.dersler[i]; return null; }
  /* Ders burada bitirildiyse ya da karşılığı başka uygulamada yapıldıysa bitti sayılır (ortak defter):
     kalıp dersi = ortak 10 cümlelik ders (Konuşkan cümle dersi ya da Dil Harita'da cümleleri çalışılmış);
     sohbet/konuşma/kontrol = aynı tür başka uygulamada yapılmış. Dilbilgisi ve yazma yalnız Dil Yolu'nda. */
  function kendiBitti(x) { var d = DY.durum(); return x.tur === "kontrol" ? !!(d.kontrol[x.birim] && d.kontrol[x.birim].gecti) : !!(d.ders[x.id] && d.ders[x.id].t); }
  function disKaynak(x) {
    var o = DY.ortak && DY.ortak[x.birim]; if (!o || !global.DHIlerleme || !global.DHIlerleme.acik()) return "";
    if (x.tur === "kalip" && x.ders) { var y = (o.dersler || [])[x.ders - 1]; return y && y.bitti ? (y.k || "?") : ""; }
    if (x.tur === "sohbet" || x.tur === "konusma" || x.tur === "kontrol") { var e = o.turler && o.turler[x.tur]; return e && e.t && e.k && e.k !== "dilyolu" ? e.k : ""; }
    return "";
  }
  function dersBittiMi(x) { return kendiBitti(x) || !!disKaynak(x); }
  var KAYNAK_YAZI = { konuskan: "Konuşkan'da yapıldı", cumle: "cümleleri çalışıldı", dilyolu: "" };
  function kaynakYazi(x) { if (kendiBitti(x)) return ""; var k = disKaynak(x); if (!k) return ""; return KAYNAK_YAZI[k] != null ? KAYNAK_YAZI[k] : "Dil Harita'da yapıldı"; }

  function ogrenEkrani() {
    if (!mf) return bekle();
    var lv = secSeviye || "A1", birimler = mf.seviyeler[lv] || [];
    var yz = DY.seviyeYuzde(mf, lv), pSev = DY.profilSeviye ? DY.profilSeviye() : null;
    var html = '<div class="dy-sutun"><h1 class="dy-h1">Dil Yolu</h1>' +
      /* 5 Aralık: liste yalnız göz atmak için; "Seviyen" her zaman profildeki seviyedir (üç uygulamada aynı) */
      '<button type="button" class="dy-seviye" id="dySeviyeBtn"><span class="dy-seviye-ikon">☰</span> <b>' + (lv === pSev ? esc(DY.SEVIYE_AD[lv]) + " Seviye " + lv : lv + " dersleri") + "</b> · %" + yz + (lv === pSev ? ' <span class="dy-seviyen">Seviyen</span>' : "") + '<span class="dy-ok">▾</span></button>' +
      (pSev && lv !== pSev ? '<p class="dy-gozat">' + lv + " dersleri" + (DY.SEVIYELER.indexOf(lv) < DY.SEVIYELER.indexOf(pSev) ? " (tekrar)" : "") + ". Seviyen <b>" + pSev + '</b>. <button type="button" class="dy-link" id="dySeviyeDon">' + pSev + " derslerine dön</button></p>" : "") +
      '<div class="dy-seviye-liste" id="dySeviyeListe" hidden>' + DY.SEVIYELER.map(function (s) { var y = DY.seviyeYuzde(mf, s); return '<button type="button" data-lv="' + s + '" class="' + (s === lv ? "on" : "") + '"><b>' + s + "</b><span>" + esc(DY.SEVIYE_AD[s]) + (s === pSev ? ' <span class="dy-seviyen">Seviyen</span>' : "") + '</span><span class="dy-mini-bar"><i style="width:' + y + '%"></i></span><span>%' + y + "</span></button>"; }).join("") + "</div>" +
      '<div class="dy-birimler">' + birimler.map(function (b) { return birimKarti(b); }).join("") + "</div>" + kullaniciBolumleri() + "</div>";
    $("dyAna").innerHTML = html;
    $("dySeviyeBtn").onclick = function () { var l = $("dySeviyeListe"); l.hidden = !l.hidden; };
    if ($("dySeviyeDon")) $("dySeviyeDon").onclick = function () { secSeviye = pSev; try { localStorage.setItem("dh-dilyolu-seviye", secSeviye); } catch (e) {} acikBirim = {}; ilkAc(); ogrenEkrani(); window.scrollTo(0, 0); };
    $("dySeviyeListe").querySelectorAll("[data-lv]").forEach(function (b) { b.onclick = function () { secSeviye = b.getAttribute("data-lv"); try { localStorage.setItem("dh-dilyolu-seviye", secSeviye); } catch (e) {} acikBirim = {}; ilkAc(); ogrenEkrani(); window.scrollTo(0, 0); }; });
    birimler.concat(mf.moduller || [], mf.videolar || []).forEach(function (b) { if (acikBirim[b.ad]) birimIcerik(b); });
    var vd = $("dyVideolar"); if (vd) vd.addEventListener("toggle", function () { try { localStorage.setItem("dh-dilyolu-videolar-acik", vd.open ? "1" : ""); } catch (e) {} });
    $("dyAna").querySelectorAll("[data-birim-ac]").forEach(function (h) {
      h.onclick = function () { var ad = h.getAttribute("data-birim-ac"), b = mf.birimler[ad]; acikBirim[ad] = !acikBirim[ad];
        if (acikBirim[ad]) try { if (global.DHIlerleme) { if (b.kullanici) global.DHIlerleme.aktifYap("", { modul: b.kullanici, kaynak: "dilyolu" }); else global.DHIlerleme.aktifYap(b.ad, { kaynak: "dilyolu" }); } } catch (e) {} var k = h.closest(".dy-birim"); k.classList.toggle("acik", !!acikBirim[ad]); if (acikBirim[ad]) birimIcerik(b); };
    });
    if (hedefDers) {
      var hd = hedefDers; hedefDers = null;
      /* bölüm verisi yüklenince dersler tekil cümlelerle yeniden kurulur: güncel nesneyi bul */
      DY.birimKayitlari(mf.birimler[hd.birim]).catch(function () {}).then(function () { setTimeout(function () { var x = dersBulId(hd.id); if (!x && hd.tur === "kalip") x = mf.birimler[hd.birim].dersler.filter(function (y) { return y.mod === hd.mod && !dersBittiMi(y); })[0]; dersPopover(x || hd, true); }, 150); });
    }
  }
  /* Modüllerim + Videolarım (dh-modul.js); konulu modüller kendi birimlerinin içinde */
  function kullaniciBolumleri() {
    var m = mf.moduller || [], v = mf.videolar || [], h = "";
    if (m.length) h += '<h2 class="dy-h2 dy-kul-bas">Modüllerim <span class="dy-silik">· ' + m.length + "</span></h2><p class=\"dy-silik kucuk\">Dil Harita'da oluşturduğun modüller. Yeni modül burada kendiliğinden görünür.</p><div class=\"dy-birimler\">" + m.map(birimKarti).join("") + "</div>";
    if (v.length) { var acik = false; try { acik = localStorage.getItem("dh-dilyolu-videolar-acik") === "1"; } catch (e) {}
      h += '<details class="dy-videolar" id="dyVideolar"' + (acik ? " open" : "") + '><summary><h2 class="dy-h2">Videolarım <span class="dy-silik">· ' + v.length + ' video modülü</span></h2><span class="dy-ok">▾</span></summary><div class="dy-birimler">' + v.map(birimKarti).join("") + "</div></details>"; }
    return h;
  }
  function birimKarti(b) {
    var y = DY.birimYuzde(b), acik = !!acikBirim[b.ad];
    return '<section class="dy-birim' + (acik ? " acik" : "") + (y === 100 ? " bitti" : "") + '" data-birim="' + esc(b.ad) + '">' +
      '<header class="dy-birim-bas" data-birim-ac="' + esc(b.ad) + '"><div><h2>' + (b.kullanici ? "" : "Bölüm " + b.no + ": ") + esc(b.tr || b.en) + (y === 100 ? ' <span class="dy-yesil-tik">' + TIK + "</span>" : "") + '</h2><p class="dy-birim-en">' + esc(b.en) + " · " + (DY.ortak && DY.ortak[b.ad] ? DY.ortak[b.ad].cumle.toplam : b.ids.length) + ' cümle</p></div><span class="dy-ok">▾</span></header>' +
      '<div class="dy-ilerleme"><i style="width:' + y + '%"></i><span>%' + y + "</span></div>" + ortakSatir(b) +
      '<div class="dy-dersler" data-dersler="' + esc(b.ad) + '"></div></section>';
  }
  /* ortak ilerleme ayrıntısı: cümle bilgisi + hangi türler hangi uygulamada yapıldı */
  var KAYNAK_AD = { dilyolu: "Dil Yolu", konuskan: "Konuşkan" };
  function ortakSatir(b) {
    var o = DY.ortak && DY.ortak[b.ad]; if (!o || !global.DHIlerleme) return "";
    var dis = [];
    o.yapilan.forEach(function (t) { var k = (o.turler[t] || {}).k || ""; if (k && k !== "dilyolu") dis.push(global.DHIlerleme.TUR_AD[t].split(" /")[0].toLowerCase() + " (" + (KAYNAK_AD[k] || "Dil Harita") + ")"); });
    return '<p class="dy-ortak" title="Ortak ilerleme: cümle bilgisi %60 + çalışma türleri %40 (Dil Harita, Dil Yolu ve Konuşkan birlikte)">Cümleler ' + o.cumle.ogrenilen + "/" + o.cumle.toplam + " öğrenildi" +
      (o.cumle.goruldu ? " (+" + o.cumle.goruldu + " görüldü)" : "") + " · Çalışma türleri " + o.yapilan.length + "/" + global.DHIlerleme.TURLER.length +
      (dis.length ? '<span class="dy-ortak-dis"> · başka yerde: ' + esc(dis.join(", ")) + "</span>" : "") + "</p>";
  }
  function birimIcerik(b) {
    var kap = document.querySelector('[data-dersler="' + CSS.escape(b.ad) + '"]'); if (!kap) return;
    var ciz = function () {
      var sira = siradakiDers(b), d = DY.durum();
      kap.innerHTML = b.dersler.map(function (x) {
        var bitti = dersBittiMi(x), t = TUR[x.tur], sonraki = sira && sira.id === x.id;
        var ek = "";
        if (x.tur === "kontrol" && d.kontrol[b.ad]) {
          var k = d.kontrol[b.ad];
          ek = '<div class="dy-kontrol-sonuc"><b>' + (k.gecti ? "Geçtin!" : "Henüz geçmedin") + "</b> Son denemende " + k.dogru + "/" + k.toplam + " puan aldın" + (k.gecti ? "." : " (geçmek için %70).") +
            '<div class="dy-satir"><button type="button" class="dy-btn kucuk ikincil" data-basla="' + esc(x.id) + '">Teste yeniden gir</button>' + (k.gecti ? '<button type="button" class="dy-btn kucuk ikincil" data-belge="' + esc(b.ad) + '">Belgeyi yazdır</button>' : "") + "</div></div>";
        }
        return '<div class="dy-ders' + (bitti ? " bitti" : "") + (sonraki ? " sonraki" : "") + '" data-ders="' + esc(x.id) + '">' +
          '<button type="button" class="dy-ders-daire r-' + t.renk + '" data-pop="' + esc(x.id) + '" aria-label="' + esc(x.baslik) + '">' + t.ikon + (bitti ? '<span class="dy-ders-tik">' + TIK + "</span>" : "") + "</button>" +
          '<div class="dy-ders-yazi" data-pop="' + esc(x.id) + '">' + (t.etiket ? '<span class="dy-etiket e-' + t.renk + '">' + t.etiket + "</span>" : "") +
          "<b>" + esc(x.baslik) + "</b><span>" + esc(x.konu ? x.alt + " · " + x.konu : x.alt) + "</span>" + (kaynakYazi(x) ? '<span class="dy-dis-tik">✓ ' + esc(kaynakYazi(x)) + "</span>" : "") + ek + "</div></div>";
      }).join("");
      kap.querySelectorAll("[data-pop]").forEach(function (el) { el.onclick = function () { dersPopover(dersBulId(el.getAttribute("data-pop"))); }; });
      kap.querySelectorAll("[data-basla]").forEach(function (el) { el.onclick = function (e) { e.stopPropagation(); dersBaslat(dersBulId(el.getAttribute("data-basla"))); }; });
      kap.querySelectorAll("[data-belge]").forEach(function (el) { el.onclick = function (e) { e.stopPropagation(); belgeYazdir(mf.birimler[el.getAttribute("data-belge")]); }; });
    };
    ciz();
    DY.birimKayitlari(b).then(ciz).catch(function () { bildir("Bölüm verisi yüklenemedi. İnternet bağlantını kontrol et."); });
  }
  function dersBulId(id) { var ad = String(id).split("|")[0], b = mf.birimler[ad]; if (!b) return null; for (var i = 0; i < b.dersler.length; i++) if (b.dersler[i].id === id) return b.dersler[i]; return null; }

  var ACIKLAMA = {
    gramer: "Önce örneklerle karşılaş, sonra kısa kuralı gör ve hemen kullan.",
    kalip: "Yeni kalıpları resim ve sesle öğren, bağlamda anla, sonra hatırla.",
    konusma: "Cümleleri dinle ve sesli söyle; anlaşılma puanını anında gör.",
    sohbet: "Deniz'le bu bölümün yapısını kullanarak kısa bir sohbet et, sonunda düzeltmeleri gör.",
    yazma: "Bu bölümün yapısıyla birkaç cümle yaz; yapay zekâ düzeltsin, hatalar defterine düşsün.",
    kontrol: "10 soruluk karışık test. Geçmek için %70."
  };
  function dersPopover(x, otomatik) {
    if (!x) return;
    document.querySelectorAll(".dy-pop").forEach(function (p) { p.remove(); });
    var satir = document.querySelector('[data-ders="' + CSS.escape(x.id) + '"]'); if (!satir) return;
    var bitti = dersBittiMi(x), t = TUR[x.tur];
    var p = document.createElement("div"); p.className = "dy-pop";
    p.innerHTML = '<div class="dy-pop-ust"><span>' + t.ikon + " " + (t.etiket || (x.tur === "kalip" ? "KALIPLAR" : "KONTROL NOKTASI")) + "</span><span>" + x.sure + ' DK</span></div><h3>' + esc(x.baslik) + "</h3><p>" + esc(ACIKLAMA[x.tur] || x.alt) + '</p><button type="button" class="dy-btn beyaz">' + (bitti ? "Tekrar et" : "Haydi başlayalım!") + "</button>";
    satir.appendChild(p);
    p.querySelector("button").onclick = function () { p.remove(); dersBaslat(x); };
    setTimeout(function () { document.addEventListener("click", function kap(e) { if (!p.contains(e.target) && !e.target.closest("[data-pop]")) { p.remove(); document.removeEventListener("click", kap); } }); }, 0);
    if (otomatik) satir.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ================= DERS BAŞLAT ================= */
  function dersBaslat(x) {
    if (!x) return;
    var b = mf.birimler[x.birim];
    if (x.tur === "sohbet") return sohbetEkrani(b, x);
    if (x.tur === "yazma") return yazmaEkrani(b, x);
    bildir("Ders hazırlanıyor…");
    DY.birimKayitlari(b).then(function (k) {
      x = dersBulId(x.id) || x;
      if (x.kullanici && !b.kullanici) k = DY.kullaniciKayit(x.kullanici);   /* birimin içindeki "Kendi modülün" dersi */
      var kur, beceri, ayar = {};
      if (x.tur === "kalip") { kur = DY.kur.kalip(x, k); beceri = "kelime"; if (x.mod) DY.modulZiyaret(x.mod); }
      else if (x.tur === "gramer") { kur = DY.kur.gramer(x, b, k); beceri = "dilbilgisi"; }
      else if (x.tur === "konusma") { kur = DY.kur.konusma(b, k); beceri = "konusma"; ayar.listeGoster = false; ayar.tekrarla = false; }
      else if (x.tur === "kontrol") { kur = DY.kur.kontrol(b, k); beceri = "dilbilgisi"; ayar = { gecme: 70, yildiz: true, tekrarla: false, listeGoster: false, altBaslik: function (s, g) { return g ? "Kontrol noktasını geçtin: " + s.dogru + "/" + s.toplam : s.dogru + "/" + s.toplam + " — geçmek için %70 gerekiyor. Dersleri tekrar edip yeniden dene."; } }; }
      if (!kur || !kur.adimlar.length) { bildir("Bu ders için yeterli veri yok."); return; }
      resimOnYukle(kur.cumleler);
      return DY.oyna(Object.assign({ baslik: x.baslik, adimlar: kur.adimlar, cumleler: kur.cumleler, beceri: beceri }, ayar)).then(function (sonuc) {
        if (!sonuc) return;
        dersSonu(x, b, sonuc);
      });
    }).catch(function (e) { console.error(e); bildir("Ders açılamadı: " + (e && e.message || e)); });
  }
  function resimOnYukle(liste) { (liste || []).slice(0, 8).forEach(function (s) { DY.resim(s); }); }

  function dersSonu(x, b, sonuc) {
    var d = DY.durum();
    if (x.tur === "kontrol") {
      var k = d.kontrol[b.ad] || {}, gecti = sonuc.skor >= 70;
      d.kontrol[b.ad] = { t: Date.now(), son: sonuc.skor, best: Math.max(k.best || 0, sonuc.skor), dogru: sonuc.dogru, toplam: sonuc.toplam, n: (k.n || 0) + 1, gecti: !!(k.gecti || gecti) };
      DY.kaydet(d);
      if (gecti) { DY.ekranBitti(false); try { if (global.DHIlerleme) { if (b.kullanici) global.DHIlerleme.isle(null, "kontrol", { skor: sonuc.skor, kaynak: "dilyolu", modul: b.kullanici }); else global.DHIlerleme.isle(b.ad, "kontrol", { skor: sonuc.skor, kaynak: "dilyolu" }); } } catch (e) {} }
    } else {
      DY.dersKaydet(x.id, sonuc.skor);
    }
    /* tekrar kartları: ilk denemede doğru → İyi, bir hata → Zor, daha çok → Bilemedim */
    if (x.tur === "kalip" || x.tur === "gramer" || x.tur === "konusma") {
      var p = Promise.resolve();
      sonuc.cumleler.forEach(function (c) { p = p.then(function () { return DY.kartNotla(c.s.id, c.hata === 0 ? 3 : c.hata === 1 ? 2 : 1); }); });
      p.then(function () { try { if (global.DHCloudSync && global.DHCloudSync.push) global.DHCloudSync.push(); } catch (e) {} });
    }
    /* koç modu: Deniz'in planındaki modül adımı (?mod=) bitti mi? */
    var modIcinde = function (y) { return y.tur === "kalip" && ((y.modlar || [y.mod]).indexOf(urlMod) >= 0); };
    if (urlMod && modIcinde(x)) {
      var hepsi = b.dersler.filter(modIcinde);
      if (hepsi.every(dersBittiMi)) { DY.ekranBitti(false); bildir("Planındaki modül adımı tamamlandı."); }
    }
    ustCiz();
    DY.ortakYenile(true).catch(function () {}).then(function () { if (location.hash === "" || /^#ogren/.test(location.hash)) ogrenEkrani(); });
    serideGunIlk(function () {
      acikBirim[b.ad] = true; ogrenEkrani();
      var s = siradakiDers(b); if (s) setTimeout(function () { dersPopover(s, true); }, 250);
      else { var i = mf.seviyeler[b.seviye].indexOf(b), sb = mf.seviyeler[b.seviye][i + 1]; if (sb) { acikBirim[sb.ad] = true; ogrenEkrani(); var ss = siradakiDers(sb); if (ss) setTimeout(function () { dersPopover(ss, true); }, 300); } }
    });
  }
  function serideGunIlk(devam) {
    var k = "dh-dilyolu-seri-gun", bug = DY.bugun(), eski = null; try { eski = localStorage.getItem(k); } catch (e) {}
    if (eski !== bug && global.DHStreak && global.DHStreak.show) { try { localStorage.setItem(k, bug); } catch (e) {} try { global.DHStreak.show({ onContinue: devam }); return; } catch (e) {} }
    devam();
  }

  function belgeYazdir(b) {
    var k = DY.durum().kontrol[b.ad]; if (!k) return;
    var w = window.open("", "_blank"); if (!w) { bildir("Açılır pencereye izin ver."); return; }
    var ad = DY.ad() || "Dil Harita öğrencisi", tarih = new Date(k.t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
    w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Dil Yolu belgesi</title><style>@page{size:A4 landscape;margin:16mm}body{font-family:Georgia,serif;color:#16302a;text-align:center;border:6px double #0F7A5A;padding:40px 30px;margin:0}h1{font-size:34px;margin:6px 0;color:#0B5C43}h2{font-size:26px;margin:18px 0 6px}p{font-size:16px;margin:6px 0}.k{font-family:Arial,sans-serif;font-size:13px;color:#5A646D;margin-top:28px}</style></head><body>' +
      '<p class="k">DİL HARİTA · DİL YOLU</p><h1>Başarı Belgesi</h1><p>Bu belge</p><h2>' + esc(ad) + '</h2><p><b>' + esc(b.seviye + " · Bölüm " + b.no + ": " + (b.tr || b.en)) + "</b> kontrol noktasını</p><p>" + k.dogru + "/" + k.toplam + " (%" + k.son + ") puanla geçtiğini gösterir.</p><p class=\"k\">" + esc(tarih) + "</p><script>setTimeout(function(){print()},300)<\/script></body></html>");
    w.document.close();
  }

  /* ================= TEKRAR ================= */
  function tekrarEkrani(sekme) {
    if (!mf) return bekle();
    $("dyAna").innerHTML = '<div class="dy-sutun genis"><div class="dy-sekmeler"><a href="#tekrar/dilbilgisi" class="' + (sekme === "dilbilgisi" ? "on" : "") + '">Dil Bilgisi</a><a href="#tekrar/cumle" class="' + (sekme !== "dilbilgisi" ? "on" : "") + '">Cümle Bilgisi</a><a href="#" data-not-defteri>Notlarım</a></div><div id="dyTekrar"><div class="dy-bekle"><span class="dy-donen"></span></div></div></div>';
    if (sekme === "dilbilgisi") dilbilgisiEkrani(); else cumleEkrani();
  }

  var DURUM_AD = { pratik: "Pratik gerekiyor", gelisiyor: "Gelişiyor", iyi: "İyi", ogrenildi: "Öğrenildi", yok: "Henüz öğrenilmedi" };
  function birimDurum(b, kartlar, hataSay) {
    var n = 0, r = 0, ogr = 0;
    b.ids.forEach(function (id) { var k = kartlar[id]; if (k) { n++; r += DY.olasilik(k); if ((k.rep || 0) >= 2) ogr++; } });
    if (!n) return { durum: "yok", n: 0 };
    var ort = r / n, h = hataSay[b.ad] || 0, kapsama = n / b.ids.length;
    var drm = (ort < 0.6 || h >= 3) ? "pratik" : (kapsama >= 0.9 && ogr / b.ids.length >= 0.9 && ort >= 0.85) ? "ogrenildi" : ort >= 0.8 ? "iyi" : "gelisiyor";
    return { durum: drm, n: n, ort: ort, hata: h };
  }
  function hataSayilari() {
    if (!global.LearningErrorDB || !global.LearningErrorDB.all) return Promise.resolve({});
    return Promise.resolve(global.LearningErrorDB.all()).then(function (arr) {
      var o = {}, sinir = Date.now() - 30 * 864e5;
      (arr || []).forEach(function (r) { if (!r) return; var t = Date.parse(r.updatedAt || r.createdAt || "") || 0; if (t < sinir) return; var b = r.module ? DY.birimAdi(r.module) : (r.sentenceId && mf.idBirim[r.sentenceId] ? mf.idBirim[r.sentenceId].ad : ""); if (b) o[b] = (o[b] || 0) + 1; });
      return o;
    }).catch(function () { return {}; });
  }

  function dilbilgisiEkrani() {
    Promise.all([DY.kartlar(true), hataSayilari()]).then(function (a) {
      var kartlar = a[0], hs = a[1], say = { pratik: 0, gelisiyor: 0, iyi: 0, ogrenildi: 0, yok: 0 }, gruplar = {}, en = null;
      mf.sira.forEach(function (b) {
        var d = birimDurum(b, kartlar, hs); b._d = d; say[d.durum]++;
        (gruplar[b.kategori.id] = gruplar[b.kategori.id] || []).push(b);
        if (d.durum !== "yok" && (!en || (d.durum === "pratik" && en._d.durum !== "pratik") || (d.ort < en._d.ort && (d.durum === "pratik") === (en._d.durum === "pratik")))) en = b;
      });
      var ogrenilen = mf.sira.length - say.yok;
      var renk = { pratik: "#E07A6B", gelisiyor: "#F2C14E", iyi: "#7FB2E5", ogrenildi: "#3DBE8B" };
      var dilim = ["pratik", "gelisiyor", "iyi", "ogrenildi"], top = dilim.reduce(function (x, k) { return x + say[k]; }, 0) || 1, ac = 0;
      var halka = '<svg viewBox="0 0 42 42" class="dy-halka-grafik"><circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--dh-yuzey-2)" stroke-width="6"/>' + dilim.map(function (k) { var p = say[k] / top * 100, s = '<circle cx="21" cy="21" r="15.9" fill="none" stroke="' + renk[k] + '" stroke-width="6" stroke-dasharray="' + p + " " + (100 - p) + '" stroke-dashoffset="' + (25 - ac) + '"/>'; ac += p; return s; }).join("") + "</svg>";
      var html = '<div class="dy-kart dy-ozet"><div class="dy-ozet-bas"><h2>Dil bilgisi özetin</h2><button type="button" class="dy-link" id="dyNasil">Dil bilgisi haritası nasıl çalışır?</button></div>' +
        '<div class="dy-ozet-ic"><div class="dy-kart ic"><b class="dy-buyuk-sayi">' + ogrenilen + '</b><p>Çalışılan konu <span class="dy-silik">/ ' + mf.sira.length + '</span></p><p class="dy-silik">Her gün kısa bir dil bilgisi pratiği, en zayıf konunu güçlendirir.</p>' +
        (en ? '<button type="button" class="dy-btn birincil" id="dyPratik">Şimdi pratik yap</button><p class="dy-silik kucuk">Sıradaki: ' + esc(en.tr || en.en) + " (" + en.seviye + ")</p>" : '<p class="dy-silik">Henüz çalışılmış konu yok. Öğren sekmesinden bir derse başla.</p>') + "</div>" +
        '<div class="dy-kart ic"><h3>Konu hâkimiyeti</h3><div class="dy-halka-satir">' + halka + '<ul class="dy-lejant">' + dilim.map(function (k) { return '<li><i style="background:' + renk[k] + '"></i>' + DURUM_AD[k] + " <b>" + say[k] + "</b></li>"; }).join("") + '<li><i style="background:var(--dh-yuzey-2)"></i>Henüz öğrenilmedi <b>' + say.yok + "</b></li></ul></div></div></div></div>" +
        '<div class="dy-kart"><div class="dy-ozet-bas"><h2>Tüm kategoriler</h2><span class="dy-silik">Kategoriler: ' + Object.keys(gruplar).length + "</span></div>" +
        DY.KATEGORILER.filter(function (k) { return gruplar[k.id]; }).map(function (k) {
          var list = gruplar[k.id];
          return '<details class="dy-kategori"><summary><b>' + esc(k.ad) + '</b><span class="dy-silik">' + list.length + " konu</span></summary>" + list.map(function (b) {
            var d = b._d;
            return '<button type="button" class="dy-konu" data-konu="' + esc(b.ad) + '"><span class="dy-sev-etiket">' + b.seviye + '</span><span class="dy-konu-ad"><b>' + esc(b.tr || b.en) + "</b><small>" + esc(b.en) + '</small></span><span class="dy-durum d-' + d.durum + '">' + DURUM_AD[d.durum] + "</span></button>";
          }).join("") + "</details>";
        }).join("") + "</div>";
      $("dyTekrar").innerHTML = html;
      $("dyNasil").onclick = function () { DY.pencere("<h3>Dil bilgisi haritası</h3><p>Her konu Dil Harita müfredatındaki bir bölümdür. Durumu uygulama hesaplar: o bölümdeki cümlelerin tekrar kartlarındaki hatırlama olasılığı (FSRS) ve son 30 gündeki hataların.</p><p><b>Pratik gerekiyor:</b> ortalama hatırlama %60'ın altında ya da 3+ hata · <b>Gelişiyor</b> · <b>İyi:</b> %80+ · <b>Öğrenildi:</b> cümlelerin %90'ı öğrenildi ve hatırlama %85+.</p>"); };
      if ($("dyPratik")) $("dyPratik").onclick = function () { gramerPratik(en, kartlar); };
      $("dyTekrar").querySelectorAll("[data-konu]").forEach(function (el) { el.onclick = function () { konuPenceresi(mf.birimler[el.getAttribute("data-konu")], kartlar); }; });
    });
  }
  function konuPenceresi(b, kartlar) {
    var d = b._d || {}, p = DY.pencere('<h3>' + esc(b.tr || b.en) + '</h3><p class="dy-silik">' + esc(b.seviye + " · Bölüm " + b.no + " · " + b.en) + '</p><p>Durum: <b>' + DURUM_AD[d.durum || "yok"] + "</b>" + (d.n ? " · " + d.n + "/" + b.ids.length + " cümle çalışıldı · ortalama hatırlama %" + Math.round((d.ort || 0) * 100) : "") + (d.hata ? " · son 30 günde " + d.hata + " hata" : "") + "</p>", [
      { yazi: "Pratik yap", birincil: true, fn: function () { gramerPratik(b, kartlar); } },
      { yazi: "Bölüme git", fn: function () { secSeviye = b.seviye; acikBirim = {}; acikBirim[b.ad] = true; location.hash = "#ogren"; setTimeout(function () { var s = siradakiDers(b); if (s) dersPopover(s, true); }, 400); } }
    ]);
  }
  function gramerPratik(b, kartlar) {
    bildir("Pratik hazırlanıyor…");
    DY.birimKayitlari(b).then(function (k) {
      /* en zayıf ve hiç görülmemiş cümleler önce */
      var sira = k.hepsi.slice().sort(function (x, y) { return DY.olasilik(kartlar[x.id]) - DY.olasilik(kartlar[y.id]); });
      var kur = DY.kur.gramer({ id: b.ad + "|p" }, b, k, sira.slice(0, 24));
      return DY.oyna({ baslik: "Dil bilgisi pratiği", adimlar: kur.adimlar, cumleler: kur.cumleler, beceri: "dilbilgisi" }).then(function (s) {
        if (!s) return;
        var p = Promise.resolve(); s.cumleler.forEach(function (c) { p = p.then(function () { return DY.kartNotla(c.s.id, c.hata ? 1 : 3); }); });
        p.then(function () { if (location.hash.indexOf("#tekrar") === 0) rota(); });
      });
    });
  }

  var cumleSuzgec = "hepsi", cumleSeviye = "", cumleSayfa = 1;
  function cumleEkrani() {
    DY.kartlar(true).then(function (kartlar) {
      var ids = Object.keys(kartlar).filter(function (id) { return mf.idBirim[id]; });
      var kova = { 1: [], 2: [], 3: [] };
      ids.forEach(function (id) { kova[DY.gucSeviyesi(kartlar[id]) || 1].push(id); });
      var yerimi = Object.keys(DY.durum().yerimi);
      function kutu(n, ad, sinif, sayi, top) { var y = top ? Math.round(sayi / top * 100) : 0; return '<button type="button" class="dy-kova ' + sinif + (cumleSuzgec === n ? " on" : "") + '" data-kova="' + n + '"><span class="dy-kova-dolu"><i style="height:' + Math.max(6, y) + '%"></i></span><span><b>' + sayi + "</b>" + ad + "</span></button>"; }
      var top = ids.length;
      var html = '<div class="dy-kart dy-ozet"><h2>Cümle dağarcığın</h2><p class="dy-silik">Dil Harita\'nın bütün ekranlarında çalıştığın ' + top + " cümle. Güç, FSRS tekrar kartındaki bugünkü hatırlama olasılığından hesaplanır.</p>" +
        '<div class="dy-kovalar">' + kutu("1", "İyi bilmediğin", "k1", kova[1].length, top) + kutu("2", "Orta düzey", "k2", kova[2].length, top) + kutu("3", "İyi bildiğin", "k3", kova[3].length, top) + "</div></div>" +
        '<div class="dy-kart"><div class="dy-suzgec"><label>Süzgeç <select id="dySuz"><option value="hepsi">Tümü (' + top + ')</option><option value="1">İyi bilmediğin (' + kova[1].length + ')</option><option value="2">Orta düzey (' + kova[2].length + ')</option><option value="3">İyi bildiğin (' + kova[3].length + ')</option><option value="yerimi">Kaydettiklerin (' + yerimi.length + ")</option></select></label>" +
        '<label>Seviye <select id="dySev"><option value="">Hepsi</option>' + DY.SEVIYELER.map(function (s) { return '<option value="' + s + '"' + (cumleSeviye === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></label>" +
        '<button type="button" class="dy-btn birincil" id="dyGozden">Şimdi gözden geçir</button></div><div id="dyCumleListe"><div class="dy-bekle"><span class="dy-donen"></span></div></div></div>';
      $("dyTekrar").innerHTML = html;
      $("dySuz").value = cumleSuzgec;
      $("dySuz").onchange = function () { cumleSuzgec = this.value; cumleSayfa = 1; cumleEkrani(); };
      $("dySev").onchange = function () { cumleSeviye = this.value; cumleSayfa = 1; cumleEkrani(); };
      $("dyTekrar").querySelectorAll("[data-kova]").forEach(function (b) { b.onclick = function () { cumleSuzgec = cumleSuzgec === b.getAttribute("data-kova") ? "hepsi" : b.getAttribute("data-kova"); cumleSayfa = 1; cumleEkrani(); }; });
      var liste = cumleSuzgec === "hepsi" ? ids : cumleSuzgec === "yerimi" ? yerimi.filter(function (id) { return mf.idBirim[id]; }) : kova[cumleSuzgec] || [];
      if (cumleSeviye) liste = liste.filter(function (id) { return mf.idBirim[id] && mf.idBirim[id].seviye === cumleSeviye; });
      liste.sort(function (a, b) { return DY.olasilik(kartlar[a]) - DY.olasilik(kartlar[b]); });
      $("dyGozden").onclick = function () { gozdenGecir(liste.length ? liste : ids, kartlar); };
      var goster = liste.slice(0, cumleSayfa * 40);
      if (!global.DHSent) { $("dyCumleListe").innerHTML = '<p class="dy-silik">Cümle verisi yüklenemedi.</p>'; return; }
      global.DHSent.byIds(goster).then(function (byId) {
        if (!goster.length) { $("dyCumleListe").innerHTML = '<p class="dy-bos-yazi">' + (cumleSuzgec === "yerimi" ? "Henüz kaydettiğin cümle yok. Ders sırasında 🔖 ile kaydedebilirsin." : "Bu süzgeçte cümle yok.") + "</p>"; return; }
        var yr = DY.durum().yerimi;
        $("dyCumleListe").innerHTML = '<div class="dy-cumle-bas"><span>İngilizce</span><span>Türkçe</span><span>Bilme derecen</span></div>' + goster.map(function (id) {
          var s = byId[id]; if (!s) return "";
          var g = DY.gucSeviyesi(kartlar[id]), ad = ["", "İyi bilmediğin", "Orta düzey", "İyi bildiğin"][g || 1];
          return '<details class="dy-cumle"><summary><button type="button" class="oy-mini-ses" data-ses-b="' + esc(s.en) + '" aria-label="Dinle">' + IK.ses + '</button><span class="dy-cumle-en">' + esc(s.en) + '</span><span class="dy-cumle-tr">' + esc(s.tr) + '</span><span class="dy-guc-yer"><i class="dy-guc g' + (g || 1) + '"><u></u><u></u><u></u></i>' + ad + '</span><button type="button" class="dy-yildiz' + (yr[id] ? " on" : "") + '" data-yildiz="' + esc(id) + '" aria-label="Kaydet">★</button></summary>' +
            '<div class="dy-cumle-ek">' + (s.pattern && s.pattern !== "-" ? '<span class="oy-cip">' + esc(s.pattern) + "</span>" : "") + (s.aiExplain ? "<p>" + esc(s.aiExplain) + "</p>" : "") + (s.commonMistake && s.commonMistake !== "-" ? '<p class="dy-silik">Sık hata: ' + esc(s.commonMistake) + "</p>" : "") + '<p class="dy-silik kucuk">' + esc(s.module || "") + " · son tekrar " + (kartlar[id].last ? new Date(kartlar[id].last).toLocaleDateString("tr-TR") : "—") + "</p></div></details>";
        }).join("") + (liste.length > goster.length ? '<button type="button" class="dy-btn ikincil tam" id="dyDaha">Daha fazla göster (' + (liste.length - goster.length) + ")</button>" : "");
        DY.baglaSes($("dyCumleListe"));
        $("dyCumleListe").querySelectorAll("[data-ses-b]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); }); });
        $("dyCumleListe").querySelectorAll("[data-yildiz]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); var d = DY.durum(), id = b.getAttribute("data-yildiz"); if (d.yerimi[id]) delete d.yerimi[id]; else d.yerimi[id] = Date.now(); DY.kaydet(d); b.classList.toggle("on"); }; });
        if ($("dyDaha")) $("dyDaha").onclick = function () { cumleSayfa++; cumleEkrani(); };
      });
    });
  }
  function gozdenGecir(ids, kartlar) {
    var sec = ids.slice().sort(function (a, b) { return DY.olasilik(kartlar[a]) - DY.olasilik(kartlar[b]); }).slice(0, 8);
    if (!sec.length) { bildir("Gözden geçirilecek cümle yok."); return; }
    global.DHSent.byIds(sec).then(function (byId) {
      var liste = sec.map(function (id) { return byId[id]; }).filter(Boolean);
      var kur = DY.kur.tekrar(liste); resimOnYukle(liste);
      return DY.oyna({ baslik: "Gözden geçir", adimlar: kur.adimlar, cumleler: kur.cumleler, beceri: "yazma" }).then(function (s) {
        if (!s) return;
        var p = Promise.resolve(); s.cumleler.forEach(function (c) { p = p.then(function () { return DY.kartNotla(c.s.id, c.hata ? 1 : 3); }); });
        p.then(function () { rota(); });
      });
    });
  }

  /* ================= KONUŞ ================= */
  function konusEkrani() {
    if (!mf) return bekle();
    var lv = secSeviye || "A1", b0 = null;
    (mf.seviyeler[lv] || []).some(function (b) { if (siradakiDers(b)) { b0 = b; return true; } return false; });
    var adaylar = (mf.seviyeler[lv] || []).slice(Math.max(0, (mf.seviyeler[lv] || []).indexOf(b0)), (mf.seviyeler[lv] || []).indexOf(b0) + 6);
    var kart = function (x, b) { var t = TUR[x.tur]; return '<button type="button" class="dy-konus-kart r-' + t.renk + '" data-ders-b="' + esc(x.id) + '"><span class="dy-konus-ikon">' + t.ikon + '</span><b>' + esc(b.tr || b.en) + '</b><span class="dy-etiket e-' + t.renk + '">' + t.etiket + "</span><small>" + b.seviye + " · Bölüm " + b.no + (dersBittiMi(x) ? " · ✓" : "") + "</small></button>"; };
    $("dyAna").innerHTML = '<div class="dy-sutun genis"><h1 class="dy-h1">Konuş</h1>' +
      '<div class="dy-kart"><div class="dy-ozet-bas"><div><h2>Telaffuzunu geliştir</h2><p class="dy-silik">Cümleleri sesli söyle, anında puan al.</p></div></div><div class="dy-konus-izgara">' + adaylar.map(function (b) { return kart(b.dersler.filter(function (x) { return x.tur === "konusma"; })[0], b); }).join("") + "</div></div>" +
      '<div class="dy-kart"><div class="dy-ozet-bas"><div><h2>Akıcı konuş</h2><p class="dy-silik">Deniz\'le bölümün yapısını kullanarak sohbet et.</p></div></div><div class="dy-konus-izgara">' + adaylar.map(function (b) { return kart(b.dersler.filter(function (x) { return x.tur === "sohbet"; })[0], b); }).join("") + "</div></div>" +
      '<div class="dy-kart dy-dis"><a href="./sesdalga.html" class="dy-dis-baglanti"><b>Telaffuz Çalışması</b><span>Ses dalgası, düet ve ağız hareketleriyle ayrıntılı telaffuz (sesdalga)</span></a><a href="./konuskan.html" class="dy-dis-baglanti"><b>Konuşkan</b><span>Deniz\'le serbest sohbet, telefon görüşmesi ve görüntülü ders</span></a></div></div>';
    $("dyAna").querySelectorAll("[data-ders-b]").forEach(function (el) { el.onclick = function () { dersBaslat(dersBulId(el.getAttribute("data-ders-b"))); }; });
  }

  /* ================= TAM EKRAN ÇERÇEVE (sohbet, yazma) ================= */
  function tamEkran(baslik, ici) {
    var kok = $("oynatici"); kok.hidden = false; document.documentElement.classList.add("oy-acik");
    kok.innerHTML = '<div class="oy"><header class="oy-ust"><button type="button" class="oy-kapat" aria-label="Kapat">' + IK.kapat + '</button><div class="oy-ust-baslik">' + esc(baslik) + '</div><span></span></header><main class="oy-govde"><div class="oy-ic genis" id="tamIc">' + ici + '</div></main><footer class="oy-alt" id="tamAlt"></footer></div>';
    var kapat = function () { kok.hidden = true; kok.innerHTML = ""; document.documentElement.classList.remove("oy-acik"); DY.aktifBeceri(null); try { speechSynthesis.cancel(); } catch (e) {} window.removeEventListener("popstate", pop); try { if (history.state && history.state.dyTam) history.back(); } catch (e) {} rota(); };
    var pop = function () { if (window.DHNotDefteri && DHNotDefteri.acik()) { try { history.pushState({ dyTam: 1 }, ""); } catch (e) {} DHNotDefteri.kapat(); return; } kapat(); };
    try { history.pushState({ dyTam: 1 }, ""); } catch (e) {}
    window.addEventListener("popstate", pop);
    kok.querySelector(".oy-kapat").onclick = kapat;
    return { ic: $("tamIc"), alt: $("tamAlt"), kapat: kapat };
  }
  function yzYok(t) { t.ic.innerHTML = '<div class="dy-bos-yazi"><p><b>Yapay zekâ anahtarı bulunamadı.</b></p><p>Bu bölüm Dil Harita\'nın yapay zekâ anahtarlarıyla çalışır (Groq, Gemini…). Menü → API anahtarları bölümünden ekleyebilirsin.</p></div>'; }

  /* ================= DENİZ İLE SOHBET ================= */
  function sohbetEkrani(b, x) {
    DY.aktifBeceri("konusma");
    var t = tamEkran("Deniz ile sohbet · " + (b.tr || b.en), '<div class="dy-sohbet"><div class="dy-sohbet-bilgi" id="sbBilgi"></div><div class="dy-mesajlar" id="sbMesaj"></div></div>');
    if (!DY.yzVar()) return yzYok(t);
    var mesajlar = [], kullaniciSay = 0, HEDEF = 5, sesli = true;
    DY.birimKayitlari(b).then(function (k) {
      var ornek = DY.karistir(k.hepsi, b.ad).slice(0, 4);
      var konu = (ornek.map(function (s) { return s.topic; }).filter(function (x) { return x && x !== "General"; })[0]) || (b.tr || b.en);
      var sistem = "You are Deniz, a warm, encouraging English conversation partner for a Turkish learner at CEFR level " + b.seviye + ". " +
        "Today's unit is \"" + b.en + "\" (" + (b.tr || "") + "). Target structures: " + (b.gramerler || []).slice(0, 4).join("; ") + ". Example sentences: " + ornek.map(function (s) { return s.en; }).join(" | ") + ". " +
        "Run a short, natural role-play about \"" + konu + "\" that makes the learner use the target structures. " + (SEVIYE_REHBER[b.seviye] || "") + " Rules: reply ONLY in English, 1–3 short sentences, always end with one question, do not correct mistakes during the chat (feedback comes at the end), never use markdown. The learner's level matters more than the target structures: never use a structure above " + b.seviye + ".";
      mesajlar.push({ role: "system", content: sistem });
      $("sbBilgi").innerHTML = '<p><b>Görev:</b> ' + esc(b.tr || konu) + " hakkında Deniz'le konuş. Bu bölümün yapısını kullanmaya çalış: <i>" + esc((b.gramerler || []).slice(0, 2).join(", ")) + "</i></p><p class=\"dy-silik\">" + HEDEF + " cevap verdikten sonra düzeltmelerini göreceksin. Türkçe yazarsan Deniz İngilizce devam eder.</p>";
      altCiz();
      yzSoyle("Start the role-play with a friendly greeting and your first question.");
    });
    function balon(kim, metin, ek) {
      var d = document.createElement("div"); d.className = "dy-balon " + kim; d.innerHTML = '<p>' + esc(metin) + "</p>" + (ek || "");
      $("sbMesaj").appendChild(d); d.scrollIntoView({ behavior: "smooth", block: "end" }); return d;
    }
    function yzSoyle(ekTalimat) {
      var yaz = balon("deniz", "…"); yaz.classList.add("yaziyor");
      var m = mesajlar.slice(); if (ekTalimat) m.push({ role: "user", content: ekTalimat });
      DY.yz(m, { max_tokens: 300, fast: true }).then(function (cv) {
        cv = String(cv || "").trim() || "Sorry, could you say that again?";
        mesajlar.push({ role: "assistant", content: cv });
        yaz.classList.remove("yaziyor"); yaz.innerHTML = '<p>' + esc(cv) + '</p><button type="button" class="oy-mini-ses" data-ses-b="' + esc(cv) + '" aria-label="Dinle">' + IK.ses + '</button><button type="button" class="dy-cevir" aria-label="Türkçesini göster">TR</button><p class="dy-cevir-metin" hidden></p>';
        DY.baglaSes(yaz); if (sesli) DY.konus(cv);
        /* 5 Aralık (kullanıcı): sohbette "Türkçeye çevir" düğmesi */
        var cb = yaz.querySelector(".dy-cevir"), ct = yaz.querySelector(".dy-cevir-metin");
        cb.onclick = function () {
          if (ct.textContent) { ct.hidden = !ct.hidden; cb.classList.toggle("acik", !ct.hidden); return; }
          cb.disabled = true; cb.textContent = "…";
          DY.yz([{ role: "system", content: "Translate the user's English text into natural, simple Turkish. Output only the Turkish translation, nothing else." }, { role: "user", content: cv }], { max_tokens: 300, fast: true })
            .then(function (t) { ct.textContent = String(t || "").trim().replace(/^["“]|["”]$/g, ""); ct.hidden = false; cb.classList.add("acik"); })
            .catch(function () { bildir("Çeviri alınamadı. Biraz sonra tekrar dene."); })
            .then(function () { cb.disabled = false; cb.textContent = "TR"; });
        };
      }).catch(function (e) { yaz.classList.remove("yaziyor"); yaz.innerHTML = "<p>Yapay zekâya ulaşılamadı (" + esc(e && (e.message || e.code) || "hata") + "). Biraz sonra tekrar dene.</p>"; });
    }
    function altCiz() {
      t.alt.innerHTML = '<div class="dy-giris"><button type="button" class="dy-ikon-btn" id="sbMik" aria-label="Konuş"' + (DY.dinleVar ? "" : " hidden") + ">" + IK.mik + '</button><textarea id="sbYaz" rows="1" placeholder="İngilizce cevabını yaz…"></textarea><button type="button" class="dy-btn birincil" id="sbGonder">Gönder</button></div><div class="dy-giris-alt"><span id="sbSay">' + kullaniciSay + "/" + HEDEF + '</span><label><input type="checkbox" id="sbSesli" checked> Deniz sesli konuşsun</label><button type="button" class="dy-link" id="sbBitir">Bitir ve değerlendir</button></div>';
      $("sbSesli").onchange = function () { sesli = this.checked; if (!sesli) try { speechSynthesis.cancel(); } catch (e) {} };
      $("sbGonder").onclick = gonder;
      $("sbYaz").onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); gonder(); } };
      $("sbBitir").onclick = degerlendir;
      if ($("sbMik")) $("sbMik").onclick = function () {
        var btn = this; if (btn._dur) { btn._dur(); return; }
        try { speechSynthesis.cancel(); } catch (e) {}
        btn.classList.add("dinliyor");
        DY.dinle({ ara: function (x) { $("sbYaz").value = x; }, dur: function (f) { btn._dur = f; } }).then(function (r) { btn.classList.remove("dinliyor"); btn._dur = null; if (r.metin) { $("sbYaz").value = r.metin; } }).catch(function () { btn.classList.remove("dinliyor"); btn._dur = null; bildir("Mikrofon başlatılamadı."); });
      };
    }
    function gonder() {
      var v = String($("sbYaz").value || "").trim(); if (!v) return;
      $("sbYaz").value = ""; balon("ben", v); mesajlar.push({ role: "user", content: v }); kullaniciSay++;
      $("sbSay").textContent = kullaniciSay + "/" + HEDEF;
      DY.cevap(true, "konusma", { hedef: "", cevap: v });
      if (kullaniciSay >= HEDEF) { degerlendir(); return; }
      yzSoyle();
    }
    function degerlendir() {
      var benim = mesajlar.filter(function (m) { return m.role === "user"; }).map(function (m) { return m.content; });
      if (!benim.length) { bildir("Önce en az bir cevap yaz."); return; }
      t.alt.innerHTML = '<div class="oy-alt-ic"><span class="dy-donen"></span> Deniz konuşmanı değerlendiriyor…</div>';
      var istem = [{ role: "system", content: "You are an English teacher for a Turkish learner (CEFR " + b.seviye + "). Evaluate ONLY the learner's sentences. Return valid JSON only: {\"puan\":0-100,\"ozet\":\"2 sentences in Turkish\",\"iyi\":\"one thing done well, Turkish\",\"duzeltmeler\":[{\"yanlis\":\"learner's sentence\",\"dogru\":\"corrected English sentence\",\"neden\":\"short Turkish explanation\"}]}. Include only real errors (grammar, word choice); max 6. If a sentence is correct, do not list it. Punctuation and capitalisation are NEVER mistakes (the learner often speaks and speech input has none): never list, correct or mention them. Target unit: " + b.en + "." },
        { role: "user", content: "Learner sentences:\n" + benim.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n") }];
      DY.yz(istem, { json: true, max_tokens: 1200 }).then(function (cv) {
        var j = DY.jsonAyikla(cv), dz = Array.isArray(j.duzeltmeler) ? j.duzeltmeler.filter(function (x) { return x && x.yanlis && x.dogru && !yalnizBicim(x.yanlis, x.dogru); }) : [];
        var puan = Math.max(0, Math.min(100, +j.puan || 0));
        dz.forEach(function (x) { DY.hata({ en: x.dogru, tr: "", id: "", module: (b.parcalar[0] || {}).mod || b.ad, level: b.seviye, grammar: (b.gramerler || [])[0] || "", aiExplain: x.neden || "" }, x.yanlis, { source: "dilyolu", mode: "sohbet" }); });
        var d = DY.durum(); d.sohbet[b.ad] = { t: Date.now(), puan: puan, n: (d.sohbet[b.ad] ? d.sohbet[b.ad].n || 0 : 0) + 1 }; DY.kaydet(d);
        DY.dersKaydet(x.id, puan);
        var html = '<div class="dy-degerlendirme"><h3>Değerlendirme · %' + puan + "</h3>" + (j.ozet ? "<p>" + esc(j.ozet) + "</p>" : "") + (j.iyi ? '<p class="dy-iyi">👍 ' + esc(j.iyi) + "</p>" : "") +
          (dz.length ? dz.map(function (x) { return '<div class="dy-duzeltme"><p class="dy-yanlis">' + esc(x.yanlis) + '</p><p class="dy-dogru">' + esc(x.dogru) + '</p><p class="dy-silik">' + esc(x.neden || "") + "</p></div>"; }).join("") + '<p class="dy-silik kucuk">Düzeltmeler hata defterine eklendi.</p>' : "<p>Düzeltilecek hata bulunmadı. Harika!</p>") + "</div>";
        balon("sistem", "").innerHTML = html;
        t.alt.innerHTML = ""; var k = document.createElement("div"); k.className = "oy-alt-ic"; k.innerHTML = '<button type="button" class="dy-btn birincil">Bitir</button>'; t.alt.appendChild(k); k.querySelector("button").onclick = t.kapat;
      }).catch(function (e) { bildir("Değerlendirme alınamadı: " + (e && (e.message || e.code) || "hata")); altCiz(); });
    }
  }

  /* ================= YAZMA GÖREVİ ================= */
  function yazmaEkrani(b, x) {
    DY.aktifBeceri("yazma");
    var t = tamEkran("Yazma görevi · " + (b.tr || b.en), '<div class="dy-yazma" id="ywIc"><div class="dy-bekle"><span class="dy-donen"></span></div></div>');
    if (!DY.yzVar()) return yzYok(t);
    DY.birimKayitlari(b).then(function (k) {
      var ornek = DY.karistir(k.hepsi, b.ad + "y").slice(0, 3);
      var konu = (ornek.map(function (s) { return s.topic; }).filter(function (z) { return z && z !== "General"; })[0]) || "kendi hayatın";
      var gorev = "“" + konu + "” konusunda, bu bölümün yapısını (" + (b.tr || b.en) + ") kullanarak 3–5 cümlelik kısa bir metin yaz.";
      var gecmis = DY.durum().yazma.filter(function (y) { return y.birim === b.ad; }).slice(-3).reverse();
      $("ywIc").innerHTML = '<div class="dy-kart"><h2>Görev</h2><p>' + esc(gorev) + '</p><div class="dy-ornekler"><span class="dy-silik kucuk">ÖRNEK CÜMLELER</span>' + ornek.map(function (s) { return '<p><button type="button" class="oy-mini-ses" data-ses-b="' + esc(s.en) + '">' + IK.ses + "</button> " + esc(s.en) + ' <span class="dy-silik">— ' + esc(s.tr) + "</span></p>"; }).join("") + "</div></div>" +
        '<textarea id="ywMetin" class="dy-metin" rows="7" placeholder="Metnini İngilizce yaz…"></textarea><p class="dy-silik kucuk" id="ywSay">0 kelime</p><div id="ywSonuc"></div>' +
        (gecmis.length ? '<details class="dy-kart"><summary>Önceki yazıların (' + gecmis.length + ")</summary>" + gecmis.map(function (y) { return '<div class="dy-duzeltme"><p class="dy-silik kucuk">' + new Date(y.t).toLocaleDateString("tr-TR") + " · %" + (y.puan || 0) + "</p><p>" + esc(y.metin) + '</p><p class="dy-dogru">' + esc(y.duzeltilmis || "") + "</p></div>"; }).join("") + "</details>" : "");
      DY.baglaSes($("ywIc"));
      $("ywMetin").oninput = function () { var n = DY.kelimeler(this.value).length; $("ywSay").textContent = n + " kelime"; gond.disabled = n < 8; };
      t.alt.innerHTML = '<div class="oy-alt-ic"><button type="button" class="dy-btn birincil oy-devam" id="ywGonder" disabled>Gönder ve düzelt</button></div>';
      var gond = $("ywGonder");
      gond.onclick = function () {
        var metin = String($("ywMetin").value || "").trim(); if (!metin) return;
        gond.disabled = true; gond.textContent = "Düzeltiliyor…";
        var istem = [{ role: "system", content: "You are an English writing teacher for a Turkish learner (CEFR " + b.seviye + "). The task was: write 3–5 sentences about \"" + konu + "\" using \"" + b.en + "\" (" + (b.gramerler || []).slice(0, 3).join("; ") + "). Return valid JSON only: {\"puan\":0-100,\"duzeltilmis\":\"the full corrected text\",\"yorum\":\"2 sentences of feedback in Turkish, mention whether the target structure was used\",\"hedefKullanildi\":true|false,\"hatalar\":[{\"yanlis\":\"original sentence or phrase\",\"dogru\":\"corrected\",\"neden\":\"short Turkish explanation\"}]}. List only real errors, max 8. Punctuation and capitalisation are NEVER mistakes (the learner often speaks and speech input has none): never list, correct or mention them. Keep the learner's punctuation in the corrected text." },
          { role: "user", content: metin }];
        DY.yz(istem, { json: true, max_tokens: 1500 }).then(function (cv) {
          var j = DY.jsonAyikla(cv), hs = Array.isArray(j.hatalar) ? j.hatalar.filter(function (h) { return h && h.yanlis && h.dogru && !yalnizBicim(h.yanlis, h.dogru); }) : [];
          var puan = Math.max(0, Math.min(100, +j.puan || 0));
          hs.forEach(function (h) { DY.hata({ en: h.dogru, tr: "", id: "", module: (b.parcalar[0] || {}).mod || b.ad, level: b.seviye, grammar: (b.gramerler || [])[0] || "", aiExplain: h.neden || "" }, h.yanlis, { source: "dilyolu", mode: "yazma" }); });
          DY.cevap(hs.length === 0, "yazma", { hedef: j.duzeltilmis || "", cevap: metin });
          var d = DY.durum(); d.yazma.push({ t: Date.now(), birim: b.ad, metin: metin, duzeltilmis: j.duzeltilmis || "", puan: puan }); d.yazma = d.yazma.slice(-60); DY.kaydet(d);
          DY.dersKaydet(x.id, puan);
          $("ywSonuc").innerHTML = '<div class="dy-kart dy-degerlendirme"><h3>Sonuç · %' + puan + "</h3>" + (j.yorum ? "<p>" + esc(j.yorum) + "</p>" : "") + (j.duzeltilmis ? '<p class="dy-silik kucuk">DÜZELTİLMİŞ METİN</p><p class="dy-dogru">' + esc(j.duzeltilmis) + "</p>" : "") +
            (hs.length ? hs.map(function (h) { return '<div class="dy-duzeltme"><p class="dy-yanlis">' + esc(h.yanlis) + '</p><p class="dy-dogru">' + esc(h.dogru) + '</p><p class="dy-silik">' + esc(h.neden || "") + "</p></div>"; }).join("") + '<p class="dy-silik kucuk">Hatalar hata defterine eklendi.</p>' : "<p>Hata bulunmadı. Çok iyi!</p>") + "</div>";
          $("ywSonuc").scrollIntoView({ behavior: "smooth" });
          gond.textContent = "Bitir"; gond.disabled = false; gond.onclick = t.kapat;
        }).catch(function (e) { gond.disabled = false; gond.textContent = "Gönder ve düzelt"; bildir("Düzeltme alınamadı: " + (e && (e.message || e.code) || "hata")); });
      };
    });
  }

  /* ================= HAFTALIK HEDEF PANELİ ================= */
  var AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  function ustCiz() {
    var d = DY.durum(), h = DY.haftaOzeti(), oran = Math.min(1, h.toplam / Math.max(1, d.hedef.haftaDk));
    var c = 2 * Math.PI * 9;
    $("dySeri").innerHTML = '<span class="dy-alev">🔥</span><b>' + DY.seri() + "</b>";
    $("dyHalka").innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28"><circle cx="12" cy="12" r="9" fill="none" stroke="var(--dh-cizgi)" stroke-width="3"/><circle cx="12" cy="12" r="9" fill="none" stroke="var(--dh-marka)" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (oran * c) + " " + c + '" transform="rotate(-90 12 12)"/></svg>';
  }
  function panelAc(sekme) {
    var p = $("dyPanel"); if (!p.hidden && !sekme) { p.hidden = true; return; }
    sekme = sekme || "hedef";
    var d = DY.durum(), h = DY.haftaOzeti(), hd = d.hedef;
    var pzt = new Date(); pzt.setDate(pzt.getDate() - h.bugun); var paz = new Date(pzt); paz.setDate(pzt.getDate() + 6);
    var aralik = pzt.getDate() + " " + AYLAR[pzt.getMonth()] + " – " + paz.getDate() + " " + AYLAR[paz.getMonth()];
    var c = 2 * Math.PI * 40, oran = Math.min(1, h.toplam / Math.max(1, hd.haftaDk));
    var gunAd = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    var html = '<div class="dy-panel-ic"><p class="dy-silik kucuk">' + aralik + "</p><h3>Bu hafta</h3>" +
      '<div class="dy-sekmeler kucuk"><button type="button" data-ps="hedef" class="' + (sekme === "hedef" ? "on" : "") + '">Hedef</button><button type="button" data-ps="ilerleme" class="' + (sekme === "ilerleme" ? "on" : "") + '">İlerleme</button></div>';
    if (sekme === "hedef") {
      html += '<div class="dy-hedef-halka"><svg viewBox="0 0 100 100" width="108" height="108"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--dh-yuzey-2)" stroke-width="12"/><circle cx="50" cy="50" r="40" fill="none" stroke="var(--dh-marka)" stroke-width="12" stroke-dasharray="' + (oran * c) + " " + c + '" transform="rotate(-90 50 50)"/></svg><div><b class="dy-buyuk-sayi">' + h.toplam + " / " + hd.haftaDk + "</b><p>dakika (bu hafta)</p></div></div>" +
        '<p class="dy-silik kucuk">GÜNLÜK HEDEF</p><p>' + h.bugunDk + " / " + hd.gunDk + " dakika</p>" +
        '<div class="dy-gunler">' + h.gunler.map(function (g, i) { var ok = g.dk != null && g.dk >= hd.gunDk; return '<span class="' + (ok ? "ok" : "") + (i === h.bugun ? " bugun" : "") + '"><i>' + (ok ? TIK : "") + "</i>" + gunAd[i] + "</span>"; }).join("") + "</div>" +
        '<button type="button" class="dy-btn birincil tam" id="dpSonraki">Sonraki alıştırma</button>' +
        '<div class="dy-hedefim"><div class="dy-ozet-bas"><b>Hedefim</b><button type="button" class="dy-link" id="dpDuzenle">✎ Düzenle</button></div><p><span class="dy-sev-etiket">' + esc(hd.seviye) + "</span> " + esc(DY.SEVIYE_AD[hd.seviye] || "") + " seviye</p><p class=\"dy-silik\">" + new Date(hd.tarih + "T00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + "</p></div>" +
        '<p class="dy-silik kucuk">Dakikalar Dil Harita\'nın bütün ekranlarındaki etkin çalışma süresidir.</p>';
    } else {
      html += mf ? DY.SEVIYELER.map(function (s) { var y = DY.seviyeYuzde(mf, s); return '<div class="dy-sev-ilerleme"><span class="dy-sev-etiket">' + s + "</span><span>" + esc(DY.SEVIYE_AD[s]) + '</span><span class="dy-mini-bar"><i style="width:' + y + '%"></i></span><b>%' + y + "</b></div>"; }).join("") + '<div class="dy-tahmin">' + tahmin() + "</div>" : "";
    }
    html += "</div>";
    p.innerHTML = html; p.hidden = false;
    p.querySelectorAll("[data-ps]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); panelAc(b.getAttribute("data-ps")); }; });
    if ($("dpSonraki")) $("dpSonraki").onclick = function () { p.hidden = true; sonrakiAlistirma(); };
    if ($("dpDuzenle")) $("dpDuzenle").onclick = function () { p.hidden = true; hedefDuzenle(); };
  }
  function tahmin() {
    var d = DY.durum(), hd = d.hedef, tl = Object.keys(d.ders).map(function (k) { return d.ders[k].t || 0; }).filter(Boolean);
    var hedefIdx = DY.SEVIYELER.indexOf(hd.seviye), kalan = 0;
    DY.SEVIYELER.slice(0, hedefIdx + 1).forEach(function (s) { (mf.seviyeler[s] || []).forEach(function (b) { b.dersler.forEach(function (x) { if (!dersBittiMi(x)) kalan++; }); }); });
    var ilk = tl.length ? Math.min.apply(null, tl) : 0, sinir = Date.now() - 28 * 864e5;
    var son4 = tl.filter(function (t) { return t >= sinir; }).length, hafta = Math.max(1, Math.min(4, (Date.now() - ilk) / (7 * 864e5)));
    if (!ilk || Date.now() - ilk < 14 * 864e5 || son4 < 5) return "<b>Tahmin için henüz erken.</b> Birkaç hafta Dil Yolu'nda çalıştıktan sonra burada " + esc(hd.seviye) + " hedefine yetişip yetişmediğin görünecek. Kalan ders: " + kalan + ".";
    var hiz = son4 / hafta, gerekHafta = kalan / Math.max(0.1, hiz), tahminT = new Date(Date.now() + gerekHafta * 7 * 864e5), hedefT = new Date(hd.tarih + "T00:00");
    var gerekenHiz = kalan / Math.max(0.1, (hedefT - Date.now()) / (7 * 864e5));
    return "Son 4 haftada haftada ortalama <b>" + hiz.toFixed(1) + "</b> ders bitirdin. Kalan " + kalan + " dersle bu hızla " + esc(hd.seviye) + " sonu: <b>" + tahminT.toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) + "</b>. " +
      (tahminT <= hedefT ? "Hedef tarihine yetişiyorsun." : "Hedef tarihine yetişmek için haftada yaklaşık <b>" + Math.ceil(gerekenHiz) + "</b> ders gerekiyor.");
  }
  function hedefDuzenle() {
    var hd = DY.durum().hedef;
    var p = DY.pencere('<h3>Hedefim</h3><label class="dy-form">Seviyem <select id="hdSev">' + DY.SEVIYELER.map(function (s) { return '<option value="' + s + '"' + (s === hd.seviye ? " selected" : "") + ">" + s + " · " + DY.SEVIYE_AD[s] + "</option>"; }).join("") + '</select><small class="dy-silik">Dil Harita, Dil Yolu ve Konuşkan bu seviyeden ders verir; üst seviyeye kendiliğinden geçilmez.</small></label><label class="dy-form">Hedef tarih <input type="date" id="hdTar" value="' + esc(hd.tarih) + '"></label><label class="dy-form">Günlük hedef (dakika) <input type="number" id="hdGun" min="5" max="180" value="' + hd.gunDk + '"></label><label class="dy-form">Haftalık hedef (dakika) <input type="number" id="hdHafta" min="10" max="1200" value="' + hd.haftaDk + '"></label>', [
      { yazi: "Kaydet", birincil: true, fn: function () {} }, { yazi: "Vazgeç" }
    ]);
    var kaydetBtn = p.querySelector(".dy-btn.birincil");
    var sev = $("hdSev"), tar = $("hdTar"), gun = $("hdGun"), hafta = $("hdHafta");
    kaydetBtn.onclick = function () {
      var d = DY.durum(), eskiSev = d.hedef.seviye; d.hedef = { seviye: sev.value, tarih: tar.value || hd.tarih, gunDk: Math.max(5, +gun.value || 10), haftaDk: Math.max(10, +hafta.value || 60) }; d.setAt = Date.now(); DY.kaydet(d);
      /* tek seviye: Dil Harita profili + Konuşkan da bu seviyeye geçer */
      if (sev.value !== eskiSev) {
        try { if (global.DHIlerleme && DHIlerleme.seviyeYaz) DHIlerleme.seviyeYaz(sev.value); else if (global.DHProfile && DHProfile.setLevel) DHProfile.setLevel(sev.value); } catch (e) {}
        secSeviye = sev.value; try { localStorage.setItem("dh-dilyolu-seviye", secSeviye); } catch (e) {}
        acikBirim = {}; ilkAc();
      }
      p.remove(); ustCiz(); rota(); bildir(sev.value !== eskiSev ? "Seviyen " + sev.value + " oldu: Dil Harita, Dil Yolu ve Konuşkan bu seviyeden ders verecek." : "Hedefin kaydedildi.");
    };
  }
  function sonrakiAlistirma() {
    if (!mf) return;
    var lv = secSeviye || "A1", hedef = null;
    (mf.seviyeler[lv] || []).some(function (b) { var s = siradakiDers(b); if (s) { hedef = s; return true; } return false; });
    if (!hedef) { bildir("Bu seviyedeki bütün dersleri bitirdin!"); return; }
    acikBirim[hedef.birim] = true; hedefDers = hedef;
    if (location.hash !== "#ogren" && location.hash) location.hash = "#ogren"; else ogrenEkrani();
  }

  /* ================= AÇILIŞ ================= */
  function ilkAc() {
    var lv = secSeviye; var ilk = null;
    (mf.seviyeler[lv] || []).some(function (b) { if (siradakiDers(b)) { ilk = b; return true; } return false; });
    if (ilk) acikBirim[ilk.ad] = true;
  }
  function basla() {
    var q = new URLSearchParams(location.search);
    urlMod = q.get("mod");
    var urlModul = q.get("modul"), urlTur = q.get("tur");
    $("dyHalkaBtn").onclick = function (e) { e.stopPropagation(); panelAc(); };
    document.addEventListener("click", function (e) { var p = $("dyPanel"); if (!p.hidden && !p.contains(e.target) && !e.target.closest("#dyHalkaBtn")) p.hidden = true; });
    window.addEventListener("hashchange", rota);
    /* seviye başka yerde (Konuşkan, bulut) değişirse Öğren başlığındaki "Seviyen" de yenilenir */
    ["dh-seviye-degisti", "dh-cloud-synced"].forEach(function (ev) { window.addEventListener(ev, function () { setTimeout(function () { if (mf && (!location.hash || /^#ogren/.test(location.hash))) ogrenEkrani(); }, 0); }); });
    bekle();
    DY.mufredat().then(function (m) {
      mf = m;
      var hedefBirim = birimBul(urlMod);
      /* üç uygulama düğmesi: ?modul=<Modüllerim id> → o modülün kartı ya da bağlı olduğu birim */
      if (!hedefBirim && urlModul) { hedefBirim = mf.birimler["M:" + urlModul] || null; if (!hedefBirim) mf.sira.some(function (b) { if ((b.kullanicilar || []).indexOf(urlModul) >= 0) { hedefBirim = b; return true; } return false; }); }
      var kayitli = null; try { kayitli = localStorage.getItem("dh-dilyolu-seviye"); } catch (e) {}
      var lvP = global.DHProfile && global.DHProfile.level ? global.DHProfile.level() : null;
      var sonra = function (nm) {
        var nb = hedefBirim || birimBul(nm);
        /* tek seviye: profil seviyesi esas; adresle (?mod=) açıkça istenen birim ya da seviyenin altındaki eksik birim de açılabilir, üstü açılmaz */
        var lvD = DY.profilSeviye ? DY.profilSeviye() : null, sx = DY.SEVIYELER.indexOf(lvD);
        var nbOk = nb && !nb.kullanici && (hedefBirim || sx < 0 || DY.SEVIYELER.indexOf(nb.seviye) <= sx);
        if (nb && !nb.kullanici && !nbOk) nb = null;
        secSeviye = nbOk ? nb.seviye : (lvD || kayitli || lvP || "A1");
        if (DY.SEVIYELER.indexOf(secSeviye) < 0) secSeviye = "B1";
        if (nb) {
          acikBirim[nb.ad] = true;
          var parcaMod = urlMod || nm;
          var hd = (urlTur ? nb.dersler.filter(function (x) { return x.tur === urlTur && !dersBittiMi(x); })[0] || nb.dersler.filter(function (x) { return x.tur === urlTur; })[0] : null) ||
            nb.dersler.filter(function (x) { return x.tur === "kalip" && (x.modlar || [x.mod]).indexOf(parcaMod) >= 0 && !dersBittiMi(x); })[0] || siradakiDers(nb);
          if (urlModul && !nb.kullanici) hd = nb.dersler.filter(function (x) { return x.kullanici === urlModul; })[0] || hd;
          if (nb.kullanici) { try { if (nb.tip === "video") localStorage.setItem("dh-dilyolu-videolar-acik", "1"); } catch (e) {} }
          if (urlMod || urlModul) try { if (global.DHIlerleme) { if (nb.kullanici) global.DHIlerleme.aktifYap("", { modul: nb.kullanici, kaynak: "dilyolu" }); else global.DHIlerleme.aktifYap(nb.ad, { kaynak: "dilyolu", tur: urlTur || "", modul: urlModul || "" }); } } catch (e) {}
          if (hd && hd.tur === "kalip") hd = { id: hd.id, birim: hd.birim, tur: hd.tur, mod: hd.mod };
          if (hd) hedefDers = hd;
        } else ilkAc();
        ustCiz();
        /* ortak ilerleme (en fazla 4 sn beklenir; gelmezse eski yüzdeyle çizilir, gelince yenilenir) */
        var cizildi = false, ciz1 = function () { if (cizildi) return; cizildi = true; rota(); };
        setTimeout(ciz1, 4000);
        DY.ortakYenile().catch(function () {}).then(function () { if (cizildi) { if (!location.hash || /^#ogren/.test(location.hash)) ogrenEkrani(); } else ciz1(); });
      };
      if (hedefBirim || !global.DHProfile || !global.DHProfile.nextModule) return sonra(null);
      var bitti = false, zaman = setTimeout(function () { if (!bitti) { bitti = true; sonra(null); } }, 6000);
      global.DHProfile.nextModule().then(function (nm) { if (bitti) return; bitti = true; clearTimeout(zaman); sonra(nm); }).catch(function () { if (!bitti) { bitti = true; clearTimeout(zaman); sonra(null); } });
    }).catch(function (e) { bekle('<p>Müfredat yüklenemedi.</p><p class="dy-silik">' + esc(e && e.message || e) + "</p>"); });
    setInterval(function () { if (document.visibilityState === "visible") ustCiz(); }, 60000);
  }
  DY.basla = basla;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})(window);
