/* dh-resim-ara.js — cümleye UYAN açık lisanslı resim araması (5 Aralık; kullanıcı: "resimler cümle ile ilgili değil")
   Eski arama (image-addon.js, dilyolu/veri.js) her kaynaktan İLK sonucu alıyordu: "printer, printing, reports" için
   Openverse eski bir doğa kitabının kurbağa gravürünü döndürüyordu (kitap taramaları "printing" kelimesiyle eşleşiyor).
   Yeni arama:
     - imgQuery virgüllerinden anahtar kelimeler (yoksa cümleden içerik kelimeleri); sorgular: hepsi → ilk ikisi → ilki
     - Openverse: yalnız fotoğraf (category=photograph), 20 sonuç; Commons: 10 sonuç; Wikipedia: makale adı eşleşmeli
     - her sonuç başlık + etiketlerle puanlanır: anahtar kelime eşleşmesi şart; kitap sayfası/gravür/plaka/harita/logo vb. elenir
     - hiçbirinde uygun sonuç yoksa null (boş kutu, ya da NVIDIA bağlıysa yapay zekâ resmi) — alakasız resim göstermekten iyidir
   Önbellek anahtarı "img:v2:" ("img:" ile başladığı için buluta, yedeğe gitmez) (eski "img:" kayıtlarındaki alakasız adresler kullanılmaz; eski kayıt data: ise —yapay zekâ/kullanıcı
   resmi— korunur). API: DHResimAra.bul(imgQuery, en) → Promise<url|null>, DHResimAra.ONEK = "img:v2:" */
(function (global) {
  "use strict";
  if (global.DHResimAra) return;
  var DUR = "a an the of to in on at for with and or but is are was were be been being has have had do does did will would can could should may might must i you he she it we they my your his her its our their this that these those there here not no very so just than then too also as by from about into over after before up down out off again more most some any each every all both few many much other such only own same who whom which what when where why how me him us them".split(" ");
  var DUR_O = {}; DUR.forEach(function (w) { DUR_O[w] = 1; });
  var KOTU = /\b(plate|plates|page|pages|engraving|lithograph|etching|woodcut|illustration|illustrated|figure|fig|scan|scanned|book|books|journal|magazine|newspaper|manuscript|map|maps|diagram|chart|logo|icon|coat of arms|flag|stamp|poster|cover|text|document|pdf|djvu|herbarium|specimen|biodiversity|natural history)\b/i;
  function kok(w) { w = String(w || "").toLowerCase().replace(/[^a-z]/g, ""); return w.length > 5 ? w.slice(0, 5) : w; }
  function anahtarlar(q, en) {
    var l = String(q || "").split(/[,;|]/).map(function (x) { return x.replace(/\bx\b/g, "").trim().toLowerCase(); }).filter(function (x) { return x && x !== "-"; });
    if (!l.length) l = String(en || "").toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2 && !DUR_O[w] && !/'/.test(w); }).slice(0, 3);
    return l.slice(0, 4);
  }
  function puan(metin, kelimeler) {
    metin = " " + String(metin || "").toLowerCase().replace(/[^a-z ]/g, " ") + " ";
    var p = 0;
    kelimeler.forEach(function (k) {
      var parca = k.split(/\s+/).filter(function (w) { return w.length > 2 && !DUR_O[w]; });
      if (parca.length && parca.every(function (w) { return metin.indexOf(" " + kok(w)) >= 0; })) p += 2;
      else if (parca.some(function (w) { return metin.indexOf(" " + kok(w)) >= 0; })) p += 1;
    });
    return p;
  }
  function getJ(u) { return fetch(u, { headers: { Accept: "application/json" } }).then(function (r) { if (!r.ok) throw new Error("http" + r.status); return r.json(); }); }
  function openverse(q, kel) {
    var u = "https://api.openverse.org/v1/images/?q=" + encodeURIComponent(q) + "&page_size=20&mature=false&category=photograph";
    return getJ(u).catch(function () { return getJ("https://api.openverse.org/v1/images/?q=" + encodeURIComponent(q) + "&page_size=20&mature=false"); }).then(function (j) {
      var en = null, ep = 0;
      (j.results || []).forEach(function (f) {
        var tags = (f.tags || []).map(function (t) { return t && t.name || ""; }).join(" ");
        var baslik = String(f.title || "");
        if (KOTU.test(baslik) || /biodiversity|bhl|smithsonian|nypl|brooklynmuseum|met\b/i.test(String(f.source || f.provider || "")) || /\bbhl|biodiversity|natural history|taxonomy|engraving|illustration|scanned/i.test(tags)) return;
        var p = puan(baslik + " " + tags, kel);
        if (p > ep) { ep = p; en = f; }
      });
      return en && ep >= 1 ? (en.thumbnail || en.url) : null;
    }).catch(function () { return null; });
  }
  function commons(q, kel) {
    return getJ("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=" + encodeURIComponent("filetype:bitmap " + q) + "&gsrlimit=10&prop=imageinfo&iiprop=url&iiurlwidth=600").then(function (j) {
      var p = (j.query && j.query.pages) || {}, en = null, ep = 0, sira = Object.keys(p).sort(function (a, b) { return (p[a].index || 0) - (p[b].index || 0); });
      sira.forEach(function (k) {
        var x = p[k], ii = x.imageinfo && x.imageinfo[0], baslik = String(x.title || "").replace(/^File:/i, "").replace(/\.[a-z]+$/i, "").replace(/[_-]/g, " ");
        if (!ii || !ii.thumburl || KOTU.test(baslik) || /\b(1[0-8]\d\d)\b/.test(baslik)) return;
        var s = puan(baslik, kel); if (s > ep) { ep = s; en = ii.thumburl; }
      });
      return ep >= 1 ? en : null;
    }).catch(function () { return null; });
  }
  function wikipedia(q, kel) {
    return getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srsearch=" + encodeURIComponent(q) + "&srlimit=1").then(function (sj) {
      var hit = (sj.query && sj.query.search || [])[0]; if (!hit || puan(hit.title, kel) < 1) return null;
      return getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=600&pageids=" + hit.pageid).then(function (rj) { var p = (rj.query && rj.query.pages) || {}; for (var k in p) if (p[k].thumbnail) return p[k].thumbnail.source; return null; });
    }).catch(function () { return null; });
  }
  function bul(imgQuery, en) {
    var kel = anahtarlar(imgQuery, en); if (!kel.length) return Promise.resolve(null);
    var sorgular = [kel.join(" ")]; if (kel.length > 2) sorgular.push(kel.slice(0, 2).join(" ")); if (kel.length > 1) sorgular.push(kel[0]);
    var i = 0;
    function sonraki() {
      if (i >= sorgular.length) return Promise.resolve(null);
      var q = sorgular[i++];
      return openverse(q, kel).then(function (u) { return u || commons(q, kel); }).then(function (u) { return u || (i === 1 ? wikipedia(q, kel) : null); }).then(function (u) { return u || sonraki(); });
    }
    return sonraki();
  }
  global.DHResimAra = { bul: bul, ONEK: "img:v2:", _anahtarlar: anahtarlar, _puan: puan };
})(typeof window !== "undefined" ? window : this);
