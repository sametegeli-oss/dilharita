# Dil Harita — Claude için proje rehberi

Bu dosya her oturumun başında kendiliğinden okunur. Kalıcı kurallar, çalışma düzeni ve
projenin şu anki durumu buradadır. Yol haritası ve kararlar: `YOL-HARITASI.md`. Ayrıntılı sürüm notları: `SURUMLER.md`.
Her oturumun sonunda güncel tut: sürüm notu → SURUMLER.md (en üste), yapılanlar/açık konular → YOL-HARITASI.md,
CLAUDE.md'de yalnız kısa özet. **Bu dosyayı kısa tut** (her mesajda okunuyor; uzun ayrıntı SURUMLER.md'ye).

## Kullanıcıyla çalışma kuralları
- **Her zaman Türkçe cevap ver.**
- claude.ai'deki "Konuşkan · Claude" artifact'ını silme.
- Kullanıcının parolasını asla girme.
- Kullanıcı verisini silmek, bulut/hesap ayarı değiştirmek gibi işlemlerden önce açık onay al.
- Kullanıcının kendi uygulama ayarlarını (ör. perde/hız, cevap uzunluğu) değiştiren işleri önce sor; "yap" deyince yap.
- Kullanıcı telefondan çalışıyor (Android 10, Chrome) ve ekran görüntüsü ya da ölçüm tablosu yapıştırıyor.
  Tahmin yerine ölçüme dayan. Bir değişiklik durumu kötüleştirirse hemen geri al.
- Kullanıcının bilgisayarında Claude in Chrome çalışıyor; gerçek ortamı oradan incele.
  Orada "Eller serbest" açık: dersi açarsan mikrofon dinler. İş bitince dersi ve sekmeyi kapat.
  Oradaki işlemler gerçek yapay zekâ anahtarlarını ve gerçek Firestore kotasını harcar.

- **Önce tespit + plan, onaydan sonra iş.** "İncele" denince değişiklik yapma; bulguları ve planı sun, "yap/hepsini yap" bekle.
  Kullanıcı planın bir kısmını reddedebilir (3 Aralık: "anlam kontrolü kullanıcı isterse", "düğme yazılarını düzeltme").
- **Büyük değişiklikten önce yedek al:** `git push origin HEAD:refs/heads/claude/yedek-<sayfa>-<tarih>` (bu oturumda yalnız
  `claude/` önekli dallara push izinli; başka dal/etiket 403 verir). Gerekirse eski sayfanın kopyası (`<sayfa>-eski.html`).
- **Bulguyu söylemeden önce gerçek kodla doğrula.** 3 Aralık'ta test taklidinin yan etkisini (Proxy bilinmeyen işleve Promise
  döndürüyordu) "sitede hata" diye bildirdim, yanlıştı. Taklitler bilinmeyen işlevde gerçeğe düşmeli; şüphede gerçek işlevi ayrıca çağır.

