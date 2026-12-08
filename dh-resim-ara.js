/* dh-resim-ara.js — cümleye UYAN açık lisanslı resim araması (5 Aralık; kullanıcı: "resimler cümle ile ilgili değil")
   Eski arama (image-addon.js, dilyolu/veri.js) her kaynaktan İLK sonucu alıyordu: "printer, printing, reports" için
   Openverse eski bir doğa kitabının kurbağa gravürünü döndürüyordu (kitap taramaları "printing" kelimesiyle eşleşiyor).
   Yeni arama:
     - imgQuery virgüllerinden anahtar kelimeler (yoksa cümleden içerik kelimeleri); sorgular: hepsi → ilk ikisi → ilki
     - Openverse: yalnız fotoğraf (category=photograph), 20 sonuç; Commons: 10 sonuç; Wikipedia: makale adı eşleşmeli
     - her sonuç başlık + etiketlerle puanlanır: anahtar kelime eşleşmesi şart; kitap sayfası/gravür/plaka/harita/logo vb. elenir
     - hiçbirinde uygun sonuç yoksa null (boş kutu, ya da NVIDIA bağlıysa yapay zekâ resmi) — alakasız resim göstermekten iyidir
   Önbellek anahtarı "img:v4:" (8 Aralık; önce v3, v2) ("img:" ile başladığı için buluta, yedeğe gitmez) (eski "img:" kayıtlarındaki alakasız adresler kullanılmaz; eski kayıt data: ise —yapay zekâ/kullanıcı
   resmi— korunur). API: DHResimAra.bul(imgQuery, en) → Promise<url|null>, DHResimAra.ONEK = "img:v4:"
   8 Aralık (v2, kullanıcı: "resim alakasız" — "Which student's phone is ringing?" → sertifikalı öğrenciler):
     eskiden anahtar kelimelerden TEK biri eşleşse sonuç kabul ediliyordu ("student" yetti). Artık puan = eşleşen ayrı
     içerik kelimesi sayısı; kabul için gereken: 1 kelimede 1, 2 kelimede 2, 3+ kelimede %60 (3→2, 4→3, 5→3).
     Yedek sorgular kelime çiftleriyle ("phone ringing", "student phone"…), en çok 5 sorgu. Önbellek "img:v3:" (v2'deki
     alakasız seçimler yeniden aranır; data: olan yapay zekâ/kullanıcı resimleri v2/v1'den okunur).
   8 Aralık (v3, kullanıcı: "alakasız" — "Her phone is new." / "woman holding new smartphone" → kimonolu çocuklar, eski fotoğraf):
     genel kelimeler (new, holding, woman, people…) `ZAYIF`: kabul için GÜÇLÜ kelimeler (asıl nesne) eşleşmeli; kök artık
     çoğul/-ing/-ed atma (ilk 5 harf değil: "smart" ≠ smartphone); makine/uygulama etiketleri (iphone, nikon, instagram…) yok sayılır;
     bileşik eşleşme yalnız kelime sonunda (telephone → phone). Önbellek "img:v4:" (v3/v2/v1'deki data: korunur). */
