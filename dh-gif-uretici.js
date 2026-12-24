/* dh-gif-uretici.js — Cümleden Gerçek .gif Üretici Stüdyosu (v1)
   ==========================================================================
   1) Saf JS GIF89a LZW Kodlayıcı (dış kütüphanesiz, < 0.4 sn, 128 renk uyarlanabilir palet)
   2) AI Sahne Yönetmeni (mevcut Gemini/Groq/Cerebras/Mistral/OpenRouter anahtarlarıyla)
      + 0 ms Çevrimdışı Akıllı Cümle Ayrıştırıcı (anahtarsız tam çalışma!)
   3) HTML5 Canvas 2D Eklemli Karikatür Karakter, 12 Mekan, 24+ Hareket, 11 Efekt,
      Konuşma Balonu & İngilizce/Türkçe Altyazı Motoru
   4) Gerçek .gif indirme + DHMedya.ozelGifKaydet ile fiile/cümleye kalıcı bağlama
      + isteğe bağlı GIPHY akıllı cümle GIF önerileri
*/
(function (global) {
  "use strict";
  if (global.DHGifUretici) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function pt(x, y, angDeg, len) {
    var r = angDeg * Math.PI / 180;
    return [x + Math.cos(r) * len, y + Math.sin(r) * len];
  }

  /* =========================================================================
     1) SAF JAVASCRIPT GIF89a İKİLİ KODLAYICI (128 RENK ADAPTİF PALET + LZW)
     ========================================================================= */
  function paletOlustur(framesRGBA) {
    /* 15-bit RGB histogram (32x32x32 = 32768 kova) -> en sık 128 rengi seç */
    var counts = new Uint32Array(32768);
    var step = Math.max(1, Math.floor(framesRGBA.length / 4));
    for (var fi = 0; fi < framesRGBA.length; fi += step) {
      var d = framesRGBA[fi];
      for (var i = 0; i < d.length; i += 8) {
        var idx = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
        counts[idx]++;
      }
    }
    var buckets = [];
    for (var b = 0; b < 32768; b++) {
      if (counts[b] > 0) buckets.push([counts[b], b]);
    }
    buckets.sort(function (a, c) { return c[0] - a[0]; });
    var pal = new Uint8Array(128 * 3);
    var pCount = 0;
    /* Renk çeşitliliğini koru: çok yakın renkleri atlayarak 128 zengin renk seç */
    for (var k = 0; k < buckets.length && pCount < 128; k++) {
      var code = buckets[k][1];
      var r = ((code >> 10) & 31) * 8 + 4;
      var g = ((code >> 5) & 31) * 8 + 4;
      var bl = (code & 31) * 8 + 4;
      var yakin = false;
      if (buckets.length > 160 && pCount > 12) {
        for (var j = 0; j < pCount; j++) {
          var dr = pal[j * 3] - r, dg = pal[j * 3 + 1] - g, db = pal[j * 3 + 2] - bl;
          if (dr * dr + dg * dg + db * db < 160) { yakin = true; break; }
        }
      }
      if (!yakin) {
        pal[pCount * 3] = r;
        pal[pCount * 3 + 1] = g;
        pal[pCount * 3 + 2] = bl;
        pCount++;
      }
    }
    /* Eksik kaldıysa ikinci geçişte yakından doldur */
    for (var k2 = 0; k2 < buckets.length && pCount < 128; k2++) {
      var c2 = buckets[k2][1];
      pal[pCount * 3] = ((c2 >> 10) & 31) * 8 + 4;
      pal[pCount * 3 + 1] = ((c2 >> 5) & 31) * 8 + 4;
      pal[pCount * 3 + 2] = (c2 & 31) * 8 + 4;
      pCount++;
    }
    return { pal: pal, count: Math.max(1, pCount) };
  }

  function lzwKodla(indices, minCodeSize) {
    var clearCode = 1 << minCodeSize;
    var eoiCode = clearCode + 1;
    var out = [];
    var bitBuf = 0, bitCnt = 0;

    function yazBit(code, size) {
      bitBuf |= (code << bitCnt);
      bitCnt += size;
      while (bitCnt >= 8) {
        out.push(bitBuf & 255);
        bitBuf >>= 8;
        bitCnt -= 8;
      }
    }

    /* Hızlı 4096'lık tablo: key = (prefix << 8) | suffix */
    var table = new Map();
    var nextCode = eoiCode + 1;
    var codeSize = minCodeSize + 1;

    function sifirla() {
      table.clear();
      nextCode = eoiCode + 1;
      codeSize = minCodeSize + 1;
    }

    yazBit(clearCode, codeSize);
    if (!indices.length) {
      yazBit(eoiCode, codeSize);
      if (bitCnt > 0) out.push(bitBuf & 255);
      return out;
    }

    var prefix = indices[0];
    for (var i = 1; i < indices.length; i++) {
      var k = indices[i];
      var key = (prefix << 8) | k;
      var found = table.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        yazBit(prefix, codeSize);
        if (nextCode < 4096) {
          table.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
        } else {
          yazBit(clearCode, codeSize);
          sifirla();
        }
        prefix = k;
      }
    }
    yazBit(prefix, codeSize);
    yazBit(eoiCode, codeSize);
    if (bitCnt > 0) out.push(bitBuf & 255);
    return out;
  }

  function gifKodla(framesRGBA, width, height, delayCs) {
    var pInfo = paletOlustur(framesRGBA);
    var pal = pInfo.pal, pCount = pInfo.count;
    var lut = new Int16Array(32768);
    lut.fill(-1);

    function yakinRenk(r, g, b) {
      var q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      var hit = lut[q];
      if (hit >= 0) return hit;
      var best = 0, bestD = 1e9;
      for (var i = 0; i < pCount; i++) {
        var dr = pal[i * 3] - r, dg = pal[i * 3 + 1] - g, db = pal[i * 3 + 2] - b;
        var d = dr * dr + dg * dg + db * db;
        if (d < bestD) { bestD = d; best = i; if (d === 0) break; }
      }
      lut[q] = best;
      return best;
    }

    var bytes = [];
    function wStr(s) { for (var i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i)); }
    function w16(v) { bytes.push(v & 255, (v >> 8) & 255); }

    /* Header + Logical Screen Descriptor (128 renk = 2^(6+1), packed = 0xF6) */
    wStr("GIF89a");
    w16(width); w16(height);
    bytes.push(0xF6, 0x00, 0x00);
    for (var pi = 0; pi < 128 * 3; pi++) bytes.push(pal[pi]);

    /* Netscape 2.0 Sonsuz Döngü Eklentisi */
    bytes.push(0x21, 0xFF, 0x0B);
    wStr("NETSCAPE2.0");
    bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

    var dCs = Math.max(3, Math.round(delayCs || 9));
    var pix = new Uint8Array(width * height);

    for (var f = 0; f < framesRGBA.length; f++) {
      var rgba = framesRGBA[f];
      for (var p = 0, o = 0; o < pix.length; p += 4, o++) {
        pix[o] = yakinRenk(rgba[p], rgba[p + 1], rgba[p + 2]);
      }
      /* Graphic Control Extension */
      bytes.push(0x21, 0xF9, 0x04, 0x04);
      w16(dCs);
      bytes.push(0x00, 0x00);

      /* Image Descriptor */
      bytes.push(0x2C);
      w16(0); w16(0); w16(width); w16(height);
      bytes.push(0x00);

      /* LZW verisi (minCodeSize = 7 -> 128 renk) */
      var minCS = 7;
      bytes.push(minCS);
      var lzw = lzwKodla(pix, minCS);
      for (var pos = 0; pos < lzw.length; pos += 255) {
        var len = Math.min(255, lzw.length - pos);
        bytes.push(len);
        for (var j = 0; j < len; j++) bytes.push(lzw[pos + j]);
      }
      bytes.push(0x00);
    }

    bytes.push(0x3B); /* GIF Trailer */
    return new Uint8Array(bytes);
  }

  function u8ToDataUrl(u8) {
    var s = "", CHUNK = 0x8000;
    for (var i = 0; i < u8.length; i += CHUNK) {
      s += String.fromCharCode.apply(null, u8.subarray(i, i + CHUNK));
    }
    return "data:image/gif;base64," + btoa(s);
  }

  /* =========================================================================
     2) SAHNE SEÇENEKLERİ & CÜMLE AYRIŞTIRICI (AI + ÇEVRİMDIŞI)
     ========================================================================= */
  var MEKANLAR = [
    ["park", "🌳 Park"], ["room", "🏠 Oda"], ["kitchen", "🍳 Mutfak"], ["office", "💻 Ofis"],
    ["road", "🛣️ Yol"], ["water", "🌊 Deniz / Havuz"], ["snow", "❄️ Kar"], ["storm", "⛈️ Fırtına"],
    ["night", "🌙 Gece"], ["sunset", "🌅 Gün Batımı"], ["sport", "⚽ Saha"], ["stage", "🎭 Sahne"]
  ];
  var HAREKETLER = [
    ["walk", "🚶 Yürü"], ["run", "🏃 Koş"], ["jump", "🦘 Zıpla"], ["dance", "💃 Dans Et"],
    ["wave", "👋 El Salla"], ["clap", "👏 Alkışla"], ["laugh", "😄 Gül"], ["cry", "😢 Ağla"],
    ["sneeze", "🤧 Hapşır"], ["yawn", "🥱 Esne"], ["shout", "📢 Bağır"], ["sing", "🎵 Şarkı Söyle"],
    ["push", "📦 İt"], ["pull", "🪢 Çek"], ["lift", "🏋️ Kaldır"], ["sit", "🪑 Otur"],
    ["climb", "🪜 Tırman"], ["fall", "💥 Düş"], ["pour", "🫖 Çay/Su Dök"], ["chop", "🔪 Doğra"],
    ["cook", "🍳 Pişir"], ["eat", "🍽️ Ye / İç"], ["swim", "🏊 Yüz"], ["drive", "🚗 Araba Sür"],
    ["fly", "✈️ Uç"], ["kick", "⚽ Şut Çek"], ["sleep", "😴 Uyu"], ["type", "⌨️ Yaz / Çalış"],
    ["read", "📖 Oku"], ["hug", "🤗 Sarıl"], ["give", "🎁 Ver / Paylaş"], ["think", "💭 Düşün"],
    ["win", "🏆 Kazan / Kutla"]
  ];
  var IFADELER = [
    ["happy", "😊 Mutlu"], ["laugh", "😄 Çok Neşeli"], ["surprised", "😮 Şaşkın"],
    ["effort", "😤 Çabalayan"], ["sad", "😢 Üzgün"], ["angry", "😠 Kızgın"],
    ["sleep", "😴 Uykulu"], ["flat", "😐 Düşünceli"]
  ];
  var EFEKTLER = [
    ["none", "Yok"], ["rain", "🌧️ Yağmur"], ["snow", "❄️ Kar"], ["sun", "☀️ Güneş"],
    ["sparkles", "✨ Parıltı"], ["hearts", "❤️ Kalpler"], ["music", "🎵 Notalar"],
    ["steam", "♨️ Buhar"], ["fire", "🔥 Alev"], ["wind", "💨 Rüzgar"], ["zzz", "💤 Zzz"]
  ];

  var BG_SET = MEKANLAR.map(function (x) { return x[0]; });
  var ACT_SET = HAREKETLER.map(function (x) { return x[0]; });
  var EXP_SET = IFADELER.map(function (x) { return x[0]; });
  var FX_SET = EFEKTLER.map(function (x) { return x[0]; });

  function cevrimdisiSahnele(en, tr) {
    var s = String(en || "").toLowerCase();
    var bg = "park", action = "walk", expr = "happy", fx = "none", people = 1, bubble = "";

    /* 1) Mekan tespiti */
    if (/\b(kitchen|cook|boil|fry|bake|chop|slice|pour|tea|coffee|soup|bread|eat|dinner|breakfast|lunch|cake|pan|pot|mug|cup)\b/.test(s)) bg = "kitchen";
    else if (/\b(office|laptop|computer|desk|type|email|meeting|work|study|report|boss|present|keyboard)\b/.test(s)) bg = "office";
    else if (/\b(car|drive|bus|traffic|road|street|highway|parked|brake|taxi|truck|commute)\b/.test(s)) bg = "road";
    else if (/\b(swim|sea|ocean|pool|beach|water|boat|sail|surf|dive|lake|river|wave)\b/.test(s)) bg = "water";
    else if (/\b(snow|winter|ski|skate|ice|freeze|cold|snowman)\b/.test(s)) bg = "snow";
    else if (/\b(rain|storm|thunder|lightning|umbrella|wet|raining)\b/.test(s)) bg = "storm";
    else if (/\b(night|sleep|bed|dream|moon|star|stars|dark|midnight|tired)\b/.test(s)) bg = "night";
    else if (/\b(sunset|sunrise|horizon|evening|sky|plane|airplane|flight|airport)\b/.test(s)) bg = "sunset";
    else if (/\b(soccer|football|ball|goal|kick|basketball|gym|match|race|score|stadium|tennis)\b/.test(s)) bg = "sport";
    else if (/\b(stage|concert|sing|dance|music|party|cheer|trophy|win|celebrat)\b/.test(s)) bg = "stage";
    else if (/\b(room|home|house|door|chair|sofa|window|floor|clean|sweep|box|gift|book|read)\b/.test(s)) bg = "room";

    /* 2) Hareket tespiti */
    var actKurallar = [
      [/\b(sneez|achoo|tissue)\w*/, "sneeze", "surprised", "Achoo!"],
      [/\b(pour|teapot|fill.*cup|serving tea)\w*/, "pour", "happy", ""],
      [/\b(chop|slice|cut|carrot|knife|vegetable)\w*/, "chop", "effort", ""],
      [/\b(cook|boil|fry|bake|grill|roast|pan|pot)\w*/, "cook", "happy", "Yum!"],
      [/\b(eat|ate|eating|drink|drank|sip|coffee|tea|breakfast|lunch|dinner|salad|pizza)\b/, "eat", "happy", "Yum!"],
      [/\b(swim|swam|swimming|dive|pool|ocean)\b/, "swim", "happy", ""],
      [/\b(drive|drove|driving|car|bus|taxi|traffic|brake|park)\b/, "drive", "happy", ""],
      [/\b(fly|flew|flying|airplane|plane|take off|took off|flight)\b/, "fly", "happy", ""],
      [/\b(kick|kicked|goal|score|soccer|football|shoot)\b/, "kick", "laugh", "Goal!"],
      [/\b(sleep|slept|sleeping|nap|bed|dream)\b/, "sleep", "sleep", "Zzz"],
      [/\b(yawn|tired|sleepy|exhausted)\w*/, "yawn", "sleep", ""],
      [/\b(cry|cried|crying|tear|tears|sad|upset)\b/, "cry", "sad", ""],
      [/\b(laugh|laughed|laughing|funny|joke|hilarious|giggle)\b/, "laugh", "laugh", "Ha ha!"],
      [/\b(shout|yell|scream|loud|megaphone)\w*/, "shout", "angry", "Hey!"],
      [/\b(sing|sang|singing|song|concert|karaoke)\b/, "sing", "laugh", ""],
      [/\b(danc|party|music)\w*/, "dance", "laugh", ""],
      [/\b(hug|hugged|embrace|miss you|love)\b/, "hug", "happy", ""],
      [/\b(give|gave|gift|present|pay|paid|buy|bought|share|send|deliver)\b/, "give", "happy", ""],
      [/\b(push|pushed|pushing|cart|heavy)\b/, "push", "effort", ""],
      [/\b(pull|pulled|pulling|rope|drag|suitcase)\b/, "pull", "effort", ""],
      [/\b(lift|lifted|pick up|picked up|carry|weight|barbell|work out)\b/, "lift", "effort", ""],
      [/\b(climb|climbed|ladder|stairs|mountain|hike)\b/, "climb", "effort", ""],
      [/\b(fall|fell|falling|drop|dropped|slip|slipped|trip|tripped)\b/, "fall", "surprised", "Oops!"],
      [/\b(jump|jumped|jumping|hop|leap|bounce)\b/, "jump", "laugh", ""],
      [/\b(run|ran|running|jog|sprint|race|chase|hurry|rush|escape)\b/, "run", "happy", ""],
      [/\b(sit|sat|sitting|chair|seat|rest)\b/, "sit", "happy", ""],
      [/\b(type|typing|laptop|computer|keyboard|email|code|work)\b/, "type", "happy", ""],
      [/\b(read|reading|book|study|studying|library|magazine)\b/, "read", "happy", ""],
      [/\b(clap|applau|bravo)\w*/, "clap", "laugh", "Bravo!"],
      [/\b(wave|hello|hi |goodbye|bye|greet)\w*/, "wave", "happy", "Hi!"],
      [/\b(win|won|trophy|victory|champion|succeed|pass.*exam|congrat)\w*/, "win", "laugh", "Yay!"],
      [/\b(think|thought|wonder|idea|remember|understand|decide|plan)\b/, "think", "flat", "?"]
    ];
    for (var i = 0; i < actKurallar.length; i++) {
      if (actKurallar[i][0].test(s)) {
        action = actKurallar[i][1];
        expr = actKurallar[i][2];
        bubble = actKurallar[i][3];
        break;
      }
    }

    /* 3) Duygu ince ayarı */
    if (/\b(angry|furious|mad|annoyed|hate)\b/.test(s)) expr = "angry";
    else if (/\b(sad|lonely|sorry|miss|lost|failed)\b/.test(s)) expr = "sad";
    else if (/\b(surprised|shocked|amazed|wow|suddenly)\b/.test(s)) expr = "surprised";
    else if (/\b(happy|glad|excited|great|wonderful|joy|love)\b/.test(s) && expr !== "laugh") expr = "happy";

    /* 4) Kişi sayısı */
    if (/\b(they|we|friends|couple|colleagues|together|each other|two|with her|with him|with my|hug|give|share|meet)\b/.test(s)) people = 2;

    /* 5) Efektler */
    if (/\b(rain|raining|rainy|umbrella|storm)\b/.test(s)) fx = "rain";
    else if (/\b(snow|snowing|snowy|winter)\b/.test(s)) fx = "snow";
    else if (/\b(love|heart|hug\w*|sweet|romantic)\b/.test(s)) fx = "hearts";
    else if (/\b(sing|music|dance|song|concert)\b/.test(s)) fx = "music";
    else if (/\b(hot|tea|coffee|boil|steam|soup)\b/.test(s)) fx = "steam";
    else if (/\b(fire|burn|camp|grill|candle)\b/.test(s)) fx = "fire";
    else if (/\b(wind|blow|breeze)\b/.test(s)) fx = "wind";
    else if (/\b(sleep\w*|nap|dream\w*|tired)\b/.test(s)) fx = "zzz";
    else if (/\b(sun|sunny|bright|morning|summer)\b/.test(s)) fx = "sun";
    else if (/\b(win|star|magic|clean|shine|celebrat|goal|congrat)\b/.test(s)) fx = "sparkles";

    /* Tırnak içi konuşma varsa balona koy */
    var qm = String(en || "").match(/["“]([^"”]{2,18})["”]/);
    if (qm) bubble = qm[1];

    var akilliSorgu = "";
    try {
      if (global.DHFiilMotoru && DHFiilMotoru.cumledeFiilBul) {
        var fm = DHFiilMotoru.cumledeFiilBul(en);
        if (fm && fm.sorgu) akilliSorgu = fm.sorgu;
      }
    } catch (e) {}

    return {
      bg: bg, action: action, expr: expr, fx: fx, people: people,
      bubble: bubble,
      captionEn: String(en || "").trim(),
      captionTr: String(tr || "").trim(),
      showCaption: true,
      speed: 1,
      giphyQuery: (akilliSorgu || (action === "walk" ? String(en || "").split(/\s+/).slice(0, 3).join(" ") : (action + " " + (bg !== "room" ? bg : "")))).trim()
    };
  }

  function aiVar() {
    try { return !!(global.DHProviders && DHProviders.chat && (!DHProviders.realHasAnyKey || DHProviders.realHasAnyKey())); } catch (e) { return false; }
  }

  function aiSahnele(en, tr) {
    var temel = cevrimdisiSahnele(en, tr);
    if (!aiVar() || !String(en || "").trim()) return Promise.resolve({ sahne: temel, kaynak: "yerel" });

    var sys =
      "You are a 2D cartoon animation director for an English learning app. " +
      "Return ONLY valid minified JSON with these exact keys: " +
      '{"bg":"' + BG_SET.join("|") + '",' +
      '"action":"' + ACT_SET.join("|") + '",' +
      '"expr":"' + EXP_SET.join("|") + '",' +
      '"fx":"' + FX_SET.join("|") + '",' +
      '"people":1 or 2,' +
      '"bubble":"short 1-2 word English exclamation or empty string",' +
      '"captionTr":"natural short Turkish translation of the sentence",' +
      '"giphyQuery":"2-3 concrete English keywords for GIPHY search"}';

    return Promise.race([
      global.DHProviders.chat(
        [{ role: "system", content: sys }, { role: "user", content: "Sentence: " + en + (tr ? "\nTurkish: " + tr : "") }],
        { max_tokens: 240, temperature: 0.2, title: "GIF Sahne Yönetmeni" }
      ),
      new Promise(function (r) { setTimeout(function () { r(null); }, 9000); })
    ]).then(function (raw) {
      var txt = typeof raw === "string" ? raw : (raw && raw.text) || "";
      var s = txt.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
      var i = s.indexOf("{"), j = s.lastIndexOf("}");
      if (i < 0 || j <= i) return { sahne: temel, kaynak: "yerel" };
      var p = JSON.parse(s.slice(i, j + 1));
      var out = Object.assign({}, temel);
      if (BG_SET.indexOf(p.bg) >= 0) out.bg = p.bg;
      if (ACT_SET.indexOf(p.action) >= 0) out.action = p.action;
      if (EXP_SET.indexOf(p.expr) >= 0) out.expr = p.expr;
      if (FX_SET.indexOf(p.fx) >= 0) out.fx = p.fx;
      if (p.people === 1 || p.people === 2) out.people = p.people;
      if (typeof p.bubble === "string") out.bubble = p.bubble.slice(0, 18);
      if (!out.captionTr && typeof p.captionTr === "string") out.captionTr = p.captionTr.trim().slice(0, 90);
      if (typeof p.giphyQuery === "string" && p.giphyQuery.trim()) out.giphyQuery = p.giphyQuery.trim().slice(0, 40);
      return { sahne: out, kaynak: "ai" };
    }).catch(function () {
      return { sahne: temel, kaynak: "yerel" };
    });
  }

  /* =========================================================================
     3) HTML5 CANVAS 2D EKLEMLİ KARAKTER & SAHNE ÇİZİCİ
     ========================================================================= */
  var C = {
    ink: "#1e293b", white: "#ffffff", skin: "#ffd6b3", hair: "#38261c",
    shirt: "#4f46e5", teal: "#0d9488", coral: "#ea580c", rose: "#db2777",
    pants: "#1e3a8a", shoe: "#dc2626", water: "#38bdf8", waterD: "#0284c7",
    wood: "#b4733e", woodL: "#d99a62", woodD: "#784822", metal: "#94a3b8",
    metalL: "#e2e8f0", gold: "#facc15", amber: "#f59e0b", green: "#22c55e",
    greenD: "#15803d", red: "#ef4444"
  };

  function kapsul(ctx, x1, y1, x2, y2, r, fill, stroke) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = r * 2 + 5; ctx.strokeStyle = stroke || C.ink; ctx.stroke();
    ctx.lineWidth = r * 2; ctx.strokeStyle = fill; ctx.stroke();
    ctx.restore();
  }

  function bulut(ctx, cx, cy, s, col) {
    ctx.fillStyle = col || "#ffffff";
    [[-18, 4, 13], [0, -4, 18], [18, 4, 13], [0, 8, 15]].forEach(function (a) {
      ctx.beginPath(); ctx.arc(cx + a[0] * s, cy + a[1] * s, a[2] * s, 0, Math.PI * 2); ctx.fill();
    });
  }

  function mekanCiz(ctx, W, H, bg, t) {
    if (bg === "park") {
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(0, 0, W, H * 0.48);
      ctx.fillStyle = "#e0f2fe"; ctx.fillRect(0, H * 0.48, W, H * 0.30);
      bulut(ctx, (65 + t * 28) % (W + 60) - 30, H * 0.16, 0.85, "#fff");
      bulut(ctx, (250 + t * 18) % (W + 60) - 30, H * 0.22, 0.65, "#fff");
      ctx.fillStyle = "#86efac"; ctx.beginPath(); ctx.ellipse(W * 0.25, H * 0.78, W * 0.42, H * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4ade80"; ctx.beginPath(); ctx.ellipse(W * 0.78, H * 0.80, W * 0.45, H * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#86efac"; ctx.fillRect(0, H * 0.74, W, H * 0.26);
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, H * 0.78, W, H * 0.14);
    } else if (bg === "kitchen") {
      ctx.fillStyle = "#fef9c3"; ctx.fillRect(0, 0, W, H * 0.70);
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.5;
      for (var gx = 0; gx < W; gx += 30) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H * 0.70); ctx.stroke(); }
      for (var gy = 0; gy < H * 0.70; gy += 30) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
      ctx.fillStyle = C.woodL; ctx.fillRect(0, H * 0.70, W, H * 0.08);
      ctx.fillStyle = C.wood; ctx.fillRect(0, H * 0.78, W, H * 0.22);
    } else if (bg === "office") {
      ctx.fillStyle = "#e0f2fe"; ctx.fillRect(0, 0, W, H * 0.74);
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2;
      ctx.fillRect(22, 22, 82, 62); ctx.strokeRect(22, 22, 82, 62);
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(0, H * 0.74, W, H * 0.26);
    } else if (bg === "road") {
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(0, 0, W, H * 0.58);
      bulut(ctx, (75 + t * 30) % (W + 60) - 30, H * 0.16, 0.75, "#fff");
      ctx.fillStyle = "#86efac"; ctx.fillRect(0, H * 0.58, W, H * 0.08);
      ctx.fillStyle = "#475569"; ctx.fillRect(0, H * 0.66, W, H * 0.26);
      ctx.fillStyle = "#64748b"; ctx.fillRect(0, H * 0.92, W, H * 0.08);
      ctx.fillStyle = C.gold;
      var off = (t * 54) % 54;
      for (var rx = -54; rx < W + 54; rx += 54) ctx.fillRect(rx - off, H * 0.78, 26, 5);
    } else if (bg === "water") {
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(0, 0, W, H * 0.58);
      bulut(ctx, 75, H * 0.16, 0.75, "#fff");
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, H * 0.58, W, H * 0.42);
      ctx.fillStyle = "#0ea5e9"; ctx.fillRect(0, H * 0.76, W, H * 0.24);
      ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 4;
      for (var row = 0; row < 2; row++) {
        ctx.beginPath();
        for (var wx = 0; wx <= W; wx += 14) {
          var wy = H * (0.61 + row * 0.14) + Math.sin(wx * 0.06 + t * Math.PI * 2 + row * 1.5) * 4;
          if (wx === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
    } else if (bg === "snow") {
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(0, 0, W, H * 0.72);
      ctx.fillStyle = "#f1f5f9"; ctx.fillRect(0, H * 0.72, W, H * 0.28);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(W * 0.25, H * 0.76, W * 0.4, H * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W * 0.80, H * 0.78, W * 0.4, H * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    } else if (bg === "storm") {
      ctx.fillStyle = "#475569"; ctx.fillRect(0, 0, W, H * 0.46);
      ctx.fillStyle = "#64748b"; ctx.fillRect(0, H * 0.46, W, H * 0.30);
      ctx.fillStyle = "#475569"; ctx.fillRect(0, H * 0.76, W, H * 0.24);
      bulut(ctx, W * 0.35, H * 0.18, 1.2, "#334155");
      bulut(ctx, W * 0.65, H * 0.20, 1.05, "#1e293b");
    } else if (bg === "night") {
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, W, H * 0.75);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, H * 0.75, W, H * 0.25);
      ctx.fillStyle = C.gold;
      [[40, 26], [110, 18], [240, 32], [290, 20], [180, 16]].forEach(function (st) {
        ctx.beginPath(); ctx.arc(st[0], st[1], 2.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.beginPath(); ctx.arc(W - 42, 34, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(W - 35, 30, 13, 0, Math.PI * 2); ctx.fill();
    } else if (bg === "sunset") {
      ctx.fillStyle = "#7c3aed"; ctx.fillRect(0, 0, W, H * 0.32);
      ctx.fillStyle = "#ec4899"; ctx.fillRect(0, H * 0.32, W, H * 0.24);
      ctx.fillStyle = "#fb923c"; ctx.fillRect(0, H * 0.56, W, H * 0.18);
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.72, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, H * 0.72, W, H * 0.28);
    } else if (bg === "sport") {
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(0, 0, W, H * 0.64);
      bulut(ctx, 80, H * 0.16, 0.7, "#fff");
      ctx.fillStyle = "#22c55e"; ctx.fillRect(0, H * 0.64, W, H * 0.36);
      ctx.strokeStyle = "#dcfce7"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, H * 0.78); ctx.lineTo(W, H * 0.78); ctx.stroke();
    } else if (bg === "stage") {
      ctx.fillStyle = "#eef2ff"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.5, W * 0.36, H * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    } else { /* room */
      ctx.fillStyle = "#f1f5f9"; ctx.fillRect(0, 0, W, H * 0.74);
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(0, H * 0.72, W, 5);
      ctx.fillStyle = "#e2ceb6"; ctx.fillRect(0, H * 0.75, W, H * 0.25);
    }
  }

  function kafaCiz(ctx, hx, hy, r, facing, expr) {
    /* Saç arka */
    ctx.fillStyle = C.hair; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(hx, hy - r * 0.08, r * 1.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    /* Yüz */
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.ellipse(hx, hy, r, r * 0.95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    /* Üst saç */
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.arc(hx, hy - r * 0.14, r * 1.02, Math.PI * 1.08, Math.PI * 1.94); ctx.closePath(); ctx.fill(); ctx.stroke();

    var fx = hx + facing * r * 0.14;
    var ey = hy - r * 0.08, e1 = fx - r * 0.28, e2 = fx + r * 0.28, er = Math.max(2.2, r * 0.12);
    /* Yanaklar */
    ctx.fillStyle = "rgba(248,130,130,0.45)";
    ctx.beginPath(); ctx.arc(e1, hy + r * 0.16, r * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(e2, hy + r * 0.16, r * 0.15, 0, Math.PI * 2); ctx.fill();

    /* Gözler */
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2;
    if (expr === "sleep") {
      [e1, e2].forEach(function (ex) { ctx.beginPath(); ctx.arc(ex, ey, er, 0.15, Math.PI - 0.15); ctx.stroke(); });
    } else if (expr === "sneeze_shut") {
      [e1, e2].forEach(function (ex) {
        ctx.beginPath(); ctx.moveTo(ex - er, ey - 2); ctx.lineTo(ex + er, ey); ctx.lineTo(ex - er, ey + 2); ctx.stroke();
      });
    } else {
      [e1, e2].forEach(function (ex) {
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(ex, ey, er * (expr === "surprised" ? 1.4 : 1.1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.ink;
        ctx.beginPath(); ctx.arc(ex + facing * 1, ey, er * 0.6, 0, Math.PI * 2); ctx.fill();
      });
    }
    /* Kaşlar */
    var by = ey - r * 0.28;
    if (expr === "angry" || expr === "effort") {
      ctx.beginPath(); ctx.moveTo(e1 - er, by - 2); ctx.lineTo(e1 + er, by + 3); ctx.moveTo(e2 - er, by + 3); ctx.lineTo(e2 + er, by - 2); ctx.stroke();
    } else if (expr === "sad") {
      ctx.beginPath(); ctx.moveTo(e1 - er, by + 3); ctx.lineTo(e1 + er, by - 2); ctx.moveTo(e2 - er, by - 2); ctx.lineTo(e2 + er, by + 3); ctx.stroke();
    }
    /* Ağız */
    var my = hy + r * 0.34, mw = r * 0.28;
    if (expr === "laugh" || expr === "sneeze_shut") {
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath(); ctx.ellipse(fx, my, mw, r * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expr === "surprised") {
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath(); ctx.arc(fx, my, r * 0.17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expr === "sad" || expr === "angry") {
      ctx.beginPath(); ctx.arc(fx, my + r * 0.16, mw, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === "flat" || expr === "effort" || expr === "sleep") {
      ctx.beginPath(); ctx.moveTo(fx - mw * 0.7, my); ctx.lineTo(fx + mw * 0.7, my); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(fx, my - r * 0.06, mw, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  }

  function karakterCiz(ctx, o) {
    var s = o.scale || 1, f = o.facing || 1;
    function mir(a) { return f >= 0 ? a : 180 - a; }
    var hip = [o.x, o.y];
    var sh = pt(hip[0], hip[1], mir(-90 + (o.lean || 0)), 36 * s);
    var head = pt(sh[0], sh[1], mir(-90 + (o.lean || 0) * 0.5 + (o.headTilt || 0)), 22 * s);
    var lk = pt(hip[0], hip[1], mir(o.lt != null ? o.lt : 102), 24 * s);
    var lf = pt(lk[0], lk[1], mir(o.ls != null ? o.ls : 95), 22 * s);
    var rk = pt(hip[0], hip[1], mir(o.rt != null ? o.rt : 78), 24 * s);
    var rf = pt(rk[0], rk[1], mir(o.rs != null ? o.rs : 85), 22 * s);
    var le = pt(sh[0], sh[1], mir(o.lua != null ? o.lua : 115), 19 * s);
    var lh = pt(le[0], le[1], mir(o.lfa != null ? o.lfa : 85), 18 * s);
    var re = pt(sh[0], sh[1], mir(o.rua != null ? o.rua : 65), 19 * s);
    var rh = pt(re[0], re[1], mir(o.rfa != null ? o.rfa : 45), 18 * s);

    if (o.shadowY) {
      var dist = Math.max(0, o.shadowY - Math.max(lf[1], rf[1]));
      var sw = clamp(28 * s - dist * 0.2, 10, 34);
      ctx.fillStyle = "rgba(15,23,42,0.22)";
      ctx.beginPath(); ctx.ellipse(o.x, o.shadowY, sw, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
    var shirt = o.shirt || C.shirt;
    /* Arka kol & bacak */
    kapsul(ctx, sh[0], sh[1], le[0], le[1], 5.5 * s, shirt);
    kapsul(ctx, le[0], le[1], lh[0], lh[1], 4.8 * s, C.skin);
    kapsul(ctx, hip[0], hip[1], lk[0], lk[1], 6.5 * s, C.pants);
    kapsul(ctx, lk[0], lk[1], lf[0], lf[1], 5.8 * s, C.pants);
    kapsul(ctx, lf[0], lf[1], lf[0] + 9 * s * f, lf[1] + 1, 4.2 * s, C.shoe);
    /* Gövde */
    kapsul(ctx, hip[0], hip[1], sh[0], sh[1], 11.5 * s, shirt);
    /* Ön bacak */
    kapsul(ctx, hip[0], hip[1], rk[0], rk[1], 6.5 * s, C.pants);
    kapsul(ctx, rk[0], rk[1], rf[0], rf[1], 5.8 * s, C.pants);
    kapsul(ctx, rf[0], rf[1], rf[0] + 9 * s * f, rf[1] + 1, 4.2 * s, C.shoe);
    /* Kafa */
    kafaCiz(ctx, head[0], head[1], 18 * s, f, o.expr || "happy");
    /* Ön kol */
    kapsul(ctx, sh[0], sh[1], re[0], re[1], 5.5 * s, shirt);
    kapsul(ctx, re[0], re[1], rh[0], rh[1], 4.8 * s, C.skin);

    return { hip: hip, sh: sh, head: head, lh: lh, rh: rh, lf: lf, rf: rf };
  }

  function arabaCiz(ctx, cx, cy, col, t) {
    ctx.save();
    ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(cx - 44, cy - 12, 88, 26, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 26, cy - 12); ctx.lineTo(cx - 12, cy - 30); ctx.lineTo(cx + 16, cy - 30); ctx.lineTo(cx + 28, cy - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath(); ctx.moveTo(cx - 18, cy - 14); ctx.lineTo(cx - 9, cy - 26); ctx.lineTo(cx + 13, cy - 26); ctx.lineTo(cx + 20, cy - 14); ctx.closePath(); ctx.fill();
    [cx - 24, cx + 24].forEach(function (wx) {
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(wx, cy + 14, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.metalL; ctx.beginPath(); ctx.arc(wx, cy + 14, 5.5, 0, Math.PI * 2); ctx.fill();
      var p1 = pt(wx, cy + 14, t * 720, 5);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(wx, cy + 14); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    });
    ctx.restore();
  }

  function efektCiz(ctx, W, H, fx, t) {
    var ph = t * Math.PI * 2;
    ctx.save();
    if (fx === "rain") {
      ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 2.5;
      for (var r = 0; r < 18; r++) {
        var rx = (r * 31 + 12) % W, ry = ((r * 43 + t * H * 1.4) % (H * 0.85));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 11); ctx.stroke();
      }
    } else if (fx === "snow") {
      ctx.fillStyle = "#ffffff";
      for (var sn = 0; sn < 18; sn++) {
        var sx = (sn * 37 + Math.sin(ph + sn) * 10) % W, sy = ((sn * 47 + t * H) % (H * 0.88));
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (fx === "sun") {
      ctx.fillStyle = C.gold; ctx.strokeStyle = C.amber; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(W - 34, 30, 16 + Math.sin(ph) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (fx === "sparkles") {
      ctx.fillStyle = C.gold;
      [[48, 42], [W - 48, 38], [66, 98], [W - 60, 92]].forEach(function (p, idx) {
        var sr = 6 + Math.abs(Math.sin(ph + idx)) * 5;
        ctx.beginPath(); ctx.moveTo(p[0], p[1] - sr); ctx.lineTo(p[0] + sr * 0.35, p[1] - sr * 0.35);
        ctx.lineTo(p[0] + sr, p[1]); ctx.lineTo(p[0] + sr * 0.35, p[1] + sr * 0.35);
        ctx.lineTo(p[0], p[1] + sr); ctx.lineTo(p[0] - sr * 0.35, p[1] + sr * 0.35);
        ctx.lineTo(p[0] - sr, p[1]); ctx.lineTo(p[0] - sr * 0.35, p[1] - sr * 0.35); ctx.closePath(); ctx.fill();
      });
    } else if (fx === "hearts") {
      ctx.fillStyle = C.red;
      for (var h = 0; h < 3; h++) {
        var hp = (t + h * 0.33) % 1;
        var hx = W * (0.28 + h * 0.22), hy = H * 0.48 - hp * 52;
        ctx.beginPath(); ctx.arc(hx - 5, hy, 5, 0, Math.PI * 2); ctx.arc(hx + 5, hy, 5, 0, Math.PI * 2);
        ctx.moveTo(hx - 9.5, hy + 2); ctx.lineTo(hx + 9.5, hy + 2); ctx.lineTo(hx, hy + 12); ctx.fill();
      }
    } else if (fx === "music") {
      ctx.fillStyle = C.rose; ctx.strokeStyle = C.rose; ctx.lineWidth = 2.5;
      for (var m = 0; m < 3; m++) {
        var mp = (t + m * 0.33) % 1;
        var mx = W * (0.25 + m * 0.24), my = H * 0.45 - mp * 48;
        ctx.beginPath(); ctx.ellipse(mx, my, 5, 3.8, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(mx + 4, my); ctx.lineTo(mx + 4, my - 16); ctx.lineTo(mx + 12, my - 13); ctx.stroke();
      }
    } else if (fx === "steam") {
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      for (var st = 0; st < 3; st++) {
        var sp = (t + st * 0.33) % 1;
        ctx.beginPath(); ctx.arc(W * 0.5 + (st - 1) * 18 + Math.sin(sp * 6) * 6, H * 0.52 - sp * 48, 6 + sp * 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (fx === "fire") {
      var fh = 24 + Math.sin(ph * 2) * 8;
      ctx.fillStyle = C.red;
      ctx.beginPath(); ctx.moveTo(W * 0.5 - 22, H * 0.80); ctx.lineTo(W * 0.5, H * 0.80 - fh * 1.5); ctx.lineTo(W * 0.5 + 22, H * 0.80); ctx.fill();
      ctx.fillStyle = C.gold;
      ctx.beginPath(); ctx.moveTo(W * 0.5 - 12, H * 0.80); ctx.lineTo(W * 0.5, H * 0.80 - fh); ctx.lineTo(W * 0.5 + 12, H * 0.80); ctx.fill();
    } else if (fx === "wind") {
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      for (var w = 0; w < 3; w++) {
        var lx = ((t * W + w * 95) % (W + 50)) - 50, ly = 36 + w * 26;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 42, ly); ctx.stroke();
      }
    } else if (fx === "zzz") {
      ctx.fillStyle = C.gold; ctx.font = "800 15px system-ui,sans-serif";
      for (var z = 0; z < 3; z++) {
        var zp = (t + z * 0.33) % 1;
        ctx.fillText("Z", W * 0.56 + z * 16 + zp * 12, H * 0.45 - zp * 42);
      }
    }
    ctx.restore();
  }

  function balonCiz(ctx, x, y, text) {
    if (!text) return;
    ctx.save();
    ctx.font = "800 12px system-ui,sans-serif";
    var tw = Math.min(120, ctx.measureText(text).width + 18);
    var bx = clamp(x - tw / 2, 8, ctx.canvas.width - tw - 8);
    var by = clamp(y - 28, 6, ctx.canvas.height - 46);
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, tw, 24, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, bx + tw / 2, by + 12.5);
    ctx.restore();
  }

  function kareCiz(ctx, W, H, sahne, t) {
    var ph = t * Math.PI * 2, s = Math.sin(ph), p = 0.5 - 0.5 * Math.cos(ph);
    var capH = (sahne.showCaption && (sahne.captionEn || sahne.captionTr)) ? 34 : 0;
    var shH = H - capH;
    var gy = shH * 0.84; /* zemin çizgisi */
    var cy = gy - 48;    /* normal kalça yüksekliği */
    var act = sahne.action || "walk";
    var expr = sahne.expr || "happy";

    ctx.clearRect(0, 0, W, H);
    mekanCiz(ctx, W, shH, sahne.bg || "park", t);

    var cx = W * 0.5;
    var anchor = { x: cx, y: cy - 42 };

    /* Özel sahne & eklemli hareket koreografisi */
    if (act === "pour") {
      var lvl = 0.15 + 0.72 * t;
      ctx.fillStyle = "#fff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx + 8, gy - 54, 58, 52, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.amber;
      var top = gy - 6 - lvl * 42;
      ctx.fillRect(cx + 12, top, 50, gy - 6 - top);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx - 2, gy - 84); ctx.lineTo(cx + 35, top); ctx.stroke();
      ctx.fillStyle = C.red; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx - 42, gy - 96, 36, 26, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      anchor = { x: cx, y: gy - 110 };
    } else if (act === "chop") {
      ctx.fillStyle = C.woodL; ctx.strokeStyle = C.woodD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 95, gy - 26, 190, 26, 8); ctx.fill(); ctx.stroke();
      var cyc = (t * 2) % 1, ky = gy - 38 - 34 * Math.abs(Math.sin(cyc * Math.PI));
      ctx.fillStyle = C.coral; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(cx - 72, gy - 38, 86, 20, 8); ctx.fill(); ctx.stroke();
      for (var k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.ellipse(cx + 26 + k * 18 + cyc * 8, gy - 28, 6, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = C.metalL;
      ctx.beginPath(); ctx.moveTo(cx + 14, ky - 22); ctx.lineTo(cx + 66, ky - 10); ctx.lineTo(cx + 66, ky + 10); ctx.lineTo(cx + 14, ky + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.fillRect(cx + 64, ky - 14, 34, 14);
      anchor = { x: cx, y: gy - 86 };
    } else if (act === "cook") {
      var fy = gy - 34 - Math.abs(s) * 10;
      ctx.fillStyle = "#334155"; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 60, fy, 114, 20, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx + 54, fy + 8); ctx.lineTo(cx + 102, fy + 2); ctx.stroke();
      var ty = fy - 10 - Math.abs(s) * 42;
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(cx - 18, ty, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(cx + 14, ty - 4, 9, 0, Math.PI * 2); ctx.fill();
      anchor = { x: cx, y: fy - 58 };
    } else if (act === "drive") {
      arabaCiz(ctx, cx + s * 10, gy - 22, C.red, t);
      anchor = { x: cx, y: gy - 68 };
    } else if (act === "fly") {
      var px = W * 0.16 + t * W * 0.68, py = shH * 0.44 - Math.sin(t * Math.PI) * 32;
      ctx.fillStyle = "#fff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px - 36, py); ctx.lineTo(px + 36, py - 6); ctx.lineTo(px + 46, py + 4); ctx.lineTo(px - 32, py + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.shirt; ctx.beginPath(); ctx.moveTo(px - 30, py); ctx.lineTo(px - 42, py - 18); ctx.lineTo(px - 16, py - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.teal; ctx.beginPath(); ctx.moveTo(px - 8, py + 4); ctx.lineTo(px + 14, py + 2); ctx.lineTo(px - 16, py + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
      anchor = { x: px, y: py - 26 };
    } else if (act === "swim") {
      var sx = cx + s * 8, sy = shH * 0.62 + Math.sin(ph * 2) * 3;
      kapsul(ctx, sx - 32, sy + 4, sx + 14, sy, 10, C.teal);
      kafaCiz(ctx, sx + 30, sy - 6, 15, 1, expr);
      var ex = sx + 10 + Math.cos(ph) * 24, ey = sy - 2 + Math.sin(ph) * 24;
      kapsul(ctx, sx + 10, sy - 2, ex, ey, 5, C.skin);
      anchor = { x: sx + 26, y: sy - 30 };
    } else if (act === "sleep") {
      ctx.fillStyle = C.shirt; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 88, gy - 38, 176, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(cx - 80, gy - 52, 48, 22, 8); ctx.fill(); ctx.stroke();
      kafaCiz(ctx, cx - 44, gy - 46, 20, 1, "sleep");
      anchor = { x: cx - 32, y: gy - 78 };
    } else if (act === "sneeze") {
      var tx = t < 0.45 ? -14 * (t / 0.45) : (t < 0.72 ? 20 : 8);
      var ty = t < 0.45 ? -8 * (t / 0.45) : (t < 0.72 ? 10 : 4);
      var exNow = t < 0.45 ? "surprised" : (t < 0.72 ? "sneeze_shut" : "sleep");
      kafaCiz(ctx, cx - 10 + tx, shH * 0.48 + ty, 38, 1, exNow);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
      ctx.fillRect(cx + 12, shH * 0.56, 28, 28); ctx.strokeRect(cx + 12, shH * 0.56, 28, 28);
      if (t >= 0.45 && t < 0.75) {
        var bp = (t - 0.45) / 0.30;
        ctx.fillStyle = C.water;
        [-16, 0, 16].forEach(function (ang) {
          var dp = pt(cx + 38, shH * 0.58, ang, 12 + bp * 46);
          ctx.beginPath(); ctx.arc(dp[0], dp[1], 5, 0, Math.PI * 2); ctx.fill();
        });
      }
      anchor = { x: cx, y: shH * 0.20 };
    } else if (act === "hug" || act === "give") {
      var sep = act === "hug" ? (1 - p) * 18 : 54;
      karakterCiz(ctx, { x: cx - 22 - sep, y: cy, scale: 0.9, facing: 1, rua: 28, rfa: 10, expr: expr, shirt: C.shirt, shadowY: gy });
      karakterCiz(ctx, { x: cx + 22 + sep, y: cy, scale: 0.9, facing: -1, rua: 28, rfa: 10, expr: "happy", shirt: C.rose, shadowY: gy });
      if (act === "give") {
        var gx = cx - 42 + t * 84;
        ctx.fillStyle = C.coral; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(gx - 14, cy - 26, 28, 24, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.gold; ctx.fillRect(gx - 3, cy - 26, 6, 24);
      }
      anchor = { x: cx, y: cy - 72 };
    } else {
      /* Tam eklemli karakter + isteğe bağlı 2. kişi + sahne nesnesi */
      var k1 = { x: sahne.people === 2 ? cx - 46 : cx, y: cy, scale: 0.96, facing: 1, expr: expr, shirt: C.shirt, shadowY: gy };
      if (act === "run") {
        k1.y = cy - Math.abs(s) * 11; k1.lean = 18;
        k1.lt = 90 + s * 44; k1.ls = 105 + s * 32; k1.rt = 90 - s * 44; k1.rs = 105 - s * 32;
        k1.lua = 95 - s * 48; k1.lfa = 45 - s * 35; k1.rua = 95 + s * 48; k1.rfa = 45 + s * 35;
      } else if (act === "walk") {
        k1.y = cy - Math.abs(s) * 5; k1.lean = 6;
        k1.lt = 90 + s * 28; k1.ls = 96 + s * 20; k1.rt = 90 - s * 28; k1.rs = 96 - s * 20;
        k1.lua = 92 - s * 28; k1.rua = 92 + s * 28;
      } else if (act === "jump") {
        var air = Math.max(0, Math.sin(t * Math.PI * 2));
        k1.y = cy - air * 44; k1.lua = -125; k1.lfa = -115; k1.rua = -55; k1.rfa = -65;
      } else if (act === "dance") {
        k1.x += s * 12; k1.y = cy - Math.abs(s) * 10; k1.lean = s * 14;
        k1.lua = -135 + s * 40; k1.rua = -45 + s * 40;
      } else if (act === "wave") {
        k1.rua = -50 + s * 28; k1.rfa = -85 + s * 35;
      } else if (act === "clap") {
        k1.lua = 45 - Math.abs(s) * 20; k1.lfa = 10; k1.rua = 45 - Math.abs(s) * 20; k1.rfa = 10;
      } else if (act === "laugh" || act === "cry" || act === "shout" || act === "sing" || act === "yawn" || act === "think") {
        k1.y = cy - (act === "laugh" ? Math.abs(Math.sin(ph * 2)) * 8 : 0);
        if (act === "cry") k1.expr = "sad";
        else if (act === "laugh" || act === "sing") k1.expr = "laugh";
        else if (act === "yawn") k1.expr = "surprised";
        else if (act === "shout") { k1.expr = "angry"; k1.rua = -30; k1.rfa = -20; }
        else if (act === "think") { k1.expr = "flat"; k1.rua = 45; k1.rfa = -125; }
      } else if (act === "push") {
        var shf = p * 34; k1.x = cx - 48 + shf; k1.lean = 28; k1.rua = 14; k1.rfa = 0; k1.lua = 18; k1.lfa = 4;
        ctx.fillStyle = C.woodL; ctx.strokeStyle = C.woodD; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(k1.x + 36, gy - 64, 62, 64, 6); ctx.fill(); ctx.stroke();
      } else if (act === "pull") {
        var shf2 = -p * 30; k1.x = cx - 44 + shf2; k1.lean = -22; k1.rua = 22; k1.rfa = 12;
        ctx.strokeStyle = C.woodD; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(k1.x + 28, cy - 18); ctx.lineTo(cx + 42 + shf2, gy - 32); ctx.stroke();
        ctx.fillStyle = C.woodL; ctx.beginPath(); ctx.roundRect(cx + 42 + shf2, gy - 60, 56, 60, 6); ctx.fill(); ctx.stroke();
      } else if (act === "lift") {
        k1.lua = -125 - p * 20; k1.lfa = -100; k1.rua = -55 + p * 20; k1.rfa = -80;
        ctx.fillStyle = C.woodL; ctx.strokeStyle = C.woodD; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(k1.x - 24, cy - 82 - p * 16, 48, 36, 6); ctx.fill(); ctx.stroke();
      } else if (act === "sit") {
        ctx.fillStyle = C.wood; ctx.fillRect(k1.x - 28, gy - 64, 10, 64); ctx.fillRect(k1.x - 28, gy - 30, 52, 10);
        k1.y = cy + 12; k1.lt = 16; k1.ls = 90; k1.rt = 16; k1.rs = 90;
      } else if (act === "climb") {
        ctx.strokeStyle = C.woodD; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(k1.x - 22, 16); ctx.lineTo(k1.x - 22, gy); ctx.moveTo(k1.x + 22, 16); ctx.lineTo(k1.x + 22, gy); ctx.stroke();
        for (var ry = 28; ry < gy; ry += 24) { ctx.beginPath(); ctx.moveTo(k1.x - 22, ry); ctx.lineTo(k1.x + 22, ry); ctx.stroke(); }
        k1.y = cy - t * 34; k1.shadowY = 0; k1.lua = -125 + s * 30; k1.rua = -55 - s * 30;
      } else if (act === "fall") {
        k1.y = 42 + (t * t) * (cy - 18); k1.lean = 22 + t * 55; k1.expr = "surprised";
      } else if (act === "kick") {
        var sw = Math.sin(Math.min(1, t * 2) * Math.PI);
        k1.x = cx - 44; k1.rt = 90 - sw * 56; k1.rs = 100 - sw * 78;
        var bp = Math.max(0, (t - 0.22) / 0.78);
        var bx = k1.x + 36 + bp * 125, by = gy - 12 - Math.sin(bp * Math.PI) * 62;
        ctx.fillStyle = "#fff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (act === "type" || act === "read" || act === "eat") {
        ctx.fillStyle = C.woodL; ctx.strokeStyle = C.woodD; ctx.lineWidth = 3;
        ctx.fillRect(k1.x + 16, gy - 44, 78, 44); ctx.strokeRect(k1.x + 16, gy - 44, 78, 44);
        k1.rua = 45 + Math.sin(ph * 2) * 12; k1.rfa = 10;
        if (act === "type") {
          ctx.fillStyle = C.ink; ctx.fillRect(k1.x + 30, gy - 68, 42, 24);
          ctx.fillStyle = "#bae6fd"; ctx.fillRect(k1.x + 34, gy - 64, 34, 16);
        } else if (act === "read") {
          ctx.fillStyle = "#fff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
          ctx.fillRect(k1.x + 28, gy - 60, 40, 18); ctx.strokeRect(k1.x + 28, gy - 60, 40, 18);
        } else {
          ctx.fillStyle = "#fff"; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(k1.x + 48, gy - 46, 20, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else if (act === "win") {
        k1.y = cy - Math.abs(s) * 14; k1.lua = -125; k1.rua = -55; k1.expr = "laugh";
        ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(k1.x, k1.y - 84, 14, 0, Math.PI); ctx.fill(); ctx.stroke();
      }

      var j1 = karakterCiz(ctx, k1);
      anchor = { x: j1.head[0], y: j1.head[1] - 24 };

      /* Ağlama gözyaşları */
      if (act === "cry") {
        ctx.fillStyle = C.water;
        var dy = (t * 28) % 24;
        ctx.beginPath(); ctx.arc(j1.head[0] - 4, j1.head[1] + 4 + dy, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(j1.head[0] + 6, j1.head[1] + 6 + dy, 3, 0, Math.PI * 2); ctx.fill();
      }

      /* 2. karakter (varsa) */
      if (sahne.people === 2) {
        karakterCiz(ctx, {
          x: cx + 48, y: cy - Math.abs(Math.cos(ph)) * (act === "dance" || act === "run" ? 10 : 4),
          scale: 0.92, facing: -1,
          lt: 90 - s * (act === "walk" || act === "run" ? 28 : 6),
          rt: 90 + s * (act === "walk" || act === "run" ? 28 : 6),
          rua: act === "wave" || act === "dance" ? -55 - s * 26 : 65,
          rfa: act === "wave" || act === "dance" ? -80 : 45,
          expr: "happy", shirt: C.teal, shadowY: gy
        });
      }
    }

    /* Hava durumu & efektler */
    if (sahne.fx && sahne.fx !== "none") efektCiz(ctx, W, shH, sahne.fx, t);

    /* Konuşma balonu */
    if (sahne.bubble) balonCiz(ctx, anchor.x + 22, anchor.y, sahne.bubble);

    /* Altyazı şeridi */
    if (capH > 0) {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, shH, W, capH);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (sahne.captionEn) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 11.5px system-ui,sans-serif";
        var enTxt = sahne.captionEn.length > 44 ? sahne.captionEn.slice(0, 43) + "…" : sahne.captionEn;
        ctx.fillText(enTxt, W / 2, shH + (sahne.captionTr ? 11 : 17));
      }
      if (sahne.captionTr) {
        ctx.fillStyle = "#5eead4";
        ctx.font = "700 10px system-ui,sans-serif";
        var trTxt = sahne.captionTr.length > 48 ? sahne.captionTr.slice(0, 47) + "…" : sahne.captionTr;
        ctx.fillText(trTxt, W / 2, shH + 24);
      }
    }
  }

  function gifUret(sahne) {
    var EW = 260, EH = 176, KARE = 14;
    var c = document.createElement("canvas");
    c.width = EW; c.height = EH;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    var frames = [];
    for (var i = 0; i < KARE; i++) {
      kareCiz(ctx, EW, EH, sahne, i / KARE);
      frames.push(ctx.getImageData(0, 0, EW, EH).data);
    }
    var delayCs = Math.round(9 / (sahne.speed || 1));
    var u8 = gifKodla(frames, EW, EH, delayCs);
    return {
      bytes: u8,
      size: u8.length,
      dataUrl: u8ToDataUrl(u8),
      blob: new Blob([u8], { type: "image/gif" })
    };
  }

  /* =========================================================================
     4) STÜDYO ARAYÜZÜ & MODAL
     ========================================================================= */
  var ORNEKLER = [
    ["She is pouring hot tea in the kitchen while it is raining.", "Yağmur yağarken mutfakta sıcak çay döküyor."],
    ["He kicked the soccer ball and scored a winning goal!", "Futbol topuna şut çekti ve galibiyet golünü attı!"],
    ["Two friends hugged happily at the airport.", "İki arkadaş havalimanında mutlulukla sarıldı."],
    ["I sneezed loudly in the office.", "Ofiste yüksek sesle hapşırdım."],
    ["They are dancing together under the night stars.", "Gece yıldızların altında birlikte dans ediyorlar."],
    ["He is pushing a heavy box across the room.", "Odada ağır bir kutuyu itiyor."]
  ];

  function kur(kap, opts) {
    if (!kap) return;
    opts = opts || {};
    var hedefAnahtar = opts.hedefAnahtar || "";
    var sahne = cevrimdisiSahnele(opts.en || ORNEKLER[0][0], opts.tr || ORNEKLER[0][1]);
    var sonGif = null;
    var rafId = 0, t0 = performance.now();

    function durdur() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }

    function secenekHtml(list, val) {
      return list.map(function (x) {
        return '<option value="' + esc(x[0]) + '"' + (x[0] === val ? ' selected' : '') + '>' + esc(x[1]) + '</option>';
      }).join("");
    }

    function ciz() {
      durdur();
      var giphyVar = !!(global.DHMedya && DHMedya.giphyKey && DHMedya.giphyKey());
      kap.innerHTML =
        '<div class="pl-card" style="background:#ffffff;color:#0f172a">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2 style="margin:0;color:#1e1b4b">🎬 Cümleden Özel GIF Üretici</h2>' +
            '<span class="pl-badge ok">' + (aiVar() ? "✨ AI Sahne Yönetmeni Aktif" : "⚡ Çevrimdışı Anlık Motor") + '</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin:0 0 10px;color:#334155">Herhangi bir İngilizce cümle yaz → program sahneyi kurup tarayıcında <b>gerçek 14 kareli .gif</b> dosyası üretsin. İster indir, ister o cümleye/fiile kalıcı bağla!</p>' +

          '<div style="display:grid;gap:8px;margin-bottom:10px">' +
            '<input id="guEn" type="text" value="' + esc(sahne.captionEn) + '" placeholder="İngilizce cümle yaz (ör. She is pouring hot tea while it is raining)" style="width:100%;padding:11px 13px;border:2px solid #6366f1;border-radius:12px;font:700 15px/1.3 inherit;background:#fff;color:#0f172a">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<input id="guTr" type="text" value="' + esc(sahne.captionTr) + '" placeholder="Türkçe anlamı (isteğe bağlı — AI otomatik doldurabilir)" style="flex:1;min-width:200px;padding:9px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font:600 13.5px/1.3 inherit;background:#fff;color:#0f172a">' +
              '<button type="button" id="guYonet" class="pl-btn" style="padding:10px 16px">✨ Sahneyi Oluştur</button>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px">' +
            ORNEKLER.map(function (o, idx) {
              return '<button type="button" data-guorn="' + idx + '" style="padding:5px 9px;border-radius:99px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font:700 11.5px/1.2 inherit;cursor:pointer">💡 ' + esc(o[0].slice(0, 32)) + '…</button>';
            }).join("") +
          '</div>' +

          '<div style="display:grid;grid-template-columns:minmax(260px,340px) 1fr;gap:14px;align-items:start" id="guGrid">' +
            '<div>' +
              '<div style="position:relative;border-radius:14px;overflow:hidden;border:2px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
                '<canvas id="guCanvas" width="320" height="216" style="width:100%;height:auto;display:block"></canvas>' +
              '</div>' +
              '<div id="guDurum" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#0f766e">Canlı önizleme oynuyor — istediğin detayı sağdan değiştirebilirsin.</div>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Mekan<select id="guBg" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a">' + secenekHtml(MEKANLAR, sahne.bg) + '</select></label>' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Hareket<select id="guAct" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a">' + secenekHtml(HAREKETLER, sahne.action) + '</select></label>' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Yüz İfadesi<select id="guExp" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a">' + secenekHtml(IFADELER, sahne.expr) + '</select></label>' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Hava / Efekt<select id="guFx" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a">' + secenekHtml(EFEKTLER, sahne.fx) + '</select></label>' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Kişi Sayısı<select id="guPpl" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a"><option value="1"' + (sahne.people === 1 ? ' selected' : '') + '>👤 1 Kişi</option><option value="2"' + (sahne.people === 2 ? ' selected' : '') + '>👥 2 Kişi</option></select></label>' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Hız<select id="guSpd" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a"><option value="0.6"' + (sahne.speed < 0.8 ? ' selected' : '') + '>🐢 Yavaş</option><option value="1"' + (sahne.speed === 1 ? ' selected' : '') + '>⚡ Normal</option><option value="1.5"' + (sahne.speed > 1.2 ? ' selected' : '') + '>🚀 Hızlı</option></select></label>' +
              '<label style="font-size:12px;font-weight:800;color:#334155">Konuşma Balonu<input id="guBub" type="text" maxlength="18" value="' + esc(sahne.bubble || "") + '" placeholder="ör. Achoo! / Goal!" style="width:100%;margin-top:3px;padding:7px;border:1px solid #94a3b8;border-radius:8px;font:600 13px inherit;background:#fff;color:#0f172a"></label>' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:#334155;padding-top:18px;cursor:pointer"><input id="guCap" type="checkbox"' + (sahne.showCaption ? ' checked' : '') + '> Altyazıyı GIF\'e göm</label>' +
            '</div>' +
          '</div>' +

          '<div class="pl-row" style="margin-top:14px">' +
            '<button type="button" id="guUretBtn" class="pl-btn ok">🎞️ Gerçek .gif Oluştur &amp; İndir</button>' +
            '<button type="button" id="guBaglaBtn" class="pl-btn">📌 ' + (hedefAnahtar ? ('"' + esc(hedefAnahtar) + '" Kartına Bağla') : 'Bu Cümleye / Fiile Bağla') + '</button>' +
            (giphyVar ? '<button type="button" id="guGiphyBtn" class="pl-btn sec">🔍 GIPHY\'den Gerçek GIF Öner</button>' : '') +
          '</div>' +

          '<div id="guCikti" style="margin-top:12px"></div>' +
        '</div>';

      /* Mobil tek sütun uyumu */
      var gr = kap.querySelector("#guGrid");
      if (gr && global.innerWidth < 640) gr.style.gridTemplateColumns = "1fr";

      /* Canlı animasyon döngüsü */
      var cv = kap.querySelector("#guCanvas");
      var ctx = cv.getContext("2d");
      t0 = performance.now();
      function dongu(now) {
        if (!cv.isConnected) { durdur(); return; }
        var periyot = 1250 / (sahne.speed || 1);
        var t = ((now - t0) % periyot) / periyot;
        kareCiz(ctx, cv.width, cv.height, sahne, t);
        rafId = requestAnimationFrame(dongu);
      }
      rafId = requestAnimationFrame(dongu);

      function okuForm() {
        sahne.captionEn = (kap.querySelector("#guEn").value || "").trim();
        sahne.captionTr = (kap.querySelector("#guTr").value || "").trim();
        sahne.bg = kap.querySelector("#guBg").value;
        sahne.action = kap.querySelector("#guAct").value;
        sahne.expr = kap.querySelector("#guExp").value;
        sahne.fx = kap.querySelector("#guFx").value;
        sahne.people = +kap.querySelector("#guPpl").value || 1;
        sahne.speed = +kap.querySelector("#guSpd").value || 1;
        sahne.bubble = (kap.querySelector("#guBub").value || "").trim();
        sahne.showCaption = !!kap.querySelector("#guCap").checked;
      }

      ["#guBg", "#guAct", "#guExp", "#guFx", "#guPpl", "#guSpd", "#guCap"].forEach(function (sel) {
        var el = kap.querySelector(sel); if (el) el.onchange = okuForm;
      });
      ["#guEn", "#guTr", "#guBub"].forEach(function (sel) {
        var el = kap.querySelector(sel); if (el) el.oninput = okuForm;
      });

      kap.querySelectorAll("[data-guorn]").forEach(function (b) {
        b.onclick = function () {
          var o = ORNEKLER[+b.getAttribute("data-guorn")];
          sahne = cevrimdisiSahnele(o[0], o[1]);
          ciz();
        };
      });

      var yonBtn = kap.querySelector("#guYonet");
      yonBtn.onclick = function () {
        var enVal = (kap.querySelector("#guEn").value || "").trim();
        var trVal = (kap.querySelector("#guTr").value || "").trim();
        if (!enVal) return;
        yonBtn.disabled = true; yonBtn.textContent = "⏳ Sahne kuruluyor…";
        aiSahnele(enVal, trVal).then(function (res) {
          sahne = res.sahne;
          ciz();
          var dm = kap.querySelector("#guDurum");
          if (dm) dm.textContent = res.kaynak === "ai"
            ? "✨ Yapay zekâ yönetmeni cümleye göre sahneyi kurdu! İstediğin parçayı düzenleyip .gif olarak kaydedebilirsin."
            : "⚡ Sahne cümleden otomatik kuruldu! Dilersen hareketi veya mekanı sağdan ince ayar yap.";
        });
      };

      kap.querySelector("#guUretBtn").onclick = function () {
        okuForm();
        var dm = kap.querySelector("#guDurum");
        if (dm) dm.textContent = "⏳ 14 karelik gerçek .gif dosyası kodlanıyor…";
        setTimeout(function () {
          sonGif = gifUret(sahne);
          var kb = (sonGif.size / 1024).toFixed(1);
          var dosyaAd = (sahne.captionEn || "dilharita").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "sahne";
          var url = URL.createObjectURL(sonGif.blob);
          var a = document.createElement("a");
          a.href = url; a.download = dosyaAd + ".gif";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
          if (dm) dm.textContent = "✓ Gerçek .gif oluşturuldu ve indirildi (" + kb + " KB · 14 kare · GIF89a)!";
          var cik = kap.querySelector("#guCikti");
          if (cik) {
            cik.innerHTML =
              '<div style="padding:12px;border-radius:12px;background:#ecfdf5;color:#0f172a;border:1.5px solid #86efac;display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
                '<img src="' + sonGif.dataUrl + '" alt="Üretilen GIF" style="width:150px;height:auto;border-radius:10px;border:1px solid #cbd5e1">' +
                '<div style="flex:1;min-width:180px">' +
                  '<b style="color:#14532d">🎉 Gerçek .gif Hazır (' + kb + ' KB)</b>' +
                  '<div style="font-size:12.5px;color:#334155;margin-top:3px">Dosya bilgisayarına indirildi. İstersen yukarıdaki "📌 Kartına Bağla" düğmesiyle uygulama içi kartlara da kalıcı ekleyebilirsin.</div>' +
                '</div>' +
              '</div>';
          }
          if (global.DHTema) global.DHTema.ses("dogru");
        }, 30);
      };

      kap.querySelector("#guBaglaBtn").onclick = function () {
        okuForm();
        var k = hedefAnahtar || sahne.captionEn;
        if (!k) return;
        sonGif = gifUret(sahne);
        if (global.DHMedya && DHMedya.ozelGifKaydet) {
          DHMedya.ozelGifKaydet(k, sonGif.dataUrl).then(function () {
            var dm = kap.querySelector("#guDurum");
            if (dm) dm.textContent = '✓ "' + k + '" için özel GIF kalıcı olarak kaydedildi (' + (sonGif.size / 1024).toFixed(1) + ' KB)!';
            if (global.DHTema) global.DHTema.ses("dogru");
            if (opts.onSaved) opts.onSaved(sonGif.dataUrl, k);
          });
        }
      };

      var gb = kap.querySelector("#guGiphyBtn");
      if (gb) gb.onclick = function () {
        okuForm();
        var q = sahne.giphyQuery || sahne.action || sahne.captionEn;
        var cik = kap.querySelector("#guCikti");
        if (cik) cik.innerHTML = '<div style="font-size:13px;color:#475569">🔍 GIPHY\'de "' + esc(q) + '" aranıyor…</div>';
        var key = DHMedya.giphyKey();
        fetch("https://api.giphy.com/v1/gifs/search?api_key=" + encodeURIComponent(key) + "&q=" + encodeURIComponent(q) + "&limit=6&rating=g&lang=en")
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var list = (j && j.data) || [];
            if (!list.length) { cik.innerHTML = '<p class="pl-sub">GIPHY sonucu bulunamadı — yukarıdaki kendi ürettiğin .gif harika çalışır!</p>'; return; }
            cik.innerHTML =
              '<div style="font-size:12.5px;font-weight:800;color:#1e1b4b;margin-bottom:6px">🎞️ GIPHY Önerileri ("' + esc(q) + '") — bağlamak için birine tıkla:</div>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:8px">' +
                list.map(function (g) {
                  var u = g.images && ((g.images.fixed_height_small && g.images.fixed_height_small.url) || (g.images.downsized_medium && g.images.downsized_medium.url));
                  if (!u) return "";
                  return '<button type="button" data-gugip="' + esc(u) + '" style="padding:0;border:2px solid #cbd5e1;border-radius:10px;overflow:hidden;cursor:pointer;background:#0f172a;height:96px"><img src="' + esc(u) + '" style="width:100%;height:100%;object-fit:cover;display:block"></button>';
                }).join("") +
              '</div>';
            cik.querySelectorAll("[data-gugip]").forEach(function (b) {
              b.onclick = function () {
                var u = b.getAttribute("data-gugip");
                var k = hedefAnahtar || sahne.captionEn;
                if (global.DHMedya && DHMedya.ozelGifKaydet) {
                  DHMedya.ozelGifKaydet(k, u).then(function () {
                    var dm = kap.querySelector("#guDurum");
                    if (dm) dm.textContent = '✓ Seçilen GIPHY GIF\'i "' + k + '" için kalıcı kaydedildi!';
                    if (opts.onSaved) opts.onSaved(u, k);
                  });
                }
              };
            });
          }).catch(function () { if (cik) cik.innerHTML = '<p class="pl-sub">GIPHY bağlantısı kurulamadı.</p>'; });
      };
    }

    ciz();
    return { durdur: durdur };
  }

  function modalAc(en, tr, hedefAnahtar, onSaved) {
    var eski = document.getElementById("dhGifUretModal");
    if (eski) eski.remove();
    var ov = document.createElement("div");
    ov.id = "dhGifUretModal";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483500;background:rgba(15,23,42,.78);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto";
    ov.innerHTML =
      '<div style="width:min(760px,100%);max-height:94vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:18px;padding:10px;box-shadow:0 24px 60px rgba(0,0,0,.4);position:relative">' +
        '<button type="button" id="dhGuKapat" style="position:sticky;top:6px;float:right;z-index:5;width:36px;height:36px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:18px;cursor:pointer">✕</button>' +
        '<div id="dhGuIc"></div>' +
      '</div>';
    document.body.appendChild(ov);
    var inst = kur(ov.querySelector("#dhGuIc"), {
      en: en || "", tr: tr || "", hedefAnahtar: hedefAnahtar || en || "",
      onSaved: function (dataUrl, k) {
        if (onSaved) onSaved(dataUrl, k);
      }
    });
    function kapat() { if (inst && inst.durdur) inst.durdur(); ov.remove(); }
    ov.querySelector("#dhGuKapat").onclick = kapat;
    ov.onclick = function (e) { if (e.target === ov) kapat(); };
  }

  global.DHGifUretici = {
    SURUM: "2",
    MEKANLAR: MEKANLAR,
    HAREKETLER: HAREKETLER,
    IFADELER: IFADELER,
    EFEKTLER: EFEKTLER,
    gifKodla: gifKodla,
    cevrimdisiSahnele: cevrimdisiSahnele,
    aiSahnele: aiSahnele,
    kareCiz: kareCiz,
    gifUret: gifUret,
    kur: kur,
    modalAc: modalAc
  };
})(typeof window !== "undefined" ? window : globalThis);