## Yeni sohbette önce oku — son oturumlar
- **9 Aralık: v724–v737 Müfredat:** Gemini 110 birime geçirdi (v724–v729); Claude düzeltti: IPA Amerikan (v730), B2 durum birimleri ve seviye altı cümleler yeniden (v731–v734), resim aramaları (v735), kopya açıklamalar (v736), hata örnekleri + iş jargonu (v737). Araçlar qtest/duz/ (uygula.py, ipa.py, hataur.py). Ayrıntı SURUMLER v724–v737.
- **9 Aralık: v722 Dil Sahne:** dördüncü uygulama `dilsahne.html` + `dilsahne/` (DS; veri DY). EWA düzeni, Dil Harita içeriği; kayıt `dh-dilsahne-v1` (mergeDilSahne). Yol/ders/okuma/oyun/konuş(`konuskan.html?rol=ozel`, `dh-ds-rol`)/profil/Kelimelerim (=dh-word-study-list-v1). A1-M00 Everyday Phrases eklendi (dizine modül eklerken `tools/dersler-uret.py` + examples/img-queries). Ayrıntı SURUMLER v722. Yedek: dal `claude/yedek-dilsahne-2026-12-09`. **v723:** A1/A2 boş 751 aiExplain elle dolduruldu (B1–C1 ~4.000 boş; Dil Sahne YZ düğmesiyle).
- **8 Aralık: v720–v721 Resim:** dh-resim-ara v3: GÜÇLÜ kelimeler (asıl nesne; `ZAYIF` new/holding/woman… sayılmaz) eşleşmeli (≤2 hepsi, 3+ %60); kök -s/-ing/-ed; iphone/nikon vb. çekim etiketleri yok sayılır; önbellek `img:v4:` (data: resimler eski öneklerden korunur).
- **8 Aralık: v719:** ana sayfada "Yeni görünümü dene" kartı kaldırıldı (yeni.html duruyor); senkron rozeti `#dhSyncBadge` telefonda 4 sn görünüp gizlenir, dokunmayı engellemez (cloud-sync 59).
- **7 Aralık: v718:** Konuşkan Öğren üniteleri açılır kapanır (`KK_ACIK`, `.kk-unite`); açık: sıradaki/ilk bitmemiş/hedef ünite.
- **7 Aralık: v717:** Konuşkan alıştırma bitince "Sıradaki … Devam edelim mi?" (+Devam et); listeye dönünce sıradaki alıştırmaya kayar ve vurgular (`KK_ODAK`, `kkSiradaki`).
- **7 Aralık: v716:** Konuşkan sol menüsündeki seviye listesi (`#sideLv`) kaldırıldı (kullanıcı isteği); seviye ana sayfada ve üst çubuk rozetinde.
- **7 Aralık: v715 Bölüm yüzdesi:** `DHIlerleme` `yuzde` = biten adımlar (ortak dersler + gramer/konuşma/sohbet/yazma/kontrol; kelime zorunlu değil), `tekrar` = cümle tekrarı ayrı (kullanıcı kararı). Dil Yolu `DY.birimYuzde` = tikler (`DY.adimBitti`). Yedek: dal `claude/yedek-bolum-yuzde-2026-12-07`.
- **7 Aralık: v714 Not defterim:** not defteri üç uygulamada ortak `dh-not-defteri.js` (DHNotDefteri; kayıt Konuşkan'ınkiyle aynı, Shadow DOM + popover); `dh-gecis.js` çubukta not düğmesi, derste/sığmayınca soldaki ince sekme; `[data-not-defteri]` bağlantıları. Yedek: dal `claude/yedek-notdefteri-2026-12-07`.
- **6 Aralık: v713 Öğretmen düğmeleri:** teacher.html düğmeleri sade (çizgi simgeler `tIc`, gruplu "Diğer işlemler" listesi, tek Deniz kartı); kolay kullanım `data-kk-atla` + `data-kk-yazili-kalsin` ile atlanır. avatar-blink-sync v3: blink.webp yoksa resim kırık kalmaz. Yedek: dal `claude/yedek-ogretmen-2026-12-06`.
- **5 Aralık: v712 Konu:** B2/C1'de 1.014 kayıt bilgisayar/şirket ve tekrar cümlelerinden genel konulara (aynı dilbilgisi). Kural: yeni cümle üretirken konuları çeşitlendir; bilişim/iş yalnız iş modüllerinde. Betikler qtest/konu/.
- **5 Aralık: v711 Seviye:** 382 cümle seviyesine uygun hâle getirildi (A1 280, A2 44, B1 58; B2/C1 dokunulmadı); YZ sohbetleri ayrıntılı seviye rehberiyle (Dil Yolu, Konuşkan, chat-core, immersive); Dil Yolu sohbetinde TR çeviri düğmesi. Betikler qtest/seviye/. Yedek: dal `claude/yedek-seviye-cumle-2026-12-05`.
- **5 Aralık: v710 Noktalama:** YZ sohbet/yazma değerlendirmelerinde noktalama ve büyük harf ASLA hata değil (kullanıcı kuralı, bütün menüler). Yeni bir YZ değerlendirmesi yazarken istemde söyle ve yalnız biçim farkı olan düzeltmeyi kodda da at.
- **5 Aralık: v709 Resimler:** Dil Yolu + Cümle Çalış resim araması `dh-resim-ara.js` (ilk sonuç değil, başlık/etiket eşleşmesi; kitap gravürleri elenir), önbellek `img:v2:` (v720: v3, daha seçici). Gerçek API ile denenmedi; geri bildirim bekleniyor. Yedek: dal `claude/yedek-resim-2026-12-05`.
- **5 Aralık: v708 Modül sabit:** üç uygulama düğmesi açık modülü taşır (seviyeden bağımsız; Modüllerim dahil; Dil Harita'ya aynı parça, `dh-son-parca-v1`). v703'ün "başka seviyedeki birimi taşıma" kuralı kaldırıldı (kullanıcı kararı). Yedek: dal `claude/yedek-modul-sabit-2026-12-05`.
- **5 Aralık: v705–v707:** Cümle Çalış modül listesi akordeon (`dh-modul-akordeon.js`): seviye → konu → parça; Benim: alan → kaynak konu → parça (YouTube: video adı); v707: modül açılınca liste kaldırılır (kalıyordu, "açılmıyor" sanıldı); geri dönüş `dh-modul-liste`=`eski`. Yedek: dal `claude/yedek-modul-akordeon-2026-12-05`. Geri bildirim bekleniyor.
- **5 Aralık: v704:** Dil Harita Cümle Çalış listesi seviyenle başlar; seviyenden farklı modülde "Bu modül B1 seviyesinde (tekrar)" şeridi (dh-gecis). "Eksik kapat" adımı kalıyor (kullanıcı kararı).
- **5 Aralık: v703:** Konuşkan Öğren normal açılışta seviyenin kursu (`S.course`=`L:<seviye>`); (çubuk süzgeci v708'de kaldırıldı). Profil B2 oldu, nedeni bilinmiyor (kullanıcıya soruldu: B1 mi?).
- **5 Aralık: Seviye her ekranda (v702):** `dh-gecis.js` çubuğunda seviye rozeti (dokununca A1–C1 seç → profil). Konuşkan `?birim=` artık
  `S.level`'ı değiştirmez; Dil Yolu Öğren başlığı göz atılan seviye ile "Seviyen"i ayırır. Yedek: dal `claude/yedek-seviye-gorunur-2026-12-05`.
- **Seviye nereden değişir (5 Aralık sorusu; v702'den beri en kolayı üstteki rozet):**
  Dil Yolu → sağ üstteki halka (`#dyHalkaBtn`) → "Bu hafta" paneli → **Hedef** sekmesi → Hedefim "✎ Düzenle" → **Seviyem** → Kaydet;
  Konuşkan → ana sayfadaki "Seviyeni seç" çipleri (sol menüdeki liste v716'da kaldırıldı); Dil Harita → seviye testi (`seviye-testi.html`;
  menu.html, index.html, ders.html'den bağlantı). Üçü aynı seviyeyi paylaşır (`dh-profile-v1.seviye`). Dil Yolu Öğren'deki
  "☰ Orta Seviye B1" listesi yalnız göz atmak içindir, seviyeyi değiştirmez. v702'de üç uygulama çubuğuna rozet eklendi (her ekranda).
- Bekleyen: menü yeniden tasarımı soruları (tema, pilot ekranlar) ve v684–v701 gerçek cihaz geri bildirimi.
- **5 Aralık: Tek seviye (v701):** seviye yalnız `dh-profile-v1.seviye`; Dil Yolu Hedefim "Seviyem" ve Konuşkan seviye düğmesi profili yazar,
  `DHProfile.nextModule` üst seviyeye çıkmaz. Kullanıcının profili C1 (eski test) → B1 (Dil Yolu seçimi) bir kerelik auth-guard'da. Yedek: dal `claude/yedek-seviye-2026-12-05`.
- **5 Aralık: Menü > Görünüm > ⛶ Tam ekran (v700)** geri eklendi (Odak modu, dh-odak.js; kaybolmuştu).
- **4 Aralık gece: Öğretmene sor Dil Yolu + Konuşkan (v699):** `dh-ogretmene-sor.js`; açıklama ders defterinde ortak (`DHDefter.bul`),
  teacher.html önce deftere bakar. Konuşkan içinde çerçeve `&izole=1` (sw COEP). Gerçek cihaz geri bildirimi bekleniyor.
- **4 Aralık gece: Modül cümleleri düzeltildi (v698):** 2.361 kayıt (dilbilgisi, çeviri, yarım/not cümleler, kişisel içerik → genel).
  Küçük yanlış parçalar birleşti (B2-M12 Collocations vb.); eski birim adındaki ilerleme `dh-ilerleme.js` TAKMA ile taşınır.
  Betikler `qtest/duzelt/` (karar/*.jsonl, uygula.py, birlestir.py). Yedek: dal `claude/yedek-cumleler-2026-12-04`. Geri bildirim bekleniyor.
- **4 Aralık gece: Kelime penceresi yeni tasarım (v697, word-popup tm6):** sekmeler Anlam/Örnekler/Telaffuz/Benzer + Daha fazla;
  yapay zekâ kendiliğinden çağrılmaz; geri dönüş localStorage `dh-kelime-pencere`=`eski` (`word-popup-eski.js`). Geri bildirim bekleniyor.
- **4 Aralık akşam: Yeni görünüm denemesi (v693)** `yeni.html` (+`yeni/`): Bugün · Öğren · Konuş · Tekrar · Diğer; eski görünüm aynen
  duruyor, ana sayfadaki "Yeni görünümü dene" kartı v719'da kaldırıldı. Kullanıcı deneyip "devam" derse sıradaki: envanterdeki "kat/kaldır" önerileri
  (Sheets: https://claude.ai/artifact/L8y3zKRr72nsVJMU1SXXGg). Geri bildirim bekleniyor. Yedek: dal `claude/yedek-yenigorunum-2026-12-04`.
- **4 Aralık öğleden sonra: üç uygulama birleşti (v687–v691).** Ortak ilerleme `dh-ilerleme.js` (birim = Dil Harita modül serisi;
  v715'ten beri bölüm % = biten adımlar, cümle tekrarı ayrı), Konuşkan seviye kursları ortak dizinden (`?birim=`), Dil Yolu'nda Modüllerim/Videolarım,
  her ekranda Dil Harita · Dil Yolu · Konuşkan düğmeleri (`dh-gecis.js`, auth-guard ekler). Gerçek cihaz geri bildirimi bekleniyor.
  Yedek: dal `claude/yedek-birlesik-2026-12-04`. Testler `qtest/test/` (ilerleme, konuskan-ortak, kulmod, gecis, konus-tel, hepsi, ortakders).
  **v692:** dersler her yerde 10 cümle (`data/sentences/dersler.json`, üretici `tools/dersler-uret.py` — dizine modül eklenince çalıştır);
  bir uygulamada biten ders/sohbet/konuşma/kontrol öbürlerinde de ✓ (kullanıcı kararı). Yedek: dal `claude/yedek-ortakders-2026-12-04`.
- **4 Aralık: Dil Yolu (`dilyolu.html`, v684)** Busuu (kullanıcının Chrome'unda kendi hesabı) incelenip iki ders yapıldı; Busuu düzeninde,
  Dil Harita müfredatıyla yeni ayrı sayfa kuruldu (mimari özetinde). Gerçek cihazda, gerçek YZ/resimle denenmedi; geri bildirim bekleniyor.
  Yedek: dal `claude/yedek-dilyolu-2026-12-04`. Testler `qtest/test/dilyolu*.mjs`.
- **sesdalga.html (Telaffuz Çalışması)** baştan elden geçti (v679–v681): avatar takılması, düet senkronu, kelime vurgusu,
  Piper öğretmen sesi, kelime sınırları sesten, kayıt kayması sesten, sessiz baş/son atılıyor. Kullanıcı gerçek cihazda
  "English'te is not good çalıyor" dedi → v681 düzeltti; **v681 sonrası gerçek cihaz geri bildirimi henüz gelmedi.**
  Yedek: dal `claude/yedek-sesdalga-2026-12-03`, sayfa `sesdalga-eski.html`.
- **tekrar.html** (v682–v683): tek sayaç, iki satırlı fark, 🚫 geri al, birikme önerisi, plan kutusu; hakem kararı ilk kelimeden,
  karar/açıklama ya da iki kontrol çelişince "Bildim'e hazır" denmez. Yedek: dal `claude/yedek-tekrar-2026-12-03`.
  Gerçek Gemini cevabıyla değil, taklit cevaplarla test edildi.
- Testler `/home/claude/qtest/test/` (avatar, sinir, kayma, ayar, goruntu, tekrar, hakem, ayristir .mjs); oturum değişince
  qtest silinmiş olabilir — gerekirse yeniden kur (ses dosyaları: qtest/gercek.py, tts.py; sherpa-onnx 1.10.46 pip).

## Depo ve yayın
- GitHub: `sametegeli-oss/dilharita` (main), herkese açık. Site: https://sametegeli-oss.github.io/dilharita/
  Depoya gizli bilgi, kişisel veri ya da başkasının telifli içeriğini koyma.
- Her değişiklikte:
  1. Değişen JS/CSS dosyasının `?v=` numarasını onu yükleyen **bütün** HTML'lerde artır
     (`grep -rl 'dosya.js?v=' --include=*.html .`).
  2. `sw.js` 16. satırdaki `SW_VERSION`'ı artır ve yanına kısa not yaz.
  3. Commit: `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit`,
     mesajın sonunda Co-Authored-By ve Claude-Session satırları.
  4. Push: `git -c push.negotiate=true push -q origin main`.
  5. `gh api "repos/sametegeli-oss/dilharita/actions/runs?per_page=4"` ile "pages build and deployment"ı bekle (~1 dk).
     "Quality" iş akışı hep başarısız; önemsiz.

## Yerel test düzeni
- Depoya test dosyası koyma. Test dosyaları depo dışında: `/home/claude/qtest/` (yoksa yeniden kur).
- Yerel sunucu: depo kökünü ve `/_pt/` → `qtest/pt` yolunu 8768'de sunan küçük bir Python betiği
  (`qtest/sunucu.py`; oturumlar arasında silinebilir, yoksa yeniden yaz). Her testten önce
  `(setsid nohup python3 -I qtest/sunucu.py &)` ile başlat (arka plan süreci tur sonunda ölür).
  `qtest/pt/` = onnxruntime-web 1.18 dist, @diffusionstudio/piper-wasm build, Piper modelleri.
- Playwright: `/tmp/pw/node_modules/playwright` + `/usr/bin/google-chrome`.
- Sahte kurulum: auth-guard boş; `DHProviders` `Object.defineProperty` ile (PROVIDERS, getModel, chat,
  realHasAnyKey, activeProviders, lastResponseInfo); groq isteği SSE ile taklit; `window.DH_PIPER_YOL`;
  sahte speechSynthesis; `[hidden]{display:none!important}`. addInitScript içinde `process.env` kullanma.
- Piper modelleri GitHub'dan (k2-fsa/sherpa-onnx releases) iner; huggingface.co ve jsdelivr erişilemez.

## Mimari özeti
- Saf HTML/JS PWA, GitHub Pages'te. Android kabuğu: `android-app/` (Capacitor, siteyi yükler).
- Giriş: Firebase Auth (`login.html`, `auth-guard.js`). Bulut: Firestore (`cloud-sync.js`), proje `sentencemode`, ücretsiz plan.
- Yapay zekâ: `ai-providers.js` (Groq/Cerebras/Gemini), anahtarlar kullanıcıda.
- Konuşkan (Deniz): `konuskan.html` + `konuskan/` (seviye kursları v689'dan beri ortak dizinden, alıştırma anahtarı `B:<birim>|ex`) (görüntülü ders `goruntulu.js`, Piper sesi `dh-piper*.js`).
  Dil Harita'ya bağlı: auth, cloud-sync, koç beyni/plan/koç modu, hata defteri, dh-olay (`dhKonuskanCevap`), modüller (DHModul).
  Ayrı olan: kendi durumu `dh-konuskan-v1` (senkronlu) ve Kartlar bölümünün kutu sistemi (`S.srs`, FSRS'e bağlı değil).
- **Ortak ilerleme ve geçiş (v688–v691):** `dh-ilerleme.js` (DHIlerleme: isle/toplu/ozet/aktif; kayıt `dh-ilerleme-v1` bulutta
  `mergeIlerleme`; aktif birim `dh-aktif-birim-v1`; geri dönüş `dh-ilerleme-mod`=`eski`) ve `dh-gecis.js` (üç uygulama çubuğu, karşılık ekran).
  Yeni bir çalışma ekranı yazarken bitince `DHIlerleme.isle(birim, tür, {kaynak})` çağır; Dil Harita ekranı `?mod=` ile açılırsa kendiliğinden işaretlenir.
- **Dil Yolu (4 Aralık):** `dilyolu.html` + `dilyolu/` (veri.js=DY, oynatici.js, ekranlar.js, css). Busuu düzeni, Dil Harita müfredatı;
  ilerleme ortak (srs:/DHFSRS, dhCevapYay, LearningErrorDB, dh-ekran-bitti), kendi kaydı yalnız `dh-dilyolu-v1` (mergeDilYolu).
  Koçun yeni/telafi adımları `dilyolu.html?mod=` açar (geri: localStorage `dh-yeni-ekran`=`index-app`). Ayrıntı SURUMLER.md v684.
- **Koç (Deniz merkez koç):** `dh-koc-kilavuz.js` (kılavuz + sınırlar), `dh-koc-beyin.js` (hesaplanan + notlar/tercihler/hedef,
  Firestore `users/{uid}/koc/beyin`, `koc/hesap`, `koc_haftalik`), `dh-koc-deniz.js` (günlük plan; model cevabı olgu denetiminden
  geçmezse sıradaki model, en son kural planı), `koc-paneli.html`, `dh-koc-modu.js` (koç modu: auth-guard her sayfaya ekler, durum `dh-koc-modu-v1`). `DHProviders.chat` `opts.prefer/only` ile modele yönlendirilir.
- **Tek plan (24 Kasım):** günün planı yalnız Deniz'in (`dh-koc-deniz.js`). Müfredat adımları `yeni` (sıradaki modül,
  `DHProfile.nextModule`) ve `telafi` (`DHTelafi.bul`) koddan `a.mod` alır. Adım durumu her yerde `DHKocModu.planDurumu()`
  (süre %80 + koç modu; aynı sayfayı paylaşan adımlar süreyi sırayla böler). Eski okuyucular için Deniz planından
  `dh-koc-plan-<UTC gün>` köprü kaydı yazılır (`deniz:true`). Ana sayfa (`index.html` denizCiz) ve koç balonu plan kutusu
  Deniz'i gösterir; `koc.js` artık AI çağırmaz, yalnız sayı/kart çizer. Geri dönüş: localStorage `dh-ana-plan`=`eski`.
  `dh-plan.js` (DHPlan defteri) zararsız biçimde duruyor; Deniz modunda ölçü olarak kullanılmıyor.
  Kaldırıldı: `daily-dashboard.js`, `dh-learning-coach.js`.
- **Tekrar hesabı: `dh-fsrs.js` (FSRS-5) tek kaynak.** SM-2 kopyaları (assets/app.js `E()`, practice, tekrar, ogren, videopractice,
  sesli-calis, kelime-ogren, learning-error-system) `DHFSRS.notla`'yı çağırır, yoksa eski hesaba düşer. Kayıt alanları aynı
  (rep/ef/interval/due/last/lapses) + `f:{s,d}`, `alg:"fsrs5"`. Eski kart ilk FSRS notunda dönüşür; ilk aralık SM-2'nin 2 katıyla sınırlı.
  Yeni bir tekrar ekranı yazarken kendi aralık hesabını yazma, `DHFSRS.notla(kayit, "hard"|"good"|"easy"|1-4)` kullan.
- Ekran "bitti" sinyali: `window.dispatchEvent(new CustomEvent("dh-ekran-bitti",{detail:{bos}}))` → koç modu adımı bitirir.
- Deniz Telegram: `worker-deniz.js` + `wrangler-deniz.toml` (Cloudflare, KV `DENIZ`, sırlar yalnız Cloudflare'de), istemci
  `dh-deniz-telegram.js` (auth-guard ekler; bağlı değilse hiçbir şey göndermez), panelde "Deniz Telegram'da". Kurulum: `DENIZ-TELEGRAM.md`.
  Yayında: `https://dilharita-deniz.sametegeli.workers.dev` (Cloudflare hesabı sametegeli@gmail.com; panelden Edit code ile güncellenir).
- Cümle bankam: `cumle-bankam.html` (IndexedDB `dh-cumle-bankam`; bulut `users/{uid}/cumle_bankasi/p000..` 400'lük parçalar + `meta` + `ilerleme`).
  Kişisel cümle dosyası depoya konmaz; kullanıcı "Dosyadan içe aktar" ile yükler. `ilerleme` belgesi büyürse (1 MB) parçala.
- Kayıtlar: **`dh-olay.js` tek aktivite kaydı** (günlük özet `dh-gun-ozet-v1`, ham olay IndexedDB `dh-olay`); cevaplar
  `dh-cevap` olayıyla gelir (`dhCoachEvaluate`, `dhKonuskanCevap`, diğer ekranlar `window.dhCevapYay(ok, beceri, {hedef, cevap, konular, kaynak})`;
  yanlışta konu verilmezse dh-olay hedef/cevaptan `detectTypes` ile çıkarır). Ayrıca `dh-activity-log-v1` (30 gün), `dh-study-tracker-v1`,
  hata defteri, `srs:`/`wsrs:` tekrar kartları.

## Bilinen tuzaklar (yaşandı)
- **Firestore günlük okuma kotası (50.000):** Senkronun koleksiyonun tamamını okuması kotayı bitiriyordu
  (24 Kasım). Video kayıtları artık artımlı okunuyor (`dh-yt-pull-v1`). Yeni okuma kodu yazarken okuma sayısını hesapla.
- **Video kayıtlarının her açılışta yeniden yazılması (24 Kasım):** tam senkron `pushNow(true)` 65 videonun hepsini (~150 belge)
  her açılışta yazıyor, sayfa erken kapanınca eski parçalar öksüz kalıyordu. Artık video belgeleri yalnız imza değişince yazılır,
  yarım silmeler `dh-yt-silinecek-v1` ile tekrar denenir, haftada bir otomatik öksüz temizliği var (`dh-yt-temizlik-v1`).
  Koç anahtarlarından model durumu, hesap özeti ve eski günlük planlar buluta gitmez (`kocHaric`).
- **Firestore belge sınırı 1 MB:** Ayar/ilerleme belgeleri büyümesin; büyük veri ayrı alt koleksiyona.
- **API anahtarı kısıtı:** Browser key'de Token Service API izinli olmalı; yoksa oturum 1 saat sonra düşer
  ve her açılışta şifre sorulur (24 Kasım'da eklendi).
- **ai-providers.js:** son sağlayıcıda zaman sınırı eskiden 10 dk'ydı (tek modelli çağrı takılıyordu); `opts.only/prefer` ile artık `slowMs`.
- Gemini ücretsiz kotası sık doluyor (429), Cerebras ücretsiz hakkı bitti (402), NVIDIA Nemotron günlük plan için çok yavaş.
- **Etkin süre ve iframe videolar:** dh-olay 90 sn dokunulmazsa süreyi durdurur; YouTube iframe'i `<video>` olarak görünmez.
  Çözüm: IFrame API durum mesajları + `window.dhMedyaCaliyor()` kancası (24 Kasım). Yeni oynatıcı eklersen kancayı tanımla.
- **Taze tarayıcıda `sentence-mode` açılışı takılabiliyor** (yerel testte `indexedDB.open` 20 sn+ bekledi): müfredat hesabı
  12 sn zaman sınırlı; modül bulunamazsa plan `yeni` adımı olmadan kurulur.
- **Kullanıcının bilgisayar Chrome'unda "Dark Mode" eklentisi** (dmghijelimhndkbmpgbldicpogfkceaj, dark_2.css) sitenin renklerini griye çeviriyor; "renkler kayboldu" denirse önce bunu kontrol et.
- **Konuşkan cross-origin isolated (v664):** dış kaynak iframe eklersen `credentialless` özniteliği ver, yoksa COEP engeller. Firebase Auth mobilde gizli iframe açabilir; giriş sorunu çıkarsa önce `?izole=0` ile dene.
- Android'de tarayıcı sesi perde/hız 1 değilse dil geçişlerinde 2–6 sn bekliyor; perde ve hız 1'de sabit.

## Şu anki sürümler (22 Aralık 2026)
- **sw `dh-sw-v747`.** 8 ileri pedagojik özellik paketi (`pedagoji-studyo.html`, `dh-pedagoji-lab.js`, `dh-kelime-derinlik.js`, `dh-hikayeler.js`, `data/b1-senaryolar.json`, `dilsahne/ders` 4, `oku` 3, `oyun` 3, `word-popup` tm7) + v746 birleşik 5 sekmeli gezinme (`dh-gecis.js` v10), `dh-cando.js` v1, `dh-fsrs.js` v2. Ayrıntı: **`SURUMLER.md`**. Yedek dal: `backup/pre-v746-transform`.
  (her oturumda okunmaz; gerekince aç). Yeni sürüm çıkınca notu SURUMLER.md'nin en üstüne yaz, burada yalnız numarayı güncelle.
- Sık değişenler: coach-bubble.js t46 · gemini-bridge.js t24 · kolay-kullanim.js 34 (css 15) · auth-guard.js 38 · word-popup.js tm6 (her ekranda, tek dokunuş, sekmeli tasarım) · cloud-sync.js 60 · dh-ilerleme.js 7 · profile.js 3 · dh-gecis.js 8 · dh-not-defteri.js 1 · dilsahne/ders 2 (css 1) · yeni.js 5 (css 1) ·
  ai-providers.js t41 · dh-olay.js 6 · dh-koc-modu.js 7 · dh-koc-deniz.js 10 · dilyolu veri 11 / oynatici 6 / ekranlar 12 (css 10) · dh-ders-defteri.js 5 · dh-ogretmene-sor.js 2 · avatar-blink-sync.js 3 · konuskan.js 48 (css 19) · dh-fsrs.js 1 · learning-error-system.js 13 · konuskan/goruntulu.js 122 (css 57) ·
  dh-canli-yuz.js 93 · dh-avatar.js 62 · chat-core.js t198 · konuskan/dh-piper.js 8 (isci 4) · sesdalga.html ve tekrar.html satır içi (sürüm numarası yok; sw ile yenilenir).
- Son işler: 4 Aralık gece cümle düzeltmesi (v698); 4 Aralık üç uygulama birleşti (v687–v691); 4 Aralık Dil Yolu (v684, gerçek cihaz geri bildirimi bekleniyor); 3 Aralık sesdalga (v679–v681) ve tekrar (v682–v683).
