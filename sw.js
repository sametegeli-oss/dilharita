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
var SW_VERSION = "dh-sw-v773";  /* v773: YouTube transkript cumlesine tiklayinca oynatma baslamama/donma kesin onarimi — seek() arabellek (BUFFERING) sirasinda seekTo sifirlamasi durduruldu, loopOn 100ms seek firtinasi engellendi, guideHold/turkishHold kilitleri seek/playPause aninda sifirlandi, tarayici autoplay engeline karsi otomatik sessiz baslat+ses ac & tek tikla ses/video katmani kurtarma eklendi, youtube-pratik transkript tiklamasi seekQuiet yerine aninda oynatir */
/* onceki v772: YouTube video oynatma duzeltmeleri — youtube-egitim.js (translationPlaybackHold kilitlenme/oynatici silinme onarimi, tam ekran dokunarak oynat/duraklat, iframe referrerpolicy + youtube-nocookie yedek gecis, kayitli segmentli videolarin dogrudan acilmasi), youtube-pratik.js (video degistirince iframe yenileme, otomatik oturum hazirlama + tek tikla kesit oynatma), dilsahne/ders.js (credentialless kaldirildi), immersive-youtube-study.js ve videopractice.html (dh-pexels-key yedegi) */
/* onceki v771: Golgeleme Studyosu (#golgeleme) gercek ses kaydi + geri dinleme + A/B karsilastirma (Ornek -> Sen, 0.8x yavas dinleme, canli oynatma imleci) ve kullanici sesi akustik haritalama motoru (dh-gorsel.js v4 — otokorelasyon F0 perde egrisi, ses siddeti/vurgu dalgasi, duraksama tespiti, yarim ton dinamigi ve hedef melodiyle ust uste karsilastirma) */
/* onceki v770: 6-in-1 Akilli Koc & Akicilik Paketi — Tek Dugmelik 15 Dk Gunluk Akis (index.html), Gunluk Hayatta Nasil Denir katmani (tekrar + dilsahne), Akicilik & Golgeleme WPM Hiz Olceri (#golgeleme), Ilgi Alanina Gore Gunun 1 Dk B1 Metni (#gunun-metni), Inatci Kart (Leech) Hafiza + GIF Kurtarma Modali ve Tek Sayfalik Gercek CEFR Gelisim Karnesi (#karne) */
/* onceki v769: Gece Pekistirme & Uyku Modu (gece.html) — uyku oncesi sakin tekrar, TMR pasif dinleme, 0 KB Web Audio pembe gurultu/yagmur/432Hz ortam sesi, yumusak fade-out uyku zamanlayicisi, AMOLED saf siyah uyku perdesi + Wake Lock ve sabah 2 dakikalik hizli hatirlama (index.html + menu.html + tekrar.html + cloud-sync) */
/* onceki v768: GIF/medya anahtarlari (dh-giphy-key, dh-tenor-key, dh-pexels-key, dh-pixabay-key) ve ozel GIF'ler (img:custom:*) bulutta otomatik yedeklenir ve diger cihazda senkron sonrasi aninda tazelenir + interaktif sayfalarda (pedagoji-studyo, dilsahne B1, modul-testi, practice/ogren) beyaz/acik zemin uzerindeki soluk gri yazi kontrast hatalari giderildi */
/* onceki v767: tekrar.html otomatik Seviye Siniri (<= DHProfile.level(), ust seviye B2/C1 kartlar silinmeden gizlenir + mod cubugunda tek tikla ac/kapa) + Edebi/Devrik Pasif Tanima Modu (Scarcely/Hardly/No sooner... otomatik tanima + gunluk esdeger kabul) */
/* onceki v766: tekrar.html 5 mantik iyilestirmesi + dairesel FSRS ilerleme halkasi & akis seridi (wsrs kelime tekrarlari kuyruga alindi, Sadece Hatalarim filtresi kalici duzeltildi, 4 kademeli FSRS + canli gun onizlemesi, yanlis kart 3-4 kart sonra aktif geri cagirma, +10 eklemede metin indirme) */
/* onceki v765: tekrar.html profesyonel tasarim yukseltmesi — Figtree tipografi, Acik/Koyu yuksek kontrast tema dugmesi, FSRS ilerleme cubugu + modern tugla seridi, 2 kademeli Zor/Bildim + yardimci arac duzeni, cevap sonrasi renkli sozdizimi bloklari ve cumleye ozel GIF uretici bagi */
/* onceki v764: AI ile ogrenilen kelimeler artik kalici hafizadan aninda acilir (word-popup.js findEntry artik dh-word-ai-cache-v2 + dh-word-package-v3 depolarini kontrol eder; 30 gunluk silinme kaldirildi; bulut senkrona eklendi) */
/* onceki v763: Kelime aciklama penceresi (.dh-wp-ov / .dh-wp-gk) z-index 10050 -> 2147483600 yukseltildi — Dil Sahne tam ekran ders katmaninin (.ds-oyn: 2147482000) arkasinda kalma sorunu giderildi */
/* onceki v762: Dil Sahne ders cumlesinde kelimeye tiklayinca otomatik "Ogretmene sor" acilma cakismasi giderildi (ders.js <p class="ds-en"> uzerinden data-ogretmen-en kaldirildi, dh-ogretmene-sor.js yalniz button/.dh-ogr-btn dugmelerinde tetiklenir) */
/* onceki v761: Cok-Tumceli & Devrik Yapi Destekli Sozdizimi Renklendirme Motoru (dh-gorsel.js v3) — "Hardly had the boats left the harbour when the storm started." gibi C1 devrik, soru, baglacli ve mastarli cumlelerde 7 ayri renkle %100 dogru oge etiketleme */
/* onceki v760: Akilli Cumle Fiil-Nesne (VP) GIF Sorgusu — soyut cerceve fiilleri (learn/try/decide/forget/start...) yerine somut eylem fiili + nesne obegini ("We have been learning to cook Italian food for two weeks." -> "cook italian food") cikartir ve GIPHY/Tenor/Pexels aramalarini buna gore onbellekler */
/* onceki v759: Cumleden Ozel GIF Uretici Studyosu (dh-gif-uretici.js — saf JS GIF89a LZW kodlayici + AI/cevrimdisi sahne yonetmeni + 12 mekan, 33 hareket, 11 efekt, konusma balonu, altyazi, .gif indirme & cumleye/fiile kalici baglama) */
/* onceki v758: 328 Gercek Cok-Kareli Animasyonlu GIF Dosyasi (assets/gif/*.gif, data/gif-map.json — 307/307 tum hareket fiilleri + 10 duygu + 155 obek fiil = 472 kavram, anahtarsiz, 12 kareli gercek karakter & sahne animasyonu) */
/* onceki v757: 3 Katmanli Canli GIF Motoru (dh-medya.js v3) — 738 ARASAAC illustrasyonuna fiile ozel CSS GIF fizigi (anahtarsiz) + ucretsiz GIPHY/Tenor gercek GIF & "Baska GIF" degistirici + fiil basina ozel GIF/WebP yukleme veya URL baglama */
/* onceki v756: %100 Dogrulanmis ARASAAC Egitim Illustrasyonlari (738+ fiil/sifat/duygu/obek fiil — data/arasaac-map.json) + istege bagli Pexels/Pixabay HD Video + YouGlish Klipleri (alakasiz Openverse stok fotograflari kaldirildi) */
/* onceki v755: Hibrit Gercek HD Video (Pexels/Pixabay) + Gercek Fotograf (Anahtarsiz Openverse/Commons/Wikipedia) + YouGlish/YouTube Gercek Konusma Klipleri Motoru (dh-medya.js) */
/* onceki v754: Tam Gorsel & Interaktif Paket (6 Modul) — 300+ Hareket Fiili + 881 Obek Fiil (1180+ animasyon), 6 Gorsel Kavram Atlasi, Canli Eylem Odasi (+ Sesli Komut), 3 Gorsel Oyun (Yol Tarifi, Mutfak Tarifi, Karsilastirma Surgusu), Ders/Tekrar/Kelime Kartlarina Otomatik Fiil Animasyonu ve FSRS Tekrar Bagi */
/* onceki v753: 981 Hareketli Fiil Atlasi (100 temel/duzensiz + 881 obek fiil + Edat Birlestirici + Hareketi Tahmin Et) + 5 Interaktif Calisma Laboratuvari (Cumle Miknatisi, Zaman Makinesi, 60 Sn V1-V2-V3 Arenasi, Gramer Donusturucu, Hafiza Kartlari) */
/* onceki v752: Acik/Koyu tema kontrast duzeltmesi — Atlas + Kolay Kullanim + Pedagoji cipleri + Hata Defteri + Kelime kartlarinda yuksek kontrast */
/* onceki v751: Profesyonellestirme & Gorsel Ogrenme Paketi v2 — Surukle-Birak Edat Lab, 12 Interaktif SVG Sahne & 8 Hareketli Fiil, Cumle Melodisi & Tonlama Egrisi, 4 Panelli Dallanmali Cizgi Roman, Tek Marka Tema Birligi, 5 Eksenli Beceri Radari, Web Audio Mikro-Ses + Konfeti + PNG Basari Karti, Gorsel Kart Izgarasi */
/* onceki v750: Gorsellik Paketi — Zaman/Edat/Sozdizimi SVG, Agiz & Dil Konumu, 6 Interaktif Sahne Kesfi + Sahnede Bul, Resim Betimle, Zihin Haritasi & Resmiyet Termometresi, Cizgi Roman Hikaye, Unite Ikonlari & 110 Konu Isi Haritasi, Resimli Kelime Penceresi */
/* onceki v749: Cift Gorunum (Tek Sistem <-> Klasik 4 Uygulama) acilis secimi + Dil Bilgisi Hakimiyet Haritasi & 3 Kova Cumle Dagarcigi (dilsahne/harita.js) + Saf Konusma Studyosu */
/* onceki v748: Minimal-Fark (Near-Miss) Celdirici Motoru (dh-celdirici.js) — Seviye Testi, Dil Sahne, Dil Yolu ve Ders testlerinde tek kelimeyle sik elemeyi engeller */
/* onceki v747: 8 pedagojik ozellik paketi (Gercek Gorev, L1/Leech Klinigi, Native Upgrade Yazma, Minimal Ciftler & Baglantili Konusma, B1 Senaryolar + Sarmal Sentez, Anahtarsiz Hikayeler, Kelime Derinligi, On-Test & Mezuniyet & Haftalik Refleksiyon) */
/* onceki v746: Birlesik 5 sekmeli mimari, pedagoji yukseltmesi, hafif SW kabugu */
/* onceki v745: SRT/VTT zaman damgası ve sayı düzeltmesi */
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

