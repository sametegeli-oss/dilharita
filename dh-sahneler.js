/* dh-sahneler.js — 6 İnteraktif Flat-Editorial SVG Sahnesi (v1)
   ====================================================================
   "Nesneye Dokun ve Öğren" + "Sahnede Bul!" oyunu + Çizgi Roman kapakları
   + Resim Betimleme Stüdyosu için %100 çevrimdışı, retina-keskin, her
   nesnesi kendi <g data-item="..."> grubuna sahip 6 sahne (1000×600).
   Her nesne tıklandığında parlayarak öne çıkar ve İngilizce adı, IPA,
   Türkçesi ve günlük kalıp cümlesiyle sesli olarak öğretilir.
*/
(function (global) {
  "use strict";
  if (global.DHSahneler) return;

  var SAHNELER = [
    /* ===================== 1) MUTFAK (KITCHEN) ===================== */
    {
      id: "mutfak",
      ad: "Mutfak",
      en: "Modern Kitchen",
      sv: "A1–A2",
      ipucu: "Mutfaktaki eşyalara dokun; İngilizce adını ve doğal kullanım cümlesini duy.",
      betimleIpucu: "Kim olabilir? · Mutfakta neler hazırlanıyor? · Ortam nasıl görünüyor?",
      nesneler: [
        { id: "fridge", en: "refrigerator / fridge", ipa: "/frɪdʒ/", tr: "buzdolabı", cumle: "Put the milk back in the fridge, please.", ipucu: "Keeps food and drinks cold.", x: 11, y: 42 },
        { id: "window", en: "window", ipa: "/ˈwɪn.doʊ/", tr: "pencere", cumle: "Let's open the window to let some fresh air in.", ipucu: "Lets sunlight into the kitchen.", x: 43, y: 24 },
        { id: "sink", en: "kitchen sink", ipa: "/sɪŋk/", tr: "lavabo / evye", cumle: "Could you rinse the plates in the sink?", ipucu: "You wash the dishes here.", x: 43, y: 50 },
        { id: "microwave", en: "microwave", ipa: "/ˈmaɪ.krə.weɪv/", tr: "mikrodalga fırın", cumle: "Heat the soup in the microwave for two minutes.", ipucu: "Heats up leftover food very quickly.", x: 28, y: 39 },
        { id: "kettle", en: "electric kettle", ipa: "/ˈkɛt.əl/", tr: "su ısıtıcısı", cumle: "I'll boil some water in the kettle for tea.", ipucu: "Used to boil water for tea or coffee.", x: 60, y: 42 },
        { id: "toaster", en: "toaster", ipa: "/ˈtoʊ.stər/", tr: "ekmek kızartma makinesi", cumle: "The toast just popped out of the toaster.", ipucu: "Makes bread crispy for breakfast.", x: 70, y: 43 },
        { id: "stove", en: "stove / cooker", ipa: "/stoʊv/", tr: "ocak", cumle: "Turn off the stove when the pasta is ready.", ipucu: "You cook hot meals on it.", x: 85, y: 54 },
        { id: "pan", en: "frying pan", ipa: "/ˈfraɪ.ɪŋ pæn/", tr: "tava", cumle: "Melt a little butter in the frying pan.", ipucu: "Used to fry eggs or vegetables.", x: 84, y: 42 },
        { id: "board", en: "cutting board", ipa: "/ˈkʌt.ɪŋ bɔːrd/", tr: "kesme tahtası", cumle: "Chop the onions on the wooden cutting board.", ipucu: "Protects the counter when slicing food.", x: 30, y: 57 },
        { id: "knife", en: "kitchen knife", ipa: "/naɪf/", tr: "bıçak", cumle: "Be careful—that knife is very sharp.", ipucu: "A sharp tool for slicing bread or vegetables.", x: 35, y: 54 },
        { id: "bowl", en: "fruit bowl", ipa: "/boʊl/", tr: "meyve kâsesi (elmalar)", cumle: "Help yourself to an apple from the bowl.", ipucu: "Holds red and green apples on the table.", x: 56, y: 69 },
        { id: "mug", en: "coffee mug", ipa: "/mʌɡ/", tr: "kupa / fincan", cumle: "Where is my favorite coffee mug?", ipucu: "You drink hot coffee or tea from it.", x: 68, y: 71 },
        { id: "table", en: "dining table", ipa: "/ˈdaɪ.nɪŋ ˈteɪ.bəl/", tr: "yemek masası", cumle: "Dinner is ready—let's sit at the table.", ipucu: "Family sits around it to eat.", x: 62, y: 78 }
      ],
      svg:
        '<defs><linearGradient id="mkW" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef9ec"/><stop offset="100%" stop-color="#f3e8d0"/></linearGradient>' +
        '<linearGradient id="mkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient></defs>' +
        '<rect width="1000" height="445" fill="url(#mkW)"/>' +
        '<rect y="445" width="1000" height="155" fill="#e2d2b8"/>' +
        '<path d="M0 490 H1000 M0 545 H1000 M120 445 V600 M320 445 V600 M520 445 V600 M720 445 V600 M900 445 V600" stroke="#c9b492" stroke-width="1.5" opacity=".5"/>' +
        /* Tezgah ve dolaplar */
        '<rect x="200" y="310" width="760" height="14" rx="4" fill="#a16207"/>' +
        '<rect x="205" y="324" width="750" height="130" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="220" y="338" width="160" height="102" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="395" y="338" width="160" height="102" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="570" y="338" width="160" height="102" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<circle cx="366" cy="388" r="4" fill="#64748b"/><circle cx="409" cy="388" r="4" fill="#64748b"/><circle cx="584" cy="388" r="4" fill="#64748b"/>' +
        /* Buzdolabı */
        '<g data-item="fridge" class="ds-hs"><rect x="32" y="102" width="154" height="358" rx="14" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>' +
        '<rect x="40" y="110" width="138" height="122" rx="10" fill="#f1f5f9"/>' +
        '<rect x="40" y="242" width="138" height="208" rx="10" fill="#f8fafc"/>' +
        '<rect x="156" y="162" width="10" height="48" rx="5" fill="#475569"/>' +
        '<rect x="156" y="274" width="10" height="82" rx="5" fill="#475569"/></g>' +
        /* Pencere */
        '<g data-item="window" class="ds-hs"><rect x="330" y="64" width="210" height="162" rx="10" fill="url(#mkSky)" stroke="#92400e" stroke-width="8"/>' +
        '<line x1="435" y1="64" x2="435" y2="226" stroke="#92400e" stroke-width="5"/>' +
        '<line x1="330" y1="145" x2="540" y2="145" stroke="#92400e" stroke-width="5"/>' +
        '<circle cx="485" cy="100" r="18" fill="#fde047" opacity=".9"/>' +
        '<ellipse cx="382" cy="112" rx="22" ry="10" fill="#fff" opacity=".85"/></g>' +
        /* Duvar rafları */
        '<rect x="218" y="96" width="90" height="12" rx="4" fill="#b45309"/>' +
        '<rect x="576" y="96" width="170" height="12" rx="4" fill="#b45309"/>' +
        '<rect x="598" y="58" width="26" height="38" rx="5" fill="#38bdf8"/><rect x="634" y="64" width="22" height="32" rx="4" fill="#f59e0b"/><rect x="666" y="52" width="28" height="44" rx="5" fill="#10b981"/>' +
        /* Mikrodalga */
        '<g data-item="microwave" class="ds-hs"><rect x="214" y="220" width="112" height="86" rx="8" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/>' +
        '<rect x="224" y="232" width="66" height="62" rx="4" fill="#1e293b"/>' +
        '<rect x="298" y="234" width="18" height="24" rx="3" fill="#0ea5e9" opacity=".6"/>' +
        '<circle cx="307" cy="272" r="5" fill="#475569"/><circle cx="307" cy="288" r="5" fill="#475569"/></g>' +
        /* Lavabo & musluk */
        '<g data-item="sink" class="ds-hs"><rect x="374" y="294" width="122" height="22" rx="6" fill="#94a3b8" stroke="#475569" stroke-width="2"/>' +
        '<rect x="384" y="300" width="102" height="12" rx="4" fill="#cbd5e1"/>' +
        '<path d="M435 294 V252 Q435 236 452 236 Q468 236 468 254" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/></g>' +
        /* Su ısıtıcısı (Kettle) */
        '<g data-item="kettle" class="ds-hs"><path d="M565 298 L573 242 Q574 232 586 232 L614 232 Q625 232 626 242 L634 298 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.5"/>' +
        '<path d="M626 246 Q646 250 644 274 Q642 290 630 290" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M571 258 L552 246" stroke="#0369a1" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="562" y="296" width="76" height="10" rx="4" fill="#1e293b"/></g>' +
        /* Toaster */
        '<g data-item="toaster" class="ds-hs"><rect x="664" y="254" width="78" height="54" rx="14" fill="#f43f5e" stroke="#9f1239" stroke-width="2.5"/>' +
        '<rect x="678" y="236" width="50" height="22" rx="6" fill="#d97706" stroke="#92400e" stroke-width="2"/>' +
        '<rect x="740" y="272" width="10" height="8" rx="3" fill="#1e293b"/></g>' +
        /* Ocak */
        '<g data-item="stove" class="ds-hs"><rect x="748" y="308" width="196" height="148" rx="8" fill="#475569" stroke="#1e293b" stroke-width="2.5"/>' +
        '<rect x="764" y="352" width="164" height="86" rx="8" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>' +
        '<rect x="794" y="340" width="104" height="7" rx="3.5" fill="#cbd5e1"/>' +
        '<circle cx="786" cy="328" r="6" fill="#e2e8f0"/><circle cx="814" cy="328" r="6" fill="#e2e8f0"/><circle cx="878" cy="328" r="6" fill="#e2e8f0"/><circle cx="906" cy="328" r="6" fill="#e2e8f0"/></g>' +
        /* Tava */
        '<g data-item="pan" class="ds-hs"><ellipse cx="834" cy="296" rx="52" ry="12" fill="#1e293b"/>' +
        '<path d="M782 296 L790 310 Q834 318 878 310 L886 296 Z" fill="#334155"/>' +
        '<path d="M884 294 L946 276" stroke="#7c2d12" stroke-width="10" stroke-linecap="round"/>' +
        '<ellipse cx="826" cy="293" rx="16" ry="5" fill="#fff"/><circle cx="826" cy="292" r="5" fill="#facc15"/></g>' +
        /* Kesme tahtası & bıçak */
        '<g data-item="board" class="ds-hs"><rect x="242" y="306" width="112" height="16" rx="4" fill="#d97706" stroke="#92400e" stroke-width="2"/></g>' +
        '<g data-item="knife" class="ds-hs"><path d="M312 302 L364 302 L372 308 L312 308 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
        '<rect x="284" y="300" width="28" height="10" rx="4" fill="#7c2d12"/></g>' +
        /* Ön plan masa & sandalye */
        '<g data-item="table" class="ds-hs"><rect x="470" y="446" width="320" height="22" rx="8" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>' +
        '<rect x="498" y="468" width="18" height="108" rx="4" fill="#78350f"/>' +
        '<rect x="744" y="468" width="18" height="108" rx="4" fill="#78350f"/></g>' +
        /* Meyve kâsesi & elmalar */
        '<g data-item="bowl" class="ds-hs"><path d="M512 422 Q560 462 608 422 Z" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>' +
        '<circle cx="542" cy="414" r="14" fill="#ef4444"/><circle cx="566" cy="410" r="14" fill="#22c55e"/><circle cx="582" cy="418" r="12" fill="#dc2626"/>' +
        '<path d="M542 400 Q545 392 550 395" stroke="#15803d" stroke-width="2.5" fill="none"/></g>' +
        /* Kahve kupası */
        '<g data-item="mug" class="ds-hs"><rect x="656" y="408" width="38" height="38" rx="6" fill="#6366f1" stroke="#312e81" stroke-width="2"/>' +
        '<path d="M694 416 Q710 416 710 427 Q710 438 694 438" fill="none" stroke="#312e81" stroke-width="4"/></g>'
    },

    /* ===================== 2) HAVALİMANI (AIRPORT) ===================== */
    {
      id: "havalimani",
      ad: "Havalimanı",
      en: "Airport Departure Hall",
      sv: "A2–B2",
      ipucu: "Check-in ve kalkış salonundaki nesnelere dokun, seyahat kalıplarını hemen kap.",
      betimleIpucu: "Yolcu nereye gidiyor olabilir? · Elinde ve masada neler var? · Uçak dışarıda ne yapıyor?",
      nesneler: [
        { id: "airplane", en: "airplane / aircraft", ipa: "/ˈɛr.pleɪn/", tr: "uçak", cumle: "Our airplane is parked right outside Gate 12.", ipucu: "Flies passengers across countries.", x: 24, y: 26 },
        { id: "board", en: "departure board", ipa: "/dɪˈpɑːr.tʃər bɔːrd/", tr: "kalkış ekranı", cumle: "Check the departure board for your gate number.", ipucu: "Shows flight times and gate numbers.", x: 64, y: 22 },
        { id: "clock", en: "wall clock", ipa: "/klɑːk/", tr: "duvar saati", cumle: "According to the clock, boarding starts in ten minutes.", ipucu: "Tells you the exact time.", x: 82, y: 17 },
        { id: "counter", en: "check-in counter", ipa: "/ˈtʃɛk.ɪn ˈkaʊn.tər/", tr: "check-in bankosu", cumle: "Please show your ID at the check-in counter.", ipucu: "Where you drop your bags and get your ticket.", x: 48, y: 55 },
        { id: "passport", en: "passport", ipa: "/ˈpæs.pɔːrt/", tr: "pasaport", cumle: "Don't forget to keep your passport handy.", ipucu: "Official blue booklet needed for international travel.", x: 43, y: 49 },
        { id: "ticket", en: "boarding pass", ipa: "/ˈbɔːr.dɪŋ pæs/", tr: "biniş kartı", cumle: "Could I see your boarding pass and seat number?", ipucu: "Lets you enter the airplane.", x: 52, y: 49 },
        { id: "suitcase", en: "suitcase / luggage", ipa: "/ˈsuːt.keɪs/", tr: "bavul / valiz", cumle: "My suitcase weighs 19 kilos—just under the limit.", ipucu: "A large wheeled bag for clothes.", x: 29, y: 66 },
        { id: "security", en: "security gate", ipa: "/sɪˈkjʊər.ɪ.ti ɡeɪt/", tr: "güvenlik kapısı", cumle: "Empty your pockets before walking through the security gate.", ipucu: "You pass through this arch before boarding.", x: 84, y: 52 },
        { id: "bench", en: "waiting bench", ipa: "/bɛntʃ/", tr: "bekleme koltuğu", cumle: "Let's sit on that bench near the window.", ipucu: "Seats where passengers wait.", x: 64, y: 79 },
        { id: "backpack", en: "backpack / carry-on", ipa: "/ˈbæk.pæk/", tr: "sırt çantası", cumle: "I always keep my laptop in my backpack.", ipucu: "A bag you carry on your shoulders.", x: 60, y: 70 }
      ],
      svg:
        '<defs><linearGradient id="apS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#dbeafe"/></linearGradient></defs>' +
        '<rect width="1000" height="400" fill="#eef2f6"/>' +
        '<rect y="400" width="1000" height="200" fill="#cbd5e1"/>' +
        '<path d="M0 455 H1000 M0 520 H1000" stroke="#94a3b8" stroke-width="1.5" opacity=".45"/>' +
        /* Geniş pencere & uçak */
        '<rect x="30" y="42" width="460" height="240" rx="14" fill="url(#apS)" stroke="#475569" stroke-width="8"/>' +
        '<rect x="34" y="218" width="452" height="60" fill="#64748b" opacity=".55"/>' +
        '<g data-item="airplane" class="ds-hs">' +
          '<path d="M88 186 Q150 156 290 156 Q360 156 392 178 Q360 198 290 198 L120 198 Z" fill="#fff" stroke="#1e3a8a" stroke-width="2.5"/>' +
          '<path d="M98 164 L78 120 L122 126 L152 162 Z" fill="#2563eb"/>' +
          '<path d="M210 184 L168 228 L208 228 L272 184 Z" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>' +
          '<circle cx="220" cy="174" r="4" fill="#1e3a8a"/><circle cx="242" cy="174" r="4" fill="#1e3a8a"/><circle cx="264" cy="174" r="4" fill="#1e3a8a"/><circle cx="286" cy="174" r="4" fill="#1e3a8a"/>' +
          '<path d="M342 163 Q365 163 372 174 L340 174 Z" fill="#38bdf8"/>' +
        '</g>' +
        '<line x1="184" y1="42" x2="184" y2="282" stroke="#475569" stroke-width="5"/>' +
        '<line x1="336" y1="42" x2="336" y2="282" stroke="#475569" stroke-width="5"/>' +
        /* Kalkış ekranı */
        '<g data-item="board" class="ds-hs"><rect x="524" y="64" width="236" height="136" rx="12" fill="#0f172a" stroke="#334155" stroke-width="6"/>' +
        '<rect x="542" y="84" width="200" height="14" rx="4" fill="#facc15"/>' +
        '<rect x="542" y="110" width="128" height="10" rx="3" fill="#38bdf8"/><rect x="682" y="110" width="60" height="10" rx="3" fill="#22c55e"/>' +
        '<rect x="542" y="132" width="144" height="10" rx="3" fill="#e2e8f0"/><rect x="698" y="132" width="44" height="10" rx="3" fill="#22c55e"/>' +
        '<rect x="542" y="154" width="118" height="10" rx="3" fill="#e2e8f0"/><rect x="672" y="154" width="70" height="10" rx="3" fill="#f59e0b"/>' +
        '<rect x="542" y="176" width="136" height="10" rx="3" fill="#e2e8f0"/><rect x="690" y="176" width="52" height="10" rx="3" fill="#ef4444"/></g>' +
        /* Duvar saati */
        '<g data-item="clock" class="ds-hs"><circle cx="826" cy="106" r="44" fill="#fff" stroke="#1e293b" stroke-width="5"/>' +
        '<line x1="826" y1="106" x2="826" y2="74" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="826" y1="106" x2="849" y2="114" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="826" cy="106" r="4" fill="#1e293b"/></g>' +
        /* Check-in bankosu */
        '<g data-item="counter" class="ds-hs"><rect x="330" y="302" width="320" height="128" rx="10" fill="#0f766e" stroke="#115e59" stroke-width="3"/>' +
        '<rect x="318" y="290" width="344" height="22" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="2"/>' +
        '<rect x="364" y="340" width="252" height="62" rx="8" fill="#14b8a6" opacity=".45"/></g>' +
        /* Görevli figürü */
        '<circle cx="490" cy="242" r="22" fill="#fed7aa"/><path d="M462 290 Q490 258 518 290 Z" fill="#1e3a8a"/>' +
        /* Pasaport */
        '<g data-item="passport" class="ds-hs"><rect x="404" y="268" width="44" height="32" rx="4" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2"/>' +
        '<circle cx="426" cy="284" r="7" fill="none" stroke="#facc15" stroke-width="2"/></g>' +
        /* Biniş kartı */
        '<g data-item="ticket" class="ds-hs"><rect x="494" y="274" width="66" height="24" rx="4" fill="#fff" stroke="#ef4444" stroke-width="2"/>' +
        '<rect x="502" y="280" width="34" height="5" rx="2" fill="#94a3b8"/><rect x="542" y="278" width="12" height="16" rx="2" fill="#1e293b"/></g>' +
        /* Bavul */
        '<g data-item="suitcase" class="ds-hs"><rect x="278" y="292" width="10" height="52" rx="3" fill="#475569"/><rect x="256" y="286" width="54" height="10" rx="5" fill="#1e293b"/>' +
        '<rect x="226" y="338" width="114" height="132" rx="16" fill="#e11d48" stroke="#9f1239" stroke-width="3"/>' +
        '<line x1="258" y1="342" x2="258" y2="466" stroke="#fb7185" stroke-width="5"/><line x1="308" y1="342" x2="308" y2="466" stroke="#fb7185" stroke-width="5"/>' +
        '<circle cx="246" cy="476" r="10" fill="#1e293b"/><circle cx="320" cy="476" r="10" fill="#1e293b"/></g>' +
        /* Güvenlik kapısı */
        '<g data-item="security" class="ds-hs"><rect x="752" y="216" width="176" height="236" rx="14" fill="none" stroke="#334155" stroke-width="24"/>' +
        '<rect x="772" y="232" width="136" height="206" fill="#e0f2fe" opacity=".45"/>' +
        '<rect x="794" y="200" width="92" height="18" rx="6" fill="#22c55e"/></g>' +
        /* Bekleme koltuğu */
        '<g data-item="bench" class="ds-hs"><rect x="498" y="458" width="280" height="32" rx="8" fill="#1e40af" stroke="#1e3a8a" stroke-width="2.5"/>' +
        '<rect x="498" y="486" width="280" height="22" rx="8" fill="#2563eb"/>' +
        '<rect x="520" y="508" width="14" height="44" rx="4" fill="#334155"/><rect x="742" y="508" width="14" height="44" rx="4" fill="#334155"/></g>' +
        /* Sırt çantası */
        '<g data-item="backpack" class="ds-hs"><rect x="562" y="388" width="76" height="82" rx="22" fill="#f59e0b" stroke="#b45309" stroke-width="3"/>' +
        '<rect x="576" y="424" width="48" height="30" rx="8" fill="#d97706"/></g>'
    },

    /* ===================== 3) OFİS (OFFICE) ===================== */
    {
      id: "ofis",
      ad: "Ofis",
      en: "Modern Office Workspace",
      sv: "B1–C1",
      ipucu: "Toplantı ve iş İngilizcesinde her gün kullanılan ofis nesnelerine dokun.",
      betimleIpucu: "Nasıl bir çalışma ortamı? · Masada hangi cihazlar var? · Tahtada ne anlatılıyor olabilir?",
      nesneler: [
        { id: "whiteboard", en: "whiteboard", ipa: "/ˈwaɪt.bɔːrd/", tr: "yazı tahtası", cumle: "Let's sketch the timeline on the whiteboard.", ipucu: "Used to draw charts during meetings.", x: 48, y: 26 },
        { id: "window", en: "window", ipa: "/ˈwɪn.doʊ/", tr: "pencere", cumle: "The afternoon sun comes through the window.", ipucu: "Lets natural light into the office.", x: 17, y: 26 },
        { id: "plant", en: "potted plant", ipa: "/plænt/", tr: "saksı bitkisi", cumle: "A green plant makes the workspace feel calmer.", ipucu: "Adds greenery to the room.", x: 9, y: 66 },
        { id: "lamp", en: "desk lamp", ipa: "/dɛsk læmp/", tr: "masa lambası", cumle: "Turn on the desk lamp if it's too dark.", ipucu: "Lights up the wooden desk.", x: 25, y: 45 },
        { id: "laptop", en: "laptop", ipa: "/ˈlæp.tɑːp/", tr: "dizüstü bilgisayar", cumle: "I left my laptop open for the video call.", ipucu: "Portable computer on the left of the desk.", x: 34, y: 54 },
        { id: "monitor", en: "desktop monitor", ipa: "/ˈmɑː.nɪ.tər/", tr: "ekran / monitör", cumle: "Share your screen on the larger monitor.", ipucu: "Big computer screen in the center.", x: 52, y: 47 },
        { id: "keyboard", en: "keyboard", ipa: "/ˈkiː.bɔːrd/", tr: "klavye", cumle: "This mechanical keyboard feels great to type on.", ipucu: "Used for typing in front of the monitor.", x: 52, y: 60 },
        { id: "notebook", en: "notebook", ipa: "/ˈnoʊt.bʊk/", tr: "not defteri", cumle: "Write down the action items in your notebook.", ipucu: "For taking handwritten notes.", x: 66, y: 58 },
        { id: "phone", en: "desk phone", ipa: "/dɛsk foʊn/", tr: "ofis telefonu", cumle: "Could you answer the desk phone, please?", ipucu: "Used for office phone calls.", x: 75, y: 54 },
        { id: "chair", en: "swivel chair", ipa: "/ˈswɪv.əl tʃɛr/", tr: "döner ofis koltuğu", cumle: "Adjust your swivel chair for better posture.", ipucu: "Wheeled seat in front of the desk.", x: 46, y: 78 },
        { id: "cabinet", en: "filing cabinet", ipa: "/ˈfaɪ.lɪŋ ˈkæb.ɪ.nət/", tr: "dosya dolabı", cumle: "The signed contracts are in the filing cabinet.", ipucu: "Metal drawers for storing documents.", x: 89, y: 66 },
        { id: "printer", en: "printer", ipa: "/ˈprɪn.tər/", tr: "yazıcı", cumle: "The printer is out of paper again.", ipucu: "Prints documents on top of the cabinet.", x: 89, y: 40 }
      ],
      svg:
        '<rect width="1000" height="440" fill="#f1f5f9"/>' +
        '<rect y="440" width="1000" height="160" fill="#e2e8f0"/>' +
        /* Pencere */
        '<g data-item="window" class="ds-hs"><rect x="64" y="54" width="210" height="206" rx="10" fill="#bae6fd" stroke="#475569" stroke-width="7"/>' +
        '<line x1="169" y1="54" x2="169" y2="260" stroke="#475569" stroke-width="5"/>' +
        '<polygon points="80,260 250,260 360,440 160,440" fill="#fef9c3" opacity=".28"/></g>' +
        /* Yazı tahtası */
        '<g data-item="whiteboard" class="ds-hs"><rect x="330" y="64" width="330" height="176" rx="10" fill="#fff" stroke="#64748b" stroke-width="6"/>' +
        '<path d="M362 192 L416 144 L468 164 L526 108 L598 98" fill="none" stroke="#10b981" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="416" cy="144" r="5" fill="#10b981"/><circle cx="526" cy="108" r="5" fill="#10b981"/>' +
        '<rect x="362" y="92" width="84" height="10" rx="4" fill="#cbd5e1"/><rect x="362" y="110" width="58" height="8" rx="4" fill="#e2e8f0"/>' +
        '<rect x="440" y="238" width="100" height="8" rx="3" fill="#475569"/></g>' +
        /* Masa */
        '<rect x="196" y="346" width="600" height="24" rx="8" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>' +
        '<rect x="218" y="370" width="20" height="132" rx="4" fill="#475569"/><rect x="752" y="370" width="20" height="132" rx="4" fill="#475569"/>' +
        /* Saksı bitkisi */
        '<g data-item="plant" class="ds-hs"><path d="M52 406 L124 406 L112 492 L64 492 Z" fill="#c2410c"/>' +
        '<ellipse cx="88" cy="366" rx="22" ry="42" fill="#16a34a" transform="rotate(-18 88 366)"/>' +
        '<ellipse cx="106" cy="374" rx="20" ry="36" fill="#22c55e" transform="rotate(22 106 374)"/>' +
        '<ellipse cx="66" cy="378" rx="18" ry="32" fill="#15803d" transform="rotate(-34 66 378)"/></g>' +
        /* Masa lambası */
        '<g data-item="lamp" class="ds-hs"><rect x="220" y="336" width="54" height="12" rx="5" fill="#1e293b"/>' +
        '<path d="M242 336 L228 282 L264 252" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M254 240 L290 256 L276 280 L240 264 Z" fill="#facc15" stroke="#ca8a04" stroke-width="2"/></g>' +
        /* Laptop */
        '<g data-item="laptop" class="ds-hs"><rect x="284" y="274" width="118" height="72" rx="6" fill="#1e293b" stroke="#475569" stroke-width="3"/>' +
        '<rect x="294" y="284" width="98" height="52" rx="3" fill="#38bdf8"/>' +
        '<polygon points="270,346 416,346 404,358 282,358" fill="#64748b"/></g>' +
        /* Monitör */
        '<g data-item="monitor" class="ds-hs"><rect x="444" y="232" width="160" height="96" rx="8" fill="#0f172a" stroke="#334155" stroke-width="4"/>' +
        '<rect x="454" y="242" width="140" height="76" rx="3" fill="#e0f2fe"/>' +
        '<rect x="466" y="254" width="70" height="10" rx="3" fill="#6366f1"/><rect x="466" y="272" width="114" height="8" rx="3" fill="#94a3b8"/>' +
        '<rect x="466" y="288" width="96" height="8" rx="3" fill="#94a3b8"/>' +
        '<rect x="514" y="328" width="20" height="20" fill="#475569"/><rect x="488" y="344" width="72" height="6" rx="3" fill="#334155"/></g>' +
        /* Klavye */
        '<g data-item="keyboard" class="ds-hs"><rect x="458" y="352" width="132" height="18" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>' +
        '<line x1="468" y1="361" x2="580" y2="361" stroke="#475569" stroke-width="4" stroke-dasharray="6 4"/></g>' +
        /* Not defteri */
        '<g data-item="notebook" class="ds-hs"><rect x="618" y="340" width="74" height="22" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>' +
        '<rect x="624" y="336" width="62" height="10" rx="2" fill="#fff"/></g>' +
        /* Ofis telefonu */
        '<g data-item="phone" class="ds-hs"><rect x="708" y="314" width="68" height="36" rx="8" fill="#1e293b"/>' +
        '<rect x="720" y="322" width="44" height="12" rx="3" fill="#38bdf8"/></g>' +
        /* Dosya dolabı */
        '<g data-item="cabinet" class="ds-hs"><rect x="816" y="286" width="144" height="214" rx="10" fill="#94a3b8" stroke="#475569" stroke-width="3"/>' +
        '<rect x="828" y="302" width="120" height="58" rx="6" fill="#cbd5e1"/><rect x="828" y="368" width="120" height="58" rx="6" fill="#cbd5e1"/><rect x="828" y="434" width="120" height="54" rx="6" fill="#cbd5e1"/>' +
        '<rect x="870" y="324" width="36" height="8" rx="3" fill="#334155"/><rect x="870" y="390" width="36" height="8" rx="3" fill="#334155"/><rect x="870" y="454" width="36" height="8" rx="3" fill="#334155"/></g>' +
        /* Yazıcı */
        '<g data-item="printer" class="ds-hs"><rect x="826" y="220" width="124" height="66" rx="10" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/>' +
        '<rect x="850" y="196" width="76" height="26" rx="3" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="844" y="256" width="88" height="12" rx="3" fill="#1e293b"/></g>' +
        /* Döner koltuk */
        '<g data-item="chair" class="ds-hs"><rect x="408" y="378" width="108" height="92" rx="22" fill="#4f46e5" stroke="#312e81" stroke-width="3"/>' +
        '<rect x="394" y="464" width="136" height="24" rx="10" fill="#4338ca"/>' +
        '<rect x="454" y="488" width="16" height="44" fill="#1e293b"/>' +
        '<path d="M402 536 L522 536" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>' +
        '<circle cx="406" cy="544" r="9" fill="#0f172a"/><circle cx="518" cy="544" r="9" fill="#0f172a"/></g>'
    },

    /* ===================== 4) OTEL ODASI (HOTEL ROOM) ===================== */
    {
      id: "otel",
      ad: "Otel Odası",
      en: "Hotel Bedroom",
      sv: "A2–B2",
      ipucu: "Konaklama, oda sorunları ve resepsiyon diyaloglarında gereken tüm kelimeleri gör.",
      betimleIpucu: "Oda rahat mı? · Eşyalar nasıl yerleştirilmiş? · Bir misafir ne talep edebilir?",
      nesneler: [
        { id: "wardrobe", en: "wardrobe / closet", ipa: "/ˈwɔːr.droʊb/", tr: "gardırop", cumle: "You can hang your coat inside the wardrobe.", ipucu: "Tall wooden cabinet for hanging clothes.", x: 11, y: 47 },
        { id: "window", en: "window", ipa: "/ˈwɪn.doʊ/", tr: "pencere", cumle: "Our room has a window overlooking the park.", ipucu: "Shows the sunny sky outside.", x: 52, y: 24 },
        { id: "curtains", en: "curtains", ipa: "/ˈkɜːr.tənz/", tr: "perdeler", cumle: "Please close the curtains before going to sleep.", ipucu: "Blocks sunlight from the window.", x: 35, y: 26 },
        { id: "bed", en: "double bed", ipa: "/ˈdʌb.əl bɛd/", tr: "çift kişilik yatak", cumle: "We reserved a quiet room with a double bed.", ipucu: "Large bed in the center of the room.", x: 52, y: 63 },
        { id: "pillow", en: "pillow", ipa: "/ˈpɪl.oʊ/", tr: "yastık", cumle: "Could I have one extra pillow, please?", ipucu: "Soft cushion for your head.", x: 44, y: 50 },
        { id: "nightstand", en: "nightstand", ipa: "/ˈnaɪt.stænd/", tr: "komodin", cumle: "I put my glasses on the nightstand.", ipucu: "Small table next to the bed.", x: 28, y: 65 },
        { id: "lamp", en: "bedside lamp", ipa: "/læmp/", tr: "abajur / başucu lambası", cumle: "The bedside lamp isn't turning on.", ipucu: "Warm glowing light beside the bed.", x: 28, y: 48 },
        { id: "clock", en: "alarm clock", ipa: "/əˈlɑːrm klɑːk/", tr: "çalar saat", cumle: "Set the alarm clock for 7 AM.", ipucu: "Wakes you up in the morning.", x: 24, y: 56 },
        { id: "tv", en: "flat-screen TV", ipa: "/ˌtiːˈviː/", tr: "televizyon", cumle: "The TV remote is on the desk.", ipucu: "Mounted on the right wall.", x: 84, y: 29 },
        { id: "armchair", en: "armchair", ipa: "/ˈɑːrm.tʃɛr/", tr: "tekli koltuk", cumle: "I sat in the armchair to read for an hour.", ipucu: "Cozy chair on the right side.", x: 83, y: 58 },
        { id: "suitcase", en: "open suitcase", ipa: "/ˈsuːt.keɪs/", tr: "açık valiz", cumle: "I haven't unpacked my suitcase yet.", ipucu: "Resting open on the lower right.", x: 80, y: 79 },
        { id: "towels", en: "fresh towels", ipa: "/ˈtaʊ.əlz/", tr: "temiz havlular", cumle: "Could housekeeping bring fresh towels?", ipucu: "Folded white towels on the stool.", x: 18, y: 80 },
        { id: "keycard", en: "room key card", ipa: "/ˈkiː ˌkɑːrd/", tr: "oda kartı", cumle: "My room key card stopped working.", ipucu: "Small plastic card on the nightstand.", x: 32, y: 58 }
      ],
      svg:
        '<rect width="1000" height="445" fill="#fef3c7"/>' +
        '<rect y="445" width="1000" height="155" fill="#d6c2a8"/>' +
        /* Gardırop */
        '<g data-item="wardrobe" class="ds-hs"><rect x="34" y="102" width="154" height="356" rx="10" fill="#92400e" stroke="#451a03" stroke-width="3"/>' +
        '<line x1="111" y1="108" x2="111" y2="452" stroke="#451a03" stroke-width="3"/>' +
        '<circle cx="96" cy="272" r="6" fill="#fde047"/><circle cx="126" cy="272" r="6" fill="#fde047"/></g>' +
        /* Pencere ve perdeler */
        '<g data-item="window" class="ds-hs"><rect x="364" y="54" width="290" height="194" rx="8" fill="#7dd3fc" stroke="#fff" stroke-width="6"/>' +
        '<rect x="394" y="168" width="54" height="76" fill="#64748b"/><rect x="468" y="138" width="66" height="106" fill="#475569"/><rect x="556" y="182" width="52" height="62" fill="#94a3b8"/>' +
        '<circle cx="598" cy="96" r="18" fill="#fef08a"/></g>' +
        '<g data-item="curtains" class="ds-hs"><path d="M324 44 L388 44 L378 274 L318 274 Z" fill="#0f766e" opacity=".92"/>' +
        '<path d="M634 44 L696 44 L702 274 L642 274 Z" fill="#0f766e" opacity=".92"/>' +
        '<line x1="308" y1="42" x2="710" y2="42" stroke="#78350f" stroke-width="7" stroke-linecap="round"/></g>' +
        /* Yatak */
        '<g data-item="bed" class="ds-hs"><rect x="352" y="256" width="336" height="78" rx="14" fill="#78350f"/>' +
        '<rect x="342" y="324" width="356" height="132" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>' +
        '<rect x="342" y="384" width="356" height="72" rx="14" fill="#0d9488"/>' +
        '<rect x="342" y="370" width="356" height="22" fill="#99f6e4"/></g>' +
        /* Yastıklar */
        '<g data-item="pillow" class="ds-hs"><rect x="378" y="276" width="128" height="58" rx="18" fill="#fff" stroke="#cbd5e1" stroke-width="2.5"/>' +
        '<rect x="528" y="276" width="128" height="58" rx="18" fill="#fff" stroke="#cbd5e1" stroke-width="2.5"/></g>' +
        /* Komodin, abajur, çalar saat, oda kartı */
        '<g data-item="nightstand" class="ds-hs"><rect x="218" y="344" width="112" height="104" rx="10" fill="#a16207" stroke="#713f12" stroke-width="2.5"/>' +
        '<rect x="232" y="362" width="84" height="32" rx="5" fill="#ca8a04"/></g>' +
        '<g data-item="lamp" class="ds-hs"><polygon points="248,256 302,256 318,308 232,308" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/>' +
        '<rect x="271" y="308" width="8" height="36" fill="#475569"/></g>' +
        '<g data-item="clock" class="ds-hs"><circle cx="242" cy="328" r="18" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>' +
        '<circle cx="242" cy="328" r="13" fill="#fff"/><line x1="242" y1="328" x2="242" y2="320" stroke="#0f172a" stroke-width="2.5"/>' +
        '<line x1="242" y1="328" x2="250" y2="330" stroke="#0f172a" stroke-width="2"/></g>' +
        '<g data-item="keycard" class="ds-hs"><rect x="294" y="334" width="32" height="18" rx="3" fill="#6366f1" stroke="#fff" stroke-width="1.5"/>' +
        '<rect x="299" y="339" width="10" height="6" rx="1" fill="#fde047"/></g>' +
        /* TV */
        '<g data-item="tv" class="ds-hs"><rect x="752" y="114" width="186" height="118" rx="8" fill="#0f172a" stroke="#475569" stroke-width="4"/>' +
        '<rect x="764" y="126" width="162" height="94" rx="3" fill="#1e293b"/>' +
        '<circle cx="845" cy="173" r="22" fill="#38bdf8" opacity=".45"/></g>' +
        /* Tekli koltuk */
        '<g data-item="armchair" class="ds-hs"><rect x="752" y="294" width="150" height="110" rx="26" fill="#e11d48" stroke="#9f1239" stroke-width="3"/>' +
        '<rect x="740" y="346" width="174" height="58" rx="16" fill="#be123c"/></g>' +
        /* Açık valiz */
        '<g data-item="suitcase" class="ds-hs"><rect x="712" y="424" width="184" height="92" rx="12" fill="#4f46e5" stroke="#312e81" stroke-width="3"/>' +
        '<rect x="726" y="438" width="156" height="64" rx="8" fill="#e0e7ff"/>' +
        '<rect x="742" y="454" width="60" height="32" rx="5" fill="#f59e0b"/><rect x="812" y="454" width="54" height="32" rx="5" fill="#22c55e"/></g>' +
        /* Temiz havlular */
        '<g data-item="towels" class="ds-hs"><rect x="114" y="458" width="128" height="24" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="122" y="438" width="112" height="22" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="108" y="482" width="140" height="14" rx="4" fill="#92400e"/></g>'
    },

    /* ===================== 5) DOKTOR MUAYENEHANESİ (DOCTOR) ===================== */
    {
      id: "doktor",
      ad: "Doktor Odası",
      en: "Doctor's Consultation Room",
      sv: "A2–B2",
      ipucu: "Sağlık ve eczane görüşmelerinde en sık gereken muayene eşyalarını görerek öğren.",
      betimleIpucu: "Hasta ve doktor nerede oturur? · Masada hangi tıbbi aletler duruyor?",
      nesneler: [
        { id: "sink", en: "sink & soap", ipa: "/sɪŋk/", tr: "lavabo ve sabun", cumle: "The doctor washed her hands at the sink.", ipucu: "Clean hands before examination.", x: 9, y: 51 },
        { id: "exambed", en: "examination bed", ipa: "/ɪɡˌzæm.ɪˈneɪ.ʃən bɛd/", tr: "muayene yatağı", cumle: "Please lie down on the examination bed.", ipucu: "Covered with clean white paper.", x: 28, y: 56 },
        { id: "cabinet", en: "medicine cabinet", ipa: "/ˈmɛd.ɪ.sən ˈkæb.ɪ.nət/", tr: "ilaç dolabı", cumle: "The prescription pads are in the medicine cabinet.", ipucu: "White wall cabinet with a green cross.", x: 84, y: 28 },
        { id: "firstaid", en: "first-aid kit", ipa: "/ˌfɜːrst ˈeɪd kɪt/", tr: "ilk yardım çantası", cumle: "Always keep a first-aid kit handy.", ipucu: "Red-and-white box with bandages inside.", x: 85, y: 50 },
        { id: "stethoscope", en: "stethoscope", ipa: "/ˈstɛθ.ə.skoʊp/", tr: "stetoskop", cumle: "The doctor listened to my heartbeat with a stethoscope.", ipucu: "Used to listen to heart and lungs.", x: 54, y: 53 },
        { id: "clipboard", en: "clipboard / chart", ipa: "/ˈklɪp.bɔːrd/", tr: "hasta dosyası / altlık", cumle: "She checked my allergy notes on the clipboard.", ipucu: "Holds patient notes and forms.", x: 64, y: 51 },
        { id: "bp", en: "blood pressure cuff", ipa: "/ˈblʌd ˌprɛʃ.ər kʌf/", tr: "tansiyon aleti", cumle: "Let me check your blood pressure first.", ipucu: "Wraps around your arm to measure pressure.", x: 46, y: 54 },
        { id: "thermometer", en: "thermometer", ipa: "/θərˈmɑː.mɪ.tər/", tr: "derece / termometre", cumle: "The thermometer shows a mild fever.", ipucu: "Measures body temperature.", x: 59, y: 58 },
        { id: "laptop", en: "doctor's laptop", ipa: "/ˈlæp.tɑːp/", tr: "bilgisayar", cumle: "He entered the prescription on his laptop.", ipucu: "Used to record medical history.", x: 70, y: 45 },
        { id: "chair", en: "patient chair", ipa: "/tʃɛr/", tr: "hasta koltuğu", cumle: "Hello, please have a seat on this chair.", ipucu: "Seat in front of the desk.", x: 55, y: 78 },
        { id: "water", en: "water bottle", ipa: "/ˈwɔː.tər ˈbɑː.təl/", tr: "su şişesi", cumle: "Remember to drink plenty of water today.", ipucu: "Clear bottle on the doctor's desk.", x: 40, y: 46 }
      ],
      svg:
        '<rect width="1000" height="445" fill="#ecfeff"/>' +
        '<rect y="445" width="1000" height="155" fill="#cbd5e1"/>' +
        /* Pencere */
        '<rect x="440" y="54" width="230" height="162" rx="10" fill="#bae6fd" stroke="#0e7490" stroke-width="6"/>' +
        '<line x1="555" y1="54" x2="555" y2="216" stroke="#0e7490" stroke-width="4"/>' +
        /* Lavabo */
        '<g data-item="sink" class="ds-hs"><rect x="34" y="294" width="104" height="24" rx="8" fill="#fff" stroke="#64748b" stroke-width="2.5"/>' +
        '<rect x="58" y="318" width="56" height="92" rx="6" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>' +
        '<path d="M86 294 V254 Q86 242 100 242" fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="44" y="266" width="18" height="28" rx="4" fill="#06b6d4"/></g>' +
        /* Muayene yatağı */
        '<g data-item="exambed" class="ds-hs"><rect x="152" y="316" width="256" height="48" rx="10" fill="#0891b2" stroke="#155e75" stroke-width="2.5"/>' +
        '<rect x="156" y="308" width="248" height="18" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="164" y="290" width="56" height="22" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="174" y="364" width="14" height="86" fill="#475569"/><rect x="372" y="364" width="14" height="86" fill="#475569"/></g>' +
        /* İlaç dolabı */
        '<g data-item="cabinet" class="ds-hs"><rect x="756" y="88" width="166" height="162" rx="12" fill="#fff" stroke="#0f766e" stroke-width="4"/>' +
        '<line x1="839" y1="88" x2="839" y2="250" stroke="#cbd5e1" stroke-width="3"/>' +
        '<rect x="790" y="148" width="18" height="48" rx="3" fill="#10b981"/><rect x="775" y="163" width="48" height="18" rx="3" fill="#10b981"/></g>' +
        /* İlk yardım çantası */
        '<rect x="748" y="316" width="182" height="12" rx="4" fill="#475569"/>' +
        '<g data-item="firstaid" class="ds-hs"><rect x="784" y="264" width="110" height="54" rx="10" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>' +
        '<rect x="820" y="250" width="38" height="14" rx="6" fill="none" stroke="#991b1b" stroke-width="4"/>' +
        '<rect x="833" y="274" width="12" height="34" rx="2" fill="#fff"/><rect x="822" y="285" width="34" height="12" rx="2" fill="#fff"/></g>' +
        /* Doktor masası */
        '<rect x="378" y="340" width="368" height="22" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/>' +
        '<rect x="396" y="362" width="16" height="114" fill="#64748b"/><rect x="712" y="362" width="16" height="114" fill="#64748b"/>' +
        /* Su şişesi */
        '<g data-item="water" class="ds-hs"><rect x="394" y="282" width="28" height="58" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>' +
        '<rect x="401" y="272" width="14" height="12" rx="3" fill="#0369a1"/></g>' +
        /* Tansiyon aleti */
        '<g data-item="bp" class="ds-hs"><rect x="444" y="310" width="44" height="30" rx="8" fill="#334155"/>' +
        '<circle cx="466" cy="325" r="9" fill="#fff"/><line x1="466" y1="325" x2="472" y2="320" stroke="#ef4444" stroke-width="2"/></g>' +
        /* Stetoskop */
        '<g data-item="stethoscope" class="ds-hs"><path d="M518 298 Q518 334 544 334 Q570 334 570 298" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="544" cy="336" r="10" fill="#94a3b8" stroke="#1e293b" stroke-width="2.5"/></g>' +
        /* Termometre */
        '<g data-item="thermometer" class="ds-hs"><rect x="576" y="330" width="44" height="12" rx="6" fill="#fff" stroke="#0ea5e9" stroke-width="2"/>' +
        '<rect x="582" y="334" width="14" height="4" rx="2" fill="#ef4444"/></g>' +
        /* Hasta dosyası (clipboard) */
        '<g data-item="clipboard" class="ds-hs"><rect x="616" y="294" width="48" height="46" rx="5" fill="#b45309" stroke="#78350f" stroke-width="2"/>' +
        '<rect x="622" y="302" width="36" height="32" rx="2" fill="#fff"/><rect x="630" y="288" width="20" height="8" rx="3" fill="#475569"/></g>' +
        /* Laptop */
        '<g data-item="laptop" class="ds-hs"><rect x="668" y="268" width="84" height="62" rx="6" fill="#1e293b"/><rect x="676" y="276" width="68" height="46" rx="2" fill="#38bdf8"/>' +
        '<polygon points="656,330 764,330 756,340 664,340" fill="#64748b"/></g>' +
        /* Hasta koltuğu */
        '<g data-item="chair" class="ds-hs"><rect x="498" y="394" width="108" height="86" rx="22" fill="#0d9488" stroke="#115e59" stroke-width="3"/>' +
        '<rect x="488" y="468" width="128" height="22" rx="9" fill="#0f766e"/>' +
        '<rect x="504" y="490" width="12" height="58" fill="#334155"/><rect x="588" y="490" width="12" height="58" fill="#334155"/></g>'
    },

    /* ===================== 6) KAFE (CAFÉ) ===================== */
    {
      id: "kafe",
      ad: "Kafe",
      en: "Neighborhood Café",
      sv: "A1–B1",
      ipucu: "Sipariş verme, fiyat sorma ve günlük sohbet ortamındaki tüm kafe eşyalarına dokun.",
      betimleIpucu: "Kafede ne sipariş edilebilir? · Masada neler var? · Atmosfer sıcak mı?",
      nesneler: [
        { id: "chalkboard", en: "menu board", ipa: "/ˈmɛn.juː bɔːrd/", tr: "menü tahtası", cumle: "The daily specials are written on the menu board.", ipucu: "Dark board behind the counter.", x: 42, y: 24 },
        { id: "lamp", en: "pendant lamp", ipa: "/ˈpɛn.dənt læmp/", tr: "sarkıt lamba", cumle: "The pendant lamp gives the café a warm glow.", ipucu: "Hangs from the ceiling over the table.", x: 64, y: 17 },
        { id: "espresso", en: "espresso machine", ipa: "/ɛˈsprɛs.oʊ məˈʃiːn/", tr: "espresso makinesi", cumle: "The barista is steaming milk on the espresso machine.", ipucu: "Shiny silver machine that brews coffee.", x: 25, y: 42 },
        { id: "pastry", en: "pastry display case", ipa: "/ˈpeɪ.stri keɪs/", tr: "tatlı / hamur işi vitrini", cumle: "Look at the fresh cakes in the pastry case!", ipucu: "Glass case displaying croissants and cakes.", x: 56, y: 44 },
        { id: "register", en: "cash register", ipa: "/ˈkæʃ ˌrɛdʒ.ɪ.stər/", tr: "kasa / pos", cumle: "You can pay by card at the cash register.", ipucu: "Where you pay for your order.", x: 74, y: 44 },
        { id: "tray", en: "waiter tray", ipa: "/treɪ/", tr: "servis tepsisi", cumle: "She carried three cups on a round tray.", ipucu: "Flat round dish for carrying drinks.", x: 86, y: 48 },
        { id: "teapot", en: "teapot", ipa: "/ˈtiː.pɑːt/", tr: "çaydanlık / demlik", cumle: "Would you like a teapot of herbal tea?", ipucu: "Pours hot tea on the round table.", x: 35, y: 69 },
        { id: "coffee", en: "coffee cup", ipa: "/ˈkɔː.fi kʌp/", tr: "kahve fincanı", cumle: "Could I have a flat white in a ceramic cup?", ipucu: "Sitting on a saucer on the foreground table.", x: 46, y: 71 },
        { id: "croissant", en: "croissant", ipa: "/krəˈsɑːnt/", tr: "kruvasan", cumle: "A warm croissant goes perfectly with coffee.", ipucu: "Golden crescent pastry on a small plate.", x: 56, y: 72 },
        { id: "plant", en: "potted plant", ipa: "/plænt/", tr: "saksı bitkisi", cumle: "There's a sunny table next to the green plant.", ipucu: "Green plant by the café window.", x: 10, y: 62 },
        { id: "table", en: "round table", ipa: "/raʊnd ˈteɪ.bəl/", tr: "yuvarlak masa", cumle: "Let's grab that round table near the door.", ipucu: "Small wooden table in the foreground.", x: 46, y: 79 }
      ],
      svg:
        '<rect width="1000" height="445" fill="#fdf2e9"/>' +
        '<rect y="445" width="1000" height="155" fill="#d4a373"/>' +
        /* Pencere */
        '<rect x="26" y="64" width="128" height="236" rx="10" fill="#bae6fd" stroke="#78350f" stroke-width="6"/>' +
        /* Menü tahtası */
        '<g data-item="chalkboard" class="ds-hs"><rect x="240" y="66" width="320" height="148" rx="12" fill="#1e293b" stroke="#92400e" stroke-width="8"/>' +
        '<path d="M276 106 H420 M276 132 H460 M276 158 H390 M276 184 H440" stroke="#fef3c7" stroke-width="6" stroke-linecap="round" opacity=".8"/>' +
        '<circle cx="506" cy="140" r="24" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="6 4"/></g>' +
        /* Sarkıt lamba */
        '<g data-item="lamp" class="ds-hs"><line x1="640" y1="0" x2="640" y2="86" stroke="#1e293b" stroke-width="4"/>' +
        '<path d="M594 128 Q640 72 686 128 Z" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>' +
        '<circle cx="640" cy="130" r="12" fill="#fef08a"/></g>' +
        /* Kafe tezgâhı */
        '<rect x="176" y="302" width="760" height="20" rx="6" fill="#78350f"/>' +
        '<rect x="186" y="322" width="740" height="136" rx="6" fill="#92400e" stroke="#451a03" stroke-width="2.5"/>' +
        /* Espresso makinesi */
        '<g data-item="espresso" class="ds-hs"><rect x="196" y="218" width="118" height="86" rx="10" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>' +
        '<rect x="210" y="246" width="90" height="44" rx="5" fill="#1e293b"/>' +
        '<rect x="228" y="274" width="22" height="16" rx="3" fill="#fff"/><rect x="262" y="274" width="22" height="16" rx="3" fill="#fff"/>' +
        '<circle cx="222" cy="232" r="5" fill="#ef4444"/><circle cx="242" cy="232" r="5" fill="#22c55e"/></g>' +
        /* Tatlı vitrini */
        '<g data-item="pastry" class="ds-hs"><rect x="448" y="218" width="218" height="86" rx="12" fill="#e0f2fe" stroke="#475569" stroke-width="3" opacity=".85"/>' +
        '<line x1="454" y1="262" x2="660" y2="262" stroke="#94a3b8" stroke-width="3"/>' +
        '<ellipse cx="496" cy="252" rx="22" ry="10" fill="#d97706"/><ellipse cx="554" cy="252" rx="22" ry="10" fill="#f59e0b"/><rect x="598" y="236" width="38" height="24" rx="6" fill="#f43f5e"/>' +
        '<ellipse cx="512" cy="292" rx="24" ry="10" fill="#b45309"/><rect x="562" y="276" width="46" height="24" rx="5" fill="#a855f7"/></g>' +
        /* Kasa */
        '<g data-item="register" class="ds-hs"><rect x="694" y="242" width="92" height="62" rx="8" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>' +
        '<rect x="708" y="254" width="48" height="18" rx="3" fill="#10b981"/>' +
        '<rect x="706" y="280" width="68" height="14" rx="3" fill="#cbd5e1"/></g>' +
        /* Servis tepsisi */
        '<g data-item="tray" class="ds-hs"><ellipse cx="860" cy="298" rx="54" ry="12" fill="#64748b" stroke="#1e293b" stroke-width="2.5"/>' +
        '<ellipse cx="860" cy="295" rx="44" ry="8" fill="#cbd5e1"/></g>' +
        /* Saksı bitkisi */
        '<g data-item="plant" class="ds-hs"><path d="M58 378 L128 378 L116 462 L70 462 Z" fill="#b45309"/>' +
        '<ellipse cx="84" cy="342" rx="20" ry="38" fill="#15803d" transform="rotate(-18 84 342)"/>' +
        '<ellipse cx="106" cy="348" rx="18" ry="34" fill="#22c55e" transform="rotate(24 106 348)"/></g>' +
        /* Yuvarlak masa */
        '<g data-item="table" class="ds-hs"><ellipse cx="460" cy="458" rx="184" ry="34" fill="#b45309" stroke="#78350f" stroke-width="3"/>' +
        '<rect x="446" y="492" width="28" height="72" fill="#451a03"/><ellipse cx="460" cy="566" rx="74" ry="12" fill="#334155"/></g>' +
        /* Çaydanlık */
        '<g data-item="teapot" class="ds-hs"><circle cx="352" cy="422" r="24" fill="#f43f5e" stroke="#9f1239" stroke-width="2.5"/>' +
        '<path d="M374 414 L394 402" stroke="#f43f5e" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M328 410 Q314 422 328 434" fill="none" stroke="#9f1239" stroke-width="5"/></g>' +
        /* Kahve fincanı */
        '<g data-item="coffee" class="ds-hs"><ellipse cx="460" cy="452" rx="34" ry="8" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<path d="M438 424 H482 L476 450 H444 Z" fill="#fff" stroke="#475569" stroke-width="2"/>' +
        '<path d="M482 430 Q494 430 494 438 Q494 446 479 446" fill="none" stroke="#475569" stroke-width="3.5"/></g>' +
        /* Kruvasan */
        '<g data-item="croissant" class="ds-hs"><ellipse cx="566" cy="450" rx="38" ry="9" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>' +
        '<path d="M538 446 Q566 416 594 446 Q566 436 538 446 Z" fill="#d97706" stroke="#92400e" stroke-width="2"/></g>'
    },

    /* ===================== 7) SÜPERMARKET (SUPERMARKET) ===================== */
    {
      id: "supermarket",
      ad: "Süpermarket",
      en: "Supermarket Aisle",
      sv: "A1–B1",
      ipucu: "Alışveriş, fiyat sorma ve kasa diyaloglarında en sık geçen market nesnelerine dokun.",
      betimleIpucu: "Müşteri sepetine neler koymuş olabilir? · Kasada ne sorulur?",
      nesneler: [
        { id: "aisle", en: "grocery shelves", ipa: "/ʃɛlvz/", tr: "market rafları", cumle: "Pasta is on the top shelf in Aisle 4.", ipucu: "Rows stocked with packaged groceries.", x: 25, y: 34 },
        { id: "produce", en: "fresh produce", ipa: "/ˈproʊ.duːs/", tr: "taze meyve-sebze", cumle: "Let's pick up some fresh produce first.", ipucu: "Crates of colorful fruits and vegetables.", x: 64, y: 36 },
        { id: "scale", en: "weighing scale", ipa: "/skeɪl/", tr: "terazi / tartı", cumle: "Weigh the tomatoes on the scale and print a label.", ipucu: "Measures weight in kilograms.", x: 65, y: 18 },
        { id: "milk", en: "milk carton", ipa: "/mɪlk ˈkɑːr.tən/", tr: "süt kutusu", cumle: "Check the expiration date on the milk carton.", ipucu: "Dairy drink on the cool shelf.", x: 14, y: 40 },
        { id: "bread", en: "loaf of bread", ipa: "/loʊf əv brɛd/", tr: "somun ekmek", cumle: "Could you grab a fresh loaf of bread?", ipucu: "Baked golden loaf from the bakery.", x: 40, y: 44 },
        { id: "cart", en: "shopping cart", ipa: "/ˈʃɑː.pɪŋ kɑːrt/", tr: "alışveriş arabası", cumle: "Push the shopping cart slowly near the corner.", ipucu: "Wheeled metal cart for groceries.", x: 32, y: 74 },
        { id: "basket", en: "shopping basket", ipa: "/ˈbæs.kɪt/", tr: "el sepeti", cumle: "I only need a few items, so I'll take a basket.", ipucu: "Handheld basket for quick shopping.", x: 56, y: 76 },
        { id: "checkout", en: "checkout counter", ipa: "/ˈtʃɛk.aʊt/", tr: "kasa bandı", cumle: "Put your items on the checkout conveyor belt.", ipucu: "Where groceries are scanned and paid.", x: 84, y: 66 },
        { id: "receipt", en: "receipt", ipa: "/rɪˈsiːt/", tr: "fiş / makbuz", cumle: "Would you like your receipt in the bag?", ipucu: "Paper proof of payment (silent 'p'!).", x: 88, y: 50 }
      ],
      svg:
        '<rect width="1000" height="430" fill="#f8fafc"/>' +
        '<rect y="430" width="1000" height="170" fill="#e2e8f0"/>' +
        /* Raflar */
        '<g data-item="aisle" class="ds-hs"><rect x="40" y="76" width="420" height="270" rx="10" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/>' +
        '<rect x="52" y="148" width="396" height="12" fill="#64748b"/><rect x="52" y="226" width="396" height="12" fill="#64748b"/><rect x="52" y="302" width="396" height="12" fill="#64748b"/>' +
        '<rect x="74" y="102" width="38" height="46" rx="5" fill="#ef4444"/><rect x="122" y="108" width="34" height="40" rx="5" fill="#f59e0b"/><rect x="172" y="98" width="44" height="50" rx="5" fill="#10b981"/>' +
        '<rect x="234" y="104" width="40" height="44" rx="5" fill="#3b82f6"/><rect x="292" y="100" width="48" height="48" rx="5" fill="#8b5cf6"/><rect x="356" y="106" width="42" height="42" rx="5" fill="#ec4899"/></g>' +
        /* Süt kutusu */
        '<g data-item="milk" class="ds-hs"><rect x="116" y="182" width="42" height="44" rx="4" fill="#fff" stroke="#2563eb" stroke-width="2.5"/>' +
        '<polygon points="116,182 137,166 158,182" fill="#3b82f6"/><rect x="124" y="196" width="26" height="14" rx="2" fill="#93c5fd"/></g>' +
        /* Ekmek */
        '<g data-item="bread" class="ds-hs"><rect x="354" y="256" width="84" height="44" rx="20" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>' +
        '<path d="M372 266 L384 282 M394 266 L406 282 M414 266 L426 282" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/></g>' +
        /* Taze meyve-sebze */
        '<g data-item="produce" class="ds-hs"><rect x="506" y="176" width="248" height="174" rx="10" fill="#a16207" stroke="#78350f" stroke-width="3"/>' +
        '<circle cx="546" cy="216" r="18" fill="#ef4444"/><circle cx="580" cy="218" r="18" fill="#dc2626"/><circle cx="622" cy="216" r="18" fill="#22c55e"/><circle cx="658" cy="216" r="18" fill="#16a34a"/>' +
        '<circle cx="704" cy="216" r="18" fill="#f97316"/><ellipse cx="566" cy="284" rx="26" ry="14" fill="#facc15"/><ellipse cx="636" cy="284" rx="26" ry="14" fill="#a855f7"/><ellipse cx="702" cy="284" rx="24" ry="14" fill="#22c55e"/></g>' +
        /* Terazi */
        '<g data-item="scale" class="ds-hs"><line x1="646" y1="42" x2="646" y2="96" stroke="#475569" stroke-width="4"/>' +
        '<circle cx="646" cy="108" r="24" fill="#fff" stroke="#0f172a" stroke-width="3"/><line x1="646" y1="108" x2="658" y2="98" stroke="#ef4444" stroke-width="3"/>' +
        '<path d="M612 152 Q646 172 680 152 Z" fill="#94a3b8" stroke="#475569" stroke-width="2"/></g>' +
        /* Alışveriş arabası */
        '<g data-item="cart" class="ds-hs"><polygon points="212,380 422,380 398,478 238,478" fill="none" stroke="#475569" stroke-width="6" stroke-linejoin="round"/>' +
        '<line x1="258" y1="380" x2="270" y2="478" stroke="#64748b" stroke-width="3"/><line x1="312" y1="380" x2="316" y2="478" stroke="#64748b" stroke-width="3"/><line x1="364" y1="380" x2="356" y2="478" stroke="#64748b" stroke-width="3"/>' +
        '<line x1="224" y1="428" x2="410" y2="428" stroke="#64748b" stroke-width="3"/><path d="M188 358 L212 380" stroke="#ef4444" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="256" cy="502" r="14" fill="#1e293b"/><circle cx="384" cy="502" r="14" fill="#1e293b"/></g>' +
        /* El sepeti */
        '<g data-item="basket" class="ds-hs"><polygon points="502,424 620,424 606,496 516,496" fill="#0d9488" stroke="#115e59" stroke-width="3"/>' +
        '<path d="M524 424 Q561 384 598 424" fill="none" stroke="#1e293b" stroke-width="5"/></g>' +
        /* Kasa */
        '<g data-item="checkout" class="ds-hs"><rect x="764" y="346" width="204" height="148" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="780" y="362" width="172" height="24" rx="5" fill="#475569"/><rect x="810" y="294" width="66" height="52" rx="6" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/></g>' +
        /* Fiş */
        '<g data-item="receipt" class="ds-hs"><rect x="862" y="254" width="40" height="52" rx="3" fill="#fff" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="870" y1="268" x2="894" y2="268" stroke="#64748b" stroke-width="3"/><line x1="870" y1="280" x2="890" y2="280" stroke="#64748b" stroke-width="3"/><line x1="870" y1="292" x2="886" y2="292" stroke="#64748b" stroke-width="3"/></g>'
    },

    /* ===================== 8) SOKAK & TRAFİK (STREET) ===================== */
    {
      id: "sokak",
      ad: "Sokak & Trafik",
      en: "City Street & Traffic",
      sv: "A1–B2",
      ipucu: "Yol tarifi, ulaşım ve şehir içi günlük konuşma kelimelerini sokakta keşfet.",
      betimleIpucu: "Trafik ışığı ne renk? · Yayalar nereden geçiyor? · Hangi araçlar var?",
      nesneler: [
        { id: "light", en: "traffic light", ipa: "/ˈtræf.ɪk laɪt/", tr: "trafik ışığı", cumle: "Wait until the traffic light turns green.", ipucu: "Red, yellow, and green signal for cars.", x: 24, y: 28 },
        { id: "crosswalk", en: "crosswalk / zebra crossing", ipa: "/ˈkrɔːs.wɔːk/", tr: "yaya geçidi", cumle: "Always cross the street at the crosswalk.", ipucu: "White painted stripes on the road.", x: 46, y: 80 },
        { id: "busstop", en: "bus stop", ipa: "/ˈbʌs stɑːp/", tr: "otobüs durağı", cumle: "The bus stop is right across from the bank.", ipucu: "Sheltered place where passengers wait for the bus.", x: 58, y: 48 },
        { id: "taxi", en: "taxi / cab", ipa: "/ˈtæk.si/", tr: "taksi", cumle: "Let's hail a taxi—we're running late!", ipucu: "Yellow car for hire.", x: 76, y: 74 },
        { id: "bike", en: "bicycle", ipa: "/ˈbaɪ.sɪ.kəl/", tr: "bisiklet", cumle: "She commutes to work by bicycle every day.", ipucu: "Two-wheeled eco-friendly ride.", x: 18, y: 74 },
        { id: "stopsign", en: "stop sign", ipa: "/stɑːp saɪn/", tr: "dur tabelası", cumle: "The driver slowed down at the red stop sign.", ipucu: "Red octagonal sign on the roadside.", x: 88, y: 38 },
        { id: "lamp", en: "street lamp", ipa: "/striːt læmp/", tr: "sokak lambası", cumle: "The street lamps turn on automatically at dusk.", ipucu: "Tall pole lighting the sidewalk at night.", x: 40, y: 24 },
        { id: "mailbox", en: "mailbox / postbox", ipa: "/ˈmeɪl.bɑːks/", tr: "posta kutusu", cumle: "Drop the letter in the mailbox on the corner.", ipucu: "Red box for sending letters.", x: 82, y: 54 }
      ],
      svg:
        '<rect width="1000" height="360" fill="#bae6fd"/>' +
        /* Binalar */
        '<rect x="30" y="130" width="180" height="230" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><rect x="230" y="96" width="160" height="264" fill="#fde68a" stroke="#b45309" stroke-width="2"/>' +
        '<rect x="640" y="114" width="180" height="246" fill="#fecdd3" stroke="#be123c" stroke-width="2"/><rect x="836" y="148" width="144" height="212" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>' +
        /* Kaldırım & Yol */
        '<rect y="360" width="1000" height="62" fill="#cbd5e1"/><rect y="422" width="1000" height="178" fill="#334155"/>' +
        '<line x1="0" y1="510" x2="1000" y2="510" stroke="#facc15" stroke-width="6" stroke-dasharray="32 24"/>' +
        /* Trafik ışığı */
        '<g data-item="light" class="ds-hs"><rect x="236" y="182" width="12" height="184" fill="#334155"/>' +
        '<rect x="214" y="88" width="56" height="114" rx="12" fill="#0f172a" stroke="#475569" stroke-width="3"/>' +
        '<circle cx="242" cy="114" r="12" fill="#ef4444"/><circle cx="242" cy="145" r="12" fill="#facc15"/><circle cx="242" cy="176" r="12" fill="#22c55e"/></g>' +
        /* Sokak lambası */
        '<g data-item="lamp" class="ds-hs"><rect x="394" y="102" width="10" height="262" fill="#475569"/>' +
        '<path d="M399 102 Q430 82 448 106" fill="none" stroke="#475569" stroke-width="8"/><circle cx="448" cy="112" r="14" fill="#fef08a"/></g>' +
        /* Otobüs durağı */
        '<g data-item="busstop" class="ds-hs"><rect x="488" y="236" width="194" height="128" fill="#e0f2fe" opacity=".75" stroke="#0284c7" stroke-width="5"/>' +
        '<rect x="476" y="220" width="218" height="20" rx="6" fill="#0369a1"/><rect x="518" y="330" width="134" height="18" rx="5" fill="#92400e"/></g>' +
        /* Yaya geçidi */
        '<g data-item="crosswalk" class="ds-hs"><rect x="380" y="438" width="160" height="18" rx="3" fill="#fff"/><rect x="380" y="472" width="160" height="18" rx="3" fill="#fff"/>' +
        '<rect x="380" y="506" width="160" height="18" rx="3" fill="#fff"/><rect x="380" y="540" width="160" height="18" rx="3" fill="#fff"/></g>' +
        /* Bisiklet */
        '<g data-item="bike" class="ds-hs"><circle cx="122" cy="482" r="34" fill="none" stroke="#1e293b" stroke-width="7"/><circle cx="236" cy="482" r="34" fill="none" stroke="#1e293b" stroke-width="7"/>' +
        '<path d="M122 482 L176 432 L236 482 M176 432 L170 482 L122 482 M224 416 L236 482" fill="none" stroke="#e11d48" stroke-width="6" stroke-linecap="round"/></g>' +
        /* Taksi */
        '<g data-item="taxi" class="ds-hs"><path d="M624 468 L654 414 L816 414 L852 468 Z" fill="#facc15" stroke="#a16207" stroke-width="3"/>' +
        '<rect x="606" y="464" width="276" height="58" rx="16" fill="#eab308" stroke="#a16207" stroke-width="3"/>' +
        '<rect x="668" y="424" width="60" height="36" rx="5" fill="#bae6fd"/><rect x="742" y="424" width="64" height="36" rx="5" fill="#bae6fd"/>' +
        '<rect x="716" y="396" width="44" height="18" rx="4" fill="#1e293b"/><circle cx="668" cy="524" r="24" fill="#0f172a"/><circle cx="822" cy="524" r="24" fill="#0f172a"/></g>' +
        /* Posta kutusu */
        '<g data-item="mailbox" class="ds-hs"><rect x="798" y="290" width="50" height="72" rx="18" fill="#dc2626" stroke="#991b1b" stroke-width="3"/>' +
        '<rect x="808" y="314" width="30" height="8" rx="3" fill="#0f172a"/></g>' +
        /* Dur tabelası */
        '<g data-item="stopsign" class="ds-hs"><rect x="880" y="264" width="10" height="102" fill="#475569"/>' +
        '<polygon points="866,196 904,196 924,216 924,254 904,274 866,274 846,254 846,216" fill="#dc2626" stroke="#fff" stroke-width="4"/></g>'
    },

    /* ===================== 9) TREN İSTASYONU (TRAIN STATION) ===================== */
    {
      id: "istasyon",
      ad: "Tren İstasyonu",
      en: "Train Station Platform",
      sv: "A2–B2",
      ipucu: "Peron, bilet makinesi ve tren aktarması kalıplarını istasyon sahnesinde gör.",
      betimleIpucu: "Tren hangi peronda? · Yolcular neye bakıyor?",
      nesneler: [
        { id: "train", en: "high-speed train", ipa: "/treɪn/", tr: "hızlı tren", cumle: "The express train departs from Platform 3.", ipucu: "Sleek passenger train parked on the tracks.", x: 30, y: 50 },
        { id: "platform", en: "platform", ipa: "/ˈplæt.fɔːrm/", tr: "peron", cumle: "Mind the gap between the train and the platform.", ipucu: "Walkway where passengers board the train.", x: 52, y: 78 },
        { id: "timetable", en: "timetable / schedule", ipa: "/ˈtaɪm.teɪ.bəl/", tr: "sefer tablosu", cumle: "Check the timetable to see if there is a delay.", ipucu: "Digital board showing arrival times.", x: 64, y: 24 },
        { id: "clock", en: "station clock", ipa: "/klɑːk/", tr: "istasyon saati", cumle: "We have five minutes according to the station clock.", ipucu: "Large hanging round clock.", x: 36, y: 20 },
        { id: "ticketm", en: "ticket machine", ipa: "/ˈtɪk.ɪt məˈʃiːn/", tr: "bilet makinesi", cumle: "You can buy a return ticket at the ticket machine.", ipucu: "Self-service kiosk for buying train tickets.", x: 84, y: 54 },
        { id: "turnstile", en: "ticket gate / turnstile", ipa: "/ˈtɜːrn.staɪl/", tr: "turnike", cumle: "Scan your QR code at the ticket gate.", ipucu: "Barrier that opens when you tap your ticket.", x: 68, y: 66 },
        { id: "bench", en: "platform bench", ipa: "/bɛntʃ/", tr: "bekleme bankı", cumle: "Let's wait on the bench until the train arrives.", ipucu: "Wooden seat on the platform.", x: 46, y: 66 }
      ],
      svg:
        '<rect width="1000" height="390" fill="#e0f2fe"/><path d="M0 120 Q500 10 1000 120 L1000 0 L0 0 Z" fill="#334155"/>' +
        '<rect y="390" width="1000" height="210" fill="#94a3b8"/>' +
        /* Raylar & Tren */
        '<rect x="0" y="346" width="540" height="44" fill="#475569"/>' +
        '<g data-item="train" class="ds-hs"><path d="M24 218 L430 218 Q496 218 522 292 L522 356 L24 356 Z" fill="#fff" stroke="#1e3a8a" stroke-width="4"/>' +
        '<rect x="24" y="312" width="494" height="20" fill="#2563eb"/>' +
        '<rect x="64" y="246" width="84" height="48" rx="8" fill="#38bdf8"/><rect x="172" y="246" width="84" height="48" rx="8" fill="#38bdf8"/><rect x="280" y="246" width="84" height="48" rx="8" fill="#38bdf8"/>' +
        '<path d="M396 244 L452 244 Q482 260 492 292 L396 292 Z" fill="#0f172a"/></g>' +
        /* Peron sarı güvenlik çizgisi */
        '<g data-item="platform" class="ds-hs"><rect x="0" y="408" width="1000" height="16" fill="#facc15"/><rect x="0" y="424" width="1000" height="176" fill="#cbd5e1"/></g>' +
        /* Saat */
        '<g data-item="clock" class="ds-hs"><line x1="360" y1="60" x2="360" y2="96" stroke="#1e293b" stroke-width="6"/>' +
        '<circle cx="360" cy="134" r="40" fill="#fff" stroke="#1e293b" stroke-width="5"/><line x1="360" y1="134" x2="360" y2="108" stroke="#1e293b" stroke-width="4"/><line x1="360" y1="134" x2="384" y2="134" stroke="#ef4444" stroke-width="3"/></g>' +
        /* Sefer tablosu */
        '<g data-item="timetable" class="ds-hs"><rect x="524" y="96" width="234" height="114" rx="10" fill="#0f172a" stroke="#334155" stroke-width="5"/>' +
        '<rect x="542" y="116" width="144" height="12" rx="3" fill="#facc15"/><rect x="542" y="142" width="196" height="10" rx="3" fill="#38bdf8"/><rect x="542" y="166" width="176" height="10" rx="3" fill="#22c55e"/><rect x="542" y="188" width="154" height="10" rx="3" fill="#e2e8f0"/></g>' +
        /* Bank */
        '<g data-item="bench" class="ds-hs"><rect x="372" y="368" width="184" height="24" rx="6" fill="#b45309"/><rect x="372" y="396" width="184" height="20" rx="6" fill="#92400e"/>' +
        '<rect x="390" y="416" width="12" height="36" fill="#334155"/><rect x="528" y="416" width="12" height="36" fill="#334155"/></g>' +
        /* Turnike */
        '<g data-item="turnstile" class="ds-hs"><rect x="614" y="346" width="38" height="108" rx="8" fill="#475569"/><rect x="708" y="346" width="38" height="108" rx="8" fill="#475569"/>' +
        '<rect x="652" y="376" width="56" height="26" rx="4" fill="#ef4444" opacity=".8"/><circle cx="633" cy="364" r="7" fill="#22c55e"/></g>' +
        /* Bilet makinesi */
        '<g data-item="ticketm" class="ds-hs"><rect x="782" y="230" width="128" height="214" rx="12" fill="#2563eb" stroke="#1e3a8a" stroke-width="3"/>' +
        '<rect x="798" y="256" width="96" height="72" rx="6" fill="#bae6fd"/><rect x="814" y="348" width="64" height="20" rx="4" fill="#0f172a"/><rect x="822" y="392" width="48" height="28" rx="4" fill="#1e293b"/></g>'
    },

    /* ===================== 10) SPOR SALONU (GYM) ===================== */
    {
      id: "spor",
      ad: "Spor Salonu",
      en: "Fitness Gym",
      sv: "A2–B1",
      ipucu: "Sağlıklı yaşam, rutin ve spor sohbetlerinde geçen ekipmanları görerek öğren.",
      betimleIpucu: "Salonda hangi egzersizler yapılabilir? · Hangi aletler var?",
      nesneler: [
        { id: "treadmill", en: "treadmill", ipa: "/ˈtrɛd.mɪl/", tr: "koşu bandı", cumle: "I warm up on the treadmill for ten minutes.", ipucu: "Machine for walking or running indoors.", x: 24, y: 56 },
        { id: "bike", en: "exercise bike", ipa: "/ˈɛk.sər.saɪz baɪk/", tr: "kondisyon bisikleti", cumle: "She cycled 15 kilometers on the exercise bike.", ipucu: "Stationary bicycle for cardio.", x: 48, y: 56 },
        { id: "dumbbells", en: "dumbbells / weights", ipa: "/ˈdʌm.bɛlz/", tr: "dambıllar / ağırlıklar", cumle: "Don't forget to put the dumbbells back on the rack.", ipucu: "Handheld weights for strength training.", x: 68, y: 74 },
        { id: "mat", en: "yoga mat", ipa: "/ˈjoʊ.ɡə mæt/", tr: "egzersiz / yoga matı", cumle: "Stretch on the yoga mat after your workout.", ipucu: "Soft purple mat on the floor.", x: 34, y: 84 },
        { id: "locker", en: "gym locker", ipa: "/ˈlɑː.kər/", tr: "soyunma dolabı", cumle: "Lock your bag inside the gym locker.", ipucu: "Tall metal cabinets on the right.", x: 88, y: 46 },
        { id: "bottle", en: "water bottle", ipa: "/ˈwɔː.tər ˈbɑː.təl/", tr: "su matarası", cumle: "Stay hydrated—keep your water bottle nearby.", ipucu: "Blue bottle on the bench.", x: 64, y: 56 },
        { id: "towel", en: "gym towel", ipa: "/taʊ.əl/", tr: "spor havlusu", cumle: "Always bring a clean towel to the gym.", ipucu: "Folded towel for wiping sweat.", x: 74, y: 58 }
      ],
      svg:
        '<rect width="1000" height="430" fill="#f1f5f9"/><rect y="430" width="1000" height="170" fill="#334155"/>' +
        /* Ayna duvar */
        '<rect x="40" y="64" width="680" height="270" rx="8" fill="#dbeafe" stroke="#64748b" stroke-width="6"/>' +
        '<line x1="120" y1="84" x2="210" y2="314" stroke="#fff" stroke-width="10" opacity=".45"/><line x1="390" y1="84" x2="480" y2="314" stroke="#fff" stroke-width="10" opacity=".45"/>' +
        /* Koşu bandı */
        '<g data-item="treadmill" class="ds-hs"><rect x="112" y="388" width="234" height="24" rx="10" fill="#0f172a"/><line x1="146" y1="388" x2="128" y2="236" stroke="#475569" stroke-width="12" stroke-linecap="round"/>' +
        '<rect x="92" y="210" width="96" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/></g>' +
        /* Kondisyon bisikleti */
        '<g data-item="bike" class="ds-hs"><ellipse cx="476" cy="398" rx="68" ry="12" fill="#0f172a"/><circle cx="436" cy="356" r="34" fill="#64748b" stroke="#1e293b" stroke-width="6"/>' +
        '<path d="M436 356 L478 286 L520 356 M478 286 L464 246 M514 270 L534 396" fill="none" stroke="#10b981" stroke-width="9" stroke-linecap="round"/>' +
        '<rect x="444" y="242" width="44" height="12" rx="6" fill="#0f172a"/></g>' +
        /* Yoga matı */
        '<g data-item="mat" class="ds-hs"><polygon points="184,484 484,484 522,542 146,542" fill="#8b5cf6" stroke="#5b21b6" stroke-width="3"/></g>' +
        /* Dambıllar */
        '<g data-item="dumbbells" class="ds-hs"><rect x="614" y="458" width="124" height="14" rx="5" fill="#94a3b8"/>' +
        '<rect x="606" y="438" width="22" height="54" rx="6" fill="#0f172a"/><rect x="724" y="438" width="22" height="54" rx="6" fill="#0f172a"/></g>' +
        /* Matara & Havlu */
        '<g data-item="bottle" class="ds-hs"><rect x="626" y="310" width="32" height="66" rx="10" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.5"/><rect x="634" y="298" width="16" height="14" rx="4" fill="#1e293b"/></g>' +
        '<g data-item="towel" class="ds-hs"><rect x="692" y="346" width="84" height="30" rx="10" fill="#f43f5e" stroke="#9f1239" stroke-width="2.5"/></g>' +
        /* Soyunma dolapları */
        '<g data-item="locker" class="ds-hs"><rect x="794" y="102" width="174" height="332" rx="10" fill="#0f766e" stroke="#115e59" stroke-width="3"/>' +
        '<line x1="881" y1="106" x2="881" y2="430" stroke="#115e59" stroke-width="3"/>' +
        '<rect x="814" y="128" width="46" height="8" rx="3" fill="#99f6e4"/><rect x="902" y="128" width="46" height="8" rx="3" fill="#99f6e4"/></g>'
    },

    /* ===================== 11) ECZANE (PHARMACY) ===================== */
    {
      id: "eczane",
      ad: "Eczane",
      en: "Neighborhood Pharmacy",
      sv: "A2–B2",
      ipucu: "Reçete, ilaç kullanımı ve alerji soruları için eczanedeki nesnelere dokun.",
      betimleIpucu: "Eczacı hastaya ne açıklıyor olabilir? · Raflarda hangi ürünler var?",
      nesneler: [
        { id: "cross", en: "pharmacy cross", ipa: "/ˈfɑːr.mə.si/", tr: "eczane işareti", cumle: "Look for the glowing green cross on the corner.", ipucu: "Green symbol showing a pharmacy.", x: 16, y: 24 },
        { id: "vitamins", en: "vitamins & supplements", ipa: "/ˈvaɪ.tə.mɪnz/", tr: "vitaminler", cumle: "Do you recommend any vitamin D supplements?", ipucu: "Bottles arranged on the back wall.", x: 48, y: 30 },
        { id: "prescription", en: "prescription", ipa: "/prɪˈskrɪp.ʃən/", tr: "reçete", cumle: "I'd like to fill this prescription, please.", ipucu: "Doctor's note resting on the counter.", x: 34, y: 58 },
        { id: "pills", en: "medicine box / pills", ipa: "/ˈmɛd.ɪ.sən bɑːks/", tr: "ilaç kutusu / haplar", cumle: "Take one tablet twice a day after meals.", ipucu: "Box of painkillers or antibiotics.", x: 48, y: 58 },
        { id: "syrup", en: "cough syrup", ipa: "/kɔːf ˈsɪr.əp/", tr: "öksürük şurubu", cumle: "Could I get a sugar-free cough syrup?", ipucu: "Dark bottle with measuring spoon.", x: 60, y: 56 },
        { id: "bandages", en: "bandages / plasters", ipa: "/ˈbæn.dɪdʒ.ɪz/", tr: "yara bandı / sargı", cumle: "I need waterproof bandages for a small cut.", ipucu: "Box with small adhesive strips.", x: 74, y: 58 },
        { id: "counter", en: "pharmacy counter", ipa: "/ˈkaʊn.tər/", tr: "eczane tezgâhı", cumle: "Ask the pharmacist at the counter about side effects.", ipucu: "Clean white desk where orders are handed over.", x: 52, y: 74 }
      ],
      svg:
        '<rect width="1000" height="440" fill="#f0fdf4"/><rect y="440" width="1000" height="160" fill="#dcfce7"/>' +
        /* Yeşil haç */
        '<g data-item="cross" class="ds-hs"><circle cx="160" cy="144" r="66" fill="#fff" stroke="#10b981" stroke-width="6"/>' +
        '<rect x="142" y="102" width="36" height="84" rx="6" fill="#10b981"/><rect x="118" y="126" width="84" height="36" rx="6" fill="#10b981"/></g>' +
        /* Vitamin rafları */
        '<g data-item="vitamins" class="ds-hs"><rect x="290" y="74" width="440" height="196" rx="10" fill="#fff" stroke="#86efac" stroke-width="4"/>' +
        '<rect x="306" y="164" width="408" height="10" fill="#cbd5e1"/><rect x="326" y="114" width="34" height="50" rx="8" fill="#f59e0b"/><rect x="378" y="114" width="34" height="50" rx="8" fill="#10b981"/>' +
        '<rect x="430" y="114" width="34" height="50" rx="8" fill="#3b82f6"/><rect x="482" y="114" width="34" height="50" rx="8" fill="#ec4899"/><rect x="534" y="114" width="34" height="50" rx="8" fill="#8b5cf6"/>' +
        '<rect x="340" y="196" width="54" height="52" rx="6" fill="#06b6d4"/><rect x="412" y="196" width="54" height="52" rx="6" fill="#22c55e"/><rect x="484" y="196" width="54" height="52" rx="6" fill="#f97316"/></g>' +
        /* Tezgâh */
        '<g data-item="counter" class="ds-hs"><rect x="160" y="346" width="700" height="154" rx="12" fill="#fff" stroke="#10b981" stroke-width="4"/>' +
        '<rect x="148" y="332" width="724" height="24" rx="8" fill="#059669"/></g>' +
        /* Reçete */
        '<g data-item="prescription" class="ds-hs"><rect x="304" y="304" width="74" height="44" rx="4" fill="#fff" stroke="#475569" stroke-width="2"/>' +
        '<line x1="316" y1="318" x2="366" y2="318" stroke="#0284c7" stroke-width="3"/><line x1="316" y1="330" x2="354" y2="330" stroke="#94a3b8" stroke-width="3"/></g>' +
        /* İlaç kutusu */
        '<g data-item="pills" class="ds-hs"><rect x="436" y="294" width="84" height="46" rx="6" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2.5"/>' +
        '<rect x="448" y="306" width="36" height="18" rx="9" fill="#fff"/></g>' +
        /* Şurup */
        '<g data-item="syrup" class="ds-hs"><rect x="576" y="274" width="42" height="66" rx="8" fill="#92400e" stroke="#451a03" stroke-width="2.5"/>' +
        '<rect x="586" y="260" width="22" height="16" rx="3" fill="#fff"/><rect x="582" y="296" width="30" height="24" rx="3" fill="#fef3c7"/></g>' +
        /* Yara bandı */
        '<g data-item="bandages" class="ds-hs"><rect x="694" y="298" width="90" height="42" rx="6" fill="#f43f5e" stroke="#9f1239" stroke-width="2.5"/>' +
        '<rect x="712" y="310" width="54" height="18" rx="9" fill="#fed7aa" stroke="#fff" stroke-width="2"/></g>'
    },

    /* ===================== 12) TOPLANTI ODASI (MEETING ROOM) ===================== */
    {
      id: "toplanti",
      ad: "Toplantı Odası",
      en: "Conference & Meeting Room",
      sv: "B1–C1",
      ipucu: "İş İngilizcesi, sunum ve müzakere ortamındaki tüm kurumsal terimleri görerek öğren.",
      betimleIpucu: "Sunumda grafik yükseliyor mu? · Masada kimler oturuyor olabilir?",
      nesneler: [
        { id: "screen", en: "projector screen", ipa: "/prəˈdʒɛk.tər skriːn/", tr: "projeksiyon perdesi", cumle: "Let's look at the Q3 sales chart on the screen.", ipucu: "Displays slides and bar charts.", x: 50, y: 26 },
        { id: "table", en: "conference table", ipa: "/ˈkɑːn.fər.əns ˈteɪ.bəl/", tr: "toplantı masası", cumle: "Everyone gathered around the conference table.", ipucu: "Large oval desk in the center.", x: 50, y: 68 },
        { id: "speaker", en: "speakerphone", ipa: "/ˈspiː.kər.foʊn/", tr: "konferans hoparlörü", cumle: "Can the remote team hear us on the speakerphone?", ipucu: "Device in the middle of the table for calls.", x: 50, y: 64 },
        { id: "laptop", en: "presentation laptop", ipa: "/ˈlæp.tɑːp/", tr: "sunum bilgisayarı", cumle: "Connect your laptop to the HDMI cable.", ipucu: "Open computer on the left of the table.", x: 30, y: 62 },
        { id: "agenda", en: "meeting agenda", ipa: "/əˈdʒɛn.də/", tr: "toplantı gündemi", cumle: "Let's stick to the agenda so we finish on time.", ipucu: "Printed checklist document on the desk.", x: 68, y: 62 },
        { id: "carafe", en: "coffee carafe", ipa: "/kəˈræf/", tr: "kahve termosu", cumle: "Help yourself to coffee from the carafe.", ipucu: "Keeps coffee hot during long meetings.", x: 84, y: 54 },
        { id: "camera", en: "video camera", ipa: "/ˈkæm.rə/", tr: "toplantı kamerası", cumle: "You're on mute—and your camera is off!", ipucu: "Small lens mounted above the screen.", x: 50, y: 10 }
      ],
      svg:
        '<rect width="1000" height="420" fill="#eef2ff"/><rect y="420" width="1000" height="180" fill="#cbd5e1"/>' +
        /* Kamera */
        '<g data-item="camera" class="ds-hs"><rect x="464" y="42" width="72" height="26" rx="8" fill="#1e293b"/><circle cx="500" cy="55" r="7" fill="#38bdf8"/></g>' +
        /* Projeksiyon perdesi */
        '<g data-item="screen" class="ds-hs"><rect x="240" y="76" width="520" height="224" rx="10" fill="#fff" stroke="#334155" stroke-width="6"/>' +
        '<rect x="304" y="216" width="44" height="58" rx="4" fill="#6366f1"/><rect x="378" y="180" width="44" height="94" rx="4" fill="#4f46e5"/>' +
        '<rect x="452" y="148" width="44" height="126" rx="4" fill="#0ea5e9"/><rect x="526" y="114" width="44" height="160" rx="4" fill="#10b981"/>' +
        '<path d="M326 202 L400 166 L474 134 L548 102" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="610" y="128" width="114" height="14" rx="4" fill="#cbd5e1"/><rect x="610" y="156" width="90" height="12" rx="4" fill="#e2e8f0"/></g>' +
        /* Toplantı masası */
        '<g data-item="table" class="ds-hs"><ellipse cx="500" cy="436" rx="344" ry="86" fill="#78350f" stroke="#451a03" stroke-width="4"/>' +
        '<ellipse cx="500" cy="428" rx="328" ry="74" fill="#92400e"/></g>' +
        /* Hoparlör */
        '<g data-item="speaker" class="ds-hs"><polygon points="500,394 534,424 500,454 466,424" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/><circle cx="500" cy="424" r="9" fill="#22c55e"/></g>' +
        /* Laptop */
        '<g data-item="laptop" class="ds-hs"><rect x="260" y="366" width="94" height="56" rx="6" fill="#1e293b"/><rect x="268" y="374" width="78" height="40" rx="2" fill="#38bdf8"/>' +
        '<polygon points="248,422 366,422 356,434 258,434" fill="#64748b"/></g>' +
        /* Gündem */
        '<g data-item="agenda" class="ds-hs"><rect x="642" y="390" width="72" height="52" rx="4" fill="#fff" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="654" y1="404" x2="702" y2="404" stroke="#4f46e5" stroke-width="3"/><line x1="654" y1="416" x2="696" y2="416" stroke="#94a3b8" stroke-width="3"/><line x1="654" y1="428" x2="688" y2="428" stroke="#94a3b8" stroke-width="3"/></g>' +
        /* Kahve termosu */
        '<g data-item="carafe" class="ds-hs"><rect x="814" y="308" width="52" height="84" rx="12" fill="#475569" stroke="#1e293b" stroke-width="3"/>' +
        '<path d="M866 326 Q886 330 886 354 Q886 374 866 374" fill="none" stroke="#1e293b" stroke-width="6"/></g>'
    }
  ];

  /* ===================== HAREKETLİ FİİLLER & PHRASAL VERBS (ANIMASYONLU SVG) ===================== */
  var EYLEMLER = [
    {
      id: "boil-over", en: "boil over", ipa: "/bɔɪl ˈoʊ.vər/", tr: "taşmak (kaynayarak)",
      cumle: "Watch the milk—it's about to boil over!",
      svg: '<rect x="34" y="54" width="72" height="40" rx="8" fill="#475569"/><rect x="28" y="48" width="84" height="10" rx="4" fill="#94a3b8"/>' +
        '<circle cx="56" cy="42" r="7" fill="#38bdf8"><animate attributeName="cy" values="48;16;48" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.1;1" dur="1.6s" repeatCount="indefinite"/></circle>' +
        '<circle cx="74" cy="36" r="9" fill="#bae6fd"><animate attributeName="cy" values="46;10;46" dur="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.1;1" dur="1.3s" repeatCount="indefinite"/></circle>' +
        '<circle cx="88" cy="44" r="6" fill="#38bdf8"><animate attributeName="cy" values="48;20;48" dur="1.9s" repeatCount="indefinite"/></circle>'
    },
    {
      id: "take-off", en: "take off", ipa: "/teɪk ɔːf/", tr: "havalanmak (uçak)",
      cumle: "Our flight is scheduled to take off at 8:15.",
      svg: '<line x1="12" y1="88" x2="128" y2="88" stroke="#94a3b8" stroke-width="3"/>' +
        '<g><path d="M20 76 L54 70 L66 76 L32 82 Z" fill="#2563eb"/><path d="M32 72 L24 62 L38 66 Z" fill="#60a5fa"/>' +
        '<animateTransform attributeName="transform" type="translate" values="0,0; 64,-44; 0,0" dur="2.4s" repeatCount="indefinite"/></g>'
    },
    {
      id: "pull-over", en: "pull over", ipa: "/pʊl ˈoʊ.vər/", tr: "kenara çekmek (araç)",
      cumle: "Please pull over at the next gas station.",
      svg: '<rect x="10" y="24" width="120" height="62" rx="8" fill="#334155"/><line x1="14" y1="55" x2="126" y2="55" stroke="#facc15" stroke-width="3" stroke-dasharray="10 8"/>' +
        '<g><rect x="20" y="34" width="36" height="18" rx="6" fill="#ef4444"/><animateTransform attributeName="transform" type="translate" values="0,0; 48,30; 48,30; 0,0" dur="2.8s" repeatCount="indefinite"/></g>'
    },
    {
      id: "turn-on", en: "turn on / turn off", ipa: "/tɜːrn ɑːn/", tr: "açmak / kapatmak (ışık, cihaz)",
      cumle: "Could you turn on the desk lamp? It's getting dark.",
      svg: '<circle cx="70" cy="44" r="24" fill="#fde047"><animate attributeName="opacity" values="0.2;1;1;0.2" dur="2.2s" repeatCount="indefinite"/></circle>' +
        '<circle cx="70" cy="44" r="14" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/><rect x="61" y="60" width="18" height="14" rx="4" fill="#475569"/>'
    },
    {
      id: "work-out", en: "work out", ipa: "/wɜːrk aʊt/", tr: "antrenman / spor yapmak",
      cumle: "I try to work out three times a week.",
      svg: '<g><rect x="34" y="48" width="72" height="8" rx="4" fill="#64748b"/><rect x="26" y="34" width="14" height="36" rx="4" fill="#1e293b"/><rect x="100" y="34" width="14" height="36" rx="4" fill="#1e293b"/>' +
        '<animateTransform attributeName="transform" type="translate" values="0,12; 0,-18; 0,12" dur="1.5s" repeatCount="indefinite"/></g>'
    },
    {
      id: "look-up", en: "look up", ipa: "/lʊk ʌp/", tr: "sözlükte / internette aramak",
      cumle: "If you don't know the word, look it up!",
      svg: '<rect x="22" y="22" width="96" height="60" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="2.5"/><line x1="34" y1="38" x2="96" y2="38" stroke="#94a3b8" stroke-width="4"/><line x1="34" y1="54" x2="82" y2="54" stroke="#94a3b8" stroke-width="4"/>' +
        '<g><circle cx="52" cy="48" r="14" fill="rgba(99,102,241,.2)" stroke="#4f46e5" stroke-width="4"/><line x1="62" y1="58" x2="74" y2="70" stroke="#4f46e5" stroke-width="5" stroke-linecap="round"/>' +
        '<animateTransform attributeName="transform" type="translate" values="0,0; 34,0; 0,0" dur="2.2s" repeatCount="indefinite"/></g>'
    },
    {
      id: "check-in", en: "check in", ipa: "/tʃɛk ɪn/", tr: "giriş / bilet kaydı yaptırmak",
      cumle: "We checked in online two hours before our flight.",
      svg: '<rect x="20" y="56" width="100" height="32" rx="6" fill="#0f766e"/>' +
        '<g><rect x="28" y="32" width="38" height="22" rx="4" fill="#fff" stroke="#ef4444" stroke-width="2.5"/>' +
        '<animateTransform attributeName="transform" type="translate" values="0,0; 44,0; 44,0; 0,0" dur="2.4s" repeatCount="indefinite"/></g>'
    },
    {
      id: "pick-up", en: "pick up", ipa: "/pɪk ʌp/", tr: "yerden almak / uğrayıp almak",
      cumle: "I'll pick up the package on my way home.",
      svg: '<line x1="14" y1="84" x2="126" y2="84" stroke="#94a3b8" stroke-width="3"/>' +
        '<g><rect x="52" y="54" width="36" height="28" rx="6" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>' +
        '<animateTransform attributeName="transform" type="translate" values="0,0; 0,-30; 0,0" dur="2s" repeatCount="indefinite"/></g>'
    }
  ];

  function bul(id) {
    return SAHNELER.find(function (s) { return s.id === id; }) || SAHNELER[0];
  }

  function svgCiz(s, opts) {
    opts = opts || {};
    var stil = opts.kapak
      ? 'width:100%;height:auto;display:block;border-radius:14px;'
      : 'width:100%;height:auto;display:block;border-radius:16px;border:1px solid #cbd5e1;box-shadow:0 8px 24px rgba(15,23,42,.08);';
    var pinler = opts.pinler
      ? (s.nesneler || []).map(function (n) {
          return '<circle class="ds-pin" data-pin="' + n.id + '" cx="' + (n.x * 10) + '" cy="' + (n.y * 6) + '" r="10" fill="rgba(91,63,214,.85)" stroke="#fff" stroke-width="3" style="cursor:pointer"/>';
        }).join("")
      : "";
    return '<svg viewBox="0 0 1000 600" style="' + stil + '" role="img" aria-label="' + (s.en || s.ad) + '">' + s.svg + pinler + '</svg>';
  }

  global.DHSahneler = {
    SURUM: "2",
    SAHNELER: SAHNELER,
    EYLEMLER: EYLEMLER,
    bul: bul,
    svgCiz: svgCiz
  };
})(typeof window !== "undefined" ? window : globalThis);