(function (global) {
  "use strict";
  if (global.DHResimAra) return;
  var DUR = "a an the of to in on at for with and or but is are was were be been being has have had do does did will would can could should may might must i you he she it we they my your his her its our their this that these those there here not no very so just than then too also as by from about into over after before up down out off again more most some any each every all both few many much other such only own same who whom which what when where why how me him us them".split(" ");
  var DUR_O = {}; DUR.forEach(function (w) { DUR_O[w] = 1; });
  var KOTU = /\b(plate|plates|page|pages|engraving|lithograph|etching|woodcut|illustration|illustrated|figure|fig|scan|scanned|book|books|journal|magazine|newspaper|manuscript|map|maps|diagram|chart|logo|icon|coat of arms|flag|stamp|poster|cover|text|document|pdf|djvu|herbarium|specimen|biodiversity|natural history)\b/i;
  /* kök: küçük harf, sondaki çoğul/-ing/-ed atılır (phones→phone, ringing→ring, students→student) */
  function kok(w) {
    w = String(w || "").toLowerCase().replace(/[^a-z]/g, "");
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 4 && /(ss|us|is)$/.test(w)) return w;
    if (w.length > 3 && /s$/.test(w)) return w.slice(0, -1);
    return w;
  }
  /* 8 Aralık (v3): genel kelimeler tek başına resmi "uygun" yapmaz ("new" → New Year, "holding" → holding hands) */
  var ZAYIF = {}; ("new old young big small little large good bad nice happy sad beautiful pretty tall short long hot cold "
    + "holding using looking sitting standing walking wearing talking showing smiling playing having making taking "
    + "man woman men women person people girl boy child children kid kids baby family friend friends group couple "
    + "one two three four five red blue green yellow black white hand hands photo picture image view day time").split(" ").forEach(function (w) { ZAYIF[kok(w)] = 1; });
  /* fotoğraf makinesi / uygulama / dosya etiketleri anlam taşımaz (Flickr: "iphone" = çekilen telefon) */
  var CEKIM = /^(iphone\w*|ipad|android|instagram\w*|nikon\w*|canon\w*|sony|samsung|fujifilm|olympus|panasonic|leica|lumix|pentax|flickr\w*|dsc\w*|img\w*|dscf\w*|jpg|jpeg|vsco\w*|snapseed|hipstamatic|uploaded|geotagged)$/;
  function anahtarlar(q, en) {
    var l = String(q || "").split(/[,;|]/).map(function (x) { return x.replace(/\bx\b/g, "").trim().toLowerCase(); }).filter(function (x) { return x && x !== "-"; });
    if (!l.length) l = String(en || "").toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2 && !DUR_O[w] && !/'/.test(w); }).slice(0, 3);
    return l.slice(0, 4);
  }
  /* anahtar ifadelerdeki ayrı içerik kelimeleri (kökü aynı olan bir kez) */
  function icerik(kelimeler) {
    var o = [], g = {};
    kelimeler.forEach(function (k) { String(k).split(/\s+/).forEach(function (w) { w = w.toLowerCase().replace(/[^a-z]/g, ""); var r = kok(w); if (w.length > 2 && !DUR_O[w] && !g[r]) { g[r] = 1; o.push(w); } }); });
    return o;
  }
  /* güçlü kelimeler: genel olmayanlar (asıl nesne/eylem); hepsi genelse hepsi güçlü sayılır */
  function guclu(kelimeler) { var ic = icerik(kelimeler), gl = ic.filter(function (w) { return !ZAYIF[kok(w)]; }); return gl.length ? gl : ic; }
  function gerekli(kelimeler) { var n = guclu(kelimeler).length; return n <= 2 ? n : Math.ceil(n * 0.6); }
  function jetonlar(metin) { return String(metin || "").toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(function (t) { return t && !CEKIM.test(t); }).map(kok); }
  /* kelime jetonla eşleşir: aynı kök; kök+en çok 2 harf (student→students); 5+ harfli kök bileşiğin SONUNDA (telephone, smartphone → phone) */
  function eslesir(w, jt) {
    var r = kok(w); if (!r) return false;
    return jt.some(function (t) { return t === r || (r.length >= 4 && t.indexOf(r) === 0 && t.length <= r.length + 2) || (r.length >= 5 && t.length > r.length && t.slice(-r.length) === r); });
  }
  /* puan = eşleşen GÜÇLÜ kelime sayısı (kabul için) ; yan puan = eşleşen bütün kelimeler (sıralama için) */
  function puan(metin, kelimeler) { var jt = jetonlar(metin); return guclu(kelimeler).filter(function (w) { return eslesir(w, jt); }).length; }
  function yanPuan(metin, kelimeler) { var jt = jetonlar(metin); return icerik(kelimeler).filter(function (w) { return eslesir(w, jt); }).length; }
  function getJ(u) { return fetch(u, { headers: { Accept: "application/json" } }).then(function (r) { if (!r.ok) throw new Error("http" + r.status); return r.json(); }); }
  function openverse(q, kel) {
    var u = "https://api.openverse.org/v1/images/?q=" + encodeURIComponent(q) + "&page_size=20&mature=false&category=photograph";
    return getJ(u).catch(function () { return getJ("https://api.openverse.org/v1/images/?q=" + encodeURIComponent(q) + "&page_size=20&mature=false"); }).then(function (j) {
      var en = null, ep = 0;
      (j.results || []).forEach(function (f) {
        var tags = (f.tags || []).map(function (t) { return t && t.name || ""; }).join(" ");
        var baslik = String(f.title || "");
        if (KOTU.test(baslik) || /biodiversity|bhl|smithsonian|nypl|brooklynmuseum|met\b/i.test(String(f.source || f.provider || "")) || /\bbhl|biodiversity|natural history|taxonomy|engraving|illustration|scanned/i.test(tags)) return;
        var p = puan(baslik + " " + tags, kel), yp = yanPuan(baslik + " " + tags, kel);
        if (p >= gerekli(kel) && p * 10 + yp > ep) { ep = p * 10 + yp; en = f; }
      });
      return en ? (en.thumbnail || en.url) : null;
    }).catch(function () { return null; });
  }
  function commons(q, kel) {
    return getJ("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=" + encodeURIComponent("filetype:bitmap " + q) + "&gsrlimit=10&prop=imageinfo&iiprop=url&iiurlwidth=600").then(function (j) {
      var p = (j.query && j.query.pages) || {}, en = null, ep = 0, sira = Object.keys(p).sort(function (a, b) { return (p[a].index || 0) - (p[b].index || 0); });
      sira.forEach(function (k) {
        var x = p[k], ii = x.imageinfo && x.imageinfo[0], baslik = String(x.title || "").replace(/^File:/i, "").replace(/\.[a-z]+$/i, "").replace(/[_-]/g, " ");
        if (!ii || !ii.thumburl || KOTU.test(baslik) || /\b(1[0-8]\d\d)\b/.test(baslik)) return;
        var s = puan(baslik, kel), ys = yanPuan(baslik, kel); if (s >= gerekli(kel) && s * 10 + ys > ep) { ep = s * 10 + ys; en = ii.thumburl; }
      });
      return en;
    }).catch(function () { return null; });
  }
  function wikipedia(q, kel) {
    return getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srsearch=" + encodeURIComponent(q) + "&srlimit=1").then(function (sj) {
      var hit = (sj.query && sj.query.search || [])[0]; if (!hit || puan(hit.title, kel) < gerekli(kel)) return null;
      return getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=600&pageids=" + hit.pageid).then(function (rj) { var p = (rj.query && rj.query.pages) || {}; for (var k in p) if (p[k].thumbnail) return p[k].thumbnail.source; return null; });
    }).catch(function () { return null; });
  }
  function bul(imgQuery, en) {
    var kel = anahtarlar(imgQuery, en); if (!kel.length) return Promise.resolve(null);
    var ic = icerik(kel); if (!ic.length) return Promise.resolve(null);
    /* sorgular: bütün içerik kelimeleri → yalnız güçlü kelimeler → (3+ güçlü kelimede) birini dışarıda bırakan alt kümeler; en çok 5.
       Hangi sorgu olursa olsun kabul için güçlü kelimelerden `gerekli` kadarı eşleşmeli. */
    var gl = guclu(kel), sorgular = [ic.join(" ")], ekle = function (q) { if (q && sorgular.indexOf(q) < 0 && sorgular.length < 5) sorgular.push(q); };
    ekle(gl.join(" "));
    if (gl.length >= 3) for (var d = gl.length - 1; d >= 0; d--) { var alt = gl.filter(function (_, j) { return j !== d; }); if (alt.length >= gerekli(kel)) ekle(alt.join(" ")); }
    var i = 0;
    function sonraki() {
      if (i >= sorgular.length) return Promise.resolve(null);
      var q = sorgular[i++];
      return openverse(q, kel).then(function (u) { return u || commons(q, kel); }).then(function (u) { return u || (i === 1 ? wikipedia(q, kel) : null); }).then(function (u) { return u || sonraki(); });
    }
    return sonraki();
  }
  global.DHResimAra = { bul: bul, ONEK: "img:v4:", _anahtarlar: anahtarlar, _puan: puan, _gerekli: gerekli, _icerik: icerik, _guclu: guclu };
})(typeof window !== "undefined" ? window : this);
