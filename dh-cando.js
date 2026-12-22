/* dh-cando.js — Dil Harita Pedagoji Katmanı (CEFR Can-Do + Dil Politikası + SRS Ayarları)
   ======================================================================================
   1) Her CEFR ünitesine gerçek hayattan somut bir "Bunu yapabileceksin" (Can-Do) hedefi verir.
   2) B1–C1'de Türkçe telaffuz yazımını (trPron) kapatarak telaffuz fosilleşmesini önler.
   3) B2–C1'de "İngilizce öncelikli" (monolingual) çalışma modunu destekler (Türkçe tek tıkla açılır).
   4) Günlük tekrar üst sınırı (varsayılan 25) ve Leech (zorlanan kart) eşiğini (5) yönetir.
*/
(function (global) {
  "use strict";
  if (global.DHPedagoji) return;

  var KEY = "dh-ped-v1";
  var VARSAYILAN = {
    gunlukTekrarLimit: 25,      /* 1000+ birikmede motivasyonu koruyan günlük üst hedef */
    trOkunusGoster: "kapali",   /* "kapali" | "temel" (yalnız A1-A2) | "her-zaman" */
    ingilizceOncelik: true,     /* B2-C1'de Türkçe çeviri varsayılan gizli (tek tıkla açılır) */
    leechEsik: 5,               /* 5+ kez yanlış yapılan kart "zorlanan" olarak işaretlenir */
    resimliKelime: true,        /* v750: Kelime penceresinde önbellekli fotoğraf */
    gorselCevirisiz: false      /* v750: Ders kartlarında çevirisiz (Fotoğraf → İngilizce) mod */
  };

  function oku() {
    try {
      var x = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!x || typeof x !== "object") return Object.assign({}, VARSAYILAN);
      return Object.assign({}, VARSAYILAN, x);
    } catch (e) { return Object.assign({}, VARSAYILAN); }
  }
  function yaz(patch) {
    var cur = Object.assign(oku(), patch || {});
    cur.gunlukTekrarLimit = Math.max(10, Math.min(100, Number(cur.gunlukTekrarLimit) || 25));
    cur.leechEsik = Math.max(3, Math.min(12, Number(cur.leechEsik) || 5));
    if (["kapali", "temel", "her-zaman"].indexOf(cur.trOkunusGoster) < 0) cur.trOkunusGoster = "kapali";
    cur.ingilizceOncelik = cur.ingilizceOncelik !== false;
    cur.resimliKelime = cur.resimliKelime !== false;
    cur.gorselCevirisiz = !!cur.gorselCevirisiz;
    cur.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {}
    try { global.dispatchEvent(new CustomEvent("dh-pedagoji-degisti", { detail: cur })); } catch (e) {}
    return cur;
  }

  function seviyeKod(sv) {
    var m = /\b(A1|A2|B1|B2|C1|C2)\b/i.exec(String(sv || ""));
    return m ? m[1].toUpperCase() : "B1";
  }
  function trOkunusAcik(sv) {
    var a = oku();
    if (a.trOkunusGoster === "her-zaman") return true;
    if (a.trOkunusGoster === "temel") return /^(A1|A2)$/.test(seviyeKod(sv));
    return false;
  }
  function ingilizceOncelik(sv) {
    var a = oku();
    return !!a.ingilizceOncelik && /^(B2|C1|C2)$/.test(seviyeKod(sv));
  }

  /* 110 CEFR ünitesi için iletişimsel "Yapabilirim" (Can-Do) hedefleri */
  var CANDO = {
    "A1-M00": "Günlük karşılaşmalarda selamlaşabilir, teşekkür edebilir ve temel nezaket ifadelerini kullanabilirsin.",
    "A1-M01": "Kendini, mesleğini ve duygularını basit cümlelerle tanıtabilirsin.",
    "A1-M02": "Temel kişisel bilgiler hakkında olumsuz cümle kurabilir ve evet/hayır soruları sorabilirsin.",
    "A1-M04": "Sahip olduğun eşyaları, aileyi ve temel ihtiyaçlarını anlatabilirsin.",
    "A1-M05": "Eşyaların kime ait olduğunu söyleyebilir ve doğru kişi zamirlerini kullanabilirsin.",
    "A1-M06": "Belirli ve belirsiz nesneleri doğru tanımlıklarla (a/an/the) ayırt edebilirsin.",
    "A1-M07": "Yakındaki ve uzaktaki tekil/çoğul nesneleri işaret ederek gösterebilirsin.",
    "A1-M08": "Bir odada, sokakta veya şehirde nelerin bulunduğunu tarif edebilirsin.",
    "A1-M09": "Saat sorabilir, tarih söyleyebilir ve temel sayıları günlük hayatta kullanabilirsin.",
    "A1-M10": "Günlük alışkanlıklarını ve genel gerçekleri geniş zamanda anlatabilirsin.",
    "A1-M11": "Başkalarının alışkanlıklarını sorabilir ve yapmadığın şeyleri ifade edebilirsin.",
    "A1-M12": "Bir işi ne sıklıkta yaptığını anlatarak günlük rutinini paylaşabilirsin.",
    "A1-M13": "Yapabildiğin becerileri söyleyebilir ve basit izin/rica cümleleri kurabilirsin.",
    "A1-M14": "Tam şu anda gerçekleşen olayları ve etrafında olup bitenleri tarif edebilirsin.",
    "A1-M15": "Kısa talimatlar verebilir ve nesnelerin nerede durduğunu net biçimde söyleyebilirsin.",
    "A1-M16": "Sevdiğin ve sevmediğin etkinlikleri doğal kalıplarla paylaşabilirsin.",
    "A1-M20": "Aile bireylerini tanıtabilir ve yakınlarından söz edebilirsin.",
    "A1-M21": "Yiyecek-içecek siparişi verebilir ve damak tadını anlatabilirsin.",
    "A1-M22": "Mağazada fiyat, beden ve ürün sorarak temel alışveriş yapabilirsin.",
    "A1-M23": "Hava durumunu sorabilir ve mevsimlere göre kısa sohbet açabilirsin.",
    "A1-M24": "Yol tarifi isteyebilir ve basit yönlendirmeleri anlayabilirsin.",

    "A2-M01": "Geçmişte nerede olduğunu ve nasıl hissettiğini anlatabilirsin.",
    "A2-M02": "Dün veya geçen hafta yaptığın düzenli etkinlikleri sırayla aktarabilirsin.",
    "A2-M03": "Sık kullanılan düzensiz fiillerle geçmiş anılarını akıcı biçimde anlatabilirsin.",
    "A2-M04": "Geçmişte bir olay sırasında arka planda ne olup bittiğini betimleyebilirsin.",
    "A2-M05": "Önceden kararlaştırdığın gelecek planlarını ve niyetlerini paylaşabilirsin.",
    "A2-M06": "Anlık kararlar verebilir, söz verebilir ve geleceğe dair öngörüde bulunabilirsin.",
    "A2-M07": "İki kişiyi, ürünü veya şehri özelliklerine göre karşılaştırabilirsin.",
    "A2-M08": "Bir grup içindeki en yüksek veya en düşük özelliği vurgulayabilirsin.",
    "A2-M09": "Sayılabilen ve sayılamayan miktarları doğru kalıplarla (much/many/some/any) belirtebilirsin.",
    "A2-M10": "İki fiili doğru kalıpla bağlayarak (want to / enjoy -ing) doğal cümle kurabilirsin.",
    "A2-M11": "Tavsiye verebilir, zorunlulukları ve kuralları doğru tonla ifade edebilirsin.",
    "A2-M12": "Kesinleşmiş randevu ve yakın gelecek programlarını doğal biçimde bildirebilirsin.",
    "A2-M13": "Nazik ricalarda bulunabilir ve karşındakine yardım teklif edebilirsin.",
    "A2-M14": "Bir eylemin nasıl ve ne ölçüde yapıldığını zarflarla ayrıntılandırabilirsin.",
    "A2-M15": "Neden, sonuç ve zıtlık bağlaçlarıyla kısa cümleleri akıcı biçimde birleştirebilirsin.",
    "A2-M16": "Seyahat planı yapabilir, ulaşım ve bilet işlemlerini yürütebilirsin.",
    "A2-M17": "Otel rezervasyonu, giriş-çıkış ve oda taleplerini rahatça halledebilirsin.",
    "A2-M18": "Havalimanında check-in, güvenlik ve kapı yönlendirmelerini takip edebilirsin.",
    "A2-M19": "Restoranda menü sorabilir, sipariş verebilir ve hesabı isteyebilirsin.",
    "A2-M20": "Doktorda veya eczanede şikâyetlerini ve temel semptomlarını tarif edebilirsin.",
    "A2-M21": "Telefon görüşmesi başlatabilir, mesaj bırakabilir ve tekrar isteyebilirsin.",
    "A2-M22": "İş yerinde temel görevlerini, toplantı saatlerini ve ofis iletişimini yürütebilirsin.",
    "A2-M23": "Hobilerini ve boş zaman ilgi alanlarını karşılıklı sohbette paylaşabilirsin.",
    "A2-M24": "Günlük aksaklıkları (kayıp eşya, arıza, gecikme) anlatıp çözüm isteyebilirsin.",
    "A2-M25": "Türkçe düşünenlerin en sık yaptığı temel hataları fark edip doğal İngilizceyle değiştirebilirsin.",
    "A2-M26": "Hayatında şimdiye kadar yaşadığın deneyimleri (ever/never) paylaşabilirsin.",

    "B1-M01": "Geçmişte başlayıp hâlâ süren durumları for/since ile net biçimde ifade edebilirsin.",
    "B1-M02": "Geçmişte biten bir an ile bugüne etkisi süren deneyimi doğru zamanla ayırt edebilirsin.",
    "B1-M03": "Geçmişteki iki olaydan hangisinin daha önce gerçekleştiğini netleştirebilirsin.",
    "B1-M04": "Yeni tamamlanmış, beklenenden erken olmuş veya henüz bitmemiş işleri bildirebilirsin.",
    "B1-M05": "Gerçekçi olasılıkları ve hayali senaryoları koşul cümleleriyle tartışabilirsin.",
    "B1-M06": "Fiillerden sonra -ing ve to-infinitive farkıyla anlam kaymasını önleyebilirsin.",
    "B1-M07": "İşi yapandan çok yapılan işe odaklanan edilgen (passive) açıklamalar kurabilirsin.",
    "B1-M08": "Kişileri ve nesneleri tek cümlede akıcı biçimde tanımlayan ilgi cümlecikleri kurabilirsin.",
    "B1-M09": "Başkasının söylediklerini ve sorularını doğrudan aktarmadan özetleyebilirsin.",
    "B1-M10": "Miktar ve kapsamı (few/a few, little/a little, plenty of) hassas nüanslarla ifade edebilirsin.",
    "B1-M11": "Günlük konuşmada sık geçen öbek fiilleri (phrasal verbs) doğal bağlamda kullanabilirsin.",
    "B1-M12": "Eski alışkanlıkların ile şimdiki düzenin arasındaki farkı anlatabilirsin.",
    "B1-M13": "Onay alma soruları ve nazik dolaylı sorularla daha doğal diyalog kurabilirsin.",
    "B1-M14": "Şimdiki duruma dair dileklerini ve keşke ifadelerini doğru yapıyla dile getirebilirsin.",
    "B1-M17": "Kanıta dayalı çıkarım ve olasılık derecelerini (must/might/can't) ifade edebilirsin.",
    "B1-M21": "Zaman, yer ve hareket edatlarını yaygın fiil-edat eşleşmeleriyle doğru kullanabilirsin.",
    "B1-M22": "Yeterlilik ve aşırılık durumlarını (too / enough) neden-sonuç ilişkisiyle anlatabilirsin.",
    "B1-M25": "B1 düzeyindeki temel yapıları karma gerçek hayat durumlarında güvenle birleştirebilirsin.",

    "B2-M01": "Bir süredir devam eden eylemleri, yoğunluğu ve güncel etkilerini doğal biçimde anlatabilirsin.",
    "B2-M02": "Geçmişteki bir kırılma noktasından önceki uzun süreçleri ayrıntılı biçimde öyküleyebilirsin.",
    "B2-M03": "Gelecekte belirli bir anda sürüyor olacak veya tamamlanmış olacak hedefleri planlayabilirsin.",
    "B2-M04": "Haber, rapor ve resmi açıklamalarda ileri edilgen yapıları (is said to / having been) kullanabilirsin.",
    "B2-M05": "Geçmişe dönük pişmanlıkları ve karma (mixed) koşul senaryolarını akıcı biçimde tartışabilirsin.",
    "B2-M06": "Ek bilgi veren (non-defining) ve kısaltılmış ilgi cümlecikleriyle yoğun fikirler aktarabilirsin.",
    "B2-M07": "Karmaşık fikirleri isim cümlecikleriyle (what/whether/that) tek akıcı cümlede birleştirebilirsin.",
    "B2-M08": "Geçmiş olaylar hakkında eleştiri, pişmanlık ve olasılık çıkarımları (should have / might have) yapabilirsin.",
    "B2-M09": "Karşıt görüşleri (despite, whereas, nevertheless) dengeli ve akıcı biçimde bağlayabilirsin.",
    "B2-M10": "Ettirgen (have something done) ve ileri fiil kalıplarıyla doğal üst-orta ifade gücü kazanabilirsin.",
    "B2-M12": "Kelimeleri tek tek çevirmek yerine anadili İngilizce olanların doğal eşdizimlerini (collocations) kullanabilirsin.",
    "B2-M13": "Akademik metinlerde veri, neden-sonuç ve bulgu değerlendirmesi yapabilirsin.",
    "B2-M14": "Profesyonel iş ortamında önceliklendirme, sorumluluk ve proje durumu aktarabilirsin.",
    "B2-M15": "Toplantılarda söz alabilir, katılıp katılmadığını nazikçe ifade edip karar özetleyebilirsin.",
    "B2-M16": "Uygun resmiyet tonuyla açık, kısa ve profesyonel iş e-postaları yazabilirsin.",
    "B2-M17": "Otelde beklenmedik sorunları, oda değişikliği veya şikâyetleri diplomatik biçimde çözebilirsin.",
    "B2-M18": "Havalimanında rötar, bagaj aşımı ve aktarma değişikliklerini soğukkanlılıkla yönetebilirsin.",
    "B2-M19": "Restoranda özel beslenme taleplerini, öneri istemeyi ve nazik geri bildirimi yürütebilirsin.",
    "B2-M20": "Sağlık görüşmesinde ayrıntılı tıbbi geçmiş ve tedavi seçeneklerini tartışabilirsin.",
    "B2-M21": "Profesyonel telefon görüşmelerinde teyit alabilir, aksaklıkları çözüp net kapanış yapabilirsin.",
    "B2-M22": "İş arkadaşları ve müşterilerle müzakere, geri bildirim ve çatışma yönetimi yapabilirsin.",
    "B2-M23": "İlgi alanlarını, kitap/film yorumlarını ve deneyimlerini ayrıntılı biçimde tartışabilirsin.",
    "B2-M24": "Beklenmedik günlük veya teknik sorunları analiz edip alternatif çözümler önerebilirsin.",
    "B2-M25": "B2 düzeyinde Türkçeden kaynaklanan ince edat, zaman ve kelime seçimi hatalarını temizleyebilirsin.",

    "C1-M01": "Devrik ve ima yoluyla kurulan ileri koşul yapılarıyla (Had I known / Were it not for) incelikli anlatım kurabilirsin.",
    "C1-M02": "Vurgu ve ikna gücü için cümle başında devrik yapıları (Not only / Seldom / Little did) kullanabilirsin.",
    "C1-M03": "Dinleyicinin dikkatini tam istediğin bilgiye odaklayan bölünmüş (cleft) cümleler kurabilirsin.",
    "C1-M04": "Bilimsel ve kurumsal metinlerde nesnel, ileri düzey edilgen söylem üretebilirsin.",
    "C1-M05": "Kaynakların tutumunu ve kesinlik derecesini hassas aktarım fiilleriyle (assert/concede/refute) yansıtabilirsin.",
    "C1-M06": "Kesin yargılardan kaçınarak profesyonel ve akademik ihtiyat dili (hedging) kullanabilirsin.",
    "C1-M07": "Uzun konuşma ve metinlerde söylem belirleyicileriyle (nonetheless, consequently, insofar as) kusursuz akış kurabilirsin.",
    "C1-M08": "Fiil ağırlıklı gündelik ifadeleri adlaştırma (nominalisation) ile özlü ve resmi dile dönüştürebilirsin.",
    "C1-M09": "İleri düzey eşdizim ve deyimleri bağlama ve üsluba tam uyumlu biçimde kullanabilirsin.",
    "C1-M11": "Üç parçalı ve soyut anlamlı öbek fiilleri doğal akıcılıkta anlayıp üretebilirsin.",
    "C1-M12": "Tutarlı tez, kanıt ve karşı-argüman içeren ileri düzey akademik metinler yapılandırabilirsin.",
    "C1-M13": "Varsayımları sorgulayabilir, mantık hatalarını belirleyip eleştirel değerlendirme sunabilirsin.",
    "C1-M14": "Çok boyutlu konularda ikna edici, dengeli ve kanıta dayalı argümanlar geliştirebilirsin.",
    "C1-M15": "Canlı tartışmalarda karşı tarafın görüşünü çürütebilir ve soğukkanlılıkla savunma yapabilirsin.",
    "C1-M16": "Ekip yönlendirme, vizyon paylaşımı ve zorlu liderlik konuşmalarını etkileyici üslupla yapabilirsin.",
    "C1-M17": "Uzun vadeli strateji, risk ve fırsat analizlerini üst düzey iş İngilizcesiyle sunabilirsin.",
    "C1-M18": "Yeni fikirleri, teknoloji dönüşümünü ve yaratıcı çözüm önerilerini net biçimde savunabilirsin.",
    "C1-M21": "Ortaç cümlecikleriyle (Having reviewed / Driven by) akıcı ve yoğun cümleler kurabilirsin.",
    "C1-M23": "Tekrarlardan kaçınarak doğal eksiltili (ellipsis) ve yer tutuculu konuşma akıcılığı kazanabilirsin.",
    "C1-M24": "İleri kiplik nüanslarıyla (needn't have vs didn't need to, be bound to) kesin üslup kontrolü sağlayabilirsin.",
    "C1-M25": "C1 düzeyindeki tüm dilbilgisi, söylem ve üslup araçlarını karma senaryolarda ustalıkla birleştirebilirsin."
  };

  function canDo(birimAdi) {
    var s = String(birimAdi || "").trim();
    var m = /^([ABC][12]-M\d{2})\b/i.exec(s);
    if (m && CANDO[m[1].toUpperCase()]) return CANDO[m[1].toUpperCase()];
    if (/youtube|video/i.test(s)) return "Gerçek video bağlamında doğal konuşma hızını yakalayıp aktif olarak tekrar edebilirsin.";
    if (s) return "Bu bölümdeki kalıpları gerçek hayat bağlamında anlayıp aktif olarak üretebilirsin.";
    return "";
  }

  global.DHPedagoji = {
    SURUM: "1",
    VARSAYILAN: VARSAYILAN,
    ayar: oku,
    ayarYaz: yaz,
    trOkunusAcik: trOkunusAcik,
    ingilizceOncelik: ingilizceOncelik,
    canDo: canDo,
    seviyeKod: seviyeKod
  };
})(typeof window !== "undefined" ? window : globalThis);
