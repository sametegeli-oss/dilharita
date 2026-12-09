# Dil Harita — yol haritası ve kararlar

Kullanıcıyla birlikte alınan kararlar ve sıradaki işler. Bir iş bitince "Yapıldı"ya taşı, tarihini yaz.

## Hedef: Deniz merkez koç ("otomatik pilot")
Konuşkan'daki Deniz, programın tek koçu olur: bütün aktiviteleri takip eder, günü planlar,
ekranları kendisi açar, gerektiğinde tekrar ettirir. Kumanda her zaman kullanıcıda kalır.

### İlkeler (24 Kasım kararları)
- Rakamları uygulama hesaplar; Deniz yalnız yorumlar ve önerir (yapay zekâ veri uydurmaz, veri yazmaz).
- Deniz'e ham veri değil kısa bir öğrenci özeti gider (son 7 gün ayrıntılı, 4 hafta haftalık, başlangıçtan aylık).
- Mevcut dağınık koç/plan/ilerleme ekranları birleştirilir; yenisi eklenmez. Eski sayfaları kaldırmadan önce kullanıcıya sor.
- Tahminler dürüst: veri azsa "henüz erken"; kaydı olmayan beceri boş kutu görünür.
- Paneldeki her bilgi bir eylem düğmesiyle biter.

### Veri saklama
| Ne | Süre |
|---|---|
| Ham olaylar (ekran, ne yapıldı) | 30 gün |
| Günlük özet (dakika, beceri dağılımı, doğru/yanlış) | süresiz |
| Haftalık/aylık özet | süresiz |
| Tekrar kartları, seviye testleri, sertifikalar | süresiz |
| Hatalar | çözülene kadar tam; sonra yalnız sayı |
`dh-activity-log-v1` 10 günden 30 güne çıkarılacak; `dh-study-tracker-v1`'de 30 günden eski günlerin olay listesi silinecek.

### 1. aşama envanteri (24 Kasım) — `dh-olay.js`
- **Ortak kayıt:** `dh-olay.js` (auth-guard her korumalı sayfaya ekler). Günlük özet `dh-gun-ozet-v1` (cihaz kovalı, buluta
  senkron, progress belgesinde; birleştirme `cloud-sync.js` → `mergeGunOzet`), ham olaylar IndexedDB `dh-olay` (30 gün, yalnız cihaz).
