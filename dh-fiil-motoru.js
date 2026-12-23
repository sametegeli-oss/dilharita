/* dh-fiil-motoru.js — Tüm Fiiller & 881 Öbek Fiil Hareketli Animasyon Motoru (v1)
   =================================================================================
   1) 100 Temel & Düzensiz Fiil (V1 / V2 / V3, IPA, Türkçe, örnek cümle, hareket kategorisi)
   2) data/phrasal-verbs.json'daki TÜM 881 öbek fiili anında yükler.
   3) 36 özel el yapımı SMIL animasyonlu SVG + tüm 980+ fiil için dinamik
      (Fiil Kökü Simgesi × Edat Hareket Yörüngesi) prosedürel animasyonlu SVG motoru.
   4) İnteraktif Keşif, Fiil+Edat Birleştirici (Particle Builder) ve
      "Hareketi Tahmin Et!" Animasyonlu Quiz içerir.
*/
(function (global) {
  "use strict";
  if (global.DHFiilMotoru) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ==================== 1) 100 TEMEL & DÜZENSİZ FİİL (V1 · V2 · V3) ====================
     Format: [v1, v2, v3, ipa, tr, örnek, hareketTipi, kategori] */
  var TEMEL_HAM = [
    ["run","ran","run","/rʌn/","koşmak","She runs in the park every morning.","sprint","hareket"],
    ["walk","walked","walked","/wɔːk/","yürümek","We walked along the river at sunset.","move-right","hareket"],
    ["jump","jumped","jumped","/dʒʌmp/","zıplamak","The cat jumped onto the kitchen counter.","bounce","hareket"],
    ["fly","flew","flown","/flaɪ/","uçmak","Birds fly south before winter arrives.","rise-arc","hareket"],
    ["swim","swam","swum","/swɪm/","yüzmek","He swam across the pool in thirty seconds.","wave-move","hareket"],
    ["climb","climbed","climbed","/klaɪm/","tırmanmak","They climbed to the top of the hill.","up-step","hareket"],
    ["fall","fell","fallen","/fɔːl/","düşmek","Autumn leaves fall gently to the ground.","drop","hareket"],
    ["drive","drove","driven","/draɪv/","araba sürmek","She drives to work every weekday.","car-go","hareket"],
    ["ride","rode","ridden","/raɪd/","bisiklet/ata binmek","He rode his bike through the quiet street.","move-right","hareket"],
    ["arrive","arrived","arrived","/əˈraɪv/","varmak, ulaşmak","The train arrived right on schedule.","enter","hareket"],
    ["leave","left","left","/liːv/","ayrılmak, çıkmak","We left the office around six o'clock.","exit","hareket"],
    ["follow","followed","followed","/ˈfɑː.loʊ/","takip etmek","Please follow the signs to Gate 12.","follow","hareket"],
    ["lead","led","led","/liːd/","öncülük etmek","She led the team through a tough launch.","move-right","hareket"],
    ["turn","turned","turned","/tɜːrn/","dönmek, çevirmek","Turn left at the second traffic light.","spin","hareket"],
    ["spin","spun","spun","/spɪn/","hızla dönmek","The wheel spun faster and faster.","spin","hareket"],
    ["slide","slid","slid","/slaɪd/","kaymak","The kids slid down the snowy hill.","slide-down","hareket"],
    ["throw","threw","thrown","/θroʊ/","fırlatmak, atmak","He threw the ball across the yard.","arc-over","el-eylem"],
    ["catch","caught","caught","/kætʃ/","yakalamak","She caught the keys with one hand.","catch","el-eylem"],
    ["push","pushed","pushed","/pʊʃ/","itmek","Push the door firmly to open it.","push","el-eylem"],
    ["pull","pulled","pulled","/pʊl/","çekmek","Pull the handle toward you.","pull","el-eylem"],
    ["lift","lifted","lifted","/lɪft/","kaldırmak","Can you help me lift this heavy box?","lift-up","el-eylem"],
    ["drop","dropped","dropped","/drɑːp/","düşürmek, bırakmak","Be careful not to drop your phone!","drop","el-eylem"],
    ["carry","carried","carried","/ˈkær.i/","taşımak","She carried two bags of groceries upstairs.","move-right","el-eylem"],
    ["hold","held","held","/hoʊld/","tutmak","Hold the handrail on the escalator.","pulse-center","el-eylem"],
    ["open","opened","opened","/ˈoʊ.pən/","açmak","Could you open the window for fresh air?","split","el-eylem"],
    ["close","closed","closed","/kloʊz/","kapatmak","Please close the lid tightly.","merge","el-eylem"],
    ["cut","cut","cut","/kʌt/","kesmek","Cut the bread into thin slices.","split","el-eylem"],
    ["break","broke","broken","/breɪk/","kırmak, bozulmak","He accidentally broke his favorite mug.","shatter","el-eylem"],
    ["build","built","built","/bɪld/","inşa etmek","They built a small cabin by the lake.","stack-up","el-eylem"],
    ["fix","fixed","fixed","/fɪks/","tamir etmek","The mechanic fixed the brakes in an hour.","gear","el-eylem"],
    ["pour","poured","poured","/pɔːr/","dökmek (sıvı)","She poured hot tea into two cups.","pour","el-eylem"],
    ["mix","mixed","mixed","/mɪks/","karıştırmak","Mix the flour and eggs until smooth.","spin","el-eylem"],
    ["wash","washed","washed","/wɑːʃ/","yıkamak","Wash your hands before dinner.","bubble","el-eylem"],
    ["clean","cleaned","cleaned","/kliːn/","temizlemek","We cleaned the whole apartment on Sunday.","sparkle","el-eylem"],
    ["fold","folded","folded","/foʊld/","katlamak","He folded the letter and put it in his pocket.","merge","el-eylem"],
    ["lock","locked","locked","/lɑːk/","kilitlemek","Did you remember to lock the front door?","pulse-center","el-eylem"],
    ["dig","dug","dug","/dɪɡ/","kazmak","The dog dug a deep hole in the garden.","down-step","el-eylem"],
    ["plant","planted","planted","/plænt/","dikmek (bitki)","We planted tomatoes on the balcony.","grow","el-eylem"],
    ["write","wrote","written","/raɪt/","yazmak","She wrote a clear summary of the meeting.","write","zihin-iletisim"],
    ["read","read","read","/riːd/","okumak","I read twenty pages before going to sleep.","scan","zihin-iletisim"],
    ["draw","drew","drawn","/drɔː/","çizmek","He drew a quick map on a napkin.","write","zihin-iletisim"],
    ["speak","spoke","spoken","/spiːk/","konuşmak","She speaks three languages fluently.","sound-wave","zihin-iletisim"],
    ["say","said","said","/seɪ/","söylemek","What did he say about the schedule?","sound-wave","zihin-iletisim"],
    ["tell","told","told","/tɛl/","anlatmak, bildirmek","Tell me what happened at the airport.","sound-wave","zihin-iletisim"],
    ["ask","asked","asked","/æsk/","sormak, istemek","Don't hesitate to ask if anything is unclear.","bounce","zihin-iletisim"],
    ["answer","answered","answered","/ˈæn.sər/","cevaplamak","She answered every question calmly.","back","zihin-iletisim"],
    ["listen","listened","listened","/ˈlɪs.ən/","dinlemek","Listen carefully to the stress in each word.","sound-wave","zihin-iletisim"],
    ["hear","heard","heard","/hɪr/","duymak","Did you hear the thunder last night?","sound-wave","zihin-iletisim"],
    ["see","saw","seen","/siː/","görmek","I saw an old friend on the subway.","scan","zihin-iletisim"],
    ["watch","watched","watched","/wɑːtʃ/","izlemek","We watched a documentary about oceans.","scan","zihin-iletisim"],
    ["think","thought","thought","/θɪŋk/","düşünmek","Let me think about it for a minute.","bubble","zihin-iletisim"],
    ["know","knew","known","/noʊ/","bilmek","I've known her since university.","glow","zihin-iletisim"],
    ["understand","understood","understood","/ˌʌn.dərˈstænd/","anlamak","Now I finally understand how it works!","glow","zihin-iletisim"],
    ["learn","learned","learned","/lɜːrn/","öğrenmek","You learn fastest by practicing aloud.","grow","zihin-iletisim"],
    ["teach","taught","taught","/tiːtʃ/","öğretmek","He taught math at a local high school.","glow","zihin-iletisim"],
    ["remember","remembered","remembered","/rɪˈmɛm.bər/","hatırlamak","I can't remember where I parked.","sparkle","zihin-iletisim"],
    ["forget","forgot","forgotten","/fərˈɡɛt/","unutmak","Don't forget to attach the PDF file.","fade-away","zihin-iletisim"],
    ["choose","chose","chosen","/tʃuːz/","seçmek","Choose the option that sounds most natural.","pulse-center","zihin-iletisim"],
    ["decide","decided","decided","/dɪˈsaɪd/","karar vermek","We decided to postpone the trip.","pulse-center","zihin-iletisim"],
    ["find","found","found","/faɪnd/","bulmak","She found her keys under the sofa.","scan","zihin-iletisim"],
    ["lose","lost","lost","/luːz/","kaybetmek","I lost my umbrella on the bus.","fade-away","zihin-iletisim"],
    ["hide","hid","hidden","/haɪd/","saklamak, saklanmak","The cat hid behind the curtain.","behind","zihin-iletisim"],
    ["show","showed","shown","/ʃoʊ/","göstermek","Could you show me on the map?","glow","zihin-iletisim"],
    ["give","gave","given","/ɡɪv/","vermek","They gave us a warm welcome.","transfer-right","gunluk"],
    ["take","took","taken","/teɪk/","almak, götürmek","Take a jacket—it might get chilly.","pull","gunluk"],
    ["bring","brought","brought","/brɪŋ/","getirmek","Please bring your passport to the desk.","enter","gunluk"],
    ["send","sent","sent","/sɛnd/","göndermek","I'll send you the updated quote today.","fly-right","gunluk"],
    ["receive","received","received","/rɪˈsiːv/","teslim almak","Did you receive my confirmation email?","enter","gunluk"],
    ["buy","bought","bought","/baɪ/","satın almak","We bought fresh bread from the bakery.","transfer-right","gunluk"],
    ["sell","sold","sold","/sɛl/","satmak","He sold his old car online.","transfer-right","gunluk"],
    ["pay","paid","paid","/peɪ/","ödemek","Can I pay by contactless card?","transfer-right","gunluk"],
    ["spend","spent","spent","/spɛnd/","harcamak (para/zaman)","We spent two hours exploring the museum.","pour","gunluk"],
    ["save","saved","saved","/seɪv/","biriktirmek, kaydetmek","She saves twenty percent of her salary.","stack-up","gunluk"],
    ["eat","ate","eaten","/iːt/","yemek yemek","Let's eat something light before the flight.","bounce","gunluk"],
    ["drink","drank","drunk","/drɪŋk/","içmek","Drink plenty of water during the day.","pour","gunluk"],
    ["cook","cooked","cooked","/kʊk/","yemek pişirmek","He cooked pasta with fresh basil.","bubble","gunluk"],
    ["sleep","slept","slept","/sliːp/","uyumak","I slept for eight straight hours.","float","gunluk"],
    ["wake","woke","woken","/weɪk/","uyanmak","She woke up before the alarm rang.","rise-arc","gunluk"],
    ["sit","sat","sat","/sæt/","oturmak","Come in and sit wherever you like.","down-step","gunluk"],
    ["stand","stood","stood","/stænd/","ayakta durmak","Everyone stood up to applaud.","lift-up","gunluk"],
    ["wait","waited","waited","/weɪt/","beklemek","We waited ten minutes for a table.","pendulum","gunluk"],
    ["meet","met","met","/miːt/","buluşmak, tanışmak","Let's meet outside the station at noon.","merge","gunluk"],
    ["work","worked","worked","/wɜːrk/","çalışmak","She works remotely three days a week.","gear","gunluk"],
    ["make","made","made","/meɪk/","yapmak, üretmek","He made coffee for the whole team.","stack-up","gunluk"],
    ["do","did","done","/duː/","yapmak (eylem)","I always do my reviews in the morning.","pulse-center","gunluk"],
    ["begin","began","begun","/bɪˈɡɪn/","başlamak","The concert begins at eight sharp.","move-right","gunluk"],
    ["finish","finished","finished","/ˈfɪn.ɪʃ/","bitirmek","We finished the report ahead of time.","sparkle","gunluk"],
    ["stop","stopped","stopped","/stɑːp/","durmak, durdurmak","The bus stopped right in front of the hotel.","stop","gunluk"],
    ["win","won","won","/wɪn/","kazanmak","Our team won the regional tournament.","sparkle","gunluk"],
    ["grow","grew","grown","/ɡroʊ/","büyümek, gelişmek","The startup grew rapidly last year.","grow","doga"],
    ["shrink","shrank","shrunk","/ʃrɪŋk/","küçülmek, çekmek","My wool sweater shrank in hot water.","shrink","doga"],
    ["melt","melted","melted","/mɛlt/","erimek","The snow melted quickly in the sun.","drop","doga"],
    ["freeze","froze","frozen","/friːz/","donmak","The lake froze solid in January.","sparkle","doga"],
    ["burn","burned","burned","/bɜːrn/","yanmak","Keep the heat low so the garlic doesn't burn.","flame","doga"],
    ["shine","shone","shone","/ʃaɪn/","parlamak","The sun shone brightly all afternoon.","glow","doga"],
    ["blow","blew","blown","/bloʊ/","esmek, üflemek","A cool breeze blew off the sea.","wind","doga"],
    ["ring","rang","rung","/rɪŋ/","çalmak (zil/telefon)","My phone rang right in the middle of class.","shake","doga"],
    ["shake","shook","shaken","/ʃeɪk/","sallamak, el sıkışmak","Shake the bottle well before opening.","shake","doga"],
    ["laugh","laughed","laughed","/læf/","gülmek","We laughed so hard at his story.","bounce","duygu"],
    ["smile","smiled","smiled","/smaɪl/","gülümsemek","She smiled warmly as we walked in.","glow","duygu"]
  ];

  var TEMEL_FIILLER = TEMEL_HAM.map(function (r) {
    return {
      id: "v-" + r[0],
      tip: "temel",
      en: r[0],
      v1: r[0],
      v2: r[1],
      v3: r[2],
      duzensiz: !(r[1] === r[0] + "ed" || r[1] === r[0] + "d" || (r[0].endsWith("y") && r[1] === r[0].slice(0, -1) + "ied") || r[1] === r[0] + r[0].slice(-1) + "ed"),
      ipa: r[3],
      tr: r[4],
      cumle: r[5],
      hareket: r[6],
      kat: r[7],
      freq: 5
    };
  });

  /* ==================== 2) ÖZEL EL YAPIMI ANİMASYONLU SVG'LER (36 ADET) ==================== */
  var OZEL_SVG = {
    "boil over": '<rect x="34" y="54" width="72" height="40" rx="8" fill="#475569"/><rect x="28" y="48" width="84" height="10" rx="4" fill="#94a3b8"/><circle cx="56" cy="42" r="7" fill="#38bdf8"><animate attributeName="cy" values="48;14;48" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.1;1" dur="1.5s" repeatCount="indefinite"/></circle><circle cx="74" cy="36" r="9" fill="#0ea5e9"><animate attributeName="cy" values="46;10;46" dur="1.25s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.1;1" dur="1.25s" repeatCount="indefinite"/></circle><circle cx="88" cy="44" r="6" fill="#38bdf8"><animate attributeName="cy" values="48;18;48" dur="1.8s" repeatCount="indefinite"/></circle>',
    "take off": '<line x1="12" y1="86" x2="128" y2="86" stroke="#94a3b8" stroke-width="3"/><g><path d="M18 76 L54 70 L66 76 L30 82 Z" fill="#2563eb"/><path d="M30 72 L22 61 L38 66 Z" fill="#60a5fa"/><animateTransform attributeName="transform" type="translate" values="0,0; 64,-48; 0,0" dur="2.3s" repeatCount="indefinite"/></g>',
    "pull over": '<rect x="10" y="22" width="120" height="62" rx="8" fill="#334155"/><line x1="14" y1="53" x2="126" y2="53" stroke="#facc15" stroke-width="3" stroke-dasharray="10 8"/><g><rect x="18" y="32" width="36" height="18" rx="6" fill="#ef4444"/><animateTransform attributeName="transform" type="translate" values="0,0; 52,32; 52,32; 0,0" dur="2.6s" repeatCount="indefinite"/></g>',
    "turn on": '<circle cx="70" cy="44" r="26" fill="#fde047"><animate attributeName="opacity" values="0.15;1;1;0.15" dur="2s" repeatCount="indefinite"/></circle><circle cx="70" cy="44" r="14" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/><rect x="61" y="60" width="18" height="14" rx="4" fill="#475569"/>',
    "turn off": '<circle cx="70" cy="44" r="24" fill="#fde047"><animate attributeName="opacity" values="1;0.1;0.1;1" dur="2s" repeatCount="indefinite"/></circle><circle cx="70" cy="44" r="14" fill="#94a3b8" stroke="#475569" stroke-width="2.5"/><rect x="61" y="60" width="18" height="14" rx="4" fill="#334155"/>',
    "work out": '<g><rect x="34" y="48" width="72" height="8" rx="4" fill="#64748b"/><rect x="26" y="34" width="14" height="36" rx="4" fill="#1e293b"/><rect x="100" y="34" width="14" height="36" rx="4" fill="#1e293b"/><animateTransform attributeName="transform" type="translate" values="0,12; 0,-18; 0,12" dur="1.4s" repeatCount="indefinite"/></g>',
    "look up": '<rect x="20" y="20" width="100" height="62" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/><line x1="32" y1="38" x2="96" y2="38" stroke="#94a3b8" stroke-width="4"/><line x1="32" y1="54" x2="82" y2="54" stroke="#94a3b8" stroke-width="4"/><g><circle cx="52" cy="48" r="14" fill="rgba(79,70,229,.18)" stroke="#4f46e5" stroke-width="4"/><line x1="62" y1="58" x2="74" y2="70" stroke="#4f46e5" stroke-width="5" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 36,0; 0,0" dur="2.1s" repeatCount="indefinite"/></g>',
    "check in": '<rect x="18" y="56" width="104" height="30" rx="6" fill="#0f766e"/><g><rect x="26" y="30" width="38" height="22" rx="4" fill="#fff" stroke="#ef4444" stroke-width="2.5"/><animateTransform attributeName="transform" type="translate" values="0,0; 48,0; 48,0; 0,0" dur="2.3s" repeatCount="indefinite"/></g>',
    "pick up": '<line x1="14" y1="84" x2="126" y2="84" stroke="#94a3b8" stroke-width="3"/><g><rect x="52" y="54" width="36" height="28" rx="6" fill="#d97706" stroke="#92400e" stroke-width="2.5"/><animateTransform attributeName="transform" type="translate" values="0,0; 0,-32; 0,0" dur="1.9s" repeatCount="indefinite"/></g>',
    "give up": '<line x1="50" y1="86" x2="50" y2="24" stroke="#475569" stroke-width="4" stroke-linecap="round"/><g><path d="M52 26 Q76 18 96 28 L96 52 Q76 42 52 50 Z" fill="#f8fafc" stroke="#64748b" stroke-width="2.5"/><animateTransform attributeName="transform" type="rotate" values="0 50 40; 8 50 40; -6 50 40; 0 50 40" dur="2s" repeatCount="indefinite"/></g>',
    "break down": '<rect x="28" y="50" width="76" height="26" rx="8" fill="#ef4444"/><circle cx="46" cy="78" r="9" fill="#1e293b"/><circle cx="88" cy="78" r="9" fill="#1e293b"/><circle cx="98" cy="40" r="8" fill="#94a3b8"><animate attributeName="cy" values="46;14;46" dur="1.7s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0;0.9" dur="1.7s" repeatCount="indefinite"/></circle><circle cx="108" cy="34" r="6" fill="#64748b"><animate attributeName="cy" values="42;12;42" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0;0.8" dur="1.4s" repeatCount="indefinite"/></circle>',
    "wake up": '<circle cx="70" cy="56" r="24" fill="#fef3c7" stroke="#d97706" stroke-width="3"><animateTransform attributeName="transform" type="rotate" values="-5 70 56; 5 70 56; -5 70 56" dur="0.35s" repeatCount="indefinite"/></circle><line x1="70" y1="56" x2="70" y2="42" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="56" x2="80" y2="56" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><path d="M44 28 Q70 10 96 28" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="4 3"/>',
    "throw away": '<rect x="86" y="48" width="32" height="38" rx="5" fill="#475569"/><line x1="82" y1="48" x2="122" y2="48" stroke="#1e293b" stroke-width="4"/><circle cx="28" cy="56" r="9" fill="#f59e0b"><animateMotion dur="1.8s" repeatCount="indefinite" path="M0,0 Q38,-46 74,4"/></circle>',
    "grow up": '<line x1="20" y1="86" x2="120" y2="86" stroke="#92400e" stroke-width="4"/><rect x="65" y="42" width="10" height="44" rx="4" fill="#16a34a"><animate attributeName="y" values="76;38;76" dur="2.4s" repeatCount="indefinite"/><animate attributeName="height" values="10;48;10" dur="2.4s" repeatCount="indefinite"/></rect><circle cx="70" cy="36" r="14" fill="#22c55e"><animate attributeName="cy" values="70;32;70" dur="2.4s" repeatCount="indefinite"/><animate attributeName="r" values="6;16;6" dur="2.4s" repeatCount="indefinite"/></circle>',
    "blow up": '<circle cx="70" cy="50" r="14" fill="#f97316"><animate attributeName="r" values="10;32;10" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.35;1" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="70" cy="50" r="8" fill="#facc15"><animate attributeName="r" values="6;20;6" dur="1.6s" repeatCount="indefinite"/></circle>',
    "fill in": '<rect x="26" y="16" width="88" height="70" rx="8" fill="#fff" stroke="#64748b" stroke-width="2.5"/><rect x="38" y="30" width="64" height="10" rx="3" fill="#e2e8f0"/><rect x="38" y="30" width="10" height="10" rx="3" fill="#4f46e5"><animate attributeName="width" values="6;64;6" dur="2s" repeatCount="indefinite"/></rect><rect x="38" y="50" width="64" height="10" rx="3" fill="#e2e8f0"/><rect x="38" y="50" width="10" height="10" rx="3" fill="#10b981"><animate attributeName="width" values="6;50;6" dur="2s" begin="0.4s" repeatCount="indefinite"/></rect>',
    "find out": '<circle cx="70" cy="48" r="20" fill="#fef08a" stroke="#eab308" stroke-width="3"><animate attributeName="r" values="16;22;16" dur="1.6s" repeatCount="indefinite"/></circle><text x="70" y="55" text-anchor="middle" font-size="22" font-weight="900" fill="#854d0e">!</text>',
    "calm down": '<path d="M16 56 Q44 26 70 56 T124 56" fill="none" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round"><animate attributeName="d" values="M16 56 Q44 20 70 56 T124 56;M16 56 Q44 52 70 56 T124 56;M16 56 Q44 20 70 56 T124 56" dur="2.8s" repeatCount="indefinite"/></path>',
    "run away": '<line x1="12" y1="82" x2="128" y2="82" stroke="#94a3b8" stroke-width="3"/><g><circle cx="28" cy="46" r="8" fill="#ef4444"/><path d="M28 54 L24 72 M28 58 L38 66 M24 72 L16 80 M24 72 L34 80" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 88,0; 0,0" dur="1.7s" repeatCount="indefinite"/></g>',
    "come back": '<path d="M26 36 H96 Q114 36 114 54 Q114 72 96 72 H34" fill="none" stroke="#6366f1" stroke-width="5" stroke-linecap="round"/><polygon points="24,72 38,63 38,81" fill="#6366f1"/><circle cx="26" cy="36" r="8" fill="#10b981"><animateMotion dur="2.2s" repeatCount="indefinite" path="M0,0 L70,0 Q88,0 88,18 Q88,36 70,36 L8,36"/></circle>',
    "sit down": '<rect x="52" y="56" width="36" height="8" rx="3" fill="#92400e"/><line x1="56" y1="64" x2="56" y2="84" stroke="#78350f" stroke-width="4"/><line x1="84" y1="64" x2="84" y2="84" stroke="#78350f" stroke-width="4"/><circle cx="70" cy="30" r="10" fill="#4f46e5"><animate attributeName="cy" values="24;46;46;24" dur="2s" repeatCount="indefinite"/></circle>',
    "stand up": '<rect x="52" y="64" width="36" height="8" rx="3" fill="#92400e"/><circle cx="70" cy="52" r="10" fill="#10b981"><animate attributeName="cy" values="52;24;24;52" dur="2s" repeatCount="indefinite"/></circle>',
    "log in": '<rect x="22" y="22" width="96" height="58" rx="8" fill="#1e293b"/><rect x="30" y="30" width="80" height="42" rx="4" fill="#e0f2fe"/><circle cx="70" cy="51" r="12" fill="#22c55e"><animate attributeName="r" values="6;14;6" dur="1.8s" repeatCount="indefinite"/></circle><path d="M64 51 L69 56 L77 46" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    "slow down": '<circle cx="70" cy="54" r="30" fill="#f8fafc" stroke="#334155" stroke-width="4"/><line x1="70" y1="54" x2="92" y2="38" stroke="#ef4444" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="40 70 54; -55 70 54; 40 70 54" dur="2.4s" repeatCount="indefinite"/></line><circle cx="70" cy="54" r="5" fill="#1e293b"/>'
  };

  /* ==================== 3) PROSEDÜREL HAREKETLİ SVG MOTORU (980+ FİİLİN TAMAMI) ==================== */
  /* Her hareket arketipi gerçek SMIL animasyonlu, yüksek kontrastlı SVG üretir */
  var HAREKET_SABLON = {
    "up":        function (c) { return '<rect x="20" y="76" width="100" height="8" rx="4" fill="#cbd5e1"/><g><polygon points="70,18 90,42 78,42 78,68 62,68 62,42 50,42" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,16; 0,-12; 0,16" dur="1.7s" repeatCount="indefinite"/></g>'; },
    "down":      function (c) { return '<rect x="20" y="80" width="100" height="8" rx="4" fill="#cbd5e1"/><g><polygon points="70,74 90,50 78,50 78,24 62,24 62,50 50,50" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,-14; 0,12; 0,-14" dur="1.7s" repeatCount="indefinite"/></g>'; },
    "out":       function (c) { return '<rect x="22" y="28" width="44" height="48" rx="8" fill="#e2e8f0" stroke="#475569" stroke-width="3"/><g><circle cx="52" cy="52" r="11" fill="' + c + '"/><polygon points="74,52 62,44 62,60" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="-8,0; 52,0; -8,0" dur="1.9s" repeatCount="indefinite"/></g>'; },
    "in":        function (c) { return '<rect x="70" y="26" width="48" height="50" rx="8" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/><g><circle cx="28" cy="51" r="11" fill="' + c + '"/><polygon points="48,51 36,43 36,59" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 58,0; 0,0" dur="1.9s" repeatCount="indefinite"/></g>'; },
    "on":        function (c) { return '<rect x="28" y="34" width="84" height="34" rx="17" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5"/><circle cx="46" cy="51" r="13" fill="' + c + '"><animate attributeName="cx" values="46;94;94;46" dur="2s" repeatCount="indefinite"/></circle>'; },
    "off":       function (c) { return '<rect x="28" y="34" width="84" height="34" rx="17" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/><circle cx="94" cy="51" r="13" fill="' + c + '"><animate attributeName="cx" values="94;46;46;94" dur="2s" repeatCount="indefinite"/></circle>'; },
    "over":      function (c) { return '<rect x="52" y="54" width="36" height="32" rx="6" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/><path d="M22 68 Q70 8 118 68" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="22" cy="68" r="10" fill="' + c + '"><animateMotion dur="2s" repeatCount="indefinite" path="M0,0 Q48,-60 96,0"/></circle>'; },
    "back":      function (c) { return '<path d="M112 34 H44 Q24 34 24 52 Q24 70 44 70 H102" fill="none" stroke="' + c + '" stroke-width="4.5" stroke-linecap="round"/><polygon points="114,70 100,62 100,78" fill="' + c + '"/><circle cx="112" cy="34" r="8" fill="#0f172a"><animateMotion dur="2.1s" repeatCount="indefinite" path="M0,0 L-68,0 Q-88,0 -88,18 Q-88,36 -68,36 L-10,36"/></circle>'; },
    "away":      function (c) { return '<line x1="16" y1="78" x2="124" y2="78" stroke="#cbd5e1" stroke-width="3"/><circle cx="28" cy="52" r="14" fill="' + c + '"><animate attributeName="cx" values="26;118;26" dur="2.1s" repeatCount="indefinite"/><animate attributeName="r" values="14;5;14" dur="2.1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.2;1" dur="2.1s" repeatCount="indefinite"/></circle>'; },
    "through":   function (c) { return '<rect x="52" y="22" width="36" height="58" rx="6" fill="rgba(99,102,241,.22)" stroke="#4f46e5" stroke-width="3"/><circle cx="18" cy="51" r="10" fill="' + c + '"><animate attributeName="cx" values="16;124;16" dur="1.9s" repeatCount="indefinite"/></circle>'; },
    "around":    function (c) { return '<circle cx="70" cy="50" r="12" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/><circle cx="70" cy="50" r="28" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/><g><circle cx="98" cy="50" r="9" fill="' + c + '"/><animateTransform attributeName="transform" type="rotate" from="0 70 50" to="360 70 50" dur="2.4s" repeatCount="indefinite"/></g>'; },
    "together":  function (c) { return '<circle cx="34" cy="50" r="14" fill="' + c + '"><animate attributeName="cx" values="28;58;58;28" dur="2s" repeatCount="indefinite"/></circle><circle cx="106" cy="50" r="14" fill="#10b981"><animate attributeName="cx" values="112;82;82;112" dur="2s" repeatCount="indefinite"/></circle>'; },
    "apart":     function (c) { return '<circle cx="58" cy="50" r="14" fill="' + c + '"><animate attributeName="cx" values="60;28;60" dur="2s" repeatCount="indefinite"/></circle><circle cx="82" cy="50" r="14" fill="#f59e0b"><animate attributeName="cx" values="80;112;80" dur="2s" repeatCount="indefinite"/></circle>'; },
    "for":       function (c) { return '<circle cx="96" cy="50" r="16" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-dasharray="4 3"/><circle cx="96" cy="50" r="6" fill="' + c + '"/><g><circle cx="42" cy="48" r="14" fill="rgba(59,130,246,.15)" stroke="#2563eb" stroke-width="4"/><line x1="52" y1="58" x2="62" y2="68" stroke="#2563eb" stroke-width="4.5" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 34,0; 0,0" dur="2.1s" repeatCount="indefinite"/></g>'; },
    "after":     function (c) { return '<circle cx="96" cy="50" r="11" fill="#64748b"><animate attributeName="cx" values="64;114;64" dur="2s" repeatCount="indefinite"/></circle><circle cx="44" cy="50" r="11" fill="' + c + '"><animate attributeName="cx" values="24;80;24" dur="2s" repeatCount="indefinite"/></circle>'; },
    "with":      function (c) { return '<g><circle cx="46" cy="50" r="13" fill="' + c + '"/><circle cx="70" cy="50" r="13" fill="#0ea5e9" opacity=".88"/><animateTransform attributeName="transform" type="translate" values="-12,0; 24,0; -12,0" dur="2.2s" repeatCount="indefinite"/></g>'; },
    "sprint":    function (c) { return '<line x1="12" y1="80" x2="128" y2="80" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="28" cy="46" r="8" fill="' + c + '"/><path d="M28 54 L24 72 M28 58 L38 64 M24 72 L16 80 M24 72 L34 80" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 84,0; 0,0" dur="1.4s" repeatCount="indefinite"/></g>'; },
    "move-right":function (c) { return '<line x1="12" y1="78" x2="128" y2="78" stroke="#cbd5e1" stroke-width="3"/><g><rect x="20" y="42" width="32" height="24" rx="8" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 72,0; 0,0" dur="2s" repeatCount="indefinite"/></g>'; },
    "bounce":    function (c) { return '<line x1="16" y1="84" x2="124" y2="84" stroke="#cbd5e1" stroke-width="3"/><circle cx="70" cy="68" r="14" fill="' + c + '"><animate attributeName="cy" values="68;24;68" dur="1.2s" repeatCount="indefinite"/></circle>'; },
    "rise-arc":  function (c) { return '<path d="M18 76 Q66 56 118 22" fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="4 4"/><circle cx="18" cy="76" r="10" fill="' + c + '"><animateMotion dur="2s" repeatCount="indefinite" path="M0,0 Q48,-20 100,-54"/></circle>'; },
    "wave-move": function (c) { return '<path d="M12 68 Q34 54 56 68 T100 68 T132 68" fill="none" stroke="#38bdf8" stroke-width="4"/><circle cx="24" cy="52" r="10" fill="' + c + '"><animate attributeName="cx" values="22;116;22" dur="2.4s" repeatCount="indefinite"/><animate attributeName="cy" values="52;44;52;60;52" dur="1.2s" repeatCount="indefinite"/></circle>'; },
    "up-step":   function (c) { return '<path d="M22 82 H48 V64 H74 V46 H100 V28 H120" fill="none" stroke="#64748b" stroke-width="4"/><circle cx="34" cy="70" r="9" fill="' + c + '"><animate attributeName="cx" values="34;60;86;110;34" dur="2.4s" repeatCount="indefinite"/><animate attributeName="cy" values="70;52;34;18;70" dur="2.4s" repeatCount="indefinite"/></circle>'; },
    "down-step": function (c) { return '<path d="M22 28 H48 V46 H74 V64 H100 V82 H120" fill="none" stroke="#64748b" stroke-width="4"/><circle cx="34" cy="18" r="9" fill="' + c + '"><animate attributeName="cx" values="34;60;86;110;34" dur="2.4s" repeatCount="indefinite"/><animate attributeName="cy" values="18;36;54;72;18" dur="2.4s" repeatCount="indefinite"/></circle>'; },
    "drop":      function (c) { return '<line x1="16" y1="84" x2="124" y2="84" stroke="#94a3b8" stroke-width="3"/><circle cx="70" cy="22" r="12" fill="' + c + '"><animate attributeName="cy" values="20;70;70;20" dur="1.6s" repeatCount="indefinite"/></circle>'; },
    "car-go":    function (c) { return '<line x1="10" y1="80" x2="130" y2="80" stroke="#64748b" stroke-width="3"/><g><rect x="16" y="48" width="44" height="20" rx="6" fill="' + c + '"/><circle cx="28" cy="70" r="6" fill="#1e293b"/><circle cx="48" cy="70" r="6" fill="#1e293b"/><animateTransform attributeName="transform" type="translate" values="0,0; 64,0; 0,0" dur="2s" repeatCount="indefinite"/></g>'; },
    "spin":      function (c) { return '<g><rect x="46" y="26" width="48" height="48" rx="12" fill="none" stroke="' + c + '" stroke-width="6"/><circle cx="70" cy="26" r="7" fill="#f59e0b"/><animateTransform attributeName="transform" type="rotate" from="0 70 50" to="360 70 50" dur="2.2s" repeatCount="indefinite"/></g>'; },
    "slide-down":function (c) { return '<line x1="20" y1="24" x2="120" y2="82" stroke="#64748b" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="18" r="10" fill="' + c + '"><animate attributeName="cx" values="28;114;28" dur="1.8s" repeatCount="indefinite"/><animate attributeName="cy" values="18;68;18" dur="1.8s" repeatCount="indefinite"/></circle>'; },
    "push":      function (c) { return '<g><rect x="58" y="34" width="32" height="36" rx="6" fill="' + c + '"/><polygon points="50,52 34,42 34,62" fill="#0f172a"/><animateTransform attributeName="transform" type="translate" values="-16,0; 26,0; -16,0" dur="1.8s" repeatCount="indefinite"/></g>'; },
    "pull":      function (c) { return '<g><rect x="66" y="34" width="32" height="36" rx="6" fill="' + c + '"/><polygon points="24,52 40,42 40,62" fill="#0f172a"/><line x1="40" y1="52" x2="66" y2="52" stroke="#0f172a" stroke-width="4"/><animateTransform attributeName="transform" type="translate" values="22,0; -14,0; 22,0" dur="1.8s" repeatCount="indefinite"/></g>'; },
    "lift-up":   function (c) { return '<line x1="20" y1="84" x2="120" y2="84" stroke="#94a3b8" stroke-width="3"/><g><rect x="50" y="54" width="40" height="28" rx="6" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 0,-34; 0,0" dur="1.9s" repeatCount="indefinite"/></g>'; },
    "shatter":   function (c) { return '<polygon points="48,30 70,30 62,70 42,70" fill="' + c + '"><animateTransform attributeName="transform" type="translate" values="0,0; -14,6; 0,0" dur="1.8s" repeatCount="indefinite"/></polygon><polygon points="72,30 94,30 98,70 76,70" fill="' + c + '" opacity=".85"><animateTransform attributeName="transform" type="translate" values="0,0; 14,6; 0,0" dur="1.8s" repeatCount="indefinite"/></polygon>'; },
    "stack-up":  function (c) { return '<rect x="44" y="68" width="52" height="14" rx="4" fill="#64748b"/><rect x="44" y="50" width="52" height="14" rx="4" fill="' + c + '"><animate attributeName="opacity" values="0.2;1;1;0.2" dur="2.1s" repeatCount="indefinite"/></rect><rect x="44" y="32" width="52" height="14" rx="4" fill="#10b981"><animate attributeName="opacity" values="0.1;0.1;1;0.1" dur="2.1s" repeatCount="indefinite"/></rect>'; },
    "gear":      function (c) { return '<g><circle cx="70" cy="50" r="22" fill="none" stroke="' + c + '" stroke-width="8" stroke-dasharray="10 7"/><circle cx="70" cy="50" r="9" fill="#fff" stroke="' + c + '" stroke-width="3"/><animateTransform attributeName="transform" type="rotate" from="0 70 50" to="360 70 50" dur="3s" repeatCount="indefinite"/></g>'; },
    "pour":      function (c) { return '<rect x="30" y="20" width="32" height="18" rx="4" fill="#475569" transform="rotate(35 46 29)"/><circle cx="70" cy="48" r="6" fill="' + c + '"><animate attributeName="cy" values="42;78;42" dur="1.1s" repeatCount="indefinite"/></circle><rect x="52" y="66" width="36" height="22" rx="5" fill="none" stroke="#334155" stroke-width="3"/>'; },
    "bubble":    function (c) { return '<circle cx="54" cy="64" r="7" fill="' + c + '"><animate attributeName="cy" values="72;22;72" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.15;1" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="72" cy="52" r="10" fill="' + c + '" opacity=".75"><animate attributeName="cy" values="70;18;70" dur="1.4s" repeatCount="indefinite"/></circle><circle cx="88" cy="62" r="6" fill="' + c + '"><animate attributeName="cy" values="74;28;74" dur="2s" repeatCount="indefinite"/></circle>'; },
    "sparkle":   function (c) { return '<polygon points="70,18 78,42 102,50 78,58 70,82 62,58 38,50 62,42" fill="' + c + '"><animateTransform attributeName="transform" type="scale" additive="sum" values="1;1.15;0.85;1" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.5;1" dur="1.6s" repeatCount="indefinite"/></polygon>'; },
    "write":     function (c) { return '<line x1="22" y1="74" x2="118" y2="74" stroke="#cbd5e1" stroke-width="3"/><path d="M26 62 Q46 46 66 62 T108 62" fill="none" stroke="' + c + '" stroke-width="4" stroke-dasharray="120" stroke-dashoffset="120"><animate attributeName="stroke-dashoffset" values="120;0;120" dur="2.2s" repeatCount="indefinite"/></path>'; },
    "scan":      function (c) { return '<rect x="24" y="24" width="92" height="54" rx="8" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2.5"/><line x1="34" y1="38" x2="104" y2="38" stroke="#cbd5e1" stroke-width="4"/><line x1="34" y1="54" x2="92" y2="54" stroke="#cbd5e1" stroke-width="4"/><line x1="30" y1="24" x2="30" y2="78" stroke="' + c + '" stroke-width="4"><animate attributeName="x1" values="30;110;30" dur="1.9s" repeatCount="indefinite"/><animate attributeName="x2" values="30;110;30" dur="1.9s" repeatCount="indefinite"/></line>'; },
    "sound-wave":function (c) { return '<circle cx="38" cy="50" r="12" fill="' + c + '"/><path d="M58 34 Q72 50 58 66" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" repeatCount="indefinite"/></path><path d="M72 24 Q94 50 72 76" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" begin="0.3s" repeatCount="indefinite"/></path><path d="M88 16 Q116 50 88 84" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" begin="0.6s" repeatCount="indefinite"/></path>'; },
    "glow":      function (c) { return '<circle cx="70" cy="50" r="28" fill="' + c + '" opacity=".25"><animate attributeName="r" values="18;34;18" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="70" cy="50" r="16" fill="' + c + '"/>'; },
    "grow":      function (c) { return '<circle cx="70" cy="50" r="12" fill="' + c + '"><animate attributeName="r" values="10;30;10" dur="2s" repeatCount="indefinite"/></circle>'; },
    "shrink":    function (c) { return '<circle cx="70" cy="50" r="30" fill="' + c + '"><animate attributeName="r" values="30;10;30" dur="2s" repeatCount="indefinite"/></circle>'; },
    "fade-away": function (c) { return '<rect x="46" y="28" width="48" height="44" rx="10" fill="' + c + '"><animate attributeName="opacity" values="1;0.1;1" dur="2s" repeatCount="indefinite"/></rect>'; },
    "pulse-center": function (c) { return '<circle cx="70" cy="50" r="18" fill="' + c + '"><animate attributeName="r" values="14;23;14" dur="1.4s" repeatCount="indefinite"/></circle>'; },
    "transfer-right": function (c) { return '<rect x="16" y="34" width="26" height="32" rx="6" fill="#cbd5e1"/><rect x="98" y="34" width="26" height="32" rx="6" fill="#cbd5e1"/><circle cx="34" cy="50" r="9" fill="' + c + '"><animate attributeName="cx" values="34;106;34" dur="1.9s" repeatCount="indefinite"/></circle>'; },
    "fly-right": function (c) { return '<g><polygon points="18,40 52,50 18,60 26,50" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 76,-14; 0,0" dur="1.7s" repeatCount="indefinite"/></g>'; },
    "float":     function (c) { return '<circle cx="70" cy="52" r="18" fill="' + c + '"><animate attributeName="cy" values="58;36;58" dur="2.6s" repeatCount="indefinite"/></circle>'; },
    "pendulum":  function (c) { return '<line x1="70" y1="16" x2="70" y2="66" stroke="#475569" stroke-width="3"><animateTransform attributeName="transform" type="rotate" values="-32 70 16; 32 70 16; -32 70 16" dur="2s" repeatCount="indefinite"/></line><circle cx="70" cy="68" r="10" fill="' + c + '"><animateTransform attributeName="transform" type="rotate" values="-32 70 16; 32 70 16; -32 70 16" dur="2s" repeatCount="indefinite"/></circle>'; },
    "stop":      function (c) { return '<polygon points="54,22 86,22 102,38 102,62 86,78 54,78 38,62 38,38" fill="#dc2626"><animate attributeName="opacity" values="1;0.65;1" dur="1.2s" repeatCount="indefinite"/></polygon><rect x="52" y="46" width="36" height="8" rx="3" fill="#fff"/>'; },
    "flame":     function (c) { return '<path d="M70 16 Q94 46 86 72 Q70 86 54 72 Q46 46 70 16 Z" fill="#f97316"><animate attributeName="opacity" values="1;0.65;1" dur="0.7s" repeatCount="indefinite"/></path><path d="M70 36 Q82 54 78 70 Q70 78 62 70 Q58 54 70 36 Z" fill="#facc15"/>'; },
    "wind":      function (c) { return '<path d="M16 38 H96 Q108 38 108 28 Q108 20 98 20" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="-12,0; 14,0; -12,0" dur="1.7s" repeatCount="indefinite"/></path><path d="M22 60 H108 Q120 60 120 70 Q120 78 110 78" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="-8,0; 16,0; -8,0" dur="1.5s" repeatCount="indefinite"/></path>'; },
    "shake":     function (c) { return '<rect x="50" y="26" width="40" height="48" rx="8" fill="' + c + '"><animateTransform attributeName="transform" type="rotate" values="-8 70 50; 8 70 50; -8 70 50" dur="0.45s" repeatCount="indefinite"/></rect>'; },
    "behind":    function (c) { return '<circle cx="62" cy="48" r="14" fill="' + c + '"><animate attributeName="cx" values="42;70;42" dur="2s" repeatCount="indefinite"/></circle><rect x="56" y="34" width="40" height="40" rx="8" fill="#cbd5e1" stroke="#475569" stroke-width="2.5" opacity=".92"/>'; },
    "follow":    function (c) { return '<circle cx="88" cy="50" r="11" fill="#475569"><animate attributeName="cx" values="64;114;64" dur="2s" repeatCount="indefinite"/></circle><circle cx="48" cy="50" r="11" fill="' + c + '"><animate attributeName="cx" values="28;82;28" dur="2s" repeatCount="indefinite"/></circle>'; },
    "catch":     function (c) { return '<path d="M92 34 L106 34 L106 66 L92 66" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="50" r="10" fill="' + c + '"><animate attributeName="cx" values="22;94;94;22" dur="1.8s" repeatCount="indefinite"/></circle>'; }
  };
  HAREKET_SABLON["enter"] = HAREKET_SABLON["in"];
  HAREKET_SABLON["exit"] = HAREKET_SABLON["out"];
  HAREKET_SABLON["split"] = HAREKET_SABLON["apart"];
  HAREKET_SABLON["merge"] = HAREKET_SABLON["together"];
  HAREKET_SABLON["arc-over"] = HAREKET_SABLON["over"];

  var PALET = ["#4f46e5", "#0f766e", "#2563eb", "#d97706", "#dc2626", "#7c3aed", "#059669", "#0284c7", "#db2777"];
  function hash(s) {
    var h = 0; s = String(s || "");
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function edatBul(pv) {
    var ws = String(pv || "").toLowerCase().trim().split(/\s+/);
    var son = ws[ws.length - 1] || "";
    var map = {
      up: "up", down: "down", out: "out", in: "in", into: "in", onto: "on", on: "on", off: "off",
      over: "over", back: "back", away: "away", through: "through", around: "around", round: "around",
      about: "around", together: "together", apart: "apart", for: "for", after: "after", with: "with",
      across: "over", along: "move-right", ahead: "move-right", behind: "behind", by: "move-right",
      to: "transfer-right", from: "away", at: "pulse-center", of: "apart", against: "push", under: "down"
    };
    return map[son] || "pulse-center";
  }

  function animSvg(item) {
    var ad = String(typeof item === "string" ? item : (item && (item.en || item.pv)) || "").toLowerCase().trim();
    if (OZEL_SVG[ad]) return OZEL_SVG[ad];
    var renk = PALET[hash(ad) % PALET.length];
    var tip = (item && item.hareket) ? item.hareket : edatBul(ad);
    var fn = HAREKET_SABLON[tip] || HAREKET_SABLON["pulse-center"];
    var etiket = ad.split(/\s+/).slice(-1)[0].toUpperCase();
    var rozet = ad.indexOf(" ") > 0
      ? '<rect x="4" y="4" width="' + Math.min(64, Math.max(30, etiket.length * 8 + 12)) + '" height="18" rx="9" fill="' + renk + '" opacity=".16"/><text x="10" y="16" font-size="10" font-weight="800" fill="' + renk + '">' + esc(etiket) + '</text>'
      : '';
    return rozet + fn(renk);
  }

  /* ==================== 4) 881 ÖBEK FİİL VERİSİNİ ÖNBELLEKLİ YÜKLE ==================== */
  var _pvPromise = null, _pvCache = null;
  function pvYukle() {
    if (_pvCache) return Promise.resolve(_pvCache);
    if (_pvPromise) return _pvPromise;
    _pvPromise = fetch("./data/phrasal-verbs.json")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (arr) {
        _pvCache = (Array.isArray(arr) ? arr : []).map(function (x) {
          var ad = String(x.pv || "").trim();
          var ws = ad.toLowerCase().split(/\s+/);
          return {
            id: "pv-" + ad.toLowerCase().replace(/\s+/g, "-"),
            tip: "obek",
            en: ad,
            kok: ws[0] || "",
            edat: ws.slice(1).join(" "),
            tr: String(x.tr || (x.meanings_tr && x.meanings_tr[0]) || "").trim(),
            anlamEn: (x.meanings && x.meanings[0]) || "",
            cumle: (x.examples && x.examples[0]) || ("Try using '" + ad + "' in a sentence."),
            cumleTr: (x.examples_tr && x.examples_tr[0]) || "",
            forms: x.forms || [],
            synonyms: x.synonyms || [],
            freq: Number(x.freq || 0)
          };
        });
        return _pvCache;
      })
      .catch(function () { _pvPromise = null; return []; });
    return _pvPromise;
  }

  /* ==================== 5) TAM EKRAN HAREKETLİ FİİLLER STÜDYOSU ==================== */
  function kur(kap, opts) {
    if (!kap) return;
    opts = opts || {};
    var konus = opts.konus || function (t) {
      try { if (global.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t || "")); u.lang = "en-US"; u.rate = 0.94; speechSynthesis.speak(u); } } catch (e) {}
    };
    var sekme = "atlas"; /* "atlas" | "birlestir" | "quiz" */
    var grup = "tumu";   /* "tumu" | "temel" | "yaygin" | "obek" */
    var edat = "";
    var ara = "";
    var limit = 24;
    var pvList = [];

    var EDAT_CIPLER = ["up", "out", "on", "off", "in", "down", "over", "back", "away", "into", "through", "for", "with"];

    function havuz() {
      var list = [];
      if (grup === "temel") list = TEMEL_FIILLER.slice();
      else if (grup === "yaygin") list = TEMEL_FIILLER.slice(0, 30).concat(pvList.filter(function (x) { return x.freq >= 3; }));
      else if (grup === "obek") list = pvList.slice();
      else list = TEMEL_FIILLER.concat(pvList.slice().sort(function (a, b) { return b.freq - a.freq || a.en.localeCompare(b.en); }));

      if (edat) {
        list = list.filter(function (x) {
          return x.tip === "obek" && (x.edat === edat || x.edat.split(" ").indexOf(edat) >= 0);
        });
      }
      if (ara) {
        var q = ara.toLowerCase();
        list = list.filter(function (x) {
          return x.en.toLowerCase().indexOf(q) >= 0 || x.tr.toLowerCase().indexOf(q) >= 0 || (x.v2 && x.v2.indexOf(q) >= 0) || (x.v3 && x.v3.indexOf(q) >= 0);
        });
      }
      return list;
    }

    function ciz() {
      var toplamSay = TEMEL_FIILLER.length + pvList.length;
      kap.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>🎬 Hareketli Fiiller &amp; Tüm Öbek Fiiller Atlası</h2>' +
            '<span class="pl-badge ok">' + toplamSay + ' animasyonlu fiil</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">100 Temel/Düzensiz Fiil (V1·V2·V3) + veri tabanındaki <b>' + (pvList.length || 881) + ' Öbek Fiilin tamamı</b> canlı hareket animasyonu, seslendirme ve 2 interaktif oyunla burada!</p>' +
          '<div class="pl-row" style="margin-bottom:12px">' +
            '<button type="button" class="pl-btn ' + (sekme === "atlas" ? "" : "ghost") + '" data-fs="atlas">📚 Tüm Fiiller (' + toplamSay + ')</button>' +
            '<button type="button" class="pl-btn ' + (sekme === "birlestir" ? "" : "ghost") + '" data-fs="birlestir">🧩 Fiil + Edat Birleştirici</button>' +
            '<button type="button" class="pl-btn ' + (sekme === "quiz" ? "" : "ghost") + '" data-fs="quiz">🎯 Hareketi Tahmin Et!</button>' +
          '</div>' +
          '<div id="fmAlan"></div>' +
        '</div>';

      kap.querySelectorAll("[data-fs]").forEach(function (b) {
        b.onclick = function () { sekme = b.getAttribute("data-fs"); ciz(); };
      });

      var alan = kap.querySelector("#fmAlan");
      if (sekme === "atlas") atlasCiz(alan);
      else if (sekme === "birlestir") birlestirCiz(alan);
      else quizCiz(alan);
    }

    function atlasCiz(alan) {
      var l = havuz();
      var goster = l.slice(0, limit);
      alan.innerHTML =
        '<div class="pl-row" style="margin-bottom:8px">' +
          '<input id="fmAra" type="search" value="' + esc(ara) + '" placeholder="Fiil veya Türkçe anlam ara (ör. give up, koşmak, look, went…)" style="flex:1;min-width:200px;padding:10px 12px;border:1.5px solid #94a3b8;border-radius:12px;font:600 14.5px/1.3 inherit">' +
        '</div>' +
        '<div class="pl-row" style="margin-bottom:8px">' +
          [["tumu", "🌐 Tümü (" + (TEMEL_FIILLER.length + pvList.length) + ")"], ["yaygin", "🔥 Çok Yaygın"], ["temel", "⚡ 100 Temel & Düzensiz"], ["obek", "🔗 881 Öbek Fiil"]].map(function (g) {
            return '<button type="button" class="pl-btn ' + (grup === g[0] ? "ok" : "sec") + '" data-fg="' + g[0] + '" style="padding:6px 11px;font-size:12.5px">' + g[1] + '</button>';
          }).join("") +
        '</div>' +
        '<div style="display:flex;gap:5px;overflow-x:auto;padding:2px 0 10px">' +
          '<button type="button" class="pl-btn ' + (!edat ? "" : "ghost") + '" data-fe="" style="padding:5px 10px;font-size:12px">Tüm edatlar</button>' +
          EDAT_CIPLER.map(function (e) {
            return '<button type="button" class="pl-btn ' + (edat === e ? "" : "ghost") + '" data-fe="' + e + '" style="padding:5px 10px;font-size:12px">' + e + '</button>';
          }).join("") +
        '</div>' +
        '<p class="pl-sub" style="margin:0 0 8px"><b>' + l.length + '</b> fiil eşleşti · Kartlara dokunarak sesli dinle ve +Kelimelerim\'e ekle.</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px">' +
          (goster.map(function (it) {
            var vBilgi = it.tip === "temel"
              ? '<div style="font-size:11.5px;font-weight:700;color:#4338ca;margin:2px 0">' + esc(it.v1) + ' → ' + esc(it.v2) + ' → ' + esc(it.v3) + (it.duzensiz ? ' <span style="background:#fef3c7;color:#92400e;padding:1px 5px;border-radius:6px">düzensiz</span>' : '') + '</div>'
              : (it.freq >= 3 ? '<span style="font-size:11px;font-weight:800;color:#b45309">★★★ Çok yaygın</span>' : '');
            return '<div style="padding:11px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;display:flex;flex-direction:column;gap:4px">' +
              '<svg viewBox="0 0 140 100" width="100%" style="height:92px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;display:block;cursor:pointer" data-fsay="' + esc(it.en + ". " + it.cumle) + '">' + animSvg(it) + '</svg>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-top:2px">' +
                '<b style="font-size:16px;color:#1e1b4b">' + esc(it.en) + '</b>' +
                '<button type="button" data-fsay="' + esc(it.en + ". " + it.cumle) + '" style="border:1px solid #cbd5e1;background:#eef2ff;color:#312e81;border-radius:8px;padding:3px 7px;font-size:12px;font-weight:700;cursor:pointer">🔊</button>' +
              '</div>' +
              vBilgi +
              '<div style="font-size:13px;font-weight:700;color:#0f766e">' + esc(it.tr || it.anlamEn) + '</div>' +
              '<div style="font-size:12.5px;color:#334155;line-height:1.4">' + esc(it.cumle) + '</div>' +
              (it.cumleTr ? '<div style="font-size:11.5px;color:#475569;font-style:italic">' + esc(it.cumleTr) + '</div>' : '') +
              '<div style="margin-top:auto;padding-top:6px"><button type="button" data-fekle="' + esc(it.en) + '" data-ftr="' + esc(it.tr) + '" data-fc="' + esc(it.cumle) + '" style="width:100%;padding:5px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font:700 11.5px/1.2 inherit;cursor:pointer">+ Kelimelerime Ekle</button></div>' +
            '</div>';
          }).join("") || '<p class="pl-sub">Aramana uygun fiil bulunamadı.</p>') +
        '</div>' +
        (l.length > limit ? '<div style="text-align:center;margin-top:12px"><button type="button" class="pl-btn sec" id="fmDaha">Daha fazla göster (+36 · kalan ' + (l.length - limit) + ')</button></div>' : '');

      var inp = alan.querySelector("#fmAra");
      if (inp) {
        inp.oninput = function () { ara = this.value.trim(); limit = 24; atlasCiz(alan); var el = alan.querySelector("#fmAra"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
      }
      alan.querySelectorAll("[data-fg]").forEach(function (b) { b.onclick = function () { grup = b.getAttribute("data-fg"); if (grup === "temel") edat = ""; limit = 24; atlasCiz(alan); }; });
      alan.querySelectorAll("[data-fe]").forEach(function (b) { b.onclick = function () { edat = b.getAttribute("data-fe"); if (edat && grup === "temel") grup = "obek"; limit = 24; atlasCiz(alan); }; });
      alan.querySelectorAll("[data-fsay]").forEach(function (b) { b.onclick = function () { konus(b.getAttribute("data-fsay")); }; });
      alan.querySelectorAll("[data-fekle]").forEach(function (b) {
        b.onclick = function () {
          try {
            var w = b.getAttribute("data-fekle"), tr = b.getAttribute("data-ftr"), cm = b.getAttribute("data-fc");
            var K = "dh-word-study-list-v1", arr = JSON.parse(localStorage.getItem(K) || "[]") || [];
            if (!arr.some(function (x) { return String(x.word || "").toLowerCase() === w.toLowerCase(); })) {
              arr.push({ word: w.toLowerCase(), meaning: tr, sentence: cm, createdAt: Date.now(), updatedAt: Date.now() });
              localStorage.setItem(K, JSON.stringify(arr));
            }
            b.textContent = "✓ Kelimelerime Eklendi"; b.disabled = true;
            if (global.DHTema) global.DHTema.ses("dogru");
          } catch (e) {}
        };
      });
      var dh = alan.querySelector("#fmDaha");
      if (dh) dh.onclick = function () { limit += 36; atlasCiz(alan); };
    }

    /* -------- MOD 2: FİİL + EDAT BİRLEŞTİRİCİ (PARTICLE BUILDER) -------- */
    function birlestirCiz(alan) {
      var KOKLER = ["get", "take", "look", "put", "turn", "give", "go", "come", "break", "bring", "run", "make", "set", "keep", "hold", "carry"];
      var secKok = KOKLER[0], secEd = "";
      function cizB() {
        var eslesen = pvList.filter(function (x) { return x.kok === secKok; }).sort(function (a, b) { return b.freq - a.freq; });
        var mevcutEdat = [];
        eslesen.forEach(function (x) { if (x.edat && mevcutEdat.indexOf(x.edat) < 0) mevcutEdat.push(x.edat); });
        if (!secEd || mevcutEdat.indexOf(secEd) < 0) secEd = mevcutEdat[0] || "";
        var secItem = eslesen.find(function (x) { return x.edat === secEd; }) || eslesen[0];

        alan.innerHTML =
          '<p class="pl-sub" style="margin-bottom:8px">1) Bir kök fiil seç → 2) Edatı tak → Hareketin ve anlamın nasıl anında dönüştüğünü izle!</p>' +
          '<div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:5px">1. KÖK FİİL SEÇ</div>' +
          '<div class="pl-row" style="margin-bottom:10px">' + KOKLER.map(function (k) {
            return '<button type="button" class="pl-btn ' + (k === secKok ? "" : "ghost") + '" data-bk="' + k + '" style="padding:6px 11px;font-size:13px">' + k + '</button>';
          }).join("") + '</div>' +
          '<div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:5px">2. EDAT TAK (' + mevcutEdat.length + ' kombinasyon)</div>' +
          '<div class="pl-row" style="margin-bottom:12px">' + mevcutEdat.slice(0, 18).map(function (ed) {
            return '<button type="button" class="pl-btn ' + (ed === secEd ? "ok" : "sec") + '" data-be="' + esc(ed) + '" style="padding:6px 11px;font-size:13px">+ ' + esc(ed) + '</button>';
          }).join("") + '</div>' +
          (secItem
            ? '<div style="padding:16px;border-radius:16px;border:2px solid #6366f1;background:#ffffff;color:#0f172a;display:grid;grid-template-columns:160px 1fr;gap:14px;align-items:center">' +
                '<svg viewBox="0 0 140 100" width="160" height="114" style="background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1">' + animSvg(secItem) + '</svg>' +
                '<div>' +
                  '<div style="font-size:24px;font-weight:800;color:#312e81">' + esc(secKok) + ' <span style="color:#0f766e">' + esc(secItem.edat) + '</span></div>' +
                  '<div style="font-size:15px;font-weight:700;color:#0f766e;margin:4px 0">' + esc(secItem.tr || secItem.anlamEn) + '</div>' +
                  (secItem.anlamEn ? '<div style="font-size:13px;color:#475569;margin-bottom:6px">' + esc(secItem.anlamEn) + '</div>' : '') +
                  '<div style="padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:14px;color:#0f172a"><b>Örnek:</b> ' + esc(secItem.cumle) +
                    (secItem.cumleTr ? '<div style="font-size:12.5px;color:#475569;margin-top:2px">' + esc(secItem.cumleTr) + '</div>' : '') + '</div>' +
                  '<div class="pl-row" style="margin-top:8px"><button type="button" class="pl-btn ok" id="fbSes" style="padding:7px 12px;font-size:13px">🔊 Sesli Dinle</button></div>' +
                '</div></div>'
            : '<p class="pl-sub">Öbek fiiller yükleniyor…</p>');

        alan.querySelectorAll("[data-bk]").forEach(function (b) { b.onclick = function () { secKok = b.getAttribute("data-bk"); secEd = ""; if (global.DHTema) global.DHTema.ses("tik"); cizB(); }; });
        alan.querySelectorAll("[data-be]").forEach(function (b) { b.onclick = function () { secEd = b.getAttribute("data-be"); if (global.DHTema) global.DHTema.ses("tik"); cizB(); }; });
        var sb = alan.querySelector("#fbSes");
        if (sb && secItem) sb.onclick = function () { konus(secItem.en + ". " + secItem.cumle); };
      }
      cizB();
    }

    /* -------- MOD 3: HAREKETİ TAHMİN ET! (ANİMASYONLU QUIZ) -------- */
    function quizCiz(alan) {
      var pool = TEMEL_FIILLER.concat(pvList.filter(function (x) { return x.freq >= 2 && x.tr; }));
      var skor = 0, toplam = 0, seri = 0;
      function soru() {
        var hedef = pool[Math.floor(Math.random() * pool.length)];
        var cel = [];
        var aday = pool.filter(function (x) { return x.en !== hedef.en && x.tr !== hedef.tr; });
        /* Mümkünse aynı kökten veya aynı edattan yakın çeldirici seç! */
        var yakin = aday.filter(function (x) {
          return (hedef.kok && x.kok === hedef.kok) || (hedef.edat && x.edat === hedef.edat) || (hedef.kat && x.kat === hedef.kat);
        });
        var kar = yakin.concat(aday);
        while (cel.length < 3 && kar.length) {
          var pick = kar[Math.floor(Math.random() * Math.min(20, kar.length))];
          if (pick && cel.indexOf(pick) < 0) cel.push(pick);
          kar = kar.filter(function (x) { return x !== pick; });
        }
        var ops = [hedef].concat(cel).sort(function () { return Math.random() - 0.5; });
        var bosluklu = hedef.cumle.replace(new RegExp("\\b" + hedef.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), "______");

        alan.innerHTML =
          '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
            '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px">' +
              '<span class="pl-badge">🎯 Hareketi &amp; Bağlamı Tahmin Et</span>' +
              '<span style="font-weight:800;font-size:13.5px;color:#0f766e">Skor: ' + skor + '/' + toplam + (seri >= 2 ? ' · 🔥 ' + seri + ' seri' : '') + '</span>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:160px 1fr;gap:14px;align-items:center;margin-bottom:12px">' +
              '<svg viewBox="0 0 140 100" width="160" height="114" style="background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1">' + animSvg(hedef) + '</svg>' +
              '<div>' +
                '<div style="font-size:16px;font-weight:800;color:#1e1b4b;margin-bottom:4px">Türkçe ipucu: <span style="color:#0f766e">' + esc(hedef.tr) + '</span></div>' +
                '<div style="font-size:14.5px;color:#334155">' + esc(bosluklu) + '</div>' +
              '</div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">' +
              ops.map(function (o, i) { return '<button type="button" class="pl-op" data-qo="' + i + '" style="margin:0">' + esc(o.en) + '</button>'; }).join("") +
            '</div>' +
            '<div id="fqNot" style="margin-top:10px"></div>' +
          '</div>';

        alan.querySelectorAll("[data-qo]").forEach(function (b) {
          b.onclick = function () {
            var sec = ops[+b.getAttribute("data-qo")], ok = sec.en === hedef.en;
            toplam++; if (ok) { skor++; seri++; } else seri = 0;
            alan.querySelectorAll("[data-qo]").forEach(function (x, j) {
              x.disabled = true;
              if (ops[j].en === hedef.en) x.classList.add("dogru");
              else if (x === b) x.classList.add("yanlis");
            });
            if (global.DHTema) global.DHTema.ses(ok ? (seri >= 3 ? "seri" : "dogru") : "yanlis");
            if (ok && seri > 0 && seri % 5 === 0 && global.DHTema) global.DHTema.konfeti();
            try { if (global.dhCevapYay) global.dhCevapYay(ok, "kelime", hedef.en, sec.en); } catch (e) {}
            konus(hedef.en + ". " + hedef.cumle);
            alan.querySelector("#fqNot").innerHTML =
              '<div style="padding:10px 12px;border-radius:10px;background:' + (ok ? "#dcfce7;color:#14532d" : "#fee2e2;color:#7f1d1d") + ';font-size:13.5px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<span><b>' + (ok ? "✓ Harika!" : "✗ Doğrusu: " + esc(hedef.en)) + '</b> — ' + esc(hedef.cumle) + '</span>' +
                '<button type="button" class="pl-btn ok" id="fqSonr" style="padding:7px 12px;font-size:13px">Sonraki →</button>' +
              '</div>';
            alan.querySelector("#fqSonr").onclick = soru;
          };
        });
      }
      soru();
    }

    ciz();
    pvYukle().then(function (arr) { pvList = arr || []; ciz(); });
  }

  global.DHFiilMotoru = {
    SURUM: "1",
    TEMEL_FIILLER: TEMEL_FIILLER,
    OZEL_SVG: OZEL_SVG,
    animSvg: animSvg,
    pvYukle: pvYukle,
    kur: kur
  };
})(typeof window !== "undefined" ? window : globalThis);