/* İlk açılışta hazır olması gereken minimum kabuk (v746: 171 dosya / 7.75 MB yerine
   yalnızca ~39 çekirdek dosya. Avatar viseme kareleri ve büyük veri dosyaları ilk
   kullanımda swr() ile sessizce önbelleğe alınır). */
var SHELL = [
  "./index.html",
  "./dilsahne.html",
  "./dilsahne/sahne.css",
  "./dilsahne/cekirdek.js",
  "./dilsahne/ders.js",
  "./dilsahne/oku.js",
  "./dilsahne/oyun.js",
  "./dilsahne/harita.js",
  "./dilsahne/profil.js",
  "./pedagoji-studyo.html",
  "./gece.html",
  "./dh-pedagoji-lab.js",
  "./dh-gunluk-motor.js",
  "./dh-kelime-derinlik.js",
  "./dh-tema.js",
  "./dh-gorsel.js",
  "./dh-sahneler.js",
  "./dh-fiil-motoru.js",
  "./dh-medya.js",
  "./data/arasaac-map.json",
  "./dh-kavram-atlas.js",
  "./dh-oyun-lab.js",
  "./dh-interaktif.js",
  "./dh-celdirici.js",
  "./dh-hikayeler.js",
  "./data/b1-senaryolar.json",
  "./dilyolu.html",
  "./dilyolu/veri.js",
  "./konuskan.html",
  "./tekrar.html",
  "./koc-paneli.html",
  "./menu.html",
  "./login.html",
  "./basla.html",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./icons/icon-192.png",
  "./dh-tokens.css",
  "./dh-ui.css",
  "./atlas-theme.css",
  "./kolay-kullanim.css",
  "./kolay-kullanim.js",
  "./auth-guard.js",
  "./dh-cando.js",
  "./dh-gecis.js",
  "./dh-ilerleme.js",
  "./dh-fsrs.js",
  "./dh-olay.js",
  "./dh-koc-kilavuz.js",
  "./dh-koc-beyin.js",
  "./dh-koc-deniz.js",
  "./dh-koc-modu.js",
  "./learning-error-system.js",
  "./profile.js",
  "./cloud-sync.js",
  "./sentences-loader.js",
  "./data/sentences/index.json"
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
  /* Çevrimdışıyken ?v= sorgu farkı yüzünden SHELL önbelleği kaçmasın */
  var fallback = await caches.match(req, { ignoreSearch:true });
  if(fallback) return fallback;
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
