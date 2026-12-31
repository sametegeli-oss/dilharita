# Dil Harita — sürüm geçmişi ve ayrıntılı notlar

Bu dosya **her oturumda okunmaz**; yalnız bir özelliğin nasıl çalıştığını, neden öyle yapıldığını ya da hangi testle
ölçüldüğünü öğrenmek gerektiğinde açılır. CLAUDE.md'de yalnız kısa özet var.
Yeni bir sürüm çıkınca notunu **en üste** ekle (en yeni üstte).

## v773 (31 Aralık) — Transkript Satırına Tıklayınca Oynatmanın Başlamaması & Donma Kesin Onarımı (`youtube-egitim.js` v133, `youtube-pratik.js` v39)
- **⏱️ Arabellek (BUFFERING) Sırasında `seekTo` Sıfırlaması & `loopOn` Fırtınası Kaldırıldı:** Uzun videolarda transkript satırına tıklanınca `seek()` içindeki 220 ms yeniden-arama ve `startTicker()` içindeki 100 ms `loopOn` kontrolü video henüz yüklenirken `seekTo`yu art arda tekrarlayıp oynatmayı kilitliyordu — artık `BUFFERING` durumundayken veya son aramadan sonraki 950 ms içinde tekrar `seekTo` atılmıyor.
- **🔓 Takılan Ses/Bekleme Kilitleri & `onReady` Kuyruğu:** `seek()` ve `playPause()` her çağrıda `guideHoldIndex`, `turkishHoldIndex` ve `autoPausedIndex` kilitlerini temizler; oynatıcı `onReady` olmadan tıklanan satırlar `pendingSeek` kuyruğunda tutulup hazır olur olmaz çalar.
- **🔊 Tarayıcı Autoplay Engeli Kurtarma (`ensurePlayStarted`):** Chrome/mobil tarayıcı üst sayfa tıklamasıyla sesli `playVideo()` çağrısını engellerse otomatik sessiz başlatıp sesi geri açmayı dener; tarayıcı yine de doğrudan etkileşim isterse tam ekran örtüsünü kaldırıp tek tıkla **🔊 Sesi aç** / **▶ Videonun ortasına dokun** yönlendirmesi gösterir.
- **▶️ YouTube Pratik Transkript Tıklaması:** `youtube-pratik.js` transkript listesinden seçilen satır artık `seekQuiet` (durdurarak gitme) yerine doğrudan `playClip(false)` ile o cümleyi sesli oynatır.

## v772 (31 Aralık) — YouTube Video Oynatma Düzeltmeleri (`youtube-egitim.js` v132, `youtube-pratik.js` v38, `dilsahne/ders.js` v15, `immersive-youtube-study.js` v22, `videopractice.html`)
- **▶️ YouTube Eğitim (`youtube-egitim.js`):**
  - Transkript yapıştırıldıktan sonra çeviri iptal edildiğinde veya hata verdiğinde `translationPlaybackHold` kilidinin kalıcı açık kalıp oynatıcının (`player = null`) yeniden kurulmaması giderildi; her durumda kilit kalkar ve oynatıcı otomatik yeniden başlatılır.
  - Kayıtlı segmentleri olan videolar (`openSaved`) `transcriptMode` alanı eksik olsa bile doğrudan oynatıcıyla açılır; `playPause()` oynatıcı yoksa otomatik yeniden kurup başlatır.
  - Tam ekran (pseudo-fullscreen) katmanında (`#fullscreenTapLayer`) videonun üstüne tıklamak/dokunmak artık oynat/duraklat yapar.
  - `createPlayer` için 9,5 sn zaman aşımı koruması, `referrerPolicy="strict-origin-when-cross-origin"` + `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"` ve `www.youtube.com` → `www.youtube-nocookie.com` otomatik yedek geçiş eklendi.
- **▶️ YouTube Video Pratiği (`youtube-pratik.js`):**
  - Başka bir videoya geçince eski `YT.Player` örneği temizlenip `#ytPracticePlayer` taze `<div>` olarak yeniden oluşturulur (eskiden `iframe.innerHTML = ""` oynatıcıyı bozuyordu).
  - Video açıldığında oturum kuyruğu otomatik hazırlanır ve **▶ Kesiti oynat** ilk dokunuşta çalışır (oynatıcı henüz hazır değilse `onReady` anında otomatik başlar).
- **▶️ Dil Sahne & İngilizceyi Yaşa & Videoyla Okuma (`dilsahne/ders.js`, `immersive-youtube-study.js`, `videopractice.html`):**
  - `dilsahne/ders.js` video sahnesi iframe’inden gereksiz `credentialless` kaldırılıp `youtube.com/embed` + `referrerpolicy` eklendi; `immersive-youtube-study.js` aynı çift-host ve `referrerPolicy` korumasına geçirildi; `videopractice.html` bulut senkronlu `dh-pexels-key` anahtarını da otomatik okur.

## v771 (29 Aralık) — Gölgeleme Stüdyosu (`#golgeleme`): Kendi Sesini Kaydetme, Geri Dinleme & Akustik Ses Haritalama (`dh-gorsel.js` v4, `dh-pedagoji-lab.js` v9)
- **🎙️ Gerçek Ses Kaydı & Canlı Mikrofon Metresi:** `MediaRecorder` + `Web Audio AnalyserNode` ile konuşurken gerçek ses kaydı alınır, canlı 18 çubuklu seviye göstergesi + süre sayacı görünür; istenirse **⏹️ Kaydı Bitir & Sesimi Haritala** ile anında sonlandırılır (`SpeechRecognition` desteklemeyen tarayıcılarda da tam çalışır).
- **▶️ Kendi Sesini Dinleme & A/B Karşılaştırma:** Kayıt sonrası **▶️ Kendi Sesimi Dinle**, **🔁 Örnek → Ben (A/B)** (önce hedef telaffuzu, 220 ms sonra kendi sesini çalar), **🐢 0.8× Yavaş Dinle** ve serbest sarılabilir `<audio controls>` çubuğu açılır.
- **🗺️ Hedef vs Senin Sesin Akustik Haritası (`DHGorsel.sesHaritasiAnaliz` & `sesKarsilastirmaHaritasi`):** Kaydedilen sesin baştaki/sondaki sessizlikleri otomatik kırpılır; otokorelasyon F0 perde (*pitch*) çıkarımı, 3-nokta medyan yumuşatma, RMS ses şiddeti/vurgu dalga çubukları ve `≥ 280 ms` ara duraksama tespiti yapılır. Kesikli hedef melodi eğrisi ile turuncu kullanıcı ses eğrisi aynı SVG üzerinde üst üste çizilir; kayıt çalarken kırmızı **canlı oynatma imleci (`#glPlayhead`)** harita üzerinde gerçek zamanlı ilerler.
- **🎵 Akustik Prozodik Geri Bildirim:** Tonlama Uyumu (`%`), cümle sonu yükselme/düşme kontrolü (`↗` / `↘`), yarım ton cinsinden vurgu dinamiği (monotonluk ölçeri) ve aktif konuşma akışı/duraksama sayısı raporlanır.

## v770 (24 Aralık) — 6-in-1 Akıllı Koç & Akıcılık Paketi (`dh-gunluk-motor.js`, `dh-pedagoji-lab.js` v8)
- **🧭 Tek Düğmelik "Bugünün 15 Dakikalık Akışı" (`index.html`):** Ana sayfada 4 adımlı canlı günlük ritim (*2 dk Sabah/FSRS Tekrar → 5 dk Ders → 4 dk Gölgeleme → 4 dk Günün Metni*; akşam 20:00+ otomatik **🌙 Gece Modu** önerisi) ve tek tıkla sıradaki adıma geçiş.
- **💬 "Günlük Hayatta Nasıl Denir?" Katmanı (`dh-gunluk-motor.js`, `tekrar.html`, `dilsahne/ders.js`):** Resmi/edebî ve devrik cümlelerin (`Scarcely/Hardly had…`, `No sooner…`, `Had I known…`, `postpone/purchase/commence…`) altında otomatik günlük doğal konuşma karşılığı + sesli dinleme + kalıcı önbellekli AI doğal alternatif.
- **🎙️ Akıcılık & Gölgeleme (*Shadowing*) Hız Ölçeri (`pedagoji-studyo.html#golgeleme`):** Doğal hızda dinle → hemen mikrofonla gölgele; canlı **WPM hız göstergesi**, kelime kelime yeşil/kırmızı fark analizi ve takılan kelimeleri tek tıkla FSRS Tekrar’a ekleme.
- **📰 İlgi Alanına Göre Günün 1 Dakikalık Kişisel Metni (`pedagoji-studyo.html#gunun-metni`):** İş/Fiyatlama, Teknoloji, Seyahat, Sağlık veya kendi yazdığın konuda tam seviyene (`B1`) uygun 5–6 cümlelik metin (çevrimdışı 4 hazır parça + AI ile günlük sınırsız üretim), sesli dinleme, 3 anlama sorusu ve anahtar ifadeleri FSRS’e ekleme.
- **🧠 İnatçı Kart (*Leech*) Kurtarma Modalı (`dh-gunluk-motor.js`, `tekrar.html`, `#karne`):** Zorlanılan kartlarda tek tıkla **🧩 Kalıcılaştır**: Türkçe girişim (L1) kök neden analizi, hafıza hikâyesi (çevrimdışı + AI kalıcı önbellekli), L1 klinik bağı ve o cümleye özel GIF üretme düğmesi.
- **📊 Tek Sayfalık Gerçek CEFR Gelişim Karnesi (`pedagoji-studyo.html#karne`):** Tahmini aktif kelime sayısı, `B1 → B2` ilerleme yüzdesi, FSRS bellek gücü, en sık yapılan ilk 3 L1 hatası, 5 eksenli beceri radarı, inatçı kart kurtarma listesi ve PNG karne indirme.

