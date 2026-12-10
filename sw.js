/* sw.js — Dil Harita service worker
   v4: HIZ + GÜNCELLİK DENGESİ
   ------------------------------------------------------------------
   v3'te HER istek ağdan alınıyordu; bu yüzden mobilde her açılış ağı
   beklemek zorundaydı ve hiç açılmamış bir sayfa çevrimdışı çalışmıyordu.

   v4 stratejisi:
   1) KURULUMDA kabuk dosyaları önbelleğe alınır → ilk çevrimdışı açılış da çalışır.
   2) HTML sayfaları: AĞ-ÖNCELİKLİ (yüklediğiniz değişiklik anında görünür,
      "yükledim ama değişmedi" olmaz), ağ yoksa önbellekten.
   3) JS/CSS/görsel/font/JSON: ÖNBELLEK-ÖNCELİKLİ + ARKA PLANDA TAZELEME
      (stale-while-revalidate). Sayfa anında açılır, yeni sürüm sessizce
      indirilip bir sonraki açılışta devreye girer.
   4) Bildirim tıklama / push davranışı v3 ile aynı.
*/
var SW_VERSION = "dh-sw-v740";  /* Müfredat 10'ar cümlelik parçalara bölündü (1.090 parça = 1.090 ders); 388 gizli '-' alan, 206 fonetik kayıt, 23 bağlamsız A2-M04 cümlesi ve 37 iş jargonu cümlesi düzeltildi */
/* onceki v739: Deniz avatarı: kademeli yükleme, uyarlanabilir WebGL ağı, karma TR+EN ses/viseme, RMS dudak zarfı, pedagojik jest, Piper zaman aşımı ve Dil Sahne köprüsü */
/* onceki v738: A2-M23-P4-019 dilbilgisi alanındaki "#NAME?" düzeltildi */
/* onceki v737: müfredat düzeltme E */
/* onceki v736: kopya açıklamalar cümleye özel */
/* onceki v735: resim aramaları (imgQuery) */
/* onceki v734: B1/B2 seviye altı 348 kısa cümle */
/* onceki v733: B2-M13…M16 392 cümle */
/* onceki v732: B2-M22…M25 (İş iletişimi, Hobiler, Sorunlar, Hatalar) 357 cümle */
/* onceki v731: B2-M17…M21 (Otel, Havalimanı, Restoran, Doktor, Telefon) 469 cümle */
/* onceki v730: Müfredat düzeltme A: IPA Amerikan (2.694), karışık alanlar temizlendi */
/* onceki v729: Gemini — boşalan 8 sayfa geri yüklendi */
/* onceki v723: A1/A2: boş kalan 751 kullanım açıklaması (aiExplain) elle yazıldı */
/* onceki v722: Dil Sahne: dördüncü uygulama; A1-M00 Günlük ifadeler */
/* onceki v721: Resim: asıl nesne kelimesi eşleşmeli; önbellek img:v4: */
/* onceki v720: Resim araması daha seçici; önbellek img:v3: */
/* onceki v719: Yeni görünümü dene kartı kaldırıldı; senkron rozeti telefonda gizlenir */
/* onceki v718: Konuşkan Öğren üniteleri açılır kapanır */
/* onceki v717: Konuşkan alıştırma bitince sıradakini sorar */
/* onceki v716: Konuşkan sol menüsündeki seviye listesi kaldırıldı */
/* onceki v715: Bölüm yüzdesi tikli adımlardan; cümle tekrarı ayrı */
/* onceki v714: Not defterim üç uygulamada ortak */
/* onceki v713: Öğretmen sayfası düğmeleri sade */
/* onceki v711: Seviyeye uygunluk: 382 cümle (A1 280, A2 44, B1 58) değişti; YZ sohbeti seviyeye göre; Dil Yolu sohbetinde TR çeviri düğmesi */
/* onceki v710: YZ sohbetinde noktalama / büyük harf asla hata değil: Dil Yolu sohbet+yazma, Dil Harita sohbetleri (chat-core), immersive, hata defteri */
/* onceki v709: Resimler cümleye uysun: dh-resim-ara.js (başlık/etiket eşleşmesi, kitap gravürleri elenir), önbellek img:v2: */
/* onceki v708: Modül sabit: üç uygulama düğmesi açık modülü (seviyeden bağımsız, Modüllerim dahil, Dil Harita'da aynı parça) taşır */
/* onceki v707: Akordeon: modül açılınca liste çalışma ekranının arasında kalıyordu (açılmıyor gibi görünüyordu); kopuk kutuda ?mod= ile açılır; YouTube modülleri video adıyla gruplanır */
/* onceki v706: Modül akordeonu: Benim (Modüllerim) de gruplu: alan → kaynak konu → parçalar */
/* onceki v705: Cümle Çalış modül listesi akordeon: seviye → konu → parçalar (dh-modul-akordeon.js) */
/* onceki v704: Dil Harita: Cümle Çalış listesi seviyenle başlar (etiketli); seviyenden farklı modülde "Bu modül B1 seviyesinde (tekrar)" şeridi */
/* onceki v703: Seviye tek: Konuşkan Öğren her zaman seviyenin kursu; uygulama düğmesi başka seviyedeki birimi taşımaz; rozet Menü düğmesinin altında kalmaz */
/* onceki v702: Seviye her ekranda: üç uygulama çubuğunda seviye rozeti (dokununca seç); Konuşkan başka seviyedeki birimi açınca seviyeyi değiştirmez; Dil Yolu göz atılan seviyeyi "Seviyen"den ayırır */
/* onceki v701: Tek seviye: Dil Harita profili, Dil Yolu Hedefim ve Konuşkan aynı seviye; sıradaki modül seviyenin üstüne çıkmaz */
/* onceki v700: Menü > Görünüm: Tam ekran (Odak modu) düğmesi geri geldi */
/* onceki v699: Öğretmene sor Dil Yolu ve Konuşkan'da; öğretmen açıklaması üç uygulamada ortak (ders defteri) */
/* onceki v698: Modül cümleleri elden geçti (2.361 kayıt), küçük parçalar doğru birime taşındı */
/* onceki v697: Kelime penceresi yeni tasarım: sekmeli kart, açık-koyu tema, tekrarsız örnekler, AI kendiliğinden çağrılmaz */
/* onceki v695: Kelime penceresi her ekranda, tek dokunuşla */
/* onceki v694: Yeni görünüm: kaldığın yer bitmiş birimi atlar */
/* onceki v693: Yeni görünüm (deneme): yeni.html */
/* onceki v692: Ortak 10 cümlelik dersler ve uygulamalar arası tamamlama */
/* onceki v691: Her ekranda üç uygulama düğmesi (dh-gecis.js) */
/* onceki v690: Dil Yolu Modüllerim / Videolarım */
/* onceki v689: Konuşkan seviye kursları ortak müfredattan, ?birim= adresi, ortak ilerleme */
/* onceki v688: Ortak ilerleme defteri (dh-ilerleme.js) */
/* onceki v687: Dil Yolu konuşma: Tekrar dene + telaffuz kelime renkleri */
/* onceki v686: Dil Yolu resimleri cümle çalışmasındaki gibi: Openverse→Commons→Wikipedia, ortak img: önbelleği */
/* onceki v685: Dil Yolu: ortak alt menü (dh-app-shell) gizlendi */
/* onceki v684: 🧭 Dil Yolu: bölüm bölüm kısa dersler (Busuu düzeni), dil bilgisi haritası, cümle bilgisi, sohbet, yazma, kontrol noktası */
/* onceki v683: hakem kararı ilk kelimeden; karar/açıklama ve iki kontrol çelişince Bildim'e hazır denmez */
/* onceki v682: tekrar geliştirme */
/* onceki v592: 🏠 Ana sayfa Deniz'in planını gösterir; eski koç ikinci AI planı yapmaz (geri dönüş: dh-ana-plan=eski) */
/* onceki v591: 🧭 Deniz müfredatta ilerletir */
/* onceki v590: 🧩 Kalan ekranların cevapları Deniz'e: akıllı tekrar, YouTube, İngilizceyi Yaşa, sesli çalış, ders, sınavlar, öbek fiil, telaffuz */
/* onceki v589: 🎬 Video izlerken süre sayılır */
/* onceki v588: 📨 Deniz Telegram sunucusu kuruldu */
/* onceki v587: ☁ Senkron: video kayıtları yalnız değişince yazılır */
/* onceki v586: 📨 Deniz Telegram */
/* onceki v585: 🔀 Karışık tekrar + ekranların "bitti" sinyali */
/* onceki v584: 🧠 FSRS: tek tekrar hesabı (dh-fsrs.js) */
/* onceki v583: 📒 Cümle bankam */
/* onceki v582: 🧑‍🏫 Öğretmenine götür: aylık özet (yazdırılabilir) */
/* onceki v439: 🤖 Boş yapay zekâ cevabı artık hata; gpt-oss kısa düşünür */
/* onceki v438: 📚 Konuşkan: Dil Harita modülleri ve tam seviye cümleleri */
/* onceki v437: ➕ Konuşkan: kendi kursunu oluştur */
/* onceki v436: 🗄️ YouTube kopyaları ve AI hafızası localStorage dışına */
/* onceki v435: 🍪 Giriş işareti çerezde (dolu localStorage) */
/* onceki v434: 🔁 Giriş döngüsü düzeltmesi */
/* onceki v433: 🔐 Zorunlu giriş + bu cihazda hatırla */
/* onceki v432: 🎓 Konuşkan seviye sınavı ve sertifika */
/* onceki v431: 🗣️ Konuşkan */
/* onceki v430: 🧰 Düğmeler */
/* onceki v310: Kolay Kullanım v2: tüm ekran denetimi */
/* onceki v309: Kolay Kullanım (50-80 yaş) görünümü */
/* onceki v308: Telefonda gercek tam ekranda kontrol dugmeleri kucuk kalmasin */
var CACHE = SW_VERSION;

