/* dh-pedagoji-lab.js — Dil Harita Pedagoji Stüdyosu (v747)
   ==========================================================================
   6 derin SLA (İkinci Dil Edinimi) modülünü tek temiz motorda sunar:
     1) #gorev     — Ünite Sonu Gerçek Hayat Görevi (CEFR Can-Do, 4 boyutlu rubrik)
     2) #klinik    — Türkçe L1 Girişim Mini-Klinikleri & Sülük Kart (Leech) Kurtarma
     3) #yazma     — "Native Upgrade" Yazma Stüdyosu (Doğallık yükseltme + rubrik)
     4) #fonetik   — Minimal Çiftler & Bağlantılı Konuşma (Connected Speech) Kulak Eğitimi
     5) #derinlik  — Kelime Derinliği (Kelime Ailesi, Eşdizim, Resmiyet Ölçeği)
     6) #mezuniyet — CEFR Seviye Mezuniyet Sınavı & Haftalık 30 Sn Refleksiyon
   Tüm modüller hem AI anahtarıyla zenginleşir hem de anahtarsız %100 çevrimdışı çalışır.
*/
(function (global) {
  "use strict";
  if (global.DHPedLab) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }
  function karistir(a) {
    a = (a || []).slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function seviye() {
    try { return (global.DHProfile && DHProfile.level && DHProfile.level()) || "B1"; } catch (e) { return "B1"; }
  }
  function konus(metin, hiz) {
    return new Promise(function (res) {
      try {
        if (global.speechSynthesis) {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(String(metin || ""));
          u.lang = "en-US"; u.rate = hiz || 0.96;
          u.onend = function () { res(); }; u.onerror = function () { res(); };
          speechSynthesis.speak(u);
          setTimeout(res, 6000);
          return;
        }
      } catch (e) {}
      res();
    });
  }
  function cevapYay(ok, beceri, hedef, cevap) {
    try { if (global.dhCevapYay) global.dhCevapYay(!!ok, beceri, { hedef: hedef, cevap: cevap || "", kaynak: "pedagoji-studyo" }); } catch (e) {}
  }
  function aiVar() {
    try { return !!(global.DHProviders && DHProviders.chat && (!DHProviders.realHasAnyKey || DHProviders.realHasAnyKey())); } catch (e) { return false; }
  }
  function aiSor(sistem, istem, maxTok) {
    if (!aiVar()) return Promise.resolve(null);
    return Promise.race([
      global.DHProviders.chat([{ role: "system", content: sistem }, { role: "user", content: istem }], { max_tokens: maxTok || 700, temperature: 0.4, title: "Pedagoji Stüdyosu" }),
      new Promise(function (r) { setTimeout(function () { r(null); }, 14000); })
    ]).then(function (t) { return typeof t === "string" ? t : (t && t.text) || null; }).catch(function () { return null; });
  }
  function jsonCoz(t) {
    if (!t) return null;
    if (typeof t === "object") return t;
    var s = String(t).trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var i = s.indexOf("{"), j = s.lastIndexOf("}");
    if (i < 0 || j <= i) return null;
    try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { return null; }
  }

  /* =========================================================================
     VERİ BANKALARI
     ========================================================================= */

  /* #1 GERÇEK HAYAT GÖREVLERİ (CEFR Can-Do) */
  var GOREVLER = [
    { id: "airport", sv: "B2", baslik: "Havalimanında Rötar & Aktarma Çözümü", rol: "Havayolu Görevlisi (Deniz)",
      gorev: "İstanbul uçağın 3 saat rötar yaptı ve aktarmanı kaçırıyorsun. 3 mesajda yeni uçuş, bagaj aktarımı ve yemek/otel kuponu iste.",
      hedefYapilar: ["missed", "connection", "rebook", "luggage", "voucher", "delay", "would", "could"],
      turlar: [
        "Hello! Welcome to the transfer desk. How can I help you today?",
        "I see your flight was delayed. We have a seat on the 7:30 PM flight—would that work, and do you have checked luggage?",
        "Your bag will transfer automatically. Is there anything else you need while waiting at the terminal?"
      ] },
    { id: "meeting", sv: "B2", baslik: "Toplantıda Proje Gecikmesini Yönetme", rol: "Proje Müdürü (Deniz)",
      gorev: "Müşteri teslimi 3 gün gecikecek. 3 mesajda nedeni açıkla, bugüne kadar yapılanları (Present Perfect Continuous) söyle ve çözüm öner.",
      hedefYapilar: ["have been", "delay", "because", "however", "propose", "deadline", "by", "ensure"],
      turlar: [
        "Thanks for joining quickly. Are we still on track for Thursday's client delivery?",
        "I understand technical issues happen. What has the team been working on, and what's the realistic new date?",
        "Monday works if we communicate clearly. How do we prevent this risk next sprint?"
      ] },
    { id: "hotel", sv: "A2", baslik: "Otelde Oda Sorunu Çözme", rol: "Resepsiyonist (Deniz)",
      gorev: "Odan çok gürültülü ve klima çalışmıyor. 3 mesajda durumu nazikçe anlat, oda değişikliği iste ve kahvaltı saatini sor.",
      hedefYapilar: ["room", "noisy", "air", "change", "please", "could", "breakfast", "quiet"],
      turlar: [
        "Good evening! Welcome to the front desk. How is your stay so far?",
        "I'm very sorry to hear that! Let me check—we have a quiet room on the 5th floor. Would you like to move now?",
        "Here is your new key card for Room 512. Anything else I can help you with?"
      ] },
    { id: "interview", sv: "B1", baslik: "İş Görüşmesinde Deneyim Anlatma", rol: "İşe Alım Uzmanı (Deniz)",
      gorev: "Kendini tanıt, son işinde çözdüğün bir sorunu anlat ve bu pozisyona neden uygun olduğunu söyle.",
      hedefYapilar: ["experience", "worked", "team", "problem", "learned", "because", "interested", "skills"],
      turlar: [
        "Nice to meet you! Could you briefly tell me about your background and current role?",
        "That sounds valuable. Can you share one difficult challenge you solved at work?",
        "Great example. Why are you interested in joining our team?"
      ] },
    { id: "debate", sv: "C1", baslik: "Yönetim Kurulunda Strateji Savunması", rol: "CFO (Deniz)",
      gorev: "Uzaktan çalışma bütçesini savun. İhtiyat dili (hedging) ve bağlaçlar kullanarak (nevertheless, whereas, suggests that) 3 turda ikna et.",
      hedefYapilar: ["suggests", "nevertheless", "whereas", "productivity", "evidence", "retention", "likely", "cost"],
      turlar: [
        "The board is questioning whether remote work truly improves long-term productivity. What's your view?",
        "Fair point on retention, yet some managers argue collaboration suffers. How would you address that?",
        "If we pilot a hybrid policy for six months, what measurable criteria should we evaluate?"
      ] },
    { id: "doctor", sv: "A2", baslik: "Doktorda Şikâyet Anlatma", rol: "Doktor (Deniz)",
      gorev: "İki gündür baş ağrın ve hafif ateşin var. 3 mesajda semptomlarını anlat, alerjin olup olmadığını söyle ve ilaç kullanımını sor.",
      hedefYapilar: ["headache", "fever", "days", "allergy", "medicine", "take", "times", "feel"],
      turlar: [
        "Hello, please have a seat. What brings you in today?",
        "I see. How long have you had these symptoms, and do you have any medication allergies?",
        "I'll prescribe a mild pain reliever and plenty of rest. Do you have any questions about taking it?"
      ] }
  ];

  /* #2 TÜRKÇE L1 GİRİŞİM MİNİ-KLİNİKLERİ */
  var KLINIKLER = [
    { id: "false-friends", ad: "False Friends (Yalancı Eşdeğerler)", ozet: "Türkçedeki benzer kelimelere aldanıp anlam kayması yapma.",
      sorular: [
        { s: "I don't ______ know his address — I was just guessing.", tr: "Adresini aslında bilmiyorum.", dogru: "actually", cel: ["currently", "actively"], acik: "'Actually' = aslında (aktüel/güncel değil; güncel = 'currently')." },
        { s: "Wearing a helmet while cycling is a very ______ decision.", tr: "Bisiklet sürerken kask takmak çok mantıklı bir karar.", dogru: "sensible", cel: ["sensitive", "sympathetic"], acik: "'Sensible' = mantıklı/sağduyulu. Hassas = 'sensitive'." },
        { s: "After months of practice, she ______ passed the C1 exam.", tr: "Aylarca çalıştıktan sonra sonunda C1 sınavını geçti.", dogru: "eventually", cel: ["possibly", "actually"], acik: "'Eventually' = eninde sonunda (olası değil; olası = 'potentially/possibly')." },
        { s: "She was very ______ when she heard about my loss.", tr: "Kaybımı duyunca çok anlayışlı/şefkatli davrandı.", dogru: "sympathetic", cel: ["friendly", "actual"], acik: "'Sympathetic' = anlayışlı/halden anlayan (sempatik/sevimli = 'likeable/charming')." },
        { s: "We need to ______ the conference next Thursday.", tr: "Gelecek perşembe konferansa katılmamız gerekiyor.", dogru: "attend", cel: ["expect", "wait"], acik: "'Attend' = katılmak (beklemek değil)." },
        { s: "Please check the ______ of this jacket — it feels like wool.", tr: "Bu ceketin kumaşına bak — yün gibi.", dogru: "fabric", cel: ["factory", "facility"], acik: "'Fabric' = kumaş (fabrika = 'factory')." }
      ] },
    { id: "be-traps", ad: "Fiil & 'am/is/are' Tuzakları", ozet: "I am agree ❌, I am understand ❌ gibi en kronik Türk öğrenci hataları.",
      sorular: [
        { s: "I completely ______ with your proposal.", tr: "Önerine tamamen katılıyorum.", dogru: "agree", cel: ["am agree", "am agreeing"], acik: "'Agree' zaten fiildir; önüne am/is/are gelmez." },
        { s: "Do you ______ what I mean?", tr: "Ne demek istediğimi anlıyor musun?", dogru: "understand", cel: ["are understand", "understanding"], acik: "'Understand' fiildir; soru/olumsuzda 'do/does' alır, 'are' değil." },
        { s: "______ three cafes on this street.", tr: "Bu sokakta üç kafe var.", dogru: "There are", cel: ["They have", "It has"], acik: "Bir yerde bir şeyin 'var' olduğunu söylerken 'There is / There are' kullanılır." },
        { s: "She ______ in Ankara with her family.", tr: "Ailesiyle Ankara'da yaşıyor.", dogru: "lives", cel: ["is live", "living"], acik: "Geniş zamanda fiilin önüne 'is' gelmez: 'She lives'." },
        { s: "We need to ______ a decision before 5 PM.", tr: "Saat 5'ten önce bir karar vermeliyiz.", dogru: "make", cel: ["do", "give"], acik: "Karar vermek = 'make a decision' (Türkçedeki 'vermek' → give değil!)." }
      ] },
    { id: "prepositions", ad: "Edat Haritası (in / on / at / Ø)", ozet: "Türkçe eklerle birebir örtüşmeyen fiil+edat eşleşmeleri.",
      sorular: [
        { s: "Our timeline ______ the supplier's delivery.", tr: "Takvimimiz tedarikçinin teslimatına bağlı.", dogru: "depends on", cel: ["depends to", "depends from"], acik: "Depend her zaman 'on' alır ('to' veya 'from' değil)." },
        { s: "Let's ______ the budget in tomorrow's meeting.", tr: "Yarınki toplantıda bütçeyi tartışalım.", dogru: "discuss", cel: ["discuss about", "discuss on"], acik: "'Discuss' doğrudan nesne alır; asla 'discuss about' denmez!" },
        { s: "She is really good ______ explaining complex ideas.", tr: "Karmaşık fikirleri açıklamada çok iyi.", dogru: "at", cel: ["in", "on"], acik: "Bir beceride iyi/kötü olmak = 'good at / bad at'." },
        { s: "Could you explain this rule ______ me again?", tr: "Bu kuralı bana tekrar açıklar mısın?", dogru: "to", cel: ["for", "at"], acik: "'Explain something TO someone' — 'explain me' ❌ yanlıştır." },
        { s: "He is married ______ an architect.", tr: "Bir mimarla evli.", dogru: "to", cel: ["with", "by"], acik: "'Married TO someone' (Türkçedeki 'ile' yüzünden 'with' hatası sık yapılır!)." },
        { s: "I always listen ______ podcasts on my commute.", tr: "Yolda hep podcast dinlerim.", dogru: "to", cel: ["at", "— (boş)"], acik: "'Listen' nesne alırken mutlaka 'to' ister." }
      ] },
    { id: "articles", ad: "Tanımlıklar (a / an / the / Ø)", ozet: "Türkçede olmayan 'the' ve sayılamayan isim kuralları.",
      sorular: [
        { s: "My sister is ______ software engineer.", tr: "Kız kardeşim yazılım mühendisi.", dogru: "a", cel: ["the", "— (boş)"], acik: "Meslek söylerken İngilizcede mutlaka 'a/an' kullanılır." },
        { s: "Thank you for giving me such useful ______.", tr: "Bana bu kadar faydalı tavsiye verdiğin için teşekkürler.", dogru: "advice", cel: ["an advice", "advices"], acik: "'Advice / information / furniture' sayılamaz; 'an' ve '-s' almaz!" },
        { s: "______ sun rises in the east.", tr: "Güneş doğudan doğar.", dogru: "The", cel: ["A", "— (boş)"], acik: "Dünyada tek olan varlıklar (the sun, the moon, the internet) 'the' alır." },
        { s: "I usually drink ______ coffee without sugar.", tr: "Kahveyi genellikle şekersiz içerim.", dogru: "— (boş)", cel: ["the", "a"], acik: "Genel anlamda sayılamayan/çoğul isimlerde 'the' kullanılmaz." },
        { s: "Can you pass me ______ salt on the table?", tr: "Masadaki tuzu uzatır mısın?", dogru: "the", cel: ["a", "— (boş)"], acik: "Hangi tuz olduğu belli (masadaki) → 'the salt'." }
      ] },
    { id: "tense-contrast", ad: "Present Perfect vs Past Simple", ozet: "Geçmiş zaman ile şimdiki zaman etkisi arasındaki keskin sınır.",
      sorular: [
        { s: "I ______ to London three years ago.", tr: "Üç yıl önce Londra'ya gittim.", dogru: "went", cel: ["have gone", "have been"], acik: "'ago / yesterday / last night' gibi bitmiş zaman belirteci varsa YALNIZ Past Simple." },
        { s: "She ______ in this company since 2021.", tr: "2021'den beri bu şirkette çalışıyor.", dogru: "has worked", cel: ["worked", "works"], acik: "Geçmişte başlayıp bugün süren durum ('since / for') → Present Perfect." },
        { s: "Have you finished the report ______?", tr: "Raporu henüz bitirdin mi?", dogru: "yet", cel: ["already", "since"], acik: "Soru ve olumsuz cümle sonunda 'henüz' anlamında 'yet' kullanılır." },
        { s: "We ______ online last night, so we're ready.", tr: "Dün gece online check-in yaptık.", dogru: "checked in", cel: ["have checked in", "were check in"], acik: "'last night' belirli geçmiş zamandır → 'checked in'." }
      ] },
    { id: "word-order", ad: "Dolaylı Sorular & Kelime Sırası", ozet: "Soru içinde soru kurarken düz cümle sırasını koruma.",
      sorular: [
        { s: "Could you tell me where ______?", tr: "Bana bankanın nerede olduğunu söyler misin?", dogru: "the bank is", cel: ["is the bank", "does the bank"], acik: "Dolaylı soruda (Could you tell me...) ikinci parça DÜZ cümle sırasıdır." },
        { s: "I don't know what time ______.", tr: "Toplantının saat kaçta başladığını bilmiyorum.", dogru: "the meeting starts", cel: ["does the meeting start", "starts the meeting"], acik: "'I don't know...' sonrası yardımcı fiil başa geçmez." },
        { s: "She speaks English ______.", tr: "İngilizceyi çok akıcı konuşuyor.", dogru: "very fluently", cel: ["very fluent", "fluently very"], acik: "Fiili niteleyen zarftır (fluently) ve nesneden sonra gelir." },
        { s: "Do you know if ______ coming tomorrow?", tr: "Yarın gelip gelmeyeceğini biliyor musun?", dogru: "he is", cel: ["is he", "does he"], acik: "Evet/hayır dolaylı sorusu 'if / whether + özne + fiil' sırasıyla kurulur." }
      ] }
  ];

  /* #3 NATIVE UPGRADE YAZMA GÖREVLERİ + ÇEVRİMDIŞI DOĞALLIK KALIP DENETLEYİCİSİ */
  var YAZMA_GOREVLER = [
    { id: "w-a2", sv: "A2", tur: "Kısa Mesaj (Günlük)", baslik: "Arkadaşını Hafta Sonu Kahvesine Davet Et",
      yonerge: "3–4 cümleyle arkadaşını cumartesi günü kahveye davet et, saat/yer öner ve müsait olup olmadığını sor.",
      model: "Hi Alex! Are you free this Saturday afternoon? I'd love to catch up over coffee at the new cafe near the park around 3 PM. Let me know if that works for you!" },
    { id: "w-b1", sv: "B1", tur: "Deneyim Paragrafı", baslik: "Son Öğrendiğin Bir Beceriyi Anlat",
      yonerge: "4–5 cümleyle son bir yılda geliştirdiğin bir beceriyi, neden başladığını ve karşılaştığın bir zorluğu yaz.",
      model: "Over the past year, I've been working hard on improving my spoken English. Although it felt intimidating at first, practicing for 15 minutes every day made a noticeable difference. The hardest part was thinking directly in English instead of translating from Turkish. However, regular speaking practice has really boosted my confidence." },
    { id: "w-b2", sv: "B2", tur: "Profesyonel İş E-postası", baslik: "Müşteriye Gecikme Bildirimi & Çözüm E-postası",
      yonerge: "5–6 cümlelik resmi/yarı-resmi e-posta yaz: teslimatın 2 gün gecikeceğini bildir, kısa neden ver, yeni tarih taahhüt et ve profesyonel kapanış yap.",
      model: "Dear Ms. Taylor,\n\nI am writing to update you regarding the Q3 analytics report originally scheduled for Thursday. Due to an unexpected data-validation issue, we will need two additional days to ensure complete accuracy. Consequently, we will deliver the finalized report by Monday at 10:00 AM. Please accept our apologies for any inconvenience, and let me know if you would like a brief preview call tomorrow.\n\nBest regards," },
    { id: "w-c1", sv: "C1", tur: "Görüş & Argüman Yazısı", baslik: "Yapay Zekâ ve Dil Öğrenimi (Kısa Görüş)",
      yonerge: "5–7 cümleyle yapay zekânın dil öğrenimindeki fırsat ve sınırlarını ihtiyat dili (hedging) ve bağlaçlarla (whereas, nevertheless, suggests) değerlendir.",
      model: "While AI tools undeniably accelerate vocabulary acquisition and provide low-pressure speaking practice, they are unlikely to replace real human interaction entirely. Recent classroom experience suggests that learners benefit most when algorithmic spacing is combined with authentic communicative tasks. Nevertheless, over-reliance on instant translation can hinder long-term fluency. Therefore, a balanced approach that gradually fades L1 support appears to be the most sustainable path." }
  ];

  var NATIVE_KALIPLAR = [
    { re: /\bmake a meeting\b|\bdo a meeting\b/i, eski: "make/do a meeting", yeni: "hold / schedule a meeting", neden: "Toplantı düzenlemek için 'hold' veya 'schedule' doğaldır." },
    { re: /\bdo a mistake\b/i, eski: "do a mistake", yeni: "make a mistake / overlook a detail", neden: "Hata yapmak 'make a mistake', iş dilinde 'overlook' çok doğaldır." },
    { re: /\bdo a decision\b|\bgive a decision\b/i, eski: "do/give a decision", yeni: "make / reach a decision", neden: "Karar vermek için 'make' veya resmi 'reach a decision' kullanılır." },
    { re: /\bvery big\b/i, eski: "very big", yeni: "significant / substantial / major", neden: "B2–C1 düzeyinde 'very + basit sıfat' yerine güçlü tek sıfat seçilir." },
    { re: /\bvery good\b/i, eski: "very good", yeni: "effective / impressive / compelling", neden: "'Very good' yerine bağlama özel daha keskin sıfatlar doğallık katar." },
    { re: /\bvery important\b/i, eski: "very important", yeni: "crucial / essential / vital", neden: "Akademik ve iş dilinde 'crucial / essential' çok daha güçlüdür." },
    { re: /\bi am agree\b/i, eski: "I am agree", yeni: "I agree / I completely concur", neden: "'Agree' fiildir; önüne 'am' gelmez." },
    { re: /\bbecause of this\b/i, eski: "because of this", yeni: "consequently / as a result / therefore", neden: "B2–C1 yazıda 'because of this' yerine 'consequently / therefore' akışı güçlendirir." },
    { re: /\bi think that\b/i, eski: "I think that", yeni: "From my perspective / It seems likely that", neden: "Sürekli 'I think that' yerine daha olgun görüş kalıpları çeşitlilik katar." },
    { re: /\bgive information\b/i, eski: "give information", yeni: "provide details / brief you on", neden: "İş e-postalarında 'provide details / update you regarding' çok doğaldır." },
    { re: /\bdiscuss about\b/i, eski: "discuss about", yeni: "discuss (edatsız)", neden: "'Discuss' doğrudan nesne alır; 'about' kullanılmaz." },
    { re: /\bsorry for delay\b/i, eski: "sorry for delay", yeni: "apologies for the delay / inconvenience", neden: "Resmi yazışmada 'Please accept my apologies for the delay' standarttır." },
    { re: /\bopen the light\b|\bclose the light\b/i, eski: "open/close the light", yeni: "turn on / turn off the light", neden: "Elektrikli cihazlar için 'turn on/off' kullanılır." }
  ];

  /* #4 MİNİMAL ÇİFTLER & BAĞLANTILI KONUŞMA (CONNECTED SPEECH) */
  var MINIMAL_CIFTLER = [
    { grup: "/iː/ (uzun i) ↔ /ɪ/ (kısa ı-i)", a: "sheep", b: "ship", ipaA: "/ʃiːp/", ipaB: "/ʃɪp/", trA: "koyun", trB: "gemi", ipucu: "'sheep'te dudaklar yana gerilir ve ses uzar; 'ship' çok kısa ve gevşektir." },
    { grup: "/iː/ ↔ /ɪ/", a: "leave", b: "live", ipaA: "/liːv/", ipaB: "/lɪv/", trA: "ayrılmak", trB: "yaşamak", ipucu: "'leave' uzun /iː/, 'live' kısa /ɪ/." },
    { grup: "/iː/ ↔ /ɪ/", a: "feel", b: "fill", ipaA: "/fiːl/", ipaB: "/fɪl/", trA: "hissetmek", trB: "doldurmak", ipucu: "'feel' uzun, 'fill' kısa." },
    { grup: "/θ/ (peltek th) ↔ /s/ veya /t/", a: "think", b: "sink", ipaA: "/θɪŋk/", ipaB: "/sɪŋk/", trA: "düşünmek", trB: "batmak / lavabo", ipucu: "'think' için dil ucu üst dişlerin hemen arasına dokunup hava verir." },
    { grup: "/θ/ ↔ /t/", a: "three", b: "tree", ipaA: "/θriː/", ipaB: "/triː/", trA: "üç", trB: "ağaç", ipucu: "'three' peltek /θ/ ile başlar, sert /t/ değil!" },
    { grup: "/θ/ ↔ /t/", a: "thank", b: "tank", ipaA: "/θæŋk/", ipaB: "/tæŋk/", trA: "teşekkür etmek", trB: "tank / depo", ipucu: "Dil ucunu dişlerin ucuna getir: 'th-ank'." },
    { grup: "/w/ (yuvarlak dudak) ↔ /v/ (diş-dudak)", a: "wine", b: "vine", ipaA: "/waɪn/", ipaB: "/vaɪn/", trA: "şarap", trB: "asma", ipucu: "'w' için dudaklar öpücük gibi yuvarlanır, diş dudağa değmez! 'v'de üst diş alt dudağa değer." },
    { grup: "/w/ ↔ /v/", a: "west", b: "vest", ipaA: "/wɛst/", ipaB: "/vɛst/", trA: "batı", trB: "yelek", ipucu: "w = yuvarlak dudak, v = diş-dudak." },
    { grup: "/æ/ (açık e-a) ↔ /ɛ/ (kısa e)", a: "bad", b: "bed", ipaA: "/bæd/", ipaB: "/bɛd/", trA: "kötü", trB: "yatak", ipucu: "'bad'de çene belirgin biçimde aşağı düşer; 'bed' daha kapalı ve kısadır." },
    { grup: "Kelime Vurgusu (İsim ↔ Fiil)", a: "PREsent", b: "preSENT", ipaA: "/ˈprɛzənt/", ipaB: "/prɪˈzɛnt/", trA: "hediye / şimdiki (isim)", trB: "sunmak (fiil)", ipucu: "İki heceli pek çok kelimede İSİM ilk hecede, FİİL ikinci hecede vurgulanır." }
  ];

  var BAGLANTILI_KONUSMA = [
    { dogal: "I'm gonna call you back in five.", resmi: "I am going to call you back in five.", kisa: "gonna = going to", tr: "Beş dakika içinde seni geri arayacağım." },
    { dogal: "I should've checked the schedule earlier.", resmi: "I should have checked the schedule earlier.", kisa: "should've = should have", tr: "Programı daha önce kontrol etmeliydim." },
    { dogal: "Didja get my email this morning?", resmi: "Did you get my email this morning?", kisa: "didja = did you", tr: "Bu sabah e-postamı aldın mı?" },
    { dogal: "I kinda agree with what she said.", resmi: "I kind of agree with what she said.", kisa: "kinda = kind of", tr: "Söylediklerine bir bakıma katılıyorum." },
    { dogal: "We've gotta wrap this up before noon.", resmi: "We have got to finish this before noon.", kisa: "gotta = got to", tr: "Bunu öğleden önce bitirmemiz gerekiyor." },
    { dogal: "Lemme check the exact numbers for you.", resmi: "Let me check the exact numbers for you.", kisa: "lemme = let me", tr: "Senin için kesin rakamlara bir bakayım." },
    { dogal: "Would've been easier if we'd met online.", resmi: "It would have been easier if we had met online.", kisa: "would've = would have", tr: "Çevrimiçi görüşseydik daha kolay olurdu." },
    { dogal: "Whatcha working on right now?", resmi: "What are you working on right now?", kisa: "whatcha = what are you", tr: "Şu an ne üzerinde çalışıyorsun?" }
  ];

  /* =========================================================================
     EKRAN YÖNETİCİSİ
     ========================================================================= */
  var SEKMELER = [
    { id: "gorev", ad: "🎯 Gerçek Görev" },
    { id: "klinik", ad: "🩺 L1 & Leech Kliniği" },
    { id: "yazma", ad: "✍️ Native Upgrade" },
    { id: "fonetik", ad: "🎧 Minimal Çiftler" },
    { id: "derinlik", ad: "🌳 Kelime Derinliği" },
    { id: "mezuniyet", ad: "🎓 Seviye Mezuniyeti" }
  ];

  function aktifSekme() {
    var h = (location.hash || "#gorev").replace(/^#/, "").split("/")[0];
    return SEKMELER.some(function (x) { return x.id === h; }) ? h : "gorev";
  }

  function sekmeCiz() {
    var nav = document.getElementById("plTabs"); if (!nav) return;
    var akt = aktifSekme();
    nav.innerHTML = SEKMELER.map(function (s) {
      return '<a class="pl-tab" role="tab" href="#' + s.id + '" aria-selected="' + (s.id === akt) + '">' + esc(s.ad) + "</a>";
    }).join("");
  }

  function rota() {
    var root = document.getElementById("plRoot"); if (!root) return;
    sekmeCiz();
    var s = aktifSekme();
    if (s === "gorev") gorevEkrani(root);
    else if (s === "klinik") klinikEkrani(root);
    else if (s === "yazma") yazmaEkrani(root);
    else if (s === "fonetik") fonetikEkrani(root);
    else if (s === "derinlik") derinlikEkrani(root);
    else if (s === "mezuniyet") mezuniyetEkrani(root);
  }

  /* =========================================================================
     1) ÜNİTE SONU GERÇEK HAYAT GÖREVİ (4 BOYUTLU RUBRİK)
     ========================================================================= */
  function gorevEkrani(root) {
    var q = new URLSearchParams(location.search);
    var birim = q.get("birim") || "";
    var sv = seviye();
    var ozel = null;
    if (birim) {
      var canDo = (global.DHPedagoji && DHPedagoji.canDo) ? DHPedagoji.canDo(birim) : "";
      var kisa = birim.replace(/^[ABC][12]-M\d+\s*/i, "").trim() || birim;
      ozel = {
        id: "birim-" + birim, sv: (birim.slice(0, 2) || sv),
        baslik: kisa + " — Gerçek Hayat Görevi",
        rol: "Deniz (Senaryo Partneri)",
        gorev: (canDo || ("Bu bölümdeki yapıları gerçek bir durumda kullan.")) + " Deniz ile 3 tur İngilizce yazışarak görevi tamamla.",
        hedefYapilar: kisa.toLowerCase().split(/\W+/).filter(function (w) { return w.length >= 4; }).concat(["because", "would", "could", "have", "please"]),
        turlar: [
          "Hi! Let's practice '" + kisa + "' in a real-life situation. Start by explaining your situation or request clearly.",
          "Got it! Could you give me a bit more detail or propose your next step?",
          "That makes sense. How would you wrap this up politely and confirm the plan?"
        ],
        birim: birim
      };
    }

    if (ozel) return gorevOynat(root, ozel);

    root.innerHTML = '<div class="pl-card"><h2>Ünite Sonu Gerçek Hayat Görevleri (CEFR Can-Do)</h2>' +
      '<p class="pl-sub">Çoktan seçmeli test yerine Deniz ile 3 turluk gerçek iletişim görevi yap; 4 boyutlu CEFR rubriğiyle (Görev Başarısı · Hedef Yapı · Akıcılık · Doğallık) değerlendirme al.</p>' +
      '<div class="pl-grid" style="margin-top:14px">' +
      GOREVLER.map(function (g) {
        return '<button type="button" class="pl-tile" data-gid="' + g.id + '"><span class="pl-badge">' + esc(g.sv) + '</span><b>' + esc(g.baslik) + '</b><small>' + esc(g.gorev) + "</small></button>";
      }).join("") + "</div></div>";
    $$("[data-gid]", root).forEach(function (b) {
      b.onclick = function () {
        var g = GOREVLER.find(function (x) { return x.id === b.getAttribute("data-gid"); });
        if (g) gorevOynat(root, g);
      };
    });
  }

  function gorevOynat(root, g) {
    var tur = 0, gecmis = [{ kim: "o", metin: g.turlar[0] }], kullaniciYanitlari = [];
    root.innerHTML = '<div class="pl-card">' +
      '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px"><span class="pl-badge">' + esc(g.sv) + ' · Gerçek Görev</span><button type="button" class="pl-btn ghost" id="plGeri">← Görev listesi</button></div>' +
      '<h2>' + esc(g.baslik) + '</h2>' +
      '<p class="pl-sub" style="margin-bottom:12px"><b>Görev:</b> ' + esc(g.gorev) + '</p>' +
      '<div class="pl-chat" id="plChat"></div>' +
      '<div id="plGirdiAlan"><textarea class="pl-textarea" id="plCevap" style="min-height:82px" placeholder="İngilizce yanıtını yaz… (ör. 1–2 tam cümle)"></textarea>' +
      '<div class="pl-row" style="margin-top:8px"><button type="button" class="pl-btn" id="plGonder">Gönder (Tur 1/3)</button><button type="button" class="pl-btn sec" id="plDinle">🔊 Son mesajı dinle</button></div></div>' +
      '<div id="plSonuc"></div></div>';

    $("#plGeri", root).onclick = function () { history.replaceState(null, "", "#gorev"); gorevEkrani(root); };
    function chatCiz() {
      var c = $("#plChat", root);
      c.innerHTML = gecmis.map(function (m) {
        return '<div class="pl-msg ' + m.kim + '"><b>' + (m.kim === "o" ? esc(g.rol) : "Sen") + ':</b><br>' + esc(m.metin) + "</div>";
      }).join("");
      c.scrollTop = c.scrollHeight;
    }
    chatCiz();
    konus(g.turlar[0], 0.96);
    $("#plDinle", root).onclick = function () {
      var son = gecmis.filter(function (m) { return m.kim === "o"; }).pop();
      if (son) konus(son.metin, 0.96);
    };

    $("#plGonder", root).onclick = async function () {
      var inp = $("#plCevap", root), txt = (inp.value || "").trim();
      if (txt.length < 4) return;
      var btn = $("#plGonder", root); btn.disabled = true;
      gecmis.push({ kim: "sen", metin: txt });
      kullaniciYanitlari.push(txt);
      inp.value = "";
      tur++;
      chatCiz();

      if (tur < 3) {
        var yanit = g.turlar[tur];
        if (aiVar()) {
          var aiY = await aiSor(
            "You are " + g.rol + " in a CEFR " + g.sv + " roleplay (" + g.baslik + "). Reply naturally in 1-2 short English sentences, keeping the task moving. No Turkish.",
            "History:\n" + gecmis.map(function (m) { return (m.kim === "o" ? "Partner: " : "Learner: ") + m.metin; }).join("\n")
          , 120);
          if (aiY && aiY.length > 8 && aiY.length < 280) yanit = aiY.trim();
        }
        gecmis.push({ kim: "o", metin: yanit });
        chatCiz(); konus(yanit, 0.96);
        btn.disabled = false; btn.textContent = "Gönder (Tur " + (tur + 1) + "/3)";
        inp.focus();
      } else {
        $("#plGirdiAlan", root).hidden = true;
        $("#plSonuc", root).innerHTML = '<p class="pl-sub">4 boyutlu CEFR rubriği hesaplanıyor…</p>';
        degerlendirGorev(g, kullaniciYanitlari, $("#plSonuc", root));
      }
    };
  }

  async function degerlendirGorev(g, yanitlar, kap) {
    var birlesik = yanitlar.join(" ");
    var kelimeler = birlesik.trim().split(/\s+/).filter(Boolean);
    var hedefEs = (g.hedefYapilar || []).filter(function (k) { return birlesik.toLowerCase().indexOf(k.toLowerCase()) >= 0; });
    var baglaclar = (birlesik.match(/\b(because|however|although|therefore|since|while|so|but|if|would|could|please)\b/gi) || []).length;
    var calque = NATIVE_KALIPLAR.filter(function (k) { return k.re.test(birlesik); });

    /* Çevrimdışı taban rubrik */
    var r = {
      gorev: Math.min(100, Math.max(45, 50 + yanitlar.length * 12 + Math.min(14, kelimeler.length / 2))),
      yapi: Math.min(100, Math.max(40, 45 + hedefEs.length * 14)),
      akicilik: Math.min(100, Math.max(45, 50 + Math.min(30, kelimeler.length) + baglaclar * 6)),
      dogallik: Math.min(100, Math.max(45, 82 - calque.length * 14 + Math.min(15, baglaclar * 4))),
      yorum: "3 turu eksiksiz tamamladın (" + kelimeler.length + " kelime). " +
        (hedefEs.length ? "Göreve uygun anahtar ifadeler kullandın: " + hedefEs.slice(0, 4).join(", ") + ". " : "Göreve özel anahtar kelimeleri (ör. " + g.hedefYapilar.slice(0, 3).join(", ") + ") daha sık ekle. ") +
        (calque.length ? "Doğallık önerisi: '" + calque[0].eski + "' yerine '" + calque[0].yeni + "'." : "Doğal ve anlaşılır bir üslup kurdun."),
      yukseltme: calque.length ? calque.map(function (c) { return c.eski + " → " + c.yeni + " (" + c.neden + ")"; }).join("\n") : ""
    };

    if (aiVar()) {
      var aiHam = await aiSor(
        "Sen deneyimli bir CEFR değerlendiricisi ve Türk öğrencilerin İngilizce koçusun. Yalnız JSON döndür. Noktalama/büyük harf puan kırmaz.",
        'Görev (' + g.sv + '): ' + g.gorev + '\nÖğrencinin 3 turdaki yanıtları:\n- ' + yanitlar.join("\n- ") +
        '\nJSON: {"gorev":0-100,"yapi":0-100,"akicilik":0-100,"dogallik":0-100,"yorum":"2-3 kısa Türkçe değerlendirme cümlesi","yukseltme":"En zayıf 1 cümleyi daha doğal (native) hâle çevir: Eski → Yeni"}',
        420
      );
      var j = jsonCoz(aiHam);
      if (j && typeof j.gorev === "number") {
        r.gorev = Math.round(j.gorev); r.yapi = Math.round(j.yapi || r.yapi);
        r.akicilik = Math.round(j.akicilik || r.akicilik); r.dogallik = Math.round(j.dogallik || r.dogallik);
        if (j.yorum) r.yorum = String(j.yorum);
        if (j.yukseltme) r.yukseltme = String(j.yukseltme);
      }
    }

    var ort = Math.round((r.gorev + r.yapi + r.akicilik + r.dogallik) / 4);
    cevapYay(ort >= 65, "konusma", g.baslik, birlesik.slice(0, 200));
    if (g.birim && global.DHIlerleme && DHIlerleme.isle && ort >= 65) {
      try { DHIlerleme.isle(g.birim, "sohbet", { skor: ort, kaynak: "pedagoji-gorev" }); } catch (e) {}
    }

    function bar(ad, val) {
      return '<div class="pl-rub-item"><div class="pl-row" style="justify-content:space-between"><b>' + ad + '</b><span>%' + Math.round(val) + '</span></div><div class="pl-rub-bar"><i style="width:' + Math.round(val) + '%"></i></div></div>';
    }
    kap.innerHTML = '<div style="margin-top:12px;padding:14px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1">' +
      '<div class="pl-row" style="justify-content:space-between"><span class="pl-badge ' + (ort >= 70 ? "ok" : "warn") + '">Görev Skoru: %' + ort + '</span><b>' + (ort >= 80 ? "Mükemmel İletişim!" : ort >= 65 ? "Görev Tamamlandı!" : "Bir Tur Daha Deneyelim") + '</b></div>' +
      '<div class="pl-rubric">' + bar("Görev Başarısı", r.gorev) + bar("Hedef Yapı", r.yapi) + bar("Akıcılık", r.akicilik) + bar("Doğallık", r.dogallik) + '</div>' +
      '<p style="margin:8px 0">' + esc(r.yorum) + '</p>' +
      (r.yukseltme ? '<div style="padding:10px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:14px"><b>✨ Native Upgrade:</b><br>' + esc(r.yukseltme).replace(/\n/g, "<br>") + '</div>' : '') +
      '<div class="pl-row" style="margin-top:12px"><button type="button" class="pl-btn" id="plTekrarG">Tekrar dene</button><a class="pl-btn sec" href="./dilsahne.html">Öğrenme yoluna dön</a></div></div>';
    $("#plTekrarG", kap).onclick = function () { gorevOynat(document.getElementById("plRoot"), g); };
  }

  /* =========================================================================
     2) TÜRKÇE L1 GİRİŞİM MİNİ-KLİNİKLERİ & LEECH KURTARMA
     ========================================================================= */
  function klinikEkrani(root) {
    var q = new URLSearchParams(location.search);
    var tur = q.get("tur") || "", leechCumle = q.get("leech") || "";
    if (tur) {
      var es = KLINIKLER.find(function (k) { return k.id === tur; });
      if (es) return klinikOynat(root, es, leechCumle);
    }
    root.innerHTML = '<div class="pl-card"><h2>Türkçe L1 Girişim Mini-Klinikleri &amp; Sülük Kart Kurtarma</h2>' +
      '<p class="pl-sub">Türkçe düşünen öğrencilerin en sık takıldığı 6 kalıp için 2 dakikalık hedefli klinikler. Aynı cümleyi ezberlemek yerine altındaki kuralı yepyeni örneklerle kalıcılaştır.</p>' +
      (leechCumle ? '<div style="margin:10px 0;padding:12px;border-radius:12px;background:#fef3c7;border:1px solid #fcd34d"><b>🧲 Zorlanan Kart:</b> “' + esc(leechCumle) + '” — İlgili kliniği seçip kuralı yeni örneklerle pekiştir.</div>' : '') +
      '<div class="pl-grid" style="margin-top:14px">' +
      KLINIKLER.map(function (k) {
        return '<button type="button" class="pl-tile" data-kid="' + k.id + '"><span class="pl-badge warn">' + k.sorular.length + ' soru · 2 dk</span><b>' + esc(k.ad) + '</b><small>' + esc(k.ozet) + '</small></button>';
      }).join("") + "</div></div>";
    $$("[data-kid]", root).forEach(function (b) {
      b.onclick = function () {
        var k = KLINIKLER.find(function (x) { return x.id === b.getAttribute("data-kid"); });
        if (k) klinikOynat(root, k, leechCumle);
      };
    });
  }

  function klinikOynat(root, kl, leechCumle) {
    var sorular = karistir(kl.sorular), idx = 0, dogru = 0;
    function ciz() {
      if (idx >= sorular.length) {
        var yuzde = Math.round(dogru / sorular.length * 100);
        root.innerHTML = '<div class="pl-card"><span class="pl-badge ' + (yuzde >= 75 ? "ok" : "warn") + '">Klinik Tamamlandı · %' + yuzde + '</span>' +
          '<h2 style="margin-top:8px">' + esc(kl.ad) + '</h2>' +
          '<p>' + dogru + '/' + sorular.length + ' doğru. ' + (yuzde >= 80 ? 'Bu L1 tuzağını başarıyla aştın!' : 'Yanlış yaptığın kuralı yarın tekrar kısa bir turla pekiştir.') + '</p>' +
          '<div class="pl-row"><button type="button" class="pl-btn" id="plKlTekrar">Yeniden çöz</button><button type="button" class="pl-btn sec" id="plKlListe">Tüm klinikler</button></div></div>';
        $("#plKlTekrar", root).onclick = function () { klinikOynat(root, kl, leechCumle); };
        $("#plKlListe", root).onclick = function () { history.replaceState(null, "", "#klinik"); klinikEkrani(root); };
        return;
      }
      var q = sorular[idx], ops = karistir([q.dogru].concat(q.cel));
      root.innerHTML = '<div class="pl-card">' +
        '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px"><span class="pl-badge warn">' + esc(kl.ad) + ' · ' + (idx + 1) + '/' + sorular.length + '</span><button type="button" class="pl-btn ghost" id="plKlCik">← Liste</button></div>' +
        '<p style="font-size:20px;font-weight:700;margin:10px 0 4px">' + esc(q.s) + '</p>' +
        '<p class="pl-sub" style="margin-bottom:14px">' + esc(q.tr) + '</p>' +
        ops.map(function (o, i) { return '<button type="button" class="pl-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div id="plKlGeri"></div></div>';
      $("#plKlCik", root).onclick = function () { history.replaceState(null, "", "#klinik"); klinikEkrani(root); };
      $$(".pl-op", root).forEach(function (b) {
        b.onclick = function () {
          var v = ops[+b.getAttribute("data-i")], ok = v === q.dogru;
          if (ok) dogru++;
          $$(".pl-op", root).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.dogru) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          var tam = q.s.replace("______", q.dogru === "— (boş)" ? "" : q.dogru).replace(/\s{2,}/g, " ");
          konus(tam, 0.96);
          cevapYay(ok, "dilbilgisi", tam, v);
          $("#plKlGeri", root).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7" : "#fee2e2") + '"><b>' + (ok ? "✓ Doğru!" : "✗ Doğrusu: " + esc(q.dogru)) + '</b><p style="margin:6px 0 10px;font-size:14px">' + esc(q.acik) + '</p><button type="button" class="pl-btn" id="plKlIleri">Devam →</button></div>';
          $("#plKlIleri", root).onclick = function () { idx++; ciz(); };
        };
      });
    }
    ciz();
  }

  /* =========================================================================
     3) "NATIVE UPGRADE" YAZMA STÜDYOSU
     ========================================================================= */
  function yazmaEkrani(root) {
    var sv = seviye();
    var varsayilan = YAZMA_GOREVLER.find(function (w) { return w.sv === sv; }) || YAZMA_GOREVLER[1];
    yazmaCiz(root, varsayilan);
  }

  function yazmaCiz(root, g) {
    root.innerHTML = '<div class="pl-card">' +
      '<div class="pl-row" style="margin-bottom:10px">' + YAZMA_GOREVLER.map(function (w) {
        return '<button type="button" class="pl-btn ' + (w.id === g.id ? "" : "ghost") + '" data-wid="' + w.id + '">' + esc(w.sv + " · " + w.tur) + "</button>";
      }).join("") + '</div>' +
      '<h2>' + esc(g.baslik) + '</h2>' +
      '<p class="pl-sub" style="margin-bottom:12px">' + esc(g.yonerge) + '</p>' +
      '<textarea class="pl-textarea" id="plYazMetin" placeholder="İngilizce metnini buraya yaz (en az 3 cümle)…"></textarea>' +
      '<div class="pl-row" style="margin-top:10px"><button type="button" class="pl-btn" id="plYazKontrol">✨ Değerlendir &amp; Native Upgrade</button><button type="button" class="pl-btn sec" id="plYazOrnek">Örnek doğal metni gör</button></div>' +
      '<div id="plYazSonuc" style="margin-top:14px"></div></div>';

    $$("[data-wid]", root).forEach(function (b) {
      b.onclick = function () {
        var w = YAZMA_GOREVLER.find(function (x) { return x.id === b.getAttribute("data-wid"); });
        if (w) yazmaCiz(root, w);
      };
    });
    $("#plYazOrnek", root).onclick = function () {
      $("#plYazSonuc", root).innerHTML = '<div style="padding:14px;border-radius:14px;background:#ecfdf5;border:1px solid #a7f3d0"><b>🌟 Örnek Native Yanıt (' + esc(g.sv) + '):</b><p style="white-space:pre-line;margin:8px 0">' + esc(g.model) + '</p><button type="button" class="pl-btn sec" id="plModDinle">🔊 Dinle</button></div>';
      $("#plModDinle", root).onclick = function () { konus(g.model, 0.94); };
    };
    $("#plYazKontrol", root).onclick = async function () {
      var metin = ($("#plYazMetin", root).value || "").trim();
      if (metin.split(/\s+/).filter(Boolean).length < 8) {
        $("#plYazSonuc", root).innerHTML = '<p style="color:#b91c1c;font-weight:700">Değerlendirme için en az 2–3 cümle (8+ kelime) yaz.</p>';
        return;
      }
      var btn = $("#plYazKontrol", root); btn.disabled = true; btn.textContent = "Analiz ediliyor…";
      var calques = NATIVE_KALIPLAR.filter(function (k) { return k.re.test(metin); });
      var wc = metin.split(/\s+/).filter(Boolean).length;
      var baglac = (metin.match(/\b(however|although|therefore|consequently|moreover|whereas|while|because|since|nevertheless)\b/gi) || []).length;
      var formal = /^(B2|C1)$/.test(g.sv);

      var sonuc = {
        puan: Math.min(96, Math.max(52, 58 + Math.min(20, Math.round(wc / 2)) + baglac * 5 - calques.length * 10)),
        duzeltme: calques.length ? calques.map(function (c) { return "• " + c.eski + " → " + c.yeni + " (" + c.neden + ")"; }).join("\n") : "Belirgin Türkçe kalıp hatası yakalanmadı.",
        native: g.model,
        not: "Kelime sayısı: " + wc + " · Akış bağlacı: " + baglac + (formal ? " · Resmi/akademik üslupta bağlaç çeşitliliği ve net kapanış önemlidir." : " · Günlük samimi akış korunmuş.")
      };

      if (aiVar()) {
        var aiHam = await aiSor(
          "Sen CEFR yazma değerlendiricisi ve Native Upgrade editörüsün. Yalnız JSON döndür. B2/C1 resmi yazıda üslup ve noktalama önerisini nazik ikinci katman olarak ver.",
          'Görev (' + g.sv + ' · ' + g.tur + '): ' + g.yonerge + '\nÖğrenci metni:\n"""\n' + metin + '\n"""\n' +
          'JSON: {"puan":0-100,"duzeltme":"Varsa dilbilgisi/edat hataları (Türkçe, madde madde)","native":"Öğrencinin AYNI anlamını koruyarak anadili İngilizce olan birinin yazacağı en doğal yükseltilmiş İngilizce metin","not":"Neden daha doğal olduğunu 2 kısa Türkçe cümleyle açıkla"}',
          650
        );
        var j = jsonCoz(aiHam);
        if (j && j.native) {
          sonuc.puan = typeof j.puan === "number" ? Math.round(j.puan) : sonuc.puan;
          sonuc.duzeltme = String(j.duzeltme || sonuc.duzeltme);
          sonuc.native = String(j.native);
          sonuc.not = String(j.not || sonuc.not);
        }
      }

      btn.disabled = false; btn.textContent = "✨ Değerlendir & Native Upgrade";
      cevapYay(sonuc.puan >= 70, "yazma", g.baslik, metin.slice(0, 240));
      $("#plYazSonuc", root).innerHTML =
        '<div style="padding:14px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1">' +
        '<span class="pl-badge ' + (sonuc.puan >= 75 ? "ok" : "warn") + '">Yazma Puanı: %' + sonuc.puan + '</span>' +
        '<div class="pl-compare"><div class="sen-box"><b>Senin Metnin</b><p style="white-space:pre-line;margin:6px 0 0">' + esc(metin) + '</p></div>' +
        '<div class="nat-box"><b>✨ Native Upgrade (Daha Doğal)</b><p style="white-space:pre-line;margin:6px 0 0">' + esc(sonuc.native) + '</p><button type="button" class="pl-btn sec" id="plNatSes" style="margin-top:8px">🔊 Doğal hâlini dinle</button></div></div>' +
        '<p style="white-space:pre-line;margin:8px 0"><b>Hata &amp; İnce Ayar:</b>\n' + esc(sonuc.duzeltme) + '</p>' +
        '<p class="pl-sub"><b>Koç Notu:</b> ' + esc(sonuc.not) + '</p></div>';
      $("#plNatSes", root).onclick = function () { konus(sonuc.native, 0.94); };
    };
  }

  /* =========================================================================
     4) MİNİMAL ÇİFTLER & BAĞLANTILI KONUŞMA (CONNECTED SPEECH)
     ========================================================================= */
  function fonetikEkrani(root) {
    var altMod = "minimal";
    function ciz() {
      root.innerHTML = '<div class="pl-card"><h2>Minimal Çiftler &amp; Bağlantılı Konuşma Kulak Eğitimi</h2>' +
        '<p class="pl-sub">Önce kulağını eğit (hangisini duydun?), sonra iki sesi art arda söyle. B1–C1 için doğal konuşmadaki birleşmeleri (gonna, would\'ve, didja) yakala.</p>' +
        '<div class="pl-row" style="margin:12px 0"><button type="button" class="pl-btn ' + (altMod === "minimal" ? "" : "ghost") + '" id="plFm1">👂 Minimal Çiftler</button><button type="button" class="pl-btn ' + (altMod === "baglanti" ? "" : "ghost") + '" id="plFm2">🔗 Bağlantılı Konuşma (Connected Speech)</button></div>' +
        '<div id="plFonAlan"></div></div>';
      $("#plFm1", root).onclick = function () { altMod = "minimal"; ciz(); };
      $("#plFm2", root).onclick = function () { altMod = "baglanti"; ciz(); };
      if (altMod === "minimal") minimalOynat($("#plFonAlan", root));
      else baglantiliOynat($("#plFonAlan", root));
    }
    ciz();
  }

  function minimalOynat(kap) {
    var liste = karistir(MINIMAL_CIFTLER).slice(0, 6), idx = 0, dogru = 0;
    function soru() {
      if (idx >= liste.length) {
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7"><b>🎉 Kulak Eğitimi Tamamlandı: ' + dogru + '/' + liste.length + '</b><p style="margin:6px 0 10px">Ses farklarını düzenli dinlemek telaffuzu doğrudan iyileştirir.</p><button type="button" class="pl-btn" id="plMinTek">Yeni 6 çift</button></div>';
        $("#plMinTek", kap).onclick = function () { minimalOynat(kap); };
        return;
      }
      var c = liste[idx], hedefA = Math.random() < 0.5, hedef = hedefA ? c.a : c.b;
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc">' +
        '<span class="pl-badge">' + esc(c.grup) + ' · ' + (idx + 1) + '/' + liste.length + '</span>' +
        '<div class="pl-row" style="margin:14px 0"><button type="button" class="pl-btn ok" id="plMinCal">🔊 Kelimeyi Dinle</button><button type="button" class="pl-btn sec" id="plMinYavas">🐢 Yavaş (0.65×)</button></div>' +
        '<p class="pl-sub" style="margin-bottom:10px">Hangisini duydun?</p>' +
        '<div class="pl-compare"><button type="button" class="pl-op" data-sec="a"><b>' + esc(c.a) + '</b> <small>' + esc(c.ipaA) + ' · ' + esc(c.trA) + '</small></button>' +
        '<button type="button" class="pl-op" data-sec="b"><b>' + esc(c.b) + '</b> <small>' + esc(c.ipaB) + ' · ' + esc(c.trB) + '</small></button></div>' +
        '<div id="plMinGeri"></div></div>';
      $("#plMinCal", kap).onclick = function () { konus(hedef.toLowerCase(), 0.94); };
      $("#plMinYavas", kap).onclick = function () { konus(hedef.toLowerCase(), 0.65); };
      setTimeout(function () { konus(hedef.toLowerCase(), 0.94); }, 200);
      $$("[data-sec]", kap).forEach(function (b) {
        b.onclick = function () {
          var s = b.getAttribute("data-sec"), ok = (s === "a") === hedefA;
          if (ok) dogru++;
          $$("[data-sec]", kap).forEach(function (x) {
            x.disabled = true;
            var isDogru = (x.getAttribute("data-sec") === "a") === hedefA;
            if (isDogru) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis");
          });
          cevapYay(ok, "dinleme", hedef, s === "a" ? c.a : c.b);
          $("#plMinGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7" : "#fee2e2") + '">' +
            '<b>' + (ok ? "✓ Doğru duydun: " : "✗ Okunan: ") + esc(hedef) + '</b>' +
            '<p style="margin:6px 0">' + esc(c.ipucu) + '</p>' +
            '<div class="pl-row"><button type="button" class="pl-btn sec" id="plMinKars">🔊 İkisini art arda dinle &amp; tekrarla</button><button type="button" class="pl-btn" id="plMinSon">Sonraki →</button></div></div>';
          $("#plMinKars", kap).onclick = function () { konus(c.a.toLowerCase() + ". ... " + c.b.toLowerCase(), 0.85); };
          $("#plMinSon", kap).onclick = function () { idx++; soru(); };
        };
      });
    }
    soru();
  }

  function baglantiliOynat(kap) {
    var liste = karistir(BAGLANTILI_KONUSMA), idx = 0, dogru = 0;
    function soru() {
      if (idx >= liste.length) {
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7"><b>🎉 Bağlantılı Konuşma Tamam: ' + dogru + '/' + liste.length + '</b><p style="margin:6px 0 10px">Artık doğal hızdaki filmlerde ve toplantılarda bu birleşmeleri çok daha rahat yakalarsın.</p><button type="button" class="pl-btn" id="plBgTek">Tekrar çalış</button></div>';
        $("#plBgTek", kap).onclick = function () { baglantiliOynat(kap); };
        return;
      }
      var q = liste[idx];
      var diger = karistir(BAGLANTILI_KONUSMA.filter(function (x) { return x !== q; })).slice(0, 2).map(function (x) { return x.resmi; });
      var ops = karistir([q.resmi].concat(diger));
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc">' +
        '<span class="pl-badge">' + (idx + 1) + '/' + liste.length + ' · Doğal Konuşma Akışı</span>' +
        '<p style="font-size:19px;font-weight:800;margin:10px 0 6px">“' + esc(q.dogal) + '”</p>' +
        '<div class="pl-row" style="margin-bottom:12px"><button type="button" class="pl-btn ok" id="plBgCal">🔊 Doğal hızda dinle</button><span class="pl-badge warn">' + esc(q.kisa) + '</span></div>' +
        '<p class="pl-sub" style="margin-bottom:8px">Bu ifadenin açık/standart yazılı hâli hangisi?</p>' +
        ops.map(function (o, i) { return '<button type="button" class="pl-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div id="plBgGeri"></div></div>';
      $("#plBgCal", kap).onclick = function () { konus(q.resmi, 1.12); };
      setTimeout(function () { konus(q.resmi, 1.1); }, 200);
      $$(".pl-op", kap).forEach(function (b) {
        b.onclick = function () {
          var v = ops[+b.getAttribute("data-i")], ok = v === q.resmi;
          if (ok) dogru++;
          $$(".pl-op", kap).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.resmi) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          cevapYay(ok, "dinleme", q.resmi, v);
          $("#plBgGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7" : "#fee2e2") + '"><b>' + (ok ? "✓ Harika!" : "✗ Standart hâli: " + esc(q.resmi)) + '</b><p style="margin:6px 0 10px">' + esc(q.tr) + '</p><button type="button" class="pl-btn" id="plBgSon">Devam →</button></div>';
          $("#plBgSon", kap).onclick = function () { idx++; soru(); };
        };
      });
    }
    soru();
  }

  /* =========================================================================
     5) KELİME DERİNLİĞİ: KELİME AİLESİ · EŞDİZİM · RESMİYET ÖLÇEĞİ
     ========================================================================= */
  function derinlikEkrani(root) {
    var KD = global.DHKelimeDerinlik;
    if (!KD) { root.innerHTML = '<div class="pl-card">Kelime derinliği verisi yüklenemedi.</div>'; return; }
    var mod = "aile";
    function ciz() {
      root.innerHTML = '<div class="pl-card"><h2>Kelime Derinliği Stüdyosu</h2>' +
        '<p class="pl-sub">Sadece Türkçe karşılık ezberlemek yetmez: kelimenin ailesini (fiil/isim/sıfat/zarf), doğal eşdizimini (collocation) ve resmiyet tonunu (register) kazan.</p>' +
        '<div class="pl-row" style="margin:12px 0">' +
        '<button type="button" class="pl-btn ' + (mod === "aile" ? "" : "ghost") + '" data-dm="aile">🌳 Kelime Ailesi</button>' +
        '<button type="button" class="pl-btn ' + (mod === "esdizim" ? "" : "ghost") + '" data-dm="esdizim">🧩 Eşdizim (Collocation)</button>' +
        '<button type="button" class="pl-btn ' + (mod === "resmiyet" ? "" : "ghost") + '" data-dm="resmiyet">🎩 Resmiyet Ölçeği</button></div>' +
        '<div id="plDerAlan"></div></div>';
      $$("[data-dm]", root).forEach(function (b) { b.onclick = function () { mod = b.getAttribute("data-dm"); ciz(); }; });
      if (mod === "aile") aileOynat($("#plDerAlan", root), KD);
      else if (mod === "esdizim") esdizimOynat($("#plDerAlan", root), KD);
      else resmiyetGoster($("#plDerAlan", root), KD);
    }
    ciz();
  }

  function aileOynat(kap, KD) {
    var l = karistir(KD.AILELER).slice(0, 6), idx = 0, dogru = 0;
    function soru() {
      if (idx >= l.length) {
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7"><b>🎉 Kelime Ailesi Tamam: ' + dogru + '/' + l.length + '</b><p style="margin:6px 0 10px">Kökten türetme becerisi okuma ve yazma hızını katlar.</p><button type="button" class="pl-btn" id="plAiTek">Yeni 6 aile</button></div>';
        $("#plAiTek", kap).onclick = function () { aileOynat(kap, KD); };
        return;
      }
      var q = l[idx], ops = karistir(q.sec);
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc">' +
        '<span class="pl-badge">Kök: ' + esc(q.kok) + ' (' + esc(q.tr) + ') · ' + (idx + 1) + '/' + l.length + '</span>' +
        '<p style="font-size:19px;font-weight:700;margin:12px 0">' + esc(q.ornek) + '</p>' +
        ops.map(function (o, i) { return '<button type="button" class="pl-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div id="plAiGeri"></div></div>';
      $$(".pl-op", kap).forEach(function (b) {
        b.onclick = function () {
          var v = ops[+b.getAttribute("data-i")], ok = v === q.cevap; if (ok) dogru++;
          $$(".pl-op", kap).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.cevap) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          var tam = q.ornek.replace("______", q.cevap); konus(tam, 0.96); cevapYay(ok, "kelime", tam, v);
          $("#plAiGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7" : "#fee2e2") + '">' +
            '<b>' + (ok ? "✓ Doğru!" : "✗ Doğrusu: " + esc(q.cevap)) + '</b>' +
            '<p style="margin:6px 0 10px;font-size:13.5px"><b>Aile:</b> Fiil: <code>' + esc(q.v) + '</code> · İsim: <code>' + esc(q.n) + '</code> · Sıfat: <code>' + esc(q.adj) + '</code> · Zarf: <code>' + esc(q.adv) + '</code></p>' +
            '<button type="button" class="pl-btn" id="plAiSon">Devam →</button></div>';
          $("#plAiSon", kap).onclick = function () { idx++; soru(); };
        };
      });
    }
    soru();
  }

  function esdizimOynat(kap, KD) {
    var l = karistir(KD.ESDIZIMLER).slice(0, 6), idx = 0, dogru = 0;
    function soru() {
      if (idx >= l.length) {
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7"><b>🎉 Eşdizim Turu Tamam: ' + dogru + '/' + l.length + '</b><p style="margin:6px 0 10px">Doğal eşdizimler İngilizceni anında daha akıcı gösterir.</p><button type="button" class="pl-btn" id="plEsTek">Yeni 6 eşdizim</button></div>';
        $("#plEsTek", kap).onclick = function () { esdizimOynat(kap, KD); };
        return;
      }
      var q = l[idx], ops = karistir([q.bos].concat(q.cel));
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc">' +
        '<span class="pl-badge ok">Eşdizim · ' + (idx + 1) + '/' + l.length + '</span>' +
        '<p style="font-size:19px;font-weight:700;margin:10px 0 4px">' + esc(q.cumle) + '</p>' +
        '<p class="pl-sub" style="margin-bottom:12px">' + esc(q.tr) + '</p>' +
        ops.map(function (o, i) { return '<button type="button" class="pl-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div id="plEsGeri"></div></div>';
      $$(".pl-op", kap).forEach(function (b) {
        b.onclick = function () {
          var v = ops[+b.getAttribute("data-i")], ok = v === q.bos; if (ok) dogru++;
          $$(".pl-op", kap).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.bos) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          var tam = q.cumle.replace("______", q.bos); konus(tam, 0.96); cevapYay(ok, "kelime", tam, v);
          $("#plEsGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7" : "#fee2e2") + '">' +
            '<b>' + (ok ? "✓ " : "✗ ") + esc(q.dogru) + '</b> <span style="opacity:.8">(<s>' + esc(q.yanlis) + '</s> ❌)</span>' +
            '<p style="margin:6px 0 10px;font-size:14px">' + esc(q.not) + '</p>' +
            '<button type="button" class="pl-btn" id="plEsSon">Devam →</button></div>';
          $("#plEsSon", kap).onclick = function () { idx++; soru(); };
        };
      });
    }
    soru();
  }

  function resmiyetGoster(kap, KD) {
    kap.innerHTML = '<p class="pl-sub" style="margin-bottom:10px">Aynı fikri arkadaşına söylerken başka, iş e-postasında başka söylersin. Satıra tıklayıp sesini dinle:</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' + KD.RESMIYET.map(function (r) {
        return '<div style="padding:12px;border-radius:12px;border:1px solid #e2e8f0;background:#fff">' +
          '<div style="font-size:12.5px;color:#475569;font-weight:700;margin-bottom:6px">' + esc(r.tr) + '</div>' +
          '<div class="pl-row">' +
          '<button type="button" class="pl-btn ghost" data-say="' + esc(r.gunluk) + '" style="font-size:13px;padding:7px 11px">💬 Günlük: ' + esc(r.gunluk) + '</button>' +
          '<button type="button" class="pl-btn sec" data-say="' + esc(r.notr) + '" style="font-size:13px;padding:7px 11px">📘 Nötr: ' + esc(r.notr) + '</button>' +
          '<button type="button" class="pl-btn ok" data-say="' + esc(r.resmi) + '" style="font-size:13px;padding:7px 11px">🎩 Resmi: ' + esc(r.resmi) + '</button>' +
          '</div></div>';
      }).join("") + "</div>";
    $$("[data-say]", kap).forEach(function (b) { b.onclick = function () { konus(b.getAttribute("data-say"), 0.94); }; });
  }

  /* =========================================================================
     6) CEFR SEVİYE MEZUNİYETİ + HAFTALIK 30 SN REFLEKSİYON
     ========================================================================= */
  var SIRA = ["A1", "A2", "B1", "B2", "C1"];
  function mezuniyetEkrani(root) {
    var sv = seviye(), idx = SIRA.indexOf(sv), sonraki = (idx >= 0 && idx < SIRA.length - 1) ? SIRA[idx + 1] : null;
    root.innerHTML = '<div class="pl-card">' +
      '<span class="pl-badge ok">Mevcut Seviyen: ' + esc(sv) + '</span>' +
      '<h2 style="margin-top:8px">' + (sonraki ? (sv + ' → ' + sonraki + ' Seviye Mezuniyet Sınavı') : 'C1 İleri Düzey Ustalık Kontrolü') + '</h2>' +
      '<p class="pl-sub">4 beceriyi (Dinleme · Bağlam · Dilbilgisi/Eşdizim · Üretim) ölçen 8 soruluk kısa mezuniyet kontrolü. %75 ve üzeri alırsan seviyen resmen ' + esc(sonraki || "C1") + ' olarak yükseltilir!</p>' +
      '<div class="pl-row" style="margin-top:14px"><button type="button" class="pl-btn ok" id="plMezBas">🎓 Mezuniyet Sınavını Başlat (8 soru)</button></div>' +
      '<div id="plMezAlan" style="margin-top:14px"></div></div>' +
      '<div class="pl-card" id="plRefKart"></div>';

    refleksiyonCiz($("#plRefKart", root));
    $("#plMezBas", root).onclick = function () { mezuniyetBaslat($("#plMezAlan", root), sv, sonraki); };
  }

  function mezuniyetBaslat(kap, sv, sonraki) {
    kap.innerHTML = '<p class="pl-sub">Seviye soruları hazırlanıyor…</p>';
    var KD = global.DHKelimeDerinlik;
    var klSor = karistir([].concat.apply([], KLINIKLER.map(function (k) { return k.sorular; }))).slice(0, 3);
    var esSor = KD ? karistir(KD.ESDIZIMLER).slice(0, 2) : [];
    var aiSor2 = KD ? karistir(KD.AILELER).slice(0, 2) : [];
    var fonSor = karistir(MINIMAL_CIFTLER).slice(0, 1);

    var sorular = [];
    fonSor.forEach(function (c) {
      var h = Math.random() < 0.5 ? c.a : c.b;
      sorular.push({ tur: "Dinleme (Minimal Çift)", ses: h.toLowerCase(), metin: "Dinlediğin kelime hangisi?", ops: [c.a, c.b], dogru: h });
    });
    klSor.forEach(function (q) {
      sorular.push({ tur: "Dilbilgisi & L1 Kontrol", ses: q.s.replace("______", q.dogru === "— (boş)" ? "" : q.dogru), metin: q.s, alt: q.tr, ops: karistir([q.dogru].concat(q.cel)), dogru: q.dogru });
    });
    esSor.forEach(function (q) {
      sorular.push({ tur: "Doğal Eşdizim", ses: q.cumle.replace("______", q.bos), metin: q.cumle, alt: q.tr, ops: karistir([q.bos].concat(q.cel)), dogru: q.bos });
    });
    aiSor2.forEach(function (q) {
      sorular.push({ tur: "Kelime Ailesi (Bağlam)", ses: q.ornek.replace("______", q.cevap), metin: q.ornek, alt: "Kök: " + q.kok, ops: karistir(q.sec), dogru: q.cevap });
    });

    var i = 0, dogru = 0;
    function ciz() {
      if (i >= sorular.length) {
        var skor = Math.round(dogru / sorular.length * 100), gecti = skor >= 75;
        if (gecti && sonraki) {
          try {
            if (global.DHIlerleme && DHIlerleme.seviyeYaz) DHIlerleme.seviyeYaz(sonraki);
            else if (global.DHProfile && DHProfile.setLevel) DHProfile.setLevel(sonraki);
          } catch (e) {}
        }
        kap.innerHTML = '<div style="padding:18px;border-radius:16px;background:' + (gecti ? "#dcfce7" : "#fef3c7") + ';border:1px solid ' + (gecti ? "#86efac" : "#fcd34d") + '">' +
          '<h3>' + (gecti ? (sonraki ? '🎉 Tebrikler! ' + esc(sonraki) + ' Seviyesine Yükseldin!' : '🎉 C1 Ustalığını Doğruladın!') : '📊 Sonuç: %' + skor + ' (Geçiş için %75 gerekir)') + '</h3>' +
          '<p>' + dogru + '/' + sorular.length + ' doğru. ' + (gecti ? 'Tüm dersler, Deniz koç planı ve Konuşkan artık yeni seviyene göre uyarlandı.' : 'Eksik kalan konuları L1 Kliniği ve Kelime Derinliği ile pekiştirip tekrar dene.') + '</p>' +
          '<a class="pl-btn" href="./dilsahne.html">Öğrenme yoluna git →</a></div>';
        return;
      }
      var q = sorular[i];
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc">' +
        '<span class="pl-badge">' + esc(q.tur) + ' · ' + (i + 1) + '/' + sorular.length + '</span>' +
        (q.tur.indexOf("Dinleme") === 0 ? '<div style="margin:12px 0"><button type="button" class="pl-btn ok" id="plMzSes">🔊 Dinle</button></div>' : '') +
        '<p style="font-size:18px;font-weight:700;margin:10px 0 4px">' + esc(q.metin) + '</p>' +
        (q.alt ? '<p class="pl-sub" style="margin-bottom:10px">' + esc(q.alt) + '</p>' : '') +
        q.ops.map(function (o, k) { return '<button type="button" class="pl-op" data-k="' + k + '">' + esc(o) + '</button>'; }).join("") + '</div>';
      var sb = $("#plMzSes", kap);
      if (sb) { sb.onclick = function () { konus(q.ses, 0.94); }; setTimeout(function () { konus(q.ses, 0.94); }, 200); }
      $$(".pl-op", kap).forEach(function (b) {
        b.onclick = function () {
          var v = q.ops[+b.getAttribute("data-k")], ok = v === q.dogru; if (ok) dogru++;
          $$(".pl-op", kap).forEach(function (x, j) { x.disabled = true; if (q.ops[j] === q.dogru) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          cevapYay(ok, "dilbilgisi", q.metin, v);
          setTimeout(function () { i++; ciz(); }, 750);
        };
      });
    }
    ciz();
  }

  /* HAFTALIK 30 SN ÜSTBİLİŞ (REFLEKSİYON) KARTI */
  var REF_K = "dh-hafta-refleksiyon-v1";
  var REF_SECENEKLER = [
    "Dinlerken doğal hızı kaçırdım",
    "Konuşurken aklıma kelime gelmedi",
    "Edat ve zaman seçimi karıştı",
    "Yazarken cümlelerim yeterince doğal olmadı",
    "Bu hafta vakit bulmakta zorlandım"
  ];
  function refleksiyonCiz(kap) {
    var kay = null; try { kay = JSON.parse(localStorage.getItem(REF_K) || "null"); } catch (e) {}
    var buHafta = kay && (Date.now() - (+kay.t || 0) < 6 * 86400000);
    kap.innerHTML = '<span class="pl-badge">🧠 Haftalık 30 Sn Refleksiyon</span>' +
      '<h3 style="margin-top:8px">Bu hafta İngilizcede en çok hangi durumda zorlandın?</h3>' +
      '<p class="pl-sub" style="margin-bottom:10px">Seçimin doğrudan Deniz’in koç beynine kaydedilir ve gelecek haftanın planına yön verir.</p>' +
      (buHafta ? '<p style="padding:10px 12px;border-radius:10px;background:#dcfce7;font-size:14px"><b>✓ Bu haftaki yanıtın kaydedildi:</b> ' + esc(kay.metin) + '</p>' : '') +
      '<div class="pl-row" style="margin-bottom:10px">' + REF_SECENEKLER.map(function (t) {
        return '<button type="button" class="pl-btn ghost" data-ref="' + esc(t) + '" style="font-size:13px;padding:8px 12px">' + esc(t) + '</button>';
      }).join("") + '</div>' +
      '<div class="pl-row"><input id="plRefOzel" type="text" placeholder="Veya kendi kısa notunu yaz…" style="flex:1;min-width:180px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font:inherit"><button type="button" class="pl-btn" id="plRefKaydet">Deniz’e bildir</button></div>' +
      '<p class="pl-sub" id="plRefDurum" role="status" aria-live="polite" style="margin-top:8px"></p>';

    function kaydet(metin) {
      metin = String(metin || "").trim(); if (!metin) return;
      try { localStorage.setItem(REF_K, JSON.stringify({ t: Date.now(), metin: metin })); } catch (e) {}
      if (global.DHKocBeyin && DHKocBeyin.notEkle) {
        try { DHKocBeyin.notEkle({ metin: "Haftalık refleksiyon: " + metin.slice(0, 180), kaynak: "kullanici" }); } catch (e) {}
      }
      var dm = $("#plRefDurum", kap);
      if (dm) dm.textContent = "✓ Deniz not aldı: gelecek planın bu zorluğa göre uyarlanacak.";
    }
    $$("[data-ref]", kap).forEach(function (b) { b.onclick = function () { kaydet(b.getAttribute("data-ref")); }; });
    $("#plRefKaydet", kap).onclick = function () { var i = $("#plRefOzel", kap); if (i && i.value.trim()) { kaydet(i.value); i.value = ""; } };
  }

  function baslat() {
    global.addEventListener("hashchange", rota);
    rota();
  }

  global.DHPedLab = {
    SURUM: "1",
    baslat: baslat,
    rota: rota,
    refleksiyonCiz: refleksiyonCiz,
    GOREVLER: GOREVLER,
    KLINIKLER: KLINIKLER,
    MINIMAL_CIFTLER: MINIMAL_CIFTLER,
    BAGLANTILI_KONUSMA: BAGLANTILI_KONUSMA
  };
})(typeof window !== "undefined" ? window : globalThis);