## v769 (24 Aralık) — 🌙 Gece Pekiştirme & Uyku Modu (`gece.html`)
- **🛏️ Uyku Öncesi Sakin Tekrar & 🎧 TMR Pasif Dinleme:** Bilimsel *Pre-Sleep Consolidation* ve *Targeted Memory Reactivation (TMR)* ilkeleriyle çalışır; kullanıcının **Hata Defteri**, **FSRS Tekrar Kuyruğu** ve **Kelimelerim** verilerinden seviyesine uygun (`≤ DHProfile.level()`, isteğe bağlı tüm seviyeler) 10–25 kartlık kişisel gece akışı kurar.
- **🌧️ 0 KB Çevrimdışı Ortam Sesi & Yumuşak Fade-Out Zamanlayıcı:** Web Audio API ile sıfır dosya boyutlu **Pembe Gürültü**, **Hafif Yağmur** ve **Sıcak Uğultu** seçenekleri; `10 / 15 / 20 / 30 dk` uyku zamanlayıcısı son 45 saniyede sesi yumuşakça kısarak otomatik durur.
- **🌑 AMOLED Saf Siyah Uyku Perdesi & Wake Lock:** Mobil tarayıcılarda ekran kapanınca sesin kesilmemesi için tam siyah ekran karartma katmanı ve Screen Wake Lock (süre bitince otomatik serbest bırakılır).
- **☀️ Sabah 2 Dakikalık Sabitleme:** Gece dinlenen kartlar `dh-gece-son-v1` anahtarıyla buluta eşitlenir; ertesi sabah [index.html](file:///C:/Users/fiyatlama/dilharita/index.html) üzerinde *"Gece dinlediğin N cümleyi 2 dakikada sabitle"* kısayolu görünür ve FSRS tekrar kayıtlarını günceller.

## v768 (24 Aralık) — GIF Anahtarlarının Bulut Senkronu & İnteraktif Sayfa Yüksek Kontrast Düzeltmesi
- **☁️ GIF Anahtarları ve Özel GIF’ler Bulutta Otomatik Eşitlenir (`cloud-sync.js` v61, `dh-medya.js` v7, `menu.html`):**
  - `dh-giphy-key`, `dh-tenor-key`, `dh-pexels-key`, `dh-pixabay-key` ile `dh-medya-mod-v1` / `dh-gif-efekt-v1` ayarları ve kullanıcının ürettiği/bağladığı özel GIF’ler (`img:custom:*`) artık oturum-korumalı bulut hesabına otomatik yedeklenir ve tam JSON yedekleme kapsamına alınır (ücretli/kotalı yapay zekâ anahtarları yine `SECRET_KEYS` + şifreli kasada korunmaya devam eder).
  - Başka bir cihazda oturum açılıp bulut senkronize edildiğinde `dh-medya-synced` olayı tetiklenir; `dh-medya.js` önbelleği temizleyip ekrandaki tüm `[data-mterm]` kartlarını anında tazeleyerek yeni cihazda GIF’leri otomatik gösterir.
- **🎨 İnteraktif Sayfalarda Beyaz Zemin Üzerinde Açık Gri Metin Düzeltmesi (`dh-pedagoji-lab.js` v7, `pedagoji-studyo.html`, `dh-tema.js` v3, `dh-interaktif.js` v2, `dh-kavram-atlas.js` v3, `dh-gif-uretici.js` v3, `dilsahne/ders.js` v13, `modul-testi.html`):**
  - Koyu temada (`data-dh-tema="koyu"`) `dh-pedagoji-lab.js` (Minimal Çiftler, Bağlantılı Konuşma, Kelime Ailesi, Eşdizim, Zihin Haritası, Resmiyet, Mezuniyet, Yazma, Görev, Klinik, Sahneler, Betimleme), `dilsahne/ders.js` (B1 senaryo detayı), `dh-interaktif.js`, `dh-kavram-atlas.js`, `dh-medya.js` ve `dh-gif-uretici.js` içindeki açık/beyaz zeminli (`#fff`, `#f8fafc`, `#dcfce7`, `#ecfdf5`, `#fef3c7`, `#fee2e2`) kutular üstten açık gri (`#f1f5f9` / `#94a3b8`) metin rengi miras alıyordu — hem kaynak kutulara net `#0f172a` / `#334155` renkleri eklendi hem de `pedagoji-studyo.html` ve `dh-tema.js` içine evrensel açık-zemin kontrast kalkanı yerleştirildi.
  - Açık temada (`data-dh-tema="acik"`) `--surface`, `--surface-2`, `--bg-soft`, `--border` değişkenleri tanımlanarak `practice.html`, `ogren.html`, `pv-practice.html`, `phrasal-verbs.html` ve `modul-testi.html` ekranlarında da yüksek kontrast garanti altına alındı.

## v767 (23 Aralık) — `tekrar.html` Otomatik Seviye Sınırı (`≤ Seviyen`) & Edebî Pasif Tanıma Modu
- **🎯 Otomatik Seviye Filtresi (`≤ DHProfile.level()`):** Profil seviyesi `B1` iken geçmiş test/hata kayıtlarındaki `B2` ve `C1` kartları otomatik olarak beklemede tutulur (silinmez; seviyeyi yükselttiğinde veya mod çubuğundaki **`🎯 Seviyem (≤ B1)`** düğmesine basarak *"🌐 Tüm seviyeler"*e geçtiğinde hazır bekler). Her kartın sol üstünde kendi CEFR rozeti (`A1`–`C1`) görünür.
- **📖 Edebî / Devrik Pasif Tanıma Modu:** `Scarcely / Hardly / No sooner / Seldom / Rarely / Little did / Not only did…` gibi C1 edebî/devrik cümleler **`📖 Pasif Tanıma (Edebî)`** rozeti alır; *"Yazarak üret"* modunda bile ezberden yazmaya zorlanmaz, İngilizcesini görüp anlamını tanıma biçiminde gelir (isteyen tek tıkla **"✍️ Yine de yaz"** seçebilir; AI hakem günlük doğal karşılıkları da `As soon as…` gibi eksiksiz geçerli sayar).

## v766 (23 Aralık) — `tekrar.html` 5 Mantık Düzeltmesi + 4 Kademeli FSRS-5 + Canlı İlerleme Halkası
- **🐛 Kelime Tekrarları (`wsrs:`) Kuyruğa Eklendi:** Fiil Atlası ve Kelimelerim'den FSRS kuyruğuna düşen kelimeler artık `tekrar.html` oturumuna alınıyor; anlamlar sözlük + çalışma listesi + AI hafızasından çözümleniyor.
- **🐛 "🚨 Sadece hatalarım" Filtresi Düzeltildi:** Açılışta `localStorage["dh-only-errors"]` geri yükleniyor; filtrede kart kalmazsa tek tıkla *"Tüm tekrarlara dön"* düğmesi sunuluyor.
- **⚖️ 4 Kademeli FSRS-5 + Canlı Gün Önizlemesi:** **🔴 Tekrarla (1)** · **🟠 Zor Bildim (2)** · **🟢 Bildim ✓ (3)** · **⚡ Kolay (4)** düğmeleri (klavye `1/2/3/4`) altında bir sonraki tekrar aralığı (*3–4 kart sonra · 1 gün · 4 gün · 12 gün*) canlı hesaplanıp gösteriliyor.
- **🔄 Aktif Geri Çağırma (3–4 Kart Sonra):** Yanlış yapılan kart oturumun en sonuna atılmak yerine **3–4 kart sonra** araya yerleştiriliyor.
- **📦 "+10 Ekle" Metin Garanti:** Yeni eklenen cümle/kelime kartlarının metinleri `DHSent.byIds` ile anında indiriliyor.
- **🎯 Profesyonel İlerleme Halkası & Akış Çizgisi:** Eski tuğlalar yerine animasyonlu SVG dairesel ilerleme halkası (`%XX`), canlı oturum doğruluğu/serisi, o anki kartın FSRS hatırlama olasılığı ve 6px kapsül akış çizgisi eklendi.

## v765 (23 Aralık) — `tekrar.html` Profesyonel Tasarım & Arayüz Yükseltmesi
- **Modern Marka Tipografisi & Çift Tema:** `Figtree` fontu, `dh-tokens.css` ve `dh-tema.js` entegre edildi; üst çubuğa **☀️ / 🌙 Tema** düğmesi eklendi (hem Koyu hem Açık temada WCAG yüksek kontrast).
- **Yeni Üst Çubuk & FSRS İlerleme Paneli:** Cam efektli geri düğmesi, `FSRS` rozeti, yüzdeli pürüzsüz ilerleme çubuğu + modern kapsül tuğla şeridi ve segmente çalışma modu çubuğu.
- **2 Kademeli Çalışma Kartı & Notlandırma:** Üst vurgu şeritli yüzen kart, belirgin zümrüt cevap kutusu, 1. sırada büyük **🔴 Zor · Tekrarla** / **🟢 Bildim ✓** düğmeleri ve 2. sırada sade yardımcı düğmeler (`🔄 Tekrar dene`, `✨ Gemini Hakem`, `🌐 Çeviri`, `🚫 Bir daha sorma`).
- **Zengin Pedagojik Katmanlar:** Cevap açıldığında **🧱 Cümle yapısı (renkli sözdizimi blokları)** ve görsel ipucu kartında **✨ Cümleye GIF Üret** doğrudan erişilebilir.

## v764 (23 Aralık) — AI Kelime Açıklaması Kalıcı Hafıza & Bulut Senkron (`word-popup.js` v-tm10, `cloud-sync.js`)
- `word-popup.js` ve `word-popup-eski.js` içindeki `findEntry()` artık yerel sözlükten sonra **`dh-word-ai-cache-v2`** ve **`dh-word-package-v3`** AI hafızasını da (çekim varyantlarıyla birlikte) kontrol ediyor.
- Sözlükte bulunmayan bir kelime bir kez **"Yapay zekâ ile açıkla"** ile öğrenildiğinde kalıcı hafızaya (1000 kelime, süre sınırı yok) ve `cloud-sync.js` bulut senkronuna kaydedilir; aynı kelimeye bir daha tıklandığında tekrar AI düğmesi çıkmaz, **✨ Hafızadan** etiketiyle anında açılır.

## v763 (23 Aralık) — Kelime Açıklama Penceresi Katman Sırası (`z-index`) Düzeltmesi (`word-popup.js` v-tm9, `dilsahne/sahne.css` v2)
- Dil Sahne tam ekran ders katmanı (`.ds-oyn`, `z-index: 2147482000`) kelime açıklama penceresinin (`.dh-wp-ov`, `z-index: 10050`) önünde kaldığı için kelime penceresi ekranın arkasında açılıyordu.
- `.dh-wp-ov` (`2147483600`) ve `.dh-wp-gk` (`2147483620`) hem `word-popup.js` / `word-popup-eski.js` hem de `dilsahne/sahne.css` içinde en üst katmana alındı.

## v762 (23 Aralık) — Dil Sahne Kelime Tıklama & "Öğretmene Sor" Çakışması Düzeltmesi (`dilsahne/ders.js` v12, `dh-ogretmene-sor.js` v3)
- `dilsahne/ders.js` içinde İngilizce cümle paragrafındaki (`<p class="ds-en card-en">`) hatalı `data-ogretmen-en` niteliği kaldırıldı; artık cümledeki herhangi bir kelimeye dokunulduğunda "Öğretmene sor" ekranı değil doğrudan **kelime anlam penceresi** açılıyor.
- `dh-ogretmene-sor.js` tıklama ve işaretleme seçicisi `button[data-ogretmen-en], .dh-ogr-btn[data-ogretmen-en]` ile sınırlandırılarak metin bloklarının yanlışlıkla öğretmen ekranını tetiklemesi kalıcı olarak engellendi.

## v761 (23 Aralık) — Çok-Tümceli & Devrik Yapı Destekli Sözdizimi Renklendirme Motoru (`dh-gorsel.js` v3)
Eski basit kelime-sırası tabanlı renklendirme, devrik ve çok tümceli cümlelerde *"the"* gibi tanımlıkları fiil, bağlaç sonrası fiilleri ise nesne olarak işaretliyordu. Motor baştan yazıldı:
- **Devrik Yapı (Inversion) & Soru Desteği:** *"Hardly had the boats left the harbour when the storm started."* → `Hardly` (**Zarf/Soru**) · `had` (**Yardımcı**) · `the boats` (**Özne**) · `left` (**Fiil**) · `the harbour` (**Nesne**) · `when` (**Bağlaç**) · `the storm` (**Özne**) · `started.` (**Fiil**).
- **Çok-Tümceli Ayrıştırma & Mastar Zinciri:** `when / while / because / although / if / before / after / than / but / and` bağlaçlarında ve virgül sınırlarında tümceleri ayırır; *"learning to cook"* gibi mastar zincirlerini **Fiil** olarak korur; bağ fiil `be` (*"She is happy"*) tek başına geldiğinde **Fiil** olarak işaretlenir.
- **7 Ayırt Edici Renk:** Özne (Mavi) · Yardımcı (Mor) · Fiil (Kırmızı/Bordo) · Nesne (Yeşil) · Yer/Zaman (Turuncu) · Bağlaç (Sarı) · Zarf/Soru (Camgöbeği).

## v760 (23 Aralık) — Akıllı Cümle Fiil+Nesne (VP) GIF Sorgu Motoru (`dh-fiil-motoru.js` v5, `dh-medya.js` v6, `dilsahne/ders.js` v11)
Cümlelerdeki soyut çerçeve fiilleri (*learn, try, decide, start, forget, want…*) yerine asıl **somut görsel eylem fiili + nesne öbeği** otomatik seçilip GIF/video aramasına verilir:
- Örnek: *"We have been learning to cook Italian food for two weeks."* cümlesi artık `learn` yerine **`cook italian food`** olarak eşleşir ve GIPHY/Tenor/Pexels'te doğrudan İtalyan yemeği pişirme GIF'ini arar.
- `DHMedya.sorguUret(term, ipucu)` artık cümleden çıkarılan çok kelimeli `ipucu` sorgusunu tek kelimelik genel sözlükten önce kullanır ve önbellek anahtarını (`v4:`) sorguya göre ayırır (`cook italian food` ile `cook soup` birbirini ezmez).
- Dil Sahne ders kartları, FSRS Akıllı Tekrar kartları ve Cümleden GIF Üretici (`dh-gif-uretici.js` v2) bu yeni cümle-öbeği sorgusunu doğrudan kullanır.

## v759 (23 Aralık) — Cümleden Özel GIF Üretici Stüdyosu (`dh-gif-uretici.js` v1, `dh-medya.js` v5, `dilsahne/ders.js` v10)
Kullanıcılar artık programın içinden herhangi bir İngilizce cümle veya fiil için kendi özel `.gif` dosyasını saniyeler içinde üretebiliyor:
- **🧠 AI + Çevrimdışı Sahne Yönetmeni:** Kayıtlı Gemini/Groq/Cerebras/Mistral/OpenRouter anahtarı varsa yapay zekâ, yoksa 0 ms çevrimdışı ayrıştırıcı cümleyi mekan (12), hareket (33), ifade (8), hava/efekt (11), kişi sayısı (1–2), konuşma balonu ve Türkçe altyazı planına çevirir.
- **🎞️ Saf JS GIF89a LZW Kodlayıcı (Dış Kütüphanesiz):** HTML5 Canvas üzerinde canlı önizlenen sahneyi 128 renk uyarlanabilir palet ve LZW sıkıştırmayla tarayıcı içinde < 0.4 sn'de gerçek 14 kareli `.gif` dosyasına dönüştürür; bilgisayara/telefona indirilebilir veya o cümleye/fiile kalıcı bağlanabilir (`img:custom:*`).
- **🔗 Her Yerden Erişim:** Ana sayfa kısayolu (`#gif-uret`), Pedagoji Stüdyosu **✨ GIF Üretici** sekmesi, her fiilin **🎞️📎 → ✨ Özel GIF Üret** penceresi, Dil Sahne ders kartlarındaki **✨ Bu Cümleye Özel GIF Üret** düğmesi ve GIPHY akıllı cümle öneri sekmesi.

## v758 (23 Aralık) — 328 Gerçek Çok-Kareli Animasyonlu `.gif` Dosyası (`assets/gif/*.gif`, `data/gif-map.json`, `dh-medya.js` v4)
Sabit resimleri büyütüp-küçültme / sallama yerine doğrudan **gerçek, 12 kareli animasyonlu `.gif` dosyaları** üretilip uygulamaya yerleştirildi:
- **328 benzersiz gerçek `.gif` dosyası** (`assets/gif/*.gif`, toplam 4.82 MB, ortalama 15 KB/GIF): 220×146 px, 2× süper-örneklemeli, 64 renkli keskin karikatür tarzında eklemli 2D karakter, yakın plan mimik portreleri ve gerçek nesne/sahne animasyonları (*koşma, zıplama, hapşırma + mendil + damlacıklar, havuç doğrama, çaydanlıktan bardağa yükselen çay dökme, kutu itme, serbest stil yüzme, çekiçle çivi çakma, fermuar açma/kapama, yağmur + şemsiye, araba sürme, uçak kalkış/iniş vb.*).
- **%100 kapsama:** Tüm **307/307 hareket fiili** + **10 duygu** + **155 öbek fiil** = **472 kavram** (`data/gif-map.json`) sıfır API anahtarıyla doğrudan gerçek `.gif` olarak oynar.
- Kalan soyut kavramlar için doğrulanmış ARASAAC illüstrasyonları temiz yedek olarak korunur; isteğe bağlı GIPHY/Tenor/Pexels/Pixabay anahtarları ve fiile özel GIF yükleme (`🎞️📎`) aynen devam eder.

## v757 (23 Aralık) — 3 Katmanlı Canlı GIF Motoru (`dh-medya.js` v3, `dh-fiil-motoru.js` v4)
Hareket fiilleri ve öbek fiiller artık sabit görsel değil, 3 katmanlı canlı GIF yapısıyla çalışır:
1. **✨ Anahtarsız Canlı GIF Fiziği (738+ ARASAAC İllüstrasyonu):** Tüm doğrulanmış eğitim illüstrasyonları fiilin hareket ailesine özel 9 CSS `@keyframes` fiziğiyle (*zıplama, koşu, it/çek, hapşır/titreşim, dönme, yükselme, düşme, salınım, nefes/parlama*) gerçek döngülü GIF gibi hareket eder; `0.5×` yavaşlatma düğmesiyle uyumludur ve `prefers-reduced-motion` / Kolay Kullanım modlarına saygı duyar (üst çubuktan açılıp kapatılabilir).
2. **🎞️ Gerçek GIPHY & Tenor GIF Desteği + "🔄 Başka GIF":** Ayarlar şeridine ücretsiz GIPHY veya Tenor v2 API anahtarı (1 dakikalık 3 adımlı rehberle) girildiğinde her fiil gerçek döngülü GIF olarak açılır; kart üzerindeki **🔄 Başka GIF** düğmesi sıradaki GIF'e geçip seçimi kalıcı olarak IndexedDB'ye kaydeder (`dh-giphy-key` ve `dh-tenor-key` `SECRET_KEYS`/`SECRET_NAMES` korumasındadır, buluta asla gitmez).
3. **📎 Fiil Başına Özel GIF/WebP Yükleme veya URL Bağlama:** Her karttaki `🎞️📎` penceresinden cihazdan ≤ 2.5 MB `.gif`/`.webp` yüklenebilir veya doğrudan GIF bağlantısı yapıştırılabilir (`img:custom:*` yerel deposunda saklanır ve istendiğinde tek tıkla kaldırılır).

## v756 (23 Aralık) — %100 Doğrulanmış ARASAAC Eğitim İllüstrasyonları (`data/arasaac-map.json`, `dh-medya.js` v2)
- Openverse/Wikimedia rastgele stok fotoğraf aramalarındaki alakasız görsel sorunu kökten kaldırıldı.
- **738 doğrulanmış ARASAAC eğitim illüstrasyonu** (302/307 hareket fiili, 52/60 zıt sıfat, 18/18 duygu, 357/881 öbek fiil) tek 11 KB dizinle (`data/arasaac-map.json`) sıfır API anahtarı ve 0 ms gecikmeyle bağlandı; fiil/sıfat homonim çakışmaları (`chop`, `watch`, `park`, `box`, `ring`, `board`, `fall`) gerçek eylem sınıfına (`type=3`) sabitlendi.
- İsteğe bağlı Pexels/Pixabay HD döngülü video ve YouGlish/YouTube gerçek konuşma klipleri aynen korundu; eski `img:m1:` önbelleği `img:m2:` ile geçersiz kılındı.

## v755 (23 Aralık) — Hibrit Gerçek HD Video, Gerçek Fotoğraf & YouGlish Konuşma Klipleri (`dh-medya.js` v1)
Basit çizimlerin yetersiz kaldığı tüm fiil, sıfat, duygu ve öbek fiil kartları gerçek insan fotoğrafı ve gerçek kısa döngülü HD video desteğine kavuştu:
- **📸 Anahtarsız Gerçek Fotoğraflar (`dh-medya.js` v1):** 200+ fiil, sıfat, duygu ve öbek fiil için özel hazırlanmış yüksek isabetli sahne sorgularıyla (`sneeze → person sneezing tissue`, `chop → chef chopping tomatoes cutting board`, `narrow → narrow cobblestone alley street`…) Openverse/Wikimedia/Wikipedia'dan gerçek fotoğraf çeker, `IntersectionObserver` ile yalnız ekrandaki kartları tembel yükler ve IndexedDB'de (`img:m1:`) önbellekler.
- **🎬 Gerçek 3–6 sn HD Döngülü Videolar (Pexels / Pixabay):** Menü'de veya Fiil Atlası üst şeridinde isteğe bağlı ücretsiz Pexels veya Pixabay API anahtarı girildiğinde tüm hareket fiilleri kart içinde sessiz döngülü gerçek HD video olarak oynar (`dh-pexels-key` ve `dh-pixabay-key` `SECRET_KEYS` listesinde tutulur, buluta asla gitmez).
- **🎞️ Gerçek Konuşma Klipleri (YouGlish US/UK + YouTube + Pexels):** Her fiil, 881 öbek fiil (`phrasal-verbs.html`) ve Dil Sahne ders kartında tek dokunuşla gerçek İngilizce konuşmacıların o ifadeyi söylediği video kliplerini açan modal eklendi.

## v754 (23 Aralık) — Tam Görsel & İnteraktif Dil Harita (6 Kapsamlı Paket · `dh-fiil-motoru.js` v2, `dh-kavram-atlas.js`, `dh-oyun-lab.js`)
Görselle ifade edilebilecek tüm alanlar %100 çevrimdışı ve etkileşimli hâle getirildi:
1. **🏃 300+ Hareket Fiili + 881 Öbek Fiil = 1.180+ Canlı Animasyon (`dh-fiil-motoru.js` v2):** 10 eksiksiz kategoride (*Beden, El/Nesne, Mimik, Mutfak, Doğa, Ulaşım, Spor, Ev/Teknoloji, Alışveriş/İş, Zihin*) insan figürü, mimik, doğa ve araç animasyonları, 0.5× yavaşlatma, zıt fiil geçişi (`push ↔ pull`) ve FSRS Tekrar'a otomatik ekleme.
2. **🎨 6 Görsel Kavram Atlası (`dh-kavram-atlas.js` v1, `#atlas`):** 60 zıt sıfat canlı dönüşüm laboratuvarı, 20 bölgeli tıklanabilir Vücut & Sağlık Haritası (+ Doktora Göster quiz'i), sürgülü Analog Saat & 8 yönlü Pusula, 18 Duygu & Mimik Çarkı, Kaplar & Quantifiers doluluk sürgüsü, Desenler/Şekiller/Malzemeler.
3. **🎭 Canlı "Eylem Yap — Zamanı Gör!" Simülatörü (`dh-kavram-atlas.js`, `#sahne-canli`):** Tıklama veya **🎙️ Mikrofonla İngilizce Sesli Komut** (*"Jump!", "Open the window!", "Make it rain!"*) ver → karakter odada hareket ederken üstte *Present Continuous → Present Perfect → Past Simple* dönüşümünü canlı izle.
4. **🕹️ 3 İnteraktif Görsel Oyun (`dh-oyun-lab.js` v1, `#oyunlar`):** Şehir Haritasında Yol Tarifi, Emir Kipli Mutfak Tarifi Pişirme ve Canlı Karşılaştırma/Üstünlük Sürgüsü (*big / bigger / biggest*).
5. **🖼️ Mevcut Ekranlara Otomatik Görsel Enjeksiyonu (`dilsahne/ders.js` v8, `dilsahne/oyun.js` v5, `tekrar.html`, `kelime-ogren.html`):** Ders kartları, FSRS Akıllı Tekrar kartları ve Kelime Öğren kartlarında geçen hareket fiilleri otomatik canlı mini-animasyonla desteklenir.
6. **🔗 FSRS Tekrar Köprüsü:** Fiil quiz'inde yanlış yapılan veya "+ FSRS Tekrar" seçilen her fiil doğrudan `dh-word-study-list-v1` + `wsrs:` FSRS kuyruğuna düşer ve Akıllı Tekrar'da animasyonuyla çıkar.

## v753 (23 Aralık) — 981 Hareketli Fiil Atlası & 5 İnteraktif Çalışma Laboratuvarı (`dh-fiil-motoru.js`, `dh-interaktif.js`)
- **🎬 Tüm Fiiller & 881 Öbek Fiil Hareketli Atlası (`dh-fiil-motoru.js` v1, `pedagoji-studyo.html#fiiller`, `phrasal-verbs.html`):**
  - 100 temel ve düzensiz fiil (V1·V2·V3, IPA, örnek cümle) + `data/phrasal-verbs.json` içindeki **tüm 881 öbek fiil** = **981 animasyonlu fiil**.
  - 24 özel el yapımı SMIL animasyon + 36 hareket arketipiyle prosedürel canlı SVG motoru; anlık arama, 13 edat filtresi, seslendirme ve `+ Kelimelerime Ekle`.
  - **🧩 Fiil + Edat Birleştirici (Particle Builder):** 16 kök fiile edat takıp anlam ve animasyon dönüşümünü canlı izleme.
  - **🎯 Hareketi Tahmin Et! Quiz'i:** Animasyon + Türkçe ipucu + boşluklu cümle üzerinden yakın çeldiricili interaktif yarışma.
  - **Öbek Fiiller ekranı (`phrasal-verbs.html`):** Herhangi bir öbek fiile tıklandığında detay penceresinde canlı hareket animasyonu görünür.
- **⚡ 5 İnteraktif Çalışma Laboratuvarı (`dh-interaktif.js` v1, `pedagoji-studyo.html#interaktif`):**
  1. **🔀 Cümle Mıknatısı:** Kelime taşlarıyla cümle kurarken canlı renkli sözdizimi analizi (*Özne · Yardımcı · Fiil · Nesne · Yer/Zaman*).
  2. **⏱️ İnteraktif Zaman Makinesi:** 8 zamanlı sürgüyle aynı fiilin *Past Perfect → Will* dönüşümünü canlı zaman çizelgesinde izleme + *"Zamanı Yakala!"* oyunu.
  3. **🔤 Düzensiz Fiil V1–V2–V3 Hız Arenası:** Ses kalıbı aileleri (*i-a-u*, *-ought*, *değişmeyenler*, *-ew/-own*) + 60 saniyelik rekorlu hız arenası.
  4. **🎛️ Gramer Dönüştürücü:** *Olumlu/Olumsuz/Soru*, *Etken/Edilgen*, *Doğrudan/Dolaylı Soru* ve *Günlük/Nötr/Resmi* anahtarları.
  5. **🃏 Görsel Hafıza Kartları:** Animasyonlu Fiiller, Öbek↔Resmi Eş Anlam ve V1↔V2 kart eşleştirme oyunu.

## v752 (23 Aralık) — Açık/Koyu Tema Yüksek Kontrast Düzeltmesi (`dh-tema.js` v2, `index.html`, `dilsahne/profil.js` v3)
Açık temada beyaz zemin üzerinde pastel/soluk kalan yazı ve çiplerin tamamı WCAG AA/AAA yüksek kontrastlı hâle getirildi:
- **Atlas & Kolay Kullanım tema eşitlemesi (`dh-tema.js` v2):** `DHTema.uygula("acik"|"koyu"|"oto")` artık `data-dh-tema` ile birlikte `data-atlas-theme` niteliğini de senkronize eder ve `html.kk-acik` dahil tüm başlık, açıklama, kart, form ve Hata Defteri kayıtlarında koyu `#0f172a` / `#334155` yazı kontrastı sağlar.
- **Pedagoji Stüdyosu çipleri (`index.html`):** 10 kısayol çipi sabit koyu-tema pastel stillerinden çıkarılıp Açık ve Koyu temada ayrı yüksek kontrastlı `.dh-ped-chip` sınıflarına taşındı.
- **Görsel Kelime Kartları (`dilsahne/profil.js` v3):** Kart arka planı `--dh-yuzey` ve yazı rengi `--dh-text` ile eşleştirilerek koyu/açık her iki temada tam okunurluk sağlandı.

## v751 (23 Aralık) — Profesyonelleştirme & Görsel Öğrenme Paketi v2 (8 İleri Özellik · `dh-tema.js`, `dh-sahneler.js` v2, `dh-gorsel.js` v2)
Etkileşim, görsel öğrenme ve ürün bütünlüğünü üst seviyeye taşıyan 8 özellik %100 çevrimdışı ve sıfır ek maliyetle eklendi:
1. **Sürükle-Bırak İnteraktif Edat & Hareket Laboratuvarı (`dh-gorsel.js` v2, `pedagoji-studyo.html#gorsel`):** Topu 7 mekân hedefine (*on, under, over, in, between, beside, behind*) sürükleyip bırakarak (dokunmatik + fare + tek dokunuş erişilebilirlik desteğiyle) canlı İngilizce cümle ve sesli telaffuz üretme.
2. **12 İnteraktif SVG Sahne + 8 Hareketli Fiil & Phrasal Verb Kartı (`dh-sahneler.js` v2, `pedagoji-studyo.html#sahneler`):** Mevcut 6 sahneye *Süpermarket, Sokak & Trafik, Tren İstasyonu, Spor Salonu, Eczane, Toplantı Odası* eklendi (= 12 hayat alanı, 100+ tıklanabilir nesne) + *boil over, take off, pull over, turn on/off, work out, look up, check in, pick up* SMIL animasyonlu fiil kartları.
3. **Cümle Melodisi & Tonlama Eğrisi (`dh-gorsel.js` v2, `dilsahne/ders.js` v7, `sesdalga.html`, `pedagoji-studyo.html#gorsel`):** Wh- sorusu (↘ düşen) vs Yes/No sorusu (↗ yükselen) tonlama dalgası ve vurgulu içerik kelimesi noktaları.
4. **4 Panelli Dallanmalı Çizgi Roman Diyalogları (`dh-gorsel.js` v2, `pedagoji-studyo.html#roman`):** 3 gerçek hayat senaryosunda (`assets/avatars_v4/teacher/` duygu ifadeleri + `DHSahneler` arka planlarıyla) kendi cevabını seç, karakter tepkisini ve doğal İngilizce karşılığını gör.
5. **Tek Marka Tasarım Sistemi & Tema Birliği (`dh-tema.js` v1, `auth-guard.js` v43, `dh-gecis.js` v12, `menu.html`):** Açık / Koyu / Otomatik tema tercihi tüm ekranlarda (`index`, `dilsahne`, `pedagoji-studyo`, `menu`, `koc-paneli`) tek noktadan senkronize çalışır.
6. **5 Eksenli Görsel Beceri Radarı (`dh-gorsel.js` v2, `index.html`, `koc-paneli.html`, `dilsahne/profil.js` v2):** *Dinleme · Konuşma · Okuma · Yazma · Dilbilgisi* eksenlerinde Geçen Ay vs Bu Hafta karşılaştırmalı SVG örümcek ağı grafiği.
7. **Mikro-Sesler (Web Audio API), Titreşim, Konfeti & PNG Başarı Kartı (`dh-tema.js` v1, `dilsahne/ders.js` v7, `dh-pedagoji-lab.js` v3):** Sıfır MP3 yüküyle yumuşak ses efektleri, mobil titreşim, ünite/mezuniyet konfetisi ve 1080×620 indirilebilir paylaşılabilir PNG başarı kartı.
8. **Görsel "Kelimelerim & Hatalarım" Kart Izgarası (`dilsahne/profil.js` v2, `hata-defteri.html`):** FSRS bellek halkalı, sülük kart (kırmızı çerçeve) öncelikli ve önbellekli fotoğraflı görsel ızgara görünümü.

## v750 (22 Aralık) — Tam Pedagojik Görsellik Paketi (8 Özellik · `dh-gorsel.js` & `dh-sahneler.js`)
Çift Kodlama (Dual Coding) ilkesiyle %100 çevrimdışı, 0 ms ve sıfır API maliyetli 8 görsellik katmanı eklendi:
1. **İnteraktif Gramer Diyagramları (`dh-gorsel.js` v1, `pedagoji-studyo.html#gorsel`, `dilsahne/ders.js` v6):** 10 zaman çizelgesi (Timeline SVG), 10 interaktif edat mekân şeması ve canlı sözdizimi renk blokları (*Özne · Yardımcı · Fiil · Nesne · Yer/Zaman*).
2. **Ağız & Dil Konumu Telaffuz Diyagramları (`dh-gorsel.js`, `dh-pedagoji-lab.js#fonetik`, `sesdalga.html`):** `/θ/·/ð/`, `/w/`, `/v/`, `/iː/`, `/ɪ/`, `/æ/` yan kesit SVG diyagramları ve kelime vurgusu noktaları.
3. **Çevirisiz Görsel Mod & Resimli Kelime Penceresi (`word-popup.js` tm8, `dh-cando.js` v2, `menu.html`):** Somut kelimelerde önbellekli fotoğraf + ders kartlarında opsiyonel *Fotoğraf → İngilizce* (Türkçe gizli) modu.
4. **6 İnteraktif SVG Sahne & "Sahnede Bul!" Oyunu (`dh-sahneler.js` v1, `pedagoji-studyo.html#sahneler`):** Mutfak, Havalimanı, Ofis, Otel Odası, Doktor Muayenehanesi ve Kafe sahnelerinde toplam 70 tıklanabilir nesne (IPA, Türkçe, örnek cümle, ses, +Kelimelerim) ve *"Where is the …?"* oyunu.
5. **Çizgi Roman Hikâye & Görev Panelleri (`dilsahne/oku.js` v4, `dh-pedagoji-lab.js#gorev`):** Atmosferik sahne kapakları ve mevcut `assets/avatars_v3/` karakter portre avatarlarıyla canlı diyalog panelleri.
6. **Görsel Resim Betimleme Stüdyosu (`pedagoji-studyo.html#betimle`):** IELTS/Cambridge tekniğiyle 6 sahne + Boğaz/Kütüphane fotoğrafları + çevrimiçi `DHResimAra` gerçek fotoğraf getirme + sesli/yazılı üretim + Native Upgrade geri bildirimi.
7. **SVG Kelime Ailesi Zihin Haritası & Resmiyet Termometresi (`dh-gorsel.js`, `dh-pedagoji-lab.js#derinlik`, `word-popup.js`):** Merkez kökten dallanan tıklanabilir sesli zihin haritası ve *Günlük↔Nötr↔Resmi* renkli ton ölçeği.
8. **Ünite Tematik İkonları & 110 Konu Isı Haritası (`dilsahne/ders.js`, `dilsahne/harita.js` v2):** Konuya göre renkli ünite simgeleri ve A1→C1 tüm 110 konuyu tek renkli ızgarada gösteren interaktif ısı haritası.

## v749 (22 Aralık) — Çift Görünüm (Tek Sistem ↔ Klasik 4 Uygulama) ve Hâkimiyet Haritası
4 uygulamanın kuvvetli yönlerini tek sisteme toplarken eski alışkanlığı %100 koruyan sıfır-riskli geçiş düzeni kuruldu:
- **Açılışta tek seferlik sistem seçimi (`index.html`, `dh-gecis.js` v11, `menu.html`):** İlk açılışta *✨ Tek Sistem (Önerilen)* veya *🗂️ Klasik 4 Uygulama (Şimdiki düzen)* seçilir ve hatırlanır. Seçim sonrası ana sayfa üst şeridinden, herhangi bir sayfadaki Seviye penceresinden (`DHGecis.modAyarla`) veya Menü'den 1 tıkla iki düzen arasında geçiş yapılabilir; tüm veriler %100 ortaktır.
- **Dil Yolu'nun benzersiz güçleri Tek Sistem'e taşındı (`dilsahne/harita.js` v1, `dilsahne/cekirdek.js` v2):** 110 ünitenin FSRS + hata tabanlı **Dil Bilgisi Hâkimiyet Haritası** (halka grafik + kategori listesi + tek tık en zayıf konu pratiği) ve **3 Kova Cümle Dağarcığı** (*İyi bilmediğin / Orta / İyi bildiğin*) artık doğrudan Dil Sahne `#harita` sekmesinde.
- **Tek Sistem'de Saf Konuşma Stüdyosu (`konuskan/konuskan.js` v49):** Tek Sistem modunda Konuşkan sol menüsündeki çakışan *Öğren/Kurslar* sekmeleri gizlenerek doğrudan Konuşma/Görüntülü Ders/Keşfet/İlerleme'ye odaklanır; Klasik 4 Uygulama modunda eski 6 sekme aynen kalır.

## v748 (22 Aralık) — Minimal-Fark (Near-Miss) Çeldirici Motoru (`dh-celdirici.js`)
Çoktan seçmeli sorularda tek bir anahtar kelimeyi görerek doğru şıkkı eleme sorununu gideren yeni dilbilimsel çeldirici motoru tüm test ve ders ekranlarına bağlandı:
- **Yeni motor (`dh-celdirici.js` v1):** %100 çevrimdışı, 0 ms. Veri tabanındaki 10.243 gerçek Türk L1 `commonMistake` kaydını + 15+ dilbilimsel minimal-fark mutasyonunu (edat `in/on/at/to/for/since`, yardımcı fiil & özne-fiil uyumu, 60+ düzensiz fiil çekimi, soru kelime sırası, modal `to` tuzağı, `-ed/-ing` sıfatları, bağlaçlar, zaman/anlam zıtlığı ve Türkçe yüklem/zaman/kişi dönüşümleri) kullanır. Contraction açılımı (`I'm` ↔ `I am`) ve Türkçe cinsiyetsiz `"O"` (`He` ↔ `She`) gibi ikinci doğru üretme risklerini otomatik engeller.
- **Seviye Testi (`level-test.js` v9, `seviye-testi.html`):** `tanima` ve `dinleme` soruları artık aynı anahtar kelimeleri paylaşan 4 yakın şık üretir; `gramer` boşluk sorusu rastgele kelime yerine gerçek dilbilgisi noktasına açılır ve 4 şık aynı gramer sınıfından gelir (`in/on/at/to`, `has/have/had/having`, `went/go/gone/going` vb.). AI çeldirici istemi de aynı kurala hizalandı.
- **Dil Sahne (`dilsahne/ders.js` v5, `dilsahne/oyun.js` v4):** Sahne Testi, Ön-Test (*"Bildiğini kanıtla"* artık `nedersin + kur + yaz`), ders içi `nedersin`/`dinle`/`ceviri` ve `prova` minimal-fark çeldiricilerle çalışır; `TUR.kur` (cümle kurma) yalancı taşları yakın gramer çeldiricilerinden seçilir; **Bağlamda Tamamla** oyunu aynı gramer/çekim sınıfı şıkları kullanır.
- **Dil Yolu (`dilyolu/oynatici.js` v7) ve Bugünkü Dersim (`ders.html`):** Dinleme, doğru cümleyi seçme (3 şıklı) ve EN→TR pekiştirme soruları `DHCeldirici` motoruna bağlandı.

## v747 (22 Aralık) — 8 İleri Pedagojik Özellik Paketi (SLA Master Suite)
Pedagojik raporda önerilen 8 ileri dil edinimi özelliğinin tamamı hem AI destekli hem de anahtarsız çevrimdışı çalışacak biçimde programa entegre edildi:
1. **Ünite Sonu Gerçek Hayat Görevi (`pedagoji-studyo.html#gorev`, `dilsahne/ders.js` v4):** Her ünitenin son adımı olarak 3 turluk senaryo ve 4 boyutlu CEFR rubriği (*Görev Başarısı · Hedef Yapı · Akıcılık · Doğallık*).
2. **Türkçe L1 Girişim & Sülük Kart (Leech) Klinikleri (`pedagoji-studyo.html#klinik`, `tekrar.html`, `dilsahne/ders.js`):** False Friends, Be/Fiil tuzakları, Edatlar, Tanımlıklar, Present Perfect vs Past Simple, Dolaylı Sorular + tekrar ekranlarından tek tıkla zorlanan kart kurtarma.
3. **"Native Upgrade" Yazma Stüdyosu (`pedagoji-studyo.html#yazma`):** A2–C1 yazma görevleri, Türkçe kalıp dedektörü + yan yana anadili doğal yükseltme ve rubrik puanlama.
4. **Minimal Çiftler & Bağlantılı Konuşma (`pedagoji-studyo.html#fonetik`, `sesdalga.html`):** `/iː/↔/ɪ/`, `/θ/↔/t/s/`, `/w/↔/v/`, kelime vurgusu kulak+ağız eğitimi ve *gonna/should've/didja/kinda/gotta* dinleme alıştırmaları.
5. **B1 İletişimsel Senaryo Köprüleri + 3 Ünitede Bir Sarmal Sentez (`data/b1-senaryolar.json`, `dilsahne/ders.js`):** B1'e 6 gerçek hayat senaryo ünitesi (İş Görüşmesi, Ev/Kira, Seyahat Aksaklığı, Sağlık/Sigorta, Film/Kitap, Nazik İtiraz) ve her 3 ünitede bir karma sentez dersi.
6. **Anahtarsız Çalışan Seviyeli 2 Sesli Hikâyeler & Gerçek Anlama Soruları (`dh-hikayeler.js`, `dilsahne/oku.js` v3):** AI anahtarı olmadan da çalışan A1–C1 diyalog/hikâyeler ve çeviri yerine *Ana Fikir · Çıkarım · Detay · Tutum* İngilizce anlama soruları.
7. **Kelime Derinliği Motoru (`dh-kelime-derinlik.js`, `word-popup.js` tm7, `dilsahne/oyun.js` v3):** Kelime Ailesi (fiil/isim/sıfat/zarf), Eşdizim (*make/do*, *heavy/strong*) ve Resmiyet Ölçeği (*Günlük↔Nötr↔Resmi*) hem kelime baloncuğunda hem etkileşimli stüdyoda.
8. **Ünite Ön-Testi, Seviye Mezuniyeti & Haftalık 30 Sn Refleksiyon (`dilsahne/ders.js`, `pedagoji-studyo.html#mezuniyet`, `index.html`):** 3 soruluk *"Bildiğini kanıtla"* ile temel ders atlama, 4 becerili seviye yükseltme sınavı ve Deniz'in koç beynine kaydedilen haftalık refleksiyon kartı.

## v746 (22 Aralık) — Birleşik 5 Sekmeli Mimari, Menü Yenileme ve Pedagojik Yükseltme
Kullanım ve pedagoji açısından büyük dönüşüm (tüm kuvvetli yönler — FSRS-5, Deniz koç, Konuşkan, Dil Sahne, Dil Yolu, YouTube, Piper, Hata Defteri, Bulut Senkron — aynen korundu):
- **Birleşik 5 sekmeli ana gezinme (`dh-gecis.js` v9):** 4 rakip uygulama adı yerine tek ürün düzeni (**Bugün · Öğren · Konuş · Tekrar · Menü** + seviye rozeti + not defteri; Öğren ↔ Konuş arası aktif ünite bağlamı korunur; eski 4'lü çubuk Menü → Pedagoji Ayarları'ndan açılabilir). Ekran okuyucu çift etiket hatası giderildi.
- **Kırık buton metni hatası giderildi (`kolay-kullanim.js` v35):** `dugmeSadelestir` artık `font-size: 0px` ile düğme/kart yazılarını silmiyor; modern birleşik sayfalarda çakışan ikinci alt çubuk gösterilmiyor.
- **Yeni Bugün Merkezi (`index.html`) ve 4 Gruplu Temiz Menü (`menu.html`):** CEFR *Can-Do* hedefli "Kaldığın Yerden Devam Et" kahraman kartı, 4 beceri hızlı erişim ızgarası, Deniz Koçluk Paneli ve 4 mantıksal grupta toplanan menü + **Pedagoji & Öğrenme Ayarları** paneli.
- **Pedagoji Katmanı (`dh-cando.js` v1):** 110 CEFR (A1–C1) ünitesinin tamamı için Türkçe iletişimsel *Can-Do* hedefleri, günlük tekrar limiti (vars. 25), B1–C1'de `trPron` fosilleşme koruması ve B2–C1 İngilizce öncelikli çalışma modu.
- **FSRS-5 Akıllı Birikme ve Leech (`dh-fsrs.js` v2, `tekrar.html`, `dh-koc-deniz.js` v11, `dilsahne/ders.js` v3):** 1000+ kart birikmesinde hatırlama olasılığı %50–%88 aralığındaki kurtarılabilir kartlar önce gelir (`DHFSRS.akilliSira`), `isLeech` tespiti eklendi, Deniz bunaltıcı ham sayı yerine günlük kritik hedefi sunar.
- **Ders, Okuma, Oyun ve Seviye Testi Yükseltmesi:** `dilsahne/ders.js` v3 (2–3 cümlelik çalışma belleği mikro-döngüsü, 2 konuşma adımı, B2–C1 İngilizce öncelikli çeviri aç/kapa, B1–C1 `trPron` gizleme), `dilsahne/oku.js` v2 (bağlamda İngilizce boşluk doldurma anlama sorusu), `dilsahne/oyun.js` v2 (**Bağlamda Tamamla** yüksek kalıcılık oyunu), `level-test.js` v8 (B2/C1 için 14–16 kelimelik gerçek sözdizimi desteği).
- **Performans, Giriş, CI ve Temizlik:** `sw.js` `dh-sw-v746` (`SHELL` 171 dosyadan 39 çekirdek dosyaya indirildi, çevrimdışı `?v=` fallback eklendi), `login.html` (`<form>`, şifre göster/gizle, gizlilik linki, favicon), `basla.html` & `teacher.html` metin cilaları, `quality.yml` / `daily-report.yml` onarımı, `kıblenamaz.html` ve eski `.log` artıkları temizlendi. Yedek dal: `backup/pre-v746-transform`.

## v744–v745 (14 Aralık) — Altyazıda zaman damgası
SRT biçiminde yapıştırınca bitiş zamanı ("--> 00:04:58,500") ve sıra numarası cümleye karışıyordu. `immersive-youtube-study.js` v21: `stripSrtTimes` (yapıştırırken), `repairSrtResidue` (kayıtlı videolar açılırken). Node ile örnek metinlerde denendi.

## v743 (13 Aralık) — Sunucu adresi düğmeden sorulur
Kullanıcının telefonunda `dh-nvidia-image-proxy` boştu. Düğme adresi `prompt` ile sorar (öneri: dilharita-nvidia-image.sametegeli.workers.dev — tahmin, doğrulanmadı), yalnız `/health` cevap verirse kaydeder (youtube-egitim.js v131). Taklit sunucuyla denendi.

## v742 (13 Aralık) — Sonuç yazısı görünür
Kullanıcı "bastım, hiçbir şey olmadı" dedi: sonuç `#transcriptPasteHint`e yazılıyordu, telefonda ekranın altında kalıyordu. Artık düğmenin altında `#transcriptAutoStatus`, 25 sn zaman sınırı (youtube-egitim.js v130). Dokunmatik telefon taklidinde denendi.

## v741 (13 Aralık) — Transkripti otomatik çek düğmesi
Yapıştırma penceresine `#transcriptAutoFetch` eklendi; mevcut `tryAutoTranscript` → Worker `/transcript` (youtube-egitim.js v129). Yalnız taklit Worker cevabıyla denendi; gerçek YouTube ile kullanıcı deneyecek. Alınamazsa hata kodu pencerede görünür (gerekirse worker.js düzeltilip Cloudflare'de yeniden yayınlanacak).

## Dosya sürümleri (4 Aralık 2026 akşam, HTML'lerdeki `?v=` değerlerinden)
Yeniden üretmek için:
`grep -rhoE '(src|href)="[./]*[A-Za-z0-9_/.-]+\.(js|css)\?v=[A-Za-z0-9]+' --include=*.html . | sed -E 's/^(src|href)="(\.\/)?//' | sort | uniq -c`
Parantezli sayılar: aynı dosya farklı sayfalarda farklı sürümle yükleniyor (kaç sayfada).

```
ai-bulk-json-parser.js 1
ai-choice.js t22
ai-metin.js 4
ai-providers.js t41
ai-status.js t22
ai-teacher-prompt-tts.js 3
assets/app.js tm3
atlas-effects.js 2
atlas-theme.css 1
auth-guard.js 31
avatar-blink-sync.js 1(9) / 2(1)
bulk-ai-v33.js 3
chat-core.js t195
chat-style.css 19(6) / 20(1)
cloud-sync.js 58
dilyolu/dilyolu.css 7
dilyolu/ekranlar.js 6
dilyolu/oynatici.js 5
dilyolu/veri.js 7
coach-bubble.js t46
dh-amac.js 2
dh-app-shell.js 3
dh-avatar.js 61
dh-button-guard.js 1
dh-canli-yuz.js 92
dh-daily-pdf.js 2
dh-deniz-telegram.js 3
dh-ders-defteri.js 5
dh-ogretmene-sor.js 1
dh-ders-oturum.js 2
dh-fsrs.js 1
dh-gecis.js 2  (yalnız auth-guard ekler)
dh-gun-sonu.js 2
dh-insights.js 4
dh-ilerleme.js 6  (dilyolu, konuskan; diğer sayfalara auth-guard ekler)
dh-koc-beyin.js 10
dh-koc-deniz.js 10
dh-koc-kilavuz.js 3
dh-koc-modu.js 7
dh-konusma.js 2(5) / 3(2) / 1(1)
dh-modul-bitir.js 3
dh-modul-enjekte.js 20
dh-modul-tanim.js 4
dh-modul-vitrin.js 20
dh-modul.js 10
dh-olay.js 5
dh-ortam-fon.js 6
dh-ozel-ders.js 8
dh-pdf.js 1
dh-plan-kopru.js 1
dh-plan.js 3(8) / 2(1) / 1(1)
dh-ses.js 3
dh-sesli-modul.js 4
dh-session-summary.js 1
dh-sohbet-puan.js tm1
dh-telafi.js 2
dh-ui.css 2
dh-yedek.js 2
gemini-bridge.js t24
gemini-lesson.js tm2
gemini-quality-tools.js 4
gemini-report.js t31
gemini-sohbet-rapor.js 3
hesap-yedek.js 2
idb-uyum.js 1
image-addon.js restore3(1) / restore1(1)
immersive-video.css 2
immersive-youtube-study.js 19
immersive-youtube.css 4
immersive.css 2
immersive.js t31
index-app-layout.js tm1
index-app-ogretmen-analiz-buttons.js 7
index-app-word-double-click.js 1
koc.js 7
kolay-kullanim.css 15
kolay-kullanim.js 33
konuskan/dh-piper.js 7
konuskan/google-asistan.js 4
konuskan/goruntulu.css 57
konuskan/goruntulu.js 122
konuskan/konuskan.css 17
konuskan/konuskan.js 38
konuskan/youtube.js 1
konuskan/yz-kullanim.js 2
learning-error-system.js 12
lesson-engine.js 6
level-badge.js 4
level-test.js 7
mastery-engine.js 1
mod-autopen.js 5
mode-toggle.js 8
modul-turkce.js 4
module-list-actions.js 3
module-score.js 1
module-story.js 3
module-test.js 2
nav-bridge.js 2
notifications.js 1
onboarding-guard.js 1
product-improvements.css 2
product-improvements.js 2(53) / tm2(1)
profile.js 3
progress-engine.js 2
sentence-analyzer.js 2(1) / 1(1)
sentences-loader.js 1(9) / 20(7)
speech-fallback.js 1
storage-bridge.js 4
streak-screen.js 1
study-tracker.js 1(6) / 2(4)
teacher-addon.js restore3
teacher-bubble.js tm4
teacher-policy.js 4
tts-avatar-long-sync-fix.js 4(10) / 5(1)
ux-boost.js 1(24) / 2(5)
videopractice_ui_patch.js 5
viseme-lang.js 3
word-direct-tools.js tm2
word-gemini-addon.js 2
word-popup.js tm6
word-wave-addon.js 1
youtube-egitim.css 74
youtube-egitim.js 128
youtube-image-guard.js 1
youtube-pratik-player-fix.css 2
youtube-pratik-youglish.css 1
youtube-pratik.css 4
youtube-pratik.js t37
youtube-session-lock.js 3
youtube-swipe-navigation.js 1
```

## Sürüm notları (en yeni üstte)

### v740 · 10 Aralık 2026 · Müfredat 10'ar cümlelik parçalara bölündü (1 Parça = 1 Ders) ve kalite temizliği tamamlandı
- **10'ar cümlelik parçalama (`110 birim → 1.090 parça`):** `data/sentences/mod/*.json` ve `index.json` en çok ~10'ar cümlelik (`dersler-uret.py` ile birebir aynı `BOY=10, ALT=5` kuralıyla) parçalara ayrıldı; böylece **Cümle Çalış (`P1..Pk`) = Dil Yolu = Dil Sahne = Konuşkan (`Ders 1..Ders k`)** dört uygulamada birebir aynı 10 cümle oldu. Parça içi `Sıra` (`1..N`) atlamaları kapatıldı ve kimlikler `{Birim}-P{No}-{Sıra:03d}` biçiminde standartlaştırıldı.
- **Gizli `"-"` alanlar ve `Sık hata` standardı:** `"-"` bırakılmış **315** `commonMistake`, **65** `grammarTags` ve **7** `scenario` alanı dolduruldu; C1'de hata olmayan **194** üslup alternatifi gerçek Türk öğrenci hatasına (`... ❌`) çevrildi, tüm **10.887** kayıtta `❌` standardı sağlandı.
- **Fonetik ve içerik düzeltmeleri:** IPA sütunundaki tireli Türkçe heceler, rakamlar ve çift eğik çizgiler (**198** IPA, **199** `trPron`) Amerikan IPA + harfli Türkçe okunuşa çevrildi; `A2-M04` içindeki **23** bağlamsız 3 kelimelik alıştırma cümlesi doğal günlük bağlama kavuşturuldu; iş bölümü dışındaki dilbilgisi/tekrar birimlerinde kalan **37** bordro/denetim/kurumsal jargon cümlesi aynı hedef yapıyı koruyan günlük cümlelerle değiştirildi; **10** uzun `imgQuery` sadeleştirildi. Yedek dal: `backup/mufredat-10lu-oncesi-v739`.

### v739 · 10 Aralık 2026 · Deniz avatarı performans, ses/dudak senkronu ve Dil Sahne köprüsü
- **`dh-canli-yuz.js` (`?v=93`):**
  - **Kademeli görsel yükleme:** Açılışta ~108 WebP yerine yalnız bakış yamaları + 3 temel öğretmen duygusu (`cesaret`, `mutlu`, `dinleyen` ≈ 24 dosya) yüklenir; kalan 12 duygu ve ağız/kırpma setleri ilk istendiğinde (`duyguYukle`) arka planda indirilir.
  - **WebGL/CPU optimizasyonu ve bellek temizliği:** Ekrandaki boyuta göre uyarlanabilir ağ (`<=220px` küçük avatarda `48×48`, orta `72×72`, tam ekran `96×96`), yalnızca aktif deformasyon kollarının döngüye girmesi, `aPos` öznitelik önbelleği, boştayken `24–30 FPS` / konuşurken `60 FPS` dinamik kare hızı ve `yikil()` içinde gizli `<video>` etiketleri ile `AudioContext`'in tam temizliği.
  - **Karma (TR+EN) parçalama (`karmaBol`) ve RMS ses zarfı:** Türkçe açıklama içindeki `[[...]]` ve tırnaklı İngilizce örnekler otomatik ayrılıp kendi dilinin sesi ve viseme tablosuyla okunur; PCM ses (`Gemini TTS` / `Piper`) çalarken `AnalyserNode` RMS zarfıyla duraklamalarda ağız kapanır ve alt dudak ses şiddetiyle esner.
  - **Pedagojik `etiketle()` ve Unicode sınır düzeltmesi:** JS `\b` Türkçe harf hatası Unicode sınırlarla düzeltildi; tırnak içi örnek noktalarında cümle bölünmesi engellendi; sık hata (`❌`), kural/ipucu, karşılaştırma, örnek ve empati bağlamları eklendi; ardışık aynı jest tekrarı önlendi.
- **`teacher.html` + `konuskan/dh-piper.js` (`?v=8`, işçi `?v=4`):**
  - `teacher.html`'deki `92 ms/harf` kör süre hesabı dil/hız duyarlı gerçek süreye çekildi ve `SpeechSynthesisUtterance.onboundary` kelime sınırları `DHCanliYuz.hizala()` ile canlı yüze bağlandı; `avatars_v4` üzerinde 404 üreten gereksiz `avatar-blink-sync.js` kaldırıldı; Konuşkan'da indirilen Piper doğal cihaz sesi varsa `teacher.html`'de de otomatik/seçmeli kullanılır.
  - `dh-piper.js` ve `dh-piper-isci.js` indirmelerine `AbortController` bağlantı/takılma zaman aşımı eklendi.
- **Dil Sahne → Deniz köprüsü (`dilsahne.html`, `dilsahne/ders.js?v=2`):** `dh-ders-defteri.js` ve `dh-ogretmene-sor.js` bağlandı; ders kartlarına ve yanlış cevap geri bildirimlerine tek dokunuşla `"🎓 Öğretmene sor"` / `"📘 Öğretmen açıklaması"` geçişi eklendi. Yedek dal: `backup/deniz-oncesi-v738`.

### v724–v737 · 9 Aralık 2026 · Müfredat yenileme (Gemini) ve düzeltme (Claude)
- **v724–v729 (Gemini, iş tanımına göre):** müfredat 110 birim / 10.887 cümle (A1 21, A2 26, B1 18, B2 24, C1 21 birim); A1-M00 başta,
  ever/never A2'de, aynı adlı durum birimleri (Otel vb.) A2 ve B2'de ayrı. Eski kimlikler korundu (birime göre seviye okunmaz).
  v726 sekiz yükleyici dosyayı boşaltmıştı; v729 Gemini geri yükledi.
- **v730 (A):** 2.694 İngiliz IPA → Amerikan (CMU sözlüğü, `qtest/duz/ipa.py`); 93 yanlış yerdeki ❌ hata alanına; dilbilgisi terimi
  içeren 268 eş/zıt anlam temizlendi; 660 grammarTags yeniden; 225 anlamsız highlights ve 9.775 "-" yer tutucu boşaltıldı.
- **v731–v733 (B1–B3):** B2 durum birimlerinin tamamı (M13–M25, 1.218 cümle) gerçek B2 düzeyinde, bölüm konularına uygun yeniden
  yazıldı (aynı kimlikler). B2-M25 Hatalar: Türklerin sık yanlışları (false friends, edat, zaman, doğal ifade). 91 "✓ kabul edilir"
  türü hata örneği gerçek yanlışa çevrildi.
- **v734 (B4):** B1/B2 dilbilgisi birimlerinde seviye altı 348 kısa cümle (B1 Edatlar, Olasılık kipleri, Too/Enough, Tekrar; B2 Gelecek
  zamanlar — konuyla ilgisiz "will" cümleleri future continuous/perfect oldu —, İleri edilgen, Eşdizimler, Zıtlık).
- **v735 (C):** resim aramaları. `dh-resim-ara` güçlü kelimelerin %60'ının eşleşmesini istediği için uzun sorgular resim bulamıyordu:
  3.022 sorgu spaCy ile 1–3 asıl nesneye indirildi (cümlede geçen isimler öncelikli, `qtest/duz/imgkisalt.py`); 329 Türkçe ve 1.127
  boş/anlamsız sorgu ("!, x", "yes, swim") elle yazıldı.
- **v736 (D):** 45 kalıp açıklama 1.235 cümlede aynen tekrarlanıyordu; her cümleye "ne zaman söylenir" cümlesi elle yazıldı, dilbilgisi
  notu korundu. 3+ kez tekrarlanan açıklama kalmadı.
- **v737 (E):** boş/işaretsiz hata örnekleri: 1.400'e yakın kayda kural tabanlı tipik Türk öğrenci hatası üretildi (`qtest/duz/hataur.py`:
  kip+to, 3. tekil -s, did+V2, have+V2, edilgende yalın fiil, ek fiil düşürme, if+will, a/an düşürme, edat değişimi…); doğru cümleyi hata
  diye gösteren "✔️" örnekleri temizlendi. B1 dilbilgisi birimlerinde iş/bilişim jargonlu 134 cümle (portföy, sunucu, denetim…) günlük
  konulara taşındı (v712 kuralı). A2-M13 "neither confirm nor deny" ve B1-M04 "yet" bağlacı cümleleri değişti.
- **Kalan:** C1'de 194 kısa cümle (çoğu yapıca C1: devrik, cleft, ellipsis); 391 kayıtta hata örneği boş (kural uymadı); C1'de 209
  "daha az resmî" türü alternatif ❌'siz duruyor (hata değil, üslup notu); A1'de 265 kısa (50 karakter altı) açıklama.
- Araçlar (depo dışında): `qtest/duz/` ortak.py (yükle/kaydet: mod dosyaları + sentences.json + test-pool + examples + img-queries),
  uygula.py (birim dosyası 10 alan ya da kimlikli 11 alan; IPA/trPron/grammarTags üretir), parca.py, ekle.py, cmfix.py.
  Yedek: dal `claude/yedek-mufredat-duzelt-2026-12-09` (Gemini'nin v729 hâli).

### v723 · 9 Aralık 2026 · A1/A2 kullanım açıklamaları tamamlandı
- A1 ve A2 modül dosyalarında `aiExplain`'i boş (30 karakterden kısa) kalan **751 kayıt** elle yazıldı: her biri Türkçe, 1–2 cümle,
  "ne zaman söylenir" + kalıbın anahtar noktası (Dil Sahne kartındaki "Ne zaman söylenir?" kutusu, Dil Yolu ve Cümle Çalış aynı alanı okur).
  Kaynak listesi ve metinler: qtest/icerik/bos.tsv, aciklama.txt (depo dışında). Başka alan değişmedi (betikle doğrulandı).
- B1–C1'de boş açıklama hâlâ ~4.000: elle yazılmadı. Dil Sahne kartında açıklama yoksa kalıp/yapı gösterilir ve "Öğretmen açıklasın"
  düğmesi yapay zekâya yazdırır (önbellek kv `sahne-acik:v1:<id>`).
- data/sentences.json (eski tek dosya, yalnız yedek yol) güncellenmedi.

### v722 · 9 Aralık 2026 · Dil Sahne (dördüncü uygulama) + A1-M00 Günlük ifadeler
Kullanıcı: "ewa'yı her yönüyle incele ve dil haritaya konuşkan gibi ekle", adı "Dil sahne"; "eksikleri tamamlayarak devam et ve bütün modelleri bir defada yap".
EWA (app.appewa.com) kullanıcının Chrome'unda incelendi (1 ders + Memento oyunu; 25 enerji harcandı). EWA'nın içeriği (film/dizi
klipleri, kitaplar, karakterler, ad) KOPYALANMADI; düzen ve fikirler Dil Harita müfredatıyla yeniden yapıldı.
- **Dosyalar:** `dilsahne.html` + `dilsahne/` (sahne.css, cekirdek.js=DS, ders.js, oku.js, oyun.js, profil.js). Veri katmanı Dil Yolu'nun
  `DY`'si (dilyolu/veri.js): müfredat, kayıtlar, resim, ses, konuşma tanıma, srs:, yapay zekâ.
- **Yol:** seviye çipleri (+Modüllerim/Videolarım) → bölüm akordeonu → zikzak patika: Ders 1…N (ortak 10 cümlelik ders, kimlik
  `<birim>|d|N`; başka uygulamada bitmişse ✓), her 3 derste "Tekrar" (`<birim>|ds-r|k`), "Okuma" (`|ds-o`), "Sahne testi" (`|ds-t`, 12 soru, %70).
  Karşılama kartı "Sıradaki sahne" + Başla/Devam. `#tekrar`: vakti gelen ve zayıflayan srs: kartları (12'lik oturum).
- **Ders oynatıcısı** (tam ekran, html.oy-acik+ds-oyn-acik, geri tuşu çıkışı sorar): 5'li gruplar halinde tanıtım kartı (resim ya da
  video modülünde YouTube sahnesi, ses + 0.6× ses, okunuş, Türkçe, "Ne zaman söylenir?" notu = aiExplain; boşsa kalıp/yapı + "Öğretmen
  açıklasın" → YZ, önbellek kv `sahne-acik:v1:<id>`) → tanıma (duyduğunu seç, çeviriyi seç) → üretim (kelimelerden kur, harflerle yaz,
  ne dersin?) → sesli söyle (isteğe bağlı; "Şimdi konuşamıyorum" o oturum kapatır) → son sahne diyaloğu (YZ bir kez yazar, kv
  `sahne-diyalog:v1:<dersId>`; anahtar yoksa "prova"). Yanlışlar sonda bir kez daha. Puan: ilk denemede 4, sonra 2, diyalog 10, bitiş 20.
  Bitince: yıldız (≥%90 3, ≥%70 2), srs: notu (ilk doğru 3 / sonra doğru 2 / hiç 1), `DHIlerleme.dersBitti`, StudyTracker lesson, dh-ekran-bitti,
  günün ilk dersinde seri ekranı (hafta şeridi, kalkan, günlük hedef halkası).
- **Okuma köşesi:** bölümün cümleleri satır satır (12'lik sayfa, satır sesi, TR, tüm çeviriler, hepsini dinle + vurgu); "Hikâye" sekmesi
  YZ'nin yazdığı 12–16 satır (kv `sahne-oku:v1:<birim>`); bitince 3 soruluk anlama, puan 25+5×doğru, okuma dakikası. Klasikler → library.html.
  Kelimeye dokununca Dil Harita kelime penceresi açılır (düz metin).
- **Oyunlar:** Hafıza, Kelime avı (8×8, ilk/son harfe dokun), Eşleştir (3 tur), Düello (10 soru, 8 sn, seviyeye göre isabetli rakip).
  Kaynak: seviyenin sözlük kelimeleri (data/dictionary.json `seviye`) ya da Kelimelerim. Sözlükte ad/sıfat/zarf anlamı öne alınır
  (`DS.anlamSirala`). Kelimelerim'deki kelimeler oyunda wsrs: notu alır; seviye kelimeleri tekrar listesine eklenmez.
- **Konuş:** 24 senaryo (6 kategori × seviye × süre), "Günün sahnesi"; seçilen senaryo localStorage `dh-ds-rol` ile
  `konuskan.html?rol=ozel` açar (Konuşkan'da yeni `?rol=` desteği; ROLEPLAYS kimliği de olur). Bölüm sohbeti → `?birim=&ex=roleplay`.
- **Profil:** rütbe (Seyirci→Figüran→Yardımcı oyuncu→Oyuncu→Başrol→Yıldız→Efsane), istatistikler, 7 gün grafiği, 28 günlük meydan
  okuma (`hedef.meydan`), 12 rozet, ayarlar (sesli söyleme, ses hızı). **Kelimelerim** = Dil Harita kelime listesi
  (`dh-word-study-list-v1`, DHWordStudyList); kelime ekle (sözlükten anlam), antrenman (vakti gelen→zayıf→yeni; 4 soru türü; wsrs:).
- **Seri/kalkan:** dolu gün = StudyTracker günü ya da Dil Sahne puanı; seri 7'nin katında kalkan (en çok 2, günde bir); açılışta dün boşsa kalkan korur.
  Günlük puan hedefi 30/50/80/120 (üstteki halka).
- **Kayıt:** `dh-dilsahne-v1` (ders, okuma, oyun, kelime, basari, gun, kalkan, hedef, ayar) → cloud-sync LS_KEYS + `mergeDilSahne`
  (anahtar başına yeni t, skor/yıldız/en/n/dk en iyisi; gün başına büyük; kalkan sayısı yeni t'den; hedef/ayar setAt).
- **Geçiş çubuğu:** dh-gecis v8 dört uygulama (Dil Sahne: `?birim=` / `?modul=` / #tekrar / #profil / #kelimeler / #konus); dar ekranda kısa adlar
  (Harita · Yol · Konuşkan · Sahne). dh-olay v6: dilsahne.html süre sayar (DY.aktifBeceri: ders dilbilgisi, okuma, oyun kelime). Menüde bağlantı.
- **İçerik:** yeni bölüm **A1-M00 Everyday Phrases** ("günlük ifadeler (selam, teşekkür, tepki)", 3 parça × 40 = 120 cümle; selam/tanışma/vedalaşma,
  teşekkür/özür/rica, tepkiler/kısa sohbet). Her kayıtta gerçek IPA, Türkçe okunuş, durum açıklaması, sık hata, resim sorgusu. Tek kelimelik
  ifadeler ders kuralı (en az 2 kelime) yüzünden iki kelimeye genişletildi ("Hello, everyone!"). index.json (9258), examples.json, img-queries.json,
  dersler.json (A1-M00: 12 ders) güncellendi; modul-turkce v5, dh-modul-tanim v5 (DURUM listesinde).
- Testler: qtest/test/ds1 (ders baştan sona, 360px), ds2 (okuma, 4 oyun, profil, kelimeler + antrenman, konuş, tekrar), ds4 (masaüstü,
  çubuk), ds5 (sahne testi, tekrar düğümü, geri tuşu). Gerçek YZ/resim/ses ile denenmedi (test ortamında ağ kapalı).
- Yedek: dal `claude/yedek-dilsahne-2026-12-09`.

### v721 · 8 Aralık 2026 · Resim: asıl nesne eşleşmeli
- Kullanıcı (Dil Yolu): "alakasız" — "Her phone is new." (imgQuery "woman holding new smartphone") → kimonolu çocukların eski fotoğrafı.
- Neden (v720'de de): genel kelimeler ("new" → New Year, "holding" → holding hands, "woman") eşiği dolduruyordu; kök ilk 5 harfti
  ("smart" = smartphone); bileşik kuralı Flickr'ın çekim etiketi "iphone"u "phone" sayabiliyordu.
- dh-resim-ara.js v3: `ZAYIF` genel kelimeler (sıfatlar, -ing eylemler, kişi/sayı/renk sözcükleri) kabulde sayılmaz; `guclu` = kalanlar
  (hepsi zayıfsa hepsi); `gerekli` güçlülere göre (≤2 → hepsi, 3+ → %60). `kok`: -ies/-ing/-ed/-s atma. `jetonlar`: `CEKIM` etiketleri
  (iphone, nikon, instagram, img…) atılır. `eslesir`: aynı kök; kök+≤2 harf; 5+ harfli kök bileşiğin sonunda. Sıralama güçlü×10 + bütün
  eşleşen. Sorgular: hepsi → yalnız güçlü → güçlü alt kümeler. Önbellek `img:v4:` (image-addon 4, dilyolu veri 11; v3/v2/v1 data: korunur).
- Test: qtest/test/resim3.mjs (sahte Openverse: kimono elendi, akıllı telefon seçildi, yalnız kimonoda null; öğrenci/telefon doğru).
  Yedek: dal `claude/yedek-resim3-2026-12-08`.

### v720 · 8 Aralık 2026 · Resim araması daha seçici
- Kullanıcı (Dil Yolu kalıp kartı): "resim alakasız" — "Which student's phone is ringing?" (imgQuery "student with ringing phone") → sertifika tutan öğrenciler.
- Neden: dh-resim-ara.js v1'de anahtar kelimelerden TEK biri eşleşen sonuç kabul ediliyordu (eşik 1 puan): "student" yetti.
- dh-resim-ara.js v2: puan = başlık/etiketlerde geçen ayrı içerik kelimesi sayısı (`icerik`, kök=ilk 5 harf; 5+ harfli kök bileşik
  kelimede de sayılır: smartphone/telephone → phone); kabul eşiği `gerekli`: 1 kelime→1, 2→2, 3+→%60 (3→2). Sorgular: bütün içerik
  kelimeleri, sonra 3+ kelimede birini dışarıda bırakan alt kümeler (en çok 5). Uygun yoksa null (boş kutu / NVIDIA bağlıysa YZ resmi).
- Önbellek `img:v2:` → `img:v3:` (image-addon.js v3, dilyolu veri 10): eski alakasız seçimler yeniden aranır; v2/v1'deki data: (yapay zekâ /
  kullanıcı resmi) korunur. Test: qtest/test/resim2.mjs (sahte Openverse: iki sonuçta telefon seçildi, yalnız sertifikada null, 4 sorgu).
  Gerçek API'lerle yine denenmedi (bu ortamdan erişilemiyor). Yedek: dal `claude/yedek-resim2-2026-12-08`.

### v719 · 8 Aralık 2026 · "Yeni görünümü dene" kartı kaldırıldı; senkron rozeti telefonda engellemiyor
- Kullanıcı: "yeni görünümü dene'yi kaldır. ayrıca bulut senkronizasyonu gösteren … düğme çalışırken harflerin üzerine gelip tıklamamı engelliyor cep telefonunda bunu önle."
- index.html: `#yeniGorunumKart` kaldırıldı (yeni.html sayfası duruyor; yalnız ana sayfa girişi yok).
- cloud-sync.js 59: `#dhSyncBadge` ("☁ HH:MM", sol alt) telefonda/dokunmatikte (≤760 px ya da hover:none+pointer:coarse) yalnız güncellenince
  görünür, 4 sn sonra (hata varsa 10 sn) `.dh-sb-gizli` (opacity 0, visibility hidden, pointer-events none). Bilgisayarda hep görünür.
  Test: qtest/test/rozet.mjs. Yedek: dal `claude/yedek-anasayfa-senkron-2026-12-08`.

### v718 · 7 Aralık 2026 · Konuşkan: açılır kapanır üniteler
- Kullanıcı: "üniteler açılır kapanır olmalı ünite tıklanınca altındaki dersler görünmeli".
- konuskan.js 47 / css 19: `pLearn` ünite başlığı (`.unit-h.kk-unite`, role=button, Enter/Boşluk) kart gibi; sağda "biten/toplam ✓" ve
  chevron; tıklanınca altındaki alıştırma listesi açılır/kapanır. Açık üniteler oturumda `KK_ACIK[kurs]` (Set): ilk açılışta sıradaki
  (`KK_ODAK`) ya da ilk bitmemiş ünite; hedef birim (`?birim=`) ve sıradaki alıştırmanın ünitesi her zaman açılır. Test: qtest/test/kkakordeon.mjs.
  Yedek: dal `claude/yedek-konuskan-akordeon-2026-12-07`.

### v717 · 7 Aralık 2026 · Konuşkan: sıradaki alıştırma
- Kullanıcı (Konuşkan Öğren, A1 Ünite 1): "bitirdiğim her bölümden sonra en başlangıç menüye geliyor. halbuki kaldığı dersten bir sonrakini seçmeli devam edecek mi sormalı".
- Neden: sonuç ekranında "Kapat" → `closePanel()` → `render()` Öğren sayfasını baştan çiziyordu; kaydırma yalnız ilk bitmemiş üniteye
  (2. üniteden sonraysa) gidiyordu; ünite 1'de hep en üst.
- konuskan.js 46: `KK_ODAK` {cid, ui, ex}: alıştırma açılınca o, bitince sıradaki (`kkSiradaki`: aynı ünitede sonraki bitmemiş, sonra
  sonraki üniteler, en son baştan). Sonuç ekranında `kkDevamSor`: "Sıradaki: Ünite N · Alıştırma M (…). Devam edelim mi?" + **Devam et**
  (sıradakini açar) + "Listeye dön" (eski Kapat); `#cl` yoksa (sohbet) kart eklenir; panel kapanırken bitenlerde (sohbet) yalnız liste vurgusu.
  Öğren sayfası `KK_ODAK` alıştırmasına kayar (ortada), "Sıradaki" rozeti + çerçeve (`.kk-sonraki`, css 18). Oturum içinde kalır.
  Cümle sonuç ekranında "Ünite bitti" → "Tamamlandı". Test: qtest/test/kksonraki.mjs. Yedek: dal `claude/yedek-konuskan-sonraki-2026-12-07`.

### v716 · 7 Aralık 2026 · Konuşkan sol menüsünde seviye listesi yok
- Kullanıcı: "konuşkanda soldaki seviyeleri kaldır. ana ekranda zaten var."
- konuskan.js 45: `render()` artık `#sideLv` (sol menüde "Seviye" + A1–C1 çipleri, yalnız masaüstü; telefonda CSS ile zaten gizliydi) çizmiyor.
  Seviye seçimi: ana sayfadaki "Seviyeni seç" kartları ve her ekrandaki üst çubuk "Seviye" rozeti. Test: qtest/test/kkside.mjs.

### v715 · 7 Aralık 2026 · Bölüm yüzdesi tiklerden, cümle tekrarı ayrı
- Kullanıcı (Dil Yolu ekran görüntüsü, A1 Bölüm 4): belge 10/10 derken bölüm %69; "bölümün hepsi tikli, gene de 69 mu olacak?"
  → karar: "tikler bitince bölüm %100 olsun, cümle tekrarı ayrı bir gösterge olsun".
- Neden %69'du: eski birim yüzdesi = %60 cümle bilgisi (öğrenildi=1, görüldü=0,5) + %40 yedi çalışma türü; Dil Yolu'nda
  "kelime" adımı yok, tikler tamamken türler en fazla 6/7; cümle "öğrenildi" ancak tekrarda ≥2 doğru (rep≥2 / status 2).
- dh-ilerleme.js v7: `yuzde` = biten adımlar / bütün adımlar; adımlar = ortak 10 cümlelik dersler (`dersDurum`) +
  `ADIM_TURLER` (gramer, konuşma, sohbet, yazma, kontrol); ders planı yoksa (kullanıcı modülü) kalıp, konuşma, kontrol.
  Kelime zorunlu değil (bilgi olarak `turler`/`yapilan`'da duruyor). Yeni alanlar: `adim:{yapilan,toplam}`, `tekrar` (eski C×100).
  `AGIRLIK_CUMLE` kaldırıldı. Dil Harita modül kartı rozeti: "Bölüm %X · ders a/b · tekrar %Y".
- Dil Yolu: `DY.birimYuzde` = listedeki tikler (`DY.adimBitti` = kendiBitti || disKaynak; ikisi ekranlar.js'ten veri.js'e taşındı),
  hepsi tikliyse %100 (bölüme bağlı Modüllerim dersleri de sayılır). Kartta yeşil çubuğun altında mor "Cümle tekrarı %Y" çubuğu +
  "a/b cümle öğrenildi · c cümle bir kez görüldü, tekrarla artar"; hiç çalışılmamış bölümde gösterilmez. (veri 9, ekranlar 12, css 10)
- Konuşkan ünite başlığı: "Bölüm %X · adımlar a/b · cümle tekrarı %Y" (konuskan.js 44); yeni görünüm: "bölüm %X · tekrar %Y" (yeni.js 5).
  auth-guard 37 (dh-ilerleme v7). Belge (kontrol testi) değişmedi.
- Test: qtest/test/yuzde.mjs (A1-M04: yarısı %47, hepsi %100, ortak özet 15/15), kkyuzde.mjs. Yedek: dal `claude/yedek-bolum-yuzde-2026-12-07`.

### v714 · 7 Aralık 2026 · Not defterim her yerde
- Kullanıcı: "not defterine istediğim zaman not ekleyebilmeliyim ancak not defteri görünmüyor"; "ders sırasında da görünsün ama kibar bir şey olsun".
- Neden: not defteri yalnız Konuşkan'daydı (ana sayfa kartı + sohbet balonundaki not düğmesi); Dil Harita ve Dil Yolu'nda girişi yoktu.
- `dh-not-defteri.js` (v1, yeni, kökte; sw önbellek listesinde): Konuşkan'daki not defteri buraya taşındı. Kayıt AYNI
  (`dh-kk-not:<id>`, dizin `dh-kk-notlar-v1`, bulut `users/{uid}/konuskan_notlar` = `DHCloudSync.notlar`), eski notlar korunur.
  API: `DHNotDefteri.ac({yeni:true} | {cumle,tr,src,kim,metin} | {})`, `kapat`, `acik`, `liste`, `baglam`, `birlestir`.
  Pencere Shadow DOM içinde + popover (üst katman): sayfa stilleri ve kolay kullanım sızmaz, Cümle Çalış'ın üst katmandaki
  "Geri / Liste" çubuğu üstüne binmez. Telefonda (≤720 px) liste ya da yazma alanı ("Notlarım" ↔ "Nota dön").
  Yeni not taslağı yalnız cihazda (`TASLAK`), ilk harfle buluta gider; hiç yazılmadan kapanırsa iz bırakmadan silinir.
  O anki cümle (`baglam()`): `window.dhNotBaglam()` → görünen `.card-en/.card-tr` (Cümle Çalış) → görünen `[data-ogretmen-en]`
  (Dil Yolu, Konuşkan alıştırmaları). Varsa yeni not o cümleye bağlı başlar, "Bu cümle olmadan yaz" ile çıkarılır.
  Pencere içinde tuşlar sayfaya geçmez (Dil Yolu'nda Enter = Devam çalışmaz); Esc kapatır.
- `dh-gecis.js` (v7): çubukta not düğmesi (`.dh-gecis-nd`, seviye rozetinden sonra); ders sırasında (oy-acik, vd-acik, dh-odak,
  dh-gecis-gizli) solda yarı saydam ince sekme (`.dh-nd-sekme`, 48 px dokunma alanının yarısı ekran dışında). Çubuk sığmazsa
  (Dil Harita'da kolay kullanım büyük yazı) düğme çubuktan çıkar, sekme görünür (`html.dh-nd-tasma`). Not dosyası ilk basışta
  yüklenir (`ND_SURUM`; dh-not-defteri.js sürümü değişince burada da artır). `[data-not-defteri]` bağlantıları açar ("yeni" = yeni not).
- konuskan.js 43: not defteri kodu kaldırıldı, `notDefteriAc` → `DHNotDefteri.ac`; `window.dhNotSesle=speak`. konuskan.html dosyayı baştan yükler.
- Dil Yolu: Tekrar sekmelerinde "Notlarım"; geri tuşu not defteri açıkken dersi değil not defterini kapatır (oynatici 6, ekranlar 11).
- Menü (menu.html) "İlerleme ve analiz"de "Not defterim"; yeni görünüm Tekrar sekmesinde "Not defterim" (yeni.js 4). auth-guard 36 (dh-gecis v7).
- Test: qtest/test/not1–3.mjs, bulut.mjs, cubuk.mjs (360 px dokunmatik + masaüstü). Yedek: dal `claude/yedek-notdefteri-2026-12-07`.

### v713 · 6 Aralık 2026 · Öğretmen sayfasında profesyonel düğmeler
- Kullanıcı (İngilizce Öğretmeni ekran görüntüsü): "Düğmeler çok kaba kalıyor. Profesyonel bir şekilde dönüştür."
- Neden kabaydı: teacher.html düğmeleri 13 px tasarlanmıştı ama kolay kullanım katmanı (varsayılan açık, "büyük") hepsine satır içi
  `font-size ≥18px !important` ve 48–52 px yükseklik basıyor, renkli zeminleri düzleştiriyordu; emoji + ortalanmış, kırılan yazılar.
- Yeni düzen (teacher.html, yalnız görünüm; düğme kimlikleri ve işlevleri aynı):
  emoji yerine tek renk çizgi simgeler (`tIc(ad)`, `T_IKON`, lucide biçimi); üst çubuk ince çipler (Deniz çipi açık mavi);
  "Oku / Cümleyi dinle" sade ikincil düğmeler; büyük degrade Deniz düğmesi yerine tek kart (simge kutusu + "Deniz'le çalış /
  Sesli ve görüntülü ders" + ›); araçlar 2 sütunlu kaba ızgara yerine "DİĞER İŞLEMLER" gruplu listesi (renkli simge kutusu, ›);
  soru kutusu: 48 px giriş + yeşil ok düğmesi ("Sor ➤" yerine); geri düğmesi chevron; başlık Nunito, tek satır.
  Yazı boyu kolay kullanım ayarıyla ölçeklenir: `--t-fs: clamp(14px, var(--kk-fs)*.84, 18px)`; dokunma alanı 48 px korunur.
- Kapsayıcılar `data-kk-atla` (yazı/kontrast dokunulmaz) + yeni `data-kk-yazili-kalsin` taşır: kolay-kullanim.js (v34)
  bilgisayarda düğmeyi yalnız simgeye çevirmeyi bu özniteliğin içinde atlar (yoksa listedeki yazılar kayboluyordu).
- Kırık öğretmen resmi: avatar-blink-sync.js (v3) her "avatar" resmini aynı klasördeki blink.webp ile kırpıyordu;
  avatars_v4/teacher/blink.webp yok → hata olunca önceki kareye dönmüyor, resim kırık kalıyordu (ekrandaki "Öğre…" yazısı).
  Artık hata olunca önceki kare geri konur; `data-kirpma-yok` olan resim kırpılmaz (başlıktaki küçük öğretmen resmi).
- dh-ogretmene-sor.js (v2): Dil Yolu/Konuşkan içindeki "Çalışmaya dön" düğmesi aynı sade biçimde.
- Test: qtest/test/ogretmen-ss.mjs (dokunmatik 360 px, açıklama + araçlar), ogretmen-ss-masa.mjs (bilgisayar, return=);
  /tmp/ogr-islev.mjs: soru gönderme ve çeviri kılavuzu çalışıyor. Yedek: dal `claude/yedek-ogretmen-2026-12-06`.
- Dokunulmayan: üstteki üç uygulama çubuğu ve kolay kullanımın mavi "Menü" düğmesi (her sayfada ortak).

### v712 · 5 Aralık 2026 · B2 ve C1: genel konular, daha az tekrar
- Kullanıcı: "B2 ve C1'i de gözden geçir. Örnekler hep aynı konularda olmasın, genel konularda olsun. C1'de sürekli tekrar
  hissediyorum, hep bilgisayarla ilgili konular çıkıyor."
- Ölçüm (qtest/konu/tara.py): B2'nin dilbilgisi modüllerinde (M01–M10) tekil cümlelerin %60–85'i bilişim/şirket konulu ve
  birbirinin neredeyse aynısı varyantlar (ör. "Only by recalculating the (operational) variables…" ×4). C1'de M24 Modals 40 kısa
  tekrar ("It can't have been…"), Inversion/Cleft/Participle/Ellipsis/Review kısa ve tekrarlı, Cohesion/Hedging/Nominalisation iş/veri konulu.
- 1.141 aday tek tek okundu; **1.014 kayıt** (846 tekil karar; B2 819, C1 195) aynı dilbilgisi yapısıyla genel konulara yazıldı
  (aile, yemek, seyahat, doğa, spor, sağlık, okul, şehir, tarih, müzik, hayvanlar…). C1 kısa tekrarlar C1 düzeyinde bağlamlı cümlelere.
  Dokunulmayan: konusu zaten iş olan modüller (B2 Work/Meeting/Email/Telephone büyük kısmı, C1 Leadership/Strategy/Innovation),
  B2 Comparatives/Superlatives/Some-Any/Much-Many kısa cümleleri. Tekil cümlelerde bilişim|iş oranı: B2 %27 → %4, C1 %15 → %4.
- Uygulama v711 ile aynı (qtest/konu/uygula.py: kimlik korunur; ipa/trPron/imgQuery yeniden, aiExplain boş); test-pool 170 kayıt;
  dersler.json yeniden üretildi; validate-content OK. İnceleme sayfası: claude.ai artifact "B2 ve C1 konu değişiklikleri".

### v711 · 5 Aralık 2026 · Cümleler ve yapay zekâ sohbeti seviyeye uygun; sohbette Türkçe çeviri
- Kullanıcı: A1-M02'de "I would rather not be late for the interview." (Dil Yolu konuşma) → "Çalışmalar seviyeye uygun olmalı" → "Hepsini yap".
  Sonra (iş sürerken): "A1 seviyesi için bu sohbet ağır. Yapay zekâ ile sohbet seviyeye göre olmalı" (Deniz: "How are you feeling today, and is
  something making you not happy?") ve "Yapay zekâdaki sohbette Türkçeye çevir düğmesi de olmalı."
- **Cümleler (veri):** qtest/seviye/tara.py ile seviye kuralı taraması: A1'de yalnız be/have/there is/geniş-şimdiki zaman/can/would like
  (modüle göre izinler), A2'de perfect/koşul/edilgen/relative/used to/wish yok; kelime sıklığı (wordfreq zipf: A1<3.4, A2<3.0, B1<3.0 işaret),
  uzunluk. 524 aday tek tek okundu; **382 kayıt** değişti (A1 280, A2 44, B1 58: B1'de çoğu bilişim jargonu — mainframe, glitched, onboarding,
  pallets, warmup…). Kalanlar yanlış alarm (left/need/closed, "Were you…?" soru devrikliği) ya da seviyede kabul edilebilir. B2/C1'de bu
  turda değişiklik yok (yalnız kelime/uzunluk bakıldı; iş jargonu B2 için bırakıldı).
  Kimlikler korunur (srs ilerlemesi kaybolmaz). Değişen kayıtta en, tr, ipa (eng_to_ipa), trPron (veriden kelime sözlüğü + IPA→Türkçe),
  imgQuery (içerik kelimeleri); aiExplain boş, commonMistake/collocations/synonyms/antonyms "-". Güncellenen: data/sentences.json,
  mod/*.json (111 dosya), examples.json, test-pool.json (122), img-queries.json; dersler.json yeniden üretildi (874 ders).
  Betikler: qtest/seviye/ (tara.py, aday.json, karar_*.txt, uygula.py, rapor.json). İnceleme sayfası: claude.ai artifact "Seviyeye uymayan cümleler".
- **YZ sohbeti seviyeye göre:** ortak ayrıntılı seviye rehberi (A1: 3-8 kelime, yalnız be/have/there is/can + geniş zaman, en sık kelimeler,
  tek kısa soru, iki soru birleştirme yok, "how are you feeling" yok; A2/B1/B2/C1 ayrı):
  Dil Yolu sohbeti (ekranlar 10; "seviye hedef yapıdan önemli" kuralı; görev başlığı Türkçe birim adı), Konuşkan LEVEL_GUIDE A1/A2 (42),
  chat-core levelGuide (t197; seviye artık profilden, sohbette seviye seçilirse profil de değişir), immersive (t33; profil seviyesi).
- **Türkçe çeviri:** Dil Yolu sohbetinde Deniz'in her balonunda "TR" düğmesi (YZ çevirisi, aç/kapat; css 9). Dil Harita sohbetlerinde
  ("🇹🇷 Türkçesi") ve Konuşkan'da ("Türkçesini göster") zaten vardı; immersive'de yok.
- Test: qtest/test/noktalama.mjs (A1 kuralı istemde, TR düğmesi çeviri gösteriyor), tools/validate-content.mjs OK.
- Yedek: dal `claude/yedek-seviye-cumle-2026-12-05`.

### v710 · 5 Aralık 2026 · Yapay zekâ sohbetinde noktalama hata değil
- Kullanıcı (Dil Yolu "Deniz ile sohbet" değerlendirmesi: "fine thanks and you it is 9:00 now" → "Fine, thanks. And you? It is 9:00 now."
  "Farklı cümleleri noktayla ayırmalı…"): "Yapay zekâ ile sohbette hiçbir zaman noktalama işaretlerini hata olarak görmemeli. Bütün menülerde düzelt."
- Tarama: Konuşkan (konuskan.js trivialDiff, görüntülü ders) ve tekrar.html zaten noktalama/büyük harfi yok sayıyordu; LearningErrorDB.add
  eqNorm ile yalnız noktalama farkını deftere yazmıyordu (ama ekranda gösteriliyordu).
- Ortak kural cümlesi (İngilizce istem): "Punctuation and capitalisation are NEVER mistakes (the learner often speaks and speech input has none): never list, correct or mention them."
  - Dil Yolu ekranlar 9: sohbet değerlendirmesi + yazma görevi istemlerine kural; gelen düzeltmelerden `yalnizBicim(yanlis, dogru)` (küçük harf, yalnız harf/rakam/kesme) olanlar atılır.
  - chat-core.js t196 (Dil Harita sohbetleri: öğretmen, modül sohbeti, senaryolar): Türkçe yorum kuralı (dhYorumTrKurali) + genel sohbet kuralı + hata çıkarıcıya kural; çıkarılan hatalardan yalnız biçim farkı olanlar atılır.
  - immersive.js t32: istem + `correction` yalnız biçim farkıysa null.
  - learning-error-system.js 13: `bulkMerge` yeni gelen (updatedAt'siz) kayıtta eqNorm(doğru)=eqNorm(cevap) ise almaz (bulut birleştirmesine dokunmaz).
- Test qtest/test/noktalama.mjs (taklit YZ): Dil Yolu sohbetinde iki düzeltmeden yalnız "if" hatası görünüyor ve deftere gidiyor; istemde kural var.
- Yedek: dal `claude/yedek-noktalama-2026-12-05`.

### v709 · 5 Aralık 2026 · Resimler cümleyle ilgili olsun
- Kullanıcı (ekran görüntüsü, Dil Yolu ders oynatıcısı "Şimdi de yeni bir kalıp gelsin!"; kullanıcı "Konuşkan" dedi): "The printer has been
  printing reports for hours." cümlesinde eski bir doğa kitabından kurbağa gravürü.
- Neden: Dil Yolu (dilyolu/veri.js) ve Cümle Çalış (image-addon.js) imgQuery ile Openverse → Commons → Wikipedia'da İLK sonucu alıyordu;
  "printing" kelimesi kitap taramalarıyla (BHL gravürleri) eşleşiyor. Konuşkan'da resim yok (openverse araması yalnız bu iki yerde ve
  sesli-calis, hata-defteri, ogren, kelime-ogren, dh-ortam-fon'da — onlara dokunulmadı).
- Yeni `dh-resim-ara.js` (DHResimAra.bul(imgQuery, en)): anahtar kelimeler imgQuery virgüllerinden (yoksa cümlenin içerik kelimeleri);
  sorgular hepsi → ilk ikisi → ilki; Openverse `category=photograph` + 20 sonuç (hata verirse kategorisiz), Commons 10 sonuç, Wikipedia
  makale adı eşleşmeli. Sonuçlar başlık + etiketle puanlanır, en az bir anahtar kelime eşleşmeli; kitap sayfası/plaka/gravür/harita/logo,
  BHL/biodiversity etiketleri ve 1800'lü yıl geçen Commons dosyaları elenir. Uygun sonuç yoksa resim yok (NVIDIA bağlıysa Dil Yolu YZ resmi dener).
- Önbellek `img:v2:<cümle>` ("img:" ile başladığı için bulut/yedek/dışa aktarma dışında kalır). Eski `img:` kaydı yalnız data: ise (YZ/kullanıcı resmi) kullanılır.
- Dil Yolu veri 8; image-addon.js index-app restore4, tekrar restore2, practice ?v=2 (dh-resim-ara.js'i gerekince kendisi yükler).
- Test (taklit API): qtest/test/resim-ara.mjs (gravür elenir, ofis yazıcısı seçilir; eşleşme yoksa null), resim-dy.mjs (eski img: gravür adresi
  önbellekteyken Dil Yolu yine yazıcı resmini getiriyor). Gerçek API buradan erişilemiyor (vekil 403) — gerçek cihazda denenmeli.
- Yedek: dal `claude/yedek-resim-2026-12-05`.

### v708 · 5 Aralık 2026 · Modül sabit kalır (üç uygulama arasında)
- Kullanıcı: "Dil Harita'da bir modülde çalışırken Dil Yolu ya da Konuşkan düğmesine tıklayınca o modülde devam etmeliyim; tersi de. Modül sabit kalmalı."
- v703'teki seviye süzgeci (çubuk başka seviyedeki birimi taşımıyordu) kaldırıldı: modül seviyenden farklı olsa da taşınır.
- dh-gecis 6 (auth-guard 35): Dil Harita'da açık modül URL'den (`mod`/`module`) ya da cümle çalışmasının başlığından (`.study-title`;
  listeden açılınca URL'de ?mod= yok) okunur, `DHIlerleme.aktifYap` ile yazılır. Açık parça `dh-son-parca-v1`'e (birim → parça) yazılır;
  başka uygulamadan Dil Harita'ya dönünce aynı parça açılır (P2'deysen P2). Modüllerim modülü (adı DHModul dizininde) `m` olarak taşınır:
  Dil Yolu `?modul=<id>`, Konuşkan `?modul=<id>`, Dil Harita `index-app.html?mod=<ad>` (eskiden modullerim.html). `m` varsa her hedefte önce o.
- Konuşkan 41: `?birim=` başka seviyedeyse o birimin kursu açılır (S.level profildeki kalır, sonraki normal açılışta kurs yine seviyeninki),
  bildirim "Bu modül B1 seviyesinde (tekrar). Seviyen B2."; `?modul=` aktif birimi yazar.
- Dil Yolu ekranlar 8: `?modul=` ile açılınca aktif kayda birimle birlikte modül de yazılır; başka seviyedeki birimde not "B1 dersleri (tekrar). Seviyen B2. B2 derslerine dön".
- Test qtest/test/modul-sabit.mjs: Dil Harita'da listeden B1-M01 · P2 → Dil Yolu ?mod=B1-M01 → Konuşkan ?birim=B1-M01 (B1 kursu, bildirim) → Dil Harita B1-M01 · P2.
  modul-sabit2.mjs: Modüllerim modülü Dil Harita → Dil Yolu ?modul=id → Dil Harita aynı modül; Konuşkan ?modul=id → Dil Harita/Dil Yolu aynı modül.
- Yedek: dal `claude/yedek-modul-sabit-2026-12-05`.

### v707 · 5 Aralık 2026 · "Modüle tıklıyorum fakat açılmıyor"
- Kullanıcı ekran görüntüsü: Benim > YouTube altında her parça ayrı "YouTube:15-ys6oqYNw:P5" grubu; parçaya dokununca açılmıyor.
- Neden 1 (asıl): React modülü açınca `.app` içinde `.home-main`'i çalışma ekranıyla değiştiriyor ama `#dhAkordeon` `.app`'te kalıyordu
  (study-header | progress-bar | dhAkordeon | study-main): modül açılıyor ama binlerce piksellik liste kartın üstünde kaldığı için
  açılmamış görünüyordu (yerel ölçüm: liste yüksekliği 2342 px). Artık `.home-main` yoksa liste kaldırılır, dönünce yeniden çizilir.
- Neden 2 (olası): kopyanın tuttuğu asıl kutu sayfadan kopabiliyor (vitrin bölümünü söküp yeniden kuruyor). Dokunma anında asıl kutu
  adından yeniden bulunur; yoksa ya da 1,5 sn'de modül açılmazsa `index-app.html?mod=<ad>` (mod-autopen) ile açılır.
- YouTube modülleri: `kaynakModul` "YouTube:<id>:Pn" konu sayılmıyor; konu = videonun adı (addaki "· Pn" öncesi). Alan ile konu aynıysa ara katman atlanır.
- Test: /tmp/yapi.mjs (modül açılınca #dhAkordeon yok), qtest/test/benim-gercek.mjs (gerçek DHModul kaydıyla vitrin; asıl kutu koparılınca ?mod= ile açılıyor), akordeon.mjs.

### v706 · 5 Aralık 2026 · Benim (Modüllerim) de gruplu
- Kullanıcı (ekran görüntüsü: "Benim 69 modül" düz liste): "Benim de gruplu olsun, grupların altında gene konularına göre grup oluştur."
- dh-modul-akordeon.js 2: genel grup ağacı (düğüm: ad/alt/sira/tiles/top/bitti/n). "Benim" bölümü akordeonun en üstünde (ilk açılışta açık):
  alan (DHModul dizini `alan`, yoksa addaki "· Pn ·" sonrası; ör. "islami ibadetler") → kaynak konu (`kaynakModul` ya da addaki "· Pn" öncesi;
  ör. "A2-M18 Airport") → parçalar (P sırasıyla). Alanı olmayanlar (ör. video "【FULL】…Burger · P15") kendi adıyla tek grup → parçalar.
  "＋ Yeni modül üret" kutusu Benim'in sonunda. Vitrin bölümü (#dhModullerimBolum) `html.dh-akordeon-benim` ile gizli, kutular kopya.
  Açık/kapalı anahtarı yola göre (`BENIM/alan/konu`, `B2/konu`) → kayıt `dh-modul-akordeon-v2`.
- Test qtest/test/akordeon-benim.mjs (sahte vitrin bölümü): ağaç doğru, parça sırası P1, P3; kopyaya dokununca asıl kutu tıklanıyor; akordeon.mjs yine geçiyor.

### v705 · 5 Aralık 2026 · Cümle Çalış modül listesi akordeon
- Kullanıcı: "haritadaki modüller akordeon tarzı gözüksün, gruplansın, gruba basınca açılsın" → plan sunuldu, "Yap". (Hangi ekran sorusu
  cevapsız kaldı; plan Cümle Çalış listesi içindi, o yapıldı. İlerleme haritası `harita.html` değişmedi.)
- `dh-modul-akordeon.js` (index-app.html, module-list-actions'tan sonra): React'in `.level-section`'ları `html.dh-akordeon` sınıfıyla gizlenir,
  `.home-main`'in hemen arkasına `#dhAkordeon` çizilir: seviye grubu (rozet, "31 konu · 121 parça · %", Seviyen/tekrar/seviyenin üstü etiketi;
  seviyen üstte, sonra alt seviyeler, en sonda üst) → konu grubu (birim adı = parça adından " · Pn" atılmış; modül no'suna göre sıralı;
  "n parça · n cümle", cümle yüzdesi `module-prog-txt`'ten) → parça kutuları (React kutusunun kopyası; dokununca gizli asıl kutu `.click()`).
  Açık/kapalı `dh-modul-akordeon-v1`'de; ilk açılışta seviyen açık; son çalışılan birim (`dh-aktif-birim-v1`) her açılışta açık ve yeşil kenarlı.
  Modüllerim bölümü (dh-modul-vitrin) olduğu gibi üstte. İmza (ad + ilerleme) değişmedikçe yeniden çizilmez; kendi listemizdeki
  değişiklikler (rozet eklemeleri) gözlemciyi tetiklemez. Hata olursa sınıf kalkar, eski liste görünür. Geri dönüş: localStorage `dh-modul-liste`=`eski`.
- Not: `index-app-module-filter.js` hâlâ hiçbir sayfada yüklenmiyor.
- Test qtest/test/akordeon.mjs (360 px, profil B2): sıra B2+ (31 konu), B1, A2, A1, C1; React bölümleri gizli; son birim açık; A1 → konu →
  parça dokununca "A1-M01 Be Verb · P1" açılıyor; "Modüller"e dönünce B2 ve A1 açık kalıyor.
- Yedek: dal `claude/yedek-modul-akordeon-2026-12-05`.

### v704 · 5 Aralık 2026 · Dil Harita'da da seviye
- Kullanıcı "Dil Harita'da da aynı seviye aktif oluyor mu" diye sordu, önerilenleri onayladı ("Önerdiğini yap").
- Tespit: Dil Harita seviyeyi profilden okuyor (rozet, Deniz planı, `nextModule`, öğretmen). İki istisna: Cümle Çalış (index-app, React
  assets/app.js) listesi A1'den başlıyordu; Deniz'in "Eksik kapat" (DHTelafi, alt seviyede ≥3 hata) adımı bilerek alt seviye modülü açar.
  Not: `index-app-module-filter.js` hiçbir sayfada yüklenmiyor (ölü dosya; dokunulmadı).
- dh-gecis (5, auth-guard 34), yalnız Dil Harita sayfalarında, 1,5 sn'de bir:
  (1) index-app listesinde `.level-section`'lara CSS `order` + `data-dh-sv`: seviyen en üstte "Seviyen", alt seviyeler "tekrar", üstü "seviyenin üstü"
  (React düğümleri taşınmaz, yalnız stil/öznitelik). (2) açık modül (`?mod=`/`module=`/`modul=` ya da `.study-title`) seviyenden farklıysa
  çubuğun altında şerit: "Bu modül B1 seviyesinde (tekrar). Seviyen B2." Ders sırasında çubukla gizli.
- "Eksik kapat" adımı değişmedi (kullanıcıya soruldu; cevap gelmeden kaldırılmadı), artık şeritle etiketli.
- Test qtest/test/seviye3.mjs (360 px): profil B2 → B2 bölümü en üstte; `?mod=B1-M01 … · P1` → şerit görünüyor.

### v703 · 5 Aralık 2026 · Seviyeler hâlâ farklıydı (telefon ekran görüntüleri)
- Kullanıcı: rozet her yerde B2, Dil Yolu "Orta Üstü Seviye B2 · Seviyen", ama Konuşkan Öğren'de "B1 · Orta" kursu; Dil Harita'da B1-M0… modülü açık.
- Neden: v702'de Konuşkan `?birim=` başka seviyedeki birimin kursunu açıyor (S.level profilde kalıyor) — Dil Harita'da göz atılan B1 modülü
  çubuk üzerinden Konuşkan'a B1 kursunu açtırıyordu; kayıtlı `S.course` da L:B1'de kalıyordu.
- Konuşkan (40): seviye kursu her zaman `L:<seviye>` (normalizeState); `?birim=` başka seviyedeyse kendi seviyenin kursu açılır ve
  "Bu konu B1 seviyesinde; seviyen B2" bildirimi.
- dh-gecis (4, auth-guard 33): son birim seviyenden farklıysa Dil Yolu/Konuşkan/Dil Harita düğmesi birimi taşımaz (uygulamanın kendi seviyesi açılır).
  Telefonda rozet sağ üstteki "Menü" düğmesinin altında kalıyordu: sığmazsa yazı 11.5→9.5 px adım adım küçülür; 15 sn'ye ve `load`'a kadar yeniden ölçülür.
- Test (qtest/test/seviye2.mjs): profil B2 + Konuşkan kaydı L:B1 → Öğren "B2 · Orta üstü"; aktif birim B1-M01 iken çubuk hedefleri `konuskan.html`, `dilyolu.html`;
  `?birim=B1-M01` → B2 kursu; 360/340/320 px'te rozet Menü düğmesine değmiyor.
- Açık: profil seviyesi B1'den B2'ye nereden geçti bilinmiyor (kullanıcıya soruldu).

### v702 · 5 Aralık 2026 · Seviye her ekranda görünür; Dil Yolu ile Konuşkan aynı seviyeyi gösterir
- Kullanıcı: "Dil Yolu'ndaki seviye ile Konuşkan'daki farklı, bir yerde B1 bir yerde B2. Düzelt. Seviye menülerde hep gözüksün."
- Neden: seviye ile *açılan birimin seviyesi* karışıyordu. Üç uygulama çubuğu (`dh-gecis.js`) son çalışılan birimi
  (`dh-aktif-birim-v1`, ör. Dil Harita'da göz atılan bir B2 modülü) karşı uygulamaya `?birim=`/`?mod=` ile geçiriyor.
  Konuşkan bu birimin kursunu açarken `S.level`'ı da birimin seviyesine (B2) çekiyordu; Dil Yolu Öğren başlığı ise
  göz atılan listeyi ("Orta Seviye B1" / "Orta Üstü Seviye B2") seviye gibi gösteriyordu.
- Konuşkan (konuskan.js 39): `?birim=` başka seviyedeyse o seviyenin kursu açılır, `S.level` profildeki kalır. Seviye başka yerde
  (`dh-seviye-degisti`, `dh-cloud-synced`, başka sekmede `storage`) değişirse Konuşkan hemen ona geçer.
- Dil Yolu (ekranlar 7, css 8): Öğren başlığı kendi seviyende "Orta Seviye B1 · Seviyen"; başka seviyeye göz atarken "B2 dersleri"
  ve altında "Seviyen B1; şu an B2 derslerine göz atıyorsun · B1 derslerine dön". Listede profil seviyesi "Seviyen" etiketli.
- Seviye rozeti (dh-gecis.js 3, auth-guard 32): üç uygulama çubuğunun sağında "Seviye B1" (dar ekranda yalnız "B1"; yer kalmazsa
  `dar2` yazıları küçültür). Dokununca küçük pencere: A1–C1 seçilir (`DHIlerleme.seviyeYaz` → profil; sayfa yenilenir) ve
  seviye testi bağlantısı. Yeni görünümde (yeni.html sekmeleri) de var. Ders sırasında çubukla birlikte gizli.
- Test (`qtest/test/seviye.mjs`, 360 px): profil B1 + Konuşkan kaydı B2 + B2 birimi açılınca Konuşkan B1; Dil Yolu B2 birimiyle
  açılınca başlık "B2 dersleri" + "Seviyen B1", "dön" B1'e getiriyor; menu/index/yeni/Konuşkan/Dil Yolu'nda rozet görünür,
  taşma yok (Konuşkan'da sağ üstteki Menü düğmesiyle çakışmıyor); rozetten B2 seçince profil B2.
- Yedek: dal `claude/yedek-seviye-gorunur-2026-12-05`.

### v701 · 5 Aralık 2026 · Tek seviye: üç uygulama aynı seviyeden ders verir
- Kullanıcı (telefon, Dil Yolu Hedefim ekranı): "B1 seviye seçili ama C1 seviye dersler aktif; tüm çalışmalar seçilen seviyeye uygun olmalı."
- Tespit (bilgisayar Chrome'unda gerçek kayıtlar, yalnız okuma): profil `dh-profile-v1.seviye` = C1 (Ağustos seviye testi, 10 soru),
  Dil Yolu `hedef.seviye` = B1 (varsayılanı C1, yani kullanıcı seçmiş; ama hiçbir yerde okunmuyordu), Konuşkan `level` = B1.
  DHProfile.nextModule seviye ve ÜSTÜNÜ veriyordu → "C1-M01 Advanced Conditionals"; Dil Yolu açılışta bu birimin seviyesine geçiyordu.
- Kaynak artık tek: `dh-profile-v1.seviye` (DHProfile.level).
  - profile.js v3: nextModule yalnız seçili seviye + eksik kalan alt seviyeler; üst seviye hiç verilmez (seviye bitince kendi başına döner).
    setLevel `dh-seviye-degisti` olayı yayar.
  - auth-guard.js v31: bir kerelik (`dh-seviye-tek-v1`) Dil Yolu'da seçilmiş seviye (C1 dışı) profilden farklıysa profil + dh-level +
    öğretmen anayasası o seviye olur (sayfa betiklerinden önce çalışır). Yeni seviyeTarih buluttaki eski C1'i mergeProfile'da yener.
  - dh-ilerleme.js v6: `DHIlerleme.seviyeYaz(sv)` (DHProfile yoksa doğrudan yazar).
  - Dil Yolu (veri 7, ekranlar 6): Hedefim seviyesi profilden okunur, "Seviyem" olarak kaydedilince profil de değişir; açılışta
    profil seviyesi esas, adresle açıkça istenen birim ya da alt seviyedeki eksik birim dışında üst seviye birim açılmaz.
    Öğren'deki seviye listesi göz atmak için kalıyor (genel seviyeyi değiştirmez).
  - Konuşkan (konuskan.js 38): açılışta profil seviyesi S.level'ı ezer; seviye düğmesi ya da seviye kursu seçimi profili de değiştirir.
  - dh-koc-deniz.js v10: önbellekteki bugünkü planda seviyenin üstünde yeni/telafi modülü varsa (model çağrılmadan) güncel müfredattan yazılır.
- Test qtest/test/seviye-tek.mjs (kullanıcının durumu: profil C1, Dil Yolu B1, Konuşkan B1, bugünkü planda C1 modülü):
  açılışta B1 + sıradaki B1-M01 + plan B1; Hedefim A2 → profil A2, sıradaki A2-M01; Konuşkan A2 açılır; Konuşkan B2 → profil ve Dil Yolu B2.
- Yedek: dal `claude/yedek-seviye-2026-12-05`.

### v700 · 5 Aralık 2026 · Menüde Tam ekran düğmesi geri geldi (kolay-kullanim.js 33)
- Kullanıcı: "Tam ekrana geçiş düğmesi menüde nerde". v653'te Menü > Görünüm'e konan "⛶ Odak modu" öğesi sonraki bir
  kolay-kullanim sürümünde (v31/32) kaybolmuştu; dh-odak.js duruyordu ama açacak düğme yoktu.
- Menü > Görünüm'de Yazı Boyutu'nun altında `data-kk-odak`: kapalıyken "⛶ Tam ekran", açıkken "Tam ekrandan çık";
  DHOdak.degistir() (yoksa dh-odak-v1 yazıp yeniler). Açıkken sol kenardaki ⛶ tutamaçta Ana Sayfa / Menü / çık.
- Test qtest/test/odak-menu.mjs (ders-defteri.html, 390 px): aç → html.dh-odak, alt çubuk gizli, tutamaç var; kapat → geri.

### v699 · 4 Aralık 2026 gece · Öğretmene sor Dil Yolu ve Konuşkan'da; açıklama üç uygulamada ortak
- Kullanıcı: "Dil Yolu ve Konuşkan'da da öğretmene sor olmalı; o cümlenin açıklaması Dil Harita'da varsa Konuşkan'da ve Dil Yolu'nda
  da görünsün, tersi de."
- Yeni `dh-ogretmene-sor.js` (DHOgretmeneSor: dugme/ac/kapat/isaretle): teacher.html?s=…&t=…&embed=1 aynı sayfada tam ekran açılır
  (Dil Harita'daki gibi "← Çalışmaya dön"). Açıklaması olan cümlede düğme "📘 Öğretmen açıklaması" (yeşil), yoksa "🎓 Öğretmene sor".
- Ortak kaynak ders defteri (`dh-ders-defteri.js` v5, cihaz IndexedDB + Firestore ders_defteri): yeni `DHDefter.bul(cumle)`.
  teacher.html `explain()` cümleyle açılınca önce deftere bakar; açıklama varsa YZ çağrılmadan onu ve önceki soru-cevapları gösterir
  ("Yeniden üret" yine YZ'ye gider). Dil Harita'nın kendi Öğretmene Sor düğmesi de teacher.html açtığı için tersi kendiliğinden çalışır.
- Dil Yolu (oynatici v5, css v7): tanıtım kartında ve cevap sonrası geri bildirim alanında düğme; öğretmen penceresi açıkken
  Android geri tuşu pencereyi kapatır (dersten çıkma sorusu gelmez), Enter dersi ilerletmez.
- Konuşkan (konuskan.js 37): cümle alıştırmasında cevaptan sonra Dinle'nin yanında düğme. Konuşkan "cross-origin isolated"
  olduğu için çerçeve `&izole=1` ile açılır; sw.js bu durumda teacher.html'e de COOP/COEP ekler.
- Test: qtest/test/ogretmen-ortak.mjs (sahte YZ: Dil Harita'da üretilen açıklama Dil Yolu'nda ikinci YZ çağrısı olmadan geldi;
  Dil Yolu/öğretmen tarafında açıklanan cümle Konuşkan'da 📘; açıklanmamış cümle 🎓). Gerçek cihazda ve SW'nin izole başlığıyla denenmedi.

### v698 · 4 Aralık 2026 gece · Modül cümleleri elden geçti (dh-ilerleme 5, auth-guard 30, dh-modul-tanim 4, modul-turkce 4, dh-ozel-ders 7)
- Kullanıcı: "Bütün cümleleri tek tek hepsini düzelt". Seçimler: kişisel/iş içerik → aynı dilbilgisi yapısında genel cümle;
  yapı → "düzelt ve birleştir".
- 8.524 tekil (en, tr) çifti 39 parçada tek tek okundu; 2.129 karar, **2.361 kayıt** değişti (1.726 İngilizce, 2.187 Türkçe).
  Kimlikler (srs:<id>) korunduğu için tekrar kayıtları kaybolmadı.
- Düzeltilenler: dilbilgisi hataları (ör. "before he progress", "will have deployment", "Never I have known", "neither do I"
  karışıklıkları), konu dışı cümleler (C1-M18 Inversion'daki cleft'ler devrik yapıya, B1-M17 should have'ler çıkarıma),
  yarım/şablon cümleler (Count/Uncount, Much/Many, Cohesion, Participle, Ellipsis: "Many goals set." → "Many goals were set."),
  X/Y/[Name]/... yer tutucuları, açıklama/özet kayıtları (C1 "Summary:" satırları, "not 'did a mistake'" notları) gerçek cümleye,
  yanlış/eksik Türkçe çeviriler, "kar/şikayet/imkansız" → "kâr/şikâyet/imkânsız".
- Kişisel/iş içerik (depo_konf_kalemler, SET_KODLAMA, Beyağaç, 2.5 mm demir/lazer, PWA, WHILE/CTE, kızım/TUS/asistanlık,
  telaffuz puanlama algoritması, aşırı "dynamic") genel karşılıklarla değişti (müşteri tablosu, fabrika, metal levha, uygulama,
  yavaş sorgu, kız kardeşim/genç doktor…). Yan alanlarda (commonMistake, collocations, aiExplain, imgQuery…) kalan izler nötrlendi.
- Türkçe parantez notları ("(kesinlikle)", "(ihtimal)", "(mute'tasın)") silindi; İngilizcesinde de parantez olan cümlelerde korundu.
- Okunuş: değişen ya da kesik (kelimelerin %70'inden azı) 3.104 kaydın `ipa`'sı eng_to_ipa ile, `trPron`'u verideki okunuş
  sözlüğü (en az 2 kez geçen, %60+ aynı) + IPA→Türkçe harf dönüştürücüyle yeniden üretildi.
- Yapı: yanlış adlı küçük parçalar doğru birime taşındı — B2-M12'nin 23 parçası → **B2-M12 Collocations** (4 parça, 91 cümle);
  B1-M05 Second Conditional → B1-M06; B1-M15 Meetings → B2-M15-Meeting P4; B2-M02 Future Perfect → B2-M03;
  B2-M05/B2-M08 Advanced Modals → B2-M09; B2-M05 Conditionals Advanced → B2-M06; B2-M05 Noun Clauses Advanced → B2-M07.
  index.json 505 → 462 dosya, birim 117; dersler.json yeniden üretildi (874 ders); data/sentences.json da güncellendi.
- **İlerleme aktarımı (dh-ilerleme.js TAKMA):** eski birim adındaki dh-ilerleme-v1 türleri, aktif birim, Dil Yolu ders/kontrol/yazma
  kayıtları ve Konuşkan `B:<birim>|ex` kayıtları her açılışta yeni ada taşınır (bulut eskiyi geri getirirse yine taşınır).
  Ders numaraları (d1…) taşınmaz; cümle bilgisi srs kayıtlarından gelir. `isle/dersBitti/aktifYap` eski adı da kabul eder.
- Dokunulmayan: aynı numarayı taşıyan iki ayrı konu (B1-M08, B2-M04/05/08/10 çiftleri, B1-M13/14/18 Conditionals) — ilerleme
  anahtarları değişmesin diye yeniden numaralanmadı.
- Betikler (depo dışı): qtest/duzelt/ (liste.json, parca/, karar/*.jsonl, uygula.py, birlestir.py), test qtest/test/takma-ad.mjs.
- Yedek: dal `claude/yedek-cumleler-2026-12-04`.

### v697 · 4 Aralık 2026 · Kelime penceresi yeni tasarım (word-popup tm6, auth-guard v29)
- Kullanıcı "profesyonel tasarım" istedi; Design taslağı (https://claude.ai/artifact/5HA9nWghLtxEWZPSVsp2TB) onaylandı ("yap").
- Alttan açılan kart (masaüstünde ortada, 520 px): kelime, "okunuşu: …" (sözlükte IPA yok, Türkçe harfli okunuş var), seviye,
  kök kelime ("run kelimesinden ›", düzensiz fiiller ve çift ünsüz dahil), büyük Dinle. Tutamak kartı büyütür/küçültür.
- Sekmeler: **Anlam** (kelime türüne göre gruplu, [i.]/[f.]/[s.] etiketleri) + ilk örnek · **Örnekler** (tekrarsız, en çok 12,
  anlam süzgeci) · **Telaffuz** (heceler, Dinle/Yavaş/Hızlı, "Söyle, dinleyeyim", ses dalgası aynen) · **Benzer** (eş anlamlılar).
  Alt çubuk: Yavaş · Söyle · Kartlarıma (DHWordStudyList) · Daha fazla (Derin açıklama, Gemini kelime analizi, YouGlish, Google Çeviri, Kelimeyi düzelt).
- Anlam sırası: her anlamın Türkçe kökü (almak→al, koşma→koş) örnek cümle çevirilerinde kelime başında kaç kez geçiyorsa öne
  (running: koşma › çalışma › işletme; take: almak › götürmek › çekmek).
- Tema: sayfa zemini koyuysa `.koyu`. `data-no-vis-guard` (dh-button-guard hayalet kenarlığı), `kk-ui`; `:where(.dh-wp) button`
  ile sayfa düğme stilleri eziliyor. index-app React penceresi için `.wp-box` değişkenleri (word-gemini-addon eş anlamlı çizimi).
- **Kendiliğinden yapay zekâ yok:** `synAI` her açılışta eş anlamlı yoksa `DHProviders.chat` çağırıyordu; Gemini modunda bu
  kopyala-yapıştır kutusunu açıyordu. Artık Benzer sekmesinde "Yapay zekâ ile benzer kelime bul" düğmesi. Çift tıklamada sözlükte
  olmayan kelime de doğrudan AI yerine "Yapay zekâ ile açıkla" çipini gösterir.
- Geri dönüş: localStorage `dh-kelime-pencere`=`eski` → `word-popup-eski.js` (tm5'in kopyası). Yedek dal `claude/yedek-kelimepencere-2026-12-04`.
- Test: qtest/test/pop-yeni.mjs (tekrar/index koyu, dilyolu açık; Gemini kutusu 0, 12 tekrarsız örnek, hata yok), kelimepop.mjs, eski.mjs.

### v696 · 4 Aralık 2026 · Kelime penceresi: Türkçe satır ayıklama
- Canlıda "Hata Defteri" başlığına dokununca "sözlükte yok" kutusu çıktı (Türkçe harf içermeyen Türkçe kelime). Tek dokunuş artık
  yalnız satırdaki kelimelerin en az %60'ı İngilizce sözlükte varsa açar. word-popup tm5, auth-guard v28.

### v695 · 4 Aralık 2026 · Kelime penceresi her ekranda, tek dokunuşla
- Kullanıcı isteği: herhangi bir kelimeye tıklanınca kelime açıklama penceresi, her yerde.
- Önce: `word-popup.js` 65 ekranın 25'inde yüklüydü ve yalnız çift tıklamayla açılıyordu.
- `auth-guard.js` (v27) her korumalı ekrana `word-popup.js?v=tm4` ekler (DOMContentLoaded'da; sayfa kendisi yüklüyorsa eklemez).
- `word-popup.js` v3 `onTek`: İngilizce kelimeye tek dokunuş açar. Açmaz: düğme/bağlantı/form, imleci "pointer" olan
  (dokununca başka iş yapan) yerler, `.no-wordpop`, Türkçe harf (çğıöşü) geçen metin, seçim varken, kelimenin dışına dokununca
  (kelimenin kutusu denetlenir). Sözlükte yoksa yapay zekâ kendiliğinden çağrılmaz: "Yapay zekâ ile açıkla" düğmeli küçük kutu.
  Çift tıklama eskisi gibi. `index-app.html`'de tek dokunuş kapalı (kendi React penceresi var).
- Dil Yolu kontrol noktasında (sınav) `#oynatici.no-wordpop` → pencere açılmaz. oynatici.js v4.
- Test: `qtest/test/kelimepop.mjs` (ders başlığı açmaz, derste İngilizce kelime açar, Türkçe açmaz, Konuşkan ünite adı açar,
  sözlükte olmayan → düğme).

### v694 · 4 Aralık 2026 · Yeni görünüm: kaldığın yer
- "Kaldığın yer" kartı son birim bitmişse aynı seviyede ondan sonraki ilk bitmemiş birime, yoksa seviyedeki ilk bitmemişe geçer
  (canlıda A1 "Be Verb" 9/9 bitmiş göründüğü için "Birimi tekrar et" diyordu). yeni.js v2.

### v693 · 4 Aralık 2026 · Yeni görünüm (deneme): yeni.html
- Kullanıcı isteği: önerilen tek uygulama yapısı, mevcudu bozmadan ayrı sayfada denensin. Ekran envanteri (65 ekran, öneri +
  kullanım) claude.ai'de Sheets: https://claude.ai/artifact/L8y3zKRr72nsVJMU1SXXGg (Karar sütunu boş → öneriler uygulandı).
- `yeni.html` + `yeni/yeni.js` + `yeni/yeni.css`: sekmeler Bugün (kaldığın yer kartı, Deniz'in planı `DHKocDeniz.gunluk`,
  bugün dk / bekleyen tekrar / seviye %), Öğren (Dil Yolu devam + cümle listesi, kelimeler, yazarak üret, öbek fiiller),
  Konuş (Konuşkan + Dil Yolu konuşma pratiği, cümle öğretmeni, telaffuz, sesli çalış, fotoğraflı sohbetler, ders defteri),
  Tekrar (bekleyen sayısıyla tekrar, hata defteri, Dil Yolu dilbilgisi haritası ve cümle bilgisi), Diğer (kalanlar + eski menü +
  "Eski görünüme dön"). Var olan ekranlar açılır, kopyalanmaz; yeni.html hiçbir kayıt yazmaz (Deniz planı önbelleği dışında).
- `dh-gecis.js` v2: sessionStorage `dh-yeni-gorunum`=1 (yeni.html koyar; index.html ya da menu.html açılınca silinir) iken üç
  uygulama çubuğu yerine 5 sekme; ekran→sekme eşlemesi `sekmeOf`. Yeni görünümde Dil Yolu'nun kendi gezinmesi gizli, index/menu
  bağlantıları yeni.html'e döner (`data-eski` taşıyan hariç). Sabit "Menü" düğmesine çarpışma denetimi 8 sn'ye kadar tekrarlanır.
- `index.html`: Dil Yolu kartının üstüne "Yeni görünümü dene" kartı (tek değişiklik).
- Test: `qtest/test/yeni.mjs`, `yeni-kk.mjs`. Yedek: dal `claude/yedek-yenigorunum-2026-12-04`.

### v692 · 4 Aralık 2026 · Ortak 10 cümlelik dersler + uygulamalar arası tamamlama
- Kullanıcı kararı: bir uygulamada biten ders öbürlerinde de "tamamlandı" olmalı; dersler her yerde 10 cümle.
- `data/sentences/dersler.json` (`tools/dersler-uret.py`; dizine modül eklenince yeniden çalıştır): birim cümleleri parça sırasıyla,
  temizKayit kuralı + İngilizce metin tekrarı atılarak 10'ar (sonda <5 kalırsa öncekine) → 146 birim, 890 ders, 8620 cümle.
  Dosyada olmayan birim için `dh-ilerleme.js dersPlani()` dizinden aynı kuralla kurar (kimlik sırası, -V2 aslıyla tek).
- Ders bitişi: defterde birim kaydına `d<no>` (`DHIlerleme.dersBitti`, kalıp türünü de işaretler). Ders ayrıca **bütün cümleleri
  bir yerde çalışılmışsa** (srs/sentence/prog kaydı var: Dil Harita cümle çalışması dahil) bitti sayılır. `ozet()` her birim için
  `dersler[{no, ids, bitti, k}]` ve `dersBitti` verir.
- Dil Yolu: kalıp dersleri = ortak dersler (`<birim>|d|<no>`, "Ders n/N · 10 cümle"). `dersBittiMi` = burada bitti ya da başka yerde
  (kalıp: ortak ders; sohbet/konuşma/kontrol: aynı tür başka uygulamada) → ✓ + "Konuşkan'da yapıldı / Dil Harita'da yapıldı /
  cümleleri çalışıldı". Sıradaki ders bunu sayar. Dilbilgisi ve yazma yalnız Dil Yolu'nda. Koç `?mod=` parça adımı: o parçanın
  cümlelerini içeren dersler (`modlar`). Kullanıcı modülü dersleri de 10'luk.
- Konuşkan: ünite = Kelime modu + Cümle dersi 1…N (aynı 10'luk dersler, `dersCumleleri` parça dosyalarından kimlikle) + Rol yapma.
  Rol yapma ↔ sohbet, kelime ↔ kelime defter türüyle ✓. `?birim=…&ex=sentence` ilk bitmemiş cümle dersini açar.
- Dil Harita cümle çalışması kartı: "Ortak %X · ders a/N ✓".
- Modül testi (Dil Harita) kontrol türünü yalnız %70 ve üstünde (≥8 cevap ya da ekran bitti) işaretler.
- Canlı kontrol: kullanıcının A1-M01 birimindeki 9 dersin hepsi Dil Harita'daki cümle çalışmasından ✓ göründü.
- Test: `qtest/test/ortakders.mjs`.

### v691 · 4 Aralık 2026 · Her ekranda üç uygulama düğmesi (dh-gecis.js)
- `auth-guard.js` (v24) her korumalı sayfaya `dh-gecis.js` ekler: en üstte ince çubuk **Dil Harita · Dil Yolu · Konuşkan**;
  bulunulan uygulama vurgulu. Öbürüne basınca karşılık ekran açılır (tablo dosyanın başında): bağlam = `dh-aktif-birim-v1`
  (son çalışılan birim/modül; Dil Yolu ders/birim açma, Konuşkan alıştırma, Dil Harita `?mod=` ekranları yazar) + ekranın türü
  (kalıp, kelime, konuşma, sohbet, kontrol, tekrar, ilerleme, ana). Bağlam yoksa uygulamanın ana sayfası.
- Gizli: Dil Yolu tam ekran ders (`html.oy-acik`), Konuşkan görüntülü ders (`vd-acik`) ve alıştırma paneli (#panel), odak modu.
- Konuşkan'da çubuk `.app` yüksekliğinden düşülür (`html.dh-gecis-kk`); Dil Yolu'nda yapışkan, başlık altına iner (`--dh-gecis-h`).
  Sabit "Menü" düğmesi çubuğa binerse çubuk kayar, sığmazsa simgeler gizlenir (`.dar`). Kolay kullanım betiği bağlantılara
  48 px yükseklik ve 18 px yazı verdiği için Dil Harita sayfalarında çubuk ~65 px (bilerek bırakıldı: büyük dokunma alanı).
- Dil Yolu yeni adresler: `?modul=<Modüllerim id>`, `?mod=<birim>&tur=kalip|konusma|sohbet|kontrol` (o türdeki ilk dersin balonu açılır).
- Test: `qtest/test/gecis.mjs [mobil]`, `hepsi.mjs` (60 sayfada çubuk var, ilgili sayfa hatası yok).

### v690 · 4 Aralık 2026 · Dil Yolu: Modüllerim ve Videolarım
- `dilyolu.html` artık `dh-modul.js`'i yükler. `veri.js kullaniciModulleri`: konulu modül `kaynakModul`'u bir birime çıkıyorsa
  o birimin içinde (kontrol noktasından önce) "Kendi modülün: <alan>" kalıp dersleri (`<birim>|u|<id>|n`); birime bağlı
  olmayanlar "Modüllerim" (`M:<id>` sözde birim: kalıp + konuşma + kontrol), YouTube modülleri katlanır "Videolarım" (açık/kapalı
  `dh-dilyolu-videolar-acik`). 3'ten az cümlesi olan modül gösterilmez. Kayıtlar `DY.kullaniciKayit` (DHModul.getir + temizKayit).
- Ortak defter: `M:` dersleri `m[<id>]`'ye, birim içi modül dersi hem birime (kalıp) hem modüle yazılır.
- Kullanıcının canlı verisi: 68 video modülü Videolarım'da; konulu modüllerin hepsi birimlerine bağlandı.
- Test: `qtest/test/kulmod.mjs` (sahte üç modül: bağlı, serbest, YouTube).

### v689 · 4 Aralık 2026 · Konuşkan ortak müfredat + birim adresi
- Seviye kursları artık `data/sentences/index.json`'dan kurulur (`kursKur`): her Dil Harita birimi bir ünite (A1 13 · A2 21 · B1 28 ·
  B2 58 · C1 26 = 146). Eskiden 109 ünite vardı (aynı adlı birimler birleşikti, B2'deki yeni birimler yoktu). Dizine eklenen birim
  kendiliğinden gelir. `data.json`'daki eşleşen ünite (ad eşitliği, `unitNameOf`) kelime/rol için kullanılır; cümle modu birimin
  kendi parçalarını açar (`levelUnitParts(L,t,birim)`). Aynı adlı iki birim "(M15)" ekiyle ayrılır.
- Alıştırma anahtarı birim adına bağlı: `B:<birim>|word|sentence|roleplay` (`exKeyU`). Eski `L:B1|3|word` kayıtları bir kez
  (`S.kursGoc`) yeni anahtara kopyalanır ve ortak deftere (`DHIlerleme.toplu`) yazılır; eski anahtarlar silinmez.
- Alıştırma bitince ortak deftere: word→kelime, sentence→kalıp, roleplay/dialogue→sohbet; Modüllerim kursunda `m[<id>]`.
- Ünite başlığında "Ortak ilerleme %X · cümleler · çalışma türleri"; seviye kursu yüzdesi ortak birim yüzdelerinin ortalaması.
- Açılışta seviye Dil Harita profilindeki seviyeye eşitlenir (Konuşkan'da seviye değiştirmek profili DEĞİŞTİRMEZ).
- Yeni adresler: `konuskan.html?birim=<birim>[&ex=word|sentence|roleplay]`, `?modul=<Modüllerim id>`.
- Çalışma türlerine **kelime** eklendi (7 tür).
- Test: `qtest/test/konuskan-ortak.mjs`, `konuskan-ex.mjs`.

### v688 · 4 Aralık 2026 · Ortak ilerleme defteri (dh-ilerleme.js)
- Tek birim anahtarı: Dil Harita modül serisi (`B1-M23 Past Cont.`). Birim yüzdesi her uygulamada aynı:
  **%60 cümle bilgisi** (birimin cümleleri; öğrenildi = 1, görüldü = 0,5; -V2 aslıyla tek; profile.js learned/touched yorumu)
  + **%40 çalışma türleri** (kalıp, dilbilgisi, kelime, konuşma, sohbet, yazma, kontrol; hangi uygulamada yapılırsa yapılsın).
  Farklı uygulamadaki tür, öbür uygulamanın dersini "tamamlandı" yapmaz. Hepsi tam değilse en çok %99.
- Kayıt `dh-ilerleme-v1` {b, m, aktarim}; bulut `mergeIlerleme` (tür başına en yeni t, en iyi s, en büyük n). Eski Dil Yolu kayıtları
  bir kez aktarılır. Geri dönüş: localStorage `dh-ilerleme-mod`=`eski`.
- Dil Harita: `?mod=` ile açılan çalışma ekranında 5 cevap ya da `dh-ekran-bitti` → tür işaretlenir (sayfa→tür tablosu
  `SAYFA_TUR`); cümle çalışması kartlarında "Ortak %X" rozeti (0 ise yok).
- Dil Yolu: birim yüzdesi ve seviye yüzdesi ortak defterden; kartta "Cümleler a/b öğrenildi · Çalışma türleri x/7 · başka yerde: …".
  Kullanıcının canlı verisinde A1 birimleri Dil Harita'daki cümle çalışmasından %30–60 göründü.
- Test: `qtest/test/ilerleme.mjs`, `ilerleme-app.mjs`.

### v687 · 4 Aralık 2026 · Dil Yolu konuşma: tekrar dene + telaffuz renkleri
- Konuştuktan sonra adım kilitlenmiyor: altta "Tekrar dene" + "Devam"; ilerlemeye yalnız en iyi deneme yazılır (Devam'da).
- `DY.telaffuzFarki` (sesli-calis farkBul yöntemi, kısaltma/sayı açma): kelimeler yeşil/kırmızı, kısa not; kırmızı kelimeye dokununca
  0,7 hızda okunur. Tarayıcı tanıması kelime düzeyinde (ses düzeyi değil).
- Resim 6 sn'de gelmezse boş kutu kapanır, sonradan gelirse gösterilir.
- Kullanıcının "resim/video gelmiyor" ekranı v686 öncesi koddandı (hata kaydında 09:49–09:56 "bas"); yeni kodla aynı cümlenin resmi geldi.
- Test: `qtest/test/konus-tel.mjs [mobil]`.

### v686 · 4 Aralık 2026 · Dil Yolu: resimler cümle çalışmasındaki yapıyla
Kullanıcı: "resimler gelmiyor; cümle çalışmada takılmadan geliyor". Ölçüm (kullanıcının Chrome'u, `dh-client-errors-v1`):
dilyolu'da 4 kez yakalanmamış söz hatası "bas" → ux-boost "Bir sorun oluştu" uyarısı. Sebep: NVIDIA anahtarı + Worker kayıtlı olduğu için
`resim()` zincirin başındaki `Promise.reject(new Error("bas"))`'ı yakalanmadan bırakıyordu; ayrıca resimler tek sırada NVIDIA → Pollinations
(30 sn'ye kadar) → Openverse bekliyordu. Yeni yapı `image-addon.js` ile aynı: imgQuery ile Openverse → Commons → Wikipedia, sonuç ortak
önbellekte (`sentence-mode`/kv `img:`+normEn, yoksa "NONE"; buluta gitmez) — cümle çalışmasında bulunan resimler Dil Yolu'nda anında gelir.
Aramalar paralel; yapay zekâ (NVIDIA) yalnız hiç sonuç yoksa ayrı sırada. Bozuk adres → NONE. veri.js v2, oynatici.js v2.
Test: sahte Openverse ile ilk resim 30 ms, yakalanmamış söz hatası yok; sonuçsuz + NVIDIA başarısız: hata yok, resimsiz kart.

### v685 · 4 Aralık 2026 · Dil Yolu: ortak alt menü gizlendi
Canlı sitede `dh-app-shell` (ux-boost üzerinden) kendi alt menüsünü Dil Yolu'nun alt menüsünün üstüne koyuyordu; yerel testte auth-guard
boş olduğu için görünmemişti. `dilyolu.css` v2: `.dh-app-nav` gizli. Not: Dil Yolu açılışta DHProfile seviyesini (kullanıcıda C1) ve
`DHProfile.nextModule()`'ü izler; canlıda C1-M01 Advanced Conditionals açıldı (Deniz planıyla aynı).

### v684 · 4 Aralık 2026 · 🧭 Dil Yolu (dilyolu.html)
Kullanıcı Busuu'yu (Chrome'da kendi hesabı) birlikte inceledi; iki ders yapıldı (B1 Bölüm 17: kelime + dilbilgisi).
Busuu'nun ekran düzenleriyle, Dil Harita renkleri ve kendi müfredatıyla yeni ayrı sayfa. Konuşkan gibi ayrı arayüz,
ama ilerleme Dil Harita ile ORTAK. Yedek dalı: `claude/yedek-dilyolu-2026-12-04`.
- **Dosyalar:** `dilyolu.html`, `dilyolu/veri.js` (DY: müfredat, durum, srs, resim, ses, tanıma, yz), `dilyolu/oynatici.js`
  (alıştırma üreticileri + oynatıcı), `dilyolu/ekranlar.js` (Öğren/Tekrar/Konuş, hedef paneli, sohbet, yazma), `dilyolu/dilyolu.css`.
- **Müfredat:** `data/sentences/index.json` → 146 bölüm (modül adı P1–P4 birleşir). Bölüm dersleri: Dilbilgisi · Kalıplar
  (parça başına 6 tekil cümle; `-V2` kopyaları ve açıklama notlu 101 kayıt elenir/temizlenir, `temizKayit`) · Konuşma pratiği ·
  Deniz ile sohbet (YZ) · Yazma görevi (YZ) · Kontrol noktası (10 soru, %70). Bölüm adları `modul-turkce.js` (`DHModulTurkce` açıldı, v3).
- **Ders döngüsü (Busuu'dan):** kalıp: tanıt (resim, ses 1x/0.75x, yer imi) → D/Y (Türkçe anlam) → zorlaşan hatırlama
  (2 şık → önceki kalıp çeldirici → harf dizme ipuçlu → ipuçsuz → kelime sıralama / hangisi doğru) → eşleştirme; yanlış bilinen
  sonda başka türle bir kez daha. Dilbilgisi: önce örnek (dinle-tamamla, anlam), sonra kural kartı (pattern, aiExplain, Dikkat),
  sonra hangisi doğru + boşluk; iki tur. Her cevapta tam cümle sesli + Türkçesi + tek satır neden (aiExplain / commonMistake).
- **Dilbilgisi çeldiricileri koddan:** `hataFarki` commonMistake'i (yalnız ❌; ✔️ ve " / " alternatifleri atlanır) doğru cümleyle
  hizalar (ortak baş/son, yoksa en ucuz çapa; kesik örnekte tek fark şartı). 9.138 cümlenin 3.258'inde soru çıkıyor. Yapay zekâ yok.
- **Ortak kayıtlar:** cevaplar `dhCevapYay` (kaynak dilyolu), yanlışlar `LearningErrorDB.add` (source dilyolu; sohbet/yazma
  düzeltmeleri de), tekrar kartları `srs:<id>` + `DHFSRS.notla` (hatasız 3, bir hata 2, fazla 1), `dh-mod-visited-v1`,
  `StudyTracker.recordActivity("lesson")`, kontrol geçince / ?mod= parçasının bütün dersleri bitince `dh-ekran-bitti`.
- **dh-olay v5:** `dilyolu.html` sayfa haritasında; `window.dhAktifBeceri()` kancası: Dil Yolu ders türüne göre beceri verir
  (kalıp→kelime, dilbilgisi/kontrol→dilbilgisi, konuşma/sohbet→konusma, yazma→yazma, tekrar→yazma); ders dışında false → süre sayılmaz.
- **Koç:** `dh-koc-modu` v7 ve `dh-koc-deniz` v9 — "Yeni cümleler" ve "Eksik kapat" adımları `dilyolu.html?mod=` açar
  (geri dönüş: localStorage `dh-yeni-ekran` = `index-app`). Dil Yolu ?mod= ile bölümü açar, o parçanın ilk bitmemiş dersine kart gösterir.
- **Tekrar:** Dil bilgisi haritası (14 kategori, durum: FSRS hatırlama ortalaması + son 30 gün hata; pratik/gelişiyor/iyi/öğrenildi/
  henüz öğrenilmedi, halka grafik, "Şimdi pratik yap" en zayıf bölüm) · Cümle bilgisi (3 kova, süzgeç, seviye, yer imi, açılır ayrıntı,
  "Şimdi gözden geçir" en zayıf 8).
- **Hedef paneli:** haftalık dakika halkası (dh-olay etkin süre, bütün ekranlar), günlük hedef, gün tikleri, Sonraki alıştırma,
  Hedefim (varsayılan C1 · 24 Ocak 2028, 10 dk/gün, 60 dk/hafta; düzenlenir), İlerleme sekmesi: seviye yüzdeleri + tahmin
  (14 günden az veri ya da son 4 haftada <5 ders → "henüz erken").
- **Resim:** cihaz IndexedDB `dh-dilyolu`/img → NVIDIA FLUX (`DHProviders.generateImage`, anahtar+Worker varsa) → Pollinations
  (Worker /pollinations ya da doğrudan) → Openverse → resimsiz. Buluta gitmez. Ders açılınca ilk 8 resim önceden istenir.
- **Bulut:** `dh-dilyolu-v1` LS_KEYS'te, `mergeDilYolu` (ders/sohbet/konuşma en yeni t + en iyi skor; kontrol geçti kalır; yazma birleşim
  son 60; yer imi birleşim; hedef/ayar setAt). cloud-sync v57.
- **Bağlantılar:** menü (Öğren grubu başı) ve ana sayfa kartı. sw SHELL'e dilyolu dosyaları eklendi. auth-guard v22.
- **Test (Playwright, qtest/test/dilyolu*.mjs):** masaüstü dilbilgisi dersi, telefon kalıp dersi (6 cümle, 26 adım), sahte YZ ile sohbet +
  yazma (hatalar deftere düştü), konuşma pratiği (mikrofonsuz geç), kontrol noktası (2/10 → geçmedi kartı), ?mod= derin bağlantı,
  koyu tema; index/menu/koc-paneli/konuskan sayfa hatası yok. Gerçek cihazda, gerçek YZ ve gerçek resim üretimiyle denenmedi.
sw `dh-sw-v683` (HAKEM ÇELİŞKİSİ (3 Aralık, kullanıcı: "Gemini açıklama doğru değil diyor ama okey devam et diyor"): gemini-bridge t24 parsers.yesNoTypo karar = İLK KELİME (markdown/"Karar:" atlanır; değilse ilk 200 karakterde ilk geçen karar kelimesi, "yazım hatası/sorunu değil|yok" sayılmaz) — eskiden ilk 400 karakterde "yazım" geçmesi KABUL demekti; DHGeminiCeliski(metin): karar EVET/YAZIM ama açıklamada anlam bozuk/değişmiş/farklı/mantıksız, "yanlış kullanılmış", yanlış bağlaç/zaman/edat, dilbilgisi/yapı hatası (olumsuzlar hariç) → {ok:false, celiski:true, karar}; tekrar.html: res.celiski → sarı "Karar ile açıklama çelişiyor… sen karar ver" + açıklama kutusu, lastSemanticOk=false; __kararlar (render'da sıfırlanır) + kararEkle/catismaYaz: "Anlam doğru mu?" ile ✨ hakem farklı derse "⚖️ İki kontrol farklı karar verdi", Bildim'e hazır denmez; 🤖 red dalında artık lastSemanticOk=false. Testler qtest/test/ayristir.mjs (9 örnek), hakem.mjs (SEN=A çelişki, SEN=B iki kontrol; DHProviders sahte api). NOT (3 Aralık): "koç balonu yazım sürçmesi diyor" sanılan hata GERÇEK DEĞİLDİ — test taklidi LearningErrorDB Proxy'si bilinmeyen her işleve Promise döndürüyordu, isTypoOnly "doğru" sayılıyordu; gerçek isTypoOnly iki cümlede de false, balon "Referanstan farklı bir yapı… Gemini'ye Sor ile doğrula" diyor. Testlerde Proxy artık gerçek LearningErrorDB işlevlerine düşer (setter gerçeği saklar). Kod değişmedi.) · v682 (TEKRAR GELİŞTİRME (3 Aralık; yedek dal `claude/yedek-tekrar-2026-12-03`; kullanıcı kararları: anlam kontrolü YALNIZ kullanıcı basınca, düğme yazılarına (kolay görünüm simge modu) DOKUNMA): sayacGuncelle() üst sayaç + tuğlalar her notta (eskiden üst 0/15 kalıyordu), kart etiketi __gun.yapilan+1 / hedef ("ek tekrar", "ikinci deneme"), tuğlalar yanan=kalan kuralı korundu ama biten soluk yeşil; getDiffHtml iki satır (.fark-satir "Senin cevabın": .diff-yanlis kırmızı dalgalı / "Doğrusu": .diff-eksik sarı), ≤600px etiket üstte; birikme: bekleyen>100 ise "~N günde biter" + "Bugüne +10 ekle" (window.__tekrarEkle: items[__sonrakiIdx..] oturuma eklenir, __gun.hedef artar, yenileme yok); 🚫 tekrarSormaIste: 5 sn sayaç + Geri al, not düğmeleri bu sırada kilitli, #bNever order:99 satır sonunda; anlam düğmesi yazılı "Anlam doğru mu? Yapay zekâya sor" (otomatik değil); coach-bubble t46: plan kutusu bulunduğun sayfanın bitmemiş adımını gösterir, ≥1000px sol altta (panel de). Test qtest/test/tekrar.mjs (LearningErrorDB Proxy taklidi 140 kayıt, W=360; tekrar açılışı ~20 sn).) · v681 (SESDALGA KAYMA + SESSİZLİK (3 Aralık, kullanıcı: "English'e dokununca is not good çalıyor", "konuşulmayan bölümler atılmalı"): kayıt dosyası/grafik kayması artık duvar saatinden değil kaymaBul(buf, agiz) ile (dosya zarfı 10 ms adım × hızlı ses düzeyi korelasyonu, −1..+9 sn, r≥0.4); ttsAudioOffset (olculenHocaKayma) ve YENİ userAudioOffset; getTeacherAudioBuffer/getUserAudioBuffer çözünce ölçer, kayıt bitince hemen çözülür; sessizligiAt([diziler], agiz) baş/son sessizliği (pay 4 örnek) yerinde keser, atılan süre kaymaya eklenir (tarayıcı, Piper, kullanıcı); düet/Sadece sesim/kullanıcı kesiti userAudioOffset kullanır; ayar panelinde coachIdx artık ses kayması eklenmeden; etiketler üst üste binmez. Ölçüm qtest/test/kayma.mjs (GECIK=ms MediaRecorder.start gecikmesi taklidi): gecikme 350 ms'de eski hata 0,32 sn → yeni ≤0,04 sn) · v680 (SESDALGA KELİME SINIRLARI SESTEN (3 Aralık, kullanıcı: "hassas ayar kelimeyi bulmuyor"): öğretmen sınırları kelimeSinirlariniBul(olaylar) = sesAraligi(ttsAgiz) + beklenen yer (hece: heceSay, büyük harf kısaltma harf sayısı; ya da tarayıcı onboundary olayları YALNIZ süreleri hece hesabıyla %25 içinde tutarlıysa, başa kaydırılıp ölçeklenir) + sinirDP (WV 2.2 × ses düzeyi + 0.5·((t−bek)/sig)², en az 2 örnek); kullanıcı: DTW eşlemesi beklenen yer → kullaniciSinirlariniOtur (aynı DP, sig 4). Ölçüm qtest/test/sinir.mjs (SINIR=yok|var|dogru, PIPER=1; gerçek zamanlar qtest/gercek.py/gercek.json; sahteMik: getUserMedia her çağrıda /_pt/ses/<window.__mik>.wav BAŞTAN çalar): eski 3/13 kelime, hata 0,5–0,7 sn → yeni öğretmen 10–12/13 ~0,1 sn, kullanıcı 9–12/13 ~0,13 sn. Hassas ayar paneli: z-index 99990 + html.wt-acik sağ üst düğmeleri/koç resmini gizler, hızlı ses düzeyi + komşu kelime adları çizilir, düğmeler data-ikon, .wt-val açık renk) · v679 (SESDALGA v2 (3 Aralık; yedek dal `claude/yedek-sesdalga-2026-12-03`, eski sayfa `sesdalga-eski.html` sitede duruyor): avatar kareleri üst üste katman (img.src artık değişmez; eskiden her 40 ms yeniden yükleniyordu), ağız ayrı hızlı ölçerle (agizOlcerKur: RMS dB + 4 bant, grafik çözümleyicisi 0.8 yumuşatmayla heceleri yutuyordu) ve agizSurucu ile (göreli eşik + tampon + KARE_EN_AZ 80 ms), kullanıcı avatarı da ses kareleri (a/e/i/o/u/fv/th); Düet/Sadece sesim her ağzı KENDİ sesinin currentTime'ı ile rAF döngüsünde sürer (eskiden öğretmen süresine yeniden örneklenmiş diziden: düet korelasyonu −0,13 → 0,78); kelime sınırları DTW ile kullanıcıya taşınır; Vurgu puanı kelime yüksekliği korelasyonu (cümle alçalması çıkarılır, işlev sözcükleri tepe sayılmaz), öğretmenin vurguladığı kelime sarı; genel puan doğruluk %50 hız %25 vurgu %25, hız ±%15 tam puan; öneriler koşullu + Çalışılacak kelimeler (▶ Öğretmen/▶ Sen); Piper EN modeli indirildiyse öğretmen sesi DHPiper.sentezle (hız 0.9) ile mikrofonsuz, tercih localStorage dh-sesdalga-ogretmen-sesi (piper|tarayici); düğme simgeleri data-ikon ::before (kolay görünüm masaüstünde yalnız simge bırakıyordu); yerlesimAyarla() sağ üst sabit düğmelere ve .dh-avatar'a göre boşluk bırakır; grafikte fark bandı düzeltildi + açıklama + kelime işaretleri; testler qtest/test/avatar.mjs (PIPER=1), goruntu.mjs; sahte mikrofon qtest/konusma48.wav (sherpa-onnx 1.10.46 + Piper northern_english_male)) · v678 (DÜĞMELER YAN YANA (kolay-kullanim.js v32 + css v15): yanYana() yalnız düğmelerden oluşan (32+ harfli düğme yok, nav/menu/.kk-ui değil) ve düğmeleri alt alta duran kutuya data-kk-yan b|f|g koyar; kutunun display'ine DOKUNMAZ (b: çocuklar inline-flex, f: flex-direction row+wrap, çocuk flex 0 1 auto, g: auto-fit sütun); gizli çocuklar :not([hidden]/.hidden/.hid/.d-none/display:none satır içi) ile korunur (dikkat: kontrast boyaması style'a "background-image: none" yazar, [style*=none] kullanma); .kk-dugme padding 7px 10px; tekrar.html: AI/Gemini kontrol düğmesi #score yerine 🔊 satırına (bSay önüne), render() başında eskisi silinir; tarama test qtest/test/yantara.mjs) · v677 (DÜĞMELER KÜÇÜK (kolay-kullanim.js v32 + css v14): düğme ve içindeki yazı büyütülmez, hedef(base,dugme)=min(max(base,13),15) (DUGME_SEC); en küçük dokunma alanı 48→36px; yazılı düğmelere .kk-dugme (padding 7px dikey, min-height 36); simgeli [data-kk-etiket] min 40px, etiket 11px; alt çubuk .kk-alt değişmedi; ölçüm cokbuyuk 360px tekrar: Zor/Bildim 57→37px, yazı 21→15px; test qtest/test/dugme.mjs, dugme2.mjs) · v676 (SOHBET CÜMLELERİ ÇALIŞMA CÜMLESİ DEĞİL: hata kaydı source "chat" ya da source "konuskan" + mode sentence/exam dışı → tekrar.html kart yapmaz (srs: kaydı varsa o da atlanır, sohbetId), coach-bubble t45 interaktif seçim ve error-drill v3 de atlar; hata defterinde durur; practice.html "chat-errors" bilinçli seçim olduğu için dokunulmadı; test qtest/test/sohbethata.mjs (tekrar.html açılışı ~25 sn sürüyor)) · v675 (dh-koc-modu v6 + auth-guard v21: koç modu şeridi ≤560px tek satır (KOÇ MODU hapı + adım metni ellipsis + ⋯ düğmesi .dhk-m; Bunu biliyorum/Adımı bitirdim/Koçtan çık .dhk-dg yalnız .acik iken), kk-ui + data-kk-atla ile kolay görünüm büyütmez; kapalı 50px, açık 90px; test qtest/test/kockucuk.mjs) · v674 (goruntulu v122 + css v57: bitir() özetinde data-k=devam "Sohbete geri dön"/"Derse geri dön" (tam genişlik; Yeni/Kapat altta yarım): st.bitti=false, özet gizli, vd-derste + alt çubuk + saat geri, rec.bitti silinir + vdKaydet(false), geçmiş korunur; test qtest/test/devam.mjs) · v673 (goruntulu v121 + css v56: ayarGozat() — fon seçimi, Kendi tarifim Bul/hap, Arka plan türü, Başka video, Kaydettiklerim seçimi ayarları gizler, sağ üstte .vd-ayar-geri "⚙️ Ayarlara dön" (top safe+96px); dış tıklama kapatıcısı .vd-ayar-geri'yi saymaz) · v672 (konuskan.css v15: ≤760px .ph tek satır (ellipsis, sağda Menü için 120px; html.dh-odak'ta 8px), .pb:has(>.chat) padding 4px, .chat-top nowrap tek satır (ava 30px, model hapı ve "seviyene göre konuşuyor" gizli, #tierQ 78px), .chips tek sıra yatay kaydırma, .compose ince; mesaj alanı 360x740'ta 538px (%73); startChat = Sohbet/Rol yapma/Karakterler/Münazara; test qtest/test/sohbet.mjs) · v671 (KENDİ TARİFİM: goruntulu v120 + css v55; fon "ozel" (FONLAR), .vd-ozel-fon kutusu (data-a=fonTarif + fonTarifBul, .vd-tarifler hapları, .vd-tarif-durum); ayar.fonTarif + ayar.fonTarifler (son 6); fonSorgu(fon) / fonKk(fon,tur) = dh-fon-video-ozel:<tarif küçük harf>; Pexels &locale=tr-TR; Kaydettiklerim {fon:"ozel", tarif, ad: tarif · video n}, seçince ayar.fonTarif geri gelir; k.ad artık esc(); test qtest/test/tarif.mjs (fetch taklidi, route CORS önizlemesinde takılıyor)) · v670 (css v54: telefonda (max-aspect 1/1, ≤760px) derste, gerçek ortam ve sohbet paneli dışında .vd-fon-video/.vd-fon-resim yüksekliği safe+92px+min(58vh,58dvh,125vw) = Deniz kutusunun altı, alt %6 solar, sahne #0b0f14, .vd-isik gizli; test qtest/test/fonalt.mjs) · v669 (MOD TALİMATLARI: goruntulu v119 + css v53; MOD_VARSAYILAN {genel,tr,en} Türkçe metinler (yer tutucular {OGRETMEN}, {UZUNLUK}=UZ.genel/UZ.tr/UZ.enAcik), modTalimat(md) = ayar.modTalimat[md] ya da varsayılan; tarih/saat, namaz/arama/Google araç satırları, persona+seviye başlığı, sahne/görev, öğretmen kuralları, learnerContext otomatik eklenir; Ayarlar'da <details.vd-talimat> mod seçici + textarea + Kaydet/Varsayılana dön; Türkçe asistan: "İngilizce dersi DEĞİL, İngilizceye yönlendirme" kuralı + ETIKET'e "TURKISH ASSISTANT MODE: her parça tr" notu + geçmişte "User:" etiketi (eskiden "Learner:" ve ders kalıbı İngilizceye çekiyordu); test qtest/test/talimat.mjs) · v668 (BOĞAZ ORTAMI: goruntulu v118 + css v52; ORTAM["g-bogaz"] tur:"bogaz", goz {789.5,1202,195}, video [0,1280,1536,1120] = qtest/ortam/bogaz/dalga.py ile kendi ürettiğimiz dalga döngüsü (6 sn, 15 fps; Gemini video kotası dolmuştu), buhar {r:[-70,1480,390,790], op .55} çay bardağında; bogazOlaylari(): vapur 3 şerit (su çizgisi 1360/1490/1650, genişlik 380/560/760, sola/sağa, yansıma + köpük, 28–60 sn), martı 12–28 sn; test kancası .vd-ortam-dis.__olay.vapur(k)/marti(); üretim: Gemini kutuphane-deniz.png → çay bahçesi (bogaz-deniz) → adamı kaldır (bogaz-bos) → dizüstünü kaldır (bogaz-bos2 = plaka); ön plan qtest/ortam/bogaz/yap.py (laptop-genis.png x 270–1245, üst 1740 = kutu altı; çay + simit üstte); vapur.webp Gemini yeşil fon; telefonda .vd-yuz yeri artık --o-l/--o-t/--o-g/--o-h değişkenleri (ortamKur hesaplar); kaplar sahnenin tamamını kaplar (transform-origin = canvas merkezi); .vd-ortam-acik .vd-yuz filter none; ilk açılışta kütüphanedeki kullanıcı bir kez Boğaz'a geçer (dh-bogaz-ilk-v1); OKUL sahnesi taslak: qtest/ortam/okul, Downloads/dh-avatar/ortam/okul, kullanıcı tahtayı yukarı + harita + dizüstü istedi, okul-deniz3 önizlemesi gönderildi, cevap bekliyor) · v667 (goruntulu v117 + css v51: .vd-mod şeridi derste de görünür (.vd-derste .vd-mod küçük, top safe+58px, nowrap; "çalışma" sözcüğü .vd-mod-uzun derste gizli), ders başlarken md.hidden=false (devam kaydında lobide gizleniyordu); radyo ve ayar seçimi bağlı (modUygula); genel modun adı "Türkçe asistan"; önizleme qtest/test/modserit.mjs) · v666 (goruntulu v116: ayar.beklemeden (varsayılan true, ayarlarda "Beklemeden konuşmaya başla") → Piper tamponu yalnız beklemeden===false iken; sayfa açılışından 1,5 sn sonra indirilmiş TR/EN modelleri DHPiper.hazirla ile arka planda belleğe alınır (qtest/test/onyukle.mjs); 28 Kasım ölçüm: 4 çekirdekte üretim ≈1,6x ses süresi, tampon 6–9,5 sn idi, tamponsuz hesap ilk kelime ~4–5 sn + 1–4 sn cümle arası) · v665 (goruntulu v115: piperBekleme her parçanın planlanan başlangıcına PIPER_ARA_PAY=1200 ms ekler (cümle arası ≤1,2 sn duraklama kabul, tampon ~7 sn kısalır; 28 Kasım telefon ölçümü: çok çekirdekle tampon 16,4 sn, üretim ≈2,1x ses süresi); ayar.onay bir kez false (bayrak dh-onay-kapat-v1; her cevaba 3,3 sn ekliyordu)) · v664 (ÇOK ÇEKİRDEKLİ PIPER: sw.js izoleYol/izoleEt — konuskan.html ve konuskan/dh-piper-isci.js yanıtlarına COOP same-origin + COEP credentialless (GitHub Pages başlık veremez); crossOriginIsolated olunca ort numThreads=min(4,çekirdek); yerel ölçüm 2 çekirdek 1,70→1,06 sn (qtest/test/swcoi.mjs, qtest/sunucu2.py 8768 düz/8769 izole/8770 dış köken); YouTube iframe `credentialless`; kapatma konuskan.html?izole=0; ses ölçümü tablosunda çekirdek sayısı; goruntulu v114) · v663 (Piper ses çifti: dh-piper.js v7 VARSAYILAN/UYUMLU = tr_TR-fahrettin-medium + en_GB-northern_english_male-medium (qtest/ses/olc.py: wespeaker kosinüs 0.823, F0 106/119 Hz; dfki+alan-low 0.468), ilk yüklemede bir kez uyumluCift() (bayrak dh-piper-cift-v1), goruntulu v113 ayarlarda data-a=piperCift düğmesi) · v662 (Piper hızı ayrı: ayar.piperHiz (0.8–1.8, varsayılan 1.25), ayarlarda 'Cihaz sesi konuşma hızı'; eskiden DHPiper.sentezle'ye tarayıcı sesinin S.rate'i (0.9) gidiyordu. Araştırma: Piper sesleri tek dilli (espeak fonemleri dil başına); aynı sesle TR+EN için fonem eşleme (aksanlı) ya da Gemini doğal sesleri) · v661 (PENCERE DIŞI: ORTAM.dis=[0,150,280,1260] plaka; .vd-ortam-dis (ark içinde, gövdenin altında) — dal SVG (her zaman, sallanır), kuş sürüsü 18–40 sn, yürüyen silik insan 35–75 sn, yaprak 10–22 sn arayla (setTimeout, document.hidden'da atlar); hepsi multiply + bulanık; çerçeve/kayıt çıtaları/lamba pencere-on.webp ile üstte (elle çizilmiş maske); test kancası .vd-ortam-dis.__olay.kus()/insan()/yaprak(); ORTAM v:7; goruntulu.css v50) · v660 (sahne v4: fincan plakadan, ön plandan ve videodan silindi (Gemini 'fincanı kaldır' → plaka2.png yaması x<680 y>2030, video kareleri de yamandı plaka2.mp4); buhurdan + vazo yeşil fondan (buhurdan-vazo.png), qtest/ortam/sahne4.py <bx balt byuk vx valt vyuk> = 300 2700 760 1310 2960 1560; sıra masa→dizüstü→kâğıt yığını→kitaplar→buhurdan(+gölge)→vazo; masa sol alt koyulaştırıldı; buhar rect [-5.9,167.8,...] buhurdan tepesine; bütün ortam dosyalarına ?v=o.v (6)) · v659 (geniş dizüstü: Gemini'de yeşil fon üstünde ayrı üretildi (laptop-genis.png), qtest/ortam/laptop2.py plaka x 355–1536, y 1715–2480'e yerleştirir (üst kenar = canlı görüntünün bittiği çizgi), sıra eski→dizüstü→çiçek→fincan/kitap; ORTAM v:5; kullanıcı önizlemeyi onayladı) · v658 (telefonda plaka alt kenarı 100dvh-40px (eskiden -170px: kafa üstteki düğmelerin altında kalıyor, altta boşluk vardı); dizüstü artık kaydırılmıyor (nesne_kur.py 1.1 -20 0), kapak çiçeğin arkasına uzanır, çizim sırası eski→dizüstü→çiçek→fincan/kitap; ORTAM v:4) · v657 (ön plan v3: onplan.webp = eski masa/fincan + Gemini'nin eklediği dizüstü (arkası dönük, 1.04 ölçek, 110 px sola), çiçek vazosu (sağ), kitaplar; nesneler yeşil perdeden (kutuphane-yesil2.png) anahtarlandı, qtest/ortam/nesne_kur.py <k> <dx> <fdx>; govde/onplan adreslerine ?v=o.v (3) eklendi — SW önbelleği eski resmi vermesin) · v656 (buhar artık buhar.jpg kare tabakası 16x8=128 kare 180x368, tuvale setInterval 15 fps, plaka bölgesi [2.1,12.8,1021.3,2085]; telefonda buhar videosu donuyordu — muhtemelen kod çözücü sınırı) · v655 (ortam v2: goruntulu v105/css v48 — telefonda (max-aspect-ratio 4/5, sohbet kapalı) .vd-yuz plakaya göre yerleşir: left 16.56vw, top min(0, 100dvh-170px-179.17vw)+51.78vw, genişlik 64.88vw (kamera geride, masa+fincan görünür); buhar.mp4 = ilk Veo videosundan plakayla fark (siyah zemin) ayrı kap .vd-ortam-buhar mix-blend screen, Deniz'in ÖNÜNDE; ışık .vd-ortam-isikkap soft-light (karışım modu kapta, yoksa yalıtılır); gövde katmanı artık kutunun yalnız alt %7'sinde + kutu dışında (yaka/eller canvas'ta kalır)) · v654 (GERÇEK ORTAM: goruntulu.js v104 + css v47, Arka plan listesinde '✨ Kütüphane (gerçek ortam)' = fon 'g-kutuphane'; ORTAM tablosu {yol, W,H plaka pikseli, goz {x,y,d} sahnedeki adamın göz ortası ve göz arası, lamba, pencere, video [x,y,g,y]}; TABAN_GOZ {x:.535,y:.408,d:.2057} taban fotoğrafta; katmanlar: .vd-ortam-dolgu (bulanık) → .vd-ortam-ark (plaka.jpg + plaka.mp4 Veo döngü + pencere/toz/lamba CSS + govde.webp) → canvas → .vd-ortam-on (onplan.webp + soft-light ışık); kaplar canvas offset/transform'unu kopyalar, vdKamera animasyon zamanı canvas'la eşitlenir (250 ms); assets/ortam/kutuphane/; üretim: Gemini'de deniz-gri.png → 'aynı adam kütüphanede' → 'adamı kaldır' (plaka) → Veo dikey 9:16 (buharsız!), video plakada (2,13) 1532x2723; gövde maskesi rembg u2net_human_seg × kutu %70–80 rampa; ön plan elle çokgen; döngü son 36 kare çapraz geçiş; çalışma dosyaları qtest/ortam ve kullanıcının Downloads/dh-avatar/ortam) · v653 (ODAK MODU: dh-odak.js v1, auth-guard v20 her korumalı sayfaya ekler ve localStorage dh-odak-v1="1" ise html.dh-odak + gizleme stilini İLK ÇİZİMDEN önce koyar; gizlenen: .kk-alt/.kk-ust-menu/.kk-bosluk/.dh-primary-nav/.dh-app-nav/.dh-mobile-menu*/atlas süsleri; sol kenarda .dh-odak-tut ⛶ tutamaç → pano: Ana Sayfa / Menü ([data-kk-menu].click()) / Geri / Odak modundan çık; aç/kapat sayfayı yeniler (kk kaydırma düzgün kalsın); yüklü değilse ilk dokunuşta requestFullscreen (her sayfa geçişinde tarayıcı tam ekranı kapanır); kolay-kullanim v30: ODAK'ta çubuk yüksekliği 0, menü 'Görünüm'de data-kk-odak öğesi; teacher tam ekran exitFullscreen'i yalnız kendi açtıysa yapar (__tTamFsBiz); manifest bütün HTML'lere bağlandı, display standalone) · v652 (DERS DEFTERİ BULUTTA: dh-ders-defteri.js v4 → DHCloudSync.defter (cloud-sync v56: loadKoleksiyonSonra where guncel>son) users/{uid}/ders_defteri/{id}; değişiklik 4 sn sonra yazılır (bekleyen dh-defter-bekleyen-v1), açılışta artımlı çekiş (dh-defter-cek-v1), ilk açılışta bütün yerel defterler gönderilir (dh-defter-ilk-v1); SİLME artık var: DHDefter.sil → yerel + {silindi:true} işareti (dh-defter-silinen-v1), öbür cihazlar da siler; aynı cümle yeniden çalışılırsa silinmişlik kalkar; 900 KB üstü bulut kopyasında eski mesajlar kırpılır; DHDefter.sohbet(kim,metin): Deniz serbest sohbeti günlük 'Deniz sohbeti · <tarih>' defteri (tur:sohbet), etkin defteri değiştirmez; ders-defteri.html cloud-sync yükler, 🗑 Sil (confirm), sohbet kartında 'Deniz'le sohbet et'; goruntulu v103: üst çubukta 📒 data-a=defter → ders-defteri.html) · v651 (tam ekranda .explain-actions/.subject-play/.t-deniz gizli; html:not(.t-tam-acik) .t-tam-alt/.t-tam-cik display:none; çıkışta okuma durur + Duraklat gizlenir; fullscreenchange ile tarayıcı tam ekranından çıkınca kapanır) · v650 (öğretmen BEKLET/DEVAM: speakSegmentsSelf içinde _okumaKontrol {beklet: i=cur + cancel, devam: cancel+resume+aynı parçadan step}; speakFromScreen ikinci basış, Duraklat düğmesi ve tam ekran Bekle okumaCevir() kullanır; Android'de pause()/resume() sesi kaybediyordu) · v649 (networkFirst HTML'i fetch(url,{cache:'no-cache'}) ile ister: GitHub Pages max-age=600 yüzünden ?defter=1 gibi adresler eski kalıyordu) · teacher.html TAM EKRAN (⛶ #teacherTamBtn → html.t-tam-acik: sayfanın KENDİSİ tam ekran (üst çubuk, Menü, composer, araçlar gizli; canlı yüz .teacher-hero üstte fixed), altta #tTamAlt Söyle (=#explainListenBtn, yoksa son .qaListen) / Bekle (=dhTtsPauseBtn.onclick) / Dur (session++ + cancel); #tTamCik ✕ çıkar. OKUMA MANTIĞINA DOKUNULMADI (kullanıcı isteği; v647'deki ayrı okuyucu geri alındı). Test: sahte TTS SpeechSynthesis.prototype üzerine kurulmalı (ai-metin/dh-ses prototipi sarar)) · ders-defteri.html (📒 geçmiş: bütün defterler, arama, Öğretmende aç / Deniz'le çalış) · dh-ders-defteri.js v3 (KALICI ARŞİV IndexedDB dh-ders-defteri/defterler, id=kimlik(cumle), SİLME YOK; baslat yeni cümlede _bekliyor: arşivdeki eski kayıt birleştirilmeden arşive yazılmaz (yoksa eski konuşmalar ezilirdi), olay dh-defter-birlesti; listele/ac; etkin defter localStorage dh-ders-defteri-v1 {cumle,tr,aciklama,mesajlar[{kim Sen|Öğretmen|Deniz, metin, yer}]}; DHDefter.baslat/aciklama/ekle/al/konusulabilir(md→sesli satırlar, tablo satırı "Başlık: değer — …")) · teacher.html: .t-composer z-index 900 (eskiden 2147482000 idi, ayar/ses pencerelerinin Kapat düğmesini örtüyordu), pencere açıkken composer gizli, koyu alana dokun/Esc kapatır; başlıkta 📒 Defter; dh-defter-birlesti → eski soru-cevaplar .qa-gecmis ile; BOŞ açılır (excelveri ilk cümle kaldırıldı; boşken .subject hidden), ?defter=1 → defterGoster (açıklama + Öğretmen/Deniz etiketli soru-cevaplar, State.history bağlamı), renderExplanation/askFollowup deftere yazar, .t-tools telefonda ikişerli; başlık .t-ustbar (🎥 Deniz'le çalış #teacherDenizBtn, Ses, Ayar, Anahtar yazılı hap düğmeler; kolay görünüm etiketlemesin diye yazılı), telefonda fotoğraf 92px; her soru-cevapta .qaDeniz (denizeTasi({soru,cevap})); denizeTasi kurallar:getPrompt() de taşır → goruntulu sistem() analiz.kurallar'ı "TEACHER RULES" olarak ekler; FORMAT_KURALI + sistemPrompt() (kullanıcının talimatına EK: ## başlıklar + Markdown tablolar), tablosuz eski IndexedDB açıklaması yeniden üretilir, .dh-tablo stilleri; "🎥 Deniz'le sesli ve görüntülü çalış" (denizeTasi: localStorage dh-deniz-analiz {cumle,tr,src,ozet,t} → konuskan.html?deniz=analiz → konuskan.js startVideo(null,{ustte:true,analiz})); sohbet düzeni (#qaThread soru balonu sağda/cevap kartı solda, .t-composer altta position:fixed, #out padding-bottom 96px, araçlar .t-tools tek satır, askFollowup kutuyu temizler + scrollIntoView; test: Playwright serviceWorkers:"block" + auth-guard/cloud-sync stub, IIFE için route ile window.__t kancası) · cloud-sync.js v56 · auth-guard.js v21 · kolay-kullanim.js v32 · gemini-bridge.js t23 (markdown: tablo desteği .dh-tablo) · konuskan.js v33 (?deniz=analiz; cümle yoksa düz görüntülü ders) · ai-providers.js t41 · auth-guard.js v19 · koc.js v7 · dh-olay.js v4 · youtube-egitim.js v128 · youtube-pratik.js t37 · immersive.js t31 · dh-insights.js v4 · dh-fsrs.js v1 · learning-error-system.js v12 · assets/app.js tm3 · dh-deniz-telegram.js v3 · coach-bubble.js t45 (balonBosYer: balon düğme/seçenek ya da h1-h3/.word/.pron/.qprompt üstündeyse ekranda boş yer arar, yoksa 2,5 sn sonra kapanır) · koc-paneli/konuskan.html: dh-koc-kilavuz v3 · dh-koc-beyin v9 · dh-koc-deniz v8 ·  dh-koc-modu v6 · goruntulu.js v122 (📘 Öğretmen düğmesi HER derste (defter varsa ?defter=1); analiz.defter: defterdeki soru-cevaplar vd-devam-not + st.hist, metniOku() açıklamayı (ya da odak cevabı) KELİMESİ KELİMESİNE okur — yapay zekâ çağrısı yok, parçaların dili dilTahmin; sor() Sen/Deniz mesajlarını deftere yazar; üst çubukta 📘 data-a=ogretmen → teacher.html?defter=1; analiz.kurallar → sistem talimatına öğretmen kuralları; kullanıcı konuşmaya başlayınca (400 ms) HER dinlemede yuz.klip("not"), D.notAldi dinleme başında sıfırlanır (eskiden hiç sıfırlanmıyordu) (5,3 sn, not.webm: klipisle.py not 0.4 50 155); cevap hazırlanırken dusunZ 900 ms: yuz.klip dusun-a (%70, 2,5 sn) / dusun-b (4,1 sn); kullanıcı konuşurken dinlerkenOnay: en fazla 15 sn'de bir %35 olasılıkla yuz.klip("onay") (3,75 sn); JEST listesinde alkis: modele "gerçek başarıda son övgü parçasında" denir; Kaydettiklerim galeri+önizleme; Kaydettiklerim kv dh-fon-kayitli; Arka plan türü ayar.fonTur video|resim|fon; kv dh-fon-resim-<fon>; fon videosu net, Pexels, kv dh-fon-video-<fon>, Başka video) · goruntulu.css v57 (geniş ekranda sağa dayalı) · dh-canli-yuz.js v92 (konuşma başında (i===0) oynayan klip varsa bitmesini bekler (benim.klipBekledi, alkisBitti); tekrarsiz(): son 3 klip tekrar seçilmez; baş hareketi aralığı 9–26 sn; soru cümlesinde %60 one_egil; 140+ harfli cümlede kendiliğinden jest olasılığı düşük; yeni klipler dusun-a/-b, onay (/home/claude/qtest/klipisle.py <mp4> <ad> K A B: lm3 + kamera K takip + rembg + renk + 8/12 uç harman + kenar); dinlerken alkis-az* parçaları kullanıcı isteğiyle listeden ÇIKARILDI (dosyalar duruyor); yaklas.webm: Deniz kameraya eğilip döner (kullanıcının Veo videosu, Downloads/dh-avatar/bekle-veo.mp4), /home/claude/qtest/yaklas.py: her 2. karede face-api noktaları (lm3, bk-NNN), kamera yüzü %60 takip eder, kareler 15–140; sohbetin İLK konuşmasından önce tam oynar (acilisYapildi, sec.acilisKlip=false kapatır) ve konuşma bekler; beklerken listeye yaklas-az1..4 (yaklaşmanın %25/45/70/100ü ileri-geri, 16 fps); beklerken baş hareketlerinin her 3.sü (klip.basSay%3==0) ileri-geri: alkis-az1/2/3/alkis-az (alkışın ilk %6/9/12/15i) ya da sac-az1..4 (el kaldırmanın ilk %6..15i, /tmp/sacfix karelerinden), gidiş+2 bekleme+ters, 16 fps (%20 yavaş), sessiz; alkış ÖNCE: konusAkis sonraki() sıradaki parça alkisMi ise klipOynat("alkis") + alkisBitti() bekler, sonra okur (konuşma başına bir kez, benim.alkisti); alkış sesi: KLIP_SES.alkis el birleşme saniyeleri, alkisSesi() WebAudio gürültü patlaması doğrudan destination'a (çözümleyiciye değil, ağız oynamasın), sec.klipSes=false kapatır, sec.klipSesGuc 0.55; alkış: cümlede jest "alkis" ya da metinde övgü sözcüğü (harika|aferin|bravo|tebrik|mükemmel|süpersin|çok güzel|well done|excellent|great job|perfect) → alkis.webm klibi; alkis.webm Veo geniş kadrajdı: /home/claude/qtest/alkis_zoom.py ile kamera 1.6x geri çekilip dönüyor, uçlar fotoğrafa 8/12 kare harman; sac-duzelt.webm sonu: baş 3,4° eğikti, son 25 karede ECC ile yavaşça düzeltildi; klip.dondur 0,5 sn; sola dönüş bas-sol/-az/-orta.webm hazır, KLIP_SOL=true, sağ/sol sırayla; Veo sol videosu yavaştı: hareketli kısım 24 kareye sıkıştırıldı, ilk 6 harman karesi korunur; vid.py artık landmark anahtarı alır: vid.py sol-0; netlik: canvas ekran çözünürlüğü ≤2x + shader unsharp uK=0.7 sec.keskin; klip video DOMa 4px eklenir, currentTime 1 sn durursa bırak, 2 hatada kapat; klip: readyState beklemeden oynat, bekle 3 sn / oynatma süre+2,5 sn zaman aşımı — telefonda donma; bas-sag tam da %95te kesik: varyant.py <kareler> <önek> 17 24 30; bakış jestleri bakOne/bakAsagi/basYukari/basAsagi; kliplerde kenar_video.py ile beyaz hale temizliği; klip kareleri araclar/avatar/sabitle.py ile yüz ECC sabitleme; klipSonrasi: göz düz, bitişte notr kalır; kare hazır değilse son video karesi korunur) (kaş katsayıları 9/8/7) (bas-sag-az/orta/tam rastgele; klipler tabanla aynı ilk/son kare: araclar/avatar/uc.py mantığı; göz yaması eşikli tek yön) (baş çevirme Deniz 10 sn+ susunca, 12–20 sn arayla sağ/sol sırayla: `bas-sol/bas-sag.webm` klipleri, `api.klip(ad)`) (bakSol/bakSag/bakYukari/gez jestleri) (GORSEL_SURUM 20261127a; `sac-duzelt.webm` klibi dinlerken 40–90 sn arayla, `api.klip()`; face.json `bakis` göz yamaları + `gulme` duygusu) · dh-piper.js v7 · dh-piper-isci.js v3

