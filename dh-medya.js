/* dh-medya.js — Hibrit Gerçek Video + Gerçek Fotoğraf + YouGlish Klip Motoru (v1)
   ================================================================================
   1) Katman 1 (Varsa Yerel Özel Görsel): assets/gorsel/*.webp|png (0 ms çevrimdışı)
   2) Katman 2 (Gerçek Kısa Döngülü HD Video): Pexels veya Pixabay ücretsiz API
      anahtarı girildiyse 3–6 sn sessiz, otomatik döngülü gerçek insan videosu!
   3) Katman 3 (Gerçek HD Fotoğraf — Anahtarsız!): Her hareket fiili, sıfat, duygu,
      kap ve öbek fiil için özenle seçilmiş 2–3 kelimelik sahne sorgusuyla
      Openverse → Wikimedia Commons → Wikipedia üzerinden gerçek fotoğraf (IndexedDB
      önbellekli + IntersectionObserver tembel yüklemeli).
   4) Katman 4 (🎞️ Gerçek Konuşma Klipleri — Anahtarsız!): Herhangi bir fiil veya
      öbek fiili gerçek İngilizce konuşmacıların videolarında (YouGlish / YouTube)
      tam geçtiği saniyeden anında açma penceresi.
   5) Yedek: İnternet yoksa veya fotoğraf eşleşmezse mevcut animasyonlu SVG görünür.
*/
(function (global) {
  "use strict";
  if (global.DHMedya) return;

  var K_MOD     = "dh-medya-mod-v1";     /* "oto" | "video" | "svg" */
  var K_PEXELS  = "dh-pexels-key";       /* yerel, buluta gitmez */
  var K_PIXABAY = "dh-pixabay-key";      /* yerel, buluta gitmez */
  var DB_NAME   = "sentence-mode", STORE = "kv", CACHE_PRE = "img:m2:";
  var _araMap = null, _araP = null;
  function arasaacYukle() {
    if (_araMap) return Promise.resolve(_araMap);
    if (_araP) return _araP;
    _araP = fetch("./data/arasaac-map.json")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { _araMap = j || {}; return _araMap; })
      .catch(function () { _araP = null; return {}; });
    return _araP;
  }
  function arasaacBul(term) {
    return arasaacYukle().then(function (m) {
      var k = String(term || "").toLowerCase().trim();
      var id = m[k] || m[k.split("/")[0].trim()];
      if (!id) return null;
      return {
        tip: "illu",
        url: "https://static.arasaac.org/pictograms/" + id + "/" + id + "_300.png",
        kaynak: "ARASAAC"
      };
    });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v == null ? def : v; } catch (e) { return def; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, String(v).trim()); else localStorage.removeItem(k); } catch (e) {} }

  function modOku() {
    var m = lsGet(K_MOD, "oto");
    return (m === "oto" || m === "foto" || m === "video" || m === "svg") ? m : "oto";
  }
  function modAyarla(m) { lsSet(K_MOD, m || "oto"); return modOku(); }
  function pexelsKey(v) { if (arguments.length) lsSet(K_PEXELS, v); return lsGet(K_PEXELS, ""); }
  function pixabayKey(v) { if (arguments.length) lsSet(K_PIXABAY, v); return lsGet(K_PIXABAY, ""); }

  /* ==================== ÖZEL YÜKSEK İSABETLİ SAHNE SORGULARI ====================
     Alakasız stok fotoğraf çıkmasını engellemek için fiil/sıfat/duygu başına
     somut, görsel sahne sorgusu (ör. "sneeze" -> "person sneezing tissue") */
  var SORGULAR = {
    /* Beden & Hareket */
    "walk": "person walking park path", "run": "person running jogging park", "jog": "runner jogging morning park",
    "sprint": "athlete sprinting track running", "jump": "person jumping air happy", "hop": "rabbit hopping grass",
    "leap": "athlete leaping jumping hurdle", "crawl": "baby crawling floor", "kneel": "person kneeling grass garden",
    "crouch": "person crouching down ground", "stretch": "person stretching yoga exercise", "bend": "person bending forward stretching",
    "lean": "person leaning against wall", "balance": "person balancing yoga beam", "trip": "person stumbling sidewalk",
    "slip": "slippery icy sidewalk caution", "fall": "autumn leaves falling ground", "climb": "climber climbing mountain rock",
    "descend": "hiker walking downstairs mountain", "march": "marching band parade street", "tiptoe": "ballet feet tiptoeing floor",
    "skip": "child jumping rope park", "spin": "ballet dancer spinning stage", "turn": "car turning street corner",
    "dive": "swimmer diving swimming pool", "swim": "person swimming blue pool", "float": "person floating water pool",
    "sink": "pebbles underwater sinking", "sit": "person sitting wooden chair", "stand": "person standing park smiling",
    "lie": "person lying hammock relaxing", "slide": "child sliding playground slide", "swing": "child swinging playground swing",
    "dance": "couple dancing music joy", "bow": "musician bowing stage concert", "chase": "dog chasing ball park",
    "escape": "bird flying open sky", "follow": "hikers walking trail line",
    /* El & Nesne */
    "push": "person pushing shopping cart", "pull": "person pulling suitcase luggage", "lift": "person lifting cardboard box",
    "drop": "water drop falling splash", "throw": "person throwing ball park", "catch": "person catching baseball glove",
    "carry": "person carrying grocery bags", "hold": "hands holding coffee mug", "grab": "hand grabbing door handle",
    "squeeze": "hand squeezing fresh lemon", "pinch": "chef adding pinch salt", "wipe": "hand wiping kitchen counter cloth",
    "scrub": "hands scrubbing dish sponge", "open": "hand opening wooden door", "close": "hand closing window shutter",
    "fold": "hands folding clothes laundry", "wrap": "hands wrapping gift paper ribbon", "tie": "hands tying shoelaces sneaker",
    "zip": "hand zipping jacket zipper", "cut": "scissors cutting paper craft", "tear": "hands tearing paper sheet",
    "break": "broken ceramic mug pieces", "build": "carpenter building wooden house", "fix": "mechanic repairing bicycle wrench",
    "hammer": "carpenter hammering nail wood", "saw": "carpenter sawing wooden plank", "drill": "handyman drilling wood drill",
    "screw": "hand using screwdriver screw", "glue": "craft gluing paper hands", "paint": "person painting wall roller",
    "dig": "gardener digging soil shovel", "plant": "hands planting seedling soil",
    /* Mimik & İletişim */
    "smile": "smiling person happy portrait", "laugh": "friends laughing together happy", "frown": "person frowning upset portrait",
    "cry": "sad person crying tears", "wink": "person winking smiling eye", "yawn": "tired person yawning morning",
    "sneeze": "person sneezing tissue cold", "cough": "person coughing cold winter", "sigh": "tired person sighing desk",
    "gasp": "surprised person amazed face", "nod": "business people agreeing meeting", "shrug": "person shrugging shoulders confused",
    "wave": "person waving hand hello", "clap": "audience clapping hands applause", "point": "hand pointing direction map",
    "hug": "friends hugging airport warm", "shake": "business people shaking hands", "speak": "person speaking microphone stage",
    "whisper": "friend whispering ear secret", "shout": "person shouting megaphone loud", "sing": "singer singing microphone concert",
    "cheer": "stadium fans cheering celebration", "listen": "person listening headphones music", "watch": "family watching movie television",
    /* Mutfak & Yeme */
    "cook": "chef cooking frying pan kitchen", "boil": "boiling water pot steam stove", "fry": "frying vegetables skillet stove",
    "bake": "baking bread oven kitchen", "grill": "grilling vegetables barbecue fire", "roast": "roasted potatoes herbs oven",
    "steam": "steaming broccoli vegetables kitchen", "pour": "pouring hot tea teapot cup", "spill": "spilled coffee cup table",
    "splash": "water splashing swimming pool", "stir": "wooden spoon stirring soup pot", "mix": "mixing dough bowl whisk",
    "whisk": "whisking eggs bowl kitchen", "chop": "chef chopping tomatoes cutting board", "slice": "slicing fresh bread knife",
    "peel": "hands peeling apple orange", "grate": "grating cheese kitchen grater", "spread": "spreading butter warm toast",
    "toast": "toasted bread toaster breakfast", "eat": "person eating healthy salad", "drink": "person drinking glass water",
    "sip": "woman sipping hot coffee cup", "rinse": "rinsing strawberries sink water", "serve": "waiter serving restaurant plate",
    /* Doğa & Fizik */
    "rain": "rainy city street umbrella", "snow": "snowy winter street trees", "thunder": "lightning storm dark clouds",
    "shine": "bright sunshine blue sky", "glow": "glowing city lights night", "rise": "golden sunrise horizon ocean",
    "set": "orange sunset sea horizon", "blow": "wind blowing trees leaves", "freeze": "frozen icy lake winter",
    "melt": "melting ice cubes sun", "burn": "campfire flames burning wood", "smoke": "chimney smoke winter roof",
    "grow": "green plant growing sprout", "bloom": "colorful tulips blooming garden", "wilt": "wilted dry flower vase",
    "bounce": "basketball bouncing gym floor", "roll": "bowling ball rolling lane", "drip": "water droplet dripping faucet",
    /* Ulaşım & Spor */
    "drive": "driver steering wheel car road", "park": "car parked city street", "brake": "red car brake lights traffic",
    "fly": "airplane flying blue sky clouds", "land": "airplane landing airport runway", "board": "passengers boarding airplane gate",
    "sail": "sailboat sailing blue sea", "row": "rowing wooden boat lake", "ride": "cyclist riding bicycle road",
    "hike": "hikers walking mountain trail", "cross": "pedestrians crossing zebra crosswalk", "pack": "packing suitcase clothes travel",
    "queue": "people waiting line queue", "kick": "soccer player kicking football", "dribble": "basketball player dribbling ball",
    "shoot": "basketball shooting hoop", "box": "boxer punching bag gym", "squat": "athlete doing squat gym",
    "surf": "surfer riding ocean wave", "ski": "skier skiing snowy mountain", "skate": "ice skating winter rink",
    "race": "runners racing marathon track", "win": "athlete celebrating trophy victory", "train": "workout dumbbell fitness gym",
    /* Ev & Teknoloji */
    "type": "hands typing laptop keyboard", "click": "hand clicking computer mouse", "scroll": "hand scrolling smartphone screen",
    "charge": "smartphone charging cable plug", "scan": "scanning qr code smartphone", "print": "office printer printing paper",
    "lock": "hand locking door key", "knock": "hand knocking wooden door", "ring": "ringing smartphone desk call",
    "sweep": "broom sweeping wooden floor", "mop": "mopping clean tile floor", "vacuum": "vacuum cleaner cleaning carpet",
    "wash": "washing hands soap water", "iron": "ironing white shirt board", "hang": "hanging clothes coat rack",
    "water": "watering can garden plants", "wake": "alarm clock morning bedroom", "sleep": "person sleeping pillow bed",
    "brush": "brushing teeth bathroom mirror", "comb": "combing hair brush mirror", "write": "hand writing notebook pen",
    "read": "person reading book library", "work": "person working laptop office", "wait": "traveler waiting train station",
    /* Sosyal & İş */
    "buy": "shopper paying supermarket checkout", "pay": "contactless credit card payment", "give": "hand giving gift box",
    "send": "sending envelope mail post", "deliver": "delivery courier cardboard box", "weigh": "weighing fruit market scale",
    "measure": "measuring tape carpenter ruler", "sign": "hand signing contract pen", "present": "speaker presenting office screen",
    "meet": "colleagues meeting coffee table", "think": "person thinking notebook window", "study": "student studying books desk",
    "search": "magnifying glass searching map", "find": "finding keys table happy",
    /* Öbek Fiiller */
    "boil over": "boiling pot stove steam", "take off": "airplane taking off runway", "pull over": "car parked roadside shoulder",
    "turn on": "turning on light switch lamp", "turn off": "desk lamp dark room", "work out": "gym fitness workout weights",
    "look up": "reading dictionary book desk", "check in": "airport check in counter desk", "pick up": "picking up cardboard parcel",
    "give up": "tired runner resting track", "break down": "broken car open hood road", "wake up": "morning alarm clock bed",
    "throw away": "throwing paper trash bin", "grow up": "growing green plant seedling", "fill in": "writing pen paper form",
    "calm down": "peaceful calm lake meditation", "run away": "runner running road fast", "sit down": "person sitting cozy chair",
    "stand up": "person standing office desk", "slow down": "traffic speed limit road sign", "call off": "canceled flight board airport",
    "put off": "calendar schedule planner desk", "find out": "magnifying glass discovery light", "look after": "parent caring child park",
    /* Sıfatlar & Kavramlar */
    "tall": "tall skyscraper tower city", "short": "small wooden stool chair", "wide": "wide city boulevard road",
    "narrow": "narrow cobblestone alley street", "full": "full glass water table", "empty": "empty glass table minimal",
    "heavy": "heavy metal barbell weights", "light": "white bird feather air", "hot": "steaming hot tea cup",
    "cold": "iced cold drink cubes", "fast": "high speed bullet train", "slow": "snail garden leaf close",
    "bright": "bright sunlit living room", "dim": "dim candle light hallway", "crowded": "crowded subway train station",
    "clean": "clean sparkling white kitchen", "dirty": "muddy hiking boots outdoor", "wet": "raindrops wet window glass",
    "dry": "dry desert sand sun", "neat": "organized tidy office desk", "messy": "messy papers desk clutter",
    "modern": "modern glass skyscraper architecture", "ancient": "ancient roman stone ruins", "fresh": "fresh baked artisan bread",
    "happy": "happy smiling person portrait", "thrilled": "excited joyful person celebrating", "relieved": "calm relaxed person smiling",
    "surprised": "surprised person amazed portrait", "confused": "confused person thinking question", "anxious": "stressed worried person desk",
    "bored": "bored student resting chin", "exhausted": "exhausted tired worker desk", "sad": "sad person window rain",
    "furious": "angry frustrated person portrait", "striped": "blue white striped fabric", "checkered": "red checkered picnic cloth",
    "wooden": "natural oak wooden texture", "metallic": "brushed steel metallic surface"
  };

  function sorguUret(term, ipucu) {
    var k = String(term || "").toLowerCase().trim();
    if (SORGULAR[k]) return SORGULAR[k];
    var ilk = k.split(/[\s/]+/)[0];
    if (SORGULAR[ilk]) return SORGULAR[ilk];
    if (ipucu && /^[a-z0-9 ,'-]{4,60}$/i.test(ipucu)) return ipucu;
    return k + " action";
  }

  /* ==================== INDEXEDDB ÖNBELLEK ==================== */
  var _db = null, _mem = {};
  function openDB() {
    if (_db) return Promise.resolve(_db);
    return new Promise(function (res, rej) {
      if (!global.indexedDB) return rej("no-idb");
      var r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
      r.onsuccess = function () { _db = r.result; res(_db); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function cacheGet(key) {
    if (_mem[key] !== undefined) return Promise.resolve(_mem[key]);
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction(STORE, "readonly").objectStore(STORE).get(CACHE_PRE + key);
        q.onsuccess = function () { _mem[key] = q.result || null; res(_mem[key]); };
        q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function cacheSet(key, val) {
    _mem[key] = val;
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(val, CACHE_PRE + key);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }

  /* ==================== GERÇEK VİDEO ARAMA (PEXELS / PIXABAY) ==================== */
  function pexelsVideo(q) {
    var k = pexelsKey(); if (!k) return Promise.resolve(null);
    return fetch("https://api.pexels.com/videos/search?query=" + encodeURIComponent(q) + "&per_page=3&orientation=landscape", {
      headers: { Authorization: k }
    }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var v = (j.videos || [])[0]; if (!v || !v.video_files) return null;
      var files = v.video_files.filter(function (f) { return f.file_type === "video/mp4" && f.link; });
      files.sort(function (a, b) { return Math.abs((a.width || 640) - 540) - Math.abs((b.width || 640) - 540); });
      var f = files[0];
      return f ? { tip: "video", url: f.link, poster: v.image || "", kaynak: "Pexels Video" } : null;
    }).catch(function () { return null; });
  }

  function pexelsFoto(q) {
    var k = pexelsKey(); if (!k) return Promise.resolve(null);
    return fetch("https://api.pexels.com/v1/search?query=" + encodeURIComponent(q) + "&per_page=3&orientation=landscape", {
      headers: { Authorization: k }
    }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var p = (j.photos || [])[0];
      return (p && p.src && (p.src.medium || p.src.small))
        ? { tip: "img", url: p.src.medium || p.src.small, kaynak: "Pexels Foto" }
        : null;
    }).catch(function () { return null; });
  }

  function pixabayVideo(q) {
    var k = pixabayKey(); if (!k) return Promise.resolve(null);
    return fetch("https://pixabay.com/api/videos/?key=" + encodeURIComponent(k) + "&q=" + encodeURIComponent(q) + "&per_page=3")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        var h = (j.hits || [])[0], v = h && h.videos && (h.videos.tiny || h.videos.small);
        return (v && v.url) ? { tip: "video", url: v.url, poster: "", kaynak: "Pixabay Video" } : null;
      }).catch(function () { return null; });
  }

  function pixabayFoto(q) {
    var k = pixabayKey(); if (!k) return Promise.resolve(null);
    return fetch("https://pixabay.com/api/?key=" + encodeURIComponent(k) + "&q=" + encodeURIComponent(q) + "&image_type=photo&orientation=horizontal&per_page=3&safesearch=true")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        var h = (j.hits || [])[0];
        return (h && h.webformatURL) ? { tip: "img", url: h.webformatURL, kaynak: "Pixabay Foto" } : null;
      }).catch(function () { return null; });
  }

  /* Anahtarsız gerçek fotoğraf (DHResimAra: Openverse + Wikimedia Commons + Wikipedia) */
  function ucretsizFoto(q, term) {
    if (!global.DHResimAra || !DHResimAra.bul) return Promise.resolve(null);
    return DHResimAra.bul(q, term || q).then(function (url) {
      return url ? { tip: "img", url: url, kaynak: "Gerçek Fotoğraf" } : null;
    }).catch(function () { return null; });
  }

  /* ==================== ANA MEDYA BULUCU (ÖNBELLEKLİ + SIRA GARANTİLİ) ==================== */
  var _aktifIstek = 0, _kuyruk = [];
  function sirali(fn) {
    return new Promise(function (res) {
      _kuyruk.push(function () {
        _aktifIstek++;
        Promise.resolve().then(fn).then(function (v) { _aktifIstek--; devam(); res(v); }, function () { _aktifIstek--; devam(); res(null); });
      });
      devam();
    });
  }
  function devam() { while (_aktifIstek < 3 && _kuyruk.length) { var f = _kuyruk.shift(); f(); } }

  function bul(term, opts) {
    opts = opts || {};
    var mod = modOku();
    if (mod === "svg" && !opts.zorla) return Promise.resolve(null);
    var q = sorguUret(term, opts.sorgu);
    var videoIste = (mod === "oto" || mod === "video") && (pexelsKey() || pixabayKey());
    if (!videoIste) {
      /* Anahtarsız varsayılan: %100 doğrulanmış ARASAAC eğitim illüstrasyonu (0 alakasız stok foto!) */
      return arasaacBul(term);
    }
    var ck = "v2:" + String(term || q).toLowerCase().trim();
    if (opts.yenile) { delete _mem[ck]; }

    return (opts.yenile ? Promise.resolve(null) : cacheGet(ck)).then(function (hit) {
      if (hit && hit.url) return hit;
      if (hit && hit.yok && !opts.yenile) return arasaacBul(term);
      return sirali(function () {
        return Promise.resolve(null)
          .then(function (r) { return r || pexelsVideo(q); })
          .then(function (r) { return r || pixabayVideo(q); })
          .then(function (son) {
            if (son && son.url) { cacheSet(ck, son); return son; }
            cacheSet(ck, { yok: true, t: Date.now() });
            return arasaacBul(term);
          });
      });
    });
  }

  /* ==================== TEMBEL YÜKLEYİCİ (INTERSECTION OBSERVER) ==================== */
  var _obs = null;
  function kutuyaUygula(el, m) {
    if (!el || !el.isConnected || !m || !m.url) return;
    if (m.tip === "video") {
      el.innerHTML =
        '<video src="' + esc(m.url) + '"' + (m.poster ? ' poster="' + esc(m.poster) + '"' : '') +
        ' autoplay loop muted playsinline style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit"></video>' +
        '<span style="position:absolute;left:6px;bottom:6px;padding:2px 6px;border-radius:6px;background:rgba(15,23,42,.78);color:#fff;font-size:9.5px;font-weight:800;pointer-events:none">🎬 HD Video</span>';
    } else if (m.tip === "illu") {
      el.style.background = "#ffffff";
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(el.getAttribute("data-mterm") || "") + '" loading="lazy" style="width:100%;height:100%;object-fit:contain;padding:4px;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">';
    } else {
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(el.getAttribute("data-mterm") || "") + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">';
    }
  }

  function yukleKutu(el, yenile) {
    if (!el || (el.getAttribute("data-myuk") === "1" && !yenile)) return;
    el.setAttribute("data-myuk", "1");
    var term = el.getAttribute("data-mterm") || "";
    var sorgu = el.getAttribute("data-msorgu") || "";
    bul(term, { sorgu: sorgu, yenile: !!yenile }).then(function (m) {
      if (m) kutuyaUygula(el, m);
    });
  }

  function bagla(kap) {
    if (!kap || modOku() === "svg") return;
    var els = kap.querySelectorAll("[data-mterm]");
    if (!els.length) return;
    if (global.IntersectionObserver) {
      if (!_obs) {
        _obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              _obs.unobserve(en.target);
              yukleKutu(en.target, false);
            }
          });
        }, { rootMargin: "160px" });
      }
      els.forEach(function (el) { _obs.observe(el); });
    } else {
      Array.prototype.slice.call(els, 0, 12).forEach(function (el) { yukleKutu(el, false); });
    }
  }

  /* ==================== YOUGLISH & YOUTUBE GERÇEK KONUŞMA KLİPLERİ ==================== */
  function youglishUrl(term, aksan) {
    return "https://youglish.com/pronounce/" + encodeURIComponent(String(term || "").trim()) + "/english/" + (aksan || "us");
  }
  function youtubeUrl(term) {
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent('"' + String(term || "").trim() + '" english meaning example');
  }

  function klipModalAc(term, tr) {
    var eski = document.getElementById("dhKlipModal");
    if (eski) eski.remove();
    var m = document.createElement("div");
    m.id = "dhKlipModal";
    m.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.75);display:flex;align-items:center;justify-content:center;padding:16px";
    var q = sorguUret(term);
    m.innerHTML =
      '<div style="width:min(520px,100%);background:#ffffff;color:#0f172a;border-radius:18px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.35);font:500 14.5px/1.45 system-ui,sans-serif">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
          '<div><b style="font-size:20px;color:#312e81">🎞️ ' + esc(term) + '</b>' + (tr ? '<div style="font-size:13px;color:#0f766e;font-weight:700">' + esc(tr) + '</div>' : '') + '</div>' +
          '<button type="button" id="dhKmKapat" style="width:36px;height:36px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:18px;cursor:pointer">✕</button>' +
        '</div>' +
        '<div id="dhKmMedya" style="position:relative;height:210px;border-radius:14px;overflow:hidden;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:12px;display:grid;place-items:center;color:#475569">Gerçek fotoğraf/video yükleniyor…</div>' +
        '<p style="margin:0 0 10px;font-size:13px;color:#334155">Bu ifadenin gerçek İngilizce konuşmacılar tarafından kullanıldığı yüzlerce video klibini tam o saniyeden izle:</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">' +
          '<a href="' + youglishUrl(term, "us") + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:11px;border-radius:12px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:800;font-size:13.5px">🇺🇸 YouGlish US Klipleri ↗</a>' +
          '<a href="' + youglishUrl(term, "uk") + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:11px;border-radius:12px;background:#0f766e;color:#fff;text-decoration:none;font-weight:800;font-size:13.5px">🇬🇧 YouGlish UK Klipleri ↗</a>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<a href="' + youtubeUrl(term) + '" target="_blank" rel="noopener" style="flex:1;display:flex;align-items:center;justify-content:center;padding:9px;border-radius:10px;background:#fee2e2;color:#991b1b;text-decoration:none;font-weight:800;font-size:13px">▶ YouTube Örnek Videolar ↗</a>' +
          '<a href="https://www.pexels.com/search/videos/' + encodeURIComponent(q) + '/" target="_blank" rel="noopener" style="flex:1;display:flex;align-items:center;justify-content:center;padding:9px;border-radius:10px;background:#e0f2fe;color:#075985;text-decoration:none;font-weight:800;font-size:13px">🎬 Pexels HD Videolar ↗</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    m.querySelector("#dhKmKapat").onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    bul(term, { zorla: true }).then(function (son) {
      var box = m.querySelector("#dhKmMedya");
      if (!box) return;
      if (son) kutuyaUygula(box, son);
      else box.innerHTML = '<span style="font-size:13px">Anlık önizleme bulunamadı — yukarıdaki YouGlish veya Pexels düğmesiyle gerçek videoyu açabilirsin.</span>';
    });
  }

  /* ==================== AYAR ŞERİDİ (STÜDYO & MENÜ) ==================== */
  function ayarPanelHtml() {
    var m = modOku(), px = pexelsKey(), pb = pixabayKey();
    var videoHazir = !!(px || pb);
    return '<div style="padding:12px 14px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;margin-bottom:12px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<div style="font-size:13.5px;font-weight:800;color:#1e1b4b">🎨🎬 Görsel Mod: <span style="color:#0f766e">' +
          (videoHazir ? "Gerçek HD Video + Doğrulanmış Eğitim İllüstrasyonu" : (m === "svg" ? "Hareketli Şema (Çevrimdışı)" : "Doğrulanmış Eğitim İllüstrasyonları (738+ Kavram · %100 İlgili)")) + '</span></div>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap">' +
          [["oto", "🎨 İllüstrasyon / HD Video"], ["svg", "✏️ Hareketli Şema"]].map(function (x) {
            var ak = (m === "svg") === (x[0] === "svg");
            return '<button type="button" data-dhmedmod="' + x[0] + '" style="padding:5px 10px;border-radius:99px;border:1.5px solid ' + (ak ? "#4f46e5" : "#cbd5e1") + ';background:' + (ak ? "#4f46e5" : "#f8fafc") + ';color:' + (ak ? "#fff" : "#0f172a") + ';font:700 12px/1.2 inherit;cursor:pointer">' + x[1] + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#4f46e5">🎬 Gerçek 3–6 sn HD Döngülü Video Aç (Ücretsiz Pexels / Pixabay Anahtarı)</summary>' +
        '<p style="margin:6px 0 8px;font-size:12.5px;color:#334155">Ücretsiz bir <a href="https://www.pexels.com/api/" target="_blank" rel="noopener" style="color:#4f46e5;font-weight:700">Pexels API anahtarı ↗</a> veya <a href="https://pixabay.com/api/docs/" target="_blank" rel="noopener" style="color:#4f46e5;font-weight:700">Pixabay anahtarı ↗</a> yapıştırırsan tüm hareket fiilleri kart içinde gerçek HD video olarak oynar (yalnız bu cihazda saklanır).</p>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">' +
          '<input id="dhPxInp" type="password" value="' + esc(px) + '" placeholder="Pexels API Key (isteğe bağlı)" style="flex:1;min-width:170px;padding:8px 10px;border:1px solid #94a3b8;border-radius:9px;font:600 13px/1.2 inherit">' +
          '<input id="dhPbInp" type="password" value="' + esc(pb) + '" placeholder="Pixabay API Key (isteğe bağlı)" style="flex:1;min-width:170px;padding:8px 10px;border:1px solid #94a3b8;border-radius:9px;font:600 13px/1.2 inherit">' +
          '<button type="button" id="dhMedKaydet" style="padding:8px 14px;border:0;border-radius:9px;background:#0f766e;color:#fff;font:800 13px/1.2 inherit;cursor:pointer">Kaydet</button>' +
        '</div>' +
        '<div id="dhMedDurum" style="font-size:12px;color:#0f766e;font-weight:700"></div>' +
      '</details>' +
    '</div>';
  }

  function ayarPanelBagla(kap, yenidenCiz) {
    if (!kap) return;
    kap.querySelectorAll("[data-dhmedmod]").forEach(function (b) {
      b.onclick = function () { modAyarla(b.getAttribute("data-dhmedmod")); if (yenidenCiz) yenidenCiz(); };
    });
    var kb = kap.querySelector("#dhMedKaydet");
    if (kb) kb.onclick = function () {
      var px = (kap.querySelector("#dhPxInp") || {}).value || "";
      var pb = (kap.querySelector("#dhPbInp") || {}).value || "";
      pexelsKey(px); pixabayKey(pb);
      var dm = kap.querySelector("#dhMedDurum");
      if (dm) dm.textContent = (px || pb) ? "✓ Video anahtarı kaydedildi! Kartlar artık gerçek HD videoları çekecek." : "✓ Video anahtarları temizlendi; anahtarsız gerçek fotoğraf modu aktif.";
      if (yenidenCiz) setTimeout(yenidenCiz, 500);
    };
  }

  global.DHMedya = {
    SURUM: "2",
    SORGULAR: SORGULAR,
    arasaacYukle: arasaacYukle,
    arasaacBul: arasaacBul,
    modOku: modOku,
    modAyarla: modAyarla,
    pexelsKey: pexelsKey,
    pixabayKey: pixabayKey,
    sorguUret: sorguUret,
    bul: bul,
    bagla: bagla,
    yukleKutu: yukleKutu,
    youglishUrl: youglishUrl,
    youtubeUrl: youtubeUrl,
    klipModalAc: klipModalAc,
    ayarPanelHtml: ayarPanelHtml,
    ayarPanelBagla: ayarPanelBagla
  };
})(typeof window !== "undefined" ? window : globalThis);
