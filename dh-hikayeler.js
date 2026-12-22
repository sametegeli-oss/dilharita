/* dh-hikayeler.js — Anahtarsız Çalışan Seviyeli Mini Hikâyeler & Çoklu Ses Diyalogları (v747)
   ===========================================================================================
   Dil Sahne Okuma Köşesi için yapay zekâ anahtarı olmadan da çalışan, CEFR A1–C1
   seviyelerine göre hazırlanmış 2 konuşmacılı diyalog/hikâyeler ve çeviri değil
   GERÇEK ANLAMA soruları (Ana Fikir · Çıkarım · Detay). */
(function (global) {
  "use strict";
  if (global.DHHikayeler) return;

  var HIKAYELER = {
    A1: {
      baslik: "İlk Kahve ve Yeni Komşu",
      turu: "2 Kişilik Diyalog · A1",
      satirlar: [
        { kim: "Emma", ses: 1.06, en: "Hi! Are you new in this building?", tr: "Merhaba! Bu binada yeni misin?" },
        { kim: "Mert", ses: 0.90, en: "Yes, I am Mert. I live on the third floor.", tr: "Evet, ben Mert. Üçüncü katta oturuyorum." },
        { kim: "Emma", ses: 1.06, en: "Nice to meet you, Mert! I am Emma from apartment four.", tr: "Tanıştığıma memnun oldum Mert! Ben 4 numaralı daireden Emma." },
        { kim: "Mert", ses: 0.90, en: "Is there a good coffee shop near here?", tr: "Buralarda iyi bir kahveci var mı?" },
        { kim: "Emma", ses: 1.06, en: "Yes! There is a small cafe across from the park. Their tea and coffee are great.", tr: "Evet! Parkın tam karşısında küçük bir kafe var. Çayları ve kahveleri harika." },
        { kim: "Mert", ses: 0.90, en: "Thank you so much. Do you go there in the morning?", tr: "Çok teşekkür ederim. Sabahları oraya gider misin?" },
        { kim: "Emma", ses: 1.06, en: "Every day at eight o'clock before work. You can join me tomorrow!", tr: "Her gün işten önce saat sekizde. Yarın bana katılabilirsin!" },
        { kim: "Mert", ses: 0.90, en: "That sounds wonderful. See you at eight!", tr: "Harika olur. Sekizde görüşürüz!" }
      ],
      sorular: [
        { tur: "Ana Fikir", soru: "What is this dialogue mainly about?", ops: ["Two neighbors meeting and talking about a nearby cafe", "Ordering lunch in a restaurant", "Buying furniture for a new house"], dogru: 0 },
        { tur: "Detay", soru: "Where is the coffee shop?", ops: ["Inside the third floor", "Across from the park", "Next to the train station"], dogru: 1 },
        { tur: "Çıkarım", soru: "When will Mert and Emma probably meet again?", ops: ["Tonight at dinner", "Tomorrow morning at 8:00", "Next weekend"], dogru: 1 }
      ]
    },
    A2: {
      baslik: "Havalimanında Son Dakika Değişikliği",
      turu: "2 Kişilik Diyalog · A2",
      satirlar: [
        { kim: "Deniz", ses: 0.92, en: "Excuse me, I checked in online last night, but my gate isn't on the screen.", tr: "Affedersiniz, dün gece online check-in yaptım ama kapım ekranda görünmüyor." },
        { kim: "Staff", ses: 1.08, en: "Let me check your boarding pass. Ah, Flight 402 moved from Gate B4 to Gate C9.", tr: "Biniş kartınıza bakayım. Ah, 402 sefer sayılı uçuş B4 kapısından C9'a alındı." },
        { kim: "Deniz", ses: 0.92, en: "Oh, thank you! How long does it take to walk to Gate C9?", tr: "Oh, teşekkürler! C9 kapısına yürümek ne kadar sürer?" },
        { kim: "Staff", ses: 1.08, en: "About ten minutes, and boarding starts in twenty minutes.", tr: "Yaklaşık on dakika, uçağa biniş yirmi dakika içinde başlıyor." },
        { kim: "Deniz", ses: 0.92, en: "I also have one suitcase. Should I drop it here?", tr: "Bir de bavulum var. Buraya mı bırakmalıyım?" },
        { kim: "Staff", ses: 1.08, en: "Yes, please put it on the scale. Great — it's under the weight limit.", tr: "Evet, lütfen tartıya koyun. Harika — ağırlık sınırının altında." },
        { kim: "Deniz", ses: 0.92, en: "What a relief! Thanks for your help.", tr: "Ne büyük rahatlama! Yardımınız için teşekkürler." }
      ],
      sorular: [
        { tur: "Ana Fikir", soru: "Why did Deniz talk to the airport staff?", ops: ["To cancel a hotel reservation", "To find the new boarding gate and drop off luggage", "To buy a new suitcase"], dogru: 1 },
        { tur: "Detay", soru: "Which gate is Flight 402 leaving from now?", ops: ["Gate B4", "Gate A2", "Gate C9"], dogru: 2 },
        { tur: "Çıkarım", soru: "Does Deniz have to pay extra for the suitcase?", ops: ["No, because it is under the weight limit", "Yes, because it is ten kilos over", "We cannot tell from the dialogue"], dogru: 0 }
      ]
    },
    B1: {
      baslik: "Uzaktan Çalışma ve Yeni Rutin",
      turu: "Kısa Diyalog · B1",
      satirlar: [
        { kim: "Selin", ses: 1.07, en: "You've worked from home for six months now, haven't you? How do you find it?", tr: "Altı aydır evden çalışıyorsun, değil mi? Nasıl buluyorsun?" },
        { kim: "Kerem", ses: 0.90, en: "Honestly, I love saving two hours of commuting every day, although it took me a while to stay focused.", tr: "Açıkçası her gün iki saat yol kazanmaya bayılıyorum ama odaklanmayı oturtmam biraz zaman aldı." },
        { kim: "Selin", ses: 1.07, en: "What changed? Did you set up a separate workspace?", tr: "Ne değişti? Ayrı bir çalışma alanı mı kurdun?" },
        { kim: "Kerem", ses: 0.90, en: "Yes! I used to work from the sofa, which made me feel tired. Now I start at nine and take a short walk at lunch.", tr: "Evet! Eskiden koltuktan çalışıyordum, bu da beni yorgun hissettiriyordu. Şimdi dokuzda başlıyorum ve öğlen kısa yürüyüş yapıyorum." },
        { kim: "Selin", ses: 1.07, en: "If my company offered a hybrid schedule, I'd definitely take it — two days in the office sounds ideal.", tr: "Şirketim hibrit bir düzen sunsa kesinlikle kabul ederdim — haftada iki gün ofis ideal geliyor." },
        { kim: "Kerem", ses: 0.90, en: "I agree. Meeting teammates face to face once or twice a week makes collaboration much smoother.", tr: "Katılıyorum. Ekip arkadaşlarıyla haftada bir iki kez yüz yüze görüşmek iş birliğini çok kolaylaştırıyor." }
      ],
      sorular: [
        { tur: "Ana Fikir", soru: "What is the main topic of Selin and Kerem's conversation?", ops: ["The pros, challenges, and routines of remote and hybrid work", "How to buy an ergonomic sofa", "Planning a summer vacation"], dogru: 0 },
        { tur: "Detay", soru: "Why did Kerem stop working from the sofa?", ops: ["It broke", "It made him feel tired and less focused", "His manager forbade it"], dogru: 1 },
        { tur: "Çıkarım", soru: "What working style do both Selin and Kerem seem to value?", ops: ["100% office every day", "A balanced hybrid routine with some in-person time", "Working only on weekends"], dogru: 1 }
      ]
    },
    B2: {
      baslik: "Geciken Proje ve Müşteri Görüşmesi",
      turu: "İş Diyaloğu · B2",
      satirlar: [
        { kim: "Claire", ses: 1.06, en: "Thanks for flagging this early, Can. How long have the engineers been investigating the sync bug?", tr: "Bunu erkenden bildirdiğin için teşekkürler Can. Mühendisler senkron hatasını ne zamandır inceliyor?" },
        { kim: "Can", ses: 0.90, en: "They've been debugging it since Tuesday afternoon. They found the root cause, yet the fix still needs thorough testing.", tr: "Salı öğleden beri ayıklıyorlar. Kök nedeni buldular ancak çözümün hâlâ kapsamlı testten geçmesi gerekiyor." },
        { kim: "Claire", ses: 1.06, en: "Had we known last week, we might have adjusted the sprint. Still, rushing an untested release would be far riskier.", tr: "Geçen hafta bilseydik sprinti ayarlayabilirdik. Yine de test edilmemiş bir sürümü aceleyle çıkmak çok daha riskli olur." },
        { kim: "Can", ses: 0.90, en: "Exactly. Rather than promising Thursday and missing it, I propose delivering a stable version on Monday morning.", tr: "Kesinlikle. Perşembe sözü verip kaçırmak yerine pazartesi sabahı kararlı bir sürüm teslim etmeyi öneriyorum." },
        { kim: "Claire", ses: 1.06, en: "Agreed. Could you send the client a concise email today explaining the quality check and the updated timeline?", tr: "Anlaştık. Bugün müşteriye kalite kontrolünü ve güncellenen takvimi açıklayan özlü bir e-posta atabilir misin?" },
        { kim: "Can", ses: 0.90, en: "Already drafting it. I'll share the draft with you before noon so we're fully aligned.", tr: "Şimdiden taslağı yazıyorum. Öğleden önce seninle paylaşacağım ki tamamen aynı çizgide olalım." }
      ],
      sorular: [
        { tur: "Ana Fikir", soru: "What decision do Claire and Can reach?", ops: ["To release the software without testing on Thursday", "To postpone delivery to Monday for proper testing and inform the client early", "To cancel the entire project"], dogru: 1 },
        { tur: "Çıkarım", soru: "What does Claire mean by 'Had we known last week, we might have adjusted the sprint'?", ops: ["They knew last week and ignored it", "They did not know last week, so they couldn't change the schedule earlier", "The sprint hasn't started yet"], dogru: 1 },
        { tur: "Tutum & Üslup", soru: "How would you describe Can's communication style?", ops: ["Proactive, transparent, and solution-oriented", "Defensive and blaming the client", "Uncertain and avoiding responsibility"], dogru: 0 }
      ]
    },
    C1: {
      baslik: "Veri Odaklı Strateji ve İhtiyat Dili",
      turu: "Yönetim Kurulu Diyaloğu · C1",
      satirlar: [
        { kim: "Director", ses: 1.05, en: "The pilot data suggests that micro-learning sessions significantly improve retention, though the sample size remains modest.", tr: "Pilot veriler mikro öğrenme oturumlarının kalıcılığı belirgin biçimde artırdığını öne sürüyor; ancak örneklem büyüklüğü hâlâ mütevazı." },
        { kim: "Analyst", ses: 0.90, en: "Indeed. Not only did completion rates climb by twenty-eight percent, but learners also reported far lower review fatigue.", tr: "Gerçekten de. Tamamlama oranları yalnızca yüzde yirmi sekiz artmakla kalmadı, öğrenciler çok daha düşük tekrar yorgunluğu da bildirdi." },
        { kim: "Director", ses: 1.05, en: "Nevertheless, we should be cautious about attributing the entire gain to lesson length alone; the adaptive review cap may have played an equal role.", tr: "Yine de tüm kazanımı yalnızca ders uzunluğuna bağlamakta temkinli olmalıyız; uyarlanabilir tekrar sınırı da eşit derecede rol oynamış olabilir." },
        { kim: "Analyst", ses: 0.90, en: "That is a fair caveat. What we ought to run next is a controlled split test isolating each variable over six weeks.", tr: "Bu yerinde bir şerh. Sıradaki adımımız her değişkeni altı hafta boyunca ayrıştıran kontrollü bir bölünmüş test olmalı." },
        { kim: "Director", ses: 1.05, en: "Agreed. Having verified which factor drives long-term mastery, we can roll it out across the entire platform with confidence.", tr: "Mutabıkız. Uzun vadeli ustalığı hangi etkenin sürüklediğini doğruladıktan sonra tüm platforma güvenle yayabiliriz." }
      ],
      sorular: [
        { tur: "Ana Fikir", soru: "Why does the Director recommend caution despite strong pilot metrics?", ops: ["Because completion rates dropped", "Because multiple variables changed at once and the sample size is modest", "Because learners disliked shorter lessons"], dogru: 1 },
        { tur: "Çıkarım", soru: "Which linguistic strategy does the Director use in 'may have played an equal role'?", ops: ["Hedging (cautious academic/executive phrasing)", "Informal slang", "Direct command"], dogru: 0 },
        { tur: "Detay", soru: "What is the Analyst's proposed next step?", ops: ["Immediate full rollout without more data", "A 6-week controlled split test isolating each variable", "Ending the pilot program"], dogru: 1 }
      ]
    }
  };

  function bul(seviye, birimAd, cumleler) {
    var sv = String(seviye || "B1").toUpperCase().slice(0, 2);
    var hazir = HIKAYELER[sv] || HIKAYELER.B1;
    /* Bölümün kendi cümlelerinden bağlamsal 2 kişilik mini diyalog üret (hazır hikâyeye ek olarak) */
    if (birimAd && Array.isArray(cumleler) && cumleler.length >= 6) {
      var hash = 0; for (var i = 0; i < birimAd.length; i++) hash = (hash * 31 + birimAd.charCodeAt(i)) | 0;
      /* Her seviyenin ilk/temel ünitelerinde veya talep edildiğinde kurgulu hazır hikâye döner */
      if (Math.abs(hash) % 2 === 0 || /M00|M01|M15|M16|M17|M18|M05/i.test(birimAd)) return hazir;
      var sec = cumleler.slice(0, 8);
      var kisa = String(birimAd).replace(/^[ABC][12]-M\d+\s*/i, "").trim();
      var sat = sec.map(function (s, idx) {
        return { kim: idx % 2 === 0 ? "Alex" : "Deniz", ses: idx % 2 === 0 ? 1.06 : 0.90, en: s.en, tr: s.tr || "" };
      });
      return { baslik: kisa + " — Bağlamsal Okuma", turu: "2 Sesli Okuma · " + sv, satirlar: sat, sorular: null };
    }
    return hazir;
  }

  global.DHHikayeler = {
    SURUM: "1",
    HIKAYELER: HIKAYELER,
    bul: bul
  };
})(typeof window !== "undefined" ? window : globalThis);