- **Etkin süre** (görünür + son 90 sn'de dokunma ya da ses/video çalıyor): 35 sayfa beceriye eşli
  (kelime, yazma, dinleme, konuşma, okuma, dilbilgisi). Menü/ilerleme/ayar sayfaları süre saymaz.
- **Cevaplar:** `dhCoachEvaluate` üzerinden → tekrar, pratik, öğren (sesli → konuşma), video pratik (sesli → konuşma),
  kelime öğren, öğretmen, hata defteri. Konuşkan → yazılı/sesli sohbet, telefon görüşmesi, cümle kurma, fotoğraf anlatma,
  görüntülü ders (`dhKonuskanCevap`). Yanlışlarda konu türü `LearningErrorDB.detectTypes` ile (yüklü olduğu sayfalarda).
- **Cevaplar bağlandı (24 Kasım, sw v590, `dhCevapYay`):** akıllı tekrar (kart başına ilk deneme), YouTube eğitim
  (dikte → dinleme, gölgeleme → konuşma, video tekrar/öğrendim, Gemini pekiştirme → yazma), YouTube pratik, İngilizceyi Yaşa
  (her mesaj; düzeltme geldiyse yanlış), sesli çalış, ders (kelime/dilbilgisi/dinleme/konuşma), modül sınavı, seviye testi
  (atlanan sorular sayılmaz), öbek fiil alıştırması, telaffuz stüdyosu (%70).
  Hâlâ yalnız süre: kitaplık (soru yok), senaryolu sohbetler (yapılandırılmış düzeltme yok), öbek fiil listesi.
- **Saklama:** aktivite günlüğü 10 → 30 gün; çalışma sayacında 30 günden eski günlerin olay listesi silinir;
  günlük özette 90 günden eski günler tek kovaya sıkışır (süresiz).

### Aşamalar (sırayla; her aşamadan sonra kullanıcı telefonda dener)
1. **Envanter + saklama kuralları:** hangi ekran neyi kaydediyor, eksikler; tek aktivite kaydı.
2. **Koç beyni + Koçluk Paneli + Deniz'in sabah özeti.**
   **Koç beyni (denizkoç):** Firestore'da kullanıcıya özel tek belge (herkese açık depoya asla girmez). İki bölüm:
   (a) *hesaplanan* — uygulama her gün veriden yeniden hesaplar (seviye, kelime %, beceri süreleri, hata türleri ve seyri,
   tekrar başarısı, amaç/hedef, plan durumu); yapay zekâ yazamaz.
   (b) *Deniz'in notları* — gözlemler, kullanıcının istekleri ve tercihleri, denenen yöntemlerin sonuçları; her notta tarih ve
   kaynak (kullanıcı söyledi / veri / Deniz'in tahmini), boyut sınırı, eski notlar gözden geçirilir.
   `denizkoç.md` bunun Deniz'e verilen kısa okunur hâli; uygulama ve Telegram botu aynı belgeyi okur.
   Panelde "Deniz'in hakkımdaki notları": kullanıcı görür, düzeltir, siler. Haftada bir anlık kopya.
   **Koçluk kılavuzu (herkese aynı, kodda sürümlü):** Deniz'in veriyi nasıl kullanacağı —
   öncelik sırası (unutma riski olan tekrar → kişisel hedefler → amaca göre geride kalan beceri → yeni içerik),
   karar kuralları (ara tekrar, atlama, ara sonrası hafif gün, eğilim için en az 2–4 hafta veri),
   üslup (kısa, rakamla gerekçe, açıklama Türkçe / pratik İngilizce, oran seviyeye göre),
   not yazma kuralları (kaynak etiketi, sınır, hassas konu yazılmaz), yasaklar (rakam uydurmak, hesaplanan bölüme yazmak,
   onaysız hedef, tahmini kullanıcının sözü gibi yazmak), son söz kullanıcıda, haftalık değerlendirme.
   Kullanıcının **koçluk tercihleri** (koç beyninde) kılavuzun varsayılanlarını ezer.
   `denizkoç.md` = kılavuz + koç beyni. Kritik sınırlar (eşikler, sayılar, yazma yasakları, onay) **kodda da** uygulanır.
   Taslak: https://claude.ai/artifact/EAAnb2bp1aFyi3Yfw9ghdc (Neredeyim, Amacım, Nereye gidiyorum, Bu hafta, Gidiş, Güçlü/zayıf).
   Seviye ölçüsü için Oxford kelime listesi (kullanıcının Excel'inden, A1–C1) kullanılabilir.
3. **Koç modu:** Deniz plan adımlarını kendisi açar; her ekran gerçek "bitti" sinyali verir; 5 sn geri sayımlı geçiş
   (Bekle/Atla); üstte farklı renkte "Koç modu · Adım 2/4" şeridi ve ilerleme çubuğu; "Koçtan çık"; menüye girilince koç bekler.
   **Ara tekrar:** başarı < %70 ya da aynı hata türü ≥ 3 → yalnız yanlışlar, biraz sonra, farklı biçimde; adım başına günde en çok 1; eşikler ayarlanabilir.
4. **Kişisel hedefler:** kullanıcı "in/of'ta zayıfım" der → Deniz veriye bakıp ölçülebilir hedef önerir (süre, günlük dk, ölçü);
   en fazla 3 açık hedef; günlük süre sabit, Deniz neyi azalttığını söyler. Günlük istekler de ("yorgunum, kısa tut").
5. **Menülerde üç boyutlu canlı görünüm:** taslak (kullanıcı onayı bekliyor): https://claude.ai/artifact/EAAnb2bp1aFyi3Yfw9ghdc#artboard-Menu3D — katmanlı kartlar, eğimle paralaks, yalnız menülerde; "Canlı görüntü" ayarına bağlı.

### Araştırmadan eklenenler (24 Kasım, kullanıcı onayladı)
- Deniz arar: çalışılmayan günde bildirimle "arar", konuşma sonrası "bu konuşmadan 3 ders".
- Bildiğini atlat: "bunu biliyorum" → 3 soruluk hızlı sınav → geçerse atla.
- Her panel rakamına bir eylem düğmesi.
- Hafıza: Deniz önceki zorlukları hatırlayıp bugüne taşır.
- Düzeltme sıkılığı ayarı: yumuşak / dengeli / sıkı.
- Karışık (interleaved) ve soru biçimli tekrar.
- Kendi hayatından dersler (ör. toplantı provası).
- Ayda bir "öğretmenine götür" özeti. ✅ `ogretmen-ozeti.html` (sw v582)
- Bildiğini atlat ✅ (koç modu v2). Kişisel cümle bankası ✅ `cumle-bankam.html` (sw v583; 13.535 çift, kullanıcıya dosya olarak verildi).
- Tekrar sistemini FSRS'e geçirme ✅ (sw v584, kullanıcı "yap" dedi). Gerçek 620 vadeli kartla ölçüm (hepsi "İyi" denirse sonraki aralık):
  SM-2 → <7 gün 100, 7–30 gün 69, 30–90 gün 193, 90–365 gün 257, 1 yıldan uzun 1;
  FSRS (temkinli) → 12, 113, 111, 374, 10.
  20 kartın eski aralığı 10 yıldan uzun (eski "kolay" çarpanı); dokunulmadı.
- Karışık tekrar ✅ (tekrar.html oturum sırası modül/tür arasında dönüşümlü). Ekran "bitti" sinyalleri ✅ (sw v585).
- Menülerde 3B görünüm: kullanıcı erteledi ("3 boyut menü kalsın").

### Telegram (24 Kasım, kullanıcı istedi)
Deniz'le Telegram'dan yazışma (WhatsApp, Meta'nın 2026 yapay zekâ bot kuralı ve şablon zorunluluğu yüzünden seçilmedi).
Telegram Bot API ücretsiz. Sunucu: projedeki Cloudflare Worker. Kullanıcı @BotFather'dan bot oluşturup anahtarı verecek.
Deniz kendisi yazabilir, sesli mesaj alıp verebilir; konuşmalar koç özetine ve Sohbetlerim'e işlenir.
Önce programın kendi bildirimleriyle "Deniz arar", sonra Telegram.
**Durum (24 Kasım, sw v586):** kod hazır ve yerelde test edildi (worker-deniz.js, dh-deniz-telegram.js, panel bölümü, DENIZ-TELEGRAM.md).
"Deniz arar" Telegram üzerinden yapıldı: FCM/servis hesabı gerekmez. Worker yayında (24 Kasım, kullanıcı "ne gerekiyorsa yap" dedi):
`https://dilharita-deniz.sametegeli.workers.dev`, KV `dilharita-deniz` (id 8ecd7440…), saatlik tetikleyici.
**Canlı (24 Kasım 15:00):** bot @DenizDilharita_bot. Kullanıcı TELEGRAM_TOKEN ve GROQ_KEY'i girdi, webhook kuruldu,
bilgisayardaki Telegram'dan bağlandı. İlk sohbette Deniz uygulamanın gönderdiği bugünkü planı doğru aktardı.
Not: yeni bot Telegram aramasında hemen çıkmıyor; bağlantı linki (t.me/DenizDilharita_bot?start=KOD) kullanılmalı.
Sesli mesaj henüz yok.

### Tek plan (24 Kasım, kullanıcı "1 2 3" dedi) ✅ sw v591–v593
1. Deniz eski koçun müfredat hesabını öğrendi: "Yeni cümleler: <modül>" ve "Eksik kapat: <alt seviye modülü>" adımları.
   Kılavuzun öncelik sırasında yeni içerik ve telafi var. Denetim: sıradaki modül varsa ve günlük 25 cümle dolmadıysa
   planda yeni öğrenme olmalı. Gerçek veride: Advanced Conditionals P4 ve A1 Possessives P1 (34 hata).
2. Ana sayfa Deniz'in planını gösteriyor; eski koç ikinci yapay zekâ planını yapmıyor (günde 1 çağrı az).
3. Plan kutusu, menü özeti, tekrar/sohbet/PDF/modül bitirme Deniz planını görüyor (köprü kaydı).
   Ölü dosyalar kaldırıldı.

## Diğer açık konular
- **9 Aralık — Müfredat yenilendi ve düzeltildi (v724–v737):** Gemini iş tanımına göre 110 birime geçirdi; Claude denetleyip düzeltti
  (IPA, B2 durum birimleri B2 düzeyinde, seviye altı kısa cümleler, resim aramaları, kopya açıklamalar, hata örnekleri, iş jargonu).
  Açık: C1 kısa cümleler (194), boş hata örnekleri (391), A1 kısa açıklamalar (265); gerçek cihaz/gerçek resim araması denenmedi.
- **9 Aralık — Dil Sahne (v722):** EWA incelemesinden dördüncü uygulama (`dilsahne.html`): yol haritası, dersler, okuma, 4 oyun, senaryo kataloğu, Kelimelerim, profil/seri/kalkan/rozet; A1-M00 Günlük ifadeler (120 cümle). Gerçek cihazda, gerçek YZ/resimle denenmedi; geri bildirim bekleniyor. A1/A2 boş kullanım açıklamaları v723'te yazıldı (751); B1–C1'de ~4.000 boş açıklama kaldı (Dil Sahne'de YZ düğmesi).
- **4 Aralık gece — Modül içerik denetimi (rapor, değişiklik yok):** https://claude.ai/artifact/JJRt7UyBa3tW7Ri5d7DuDE . 9138 cümle; 519 cümlelik örneklemde %6 açık hata (kısa şablon modüllerde %9,5). 77 cümle tek tek düzeltmeyle listelendi; yapısal sorunlar: yanlış birim adlı küçük parçalar (B2-M12 22 parçaya bölünmüş), çakışan modül numaraları, 674 yinelenen cümle, 273 iş/kişisel cümle (depo herkese açık). Düzeltme için kullanıcı onayı bekleniyor; denetim betikleri qtest/denetim/.
- **4 Aralık gece — Cümle düzeltmesi yapıldı (v698):** kullanıcı "hepsini düzelt" dedi; 2.361 kayıt düzeltildi, kişisel içerik genelleştirildi, küçük yanlış parçalar birleştirildi (B2-M12 Collocations), ilerleme takma adla aktarılıyor. Açık: aynı numaralı iki konu (B1-M08, B2-M04/05/08/10, B1-M13/14/18) yeniden numaralanmadı; 674 yinelenen cümlenin bir kısmı hâlâ duruyor (derslerde tekrar süzülüyor). Gerçek cihaz geri bildirimi bekleniyor.
- **4 Aralık gece — Öğretmene sor her uygulamada (v699):** Dil Yolu ve Konuşkan'a düğme; öğretmen açıklaması ders defterinden üç uygulamada ortak. Açık: Konuşkan içindeki çerçeve gerçek cihazda (SW izole başlığıyla) denenmeli.
- **8 Aralık (v719):** "Yeni görünümü dene" ana sayfa kartı kullanıcı isteğiyle kaldırıldı (yeni.html denemesi rafta); senkron rozeti telefonda gizlenir.
- **7 Aralık — Bölüm yüzdesi tiklerden (v715):** kullanıcı kararı: tikler bitince bölüm %100; cümle tekrarı ayrı gösterge (Dil Yolu kartında mor çubuk). Kelime türü bölüm için zorunlu değil. Açık soru: Dil Yolu'na "Kelimeler" adımı eklensin mi (önerildi, karar bekliyor).
- **7 Aralık — Not defterim her yerde (v714):** üç uygulamada ortak not defteri (dh-not-defteri.js); çubukta not düğmesi, derste soldaki ince sekme, menü bağlantıları; o anki cümle nota bağlanır. Gerçek cihaz geri bildirimi bekleniyor (sekme telefonda bir şeyi örtüyor mu, Dil Harita'da çubuk yerine sekme yeterince görünür mü).
- **6 Aralık — Öğretmen sayfası düğmeleri (v713):** sade, çizgi simgeli, gruplu liste; kırık öğretmen resmi düzeldi. Gerçek cihaz geri bildirimi bekleniyor. Açık öneri: aynı sade düğme dili diğer ekranlara (üç uygulama çubuğu, Menü düğmesi) yayılabilir.
- **5 Aralık — Modül sabit (v708):** üç uygulama arasında geçişte açık modül korunur (kullanıcı kararı: seviyeden bağımsız). Gerçek cihaz geri bildirimi bekleniyor.
- **5 Aralık — Modül listesi akordeon (v705):** Cümle Çalış listesi seviye → konu → parça. Açık: kullanıcı "harita" derken İlerleme haritası sayfasını (harita.html) da kastettiyse orası da yapılacak; telefonda geri bildirim bekleniyor.
- **5 Aralık — v703/v704:** Konuşkan Öğren her zaman seviyenin kursu; Dil Harita Cümle Çalış listesi seviyenle başlar, farklı seviyedeki modülde şerit. Açık: profil B2 nereden geldi; "Eksik kapat" (alt seviye) adımı kalıyor (kullanıcı kararı 5 Aralık: "Böyle kalsın").
- **5 Aralık — Seviye her ekranda (v702):** üç uygulama çubuğunda "Seviye B1" rozeti (dokununca seviye seçilir); Konuşkan başka seviyedeki birimi açınca seviyeyi değiştirmiyor; Dil Yolu göz atılan seviyeyi "Seviyen"den ayırıyor. Gerçek cihaz geri bildirimi bekleniyor (rozet telefonda başlıklarla çakışıyor mu).
- **5 Aralık — Tek seviye (v701):** üç uygulama aynı seviye; sıradaki modül seviyenin üstüne çıkmaz. Açık: seviye bitince "seviyeni yükselt" önerisi yok (kendi seviyesinin başına döner); Dil Harita'nın modül listesi bilerek göz atmaya açık.
- **4 Aralık akşam — Kelime penceresi yeni tasarım (v697):** sekmeli kart, açık/koyu, AI kendiliğinden çağrılmaz. Telefonda geri bildirim bekleniyor
  (yazılar büyük mü, sekmeler anlaşılır mı). Beğenmezse `dh-kelime-pencere`=`eski`.
- **4 Aralık akşam — Yeni görünüm denemesi (v693, `yeni.html`):** kullanıcı "mevcudu bozmadan yeni sayfada yap, beğenirsek devam"
  dedi. Beğenirse sıradaki adımlar: (1) ana sayfa açılışı yeni görünüm olsun (eski ana sayfa "Eski görünüm"de kalsın),
  (2) envanterdeki "şuna kat" önerileri (7 ilerleme ekranı → tek, fotoğraflı sohbet alt sayfaları menüden, ders.html/modul-testi →
  Dil Yolu), (3) "menüden kaldır" önerileri. Hiçbir ekran silinmeyecek. Envanter: https://claude.ai/artifact/L8y3zKRr72nsVJMU1SXXGg
- **3 Aralık'tan kalan, kullanıcıdan cevap/geri bildirim bekleyenler:**
  - sesdalga: v681 (kayma + sessizlik atma) gerçek cihazda denenmedi; "kelime yanlış çalıyor" yeniden gelirse cümleyi ve duyulanı iste.
  - sesdalga: Piper öğretmen sesi yalnız Konuşkan'da İngilizce model indirildiyse devreye giriyor; kullanıcı hiç denemedi.
  - tekrar: masaüstünde kolay görünüm düğmeleri yalnız simge yapıyor (Bildim ✓ → ✓); kullanıcı "düğme yazılarını düzeltme" dedi, dokunma.
  - tekrar: hakem düzeltmesi (v683) gerçek Gemini cevabıyla doğrulanmadı.
- **4 Aralık öğleden sonra — üç uygulama birleşti (v687–v691), kullanıcı deneyecek:** Dil Yolu konuşmada "Tekrar dene" ve
  kelime renkleri; ortak ilerleme defteri (birim yüzdesi her yerde aynı: %60 cümle bilgisi + %40 çalışma türleri); Konuşkan seviye
  kursları 146 birimle ortak müfredattan; Modüllerim Dil Yolu'nda (Videolarım katlanır); her ekranda Dil Harita · Dil Yolu ·
  Konuşkan düğmeleri. Gerçek cihazda bakılacaklar: çubuğun telefonda başlıklarla çakışıp çakışmadığı, Konuşkan'ın eski ilerlemesinin
  yeni ünitelere doğru taşınıp taşınmadığı (ilk açılışta `S.kursGoc`), karşılık ekranların doğru açılması. Kullanıcı kararları:
  farklı türler öbür uygulamanın dersini "tamamlandı" yapmaz; ders sırasında düğmeler gizli; YouTube modülleri Videolarım'da;
  Konuşkan seviyesi açılışta profil seviyesine eşitlenir. Geri dönüş: `dh-ilerleme-mod`=`eski`.
  **v692 (kullanıcı kararı, önceki "tamamlandı yapmaz" kararını değiştirdi):** dersler her yerde 10 cümle; bir yerde biten ders,
  sohbet/rol yapma, konuşma, kontrol testi öbür uygulamalarda da ✓ ("Konuşkan'da yapıldı" gibi etiketle). 28 birimde 20'den az
  cümle var (B2 "Real life: Decision" gibi 1 cümlelik birimler) — kullanıcıya söylendi, istenirse ayrıca bakılacak.
- **4 Aralık Dil Yolu — kullanıcı telefonda deneyecek:** ilk açılış, bir kalıp dersi, resimlerin gelip gelmediği (NVIDIA anahtarı/Worker
  kayıtlı mı?), konuşma pratiğinde mikrofon, sohbet/yazma (gerçek YZ). Geri bildirime göre: Busuu'daki "ısınma" ve seri kalkanı
  istenirse eklenebilir; lig/yıldız/topluluk bilerek yapılmadı. Eski cümle modu (index-app) ve ders.html şimdilik duruyor; Dil Yolu
  yerleşince hangisinin kalkacağını kullanıcı söyleyecek (24 Kasım "yenisi eklenmez" ilkesi).
- **Daha önceden bekleyen:** Konuşkan OKUL sahnesi taslağı — kullanıcı tahtayı yukarı + harita + dizüstü istedi, okul-deniz3 önizlemesi
  gönderildi, cevap bekleniyor (ayrıntı SURUMLER.md v668 notunda; çalışma dosyaları qtest/ortam/okul silinmiş olabilir, kullanıcıda
  Downloads/dh-avatar/ortam/okul).
- Aynı dosyanın sayfalarda farklı sürümle yüklendiği yerler var (ör. sentences-loader.js 1/20, ux-boost.js 1/2, profile.js 1/2);
  zararsız olabilir ama eski önbellek riski — SURUMLER.md tablosunda parantezli olanlar. Kullanıcıya sorulmadan dokunulmadı.
- Kullanıcının Excel dosyası: Oxford kelime listesi ve konu tabloları eklenebilir; kişisel cümle bankası yapıldı
  (açık depoya değil, "dosyadan içe aktar" ile cihaza ve hesaba). Telifli içerik (Headway, çeviri kılavuzu, podcast dökümleri) eklenmez.
- Piper sayacı iyileştirmeleri, karma ses (İngilizce tarayıcı sesi / Türkçe Piper), barge-in, kadın avatar,
  hassas tanıma ve onay ekranını kapatma önerisi (cevap bekliyor), "&quot;" çözümleme önerisi.

## Model testi (24 Kasım, 10 senaryo, kullanıcının anahtarlarıyla)
- **Groq gpt-oss-120b:** ~1 sn; 10'da 5 ilk denetimden geçti. Hatalar: ekran yerine beceri adı (düzeltildi: eş anlamlı
  çevirisi + istekte kimlik listesi), bir uydurma sayı, ve **rakamı yanlış beceriye bağlama** ("dinleme 0 dk", 0 konuşmanındı) →
  olgu listesi + rakam-kelime eşleşme denetimi eklendi (yerel testte yakalıyor).
- **Gemini 3.6 Flash:** test sırasında günlük ücretsiz kota dolu (429), ölçülemedi. **Cerebras:** 402 ücretsiz hak bitmiş.
- **NVIDIA Nemotron 3 Super:** 90 sn'de cevap yok → günlük plan için uygun değil. OpenRouter ücretsiz: ölçülmedi.
- **Canlı veride (24 Kasım 10:33):** Groq ~1 sn, denetimden geçti. Sıra artık Groq → Gemini → Cerebras → NVIDIA; kotası dolan /
  cevap vermeyen model 6 sa atlanır; panel model beklerken kural planını hemen gösterir. Haftalık veri 60 dk altındayken beceri
  oranları modele verilmez ("konuşmayı %100 tamamladın" hatası). Kota sıfırlanınca Gemini yeniden ölçülecek.

### 2. aşamada kalanlar
- Eski 6 ilerleme sayfasının (rapor, ilerleme, aktivite, harita, günlük takip, öğrenme yolu) kaldırılıp kaldırılmayacağı:
  kullanıcıya sorulacak. Şimdilik üstlerinde panel bağlantısı var.
- (Gemini 11:02'de ölçüldü: gerçek veride 10 sn'de denetimi geçti, ikinci denemede 15 sn'yi aştı; Groq 1,1 sn ve iki denemede de geçti → Groq önce kalıyor.)

## Yapıldı
- 4 Aralık (öğleden sonra): **Üç uygulama birleşti** (sw v687–v691): Dil Yolu telaffuz renkleri + tekrar dene; `dh-ilerleme.js` ortak
  ilerleme defteri; Konuşkan ortak müfredat + `?birim=`; Dil Yolu'nda Modüllerim/Videolarım; `dh-gecis.js` üç uygulama düğmesi.
  Yedek: dal `claude/yedek-birlesik-2026-12-04`. Ayrıntı SURUMLER.md v687–v691.
- 4 Aralık: 🧭 **Dil Yolu** (`dilyolu.html`, sw v684) — Busuu incelemesi (iki ders yapıldı) + önceki öneriler birleşti: bölüm bölüm kısa
  dersler (kalıp / dilbilgisi önce örnek / konuşma / Deniz ile sohbet / yazma / kontrol noktası), dil bilgisi haritası, cümle bilgisi
  (3 kova), haftalık hedef halkası + hedef tarih, resim zinciri (NVIDIA → Pollinations → Openverse). İlerleme Dil Harita ile ortak
  (srs/FSRS, dh-olay, hata defteri, koç). Deniz'in "Yeni cümleler"/"Eksik kapat" adımları artık Dil Yolu'nu açıyor. Ayrıntı SURUMLER.md v684.
- 3 Aralık: tekrar hakemi — karar ilk kelimeden; karar ile açıklama ya da iki kontrol çelişince kabul edilmiyor, karar kullanıcıda (sw v683, gemini-bridge t24).
- 3 Aralık: tekrar.html — tek sayaç, iki satırlı fark, 🚫 için 5 sn geri al, birikme önerisi (+10), yazılı anlam düğmesi, plan kutusu bulunduğun adımı gösterir (sw v682, coach-bubble t46).
- 3 Aralık: sesdalga — kayıt kayması sesten ölçülüyor, sessiz baş/son atılıyor (sw v681); kelime sınırları sesten, hassas ayar paneli (sw v680);
  avatar katmanları + hızlı ağız ölçer, düet senkronu, DTW hizalama, kelime vurgusu, Piper öğretmen sesi, ekran düzeltmeleri (sw v679).
- 24 Kasım: "Öğretmenine götür" aylık özeti (`ogretmen-ozeti.html`, panelden): son 30 gün, beceriler, en sık 5 hata türü ve
  örnekleri, birlikte çalışılacak 3 konu, kişisel hedefler; Yazdır / PDF (A4) (sw v582).
- 24 Kasım: Koç modunda "Bunu biliyorum": adımın konusundan 3 soruluk yoklama (yapay zekâ üretir, kod denetler), 3/3 ise adım atlanır ve not düşülür (sw v581).
- 24 Kasım 11:02: Firestore'da 3.318 öksüz video parçası silindi (kullanıcı onayıyla; 65 ana kayıt + 85 parça kaldı, eksik yok).
  Not: REST `batchWrite` güvenlik kurallarında reddedildi, `commit` çalıştı; büyük belgelerde grup 50.
- 24 Kasım: 4. aşama çekirdeği — kişisel hedefler (panelde "Senin isteklerin": istek → Deniz ölçülebilir hedef önerir →
  kullanıcı onaylar; en çok 3; gerekçedeki rakam veriyle uyuşmazsa koddan kurulur; planda öncelik 2; ilerleme: gün ve hata
  başta/şimdi), bugüne özel istek (15/45 dk, plan yeniden), düzeltme sıkılığı Konuşkan'da uygulanıyor (sw v579).
- 24 Kasım: 3. aşama çekirdeği — koç modu (`dh-koc-modu.js`): panel/Konuşkan'dan başlar, adım ekranını açar, lacivert şerit +
  ilerleme çubukları, adım süresi %80 dolunca ya da "Adımı bitirdim" ile 5 sn geri sayımlı geçiş (Bekle/Atla/Şimdi aç, Türkçe
  sesli), ara tekrar (≥5 cevapta başarı <%70 ya da aynı konuda 3+ yanlış → bir adım sonra hata defteri 5 dk, ekran başına günde 1),
  plan dışı sayfada "beklemede", Koçtan çık, alt menü lacivert (sw v578). Kalan: ekran bazlı gerçek "bitti" sinyalleri.
- 24 Kasım: Haftalık değerlendirme (kod üretir, haftada tek "veri" notu); eski ilerleme sayfalarına panel bağlantısı (sw v577).
- 24 Kasım: Konuşkan koç beynini okuyor (`kisaBaglam`: düzeltme sıkılığı, zayıf konular, notlar), ana sayfada Deniz'in
  bugünkü planı, oturum sonunda aynı hata türü 3+ ise konu başına tek "veri" notu (sw v576).
- 24 Kasım: 2. aşama çekirdeği — koç beyni, kılavuz, Deniz günlük plan + olgu denetimi, Koçluk Paneli (menüde), sw v569.
- 24 Kasım: 1. aşama — tek aktivite kaydı (`dh-olay.js`), saklama kuralları (sw v567).
- 24 Kasım: Oturum her sabah düşüyordu → Browser key'e Token Service API eklendi.
- 24 Kasım: Senkron okuma kotasını bitiriyordu → video kayıtları artımlı okunuyor, eski parçaların silinmesi bekleniyor (sw v566).
- 23 Kasım: Piper tamponlu okuma, Android tarayıcı sesi perde/hız 1, görüntülü ders tahtası, düzeltme gösterimi, canlı görüntü.
