/* modul-turkce.js — modül kartlarının altına konunun Türkçe adı
   ------------------------------------------------------------------
   Modül adları İngilizce dilbilgisi terimi ("A1-M05 Possessives · P1").
   React kartına düğüm eklemek yerine karta data-tr özniteliği yazılır,
   metin CSS ::after ile gösterilir (React'in DOM'u bozulmaz). */
(function () {
  "use strict";
  if (window.__dhModulTurkce) return; window.__dhModulTurkce = true;
  var TR = {
    "Everyday Phrases":"günlük ifadeler (selam, teşekkür, tepki)","Be Verb":"olmak fiili (am / is / are)","Be Verb Negative":"olumsuz: isn't / aren't","Be Verb Questions":"soru: Is it? / Are you?",
    "Be Verb Negative & Questions":"olmak fiili: olumsuz ve soru","Numbers, Time & Dates":"sayılar, saat ve tarih",
    "Plurals & Demonstratives":"çoğul isimler ve this / that","Possessives & Pronouns":"iyelik ve zamirler",
    "Present Simple Positive":"geniş zaman: olumlu","Present Simple Negative & Questions":"geniş zaman: olumsuz ve soru",
    "Frequency Adverbs & Routines":"sıklık zarfları ve günlük rutin","Can / Can't":"can / can't (yetenek ve izin)",
    "Present Continuous":"şimdiki zaman","Imperatives & Prepositions of Place":"emir kipi ve yer edatları",
    "Like / Love + -ing":"like / love / hate + -ing",
    "Was / Were":"olmak fiili: geçmiş (was / were)","Past Simple Regular Verbs":"geçmiş zaman: düzenli fiiller",
    "Past Simple Irregular Verbs":"geçmiş zaman: düzensiz fiiller","Past Continuous":"geçmişte süren zaman",
    "Going To":"going to ile gelecek","Will":"will ile gelecek","Countable & Uncountable":"sayılabilir/sayılamaz, some/any, much/many",
    "Verb Patterns":"fiil kalıpları (want to, enjoy -ing)","Should / Must / Have To":"should / must / have to",
    "Could, Requests & Offers":"could, rica ve teklif","Adverbs":"zarflar (quickly, well)",
    "Conjunctions":"bağlaçlar (and, but, because, so, when)","Present Perfect Experience":"present perfect: deneyim (ever / never)",
    "Have / Has":"sahip olmak (have / has)","Possessives":"iyelik: my, your, 's","Articles":"a / an / the",
    "Demonstratives":"this / that / these / those","There Is / There Are":"var / yok (there is / are)","Family":"aile",
    "Food & Drinks":"yiyecek ve içecek","Shopping":"alışveriş","Weather":"hava durumu","Directions":"yol tarifi",
    "Past Simple":"geçmiş zaman (-di)","Pres. Cont.":"şimdiki zaman (-iyor)","Some / Any":"biraz / hiç (some / any)",
    "Some/Any":"biraz / hiç (some / any)","Much / Many":"çok (much / many)","Much/Many":"çok (much / many)",
    "How Much / How Many":"ne kadar / kaç tane","Present Continuous Future":"şimdiki zamanla gelecek",
    "Modal Can":"-ebilmek (can)","Modal Could":"-ebilirdi ve rica (could)","Requests & Offers":"rica ve teklif",
    "Travel":"seyahat","Hotel":"otel","Airport":"havalimanı","Restaurant":"restoran","Doctor":"doktor",
    "Telephone English":"telefonda konuşma","Work Basics":"iş hayatı","Hobbies":"hobiler","Daily Problems":"günlük sorunlar",
    "Common Turkish Learner Errors":"Türklerin sık yaptığı hatalar","Present Perfect":"yakın geçmiş (have done)",
    "Present Perfect vs Past Simple":"have done mı, did mi?","For / Since":"-dir / -den beri (for / since)",
    "Yet / Already / Just":"henüz / çoktan / az önce","First Conditional":"gerçek koşul (if ... will)",
    "Second Conditional":"hayali koşul (if ... would)","Passive Voice Basics":"edilgen yapı (temel)",
    "Relative Clauses":"bağlayan yan cümle (who / which / that)","Passive Voice Advanced":"edilgen yapı (ileri)",
    "Reporting Verbs":"aktarma fiilleri","Quantifiers":"miktar sözcükleri","Modal Verbs":"kip fiilleri (must, should…)",
    "Used to / Would":"eskiden yapardım (used to)","Conditionals":"koşul cümleleri","Meetings":"toplantılar",
    "Reported Speech":"dolaylı anlatım","Deduction":"tahmin etme (must be, can't be)","Modals":"kip fiilleri",
    "Adj vs Adv":"sıfat mı, zarf mı?","Prepositions":"edatlar (in / on / at)","Too/Enough":"çok fazla / yeterince",
    "Too / Enough":"too / enough",
    "Present Perfect & For / Since":"present perfect, for / since",
    "First & Second Conditional":"birinci ve ikinci şart",
    "Passive Voice":"edilgen yapı",
    "Modals: Possibility & Deduction":"modallar: olasılık ve çıkarım",
    "Gerunds & Infinitives":"-ing ve to'lu fiiller",
    "Phrasal Verbs":"phrasal verbs (temel)",
    "Question Tags & Indirect Questions":"soru ekleri ve dolaylı sorular",
    "Wish":"wish (şimdiki durum)",
    "Past Cont.":"geçmişte süren eylem (-iyordu)","Review":"tekrar","Present Perfect Continuous":"süregelen eylem (have been doing)",
    "Past Perfect":"-mişti (had done)","Future Perfect":"-miş olacak (will have done)","Passive":"edilgen yapı",
    "Future":"gelecek zaman","Comparatives":"karşılaştırma (-den daha)","Superlatives":"en … (en büyük)",
    "Count/Uncount":"sayılabilen / sayılamayan","Passive Advanced":"edilgen yapı (ileri)",
    "Relative Clauses Advanced":"bağlayan yan cümle (ileri)","Conditionals Advanced":"koşul cümleleri (ileri)",
    "Noun Clauses Advanced":"isim cümlecikleri (ileri)","Inversion Advanced":"devrik yapı (ileri)",
    "Advanced Modals":"kip fiilleri (ileri)","Advanced Verbal Structures":"ileri fiil yapıları",
    "-Decision":"karar","-Responsibility":"sorumluluk","-Weather":"hava","-Economy":"ekonomi","-Achievement":"başarı",
    "-Habits":"alışkanlıklar","-Social":"sosyal hayat","-Work":"iş","-Business":"ticaret","-Communication":"iletişim",
    "-Personal":"kişisel konular","-Health":"sağlık","-Travel":"seyahat","-Life":"hayat","-Problem":"sorun",
    "-Attention":"dikkat","-Chance":"şans","-Friendship":"arkadaşlık","-General":"genel","-Tech":"teknoloji",
    "-Nature":"doğa","-Daily":"günlük hayat","-Education":"eğitim","-Academic":"akademik","-Meeting":"toplantı",
    "-Email":"e-posta","-Hotel":"otel","-Airport":"havalimanı","-Restaurant":"restoran","-Doctor":"doktor",
    "-Telephone":"telefon","-Hobbies":"hobiler","-Problems":"sorunlar","-Errors":"sık yapılan hatalar",
    "Advanced Conditionals":"koşul cümleleri (ileri)","Inversion":"devrik yapı","Cleft Sentences":"vurgulu cümle (It was … that)",
    "Advanced Passive":"edilgen yapı (ileri)","Advanced Reporting Verbs":"aktarma fiilleri (ileri)",
    "Hedging Language":"temkinli anlatım","Discourse Markers":"bağlayıcı ifadeler","Nominalisation":"isimleştirme",
    "Collocations":"kelime ikilileri (make/do/take)","Advanced Collocations":"birlikte kullanılan sözcükler","Idioms":"deyimler","Advanced Phrasal Verbs":"öbek fiiller (ileri)",
    "Academic Writing":"akademik yazı","Critical Thinking":"eleştirel düşünme","Argumentation":"fikir savunma",
    "Debate Skills":"tartışma becerisi","Leadership":"liderlik","Strategy":"strateji","Innovation":"yenilik",
    "Cohesion":"metin bütünlüğü","Participle":"ortaç yapıları (-ing / -ed)","Cleft":"vurgulu cümle","Ellipsis":"eksiltme",
    "Past Perfect & Past Perfect Continuous":"past perfect ve past perfect continuous",
    "Future Continuous & Future Perfect":"gelecek: continuous ve perfect",
    "Conditionals & Wish":"üçüncü ve karma şart, wish (geçmiş)",
    "Noun Clauses":"isim cümlecikleri",
    "Past Modals":"geçmiş modallar (should have, might have)",
    "Contrast & Linking":"karşıtlık bağlaçları",
    "Academic":"akademik dil","Work":"iş","Meeting":"toplantılar","Email":"e-posta yazma","Telephone":"telefonda konuşma",
    "Work Communication":"iş iletişimi","Problems":"sorun çözme","Errors":"sık yapılan hatalar",
    "Discourse Markers & Cohesion":"söylem belirleyicileri ve bağdaşıklık",
    "Participle Clauses":"ortacıl yapılar",
    "Collocations & Idioms":"eşdizimler ve deyimler"
  };
  function ad(metin) {
    var b = String(metin || "").replace(/^[A-C][12]-M\d+[\s-]*/, "").replace(/\s*·\s*P\d+\s*$/, "").trim();
    return TR[b] || "";
  }
  /* Dil Yolu da aynı adları kullanır (tek kaynak) */
  window.DHModulTurkce = { ad: ad, TR: TR };
  var st = document.createElement("style");
  st.textContent = ".module-tile[data-tr]::after{content:attr(data-tr);display:block;margin-top:4px;color:#93c5fd;font-weight:700;font-size:.85em;line-height:1.3}";
  (document.head || document.documentElement).appendChild(st);
  function isle() {
    var l = document.querySelectorAll(".module-tile");
    for (var i = 0; i < l.length; i++) {
      var n = l[i].querySelector(".module-name");
      if (!n) continue;
      var t = ad(n.textContent);
      if (t && l[i].getAttribute("data-tr") !== t) l[i].setAttribute("data-tr", t);
    }
  }
  var bekle = null;
  new MutationObserver(function () { if (bekle) return; bekle = setTimeout(function () { bekle = null; isle(); }, 120); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", isle); else isle();
})();
