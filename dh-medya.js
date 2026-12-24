/* dh-medya.js — Hibrit Canlı GIF + Gerçek HD Video + Doğrulanmış Eğitim İllüstrasyonu + YouGlish Klip Motoru (v3)
   =================================================================================================================
   1) Katman 1 (📎 Özel Kullanıcı GIF/WebP): Kullanıcının bir fiile bilgisayardan yüklediği (≤2.5 MB)
      veya URL olarak yapıştırdığı özel GIF/WebP (IndexedDB img:custom:*, yalnız bu cihazda, buluta gitmez).
   2) Katman 2 (🎞️ Gerçek Hareketli GIF & 🎬 HD Döngülü Video): İsteğe bağlı ücretsiz GIPHY / Tenor
      (GIF) veya Pexels / Pixabay (HD Video) anahtarı girildiyse gerçek döngülü GIF/video oynar;
      karttaki "🔄 Başka GIF" düğmesiyle aynı fiil için sıradaki GIF'e geçilip kalıcı kaydedilir.
   3) Katman 3 (✨ Anahtarsız Canlı GIF Fizikli Eğitim İllüstrasyonları — 738+ Kavram):
      data/arasaac-map.json üzerinden %100 doğrulanmış ARASAAC illüstrasyonları, fiilin hareket
      ailesine özel CSS @keyframes fiziğiyle (zıpla, koş, it-çek, titreşim/hapşır, dön, yüksel,
      düş, salın, nefes/parla) gerçek GIF gibi canlı oynar (0.5× yavaşlatma + erişilebilirlik uyumlu).
   4) Katman 4 (🎞️ Gerçek Konuşma Klipleri — Anahtarsız!): YouGlish US/UK & YouTube + Özel GIF penceresi.
   5) Yedek: Çevrimdışı veya eşleşme yoksa animasyonlu SVG görünür.
*/
(function (global) {
  "use strict";
  if (global.DHMedya) return;

  var K_MOD       = "dh-medya-mod-v1";     /* "oto" | "video" | "svg" (buluta eşitlenir) */
  var K_GIF_EFEKT = "dh-gif-efekt-v1";     /* "1" | "0" (buluta eşitlenir) */
  var K_GIPHY     = "dh-giphy-key";        /* buluta yedeklenir, tüm cihazlarda otomatik eşitlenir */
  var K_TENOR     = "dh-tenor-key";        /* buluta yedeklenir, tüm cihazlarda otomatik eşitlenir */
  var K_PEXELS    = "dh-pexels-key";       /* buluta yedeklenir, tüm cihazlarda otomatik eşitlenir */
  var K_PIXABAY   = "dh-pixabay-key";      /* buluta yedeklenir, tüm cihazlarda otomatik eşitlenir */
  var DB_NAME     = "sentence-mode", STORE = "kv", CACHE_PRE = "img:m3:", CUSTOM_PRE = "img:custom:";
  var MAX_UPLOAD_BYTES = Math.round(2.5 * 1024 * 1024);

  /* ==================== 0) CANLI GIF FİZİĞİ CSS ANİMASYONLARI ==================== */
  var GIF_CSS =
    "@keyframes dhGifJump{0%,100%{transform:translateY(3px) scale(1.05,.95)}35%{transform:translateY(-11px) scale(.97,1.05)}65%{transform:translateY(2px) scale(1.04,.96)}}" +
    "@keyframes dhGifRun{0%,100%{transform:translateX(-7px) translateY(0) rotate(-4deg)}25%{transform:translateX(0) translateY(-5px) rotate(1deg)}50%{transform:translateX(7px) translateY(0) rotate(4deg)}75%{transform:translateX(0) translateY(-4px) rotate(-1deg)}}" +
    "@keyframes dhGifPush{0%,100%{transform:translateX(-8px) scaleX(.97)}50%{transform:translateX(8px) scaleX(1.04)}}" +
    "@keyframes dhGifShake{0%,100%{transform:translate(0,0) rotate(0)}15%{transform:translate(-4px,-2px) rotate(-5deg)}30%{transform:translate(4px,2px) rotate(5deg)}45%{transform:translate(-4px,1px) rotate(-4deg)}60%{transform:translate(3px,-1px) rotate(4deg)}75%{transform:translate(-2px,0) rotate(-2deg)}}" +
    "@keyframes dhGifSpin{0%,100%{transform:translate(0,-4px) rotate(-10deg) scale(1.02)}33%{transform:translate(5px,2px) rotate(11deg) scale(1.04)}66%{transform:translate(-5px,2px) rotate(-6deg) scale(1.01)}}" +
    "@keyframes dhGifUp{0%,100%{transform:translateY(8px) scale(.96)}55%{transform:translateY(-9px) scale(1.04)}}" +
    "@keyframes dhGifDown{0%,100%{transform:translateY(-8px) scale(.98)}55%{transform:translateY(8px) scale(1.04,.95)}}" +
    "@keyframes dhGifSway{0%,100%{transform:rotate(-6deg) translateY(-2px)}50%{transform:rotate(6deg) translateY(2px)}}" +
    "@keyframes dhGifPulse{0%,100%{transform:scale(.94)}50%{transform:scale(1.07)}}" +
    ".dh-gif-anim{will-change:transform;transform-origin:center center}" +
    ".dh-gif-jump{animation:dhGifJump 1.25s cubic-bezier(.34,1.3,.64,1) infinite}" +
    ".dh-gif-run{animation:dhGifRun 1.15s ease-in-out infinite}" +
    ".dh-gif-push{animation:dhGifPush 1.2s ease-in-out infinite}" +
    ".dh-gif-shake{animation:dhGifShake 1.1s ease-in-out infinite}" +
    ".dh-gif-spin{animation:dhGifSpin 1.6s ease-in-out infinite}" +
    ".dh-gif-up{animation:dhGifUp 1.55s ease-in-out infinite}" +
    ".dh-gif-down{animation:dhGifDown 1.55s ease-in-out infinite}" +
    ".dh-gif-sway{animation:dhGifSway 2.1s ease-in-out infinite}" +
    ".dh-gif-pulse{animation:dhGifPulse 1.85s ease-in-out infinite}" +
    ".dh-gif-slow{animation-duration:3.2s!important}" +
    "@media (prefers-reduced-motion:reduce){.dh-gif-anim{animation:none!important}}" +
    "html.kk-acik .dh-gif-anim{animation:none!important}";

  function gifCssEkle() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById("dhMedyaGifCss")) return;
    var st = document.createElement("style");
    st.id = "dhMedyaGifCss";
    st.textContent = GIF_CSS;
    document.head.appendChild(st);
  }
  gifCssEkle();

  var HAREKET_AILE = {
    jump:  ["jump","hop","leap","bounce","skip","dance","cheer","dribble","kick","squat","celebrate","spring","bound","thrilled"],
    run:   ["run","walk","jog","sprint","march","chase","escape","flee","race","drive","ride","skate","ski","surf","hike","cross","hurry","rush","commute","deliver","travel","crawl","tiptoe","follow","lead","pass","go","come","fast","slow"],
    push:  ["push","pull","drag","wipe","scrub","sweep","mop","vacuum","iron","brush","comb","shave","saw","chop","slice","grate","spread","peel","rub","scratch","polish","paint","dig","row","punch","box","hit","cut","tear","fold","wrap","tie","squeeze","pinch","stretch","shoot","throw","catch","clean","wash"],
    shake: ["sneeze","cough","shake","shiver","tremble","vibrate","ring","knock","hammer","clap","laugh","giggle","shout","scream","cry","sob","stamp","drill","type","click","break","thunder","crash","furious","anxious","surprised","alarm","bark"],
    spin:  ["spin","stir","mix","whisk","turn","twist","screw","roll","pedal","rotate","swirl","whirl","flip","tumble","blend","exchange","recycle","confused"],
    up:    ["climb","lift","rise","raise","grow","bloom","build","stack","fly","soar","launch","zip","upload","wake","stand","tall","win","score","take off","pick up","stand up","wake up","grow up","look up","get up","blow up","fill in"],
    down:  ["fall","drop","sink","dive","slide","slip","trip","descend","kneel","crouch","sit","lie","pour","spill","drip","rain","snow","melt","wilt","download","unzip","bow","heavy","sad","exhausted","sit down","calm down","slow down","break down","pull over","throw away"],
    sway:  ["swing","wave","nod","shrug","lean","bend","balance","float","swim","sail","rock","hang","drift","glide","hug","wink","smile","frown","yawn","sigh","wait","sleep","rest","listen","watch","read","look","search","weigh","compare","negotiate","bored","relieved","happy","look after","give up"],
    pulse: ["breathe","blow","gasp","whisper","speak","sing","cook","boil","fry","bake","grill","roast","steam","burn","smoke","shine","glow","freeze","sparkle","expand","zoom","charge","scan","print","lock","unlock","open","close","eat","drink","sip","think","know","understand","learn","teach","study","remember","forget","imagine","decide","choose","find","show","hide","protect","buy","sell","pay","give","take","send","receive","share","meet","make","do","work","write","sign","count","connect","separate","boil over","turn on","turn off","work out","check in","find out","hot","cold","bright","dim","full","empty","clean","dirty","wet","dry","fresh"]
  };
  var HAREKET_HARITA = {};
  Object.keys(HAREKET_AILE).forEach(function (aile) {
    HAREKET_AILE[aile].forEach(function (kelime) { HAREKET_HARITA[kelime] = "dh-gif-" + aile; });
  });
  var SABIT_TERIMLER = { striped: 1, checkered: 1, wooden: 1, metallic: 1, square: 1, triangle: 1, circle: 1, modern: 1, ancient: 1, neat: 1, messy: 1, wide: 1, narrow: 1, short: 1, light: 1, crowded: 1 };

  function hareketSinifi(term) {
    var k = String(term || "").toLowerCase().trim();
    if (!k) return "";
    if (HAREKET_HARITA[k]) return HAREKET_HARITA[k];
    if (SABIT_TERIMLER[k]) return "";
    var parcalar = k.split(/[\s/]+/);
    var kok = parcalar[0] || "";
    var edat = parcalar.slice(1).join(" ");
    if (edat) {
      if (/\bup\b/.test(edat)) return "dh-gif-up";
      if (/\bdown\b/.test(edat)) return "dh-gif-down";
      if (/\b(around|over)\b/.test(edat)) return "dh-gif-spin";
      if (/\b(away|off|out|through|forward|past)\b/.test(edat)) return "dh-gif-run";
      if (/\b(back|in|into|together)\b/.test(edat)) return "dh-gif-push";
    }
    if (HAREKET_HARITA[kok]) return HAREKET_HARITA[kok];
    return "dh-gif-pulse";
  }

  /* ==================== YEREL GERÇEK ANİMASYONLU GIF'LER (328+ DOSYA · 472 KAVRAM) ==================== */
  var _gifMap = null, _gifP = null;
  function yerelGifYukle() {
    if (_gifMap) return Promise.resolve(_gifMap);
    if (_gifP) return _gifP;
    _gifP = fetch("./data/gif-map.json")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { _gifMap = j || {}; return _gifMap; })
      .catch(function () { _gifP = null; return {}; });
    return _gifP;
  }
  function yerelGifBul(term) {
    return yerelGifYukle().then(function (m) {
      var k = String(term || "").toLowerCase().trim();
      var slug = m[k] || m[k.split("/")[0].trim()];
      if (!slug) return null;
      return {
        tip: "localgif",
        url: "./assets/gif/" + slug + ".gif",
        kaynak: "Canlı GIF"
      };
    });
  }

  /* ==================== ARASAAC DOĞRULANMIŞ EĞİTİM İLLÜSTRASYONLARI (YEDEK) ==================== */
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
  function norm(s) { return String(s || "").toLowerCase().trim(); }

  function modOku() {
    var m = lsGet(K_MOD, "oto");
    return (m === "oto" || m === "foto" || m === "video" || m === "svg") ? m : "oto";
  }
  function modAyarla(m) { lsSet(K_MOD, m || "oto"); return modOku(); }
  function gifEfektAcik() { return lsGet(K_GIF_EFEKT, "1") !== "0"; }
  function gifEfektAyarla(acik) { lsSet(K_GIF_EFEKT, acik ? "1" : "0"); return gifEfektAcik(); }
  function giphyKey(v) { if (arguments.length) lsSet(K_GIPHY, v); return lsGet(K_GIPHY, ""); }
  function tenorKey(v) { if (arguments.length) lsSet(K_TENOR, v); return lsGet(K_TENOR, ""); }
  function pexelsKey(v) { if (arguments.length) lsSet(K_PEXELS, v); return lsGet(K_PEXELS, ""); }
  function pixabayKey(v) { if (arguments.length) lsSet(K_PIXABAY, v); return lsGet(K_PIXABAY, ""); }
  function disKaynakVar() { return !!(giphyKey() || tenorKey() || pexelsKey() || pixabayKey()); }

  /* ==================== ÖZEL YÜKSEK İSABETLİ SAHNE SORGULARI ==================== */
  var SORGULAR = {
    /* Beden & Hareket */
    "walk": "person walking", "run": "person running jogging", "jog": "runner jogging",
    "sprint": "athlete sprinting track", "jump": "person jumping air", "hop": "rabbit hopping",
    "leap": "athlete leaping hurdle", "crawl": "baby crawling floor", "kneel": "person kneeling",
    "crouch": "person crouching down", "stretch": "person stretching exercise", "bend": "person bending forward",
    "lean": "person leaning wall", "balance": "person balancing yoga", "trip": "person stumbling trip",
    "slip": "person slipping ice", "fall": "falling down slip", "climb": "person climbing mountain",
    "descend": "walking downstairs", "march": "marching parade", "tiptoe": "tiptoeing quietly",
    "skip": "jumping rope skip", "spin": "dancer spinning twirl", "turn": "turning around",
    "dive": "swimmer diving pool", "swim": "person swimming pool", "float": "floating water pool",
    "sink": "sinking underwater", "sit": "sitting chair", "stand": "standing up",
    "lie": "lying down hammock", "slide": "sliding playground slide", "swing": "swinging playground swing",
    "dance": "happy dancing", "bow": "bowing stage", "chase": "dog chasing ball",
    "escape": "running away escape", "follow": "walking behind follow",
    /* El & Nesne */
    "push": "person pushing cart", "pull": "person pulling rope", "lift": "lifting heavy box",
    "drop": "dropping object fall", "throw": "throwing ball", "catch": "catching ball",
    "carry": "carrying heavy bags", "hold": "holding coffee cup", "grab": "grabbing handle",
    "squeeze": "squeezing lemon", "pinch": "chef pinch salt", "wipe": "wiping table cloth",
    "scrub": "scrubbing dishes sponge", "open": "opening door", "close": "closing door",
    "fold": "folding laundry clothes", "wrap": "wrapping gift ribbon", "tie": "tying shoelaces",
    "zip": "zipping jacket zipper", "cut": "scissors cutting paper", "tear": "tearing paper",
    "break": "breaking mug shatter", "build": "building blocks house", "fix": "fixing repairing wrench",
    "hammer": "hammering nail wood", "saw": "sawing wood plank", "drill": "drilling wood",
    "screw": "screwdriver turning screw", "glue": "gluing paper craft", "paint": "painting wall roller",
    "dig": "digging soil shovel", "plant": "planting seedling",
    /* Mimik & İletişim */
    "smile": "happy smiling face", "laugh": "laughing hard funny", "frown": "frowning upset face",
    "cry": "crying tears sad", "wink": "winking eye smile", "yawn": "tired yawning sleepy",
    "sneeze": "person sneezing tissue", "cough": "person coughing cold", "sigh": "deep sigh tired",
    "gasp": "shocked gasp surprised", "nod": "nodding head yes", "shrug": "shrugging shoulders dunno",
    "wave": "waving hand hello", "clap": "clapping hands applause", "point": "pointing finger direction",
    "hug": "warm hug embrace", "shake": "shaking hands greeting", "speak": "speaking microphone",
    "whisper": "whispering secret ear", "shout": "shouting megaphone loud", "sing": "singing microphone",
    "cheer": "cheering celebration", "listen": "listening headphones music", "watch": "watching movie tv",
    /* Mutfak & Yeme */
    "cook": "cooking frying pan", "boil": "boiling water pot steam", "fry": "frying pan skillet",
    "bake": "baking bread oven", "grill": "grilling barbecue fire", "roast": "roasting oven food",
    "steam": "steaming food kitchen", "pour": "pouring tea cup", "spill": "spilling coffee cup",
    "splash": "water splash pool", "stir": "stirring soup pot", "mix": "mixing dough bowl",
    "whisk": "whisking eggs bowl", "chop": "chopping vegetables knife", "slice": "slicing bread knife",
    "peel": "peeling orange fruit", "grate": "grating cheese", "spread": "spreading butter toast",
    "toast": "bread toaster pop", "eat": "eating food delicious", "drink": "drinking glass water",
    "sip": "sipping hot coffee", "rinse": "rinsing fruit water", "serve": "waiter serving food",
    /* Doğa & Fizik */
    "rain": "raining umbrella", "snow": "snowing winter", "thunder": "lightning thunder storm",
    "shine": "sun shining bright", "glow": "glowing light", "rise": "sunrise morning",
    "set": "sunset ocean", "blow": "wind blowing leaves", "freeze": "freezing cold ice",
    "melt": "melting ice cube", "burn": "fire burning flames", "smoke": "smoke rising",
    "grow": "plant growing timelapse", "bloom": "flower blooming timelapse", "wilt": "flower wilting",
    "bounce": "ball bouncing", "roll": "bowling ball rolling", "drip": "water dripping faucet",
    /* Ulaşım & Spor */
    "drive": "driving car steering", "park": "parking car", "brake": "car braking stop",
    "fly": "airplane flying sky", "land": "airplane landing runway", "board": "boarding airplane",
    "sail": "sailboat sailing sea", "row": "rowing boat lake", "ride": "riding bicycle",
    "hike": "hiking mountain", "cross": "crossing street crosswalk", "pack": "packing suitcase",
    "queue": "waiting in line", "kick": "kicking soccer ball", "dribble": "dribbling basketball",
    "shoot": "shooting basketball hoop", "box": "boxing punching bag", "squat": "doing squats gym",
    "surf": "surfing ocean wave", "ski": "skiing mountain snow", "skate": "ice skating rink",
    "race": "runners racing", "win": "celebrating trophy win", "train": "gym workout dumbbell",
    /* Ev & Teknoloji */
    "type": "typing laptop keyboard", "click": "clicking mouse", "scroll": "scrolling phone",
    "charge": "charging phone battery", "scan": "scanning qr code", "print": "printer printing paper",
    "lock": "locking door key", "knock": "knocking on door", "ring": "phone ringing",
    "sweep": "sweeping floor broom", "mop": "mopping floor", "vacuum": "vacuuming carpet",
    "wash": "washing hands soap", "iron": "ironing shirt", "hang": "hanging clothes",
    "water": "watering plants", "wake": "waking up alarm", "sleep": "sleeping bed pillow",
    "brush": "brushing teeth", "comb": "combing hair", "write": "writing notebook pen",
    "read": "reading book", "work": "working laptop", "wait": "waiting impatiently",
    /* Sosyal & İş */
    "buy": "shopping checkout pay", "pay": "credit card payment", "give": "giving gift box",
    "send": "sending mail envelope", "deliver": "delivery package box", "weigh": "weighing scale",
    "measure": "measuring tape", "sign": "signing paper pen", "present": "giving presentation",
    "meet": "meeting handshake", "think": "thinking hard idea", "study": "studying books",
    "search": "magnifying glass searching", "find": "finding keys eureka",
    /* Öbek Fiiller */
    "boil over": "pot boiling over stove", "take off": "airplane taking off", "pull over": "car pulling over",
    "turn on": "turning light on", "turn off": "turning light off", "work out": "gym workout exercise",
    "look up": "looking up dictionary", "check in": "hotel check in", "pick up": "picking up box",
    "give up": "giving up exhausted", "break down": "car broken down smoke", "wake up": "waking up stretching",
    "throw away": "throwing trash bin", "grow up": "growing up plant", "fill in": "filling out form",
    "calm down": "take deep breath calm", "run away": "running away fast", "sit down": "sitting down chair",
    "stand up": "standing up chair", "slow down": "slowing down brake", "call off": "cancelled stamp",
    "put off": "procrastinating later", "find out": "eureka discovery lightbulb", "look after": "caring helping child"
  };

  function sorguUret(term, ipucu) {
    var ip = String(ipucu || "").trim();
    if (ip && /^[a-z0-9 ,'-]{4,64}$/i.test(ip) && ip.indexOf(" ") > 0) return ip;
    var k = norm(term);
    if (SORGULAR[k]) return SORGULAR[k];
    var ilk = k.split(/[\s/]+/)[0];
    if (SORGULAR[ilk]) return SORGULAR[ilk];
    if (ip && /^[a-z0-9 ,'-]{4,64}$/i.test(ip)) return ip;
    return k + " action";
  }

  /* ==================== INDEXEDDB ÖNBELLEK & ÖZEL GIF DEPOSU ==================== */
  var _db = null, _mem = {}, _customMem = {};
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
  function dbGet(fullKey) {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction(STORE, "readonly").objectStore(STORE).get(fullKey);
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function dbSet(fullKey, val) {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(val, fullKey);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }
  function dbDel(fullKey) {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(fullKey);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }

  function cacheGet(key) {
    if (_mem[key] !== undefined) return Promise.resolve(_mem[key]);
    return dbGet(CACHE_PRE + key).then(function (v) { _mem[key] = v || null; return _mem[key]; });
  }
  function cacheSet(key, val) {
    _mem[key] = val;
    return dbSet(CACHE_PRE + key, val);
  }

  function ozelGifOku(term) {
    var k = norm(term);
    if (!k) return Promise.resolve(null);
    if (_customMem[k] !== undefined) return Promise.resolve(_customMem[k]);
    return dbGet(CUSTOM_PRE + k).then(function (v) { _customMem[k] = v || null; return _customMem[k]; });
  }
  function ozelGifKaydet(term, urlOrData) {
    var k = norm(term);
    var u = String(urlOrData || "").trim();
    if (!k || !u) return Promise.resolve(false);
    if (!/^(https?:\/\/|data:image\/)/i.test(u)) return Promise.resolve(false);
    var rec = { tip: "custom", url: u, kaynak: "Özel GIF", t: Date.now() };
    _customMem[k] = rec;
    return dbSet(CUSTOM_PRE + k, rec).then(function (ok) {
      try { if (ok && global.DHCloudSync && DHCloudSync.pushSoon) DHCloudSync.pushSoon(); } catch (e) {}
      return ok;
    });
  }
  function ozelGifSil(term) {
    var k = norm(term);
    if (!k) return Promise.resolve(false);
    _customMem[k] = null;
    return dbDel(CUSTOM_PRE + k).then(function (ok) {
      try { if (ok && global.DHCloudSync && DHCloudSync.pushSoon) DHCloudSync.pushSoon(); } catch (e) {}
      return ok;
    });
  }

  /* ==================== GERÇEK GIF & VİDEO ARAMA (GIPHY / TENOR / PEXELS / PIXABAY) ==================== */
  function giphyGif(q, idx) {
    var k = giphyKey(); if (!k) return Promise.resolve(null);
    return fetch("https://api.giphy.com/v1/gifs/search?api_key=" + encodeURIComponent(k) + "&q=" + encodeURIComponent(q) + "&limit=8&rating=g&lang=en")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var list = (j && j.data) || [];
        if (!list.length) return null;
        var i = Math.abs(idx || 0) % list.length;
        var g = list[i], im = g && g.images;
        var u = im && ((im.fixed_height_small && im.fixed_height_small.url) || (im.downsized_medium && im.downsized_medium.url) || (im.fixed_height && im.fixed_height.url));
        return u ? { tip: "gif", url: u, kaynak: "GIPHY GIF", idx: i, toplam: list.length } : null;
      }).catch(function () { return null; });
  }

  function tenorGif(q, idx) {
    var k = tenorKey(); if (!k) return Promise.resolve(null);
    return fetch("https://tenor.googleapis.com/v2/search?key=" + encodeURIComponent(k) + "&q=" + encodeURIComponent(q) + "&limit=8&contentfilter=high&media_filter=tinygif,gif")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var list = (j && j.results) || [];
        if (!list.length) return null;
        var i = Math.abs(idx || 0) % list.length;
        var mf = list[i] && list[i].media_formats;
        var u = mf && ((mf.tinygif && mf.tinygif.url) || (mf.gif && mf.gif.url));
        return u ? { tip: "gif", url: u, kaynak: "Tenor GIF", idx: i, toplam: list.length } : null;
      }).catch(function () { return null; });
  }

  function pexelsVideo(q, idx) {
    var k = pexelsKey(); if (!k) return Promise.resolve(null);
    return fetch("https://api.pexels.com/videos/search?query=" + encodeURIComponent(q) + "&per_page=8&orientation=landscape", {
      headers: { Authorization: k }
    }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var list = (j && j.videos) || [];
      if (!list.length) return null;
      var i = Math.abs(idx || 0) % list.length;
      var v = list[i]; if (!v || !v.video_files) return null;
      var files = v.video_files.filter(function (f) { return f.file_type === "video/mp4" && f.link; });
      files.sort(function (a, b) { return Math.abs((a.width || 640) - 540) - Math.abs((b.width || 640) - 540); });
      var f = files[0];
      return f ? { tip: "video", url: f.link, poster: v.image || "", kaynak: "Pexels Video", idx: i, toplam: list.length } : null;
    }).catch(function () { return null; });
  }

  function pixabayVideo(q, idx) {
    var k = pixabayKey(); if (!k) return Promise.resolve(null);
    return fetch("https://pixabay.com/api/videos/?key=" + encodeURIComponent(k) + "&q=" + encodeURIComponent(q) + "&per_page=8")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        var list = (j && j.hits) || [];
        if (!list.length) return null;
        var i = Math.abs(idx || 0) % list.length;
        var h = list[i], v = h && h.videos && (h.videos.tiny || h.videos.small);
        return (v && v.url) ? { tip: "video", url: v.url, poster: "", kaynak: "Pixabay Video", idx: i, toplam: list.length } : null;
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
    var kNorm = norm(term);
    var mod = modOku();

    return (opts.ozelAtla ? Promise.resolve(null) : ozelGifOku(kNorm)).then(function (ozel) {
      if (ozel && ozel.url) return ozel;
      if (mod === "svg" && !opts.zorla) return null;

      var q = sorguUret(term, opts.sorgu);
      var dis = (mod === "oto" || mod === "video") && disKaynakVar();
      if (!dis) {
        return yerelGifBul(term).then(function (g) { return g || arasaacBul(term); });
      }

      var ck = "v4:" + norm(opts.sorgu || term || q);
      return cacheGet(ck).then(function (hit) {
        var hedefIdx = opts.sonraki ? (((hit && typeof hit.idx === "number") ? hit.idx : 0) + 1) : (opts.idx || 0);
        if (!opts.yenile && !opts.sonraki) {
          if (hit && hit.url) return hit;
          if (hit && hit.yok) return yerelGifBul(term).then(function (g) { return g || arasaacBul(term); });
        }
        return sirali(function () {
          return Promise.resolve(null)
            .then(function (r) { return r || giphyGif(q, hedefIdx); })
            .then(function (r) { return r || tenorGif(q, hedefIdx); })
            .then(function (r) { return r || pexelsVideo(q, hedefIdx); })
            .then(function (r) { return r || pixabayVideo(q, hedefIdx); })
            .then(function (son) {
              if (son && son.url) { cacheSet(ck, son); return son; }
              cacheSet(ck, { yok: true, t: Date.now() });
              return yerelGifBul(term).then(function (g) { return g || arasaacBul(term); });
            });
        });
      });
    });
  }

  /* ==================== TEMBEL YÜKLEYİCİ & KART GÖSTERİMİ ==================== */
  var _obs = null;
  function sonrakiGifButon(el, term, sorgu) {
    var b = document.createElement("button");
    b.type = "button";
    b.title = "Bu fiil için başka GIF / video dene";
    b.textContent = "🔄 Başka GIF";
    b.style.cssText = "position:absolute;right:6px;bottom:6px;z-index:3;padding:3px 7px;border-radius:7px;border:1px solid rgba(255,255,255,.35);background:rgba(15,23,42,.82);color:#fff;font:800 10px/1.2 system-ui,sans-serif;cursor:pointer";
    b.onclick = function (ev) {
      ev.stopPropagation();
      b.textContent = "⏳…";
      b.disabled = true;
      bul(term, { sorgu: sorgu, sonraki: true, ozelAtla: true, zorla: true }).then(function (yeni) {
        if (yeni) kutuyaUygula(el, yeni);
      });
    };
    return b;
  }

  function kutuyaUygula(el, m) {
    if (!el || !el.isConnected || !m || !m.url) return;
    var term = el.getAttribute("data-mterm") || "";
    var sorgu = el.getAttribute("data-msorgu") || "";
    var yavas = el.getAttribute("data-myavas") === "1";

    if (m.tip === "video") {
      el.innerHTML =
        '<video src="' + esc(m.url) + '"' + (m.poster ? ' poster="' + esc(m.poster) + '"' : '') +
        ' autoplay loop muted playsinline style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit"></video>' +
        '<span style="position:absolute;left:6px;bottom:6px;padding:2px 6px;border-radius:6px;background:rgba(15,23,42,.78);color:#fff;font-size:9.5px;font-weight:800;pointer-events:none">🎬 ' + esc(m.kaynak || "HD Video") + '</span>';
      if (disKaynakVar()) el.appendChild(sonrakiGifButon(el, term, sorgu));
    } else if (m.tip === "gif") {
      el.style.background = "#0f172a";
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(term) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">' +
        '<span style="position:absolute;left:6px;bottom:6px;padding:2px 6px;border-radius:6px;background:rgba(15,23,42,.78);color:#fff;font-size:9.5px;font-weight:800;pointer-events:none">🎞️ ' + esc(m.kaynak || "GIF") + '</span>';
      if (disKaynakVar()) el.appendChild(sonrakiGifButon(el, term, sorgu));
    } else if (m.tip === "localgif") {
      el.style.background = "#f8fafc";
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(term) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">' +
        '<span style="position:absolute;left:6px;bottom:6px;padding:2px 6px;border-radius:6px;background:rgba(15,23,42,.74);color:#fff;font-size:9.5px;font-weight:800;pointer-events:none">🎞️ GIF</span>';
    } else if (m.tip === "custom") {
      el.style.background = "#ffffff";
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(term) + '" style="width:100%;height:100%;object-fit:contain;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">' +
        '<span style="position:absolute;left:6px;bottom:6px;padding:2px 6px;border-radius:6px;background:rgba(79,70,229,.88);color:#fff;font-size:9.5px;font-weight:800;pointer-events:none">📎 Özel GIF</span>';
    } else if (m.tip === "illu") {
      el.style.background = "#ffffff";
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(term) + '" loading="lazy" style="width:100%;height:100%;object-fit:contain;padding:6px;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">';
    } else {
      el.innerHTML =
        '<img src="' + esc(m.url) + '" alt="' + esc(term) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit" onerror="this.style.display=\'none\'">';
    }
  }

  function sayfaKutulariniTazele(term) {
    if (typeof document === "undefined") return;
    var k = norm(term);
    document.querySelectorAll("[data-mterm]").forEach(function (el) {
      if (!k || norm(el.getAttribute("data-mterm")) === k) {
        el.removeAttribute("data-myuk");
        yukleKutu(el, false);
      }
    });
  }

  function bulutSenkronSonrasiTazele() {
    _mem = {};
    _customMem = {};
    try {
      var gp = document.getElementById("dhGpInp"); if (gp && !gp.value && giphyKey()) gp.value = giphyKey();
      var tn = document.getElementById("dhTnInp"); if (tn && !tn.value && tenorKey()) tn.value = tenorKey();
      var px = document.getElementById("dhPxInp"); if (px && !px.value && pexelsKey()) px.value = pexelsKey();
      var pb = document.getElementById("dhPbInp"); if (pb && !pb.value && pixabayKey()) pb.value = pixabayKey();
    } catch (e) {}
    sayfaKutulariniTazele("");
  }

  if (typeof global.addEventListener === "function") {
    global.addEventListener("dh-medya-synced", bulutSenkronSonrasiTazele);
    global.addEventListener("dh-api-keys-changed", bulutSenkronSonrasiTazele);
    global.addEventListener("storage", function (ev) {
      if (!ev || !ev.key) return;
      if ([K_GIPHY, K_TENOR, K_PEXELS, K_PIXABAY, K_MOD, K_GIF_EFEKT].indexOf(ev.key) >= 0) {
        bulutSenkronSonrasiTazele();
      }
    });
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
    if (!kap) return;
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

  /* ==================== YOUGLISH, YOUTUBE & ÖZEL GIF PENCERESİ ==================== */
  function youglishUrl(term, aksan) {
    return "https://youglish.com/pronounce/" + encodeURIComponent(String(term || "").trim()) + "/english/" + (aksan || "us");
  }
  function youtubeUrl(term) {
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent('"' + String(term || "").trim() + '" english meaning example');
  }

  function klipModalAc(term, tr, sorgu) {
    var eski = document.getElementById("dhKlipModal");
    if (eski) eski.remove();
    var m = document.createElement("div");
    m.id = "dhKlipModal";
    m.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.75);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto";
    var q = sorguUret(term, sorgu);
    var baslik = (sorgu && norm(sorgu) !== norm(term)) ? sorgu : term;
    m.innerHTML =
      '<div style="width:min(540px,100%);max-height:92vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:18px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.35);font:500 14.5px/1.45 system-ui,sans-serif">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
          '<div><b style="font-size:20px;color:#312e81">🎞️ ' + esc(baslik) + '</b>' + (tr ? '<div style="font-size:13px;color:#0f766e;font-weight:700">' + esc(tr) + '</div>' : '') + '</div>' +
          '<button type="button" id="dhKmKapat" style="width:36px;height:36px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:18px;cursor:pointer">✕</button>' +
        '</div>' +
        '<div id="dhKmMedya" data-mterm="' + esc(term) + '"' + (sorgu ? ' data-msorgu="' + esc(sorgu) + '"' : '') + ' style="position:relative;height:215px;border-radius:14px;overflow:hidden;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:10px;display:grid;place-items:center;color:#475569">Görsel / GIF yükleniyor…</div>' +
        (disKaynakVar()
          ? '<div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button type="button" id="dhKmSonraki" style="padding:6px 12px;border-radius:9px;border:1px solid #4f46e5;background:#eef2ff;color:#312e81;font:800 12.5px/1.2 inherit;cursor:pointer">🔄 Başka GIF / Video Dene</button></div>'
          : '') +
        '<p style="margin:0 0 8px;font-size:13px;color:#334155">Bu ifadenin gerçek İngilizce konuşmacılar tarafından kullanıldığı video kliplerini tam o saniyeden izle:</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">' +
          '<a href="' + youglishUrl(term, "us") + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:12px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:800;font-size:13px">🇺🇸 YouGlish US ↗</a>' +
          '<a href="' + youglishUrl(term, "uk") + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:12px;background:#0f766e;color:#fff;text-decoration:none;font-weight:800;font-size:13px">🇬🇧 YouGlish UK ↗</a>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
          '<a href="' + youtubeUrl(term) + '" target="_blank" rel="noopener" style="flex:1;display:flex;align-items:center;justify-content:center;padding:8px;border-radius:10px;background:#fee2e2;color:#991b1b;text-decoration:none;font-weight:800;font-size:12.5px">▶ YouTube Klipleri ↗</a>' +
          '<a href="https://giphy.com/search/' + encodeURIComponent(q) + '" target="_blank" rel="noopener" style="flex:1;display:flex;align-items:center;justify-content:center;padding:8px;border-radius:10px;background:#ede9fe;color:#4c1d95;text-decoration:none;font-weight:800;font-size:12.5px">🎞️ GIPHY\'de Ara ↗</a>' +
        '</div>' +
        '<div style="padding:11px 12px;border-radius:12px;background:#f8fafc;color:#0f172a;border:1.5px solid #cbd5e1">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">' +
            '<span style="font-size:13px;font-weight:800;color:#1e1b4b">📎 Bu Fiile Kendi GIF / WebP Görselini Ekle</span>' +
            (global.DHGifUretici && DHGifUretici.modalAc ? '<button type="button" id="dhKmGifUret" style="padding:6px 10px;border:0;border-radius:8px;background:#0f766e;color:#fff;font:800 12px/1.2 inherit;cursor:pointer">✨ Özel GIF Üret</button>' : '') +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">' +
            '<input id="dhKmGifUrl" type="url" placeholder="Doğrudan .gif / .webp bağlantısı yapıştır (https://…)" style="flex:1;min-width:190px;padding:7px 9px;border:1px solid #94a3b8;border-radius:8px;font:600 12.5px/1.2 inherit;background:#fff;color:#0f172a">' +
            '<button type="button" id="dhKmGifUrlBtn" style="padding:7px 12px;border:0;border-radius:8px;background:#4f46e5;color:#fff;font:800 12.5px/1.2 inherit;cursor:pointer">Kaydet</button>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<label style="display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:8px;border:1px solid #94a3b8;background:#ffffff;color:#0f172a;font:700 12px/1.2 inherit;cursor:pointer">📁 Cihazdan GIF/WebP Seç (≤2.5 MB)<input id="dhKmGifDosya" type="file" accept="image/gif,image/webp,image/png,image/jpeg" style="display:none"></label>' +
            '<button type="button" id="dhKmGifSil" style="display:none;padding:6px 10px;border-radius:8px;border:1px solid #fca5a5;background:#fef2f2;color:#991b1b;font:800 12px/1.2 inherit;cursor:pointer">🗑️ Özel GIF\'i Kaldır</button>' +
          '</div>' +
          '<div id="dhKmGifDurum" style="margin-top:6px;font-size:12px;font-weight:700;color:#0f766e"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    m.querySelector("#dhKmKapat").onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };

    var box = m.querySelector("#dhKmMedya");
    var silBtn = m.querySelector("#dhKmGifSil");
    var durum = m.querySelector("#dhKmGifDurum");

    function onizle(son) {
      if (!box) return;
      if (son) {
        kutuyaUygula(box, son);
        if (silBtn) silBtn.style.display = (son.tip === "custom") ? "inline-flex" : "none";
      } else {
        box.innerHTML = '<span style="font-size:13px">Anlık önizleme bulunamadı — yukarıdaki YouGlish veya GIPHY düğmelerini kullanabilirsin.</span>';
      }
    }

    bul(term, { sorgu: sorgu, zorla: true }).then(onizle);

    var sb = m.querySelector("#dhKmSonraki");
    if (sb) sb.onclick = function () {
      sb.disabled = true; sb.textContent = "⏳ Aranıyor…";
      bul(term, { sorgu: sorgu, sonraki: true, ozelAtla: true, zorla: true }).then(function (son) {
        sb.disabled = false; sb.textContent = "🔄 Başka GIF / Video Dene";
        onizle(son);
        sayfaKutulariniTazele(term);
      });
    };

    var urBtn = m.querySelector("#dhKmGifUret");
    if (urBtn) urBtn.onclick = function () {
      if (global.DHGifUretici && DHGifUretici.modalAc) {
        DHGifUretici.modalAc(term, tr || "", term, function () {
          durum.style.color = "#0f766e";
          durum.textContent = "✓ Ürettiğin özel GIF kaydedildi!";
          bul(term, { zorla: true }).then(onizle);
          sayfaKutulariniTazele(term);
        });
      }
    };

    var urlBtn = m.querySelector("#dhKmGifUrlBtn");
    if (urlBtn) urlBtn.onclick = function () {
      var u = (m.querySelector("#dhKmGifUrl").value || "").trim();
      if (!/^https?:\/\//i.test(u)) {
        durum.style.color = "#b91c1c";
        durum.textContent = "Lütfen https:// ile başlayan geçerli bir GIF/görsel bağlantısı yapıştır.";
        return;
      }
      ozelGifKaydet(term, u).then(function (ok) {
        if (!ok) return;
        durum.style.color = "#0f766e";
        durum.textContent = "✓ Özel GIF kaydedildi! Bu fiil artık her yerde bu görselle açılacak.";
        bul(term, { zorla: true }).then(onizle);
        sayfaKutulariniTazele(term);
      });
    };

    var dosyaInp = m.querySelector("#dhKmGifDosya");
    if (dosyaInp) dosyaInp.onchange = function () {
      var f = dosyaInp.files && dosyaInp.files[0];
      if (!f) return;
      if (f.size > MAX_UPLOAD_BYTES) {
        durum.style.color = "#b91c1c";
        durum.textContent = "Dosya çok büyük (" + (f.size / 1048576).toFixed(1) + " MB). Lütfen 2.5 MB altında bir GIF/WebP seç.";
        return;
      }
      var fr = new FileReader();
      fr.onload = function () {
        ozelGifKaydet(term, String(fr.result || "")).then(function (ok) {
          if (!ok) return;
          durum.style.color = "#0f766e";
          durum.textContent = "✓ \"" + f.name + "\" kalıcı olarak bu fiile bağlandı!";
          bul(term, { zorla: true }).then(onizle);
          sayfaKutulariniTazele(term);
        });
      };
      fr.readAsDataURL(f);
    };

    if (silBtn) silBtn.onclick = function () {
      ozelGifSil(term).then(function () {
        durum.style.color = "#0f766e";
        durum.textContent = "✓ Özel GIF kaldırıldı; varsayılan görsele dönüldü.";
        silBtn.style.display = "none";
        bul(term, { zorla: true }).then(onizle);
        sayfaKutulariniTazele(term);
      });
    };
  }

  /* ==================== AYAR ŞERİDİ (STÜDYO & MENÜ) ==================== */
  function ayarPanelHtml() {
    var m = modOku(), gp = giphyKey(), tn = tenorKey(), px = pexelsKey(), pb = pixabayKey();
    var gifHazir = !!(gp || tn), videoHazir = !!(px || pb), efekt = gifEfektAcik();
    var ozet = gifHazir
      ? "GIPHY/Tenor GIF + 328 Yerleşik Gerçek GIF"
      : (videoHazir
          ? "Pexels/Pixabay HD Video + 328 Yerleşik Gerçek GIF"
          : (m === "svg"
              ? "Hareketli Şema (Çevrimdışı)"
              : "328 Yerleşik Gerçek Animasyonlu GIF (472 Kavram · Anahtarsız)"));

    return '<div style="padding:12px 14px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;margin-bottom:12px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<div style="font-size:13.5px;font-weight:800;color:#1e1b4b">🎞️ Görsel &amp; GIF Modu: <span style="color:#0f766e">' + ozet + '</span></div>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap">' +
          [["oto", "🎞️ Gerçek GIF'ler (Varsayılan)"], ["svg", "✏️ Hareketli Şema"]].map(function (x) {
            var ak = (m === "svg") === (x[0] === "svg");
            return '<button type="button" data-dhmedmod="' + x[0] + '" style="padding:5px 10px;border-radius:99px;border:1.5px solid ' + (ak ? "#4f46e5" : "#cbd5e1") + ';background:' + (ak ? "#4f46e5" : "#f8fafc") + ';color:' + (ak ? "#fff" : "#0f172a") + ';font:700 12px/1.2 inherit;cursor:pointer">' + x[1] + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#4f46e5">🎞️🎬 Gerçek GIF (GIPHY / Tenor) veya HD Video (Pexels / Pixabay) Aç — Ücretsiz 1 Dk Kurulum</summary>' +
        '<div style="margin:8px 0;padding:9px 11px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px;color:#334155;line-height:1.5">' +
          '<b style="color:#1e1b4b">⚡ 1 Dakikada Ücretsiz GIF Anahtarı Nasıl Alınır?</b><br>' +
          '1. <a href="https://developers.giphy.com/dashboard/" target="_blank" rel="noopener" style="color:#4f46e5;font-weight:700">developers.giphy.com ↗</a> adresinde ücretsiz hesap aç → <b>Create an API Key → API</b> seç ve anahtarı kopyala.<br>' +
          '2. Aşağıdaki <b>GIPHY</b> kutusuna yapıştırıp <b>Kaydet</b>\'e bas <i>(hesabınla buluta otomatik yedeklenir; başka cihazda oturum açtığında GIF\'ler kendiliğinden görünür)</i>.<br>' +
          '3. Artık her fiil gerçek hareketli GIF olarak açılır; karttaki <b>🔄 Başka GIF</b> ile alternatife geçebilir veya <b>🎞️ → 📎</b> ile kendi GIF\'ini yükleyebilirsin!' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;margin-bottom:8px">' +
          '<input id="dhGpInp" type="password" value="' + esc(gp) + '" placeholder="🎞️ GIPHY API Key (önerilen)" style="padding:8px 10px;border:1px solid #94a3b8;border-radius:9px;font:600 13px/1.2 inherit;background:#fff;color:#0f172a">' +
          '<input id="dhTnInp" type="password" value="' + esc(tn) + '" placeholder="🎞️ Tenor v2 API Key (isteğe bağlı)" style="padding:8px 10px;border:1px solid #94a3b8;border-radius:9px;font:600 13px/1.2 inherit;background:#fff;color:#0f172a">' +
          '<input id="dhPxInp" type="password" value="' + esc(px) + '" placeholder="🎬 Pexels Video Key (isteğe bağlı)" style="padding:8px 10px;border:1px solid #94a3b8;border-radius:9px;font:600 13px/1.2 inherit;background:#fff;color:#0f172a">' +
          '<input id="dhPbInp" type="password" value="' + esc(pb) + '" placeholder="🎬 Pixabay Video Key (isteğe bağlı)" style="padding:8px 10px;border:1px solid #94a3b8;border-radius:9px;font:600 13px/1.2 inherit;background:#fff;color:#0f172a">' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<button type="button" id="dhMedKaydet" style="padding:8px 16px;border:0;border-radius:9px;background:#0f766e;color:#fff;font:800 13px/1.2 inherit;cursor:pointer">Anahtarları Kaydet</button>' +
          '<span id="dhMedDurum" style="font-size:12px;color:#0f766e;font-weight:700"></span>' +
        '</div>' +
      '</details>' +
    '</div>';
  }

  function ayarPanelBagla(kap, yenidenCiz) {
    if (!kap) return;
    kap.querySelectorAll("[data-dhmedmod]").forEach(function (b) {
      b.onclick = function () { modAyarla(b.getAttribute("data-dhmedmod")); if (yenidenCiz) yenidenCiz(); };
    });
    var efBtn = kap.querySelector("[data-dhgifefekt]");
    if (efBtn) efBtn.onclick = function () {
      gifEfektAyarla(!gifEfektAcik());
      if (yenidenCiz) yenidenCiz();
    };
    var kb = kap.querySelector("#dhMedKaydet");
    if (kb) kb.onclick = function () {
      var gp = (kap.querySelector("#dhGpInp") || {}).value || "";
      var tn = (kap.querySelector("#dhTnInp") || {}).value || "";
      var px = (kap.querySelector("#dhPxInp") || {}).value || "";
      var pb = (kap.querySelector("#dhPbInp") || {}).value || "";
      giphyKey(gp); tenorKey(tn); pexelsKey(px); pixabayKey(pb);
      _mem = {};
      try { if (global.DHCloudSync && DHCloudSync.pushSoon) DHCloudSync.pushSoon(); } catch (e) {}
      var dm = kap.querySelector("#dhMedDurum");
      if (dm) {
        dm.textContent = (gp || tn)
          ? "✓ GIF anahtarı kaydedildi ve buluta yedekleniyor! Diğer cihazlarında oturum açtığında GIF'ler otomatik görünecek."
          : ((px || pb)
              ? "✓ HD Video anahtarı kaydedildi ve buluta yedekleniyor! Diğer cihazlarında otomatik görünecek."
              : "✓ Anahtarlar temizlendi; yerleşik 328 gerçek GIF modu aktif.");
      }
      if (yenidenCiz) setTimeout(yenidenCiz, 450);
    };
  }

  global.DHMedya = {
    SURUM: "7",
    bulutSenkronSonrasiTazele: bulutSenkronSonrasiTazele,
    SORGULAR: SORGULAR,
    hareketSinifi: hareketSinifi,
    gifEfektAcik: gifEfektAcik,
    gifEfektAyarla: gifEfektAyarla,
    yerelGifYukle: yerelGifYukle,
    yerelGifBul: yerelGifBul,
    arasaacYukle: arasaacYukle,
    arasaacBul: arasaacBul,
    ozelGifOku: ozelGifOku,
    ozelGifKaydet: ozelGifKaydet,
    ozelGifSil: ozelGifSil,
    modOku: modOku,
    modAyarla: modAyarla,
    giphyKey: giphyKey,
    tenorKey: tenorKey,
    pexelsKey: pexelsKey,
    pixabayKey: pixabayKey,
    disKaynakVar: disKaynakVar,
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
