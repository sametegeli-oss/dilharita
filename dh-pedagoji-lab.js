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
    { id: "karne", ad: "📊 CEFR Karnem" },
    { id: "golgeleme", ad: "🎙️ Gölgeleme & Hız" },
    { id: "gunun-metni", ad: "📰 Günün Metni" },
    { id: "fiiller", ad: "🎬 1180+ Hareketli Fiil" },
    { id: "gif-uret", ad: "✨ GIF Üretici" },
    { id: "atlas", ad: "🎨 6 Kavram Atlası" },
    { id: "sahne-canli", ad: "🎭 Canlı Eylem Odası" },
    { id: "oyunlar", ad: "🕹️ Görsel Oyunlar" },
    { id: "interaktif", ad: "⚡ İnteraktif Lab (5)" },
    { id: "sahneler", ad: "🏠 12 Sahne" },
    { id: "gorsel", ad: "🗺️ Görsel Gramer" },
    { id: "roman", ad: "💬 Çizgi Roman" },
    { id: "betimle", ad: "📸 Resim Betimle" },
    { id: "gorev", ad: "🎯 Gerçek Görev" },
    { id: "klinik", ad: "🩺 L1 & Leech" },
    { id: "yazma", ad: "✍️ Native Upgrade" },
    { id: "fonetik", ad: "🎧 Minimal Çiftler" },
    { id: "derinlik", ad: "🌳 Zihin Haritası" },
    { id: "mezuniyet", ad: "🎓 Mezuniyet" }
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
    if (s === "karne") cefrKarneEkrani(root);
    else if (s === "golgeleme") golgelemeEkrani(root);
    else if (s === "gunun-metni") gununMetniEkrani(root);
    else if (s === "fiiller") { if (global.DHFiilMotoru && DHFiilMotoru.kur) DHFiilMotoru.kur(root, { konus: konus }); else root.innerHTML = '<div class="pl-card">Fiil motoru yüklenemedi.</div>'; }
    else if (s === "gif-uret") { if (global.DHGifUretici && DHGifUretici.kur) DHGifUretici.kur(root); else root.innerHTML = '<div class="pl-card">GIF üretici yüklenemedi.</div>'; }
    else if (s === "atlas") { if (global.DHKavramAtlas && DHKavramAtlas.atlasKur) DHKavramAtlas.atlasKur(root, { konus: konus }); else root.innerHTML = '<div class="pl-card">Kavram atlası yüklenemedi.</div>'; }
    else if (s === "sahne-canli") { if (global.DHKavramAtlas && DHKavramAtlas.sandboxKur) DHKavramAtlas.sandboxKur(root, { konus: konus }); else root.innerHTML = '<div class="pl-card">Canlı eylem odası yüklenemedi.</div>'; }
    else if (s === "oyunlar") { if (global.DHOyunLab && DHOyunLab.kur) DHOyunLab.kur(root, { konus: konus }); else root.innerHTML = '<div class="pl-card">Görsel oyunlar yüklenemedi.</div>'; }
    else if (s === "interaktif") { if (global.DHInteraktif && DHInteraktif.kur) DHInteraktif.kur(root, { konus: konus }); else root.innerHTML = '<div class="pl-card">İnteraktif laboratuvar yüklenemedi.</div>'; }
    else if (s === "gorev") gorevEkrani(root);
    else if (s === "gorsel") gorselGramerEkrani(root);
    else if (s === "sahneler") sahneKesfiEkrani(root);
    else if (s === "roman") { if (global.DHGorsel && DHGorsel.cizgiRomanKur) DHGorsel.cizgiRomanKur(root, konus); else root.innerHTML = '<div class="pl-card">Çizgi roman yüklenemedi.</div>'; }
    else if (s === "betimle") resimBetimleEkrani(root);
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
    /* v750: Çizgi roman atmosfer kapağı + gerçek karakter avatarı */
    var kapakHtml = "";
    try {
      var sf = global.DHGorsel && DHGorsel.sahneFor(g.baslik + " " + g.rol);
      if (sf && sf.tip === "svg" && global.DHSahneler) {
        kapakHtml = '<div class="pl-comic-head">' + DHSahneler.svgCiz(DHSahneler.bul(sf.id), { kapak: true }) + '<div class="pl-comic-cap">🎬 ' + esc(g.rol) + ' · ' + esc(g.baslik) + '</div></div>';
      } else if (sf && sf.src) {
        kapakHtml = '<div class="pl-comic-head"><img src="' + esc(sf.src) + '" alt="' + esc(sf.ad || g.baslik) + '"><div class="pl-comic-cap">🎬 ' + esc(g.rol) + ' · ' + esc(g.baslik) + '</div></div>';
      }
    } catch (e) {}
    var avUrl = (global.DHGorsel && DHGorsel.avatarFor) ? DHGorsel.avatarFor(g.rol + " " + g.baslik) : "./assets/avatars_v3/teacher/idle.webp";
    root.innerHTML = '<div class="pl-card">' +
      '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px"><span class="pl-badge">' + esc(g.sv) + ' · Gerçek Görev</span><button type="button" class="pl-btn ghost" id="plGeri">← Görev listesi</button></div>' +
      kapakHtml +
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
        if (m.kim === "o") {
          return '<div class="pl-msg-row"><img class="pl-av" src="' + esc(avUrl) + '" alt="' + esc(g.rol) + '"><div class="pl-msg o"><b>' + esc(g.rol) + ':</b><br>' + esc(m.metin) + "</div></div>";
        }
        return '<div class="pl-msg-row sen"><div class="pl-msg sen"><b>Sen:</b><br>' + esc(m.metin) + "</div></div>";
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
    kap.innerHTML = '<div style="margin-top:12px;padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
      '<div class="pl-row" style="justify-content:space-between"><span class="pl-badge ' + (ort >= 70 ? "ok" : "warn") + '">Görev Skoru: %' + ort + '</span><b>' + (ort >= 80 ? "Mükemmel İletişim!" : ort >= 65 ? "Görev Tamamlandı!" : "Bir Tur Daha Deneyelim") + '</b></div>' +
      '<div class="pl-rubric">' + bar("Görev Başarısı", r.gorev) + bar("Hedef Yapı", r.yapi) + bar("Akıcılık", r.akicilik) + bar("Doğallık", r.dogallik) + '</div>' +
      '<p style="margin:8px 0;color:#0f172a">' + esc(r.yorum) + '</p>' +
      (r.yukseltme ? '<div style="padding:10px 12px;border-radius:10px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;font-size:14px"><b>✨ Native Upgrade:</b><br>' + esc(r.yukseltme).replace(/\n/g, "<br>") + '</div>' : '') +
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
      (leechCumle ? '<div style="margin:10px 0;padding:12px;border-radius:12px;background:#fef3c7;color:#78350f;border:1px solid #fcd34d"><b>🧲 Zorlanan Kart:</b> “' + esc(leechCumle) + '” — İlgili kliniği seçip kuralı yeni örneklerle pekiştir.</div>' : '') +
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
          $("#plKlGeri", root).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + '"><b>' + (ok ? "✓ Doğru!" : "✗ Doğrusu: " + esc(q.dogru)) + '</b><p style="margin:6px 0 10px;font-size:14px;color:inherit">' + esc(q.acik) + '</p><button type="button" class="pl-btn" id="plKlIleri">Devam →</button></div>';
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
      $("#plYazSonuc", root).innerHTML = '<div style="padding:14px;border-radius:14px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0"><b>🌟 Örnek Native Yanıt (' + esc(g.sv) + '):</b><p style="white-space:pre-line;margin:8px 0;color:#0f172a">' + esc(g.model) + '</p><button type="button" class="pl-btn sec" id="plModDinle">🔊 Dinle</button></div>';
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
        '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
        '<span class="pl-badge ' + (sonuc.puan >= 75 ? "ok" : "warn") + '">Yazma Puanı: %' + sonuc.puan + '</span>' +
        '<div class="pl-compare"><div class="sen-box"><b>Senin Metnin</b><p style="white-space:pre-line;margin:6px 0 0;color:inherit">' + esc(metin) + '</p></div>' +
        '<div class="nat-box"><b>✨ Native Upgrade (Daha Doğal)</b><p style="white-space:pre-line;margin:6px 0 0;color:inherit">' + esc(sonuc.native) + '</p><button type="button" class="pl-btn sec" id="plNatSes" style="margin-top:8px">🔊 Doğal hâlini dinle</button></div></div>' +
        '<p style="white-space:pre-line;margin:8px 0;color:#0f172a"><b>Hata &amp; İnce Ayar:</b>\n' + esc(sonuc.duzeltme) + '</p>' +
        '<p class="pl-sub" style="color:#334155"><b>Koç Notu:</b> ' + esc(sonuc.not) + '</p></div>';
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
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7;color:#14532d"><b>🎉 Kulak Eğitimi Tamamlandı: ' + dogru + '/' + liste.length + '</b><p style="margin:6px 0 10px;color:#14532d">Ses farklarını düzenli dinlemek telaffuzu doğrudan iyileştirir.</p><button type="button" class="pl-btn" id="plMinTek">Yeni 6 çift</button></div>';
        $("#plMinTek", kap).onclick = function () { minimalOynat(kap); };
        return;
      }
      var c = liste[idx], hedefA = Math.random() < 0.5, hedef = hedefA ? c.a : c.b;
      var agizDiy = (global.DHGorsel && DHGorsel.fonetikCiftDiyagram) ? DHGorsel.fonetikCiftDiyagram(c.grup) : "";
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
        '<span class="pl-badge">' + esc(c.grup) + ' · ' + (idx + 1) + '/' + liste.length + '</span>' +
        '<div class="pl-row" style="margin:14px 0"><button type="button" class="pl-btn ok" id="plMinCal">🔊 Kelimeyi Dinle</button><button type="button" class="pl-btn sec" id="plMinYavas">🐢 Yavaş (0.65×)</button></div>' +
        '<p class="pl-sub" style="margin-bottom:10px;color:#334155">Hangisini duydun?</p>' +
        '<div class="pl-compare"><button type="button" class="pl-op" data-sec="a"><b>' + esc(c.a) + '</b> <small>' + esc(c.ipaA) + ' · ' + esc(c.trA) + '</small></button>' +
        '<button type="button" class="pl-op" data-sec="b"><b>' + esc(c.b) + '</b> <small>' + esc(c.ipaB) + ' · ' + esc(c.trB) + '</small></button></div>' +
        (agizDiy ? '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:13px;font-weight:700;color:#5b3fd6">👄 Ağız &amp; dil konumu şemasını gör</summary>' + agizDiy + '</details>' : '') +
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
          $("#plMinGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + '">' +
            '<b>' + (ok ? "✓ Doğru duydun: " : "✗ Okunan: ") + esc(hedef) + '</b>' +
            '<p style="margin:6px 0;color:inherit">' + esc(c.ipucu) + '</p>' +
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
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7;color:#14532d"><b>🎉 Bağlantılı Konuşma Tamam: ' + dogru + '/' + liste.length + '</b><p style="margin:6px 0 10px;color:#14532d">Artık doğal hızdaki filmlerde ve toplantılarda bu birleşmeleri çok daha rahat yakalarsın.</p><button type="button" class="pl-btn" id="plBgTek">Tekrar çalış</button></div>';
        $("#plBgTek", kap).onclick = function () { baglantiliOynat(kap); };
        return;
      }
      var q = liste[idx];
      var diger = karistir(BAGLANTILI_KONUSMA.filter(function (x) { return x !== q; })).slice(0, 2).map(function (x) { return x.resmi; });
      var ops = karistir([q.resmi].concat(diger));
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
        '<span class="pl-badge">' + (idx + 1) + '/' + liste.length + ' · Doğal Konuşma Akışı</span>' +
        '<p style="font-size:19px;font-weight:800;margin:10px 0 6px;color:#0f172a">“' + esc(q.dogal) + '”</p>' +
        '<div class="pl-row" style="margin-bottom:12px"><button type="button" class="pl-btn ok" id="plBgCal">🔊 Doğal hızda dinle</button><span class="pl-badge warn">' + esc(q.kisa) + '</span></div>' +
        '<p class="pl-sub" style="margin-bottom:8px;color:#334155">Bu ifadenin açık/standart yazılı hâli hangisi?</p>' +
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
          $("#plBgGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + '"><b>' + (ok ? "✓ Harika!" : "✗ Standart hâli: " + esc(q.resmi)) + '</b><p style="margin:6px 0 10px;color:inherit">' + esc(q.tr) + '</p><button type="button" class="pl-btn" id="plBgSon">Devam →</button></div>';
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
    var mod = "harita";
    function ciz() {
      root.innerHTML = '<div class="pl-card"><h2>Kelime Derinliği &amp; Zihin Haritası Stüdyosu</h2>' +
        '<p class="pl-sub">Sadece Türkçe karşılık ezberlemek yetmez: kök etrafında dallanan görsel zihin haritasını, doğal eşdizimleri ve resmiyet termometresini gör.</p>' +
        '<div class="pl-row" style="margin:12px 0">' +
        '<button type="button" class="pl-btn ' + (mod === "harita" ? "" : "ghost") + '" data-dm="harita">🧠 Görsel Zihin Haritası</button>' +
        '<button type="button" class="pl-btn ' + (mod === "aile" ? "" : "ghost") + '" data-dm="aile">🌳 Kelime Ailesi Testi</button>' +
        '<button type="button" class="pl-btn ' + (mod === "esdizim" ? "" : "ghost") + '" data-dm="esdizim">🧩 Eşdizim</button>' +
        '<button type="button" class="pl-btn ' + (mod === "resmiyet" ? "" : "ghost") + '" data-dm="resmiyet">🌡️ Resmiyet Termometresi</button></div>' +
        '<div id="plDerAlan"></div></div>';
      $$("[data-dm]", root).forEach(function (b) { b.onclick = function () { mod = b.getAttribute("data-dm"); ciz(); }; });
      if (mod === "harita") zihinHaritasiEkrani($("#plDerAlan", root), KD);
      else if (mod === "aile") aileOynat($("#plDerAlan", root), KD);
      else if (mod === "esdizim") esdizimOynat($("#plDerAlan", root), KD);
      else resmiyetGoster($("#plDerAlan", root), KD);
    }
    ciz();
  }

  function zihinHaritasiEkrani(kap, KD) {
    var sec = 0;
    function ciz() {
      var a = KD.AILELER[sec];
      var svg = (global.DHGorsel && DHGorsel.zihinHaritasi) ? DHGorsel.zihinHaritasi(a) : "";
      kap.innerHTML = '<div class="pl-row" style="margin-bottom:10px">' + KD.AILELER.map(function (x, i) {
        return '<button type="button" class="pl-btn ' + (i === sec ? "" : "ghost") + '" data-zh="' + i + '" style="padding:6px 11px;font-size:13px">' + esc(x.kok) + '</button>';
      }).join("") + '</div>' +
      '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
      svg +
      '<p class="pl-sub" style="text-align:center;margin:4px 0 0;color:#334155">Dallardaki herhangi bir kelimeye dokunarak sesli telaffuzunu dinle.</p>' +
      '<p style="text-align:center;margin:8px 0 0;font-size:14px;color:#0f172a"><b>Örnek:</b> ' + esc(String(a.ornek || "").replace("______", a.cevap)) + '</p>' +
      '<div style="text-align:center;margin-top:8px"><button type="button" class="pl-btn sec" id="plZhSes">🔊 Örnek cümleyi dinle</button></div></div>';
      $$("[data-zh]", kap).forEach(function (b) { b.onclick = function () { sec = +b.getAttribute("data-zh"); ciz(); }; });
      $$("[data-say-node]", kap).forEach(function (n) { n.onclick = function () { var w = n.getAttribute("data-say-node"); if (w) konus(w, 0.92); }; });
      var bs = $("#plZhSes", kap); if (bs) bs.onclick = function () { konus(String(a.ornek || "").replace("______", a.cevap), 0.95); };
    }
    ciz();
  }

  function aileOynat(kap, KD) {
    var l = karistir(KD.AILELER).slice(0, 6), idx = 0, dogru = 0;
    function soru() {
      if (idx >= l.length) {
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7;color:#14532d"><b>🎉 Kelime Ailesi Tamam: ' + dogru + '/' + l.length + '</b><p style="margin:6px 0 10px;color:#14532d">Kökten türetme becerisi okuma ve yazma hızını katlar.</p><button type="button" class="pl-btn" id="plAiTek">Yeni 6 aile</button></div>';
        $("#plAiTek", kap).onclick = function () { aileOynat(kap, KD); };
        return;
      }
      var q = l[idx], ops = karistir(q.sec);
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
        '<span class="pl-badge">Kök: ' + esc(q.kok) + ' (' + esc(q.tr) + ') · ' + (idx + 1) + '/' + l.length + '</span>' +
        '<p style="font-size:19px;font-weight:700;margin:12px 0;color:#0f172a">' + esc(q.ornek) + '</p>' +
        ops.map(function (o, i) { return '<button type="button" class="pl-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div id="plAiGeri"></div></div>';
      $$(".pl-op", kap).forEach(function (b) {
        b.onclick = function () {
          var v = ops[+b.getAttribute("data-i")], ok = v === q.cevap; if (ok) dogru++;
          $$(".pl-op", kap).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.cevap) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          var tam = q.ornek.replace("______", q.cevap); konus(tam, 0.96); cevapYay(ok, "kelime", tam, v);
          $("#plAiGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + '">' +
            '<b>' + (ok ? "✓ Doğru!" : "✗ Doğrusu: " + esc(q.cevap)) + '</b>' +
            ((global.DHGorsel && DHGorsel.zihinHaritasi) ? DHGorsel.zihinHaritasi(q) : '') +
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
        kap.innerHTML = '<div style="padding:14px;border-radius:14px;background:#dcfce7;color:#14532d"><b>🎉 Eşdizim Turu Tamam: ' + dogru + '/' + l.length + '</b><p style="margin:6px 0 10px;color:#14532d">Doğal eşdizimler İngilizceni anında daha akıcı gösterir.</p><button type="button" class="pl-btn" id="plEsTek">Yeni 6 eşdizim</button></div>';
        $("#plEsTek", kap).onclick = function () { esdizimOynat(kap, KD); };
        return;
      }
      var q = l[idx], ops = karistir([q.bos].concat(q.cel));
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
        '<span class="pl-badge ok">Eşdizim · ' + (idx + 1) + '/' + l.length + '</span>' +
        '<p style="font-size:19px;font-weight:700;margin:10px 0 4px;color:#0f172a">' + esc(q.cumle) + '</p>' +
        '<p class="pl-sub" style="margin-bottom:12px;color:#334155">' + esc(q.tr) + '</p>' +
        ops.map(function (o, i) { return '<button type="button" class="pl-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div id="plEsGeri"></div></div>';
      $$(".pl-op", kap).forEach(function (b) {
        b.onclick = function () {
          var v = ops[+b.getAttribute("data-i")], ok = v === q.bos; if (ok) dogru++;
          $$(".pl-op", kap).forEach(function (x, j) { x.disabled = true; if (ops[j] === q.bos) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
          var tam = q.cumle.replace("______", q.bos); konus(tam, 0.96); cevapYay(ok, "kelime", tam, v);
          $("#plEsGeri", kap).innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + '">' +
            '<b>' + (ok ? "✓ " : "✗ ") + esc(q.dogru) + '</b> <span style="opacity:.85">(<s>' + esc(q.yanlis) + '</s> ❌)</span>' +
            '<p style="margin:6px 0 10px;font-size:14px;color:inherit">' + esc(q.not) + '</p>' +
            '<button type="button" class="pl-btn" id="plEsSon">Devam →</button></div>';
          $("#plEsSon", kap).onclick = function () { idx++; soru(); };
        };
      });
    }
    soru();
  }

  function resmiyetGoster(kap, KD) {
    kap.innerHTML = '<p class="pl-sub" style="margin-bottom:10px">Aynı fikri arkadaşına söylerken başka, iş e-postasında başka söylersin. Renkli ton termometresindeki ifadelere tıklayıp sesini dinle:</p>' +
      '<div style="display:flex;flex-direction:column;gap:10px">' + KD.RESMIYET.map(function (r) {
        var term = (global.DHGorsel && DHGorsel.resmiyetOlcegi) ? DHGorsel.resmiyetOlcegi(r) : "";
        return '<div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
          '<div style="font-size:13.5px;color:#0f172a;font-weight:800;margin-bottom:4px">' + esc(r.tr) + '</div>' +
          term +
          '<div class="pl-row" style="margin-top:8px">' +
          '<button type="button" class="pl-btn ghost" data-say="' + esc(r.gunluk) + '" style="font-size:12.5px;padding:6px 10px">🔊 Günlük</button>' +
          '<button type="button" class="pl-btn sec" data-say="' + esc(r.notr) + '" style="font-size:12.5px;padding:6px 10px">🔊 Nötr</button>' +
          '<button type="button" class="pl-btn ok" data-say="' + esc(r.resmi) + '" style="font-size:12.5px;padding:6px 10px">🔊 Resmi</button>' +
          '</div></div>';
      }).join("") + "</div>";
    $$("[data-say]", kap).forEach(function (b) { b.onclick = function () { konus(b.getAttribute("data-say"), 0.94); }; });
  }

  /* =========================================================================
     v750) GÖRSEL GRAMER LABORATUVARI (#gorsel)
     Zaman Çizelgeleri · Edat Mekân Şeması · Canlı Sözdizimi Renk Blokları
     ========================================================================= */
  function gorselGramerEkrani(root) {
    var G = global.DHGorsel;
    if (!G) { root.innerHTML = '<div class="pl-card">Görsel kütüphane yüklenemedi.</div>'; return; }
    var alt = "surukle";
    function ciz() {
      root.innerHTML = '<div class="pl-card"><h2>Görsel Gramer &amp; Tonlama Laboratuvarı</h2>' +
        '<p class="pl-sub">Soyut kuralları dokunarak, sürükleyerek, zaman çizelgesi ve cümle melodisiyle tek bakışta kavra.</p>' +
        '<div class="pl-row" style="margin:12px 0">' +
          '<button type="button" class="pl-btn ' + (alt === "surukle" ? "" : "ghost") + '" data-gv="surukle">🎯 Sürükle-Bırak Edat</button>' +
          '<button type="button" class="pl-btn ' + (alt === "zaman" ? "" : "ghost") + '" data-gv="zaman">🕒 Zaman Çizelgeleri</button>' +
          '<button type="button" class="pl-btn ' + (alt === "edat" ? "" : "ghost") + '" data-gv="edat">📍 Edat Şemaları</button>' +
          '<button type="button" class="pl-btn ' + (alt === "tonlama" ? "" : "ghost") + '" data-gv="tonlama">🎵 Cümle Melodisi</button>' +
          '<button type="button" class="pl-btn ' + (alt === "sozdizimi" ? "" : "ghost") + '" data-gv="sozdizimi">🧱 Sözdizimi</button>' +
        '</div><div id="plGvAlan"></div></div>';
      $$("[data-gv]", root).forEach(function (b) { b.onclick = function () { alt = b.getAttribute("data-gv"); ciz(); }; });
      var alan = $("#plGvAlan", root);
      if (alt === "surukle") {
        if (G.edatSurukleKur) G.edatSurukleKur(alan, konus);
      } else if (alt === "tonlama") {
        alan.innerHTML = '<p class="pl-sub" style="margin-bottom:8px">İngilizce bir cümle veya soru yaz; vurgulu kelimeleri ve sonda yükselme (↗) / düşme (↘) melodisini gör:</p>' +
          '<input id="plTonInp" type="text" value="Are you coming to the meeting tomorrow?" style="width:100%;padding:11px 13px;border:2px solid #cbd5e1;border-radius:12px;font:600 15px/1.3 inherit;margin-bottom:8px">' +
          '<div class="pl-row" style="margin-bottom:10px">' +
            ["Are you coming to the meeting tomorrow?", "Where are you going this weekend?", "Could you pass me the salt, please?", "She has lived in Istanbul for five years."].map(function (ex) {
              return '<button type="button" class="pl-btn ghost" style="padding:6px 10px;font-size:12.5px" data-tonex="' + esc(ex) + '">' + esc(ex) + '</button>';
            }).join("") +
          '</div><div id="plTonOut"></div><div style="margin-top:8px"><button type="button" class="pl-btn ok" id="plTonSes">🔊 Melodiyi Dinle</button></div>';
        function tonCiz() {
          var v = ($("#plTonInp", alan).value || "").trim();
          $("#plTonOut", alan).innerHTML = (G.tonlamaEgrisi && G.tonlamaEgrisi(v)) || '<span class="pl-sub">En az 2 kelimelik bir İngilizce cümle gir.</span>';
        }
        tonCiz();
        $("#plTonInp", alan).oninput = tonCiz;
        $("#plTonSes", alan).onclick = function () { konus($("#plTonInp", alan).value, 0.92); };
        $$("[data-tonex]", alan).forEach(function (b) { b.onclick = function () { $("#plTonInp", alan).value = b.getAttribute("data-tonex"); tonCiz(); konus(b.getAttribute("data-tonex"), 0.92); }; });
      } else if (alt === "zaman") {
        alan.innerHTML = '<div style="display:grid;gap:12px">' + G.ZAMANLAR.map(function (z) {
          return '<div>' + G.zamanHtml(z) +
            '<div class="pl-row" style="margin-top:6px;padding:0 4px"><span class="pl-sub"><b>Örnek:</b> ' + esc(z.ornek) + '</span>' +
            '<button type="button" class="pl-btn sec" style="padding:5px 10px;font-size:12.5px" data-gsay="' + esc(z.ornek) + '">🔊 Dinle</button></div></div>';
        }).join("") + '</div>';
      } else if (alt === "edat") {
        alan.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px">' +
          G.EDATLAR.map(function (e) {
            return '<div style="cursor:pointer" data-gsay="' + esc(e.ornek) + '">' + G.edatKarti(e) + '</div>';
          }).join("") + '</div><p class="pl-sub" style="margin-top:8px">İpucu: Herhangi bir edat kartına dokunduğunda örnek cümleyi sesli dinlersin.</p>';
      } else {
        alan.innerHTML = '<p class="pl-sub" style="margin-bottom:8px">İngilizce bir cümle yaz veya aşağıdan seç; Özne, Yardımcı Fiil, Fiil, Nesne ve Yer/Zaman bloklarını anında renklendirsin:</p>' +
          '<input id="plSzInp" type="text" value="She has worked in this office since 2021." style="width:100%;padding:11px 13px;border:2px solid #cbd5e1;border-radius:12px;font:600 15px/1.3 inherit;margin-bottom:8px">' +
          '<div class="pl-row" style="margin-bottom:10px">' +
            ["I went to London yesterday.", "Could you tell me where the station is?", "They are watching a movie at home."].map(function (ex) {
              return '<button type="button" class="pl-btn ghost" style="padding:6px 10px;font-size:12.5px" data-szex="' + esc(ex) + '">' + esc(ex) + '</button>';
            }).join("") +
          '</div>' +
          '<div id="plSzOut" style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1"></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;font-size:12px;font-weight:700">' +
            '<span style="color:#1e40af">■ Özne</span><span style="color:#5b21b6">■ Yardımcı</span><span style="color:#3730a3">■ Fiil</span><span style="color:#166534">■ Nesne</span><span style="color:#9a3412">■ Yer / Zaman</span></div>';
        function guncelle() {
          var v = ($("#plSzInp", alan).value || "").trim();
          $("#plSzOut", alan).innerHTML = G.sozdizimiBloklari(v) || '<span class="pl-sub">En az 3 kelimelik bir İngilizce cümle gir.</span>';
        }
        guncelle();
        $("#plSzInp", alan).oninput = guncelle;
        $$("[data-szex]", alan).forEach(function (b) { b.onclick = function () { $("#plSzInp", alan).value = b.getAttribute("data-szex"); guncelle(); konus(b.getAttribute("data-szex"), 0.94); }; });
      }
      $$("[data-gsay]", alan).forEach(function (el) { el.onclick = function () { konus(el.getAttribute("data-gsay"), 0.94); }; });
    }
    ciz();
  }

  /* =========================================================================
     v750) İNTERAKTİF "NESNEYE DOKUN & SAHNEDE BUL" (#sahneler)
     ========================================================================= */
  function sahneKesfiEkrani(root) {
    var S = global.DHSahneler;
    if (!S) { root.innerHTML = '<div class="pl-card">Sahne verisi yüklenemedi.</div>'; return; }
    var secId = S.SAHNELER[0].id, mod = "kesfet", hedef = null, skor = 0, toplam = 0;

    function kelimeEkle(w, anlam, cumle) {
      try {
        if (global.DHWordStudyList && DHWordStudyList.add) {
          DHWordStudyList.add(w, anlam, cumle || "");
          return true;
        }
        var K = "dh-word-study-list-v1", arr = JSON.parse(localStorage.getItem(K) || "[]") || [];
        var wl = String(w).toLowerCase().split("/")[0].trim();
        if (!arr.some(function (x) { return String(x.word || "").toLowerCase() === wl; })) {
          arr.push({ word: wl, meaning: anlam, sentence: cumle || "", createdAt: Date.now(), updatedAt: Date.now() });
          localStorage.setItem(K, JSON.stringify(arr));
        }
        return true;
      } catch (e) { return false; }
    }

    function ciz() {
      var sh = S.bul(secId);
      root.innerHTML = '<div class="pl-card">' +
        '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px"><h2>Görsel Sahne Keşfi</h2><span class="pl-badge ok">' + esc(sh.sv) + ' · ' + sh.nesneler.length + ' nesne</span></div>' +
        '<p class="pl-sub" style="margin-bottom:10px">' + esc(sh.ipucu) + '</p>' +
        '<div class="pl-row" style="margin-bottom:10px">' + S.SAHNELER.map(function (x) {
          return '<button type="button" class="pl-btn ' + (x.id === secId ? "" : "ghost") + '" data-shid="' + x.id + '" style="padding:7px 11px;font-size:13px">' + esc(x.ad) + '</button>';
        }).join("") + '</div>' +
        '<div class="pl-row" style="margin-bottom:10px">' +
          '<button type="button" class="pl-btn ' + (mod === "kesfet" ? "ok" : "sec") + '" id="shModK">🔍 Nesneye Dokun &amp; Öğren</button>' +
          '<button type="button" class="pl-btn ' + (mod === "bul" ? "ok" : "sec") + '" id="shModB">🎯 Sahnede Bul!</button>' +
          '<button type="button" class="pl-btn ' + (mod === "fiil" ? "ok" : "sec") + '" id="shModF">🎬 Hareketli Fiiller</button>' +
        '</div>' +
        (mod === "fiil"
          ? '<div id="shFiilAtlas"></div>'
          : (mod === "bul" ? '<div id="shSoruBar" style="margin-bottom:10px;padding:12px 14px;border-radius:12px;background:#fef3c7;color:#0f172a;border:1px solid #fcd34d;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"></div>' : '') +
            '<div class="pl-scene-wrap" id="shSvgKap">' + S.svgCiz(sh, { pinler: mod === "kesfet" }) + '</div>' +
            '<div id="shBilgi"></div>') +
      '</div>';

      if (mod === "fiil" && global.DHFiilMotoru && DHFiilMotoru.kur) {
        DHFiilMotoru.kur($("#shFiilAtlas", root), { konus: konus });
      }

      $$("[data-shid]", root).forEach(function (b) { b.onclick = function () { secId = b.getAttribute("data-shid"); if (mod === "fiil") mod = "kesfet"; hedef = null; ciz(); }; });
      $("#shModK", root).onclick = function () { mod = "kesfet"; hedef = null; ciz(); };
      $("#shModB", root).onclick = function () { mod = "bul"; skor = 0; toplam = 0; ciz(); yeniSoru(sh); };
      $("#shModF", root).onclick = function () { mod = "fiil"; hedef = null; ciz(); };
      $$("[data-esay]", root).forEach(function (el) { el.onclick = function () { konus(el.getAttribute("data-esay"), 0.94); }; });

      function yeniSoru(sah) {
        var bar = $("#shSoruBar", root); if (!bar) return;
        hedef = sah.nesneler[Math.floor(Math.random() * sah.nesneler.length)];
        var kisaEn = hedef.en.split("/")[0].trim();
        bar.innerHTML = '<div><b>🎯 Where is the <span style="color:#4f46e5">' + esc(kisaEn) + '</span>?</b><div style="font-size:12.5px;color:#78350f">İpucu: ' + esc(hedef.ipucu) + ' · Skor: ' + skor + '/' + toplam + '</div></div>' +
          '<button type="button" class="pl-btn sec" id="shSoruSes" style="padding:6px 10px;font-size:12.5px">🔊 Dinle</button>';
        $("#shSoruSes", bar).onclick = function () { konus("Where is the " + kisaEn + "?", 0.94); };
        konus("Where is the " + kisaEn + "?", 0.94);
      }

      function gosterNesne(n) {
        var bl = $("#shBilgi", root); if (!bl || !n) return;
        $$(".ds-hs", root).forEach(function (el) { el.classList.toggle("secili", el.getAttribute("data-item") === n.id); });
        bl.innerHTML = '<div class="pl-info-card">' +
          '<div class="pl-row" style="justify-content:space-between;align-items:flex-start">' +
            '<div><b style="font-size:19px;color:var(--ink,#0f172a)">' + esc(n.en) + '</b> <span style="color:var(--muted,#334155);font-size:13.5px">' + esc(n.ipa) + '</span>' +
            '<div style="font-size:14.5px;font-weight:700;color:var(--pri2,#0f766e);margin-top:2px">' + esc(n.tr) + '</div></div>' +
            '<div class="pl-row"><button type="button" class="pl-btn ok" id="shNSes" style="padding:7px 11px;font-size:13px">🔊</button>' +
            '<button type="button" class="pl-btn sec" id="shNYav" style="padding:7px 11px;font-size:13px">0.6×</button>' +
            '<button type="button" class="pl-btn ghost" id="shNEkle" style="padding:7px 11px;font-size:13px">+ Kelimelerim</button></div>' +
          '</div>' +
          '<p style="margin:8px 0 0;font-size:14.5px;color:var(--ink,#0f172a)"><b>Örnek:</b> ' + esc(n.cumle) + '</p>' +
        '</div>';
        konus(n.en.split("/")[0].trim(), 0.95);
        $("#shNSes", bl).onclick = function () { konus(n.cumle, 0.95); };
        $("#shNYav", bl).onclick = function () { konus(n.en.split("/")[0].trim(), 0.62); };
        $("#shNEkle", bl).onclick = function () {
          var ok = kelimeEkle(n.en, n.tr, n.cumle);
          this.textContent = ok ? "✓ Eklendi" : "Hata";
          this.disabled = ok;
        };
      }

      function tiklaItem(id) {
        var n = sh.nesneler.find(function (x) { return x.id === id; });
        if (!n) return;
        if (mod === "kesfet") return gosterNesne(n);
        if (!hedef) return;
        toplam++;
        var ok = n.id === hedef.id;
        var el = $("#shSvgKap [data-item=\"" + id + "\"]", root);
        if (el) { el.classList.add(ok ? "dogru" : "yanlis"); setTimeout(function () { el.classList.remove("dogru", "yanlis"); }, 700); }
        cevapYay(ok, "kelime", hedef.en, n.en);
        if (ok) {
          skor++;
          gosterNesne(hedef);
          setTimeout(function () { if (mod === "bul" && $("#shSoruBar", root)) yeniSoru(sh); }, 1500);
        } else {
          konus("Try again. That is the " + n.en.split("/")[0].trim(), 0.96);
          $("#shBilgi", root).innerHTML = '<div style="margin-top:10px;padding:10px 12px;border-radius:12px;background:#fee2e2;color:#7f1d1d;font-size:14px">✗ Bu <b>' + esc(n.en) + '</b> (' + esc(n.tr) + '). Tekrar dene!</div>';
        }
      }

      $$("#shSvgKap [data-item]", root).forEach(function (el) {
        el.addEventListener("click", function (ev) { ev.stopPropagation(); tiklaItem(el.getAttribute("data-item")); });
      });
      $$("#shSvgKap [data-pin]", root).forEach(function (el) {
        el.addEventListener("click", function (ev) { ev.stopPropagation(); tiklaItem(el.getAttribute("data-pin")); });
      });
    }
    ciz();
  }

  /* =========================================================================
     v750) GÖRSEL RESİM BETİMLEME STÜDYOSU (#betimle — IELTS / Cambridge)
     ========================================================================= */
  function resimBetimleEkrani(root) {
    var kaynaklar = [
      { id: "kafe", ad: "Kafe", tip: "svg", ipucu: "Kafede ne sipariş edilebilir? · Masada neler var? · Ortam sıcak mı?" },
      { id: "havalimani", ad: "Havalimanı", tip: "svg", ipucu: "Uçak nerede? · Yolcular ne bekliyor? · Masada hangi belgeler var?" },
      { id: "ofis", ad: "Ofis", tip: "svg", ipucu: "Çalışma masasında ne var? · Grafik tahtası ne gösteriyor?" },
      { id: "mutfak", ad: "Mutfak", tip: "svg", ipucu: "Ocakta ne pişiyor? · Kahvaltı için hangi aletler hazır?" },
      { id: "otel", ad: "Otel Odası", tip: "svg", ipucu: "Oda nasıl görünüyor? · Misafir neyi yeni açmış?" },
      { id: "doktor", ad: "Doktor Odası", tip: "svg", ipucu: "Doktor hangi araçları kullanır? · Atmosfer nasıl?" },
      { id: "bogaz", ad: "İstanbul Boğazı (Fotoğraf)", tip: "img", src: "./assets/ortam/bogaz/plaka.jpg", ipucu: "Where is this? · What is happening on the water? · What is the mood?" },
      { id: "kutuphane", ad: "Kütüphane (Fotoğraf)", tip: "img", src: "./assets/ortam/kutuphane/plaka.jpg", ipucu: "What kind of room is this? · How would you feel studying here?" }
    ];
    var secIdx = 0, canliFoto = null;

    function ciz() {
      var k = kaynaklar[secIdx];
      var gorselHtml = canliFoto
        ? '<img src="' + esc(canliFoto.url) + '" alt="' + esc(canliFoto.etiket) + '" style="width:100%;max-height:320px;object-fit:cover;border-radius:16px;border:1px solid #cbd5e1">'
        : (k.tip === "img"
            ? '<img src="' + esc(k.src) + '" alt="' + esc(k.ad) + '" style="width:100%;max-height:320px;object-fit:cover;border-radius:16px;border:1px solid #cbd5e1">'
            : (global.DHSahneler ? DHSahneler.svgCiz(DHSahneler.bul(k.id), { kapak: true }) : ""));

      root.innerHTML = '<div class="pl-card">' +
        '<h2>Görsel Resim Betimleme Stüdyosu (IELTS / Cambridge)</h2>' +
        '<p class="pl-sub" style="margin-bottom:10px">Türkçe cümleden çevirmek yerine doğrudan resme bakıp İngilizce düşün! 3 ipucunu kullanarak 2–4 cümle yaz veya sesli anlat.</p>' +
        '<div class="pl-row" style="margin-bottom:10px">' +
          kaynaklar.map(function (x, i) {
            return '<button type="button" class="pl-btn ' + (!canliFoto && i === secIdx ? "" : "ghost") + '" data-bt="' + i + '" style="padding:6px 10px;font-size:12.5px">' + esc(x.ad) + '</button>';
          }).join("") +
          '<button type="button" class="pl-btn sec" id="btRastgele" style="padding:6px 10px;font-size:12.5px">🌐 Gerçek Fotoğraf Getir</button>' +
        '</div>' +
        '<div style="margin-bottom:10px">' + gorselHtml + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' +
          '<span class="pl-badge">Who / What?</span><span class="pl-badge ok">Where / Position? (on/in/next to)</span><span class="pl-badge warn">Mood / Action?</span>' +
        '</div>' +
        '<p class="pl-sub" style="margin-bottom:8px"><b>İpucu:</b> ' + esc(canliFoto ? ("Topic: " + canliFoto.etiket + " — Describe what you see in 3 sentences.") : k.ipucu) + '</p>' +
        '<textarea class="pl-textarea" id="btMetin" placeholder="In this picture, I can see… On the left, there is… The atmosphere feels…"></textarea>' +
        '<div class="pl-row" style="margin-top:8px">' +
          '<button type="button" class="pl-btn" id="btKontrol">✨ Betimlememi Değerlendir</button>' +
          '<button type="button" class="pl-btn ok" id="btMik">🎙️ Sesli Anlat</button>' +
        '</div>' +
        '<div id="btSonuc" style="margin-top:12px"></div>' +
      '</div>';

      $$("[data-bt]", root).forEach(function (b) { b.onclick = function () { canliFoto = null; secIdx = +b.getAttribute("data-bt"); ciz(); }; });
      $("#btRastgele", root).onclick = function () {
        var btn = this; btn.disabled = true; btn.textContent = "Aranıyor…";
        var konular = [
          { q: "rainy street cafe evening", tr: "Yağmurlu akşam kafe sokağı" },
          { q: "busy train station passengers", tr: "Kalabalık tren istasyonu" },
          { q: "family cooking dinner kitchen", tr: "Mutfakta yemek yapan aile" },
          { q: "sunny park people picnic", tr: "Güneşli parkta piknik" },
          { q: "bookshop wooden shelves reading", tr: "Ahşap raflı kitapçı" }
        ];
        var sec = konular[Math.floor(Math.random() * konular.length)];
        if (!global.DHResimAra || !DHResimAra.bul) { btn.disabled = false; btn.textContent = "Çevrimdışı"; return; }
        DHResimAra.bul(sec.q, sec.q).then(function (url) {
          if (url) { canliFoto = { url: url, etiket: sec.tr }; ciz(); }
          else { btn.disabled = false; btn.textContent = "Fotoğraf bulunamadı (tekrar dene)"; }
        }).catch(function () { btn.disabled = false; btn.textContent = "Bağlantı yok"; });
      };
      $("#btMik", root).onclick = function () {
        var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
        if (!SR) { $("#btSonuc", root).innerHTML = '<p class="pl-sub">Bu tarayıcıda sesli yazma desteklenmiyor; yazarak devam edebilirsin.</p>'; return; }
        var btn = this; btn.textContent = "🔴 Dinliyorum…"; btn.disabled = true;
        try {
          var rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
          rec.onresult = function (e) {
            var txt = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : "";
            var ta = $("#btMetin", root); if (ta && txt) ta.value = (ta.value ? ta.value + " " : "") + txt;
          };
          rec.onend = function () { btn.disabled = false; btn.textContent = "🎙️ Sesli Anlat"; };
          rec.onerror = function () { btn.disabled = false; btn.textContent = "🎙️ Sesli Anlat"; };
          rec.start();
        } catch (e) { btn.disabled = false; btn.textContent = "🎙️ Sesli Anlat"; }
      };
      $("#btKontrol", root).onclick = async function () {
        var metin = ($("#btMetin", root).value || "").trim();
        var wc = metin.split(/\s+/).filter(Boolean).length;
        if (wc < 6) { $("#btSonuc", root).innerHTML = '<p style="color:#b91c1c;font-weight:700">En az 2 kısa cümle (6+ kelime) ile gördüklerini betimle.</p>'; return; }
        var btn = this; btn.disabled = true; btn.textContent = "Değerlendiriliyor…";
        var konumEd = (metin.match(/\b(in|on|at|next to|behind|in front of|between|under|near|beside|on the left|on the right|in the background|in the foreground)\b/gi) || []).length;
        var ing = (metin.match(/\b[a-z]+ing\b/gi) || []).length;
        var sonuc = {
          puan: Math.min(95, 50 + Math.min(20, wc) + konumEd * 6 + ing * 5),
          native: "In this scene, there is a cozy, well-organized atmosphere. On the left, several key objects are neatly arranged, while the main area in the center draws the eye immediately.",
          not: wc + " kelime · " + konumEd + " konum ifadesi (on/in/next to) · " + ing + " süreç fiili (-ing). IELTS resim betimlemede 'There is/are', 'On the left/right' ve Present Continuous kullanmak puanı yükseltir!"
        };
        if (aiVar()) {
          var aiH = await aiSor(
            "You are an IELTS speaking/writing coach for Turkish learners. Reply with JSON only.",
            'Picture scene: ' + (canliFoto ? canliFoto.etiket : k.ad) + '\nLearner description:\n"""' + metin + '"""\nJSON: {"puan":0-100,"native":"Natural upgraded English description keeping same meaning","not":"2 short Turkish coaching sentences about position prepositions and fluency"}',
            420
          );
          var j = jsonCoz(aiH);
          if (j && j.native) { sonuc.puan = typeof j.puan === "number" ? Math.round(j.puan) : sonuc.puan; sonuc.native = String(j.native); sonuc.not = String(j.not || sonuc.not); }
        }
        btn.disabled = false; btn.textContent = "✨ Betimlememi Değerlendir";
        cevapYay(sonuc.puan >= 65, "yazma", "Resim Betimleme: " + (canliFoto ? canliFoto.etiket : k.ad), metin.slice(0, 200));
        $("#btSonuc", root).innerHTML = '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
          '<span class="pl-badge ' + (sonuc.puan >= 70 ? "ok" : "warn") + '">Betimleme Puanı: %' + sonuc.puan + '</span>' +
          '<div class="pl-compare"><div class="sen-box"><b>Senin Betimlemen</b><p style="margin:6px 0 0;color:inherit">' + esc(metin) + '</p></div>' +
          '<div class="nat-box"><b>✨ Daha Doğal (Native Upgrade)</b><p style="margin:6px 0 0;color:inherit">' + esc(sonuc.native) + '</p><button type="button" class="pl-btn sec" id="btNatSes" style="margin-top:6px">🔊 Dinle</button></div></div>' +
          '<p class="pl-sub" style="margin:0;color:#334155"><b>Koç Notu:</b> ' + esc(sonuc.not) + '</p></div>';
        $("#btNatSes", root).onclick = function () { konus(sonuc.native, 0.94); };
      };
    }
    ciz();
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
        if (gecti && global.DHTema) { global.DHTema.ses("zafer"); global.DHTema.konfeti(); }
        kap.innerHTML = '<div style="padding:18px;border-radius:16px;background:' + (gecti ? "#dcfce7" : "#fef3c7") + ';border:1px solid ' + (gecti ? "#86efac" : "#fcd34d") + ';color:#0f172a">' +
          '<h3>' + (gecti ? (sonraki ? '🎉 Tebrikler! ' + esc(sonraki) + ' Seviyesine Yükseldin!' : '🎉 C1 Ustalığını Doğruladın!') : '📊 Sonuç: %' + skor + ' (Geçiş için %75 gerekir)') + '</h3>' +
          '<p>' + dogru + '/' + sorular.length + ' doğru. ' + (gecti ? 'Tüm dersler, Deniz koç planı ve Konuşkan artık yeni seviyene göre uyarlandı.' : 'Eksik kalan konuları L1 Kliniği ve Kelime Derinliği ile pekiştirip tekrar dene.') + '</p>' +
          '<div class="pl-row"><a class="pl-btn" href="./dilsahne.html">Öğrenme yoluna git →</a>' +
          (gecti ? '<button type="button" class="pl-btn ok" id="plMezKart">🏅 Başarı Kartı İndir (PNG)</button>' : '') + '</div></div>';
        var mk = $("#plMezKart", kap);
        if (mk) mk.onclick = function () {
          if (global.DHTema) global.DHTema.basariKarti({ baslik: (sonraki ? (sonraki + " Seviyesine Geçiş") : "C1 Ustalık Sertifikası"), alt: "4 Becerili CEFR Mezuniyet Sınavı", seviye: sonraki || "C1", skor: "%" + skor });
        };
        return;
      }
      var q = sorular[i];
      kap.innerHTML = '<div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a">' +
        '<span class="pl-badge">' + esc(q.tur) + ' · ' + (i + 1) + '/' + sorular.length + '</span>' +
        (q.tur.indexOf("Dinleme") === 0 ? '<div style="margin:12px 0"><button type="button" class="pl-btn ok" id="plMzSes">🔊 Dinle</button></div>' : '') +
        '<p style="font-size:18px;font-weight:700;margin:10px 0 4px;color:#0f172a">' + esc(q.metin) + '</p>' +
        (q.alt ? '<p class="pl-sub" style="margin-bottom:10px;color:#334155">' + esc(q.alt) + '</p>' : '') +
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
      (buHafta ? '<p style="padding:10px 12px;border-radius:10px;background:#dcfce7;color:#14532d;font-size:14px"><b>✓ Bu haftaki yanıtın kaydedildi:</b> ' + esc(kay.metin) + '</p>' : '') +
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

  /* =========================================================================
     7) 🎙️ AKICILIK & GÖLGELEME (SHADOWING) HIZ ÖLÇERİ (#golgeleme)
     ========================================================================= */
  var GOLGE_CUML = [
    { sv: "A2", en: "Could you send me the updated price list before noon?", tr: "Öğleden önce güncel fiyat listesini bana gönderebilir misin?" },
    { sv: "B1", en: "As soon as we finish this order, I will call you back.", tr: "Bu siparişi bitirir bitirmez seni geri arayacağım." },
    { sv: "B1", en: "We have been working with this supplier for over three years.", tr: "Bu tedarikçiyle üç yılı aşkın süredir çalışıyoruz." },
    { sv: "B1", en: "Could you tell me where the nearest metro station is?", tr: "En yakın metro istasyonunun nerede olduğunu söyler misin?" },
    { sv: "B1", en: "If the fabric arrives tomorrow, we can start production right away.", tr: "Kumaş yarın ulaşırsa üretime hemen başlayabiliriz." },
    { sv: "B1", en: "I would really appreciate it if you could double-check the numbers.", tr: "Rakamları bir kez daha kontrol edersen gerçekten çok sevinirim." },
    { sv: "B2", en: "Although the shipping cost went up, we managed to keep the price stable.", tr: "Nakliye maliyeti artsa da fiyatı sabit tutmayı başardık." },
    { sv: "B2", en: "Let's schedule a quick call tomorrow morning to finalize the details.", tr: "Detayları netleştirmek için yarın sabah kısa bir görüşme planlayalım." },
    { sv: "B2", en: "Even though I felt nervous at first, speaking every day built my confidence.", tr: "Başta gergin hissetsem de her gün konuşmak özgüvenimi artırdı." },
    { sv: "B1", en: "I'm gonna grab a quick coffee and get back to my desk in five.", tr: "Hızlıca bir kahve alıp beş dakika içinde masama döneceğim." }
  ];

  function golgelemeEkrani(root) {
    var hiz = 0.96, idx = 0, liste = GOLGE_CUML.slice(), dinliyor = false;
    var svSira = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
    var usrSv = seviye();
    var gunKey = "dh-golge-gun-" + new Date().toISOString().slice(0, 10);

    var aktifStream = null, aktifRec = null, aktifMR = null, aktifCtx = null, aktifRaf = 0, aktifTimer = 0;
    var sonBlobUrl = null, aktifAudio = null, playRaf = 0, karsilastirIptal = false;

    function sesTemizle() {
      karsilastirIptal = true;
      if (playRaf) { cancelAnimationFrame(playRaf); playRaf = 0; }
      if (aktifAudio) { try { aktifAudio.pause(); } catch (e) {} aktifAudio = null; }
      if (sonBlobUrl) { try { URL.revokeObjectURL(sonBlobUrl); } catch (e) {} sonBlobUrl = null; }
    }

    function kayitTemizle() {
      dinliyor = false;
      if (aktifRaf) { cancelAnimationFrame(aktifRaf); aktifRaf = 0; }
      if (aktifTimer) { clearTimeout(aktifTimer); aktifTimer = 0; }
      if (aktifRec) { try { aktifRec.onend = null; aktifRec.onerror = null; aktifRec.onresult = null; aktifRec.stop(); } catch (e) {} aktifRec = null; }
      if (aktifMR && aktifMR.state !== "inactive") { try { aktifMR.ondataavailable = null; aktifMR.onstop = null; aktifMR.stop(); } catch (e) {} }
      aktifMR = null;
      if (aktifStream) { try { aktifStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} aktifStream = null; }
      if (aktifCtx) { try { aktifCtx.close(); } catch (e) {} aktifCtx = null; }
    }

    function hepsiniTemizle() { kayitTemizle(); sesTemizle(); }
    function hashAyril() {
      if (aktifSekme() !== "golgeleme") {
        hepsiniTemizle();
        global.removeEventListener("hashchange", hashAyril);
      }
    }
    global.addEventListener("hashchange", hashAyril);

    function tekraraKelimeEkle(w, cumle) {
      try {
        if (global.DHFiilMotoru && DHFiilMotoru.tekraraEkle) return DHFiilMotoru.tekraraEkle(w, "", cumle);
        var K = "dh-word-study-list-v1", arr = JSON.parse(localStorage.getItem(K) || "[]") || [];
        var wl = String(w || "").toLowerCase().replace(/[^a-z']/g, "");
        if (!wl) return false;
        if (!arr.some(function (x) { return String(x.word || "").toLowerCase() === wl; })) {
          arr.push({ word: wl, meaning: "", sentence: cumle || "", createdAt: Date.now(), updatedAt: Date.now() });
          localStorage.setItem(K, JSON.stringify(arr));
        }
        return true;
      } catch (e) { return false; }
    }

    function temizKelimeler(s) {
      return String(s || "").toLowerCase().replace(/[^a-z'\s]/g, " ").split(/\s+/).filter(Boolean);
    }

    function desteklenenMime() {
      if (!global.MediaRecorder || !MediaRecorder.isTypeSupported) return "";
      var adaylar = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
      for (var i = 0; i < adaylar.length; i++) {
        try { if (MediaRecorder.isTypeSupported(adaylar[i])) return adaylar[i]; } catch (e) {}
      }
      return "";
    }

    function ciz() {
      hepsiniTemizle();
      var q = liste[idx % liste.length];
      var bugunSay = +(localStorage.getItem(gunKey) || 0);
      root.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>🎙️ Akıcılık &amp; Gölgeleme (Shadowing) Stüdyosu</h2>' +
            '<span class="pl-badge ok">Bugün: ' + bugunSay + ' cümle · Hedef 110+ WPM</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:12px">Cümleyi dinle, hemen arkasından aynı ritimde söyle — kendi sesini kaydedip geri dinle, <b>hedef melodiyle kendi ses haritanı</b> üst üste karşılaştır!</p>' +
          '<div class="pl-row" style="margin-bottom:12px">' +
            [[0.84, "🐢 0.84× Isınma"], [0.96, "⚡ 0.96× Doğal"], [1.10, "🚀 1.10× Akıcı"]].map(function (r) {
              return '<button type="button" class="pl-btn ' + (Math.abs(hiz - r[0]) < 0.02 ? "" : "ghost") + '" data-ghiz="' + r[0] + '" style="padding:6px 11px;font-size:12.5px">' + r[1] + '</button>';
            }).join("") +
          '</div>' +
          '<div style="padding:16px;border-radius:16px;background:#f8fafc;color:#0f172a;border:1.5px solid #cbd5e1;margin-bottom:12px">' +
            '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
              '<span class="pl-badge">' + esc(q.sv || usrSv) + ' · Cümle ' + ((idx % liste.length) + 1) + '/' + liste.length + '</span>' +
              '<span style="font-size:12px;font-weight:700;color:#334155">' + temizKelimeler(q.en).length + ' kelime</span>' +
            '</div>' +
            '<div style="font-size:21px;font-weight:800;color:#1e1b4b;line-height:1.4;margin:6px 0">' + esc(q.en) + '</div>' +
            '<div style="font-size:14px;font-weight:600;color:#0f766e">🇹🇷 ' + esc(q.tr) + '</div>' +
            ((global.DHGorsel && DHGorsel.tonlamaEgrisi) ? '<div style="margin-top:10px">' + DHGorsel.tonlamaEgrisi(q.en) + '</div>' : '') +
          '</div>' +
          '<div class="pl-row" style="margin-bottom:10px">' +
            '<button type="button" class="pl-btn ok" id="glDinleVeBasla">🔊 Dinle → 🎙️ Kaydet &amp; Haritala</button>' +
            '<button type="button" class="pl-btn" id="glSadeceMik">🎙️ Doğrudan Kaydet</button>' +
            '<button type="button" class="pl-btn sec" id="glDinle">🔊 Örneği Dinle</button>' +
            '<button type="button" class="pl-btn ghost" id="glSonraki">Sonraki →</button>' +
          '</div>' +
          '<div id="glSonuc"></div>' +
        '</div>';

      $$("[data-ghiz]", root).forEach(function (b) { b.onclick = function () { hiz = parseFloat(b.getAttribute("data-ghiz")); ciz(); }; });
      $("#glDinle", root).onclick = function () { konus(q.en, hiz); };
      $("#glSonraki", root).onclick = function () { idx++; ciz(); };

      function sonucCiz(blob, analiz, duyulan, dtSn) {
        var out = $("#glSonuc", root);
        if (!out) return;
        sesTemizle();
        if (blob && blob.size > 0) sonBlobUrl = URL.createObjectURL(blob);

        var refHam = q.en.split(/\s+/).filter(Boolean);
        var refW = temizKelimeler(q.en);
        var usrW = temizKelimeler(duyulan);
        var srVar = usrW.length > 0;
        var dogru = 0, eksik = [], eslesme = null, renkHtml = "";

        if (srVar) {
          var usrSet = {};
          usrW.forEach(function (w) { usrSet[w] = (usrSet[w] || 0) + 1; });
          eslesme = [];
          renkHtml = refHam.map(function (raw) {
            var cl = raw.toLowerCase().replace(/[^a-z']/g, "");
            if (!cl) { eslesme.push(true); return esc(raw); }
            if (usrSet[cl] > 0) {
              usrSet[cl]--; dogru++; eslesme.push(true);
              return '<span style="display:inline-block;padding:2px 6px;margin:2px;border-radius:7px;background:#dcfce7;color:#14532d;font-weight:800">' + esc(raw) + '</span>';
            }
            eksik.push(cl); eslesme.push(false);
            return '<span style="display:inline-block;padding:2px 6px;margin:2px;border-radius:7px;background:#fee2e2;color:#991b1b;font-weight:800;text-decoration:underline">' + esc(raw) + '</span>';
          }).join(" ");
        }

        var aktifSure = Math.max(0.6, (analiz && analiz.aktifSn > 0.35 ? analiz.aktifSn : dtSn));
        var acc = srVar ? Math.round((dogru / Math.max(1, refW.length)) * 100) : null;
        var wpm = srVar ? Math.round((Math.max(1, usrW.length) / aktifSure) * 60) : Math.round((refW.length / aktifSure) * 60);
        var harita = (global.DHGorsel && DHGorsel.sesKarsilastirmaHaritasi)
          ? DHGorsel.sesKarsilastirmaHaritasi(q.en, analiz, { eslesme: eslesme })
          : { html: "", tonlamaUyum: 0, padX: 28, W: 400 };

        var ok = srVar ? (acc >= 75) : (analiz && analiz.gecerli && harita.tonlamaUyum >= 60);
        if (ok) {
          try { localStorage.setItem(gunKey, String((+(localStorage.getItem(gunKey) || 0)) + 1)); } catch (e) {}
          if (global.DHGunluk && DHGunluk.akisIsaretle) DHGunluk.akisIsaretle("adim3");
        }
        if (global.DHTema) global.DHTema.ses(ok ? "dogru" : "yanlis");
        cevapYay(ok, "konusma", q.en, duyulan || ("[ses kaydı · %" + harita.tonlamaUyum + " tonlama]"));

        var hizYorum = wpm >= 110 ? "🚀 Akıcı doğal tempo!" : (wpm >= 80 ? "👍 İyi tempo, biraz daha akışkan söyleyebilirsin." : "🐢 Kelime aralarını kısaltıp tekrar dene.");

        out.innerHTML =
          '<div style="padding:14px;border-radius:16px;background:#f8fafc;color:#0f172a;border:1.5px solid ' + (ok ? "#34d399" : "#f59e0b") + '">' +
            '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px">' +
              (srVar
                ? '<span class="pl-badge ' + (ok ? "ok" : "warn") + '">Kelime Doğruluğu: %' + acc + '</span>'
                : '<span class="pl-badge ok">🎙️ Ses Kaydı &amp; Harita Hazır</span>') +
              '<div class="pl-row" style="gap:6px">' +
                (harita.tonlamaUyum ? '<span class="pl-badge">🎵 Tonlama: %' + harita.tonlamaUyum + '</span>' : '') +
                '<span class="pl-badge">⚡ Tempo: ~' + wpm + ' WPM (' + aktifSure.toFixed(1) + ' sn)</span>' +
              '</div>' +
            '</div>' +

            /* Kendi Kaydedilen Sesini Dinleme & A/B Karşılaştırma Çubuğu */
            (sonBlobUrl
              ? '<div style="padding:11px 12px;border-radius:12px;background:#eef2ff;color:#1e1b4b;border:1px solid #c7d2fe;margin-bottom:10px">' +
                  '<div class="pl-row" style="margin-bottom:8px">' +
                    '<button type="button" class="pl-btn" id="glOynat" style="padding:8px 13px;font-size:13px">▶️ Kendi Sesimi Dinle</button>' +
                    '<button type="button" class="pl-btn ok" id="glKarsilastir" style="padding:8px 13px;font-size:13px">🔁 Örnek → Ben (A/B)</button>' +
                    '<button type="button" class="pl-btn sec" id="glYavasOynat" style="padding:8px 11px;font-size:12.5px">🐢 0.8× Yavaş Dinle</button>' +
                  '</div>' +
                  '<audio id="glAudio" controls src="' + sonBlobUrl + '" style="width:100%;height:36px;display:block"></audio>' +
                '</div>'
              : '') +

            /* Hedef vs Kullanıcı Ses & Tonlama Haritası */
            harita.html +

            /* Kelime bazlı tanıma sonucu */
            (srVar
              ? '<div style="margin:8px 0 4px;line-height:1.9">' + renkHtml + '</div>' +
                '<div style="font-size:12.5px;color:#334155;margin:4px 0"><b>Algılanan metin:</b> “' + esc(duyulan) + '” · ' + hizYorum + '</div>'
              : '<div style="font-size:12.5px;color:#334155;margin:6px 0">' + hizYorum + ' (Kendi sesini yukarıdan dinleyip turuncu eğrini kesikli hedef melodiyle karşılaştırabilirsin.)</div>') +

            '<div class="pl-row" style="margin-top:10px">' +
              '<button type="button" class="pl-btn sec" id="glTekrarKayit" style="padding:7px 12px;font-size:13px">🎙️ Tekrar Kaydet</button>' +
              (eksik.length
                ? '<button type="button" class="pl-btn ghost" id="glEksikEkle" style="padding:7px 11px;font-size:12.5px">+ Takılanları (' + esc(eksik.slice(0, 3).join(", ")) + ') Tekrar\'a Ekle</button>'
                : '') +
              '<button type="button" class="pl-btn ok" id="glIleri" style="padding:7px 13px;font-size:13px">Sonraki Cümle →</button>' +
            '</div>' +
          '</div>';

        /* Ses oynatma + harita üzerinde canlı imleç senkronizasyonu */
        var audioEl = $("#glAudio", out);
        var btnOynat = $("#glOynat", out);
        var btnYavas = $("#glYavasOynat", out);
        var btnKars = $("#glKarsilastir", out);
        var ph = $("#glPlayhead", out);
        if (audioEl) {
          aktifAudio = audioEl;
          var basT = (analiz && typeof analiz.basSn === "number") ? analiz.basSn : 0;
          var bitT = (analiz && analiz.bitSn > basT + 0.1) ? analiz.bitSn : 0;

          function imlecGuncelle() {
            if (!audioEl || audioEl.paused || audioEl.ended) {
              if (ph) ph.style.opacity = "0";
              playRaf = 0;
              return;
            }
            var dur = (bitT > basT) ? (bitT - basT) : (isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : aktifSure);
            var rel = Math.max(0, Math.min(1, (audioEl.currentTime - basT) / Math.max(0.2, dur)));
            if (ph) {
              var x = harita.padX + rel * (harita.W - harita.padX * 2);
              var ln = ph.querySelector("line"), cr = ph.querySelector("circle");
              if (ln) { ln.setAttribute("x1", x.toFixed(1)); ln.setAttribute("x2", x.toFixed(1)); }
              if (cr) cr.setAttribute("cx", x.toFixed(1));
              ph.style.opacity = "1";
            }
            playRaf = requestAnimationFrame(imlecGuncelle);
          }

          audioEl.addEventListener("play", function () {
            if (btnOynat) btnOynat.textContent = "⏸️ Durdur";
            if (!playRaf) playRaf = requestAnimationFrame(imlecGuncelle);
          });
          audioEl.addEventListener("pause", function () {
            if (btnOynat) btnOynat.textContent = "▶️ Kendi Sesimi Dinle";
          });
          audioEl.addEventListener("ended", function () {
            if (btnOynat) btnOynat.textContent = "▶️ Kendi Sesimi Dinle";
            if (ph) ph.style.opacity = "0";
          });

          function kendiSesCal(rate) {
            karsilastirIptal = true;
            try { if (global.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
            audioEl.playbackRate = rate || 1.0;
            audioEl.currentTime = 0;
            audioEl.play().catch(function () {});
          }

          if (btnOynat) btnOynat.onclick = function () {
            if (!audioEl.paused) { audioEl.pause(); return; }
            kendiSesCal(1.0);
          };
          if (btnYavas) btnYavas.onclick = function () { kendiSesCal(0.8); };
          if (btnKars) btnKars.onclick = function () {
            audioEl.pause();
            karsilastirIptal = false;
            btnKars.disabled = true;
            btnKars.textContent = "🔊 Örnek çalıyor…";
            konus(q.en, hiz).then(function () {
              if (karsilastirIptal) { btnKars.disabled = false; btnKars.textContent = "🔁 Örnek → Ben (A/B)"; return; }
              btnKars.textContent = "🎙️ Senin sesin çalıyor…";
              setTimeout(function () {
                btnKars.disabled = false;
                btnKars.textContent = "🔁 Örnek → Ben (A/B)";
                if (!karsilastirIptal && audioEl) {
                  audioEl.playbackRate = 1.0;
                  audioEl.currentTime = 0;
                  audioEl.play().catch(function () {});
                }
              }, 220);
            });
          };
        }

        var tkBtn = $("#glTekrarKayit", out);
        if (tkBtn) tkBtn.onclick = kayitBaslat;
        var ekBtn = $("#glEksikEkle", out);
        if (ekBtn) ekBtn.onclick = function () {
          eksik.slice(0, 4).forEach(function (w) { tekraraKelimeEkle(w, q.en); });
          ekBtn.textContent = "✓ FSRS Tekrar kuyruğuna eklendi"; ekBtn.disabled = true;
        };
        var ilBtn = $("#glIleri", out);
        if (ilBtn) ilBtn.onclick = function () { idx++; ciz(); };
      }

      async function kayitBaslat() {
        var out = $("#glSonuc", root);
        if (dinliyor) return;
        kayitTemizle();
        sesTemizle();

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          out.innerHTML = '<div style="padding:12px;border-radius:12px;background:#fef3c7;color:#78350f;font-size:13.5px">Bu tarayıcıda ses kaydı (getUserMedia) desteklenmiyor. Chrome veya Edge üzerinden mikrofon izniyle kullanabilirsin.</div>';
          return;
        }

        dinliyor = true;
        out.innerHTML = '<div style="padding:12px 14px;border-radius:12px;background:#eef2ff;color:#312e81;font-weight:700">🎙️ Mikrofon hazırlanıyor…</div>';

        var stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
          });
        } catch (err) {
          dinliyor = false;
          out.innerHTML = '<div style="padding:12px;border-radius:12px;background:#fee2e2;color:#7f1d1d;font-size:13.5px">Mikrofon izni alınamadı — tarayıcı adres çubuğundan mikrofon iznini açıp tekrar dene.</div>';
          return;
        }

        aktifStream = stream;
        var t0 = performance.now();
        var chunks = [];
        var liveFrames = [];
        var duyulanMetin = "";
        var bitti = false;

        /* Canlı seviye çubukları ve Durdur düğmesi */
        var barlarHtml = "";
        for (var bi = 0; bi < 18; bi++) {
          barlarHtml += '<span class="gl-mbar" style="display:inline-block;width:6px;height:6px;border-radius:99px;background:#ea580c;transition:height .06s"></span>';
        }
        out.innerHTML =
          '<div style="padding:14px;border-radius:14px;background:#fff7ed;color:#7c2d12;border:1.5px solid #fb923c">' +
            '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px">' +
              '<b style="font-size:14.5px;color:#9a3412">🔴 Kaydediliyor — cümleyi doğal ritimde söyle…</b>' +
              '<span id="glSureTxt" style="font:800 13px/1 inherit;color:#c2410c">0.0 sn</span>' +
            '</div>' +
            '<div id="glMeter" style="display:flex;align-items:center;justify-content:center;gap:4px;height:38px;background:#ffffff;border-radius:10px;border:1px solid #fed7aa;padding:0 10px;margin-bottom:8px">' + barlarHtml + '</div>' +
            '<div id="glCanliYazi" style="font-size:13px;color:#431407;min-height:18px;margin-bottom:8px"></div>' +
            '<button type="button" class="pl-btn" id="glDurdurBtn" style="background:#dc2626">⏹️ Kaydı Bitir &amp; Sesimi Haritala</button>' +
          '</div>';

        /* Web Audio canlı analizör (hem görsel metre hem yedek pitch haritası) */
        var AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          try {
            aktifCtx = new AudioCtx();
            var src = aktifCtx.createMediaStreamSource(stream);
            var analyser = aktifCtx.createAnalyser();
            analyser.fftSize = 2048;
            src.connect(analyser);
            var tdBuf = new Float32Array(analyser.fftSize);
            var sonOrnekT = 0;
            var barEls = $$(".gl-mbar", out);
            var sureEl = $("#glSureTxt", out);

            function canliDongu() {
              if (!dinliyor || bitti) return;
              var now = performance.now();
              var sn = (now - t0) / 1000;
              if (sureEl) sureEl.textContent = sn.toFixed(1) + " sn";
              analyser.getFloatTimeDomainData(tdBuf);
              if (now - sonOrnekT >= 32) {
                sonOrnekT = now;
                var olc = (global.DHGorsel && DHGorsel.tahminF0) ? DHGorsel.tahminF0(tdBuf, aktifCtx.sampleRate) : { rms: 0, f0: 0 };
                liveFrames.push({ t: sn, rms: olc.rms, f0: olc.f0 });
                var seviyePx = Math.min(30, Math.max(5, Math.round(olc.rms * 240)));
                for (var k = 0; k < barEls.length; k++) {
                  var dalga = 0.45 + 0.55 * Math.sin(now * 0.012 + k * 0.7);
                  barEls[k].style.height = Math.max(5, Math.round(seviyePx * dalga)) + "px";
                }
              }
              aktifRaf = requestAnimationFrame(canliDongu);
            }
            aktifRaf = requestAnimationFrame(canliDongu);
          } catch (e) {}
        }

        /* MediaRecorder ile gerçek ses kaydı */
        var mime = desteklenenMime();
        try {
          aktifMR = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          aktifMR.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
          aktifMR.start(120);
        } catch (e) {
          aktifMR = null;
        }

        function bitirVeAnalizEt() {
          if (bitti) return;
          bitti = true;
          dinliyor = false;
          var dtSn = Math.max(0.5, (performance.now() - t0) / 1000);
          if (aktifRaf) { cancelAnimationFrame(aktifRaf); aktifRaf = 0; }
          if (aktifTimer) { clearTimeout(aktifTimer); aktifTimer = 0; }
          if (aktifRec) { try { aktifRec.onend = null; aktifRec.onerror = null; aktifRec.stop(); } catch (e) {} aktifRec = null; }

          out.innerHTML = '<div style="padding:12px 14px;border-radius:12px;background:#eef2ff;color:#312e81;font-weight:700">🗺️ Sesin işleniyor ve tonlama haritan çiziliyor…</div>';

          function blobuIsle(blob) {
            if (aktifStream) { try { aktifStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} aktifStream = null; }
            if (aktifCtx) { try { aktifCtx.close(); } catch (e) {} aktifCtx = null; }

            var yedekAnaliz = function () {
              return (global.DHGorsel && DHGorsel.sesHaritasiAnaliz)
                ? DHGorsel.sesHaritasiAnaliz({ kareler: liveFrames, toplamSn: dtSn })
                : null;
            };

            if (blob && blob.size > 0 && AudioCtx && blob.arrayBuffer) {
              blob.arrayBuffer().then(function (ab) {
                var decCtx = new AudioCtx();
                return decCtx.decodeAudioData(ab).then(function (audioBuf) {
                  try { decCtx.close(); } catch (e) {}
                  var an = (global.DHGorsel && DHGorsel.sesHaritasiAnaliz) ? DHGorsel.sesHaritasiAnaliz(audioBuf) : yedekAnaliz();
                  if (!an || !an.gecerli) an = yedekAnaliz();
                  sonucCiz(blob, an, duyulanMetin, dtSn);
                }).catch(function () {
                  try { decCtx.close(); } catch (e) {}
                  sonucCiz(blob, yedekAnaliz(), duyulanMetin, dtSn);
                });
              }).catch(function () {
                sonucCiz(blob, yedekAnaliz(), duyulanMetin, dtSn);
              });
            } else {
              sonucCiz(blob, yedekAnaliz(), duyulanMetin, dtSn);
            }
          }

          if (aktifMR && aktifMR.state !== "inactive") {
            var mrRef = aktifMR;
            aktifMR = null;
            mrRef.onstop = function () {
              var blob = new Blob(chunks, { type: mime || (chunks[0] && chunks[0].type) || "audio/webm" });
              blobuIsle(blob);
            };
            try { mrRef.stop(); } catch (e) { blobuIsle(null); }
          } else {
            aktifMR = null;
            blobuIsle(chunks.length ? new Blob(chunks, { type: mime || "audio/webm" }) : null);
          }
        }

        var durBtn = $("#glDurdurBtn", out);
        if (durBtn) durBtn.onclick = bitirVeAnalizEt;

        /* Emniyet zamanlayıcısı: 16 sn sonra otomatik bitir */
        aktifTimer = setTimeout(bitirVeAnalizEt, 16000);

        /* Eşzamanlı SpeechRecognition (destekliyorsa kelime doğruluğu ve WPM için) */
        var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
        if (SR) {
          try {
            aktifRec = new SR();
            aktifRec.lang = "en-US";
            aktifRec.interimResults = true;
            aktifRec.maxAlternatives = 1;
            aktifRec.onresult = function (ev) {
              var parcalar = [];
              for (var r = 0; r < ev.results.length; r++) {
                if (ev.results[r][0] && ev.results[r][0].transcript) parcalar.push(ev.results[r][0].transcript);
              }
              duyulanMetin = parcalar.join(" ").trim();
              var cy = $("#glCanliYazi", out);
              if (cy && duyulanMetin) cy.innerHTML = '<b>Algılanan:</b> “' + esc(duyulanMetin) + '”';
            };
            aktifRec.onend = function () {
              if (!bitti && duyulanMetin) setTimeout(bitirVeAnalizEt, 260);
            };
            aktifRec.onerror = function () { /* SpeechRecognition hata verse bile ses kaydı devam eder */ };
            aktifRec.start();
          } catch (e) { aktifRec = null; }
        }
      }

      $("#glSadeceMik", root).onclick = kayitBaslat;
      $("#glDinleVeBasla", root).onclick = function () {
        konus(q.en, hiz).then(function () { setTimeout(kayitBaslat, 180); });
      };
    }

    ciz();
    /* Kullanıcının seviyesine uygun canlı cümleleri havuzdan ekle */
    if (global.DHSent && DHSent.testPool) {
      DHSent.testPool().then(function (pool) {
        var maks = svSira[usrSv] || 3;
        var ek = (pool || []).filter(function (s) {
          var w = s && s.en ? s.en.split(/\s+/).length : 0;
          var sv = String(s.level || "").toUpperCase();
          return s && s.en && s.tr && w >= 6 && w <= 13 && (!svSira[sv] || svSira[sv] <= maks);
        }).sort(function () { return Math.random() - 0.5; }).slice(0, 8);
        if (ek.length) liste = GOLGE_CUML.concat(ek.map(function (s) { return { sv: s.level || usrSv, en: s.en, tr: s.tr }; }));
      }).catch(function () {});
    }
  }

  /* =========================================================================
     8) 📰 İLGİ ALANINA GÖRE GÜNÜN 1 DAKİKALIK B1 METNİ (#gunun-metni)
     ========================================================================= */
  var K_GUN_METIN = "dh-gunun-metni-v1";
  var HAZIR_METINLER = {
    is: {
      konu: "İş, Fiyatlama & Toplantı", sv: "B1",
      baslik: "Keeping Prices Fair When Costs Rise",
      metin: "Over the past few months, raw material and shipping costs have increased across many industries. Instead of raising prices immediately, smart teams review their entire cost breakdown first. They negotiate longer contracts with reliable suppliers and look for ways to reduce waste in production. When a price adjustment is truly necessary, explaining the reason clearly helps keep customer trust. In the long run, transparent communication is just as valuable as a competitive quote.",
      tr: "Son birkaç ayda ham madde ve nakliye maliyetleri birçok sektörde arttı. Akıllı ekipler fiyatları hemen yükseltmek yerine önce tüm maliyet dağılımını gözden geçirir. Güvenilir tedarikçilerle daha uzun vadeli sözleşmeler müzakere eder ve üretimde israfı azaltmanın yollarını ararlar. Fiyat güncellemesi gerçekten gerektiğinde nedeni açıkça anlatmak müşteri güvenini korumaya yardımcı olur. Uzun vadede şeffaf iletişim, rekabetçi bir fiyat teklifi kadar değerlidir.",
      kelimeler: [
        { w: "cost breakdown", tr: "maliyet dağılımı / kırılımı" },
        { w: "reliable supplier", tr: "güvenilir tedarikçi" },
        { w: "price adjustment", tr: "fiyat güncellemesi" },
        { w: "competitive quote", tr: "rekabetçi fiyat teklifi" }
      ],
      sorular: [
        { s: "What do smart teams do before raising prices?", ops: ["Review their cost breakdown", "Stop production", "Change all customers"], dogru: 0 },
        { s: "What helps protect customer trust during a price change?", ops: ["Hiding the change", "Explaining the reason clearly", "Sending shorter emails"], dogru: 1 },
        { s: "Which phrase means 'maliyet kırılımı'?", ops: ["long run", "cost breakdown", "reliable supplier"], dogru: 1 }
      ]
    },
    teknoloji: {
      konu: "Teknoloji & Dünya Haberleri", sv: "B1",
      baslik: "How Everyday AI Tools Save Time at Work",
      metin: "More professionals are using lightweight AI assistants to handle repetitive daily tasks. Rather than spending an hour sorting notes or drafting routine emails, people now summarize meetings in seconds. However, technology experts remind users that human judgment still matters most. A quick review always catches subtle tone mistakes before a message goes out. Used wisely, these tools give teams more time for creative problem solving.",
      tr: "Giderek daha fazla profesyonel, tekrarlayan günlük işleri halletmek için hafif yapay zekâ asistanları kullanıyor. İnsanlar notları ayıklamak veya rutin e-postalar taslaklamak için bir saat harcamak yerine artık toplantıları saniyeler içinde özetliyor. Ancak teknoloji uzmanları, insan muhakemesinin hâlâ en önemli unsur olduğunu hatırlatıyor. Kısa bir gözden geçirme, mesaj gitmeden önceki ince ton hatalarını daima yakalar. Akıllıca kullanıldığında bu araçlar ekiplere yaratıcı problem çözme için daha fazla zaman kazandırır.",
      kelimeler: [
        { w: "repetitive tasks", tr: "tekrarlayan işler" },
        { w: "draft an email", tr: "e-posta taslağı hazırlamak" },
        { w: "human judgment", tr: "insan muhakemesi" },
        { w: "subtle mistake", tr: "ince / zor fark edilen hata" }
      ],
      sorular: [
        { s: "What do professionals save time on?", ops: ["Repetitive daily tasks", "Building hardware", "Traveling abroad"], dogru: 0 },
        { s: "Why is a quick human review still important?", ops: ["To make emails longer", "To catch subtle tone mistakes", "To turn off the computer"], dogru: 1 },
        { s: "What does 'draft' mean here?", ops: ["delete", "write a first version", "print"], dogru: 1 }
      ]
    },
    seyahat: {
      konu: "Seyahat & Günlük Hayat", sv: "B1",
      baslik: "Traveling Light Makes Every Trip Easier",
      metin: "Packing only a carry-on suitcase can completely change how you experience a short trip. As soon as your plane lands, you can walk straight out of the airport without waiting at baggage claim. You also avoid extra luggage fees and move much faster between trains and hotels. Experienced travelers choose versatile clothes that match easily in different weather. Once you try traveling light, it is hard to go back to heavy bags.",
      tr: "Yalnızca kabin valizi hazırlamak kısa bir seyahati yaşama biçiminizi tamamen değiştirebilir. Uçağınız iner inmez bagaj bandında beklemeden doğrudan havalimanından çıkabilirsiniz. Ayrıca ekstra bagaj ücretlerinden kurtulur, trenler ve oteller arasında çok daha hızlı hareket edersiniz. Deneyimli gezginler farklı hava koşullarına kolayca uyan çok yönlü kıyafetler seçer. Hafif seyahat etmeyi bir kez denediğinizde ağır çantalara dönmek zorlaşır.",
      kelimeler: [
        { w: "carry-on suitcase", tr: "kabin valizi" },
        { w: "baggage claim", tr: "bagaj teslim bandı" },
        { w: "versatile clothes", tr: "çok yönlü / kolay kombinlenen kıyafetler" },
        { w: "travel light", tr: "az eşyayla seyahat etmek" }
      ],
      sorular: [
        { s: "What do you skip when you only bring a carry-on?", ops: ["Security check", "Waiting at baggage claim", "Boarding pass"], dogru: 1 },
        { s: "What kind of clothes do experienced travelers pick?", ops: ["Heavy winter coats", "Versatile clothes", "Brand new shoes"], dogru: 1 },
        { s: "Which phrase means 'iner inmez'?", ops: ["In the long run", "As soon as your plane lands", "Once you try"], dogru: 1 }
      ]
    },
    saglik: {
      konu: "Sağlık & Yaşam", sv: "B1",
      baslik: "Why a Ten-Minute Walk After Dinner Works",
      metin: "You do not need an intense two-hour workout every day to protect your energy and sleep. Recent health studies show that even a calm ten-minute walk after dinner steadies blood sugar and improves digestion. Stepping outside away from bright screens also signals your brain that the workday is officially over. Many people notice they fall asleep faster and wake up feeling more refreshed. Small daily habits often beat ambitious plans that only last a week.",
      tr: "Enerjinizi ve uykunuzu korumak için her gün yoğun iki saatlik antrenmanlara ihtiyacınız yok. Güncel sağlık araştırmaları, akşam yemeğinden sonra 10 dakikalık sakin bir yürüyüşün bile kan şekerini dengelediğini ve sindirimi iyileştirdiğini gösteriyor. Parlak ekranlardan uzaklaşıp dışarı çıkmak beyninize iş gününün resmen bittiği sinyalini de verir. Pek çok kişi daha hızlı uykuya daldığını ve daha dinç uyandığını fark ediyor. Küçük günlük alışkanlıklar çoğu zaman yalnızca bir hafta süren iddialı planları yener.",
      kelimeler: [
        { w: "steady blood sugar", tr: "kan şekerini dengelemek" },
        { w: "improve digestion", tr: "sindirimi iyileştirmek" },
        { w: "wake up refreshed", tr: "dinç uyanmak" },
        { w: "ambitious plan", tr: "iddialı plan" }
      ],
      sorular: [
        { s: "How long does the recommended after-dinner walk take?", ops: ["Ten minutes", "Two hours", "Forty-five minutes"], dogru: 0 },
        { s: "What extra benefit does stepping away from screens bring?", ops: ["Signals the workday is over", "Makes dinner faster", "Replaces breakfast"], dogru: 0 },
        { s: "What does 'refreshed' mean?", ops: ["exhausted", "rested and energetic", "hungry"], dogru: 1 }
      ]
    }
  };

  function gununMetniEkrani(root) {
    var sv = seviye();
    var bugun = new Date().toISOString().slice(0, 10);
    var kay = null;
    try { kay = JSON.parse(localStorage.getItem(K_GUN_METIN) || "null"); } catch (e) {}
    var aktif = (kay && kay.metin) ? kay : Object.assign({ date: bugun, id: "is" }, HAZIR_METINLER.is);
    var trAcik = false, uretiliyor = false;

    function kaydet(obj) {
      obj.date = bugun;
      obj.okundu = true;
      try { localStorage.setItem(K_GUN_METIN, JSON.stringify(obj)); } catch (e) {}
      if (global.DHGunluk && DHGunluk.akisIsaretle) DHGunluk.akisIsaretle("adim4");
    }

    function ciz() {
      root.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>📰 Günün 1 Dakikalık ' + esc(aktif.sv || sv) + ' Metni</h2>' +
            '<span class="pl-badge ok">' + esc(aktif.konu || "Kişisel Okuma") + '</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">İlgi alanını seç veya kendi konunu yaz — tam seviyene uygun 1 dakikalık doğal okuma &amp; dinleme parçası hazır olsun. Herhangi bir kelimeye dokunup anlamını görebilirsin.</p>' +
          '<div class="pl-row" style="margin-bottom:8px">' +
            [["is", "💼 İş & Fiyatlama"], ["teknoloji", "🌍 Teknoloji"], ["seyahat", "✈️ Seyahat"], ["saglik", "🏥 Sağlık"]].map(function (t) {
              return '<button type="button" class="pl-btn ' + (aktif.id === t[0] ? "" : "ghost") + '" data-gmk="' + t[0] + '" style="padding:6px 10px;font-size:12.5px">' + t[1] + '</button>';
            }).join("") +
          '</div>' +
          '<div class="pl-row" style="margin-bottom:12px">' +
            '<input id="gmOzelKonu" type="text" placeholder="Kendi konunu yaz (ör. Tekstil ihracatı, futbol, kahve kültürü…)" style="flex:1;min-width:200px;padding:9px 12px;border:1.5px solid #94a3b8;border-radius:10px;font:600 13.5px/1.3 inherit;background:#fff;color:#0f172a">' +
            '<button type="button" class="pl-btn" id="gmUretBtn"' + (uretiliyor ? " disabled" : "") + '>' + (uretiliyor ? "⏳ Hazırlanıyor…" : (aiVar() ? "✨ AI ile Bugüne Özel Üret" : "✨ Konuyu Değiştir")) + '</button>' +
          '</div>' +

          '<div style="padding:16px;border-radius:16px;background:#f8fafc;color:#0f172a;border:1.5px solid #cbd5e1;margin-bottom:12px">' +
            '<h3 style="margin:0 0 8px;font-size:18px;color:#1e1b4b">' + esc(aktif.baslik) + '</h3>' +
            '<p style="font-size:16px;line-height:1.7;color:#0f172a;margin:0 0 10px">' + esc(aktif.metin) + '</p>' +
            '<div class="pl-row" style="margin-bottom:8px">' +
              '<button type="button" class="pl-btn ok" id="gmDinleY" style="padding:7px 11px;font-size:13px">🐢 Dinle (0.85×)</button>' +
              '<button type="button" class="pl-btn sec" id="gmDinleN" style="padding:7px 11px;font-size:13px">🔊 Doğal Dinle</button>' +
              '<button type="button" class="pl-btn ghost" id="gmTrBtn" style="padding:7px 11px;font-size:13px">' + (trAcik ? "Türkçeyi Gizle" : "🇹🇷 Türkçesini Göster") + '</button>' +
            '</div>' +
            (trAcik ? '<div style="padding:10px 12px;border-radius:10px;background:#ecfdf5;color:#065f46;border:1px solid #86efac;font-size:14px;line-height:1.55">' + esc(aktif.tr) + '</div>' : '') +
          '</div>' +

          '<div style="margin-bottom:12px">' +
            '<div style="font-size:12px;font-weight:800;color:var(--muted,#334155);margin-bottom:6px">🔑 ANAHTAR İFADELER (TEK TIKLA FSRS TEKRAR\'A EKLE)</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">' +
              (aktif.kelimeler || []).map(function (k, i) {
                return '<div style="padding:10px 12px;border-radius:12px;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;gap:6px">' +
                  '<div><b style="color:#1e1b4b;font-size:14px">' + esc(k.w) + '</b><div style="font-size:12px;color:#0f766e">' + esc(k.tr) + '</div></div>' +
                  '<button type="button" data-gmekle="' + i + '" style="padding:5px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#eef2ff;color:#312e81;font:700 11.5px inherit;cursor:pointer">+ Tekrar</button>' +
                '</div>';
              }).join("") +
            '</div>' +
          '</div>' +

          '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
            '<b style="display:block;font-size:14px;color:#1e1b4b;margin-bottom:8px">✅ 3 Hızlı Anlama Sorusu</b>' +
            (aktif.sorular || []).map(function (q, qi) {
              return '<div style="margin-bottom:10px" data-gmq="' + qi + '">' +
                '<div style="font-weight:700;font-size:14px;color:#0f172a;margin-bottom:5px">' + (qi + 1) + '. ' + esc(q.s) + '</div>' +
                '<div class="pl-row">' + (q.ops || []).map(function (o, oi) {
                  return '<button type="button" class="pl-op" data-gmo="' + qi + ':' + oi + '" style="flex:1;min-width:150px;margin:0;padding:9px 11px;font-size:13.5px">' + esc(o) + '</button>';
                }).join("") + '</div></div>';
            }).join("") +
          '</div>' +
        '</div>';

      $$("[data-gmk]", root).forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute("data-gmk");
          aktif = Object.assign({ id: id }, HAZIR_METINLER[id]);
          trAcik = false; kaydet(aktif); ciz();
        };
      });
      $("#gmDinleY", root).onclick = function () { konus(aktif.metin, 0.84); kaydet(aktif); };
      $("#gmDinleN", root).onclick = function () { konus(aktif.metin, 0.96); kaydet(aktif); };
      $("#gmTrBtn", root).onclick = function () { trAcik = !trAcik; kaydet(aktif); ciz(); };

      $$("[data-gmekle]", root).forEach(function (b) {
        b.onclick = function () {
          var k = (aktif.kelimeler || [])[+b.getAttribute("data-gmekle")];
          if (!k) return;
          if (global.DHFiilMotoru && DHFiilMotoru.tekraraEkle) DHFiilMotoru.tekraraEkle(k.w, k.tr, aktif.baslik);
          b.textContent = "✓ Eklendi"; b.disabled = true;
          if (global.DHTema) global.DHTema.ses("dogru");
        };
      });

      $$("[data-gmo]", root).forEach(function (b) {
        b.onclick = function () {
          var p = b.getAttribute("data-gmo").split(":"), qi = +p[0], oi = +p[1];
          var q = aktif.sorular[qi]; if (!q) return;
          var ok = oi === q.dogru;
          var wrap = $('[data-gmq="' + qi + '"]', root);
          $$("button", wrap).forEach(function (x, j) {
            x.disabled = true;
            if (j === q.dogru) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis");
          });
          if (global.DHTema) global.DHTema.ses(ok ? "dogru" : "yanlis");
          cevapYay(ok, "okuma", q.s, q.ops[oi]);
          kaydet(aktif);
        };
      });

      $("#gmUretBtn", root).onclick = async function () {
        var ozel = ($("#gmOzelKonu", root).value || "").trim() || aktif.konu || "Daily life and work";
        if (!aiVar()) {
          var keys = Object.keys(HAZIR_METINLER);
          var nextId = keys[(keys.indexOf(aktif.id) + 1) % keys.length];
          aktif = Object.assign({ id: nextId }, HAZIR_METINLER[nextId]);
          kaydet(aktif); ciz(); return;
        }
        uretiliyor = true; ciz();
        var raw = await aiSor(
          "You write concise, natural CEFR " + sv + " English 1-minute reading passages for Turkish adult learners. Reply with JSON ONLY.",
          'Topic: ' + ozel + '\nLevel: ' + sv + '\nReturn JSON: {"baslik":"Short English title","metin":"5-6 natural everyday English sentences (80-110 words)","tr":"Natural Turkish translation","kelimeler":[{"w":"phrase1","tr":"Turkish"},{"w":"phrase2","tr":"Turkish"},{"w":"phrase3","tr":"Turkish"},{"w":"phrase4","tr":"Turkish"}],"sorular":[{"s":"Question 1","ops":["A","B","C"],"dogru":0},{"s":"Question 2","ops":["A","B","C"],"dogru":1},{"s":"Question 3","ops":["A","B","C"],"dogru":2}]}',
          850
        );
        uretiliyor = false;
        var j = jsonCoz(raw);
        if (j && j.metin && j.baslik) {
          aktif = Object.assign({ id: "ai", konu: ozel, sv: sv }, j);
          trAcik = false; kaydet(aktif);
        }
        ciz();
      };
    }
    kaydet(aktif);
    ciz();
  }

  /* =========================================================================
     9) 📊 TEK SAYFALIK GERÇEK CEFR GELİŞİM KARNESİ (#karne)
     ========================================================================= */
  async function cefrKarneEkrani(root) {
    root.innerHTML = '<div class="pl-card"><h2>📊 CEFR Gelişim Karnen hesaplanıyor…</h2><p class="pl-sub">FSRS bellek kayıtları, hata defteri, kelime dağarcığı ve ders ilerlemesi birleştiriliyor.</p></div>';

    var sv = seviye();
    var idxSv = SIRA.indexOf(sv);
    var sonrakiSv = (idxSv >= 0 && idxSv < SIRA.length - 1) ? SIRA[idxSv + 1] : "C1+";

    /* 1) FSRS cümle & kelime istatistikleri + inatçı kartlar */
    var toplamKart = 0, olgunKart = 0, toplamOlas = 0, olasSay = 0, leechList = [], simdi = Date.now();
    try {
      var mir = JSON.parse(localStorage.getItem("dh-progress-mirror-v1") || "{}") || {};
      var seenSrs = {};
      function islemSrs(id, rec) {
        if (!rec || rec.never || seenSrs[id]) return;
        seenSrs[id] = 1;
        toplamKart++;
        if ((+rec.interval || 0) >= 7 || (+rec.stability || 0) >= 7) olgunKart++;
        if (global.DHFSRS && DHFSRS.olasilik) {
          var r = DHFSRS.olasilik(rec, simdi);
          if (r > 0) { toplamOlas += r; olasSay++; }
        }
        if ((+rec.lapses || 0) >= 2) {
          leechList.push({ id: id, lapses: +rec.lapses || 2 });
        }
      }
      Object.keys(mir).forEach(function (k) {
        if (k.indexOf("srs:") === 0) islemSrs(k.slice(4), mir[k]);
      });
      if (global.DHStorage && DHStorage.keys) {
        var ks = await DHStorage.keys("srs:");
        for (var i = 0; i < ks.length; i++) {
          var sid = ks[i].slice(4);
          if (!seenSrs[sid]) islemSrs(sid, await DHStorage.get(ks[i]));
        }
      }
    } catch (e) {}

    /* 2) Kelime dağarcığı tahmini */
    var wlSay = 0, aiWSay = 0;
    try { wlSay = (JSON.parse(localStorage.getItem("dh-word-study-list-v1") || "[]") || []).length; } catch (e) {}
    try { aiWSay = Object.keys(JSON.parse(localStorage.getItem("dh-word-ai-cache-v2") || "{}") || {}).length; } catch (e) {}
    var tabanKel = { A1: 350, A2: 850, B1: 1650, B2: 2800, C1: 4200 }[sv] || 1200;
    var aktifKelime = tabanKel + wlSay + aiWSay + Math.round(olgunKart * 1.4);

    /* 3) Hata defteri → İlk 3 Türkçe Girişim (L1) kategorisi */
    var l1Sayac = {
      "prepositions": { ad: "Edatlar (in / on / at / to)", n: 0, klinik: "prepositions" },
      "tense-contrast": { ad: "Zaman Uyumu (Present Perfect / Past)", n: 0, klinik: "tense-contrast" },
      "articles": { ad: "Tanımlıklar (a / an / the)", n: 0, klinik: "articles" },
      "be-traps": { ad: "Fiil & am/is/are Yapısı", n: 0, klinik: "be-traps" },
      "word-order": { ad: "Kelime Sırası & Dolaylı Soru", n: 0, klinik: "word-order" },
      "false-friends": { ad: "Kelime Seçimi & False Friends", n: 0, klinik: "false-friends" }
    };
    var toplamHata = 0;
    try {
      if (global.LearningErrorDB && LearningErrorDB.all) {
        var errs = await LearningErrorDB.all();
        toplamHata = (errs || []).length;
        (errs || []).forEach(function (e) {
          var t = ((e.en || "") + " " + (e.type || "") + " " + (e.reason || "") + " " + (e.userAnswer || "")).toLowerCase();
          if (/preposition|edat|\b(in|on|at|to|for|with|depend|married|discuss|listen)\b/.test(t)) l1Sayac["prepositions"].n++;
          else if (/tense|zaman|perfect|past|since|for|ago|yesterday|yet/.test(t)) l1Sayac["tense-contrast"].n++;
          else if (/article|tanımlık|\b(the|an|advice|information)\b/.test(t)) l1Sayac["articles"].n++;
          else if (/\bam\b|\bis\b|\bare\b|agree|understand|there are/.test(t)) l1Sayac["be-traps"].n++;
          else if (/order|sıra|indirect|where|what time|hardly|scarcely/.test(t)) l1Sayac["word-order"].n++;
          else l1Sayac["false-friends"].n++;
          if ((+e.count || 1) >= 2 && e.en && !leechList.some(function (x) { return x.en === e.en; })) {
            leechList.push({ id: e.sentenceId || "", en: e.en, tr: e.tr || "", lapses: +e.count || 2 });
          }
        });
      }
    } catch (e) {}

    /* Leech cümle metinlerini tamamla */
    var eksikIds = leechList.filter(function (x) { return !x.en && x.id; }).slice(0, 6).map(function (x) { return x.id; });
    if (eksikIds.length && global.DHSent && DHSent.byIds) {
      try {
        var found = await DHSent.byIds(eksikIds);
        var fm = {}; (found || []).forEach(function (s) { if (s) fm[s.id] = s; });
        leechList.forEach(function (x) { if (!x.en && fm[x.id]) { x.en = fm[x.id].en; x.tr = fm[x.id].tr; } });
      } catch (e) {}
    }
    leechList = leechList.filter(function (x) { return x.en; }).sort(function (a, b) { return b.lapses - a.lapses; }).slice(0, 5);

    var top3L1 = Object.keys(l1Sayac).map(function (k) { return l1Sayac[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
    var seviyeYuzde = Math.min(98, Math.max(8, Math.round((olgunKart / 120) * 65 + (toplamKart > 0 ? Math.min(35, (toplamKart / 160) * 35) : 10))));
    var tahminiGun = Math.max(3, Math.round((100 - seviyeYuzde) * 0.45));
    var ortHatirlama = olasSay ? Math.round((toplamOlas / olasSay) * 100) : 82;
    var radarHtml = (global.DHGorsel && DHGorsel.beceriRadari) ? DHGorsel.beceriRadari() : "";
    var geceSon = null; try { geceSon = JSON.parse(localStorage.getItem("dh-gece-son-v1") || "null"); } catch (e) {}

    root.innerHTML =
      '<div class="pl-card">' +
        '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px">' +
          '<div><span class="pl-badge ok">CEFR ' + esc(sv) + ' → ' + esc(sonrakiSv) + '</span><h2 style="margin-top:6px">📊 Tek Sayfalık Gerçek Gelişim Karnen</h2></div>' +
          '<button type="button" class="pl-btn sec" id="krPngBtn" style="padding:8px 12px;font-size:13px">🏅 PNG İndir</button>' +
        '</div>' +

        /* Üst 4 metrik kutusu */
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0">' +
          '<div style="padding:13px;border-radius:14px;background:#eef2ff;color:#0f172a;border:1px solid #c7d2fe"><div style="font-size:11.5px;font-weight:800;color:#4338ca">TAHMİNİ AKTİF KELİME</div><div style="font-size:26px;font-weight:900;color:#1e1b4b">' + aktifKelime.toLocaleString("tr-TR") + '</div><small style="color:#334155">+' + (wlSay + aiWSay) + ' kişisel kelime</small></div>' +
          '<div style="padding:13px;border-radius:14px;background:#ecfdf5;color:#0f172a;border:1px solid #a7f3d0"><div style="font-size:11.5px;font-weight:800;color:#047857">FSRS BELLEK GÜCÜ</div><div style="font-size:26px;font-weight:900;color:#065f46">%' + ortHatirlama + '</div><small style="color:#334155">' + olgunKart + ' olgun / ' + toplamKart + ' kart</small></div>' +
          '<div style="padding:13px;border-radius:14px;background:#fef3c7;color:#0f172a;border:1px solid #fcd34d"><div style="font-size:11.5px;font-weight:800;color:#b45309">' + esc(sv) + ' → ' + esc(sonrakiSv) + ' İLERLEME</div><div style="font-size:26px;font-weight:900;color:#78350f">%' + seviyeYuzde + '</div><small style="color:#334155">Tahmini ~' + tahminiGun + ' gün kaldı</small></div>' +
          '<div style="padding:13px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1"><div style="font-size:11.5px;font-weight:800;color:#475569">GECE &amp; HATA TAKİBİ</div><div style="font-size:26px;font-weight:900;color:#0f172a">' + toplamHata + '</div><small style="color:#334155">hata · ' + (geceSon ? "🌙 Gece aktif" : "🌙 Gece hazır") + '</small></div>' +
        '</div>' +

        /* Seviye mezuniyet barı */
        '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;margin-bottom:14px">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px"><b style="color:#1e1b4b">' + esc(sv) + ' Seviyesi Ustalık Çubuğu</b><b style="color:#4f46e5">%' + seviyeYuzde + '</b></div>' +
          '<div style="height:10px;border-radius:99px;background:#e2e8f0;overflow:hidden"><div style="height:100%;width:' + seviyeYuzde + '%;background:linear-gradient(90deg,#5b3fd6,#10b981);border-radius:99px"></div></div>' +
          '<div class="pl-row" style="margin-top:10px">' +
            '<a class="pl-btn ok" href="#klinik?tur=' + encodeURIComponent(top3L1[0].klinik) + '">🎯 En Zayıf Konumu Kapat →</a>' +
            '<a class="pl-btn sec" href="#mezuniyet">🎓 ' + esc(sonrakiSv) + ' Mezuniyet Sınavı</a>' +
            '<a class="pl-btn ghost" href="./gece.html">🌙 Gece Pekiştir</a>' +
          '</div>' +
        '</div>' +

        /* İlk 3 L1 Hatası + 5 Eksenli Radar */
        '<div class="pl-compare" style="margin-bottom:14px">' +
          '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
            '<b style="display:block;font-size:14.5px;color:#1e1b4b;margin-bottom:8px">🩺 En Sık İlk 3 Türkçe Girişim (L1) Alanın</b>' +
            top3L1.map(function (x, i) {
              return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:' + (i ? "1px solid #e2e8f0" : "0") + '">' +
                '<div><b style="font-size:13.5px;color:#0f172a">' + (i + 1) + '. ' + esc(x.ad) + '</b><div style="font-size:12px;color:#334155">' + (x.n ? (x.n + ' kayıt') : 'Önleyici pratik önerilir') + '</div></div>' +
                '<a href="./pedagoji-studyo.html?tur=' + encodeURIComponent(x.klinik) + '#klinik" style="padding:5px 9px;border-radius:8px;background:#eef2ff;color:#312e81;font:700 12px inherit;text-decoration:none;white-space:nowrap">Klinik →</a>' +
              '</div>';
            }).join("") +
          '</div>' +
          '<div style="padding:14px;border-radius:14px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1">' +
            '<b style="display:block;font-size:14.5px;color:#1e1b4b;margin-bottom:4px;text-align:center">🎯 5 Eksenli Beceri Dengesi</b>' +
            radarHtml +
          '</div>' +
        '</div>' +

        /* İnatçı (Leech) Kartlar Kurtarma Listesi */
        '<div style="padding:14px;border-radius:14px;background:#fef3c7;color:#0f172a;border:1px solid #fcd34d">' +
          '<b style="display:block;font-size:14.5px;color:#78350f;margin-bottom:6px">🧩 İnatçı Kart Kurtarma (' + leechList.length + ' kart)</b>' +
          (leechList.length
            ? leechList.map(function (lc, i) {
                return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:' + (i ? "1px solid rgba(180,83,9,.2)" : "0") + ';flex-wrap:wrap">' +
                  '<div style="flex:1;min-width:180px"><b style="font-size:13.5px;color:#0f172a">' + esc(lc.en) + '</b>' + (lc.tr ? '<div style="font-size:12px;color:#78350f">' + esc(lc.tr) + '</div>' : '') + '</div>' +
                  '<button type="button" data-kleech="' + i + '" style="padding:6px 10px;border-radius:9px;border:0;background:#b45309;color:#fff;font:800 12px inherit;cursor:pointer">🧩 Kalıcılaştır</button>' +
                '</div>';
              }).join("")
            : '<div style="font-size:13.5px;color:#78350f">Harika! Şu an 2+ kez takıldığın inatçı kartın yok.</div>') +
        '</div>' +
      '</div>';

    $$("[data-kleech]", root).forEach(function (b) {
      b.onclick = function () {
        var lc = leechList[+b.getAttribute("data-kleech")];
        if (lc && global.DHGunluk && DHGunluk.leechKurtarAc) DHGunluk.leechKurtarAc(lc.en, lc.tr);
      };
    });
    var pb = $("#krPngBtn", root);
    if (pb) pb.onclick = function () {
      if (global.DHTema && DHTema.basariKarti) {
        DHTema.basariKarti({ baslik: "CEFR " + sv + " Gelişim Karnesi", alt: aktifKelime + " Aktif Kelime · %" + ortHatirlama + " FSRS Bellek", seviye: sv, skor: "%" + seviyeYuzde });
      }
    };
  }

  function baslat() {
    global.addEventListener("hashchange", rota);
    rota();
  }

  global.DHPedLab = {
    SURUM: "9",
    baslat: baslat,
    rota: rota,
    refleksiyonCiz: refleksiyonCiz,
    GOREVLER: GOREVLER,
    KLINIKLER: KLINIKLER,
    MINIMAL_CIFTLER: MINIMAL_CIFTLER,
    BAGLANTILI_KONUSMA: BAGLANTILI_KONUSMA
  };
})(typeof window !== "undefined" ? window : globalThis);