/* İlk açılışta hazır olması gereken minimum kabuk. Listeyi kısa tutun:
   büyük veri dosyaları buraya GİRMEZ, onlar ilk kullanımda önbelleğe alınır. */
var SHELL = [
  "./index.html",
  "./menu.html",
  "./koc-paneli.html",
  "./ogretmen-ozeti.html",
  "./cumle-bankam.html",
  "./konuskan.html",
  "./dilyolu.html",
  "./dilyolu/dilyolu.css",
  "./dh-ilerleme.js",
  "./dh-gecis.js",
  "./dh-not-defteri.js",
  "./yeni.html",
  "./yeni/yeni.js",
  "./yeni/yeni.css",
  "./dilyolu/veri.js",
  "./dilyolu/oynatici.js",
  "./dilyolu/ekranlar.js",
  "./dilsahne.html",
  "./dilsahne/sahne.css",
  "./dilsahne/cekirdek.js",
  "./dilsahne/ders.js",
  "./dilsahne/oku.js",
  "./dilsahne/oyun.js",
  "./dilsahne/profil.js",
  "./konuskan/konuskan.js",
  "./konuskan/goruntulu.js",
  "./konuskan/google-asistan.js",
  "./konuskan/yz-kullanim.js",
  "./konuskan/youtube.js",
  "./avatar-ayarlari.html",
  "./konuskan/goruntulu.css",
  "./dh-canli-yuz.js",
  "./konuskan/konuskan.css",
  "./immersive.html",
  "./youtube-egitim.html",
  "./youtube-pratik.html",
  "./sesdalga.html",
  "./profil.html",
  "./gemini-rapor-arsivi.html",
  "./veri-gizlilik.html",
  "./manifest.webmanifest",
  "./atlas-theme.css",
  "./atlas-effects.js",
  "./product-improvements.css",
  "./product-improvements.js",
  "./kolay-kullanim.css",
  "./kolay-kullanim.js",
  "./favicon.svg",
  "./auth-guard.js",
  "./dh-odak.js",
  "./dh-olay.js",
  "./dh-koc-kilavuz.js",
  "./dh-koc-beyin.js",
  "./dh-koc-deniz.js",
  "./dh-koc-modu.js",
  "./dh-deniz-telegram.js",
  "./study-tracker.js",
  "./learning-error-system.js",
  "./dh-fsrs.js",
  "./ux-boost.js",
  "./sentences-loader.js",
  "./profile.js",
  "./speech-fallback.js",
  "./viseme-lang.js",
  "./word-popup.js",
  "./dh-ses.js",
  "./word-learning-list.js",
  "./dh-yedek.js",
  "./dh-app-shell.js",
  "./dh-insights.js",
  "./dh-session-summary.js",
  "./cloud-sync.js",
  "./dh-tokens.css",
  "./dh-ui.css",
  "./dh-gun-sonu.js",
  "./dh-pdf.js",
  "./ai-providers.js",
  "./immersive.js",
  "./immersive-youtube-study.js",
  "./youtube-egitim.js",
  "./youtube-pratik.js",
  "./youtube-session-lock.js",
  "./coach-bubble.js",
  "./idb-uyum.js",
  "./immersive.css",
  "./immersive-youtube.css",
  "./youtube-egitim.css",
  "./youtube-pratik.css",
  "./youtube-pratik-youglish.css",
  "./youtube-pratik-player-fix.css",
  "./immersive-video.css",
  "./dh-ortam-fon.js",
  "./ai-response-cache.js",
  "./ai-bulk-json-parser.js",
  "./ai-choice.js",
  "./index-app-module-filter.js",
  "./dh-modul-akordeon.js",
  "./dh-resim-ara.js",
  "./gemini-bridge.js",
  "./gemini-quality-tools.js",
  "./bulk-ai-v33.js",
  "./onboarding-guard.js",
  "./dh-modul.js",
  "./dh-modul-enjekte.js",
  "./dh-modul-vitrin.js",
  "./basla.html",
  "./data/sentences/index.json",
  "./data/sentences/examples.json",
  "./icons/icon-192.png",
  "./assets/avatars_v3/teacher/idle.webp",
  "./assets/avatars_v3/teacher/blink.webp",
  "./assets/avatars_v3/teacher/mouth-small.webp",
  "./assets/avatars_v3/teacher/mouth-medium.webp",
  "./assets/avatars_v3/teacher/mouth-open.webp",
  /* Sesbirim (viseme) kareleri — dh-avatar.js bunlari agiz senkronu icin
     kullanir. Onbellekte YOKKEN cevrimdisi acilirsa KOMSU haritasi en
     yakin kareye duser: cokme olmaz ama agiz kaba oynar. Toplam ~580 KB (9 x ~65 KB);
     kurulum bir kez agir, sonrasi tamamen cevrimdisi. */
  "./assets/avatars_v3/teacher/mouth-a.webp",
  "./assets/avatars_v3/teacher/mouth-e.webp",
  "./assets/avatars_v3/teacher/mouth-i.webp",
  "./assets/avatars_v3/teacher/mouth-o.webp",
  "./assets/avatars_v3/teacher/mouth-u.webp",
  "./assets/avatars_v3/teacher/mouth-mbp.webp",
  "./assets/avatars_v3/teacher/mouth-fv.webp",
  "./assets/avatars_v3/teacher/mouth-l.webp",
  "./assets/avatars_v3/teacher/mouth-th.webp",
  "./assets/avatars_v3/hotel/idle.webp",
  "./assets/avatars_v3/hotel/blink.webp",
  "./assets/avatars_v3/hotel/listen.webp",
  "./assets/avatars_v3/hotel/mouth-a.webp",
  "./assets/avatars_v3/hotel/mouth-e.webp",
  "./assets/avatars_v3/hotel/mouth-i.webp",
  "./assets/avatars_v3/hotel/mouth-o.webp",
  "./assets/avatars_v3/hotel/mouth-u.webp",
  "./assets/avatars_v3/hotel/mouth-mbp.webp",
  "./assets/avatars_v3/hotel/mouth-fv.webp",
  "./assets/avatars_v3/hotel/mouth-l.webp",
  "./assets/avatars_v3/hotel/mouth-th.webp",
  "./assets/avatars_v3/restaurant/idle.webp",
  "./assets/avatars_v3/restaurant/blink.webp",
  "./assets/avatars_v3/restaurant/listen.webp",
  "./assets/avatars_v3/restaurant/mouth-a.webp",
  "./assets/avatars_v3/restaurant/mouth-e.webp",
  "./assets/avatars_v3/restaurant/mouth-i.webp",
  "./assets/avatars_v3/restaurant/mouth-o.webp",
  "./assets/avatars_v3/restaurant/mouth-u.webp",
  "./assets/avatars_v3/restaurant/mouth-mbp.webp",
  "./assets/avatars_v3/restaurant/mouth-fv.webp",
  "./assets/avatars_v3/restaurant/mouth-l.webp",
  "./assets/avatars_v3/restaurant/mouth-th.webp",
  "./assets/avatars_v3/airport/idle.webp",
  "./assets/avatars_v3/airport/blink.webp",
  "./assets/avatars_v3/airport/listen.webp",
  "./assets/avatars_v3/airport/mouth-a.webp",
  "./assets/avatars_v3/airport/mouth-e.webp",
  "./assets/avatars_v3/airport/mouth-i.webp",
  "./assets/avatars_v3/airport/mouth-o.webp",
  "./assets/avatars_v3/airport/mouth-u.webp",
  "./assets/avatars_v3/airport/mouth-mbp.webp",
  "./assets/avatars_v3/airport/mouth-fv.webp",
  "./assets/avatars_v3/airport/mouth-l.webp",
  "./assets/avatars_v3/airport/mouth-th.webp",
  "./assets/avatars_v3/doctor/idle.webp",
  "./assets/avatars_v3/doctor/blink.webp",
  "./assets/avatars_v3/doctor/listen.webp",
  "./assets/avatars_v3/doctor/mouth-a.webp",
  "./assets/avatars_v3/doctor/mouth-e.webp",
  "./assets/avatars_v3/doctor/mouth-i.webp",
  "./assets/avatars_v3/doctor/mouth-o.webp",
  "./assets/avatars_v3/doctor/mouth-u.webp",
  "./assets/avatars_v3/doctor/mouth-mbp.webp",
  "./assets/avatars_v3/doctor/mouth-fv.webp",
  "./assets/avatars_v3/doctor/mouth-l.webp",
  "./assets/avatars_v3/doctor/mouth-th.webp"
];

