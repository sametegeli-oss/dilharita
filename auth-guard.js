/* auth-guard.js — Her sayfada oturum bekçisi (ZORUNLU GİRİŞ, 16 Kasım)
   ====================================================================
   Karar (kullanıcı isteği): Dil Harita açılışta şifre ister; misafir
   kullanım yoktur. Böylece her cihaz hesaba bağlı olur ve veriler
   Firebase'e gider (misafir modda haftalarca buluta hiçbir şey
   gitmediği fark edilmemişti).

   Mantık:
   1) Yerel işaret yoksa ("dh_logged_in") → login.html.
   2) "Bu cihazda hatırla" KAPALIYSA (dh_remember !== "1") giriş yalnız bu
      oturum için geçerlidir: sessionStorage "dh_session_ok" yoksa
      (uygulama/tarayıcı kapatılıp açılmış) → login.html.
   3) "Bu cihazda hatırla" AÇIKSA sayfa HEMEN açılır (internet beklemeden,
      çevrimdışı da çalışır).
   4) İnternet varsa Firebase oturumu arka planda doğrulanır; oturum
      gerçekten yoksa (başka cihazdan çıkış, depolama temizlenmiş) yerel
      işaret temizlenir ve login.html açılır.

   Herkese açık kalan sayfalar: login.html, veri-gizlilik.html (gizlilik
   metni girişten önce okunabilmeli), pwa-hard-reset.html (kurtarma aracı).
   ==================================================================== */
