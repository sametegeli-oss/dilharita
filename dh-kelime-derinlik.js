/* dh-kelime-derinlik.js — Kelime Derinliği Bankası (v747)
   ======================================================================
   1) Kelime Ailesi (Morphology): kök → fiil / isim / sıfat / zarf + bağlam testi
   2) Eşdizimler (Collocations): Türk öğrencilerin en çok karıştırdığı doğru/yanlış eşleşmeler
   3) Resmiyet Ölçeği (Register): Günlük (Informal) ↔ Nötr ↔ Resmi (Formal)
   Hem word-popup.js içinde anlık bilgi kartı olarak hem de Pedagoji Stüdyosu'nda
   etkileşimli alıştırma olarak kullanılır (sıfır API maliyeti, tam çevrimdışı). */
(function (global) {
  "use strict";
  if (global.DHKelimeDerinlik) return;

  var AILELER = [
    { kok: "decide", tr: "karar vermek", v: "decide", n: "decision", adj: "decisive", adv: "decisively",
      ornek: "We need to make a ______ before Friday.", cevap: "decision", sec: ["decide", "decision", "decisive", "decisively"] },
    { kok: "create", tr: "oluşturmak / yaratmak", v: "create", n: "creation", adj: "creative", adv: "creatively",
      ornek: "She solved the budget issue very ______.", cevap: "creatively", sec: ["create", "creation", "creative", "creatively"] },
    { kok: "succeed", tr: "başarmak", v: "succeed", n: "success", adj: "successful", adv: "successfully",
      ornek: "The launch was a huge ______ for the whole team.", cevap: "success", sec: ["succeed", "success", "successful", "successfully"] },
    { kok: "economy", tr: "ekonomi", v: "economize", n: "economy", adj: "economic", adv: "economically",
      ornek: "The report highlights rapid ______ growth in the region.", cevap: "economic", sec: ["economy", "economic", "economize", "economically"] },
    { kok: "effect", tr: "etki", v: "affect", n: "effect", adj: "effective", adv: "effectively",
      ornek: "Clear communication helps teams work more ______.", cevap: "effectively", sec: ["effect", "affect", "effective", "effectively"] },
    { kok: "rely", tr: "güvenmek / dayanmak", v: "rely", n: "reliability", adj: "reliable", adv: "reliably",
      ornek: "We need a more ______ supplier for key components.", cevap: "reliable", sec: ["rely", "reliability", "reliable", "reliably"] },
    { kok: "analyze", tr: "analiz etmek", v: "analyze", n: "analysis", adj: "analytical", adv: "analytically",
      ornek: "Her ______ of the customer data revealed a hidden trend.", cevap: "analysis", sec: ["analyze", "analysis", "analytical", "analytically"] },
    { kok: "respond", tr: "yanıt vermek", v: "respond", n: "response", adj: "responsive", adv: "responsively",
      ornek: "Thank you for your prompt ______ to my inquiry.", cevap: "response", sec: ["respond", "response", "responsive", "responsively"] },
    { kok: "compete", tr: "rekabet etmek", v: "compete", n: "competition", adj: "competitive", adv: "competitively",
      ornek: "The software market has become fiercely ______.", cevap: "competitive", sec: ["compete", "competition", "competitive", "competitively"] },
    { kok: "clarify", tr: "netleştirmek", v: "clarify", n: "clarity", adj: "clear", adv: "clearly",
      ornek: "Could you ______ the timeline for the second phase?", cevap: "clarify", sec: ["clarify", "clarity", "clear", "clearly"] },
    { kok: "innovate", tr: "yenilik yapmak", v: "innovate", n: "innovation", adj: "innovative", adv: "innovatively",
      ornek: "Their ______ approach cut delivery times in half.", cevap: "innovative", sec: ["innovate", "innovation", "innovative", "innovatively"] },
    { kok: "persuade", tr: "ikna etmek", v: "persuade", n: "persuasion", adj: "persuasive", adv: "persuasively",
      ornek: "He gave a very ______ presentation to the board.", cevap: "persuasive", sec: ["persuade", "persuasion", "persuasive", "persuasively"] },
    { kok: "flexibility", tr: "esneklik", v: "flex", n: "flexibility", adj: "flexible", adv: "flexibly",
      ornek: "Remote work gives employees greater ______.", cevap: "flexibility", sec: ["flex", "flexibility", "flexible", "flexibly"] },
    { kok: "assume", tr: "varsaymak", v: "assume", n: "assumption", adj: "assumed", adv: "presumably",
      ornek: "That plan is based on a risky ______.", cevap: "assumption", sec: ["assume", "assumption", "assumed", "presumably"] },
    { kok: "confident", tr: "kendinden emin", v: "confide", n: "confidence", adj: "confident", adv: "confidently",
      ornek: "Daily speaking practice builds real ______.", cevap: "confidence", sec: ["confide", "confidence", "confident", "confidently"] },
    { kok: "accurate", tr: "doğru / isabetli", v: "verify", n: "accuracy", adj: "accurate", adv: "accurately",
      ornek: "Please double-check the figures for ______.", cevap: "accuracy", sec: ["accurate", "accuracy", "accurately", "verify"] }
  ];

  var ESDIZIMLER = [
    { dogru: "make a decision", yanlis: "do a decision", tr: "karar vermek", cumle: "We need to ______ a decision by noon.", bos: "make", cel: ["do", "take", "give"], not: "Decision ile fiil 'make' olur (do değil)." },
    { dogru: "do homework", yanlis: "make homework", tr: "ödev yapmak", cumle: "He always ______ his homework before dinner.", bos: "does", cel: ["makes", "takes", "works"], not: "Görev/iş/ödev için 'do' kullanılır." },
    { dogru: "heavy rain", yanlis: "strong rain", tr: "şiddetli yağmur", cumle: "The flight was delayed due to ______ rain.", bos: "heavy", cel: ["strong", "big", "hard"], not: "Yağmur/trafik için 'heavy', rüzgâr/kahve için 'strong' kullanılır." },
    { dogru: "strong coffee", yanlis: "heavy coffee", tr: "sert kahve", cumle: "I need a cup of ______ coffee this morning.", bos: "strong", cel: ["heavy", "hard", "thick"], not: "Kahve/çay/rüzgâr için 'strong' kullanılır." },
    { dogru: "miss a flight", yanlis: "lose a flight", tr: "uçağı kaçırmak", cumle: "Hurry up or we will ______ our flight!", bos: "miss", cel: ["lose", "escape", "skip"], not: "Uçak, tren, toplantı, fırsat kaçırmak = 'miss' (lose değil)." },
    { dogru: "pay attention", yanlis: "give attention", tr: "dikkat etmek", cumle: "Please ______ close attention to the safety briefing.", bos: "pay", cel: ["give", "make", "do"], not: "'Attention' ile standart eşdizim 'pay attention'dır." },
    { dogru: "take a risk", yanlis: "make a risk", tr: "risk almak", cumle: "Sometimes you have to ______ a calculated risk.", bos: "take", cel: ["make", "do", "put"], not: "Risk almak = 'take a risk'." },
    { dogru: "hold a meeting", yanlis: "make a meeting", tr: "toplantı düzenlemek", cumle: "Let's ______ a brief meeting tomorrow morning.", bos: "hold", cel: ["make", "do", "build"], not: "Toplantı yapmak = 'hold / have / schedule a meeting' (make değil)." },
    { dogru: "reach an agreement", yanlis: "arrive an agreement", tr: "anlaşmaya varmak", cumle: "Both sides finally ______ an agreement.", bos: "reached", cel: ["arrived", "got", "made"], not: "Anlaşmaya/sonuca varmak = 'reach an agreement / conclusion'." },
    { dogru: "raise a question", yanlis: "lift a question", tr: "soru/konu gündeme getirmek", cumle: "That audit ______ several serious questions.", bos: "raised", cel: ["lifted", "did", "made"], not: "Bir konuyu/soruyu gündeme getirmek = 'raise a question/concern'." },
    { dogru: "commit a mistake / make a mistake", yanlis: "do a mistake", tr: "hata yapmak", cumle: "Everyone ______ mistakes when learning a language.", bos: "makes", cel: ["does", "gives", "puts"], not: "Hata yapmak = 'make a mistake' (asla 'do a mistake' değil)." },
    { dogru: "gain experience", yanlis: "win experience", tr: "deneyim kazanmak", cumle: "She moved abroad to ______ international experience.", bos: "gain", cel: ["win", "earn", "take"], not: "Deneyim/hız/güven kazanmak = 'gain' (win yarışma/ödül içindir)." },
    { dogru: "meet a deadline", yanlis: "catch a deadline", tr: "son teslim tarihine yetişmek", cumle: "We worked late to ______ the project deadline.", bos: "meet", cel: ["catch", "win", "arrive"], not: "Son tarihe/beklentiye yetişmek = 'meet a deadline / expectation'." },
    { dogru: "keep a promise", yanlis: "hold a promise", tr: "sözünü tutmak", cumle: "I admire people who always ______ their promises.", bos: "keep", cel: ["hold", "stay", "take"], not: "Söz tutmak = 'keep a promise' (Türkçedeki 'tutmak' → hold hatasına dikkat)." }
  ];

  var RESMIYET = [
    { tr: "iletişime geçmek", gunluk: "get in touch", notr: "contact", resmi: "reach out / correspond with" },
    { tr: "öğrenmek / keşfetmek", gunluk: "find out", notr: "discover", resmi: "ascertain" },
    { tr: "yardım etmek", gunluk: "help out", notr: "help", resmi: "assist" },
    { tr: "sorun", gunluk: "mess / hassle", notr: "problem", resmi: "issue / complication" },
    { tr: "ertelemek", gunluk: "put off", notr: "delay", resmi: "postpone / defer" },
    { tr: "iptal etmek", gunluk: "call off", notr: "cancel", resmi: "rescind / terminate" },
    { tr: "başlamak", gunluk: "kick off", notr: "start", resmi: "commence / initiate" },
    { tr: "bitirmek", gunluk: "wrap up", notr: "finish", resmi: "conclude / finalize" },
    { tr: "söylemek / bildirmek", gunluk: "let someone know", notr: "tell / inform", resmi: "notify / apprise" },
    { tr: "özür dilemek", gunluk: "sorry about that", notr: "I apologize", resmi: "Please accept my sincere apologies" },
    { tr: "kontrol etmek", gunluk: "check out", notr: "check", resmi: "verify / review" },
    { tr: "almak / elde etmek", gunluk: "get", notr: "receive", resmi: "obtain / acquire" },
    { tr: "daha fazla bilgi istemek", gunluk: "tell me more", notr: "could you give more details?", resmi: "I would appreciate further clarification" },
    { tr: "katılmak (fikre)", gunluk: "totally agree", notr: "I agree", resmi: "I fully concur" }
  ];

  /* Tek kelime için hızlı arama (word-popup.js entegrasyonu) */
  function bul(kelime) {
    var w = String(kelime || "").toLowerCase().replace(/[^a-z']/g, "").trim();
    if (!w || w.length < 3) return null;
    var aile = AILELER.find(function (a) {
      return [a.kok, a.v, a.n, a.adj, a.adv].some(function (x) { return x && x.toLowerCase() === w; });
    }) || null;
    var esdizim = ESDIZIMLER.filter(function (e) {
      return e.dogru.toLowerCase().indexOf(w) >= 0 || e.bos.toLowerCase() === w;
    }).slice(0, 3);
    var resmi = RESMIYET.find(function (r) {
      return (r.gunluk + " " + r.notr + " " + r.resmi).toLowerCase().indexOf(w) >= 0;
    }) || null;
    if (!aile && !esdizim.length && !resmi) return null;
    return { aile: aile, esdizim: esdizim, resmi: resmi };
  }

  global.DHKelimeDerinlik = {
    SURUM: "1",
    AILELER: AILELER,
    ESDIZIMLER: ESDIZIMLER,
    RESMIYET: RESMIYET,
    bul: bul
  };
})(typeof window !== "undefined" ? window : globalThis);