self.addEventListener("install", function(event){
  event.waitUntil((async function(){
    try{
      var c = await caches.open(CACHE);
      // tek tek ekle: biri 404 olsa bile kurulum çökmesin
      await Promise.all(SHELL.map(function(u){
        return c.add(new Request(u, {cache:"reload"})).catch(function(){});
      }));
    }catch(e){}
    try{ await self.skipWaiting(); }catch(e){}
  })());
});

self.addEventListener("activate", function(event){
  event.waitUntil((async function(){
    try{
      var keys = await caches.keys();
      await Promise.all(keys.map(function(k){ return (k===CACHE || !/^dh-sw-/.test(k)) ? null : caches.delete(k);   /* yalnız eski uygulama önbellekleri; cihazda ses (dh-kalici-*) ve ses önbelleği (dh-tts-*) kalır */ }));
    }catch(e){}
    try{ await self.clients.claim(); }catch(e){}
  })());
});

/* stale-while-revalidate: önbellekteki varsa hemen dön, arka planda tazele */
async function swr(event, req){
  /* ?v=... gerçek bir önbellek anahtarıdır. ignoreSearch:true eski
     gemini-bridge.js'i yeni sürüm istense de döndürüyordu. */
  var cached = await caches.match(req, { ignoreSearch:false });
  var refresh = fetch(req).then(async function(r){
    if(r && r.ok){
      try{ (await caches.open(CACHE)).put(req, r.clone()); }catch(e){}
    }
    return r;
  }).catch(function(){ return null; });

  if(cached){
    // kullanıcıyı bekletme, tazelemeyi arka plana at
    try{ event.waitUntil(refresh); }catch(e){}
    return cached;
  }
  var fresh = await refresh;
  if(fresh) return fresh;
  return new Response("", { status:503, statusText:"offline" });
}