(function(){
  "use strict";
  /* TEK SEVİYE (5 Aralık, kullanıcı: "B1 seçili ama C1 dersler aktif; bütün çalışmalar seçilen seviyeye uygun olmalı").
     Dil Harita profili, Dil Yolu "Hedefim" ve Konuşkan artık aynı seviyeyi (dh-profile-v1.seviye) kullanır.
     Bir kerelik: Dil Yolu'da kullanıcının seçtiği seviye (Dil Yolu varsayılanı C1 dışında) profilden farklıysa profil o olur.
     Sayfa betiklerinden ÖNCE çalışsın diye burada (auth-guard her sayfada eşzamanlı yüklenir). */
  try{
    if(!localStorage.getItem("dh-seviye-tek-v1")){
      var __y=JSON.parse(localStorage.getItem("dh-dilyolu-v1")||"null"), __sv=__y&&__y.hedef&&__y.hedef.seviye;
      var __p=JSON.parse(localStorage.getItem("dh-profile-v1")||"{}")||{};
      if(/^(A1|A2|B1|B2|C2)$/.test(String(__sv||"")) && __p.seviye!==__sv){
        var __t=Date.now(); __p.seviye=__sv; __p.seviyeTarih=__t; __p.guncellendi=__t;
        localStorage.setItem("dh-profile-v1",JSON.stringify(__p)); localStorage.setItem("dh-level",__sv);
        var __pol=JSON.parse(localStorage.getItem("dh-teacher-policy-v1")||"null");
        if(__pol&&typeof __pol==="object"){ __pol.seviye=__sv; localStorage.setItem("dh-teacher-policy-v1",JSON.stringify(__pol)); }
      }
      localStorage.setItem("dh-seviye-tek-v1","1");
    }
  }catch(e){}

  /* Kimlik doğrulama kullanan eski sayfalarda ortak erişilebilirlik, çevrimdışı
     durum, hata günlüğü ve PWA güncelleme katmanını da garanti et. */
  if(!document.querySelector('script[src*="ux-boost.js"]')){
    var ux=document.createElement("script"); ux.src="./ux-boost.js?v=2"; document.head.appendChild(ux);
  }

  var page = decodeURIComponent((location.pathname.split("/").pop() || "index.html")).toLowerCase();
  var PUBLIC = ["login.html", "veri-gizlilik.html", "pwa-hard-reset.html"];
  if (PUBLIC.indexOf(page) !== -1) return;

  /* TEK AKTİVİTE KAYDI (koç planı): her korumalı sayfada etkin süre ve cevaplar dh-olay.js ile kaydedilir. */
  if(!document.querySelector('script[src*="dh-olay.js"]')){
    var ol=document.createElement("script"); ol.src="./dh-olay.js?v=6"; document.head.appendChild(ol);
  }
  /* ORTAK İLERLEME DEFTERİ: Dil Harita · Dil Yolu · Konuşkan aynı birim ilerlemesini okur/yazar (dh-ilerleme.js). */
  if(!document.querySelector('script[src*="dh-ilerleme.js"]')){
    var il=document.createElement("script"); il.src="./dh-ilerleme.js?v=7"; document.head.appendChild(il);
  }
  /* TEK MARKA TEMA & MİKRO-SES KATMANI (v751): Açık/Koyu/Otomatik tema birliği + Web Audio SFX + PNG başarı kartı. */
  if(!document.querySelector('script[src*="dh-tema.js"]')){
    var tm=document.createElement("script"); tm.src="./dh-tema.js?v=3"; document.head.appendChild(tm);
  }
  /* PEDAGOJİ & GÖRSELLİK KATMANI (v746–v751): CEFR Can-Do, dil politikası, kelime derinliği, görsel diyagramlar. */
  if(!document.querySelector('script[src*="dh-cando.js"]')){
    var cd=document.createElement("script"); cd.src="./dh-cando.js?v=2"; document.head.appendChild(cd);
  }
  if(!document.querySelector('script[src*="dh-kelime-derinlik.js"]')){
    var kd=document.createElement("script"); kd.src="./dh-kelime-derinlik.js?v=1"; document.head.appendChild(kd);
  }
  if(!document.querySelector('script[src*="dh-gorsel.js"]')){
    var gv=document.createElement("script"); gv.src="./dh-gorsel.js?v=2"; document.head.appendChild(gv);
  }
  /* ÜÇ UYGULAMA DÜĞMESİ ↔ TEK SİSTEM 5 SEKMELİ GEZİNME (dh-gecis.js v12). */
  if(!document.querySelector('script[src*="dh-gecis.js"]')){
    var gc=document.createElement("script"); gc.src="./dh-gecis.js?v=12"; document.head.appendChild(gc);
  }
  /* KELİME PENCERESİ: her ekranda İngilizce kelimeye tek dokunuşla açıklama (word-popup.js v3 + derinlik). */
  (function(){
    function ekle(){ if(document.querySelector('script[src*="word-popup.js"]') || window.DHWordPop) return; var wp=document.createElement("script"); wp.src="./word-popup.js?v=tm10"; document.head.appendChild(wp); }
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", ekle); else ekle();
  })();
  /* ODAK MODU (tam ekran mantığı): açıksa çubuklar ilk çizimden itibaren gizli (titreme olmasın); ayrıntı dh-odak.js */
  try{
    if(localStorage.getItem("dh-odak-v1")==="1" && !/^(basla|pwa-reset|google-donus)\.html?$/.test(page)){
      document.documentElement.classList.add("dh-odak");
      var os=document.createElement("style");
      os.textContent="html.dh-odak .kk-alt,html.dh-odak .kk-ust-menu,html.dh-odak .kk-bosluk,html.dh-odak .dh-primary-nav,html.dh-odak .dh-app-nav,html.dh-odak .dh-mobile-menu-button,html.dh-odak .dh-mobile-menu{display:none!important}";
      document.head.appendChild(os);
    }
  }catch(e){}
  if(!document.querySelector('script[src*="dh-odak.js"]')){
    var od=document.createElement("script"); od.src="./dh-odak.js?v=1"; document.head.appendChild(od);
  }
  /* KOÇ MODU (koç planı 3. aşama): açıkken her sayfada şerit + adım geçişleri; kapalıyken hiçbir şey çizmez. */
  if(!document.querySelector('script[src*="dh-koc-modu.js"]')){
    var km=document.createElement("script"); km.src="./dh-koc-modu.js?v=7"; document.head.appendChild(km);
  }
  /* DENİZ TELEGRAM: bağlıysa saatte bir kısa durum özeti (bağlı değilse hiçbir şey göndermez). */
  if(!document.querySelector('script[src*="dh-deniz-telegram.js"]')){
    var dt=document.createElement("script"); dt.src="./dh-deniz-telegram.js?v=3"; document.head.appendChild(dt);
  }

  function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function ss(k){ try{ return sessionStorage.getItem(k); }catch(e){ return null; } }
  /* Giriş işareti çerezde de tutulur (login.html): localStorage dolunca
     (QuotaExceededError) "dh_logged_in" yazılamıyordu → giriş döngüsü. */
  function cerez(ad){ var m=document.cookie.match(new RegExp("(?:^|; )"+ad+"=([^;]*)")); return m?m[1]:null; }
  function cerezSil(ad){ var yol=location.pathname.replace(/[^/]*$/,""); document.cookie=ad+"=; path="+yol+"; max-age=0"; }
  function hasLocalLogin(){ return ls("dh_logged_in") === "1" || cerez("dh_auth") === "1"; }
  /* "Bu cihazda hatırla" varsayılan olarak işaretli: işaret hiç okunamıyorsa (silinmiş, yazılamamış)
     hatırlanmış sayılır; yalnız açıkça "0" ise oturumluk girişe dönülür. */
  function remembered(){
    var l = ls("dh_remember"), c = cerez("dh_rem");
    if (l === "1" || c === "1") return true;
    return l !== "0" && c !== "0";
  }
  /* giriş günlüğü: şifre neden yeniden soruldu? (son 25 olay, bu cihazda; Ayarlar'dan ya da konsoldan okunur) */
  function gunluk(olay){
    try{ var a = JSON.parse(localStorage.getItem("dh_giris_gunluk") || "[]");
      /* aynı not 24 saat içinde tekrar yazılmaz */
      for (var i = a.length - 1; i >= 0; i--){ if (a[i].o === olay){ if (Date.now() - Date.parse(a[i].t) < 864e5) return; break; } }
      a.push({ t: new Date().toISOString(), s: page, o: olay });
      localStorage.setItem("dh_giris_gunluk", JSON.stringify(a.slice(-25))); }catch(e){}
  }
  /* Telefon yer açmak için site verisini (giriş dahil) silmesin: kalıcı depolama iste (Chrome çoğu zaman sessizce verir) */
  try{ if (navigator.storage && navigator.storage.persist && navigator.storage.persisted) navigator.storage.persisted().then(function(p){ if (!p) navigator.storage.persist().then(function(ok){ if (!ok) gunluk("kalıcı depolama verilmedi"); }); }); }catch(e){}
  function clearLocalLogin(){
    try{
      localStorage.removeItem("dh_logged_in");
      localStorage.removeItem("dh_logged_uid");
      localStorage.removeItem("dh_logged_email");
    }catch(e){}
    try{ sessionStorage.removeItem("dh_session_ok"); }catch(e){}
    try{ cerezSil("dh_auth"); }catch(e){}
  }
  var gidiyor = false;
  /* DÖNGÜ SİGORTASI: bir hata yüzünden giriş ↔ sayfa arasında gidip
     gelinirse (16 Kasım'da oldu) 30 sn içinde 3. yönlendirmede durur,
     sayfayı açık bırakır ve kullanıcıya not gösterir. */
  function donguVar(){
    try{
      var now=Date.now(), arr=JSON.parse(sessionStorage.getItem("dh_guard_hops")||"[]").filter(function(t){ return now-t<30000; });
      arr.push(now); sessionStorage.setItem("dh_guard_hops", JSON.stringify(arr));
      return arr.length>=3;
    }catch(e){ return false; }
  }
  function donguNotu(){
    try{
      var d=document.createElement("div"); d.setAttribute("role","alert");
      d.style.cssText="position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;background:#1e293b;color:#f8fafc;border:2px solid #f59e0b;border-radius:14px;padding:12px 14px;font:600 16px/1.45 system-ui";
      d.textContent="Oturum doğrulanamadı. Çalışmaya devam edebilirsin; sorun sürerse Kitaplık menüsünden çıkış yapıp yeniden giriş yap.";
      (document.body||document.documentElement).appendChild(d);
      setTimeout(function(){ try{ d.remove(); }catch(e){} }, 9000);
    }catch(e){}
  }
  function goLogin(){
    if (gidiyor) return;
    if (donguVar()){ try{ document.documentElement.style.visibility=""; }catch(e){} if(document.body) donguNotu(); else document.addEventListener("DOMContentLoaded", donguNotu); return; }
    gidiyor = true;
    /* Yönlendirme sürerken sayfa içeriği bir an görünmesin. */
    try{ document.documentElement.style.visibility = "hidden"; }catch(e){}
    var son = location.pathname.split("/").pop() || "index.html";
    try{ son = decodeURIComponent(son); }catch(e){}
    var here = son + (location.search || "") + (location.hash || "");
    location.replace("./login.html?next=" + encodeURIComponent(here));
  }

  // --- 1) ve 2): giriş yoksa ya da hatırlanmayan oturum kapanmışsa ---
  if (!hasLocalLogin() || (!remembered() && ss("dh_session_ok") !== "1")) {
    gunluk(!hasLocalLogin() ? "yerel giriş işareti yok" : "hatırla kapalı, oturum kapanmış");
    goLogin();
    return;
  }

  // --- 3) Giriş var: sayfa açılır. İnternet varsa arka planda doğrula. ---
  var firebaseConfig = {
    apiKey: "AIzaSyBZTHvP8xX94UMtKRt7hIYN7qpbO2gz0Zg",
    authDomain: "sentencemode.firebaseapp.com",
    projectId: "sentencemode",
    storageBucket: "sentencemode.firebasestorage.app",
    messagingSenderId: "1048475533632",
    appId: "1:1048475533632:web:3f719b6da4397ed7c53aa5"
  };

  // Arka plan doğrulaması — sayfayı engellemez. İnternet yoksa import başarısız olur,
  // sorun değil; yerel işarete güvenip devam ederiz (offline çalışma).
  Promise.all([
    import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js")
  ]).then(function(mods){
    var appMod = mods[0], authMod = mods[1];
    var app;
    try{
      var existing = appMod.getApps && appMod.getApps();
      app = (existing && existing.length) ? existing[0] : appMod.initializeApp(firebaseConfig);
    }catch(e){ app = appMod.initializeApp(firebaseConfig); }
    var auth = authMod.getAuth(app);
    /* KALICILIĞA DOKUNULMAZ. Oturumun nerede saklanacağını yalnız
       login.html seçer ("Bu cihazda hatırla": IndexedDB, değilse oturumluk).
       Eskiden burada setPersistence(localStorage) çağrılıyordu: oturum
       IndexedDB'deyken Firebase onu göremiyor, "çıkış yapılmış" sanıyordu.
       Sonuç: giriş ↔ ana sayfa döngüsü ve haftalarca buluta yazılmayan veri.
       getAuth varsayılan olarak IndexedDB, localStorage ve sessionStorage'ın
       hepsine bakar. authStateReady, kayıtlı oturum okunana kadar bekler. */
    var hazir = auth.authStateReady ? auth.authStateReady()
      : new Promise(function(r){ var u=authMod.onAuthStateChanged(auth,function(){ try{u();}catch(e){} r(); }); });
    hazir.then(function(){
      var user = auth.currentUser;
      if (user){
        try{ localStorage.removeItem("dh_guest_mode"); }catch(e){}
        try{ sessionStorage.removeItem("dh_guard_hops"); }catch(e){}
        try{ localStorage.setItem("dh_logged_in","1"); }catch(e){}
        try{ localStorage.setItem("dh_logged_uid", user.uid || ""); }catch(e){}
        try{ if(user.email) localStorage.setItem("dh_logged_email", user.email); }catch(e){}
      } else {
        if (navigator.onLine === false) return;   /* çevrimdışı: yerel işarete güven */
        /* Telefonda Firebase oturumu uygulama açılırken bir an "yok" görünebiliyor (depo geç açılıyor).
           Hatırlanan girişte hemen şifre istenmez: 2 kez daha (toplam ~6 sn) bakılır. */
        var deneme = 0;
        (function tekrarBak(){
          if (auth.currentUser) return;
          if (remembered() && deneme < 2){ deneme++; setTimeout(function(){
              var u = authMod.onAuthStateChanged(auth, function(us){ try{ u(); }catch(e){} if (us){ gunluk("oturum geç geldi (" + deneme + ". bakış)"); return; } tekrarBak(); });
            }, 3000); return; }
          gunluk("Firebase oturumu yok" + (remembered() ? " (hatırlanan girişte de)" : ""));
          clearLocalLogin();
          goLogin();
        })();
      }
    }).catch(function(){});
  }).catch(function(){
    // İnternet yok / Firebase yüklenemedi: yerel işarete güvenip offline devam.
  });
})();