/* ağ-öncelikli + önbellek yedeği (HTML sayfaları için) */
async function networkFirst(req){
  try{
    /* GitHub Pages HTML'i 10 dk önbelleğe aldırıyor; ?defter=1 gibi ayrı adresler eski sürümde kalıyordu.
       no-cache: her açılışta sunucuya sorar (değişmemişse 304, hızlı). */
    var res;
    try{ res = await fetch(req.url, { cache:"no-cache", credentials:"same-origin" }); if(res.redirected) res = await fetch(req); }
    catch(e1){ res = await fetch(req); }
    try{
      if(res && res.ok && new URL(req.url).origin === self.location.origin){
        (await caches.open(CACHE)).put(req, res.clone());
      }
    }catch(e){}
    return res;
  }catch(e){
    var hit = await caches.match(req, { ignoreSearch:true });
    if(hit) return hit;
    // çevrimdışı ve önbellekte yok → ana sayfayı ver
    var shell = await caches.match("./index.html", { ignoreSearch:true });
    if(shell) return shell;
    return new Response("Çevrimdışısın ve bu sayfa henüz indirilmemiş.", {
      status:503, headers:{"Content-Type":"text/plain; charset=utf-8"}
    });
  }
}

function izoleYol(url){
  if (url.searchParams.get("izole") === "0") return false;
  /* Konuşkan'ın içinde açılan öğretmen çerçevesi (dh-ogretmene-sor.js &izole=1) de aynı başlığı almalı, yoksa COEP engeller */
  if (/\/teacher\.html$/.test(url.pathname) && url.searchParams.get("izole") === "1") return true;
  return /\/konuskan\.html$/.test(url.pathname) || /\/konuskan\/dh-piper-isci\.js$/.test(url.pathname);
}
function izoleEt(res){
  try{
    if (!res || res.type === "opaque" || res.type === "opaqueredirect" || res.status === 0) return res;
    var h = new Headers(res.headers);
    h.set("Cross-Origin-Opener-Policy", "same-origin");
    h.set("Cross-Origin-Embedder-Policy", "credentialless");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  }catch(e){ return res; }
}

var STATIC_RE = /\.(?:js|mjs|css|json|webp|png|jpe?g|svg|gif|woff2?|ttf|mp3|wav|ico)$/i;

self.addEventListener("fetch", function(event){
  var req = event.request;
  // yalnız GET ve http(s) — Firestore/analytics POST'larına karışma
  if (req.method !== "GET" || req.url.indexOf("http") !== 0) return;

  var url;
  try{ url = new URL(req.url); }catch(e){ return; }

  // dış origin (Firebase, AI sağlayıcıları, CDN) → dokunma
  if (url.origin !== self.location.origin) return;

  // service worker dosyaları asla önbellekten sunulmaz
  if (url.pathname.indexOf("/sw.js") !== -1 ||
      url.pathname.indexOf("firebase-messaging-sw.js") !== -1) return;

  var isDoc = req.mode === "navigate" ||
              /\.html?$/i.test(url.pathname) ||
              url.pathname.endsWith("/");

  var yanit = isDoc ? networkFirst(req)
                    : (STATIC_RE.test(url.pathname) ? swr(event, req) : networkFirst(req));
  /* Konuşkan: "cross-origin isolated" sayfa → Deniz'in cihaz sesi (Piper) birden çok çekirdekle üretilir
     (28 Kasım ölçümü: 2 çekirdekte ~1,6 kat hızlı). GitHub Pages bu başlıkları veremediği için SW ekliyor.
     credentialless: dış kaynaklar çerezsiz yüklenir (YouTube iframe'i "credentialless" özniteliğiyle).
     Kapatmak için: konuskan.html?izole=0 */
  if (izoleYol(url)) yanit = yanit.then(izoleEt);
  event.respondWith(yanit);
});

self.addEventListener("notificationclick", function(event){
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || "./index.html";
  event.waitUntil(
    self.clients.matchAll({ type:"window", includeUncontrolled:true }).then(function(list){
      for(var i=0;i<list.length;i++){
        var c = list[i];
        if(c.url && c.url.indexOf("index.html")!==-1 && "focus" in c) return c.focus();
      }
      if(self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});

self.addEventListener("push", function(event){
  var payload = {};
  try{ payload = event.data ? event.data.json() : {}; }catch(e){ payload = {}; }
  var n = payload.notification || payload || {};
  var title = n.title || "Dil Harita";
  var options = {
    body: n.body || "",
    icon: "./icons/icon-192.png",
    badge: "./icons/icon-192.png",
    tag: (payload.data && payload.data.tag) || "dh-push",
    renotify: true,
    data: { url: (payload.data && payload.data.url) || "./index.html" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

/* sayfadan "hemen güncelle": reg.waiting.postMessage("skip-waiting") */
self.addEventListener("message", function(e){
  if(e.data === "skip-waiting"){ self.skipWaiting(); }
});
