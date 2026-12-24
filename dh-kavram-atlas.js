/* dh-kavram-atlas.js — 6 Görsel Kavram Atlası + Canlı Eylem Simülatörü (v1)
   ===========================================================================
   1) ↔️ 60 Zıt Sıfat Canlı Dönüşüm Laboratuvarı (30 tıklanabilir morph çifti)
   2) 🧍 İnteraktif İnsan Vücudu & Sağlık Haritası (24 bölge + doktora şikâyet + quiz)
   3) 🕒 Sürükle/Ayarla Analog Saat & 🧭 Pusula/Yönler (+ Saati Ayarla oyunu)
   4) 😀 24 Duygu & Mimik Çarkı (canlı SVG yüzler + bağlam quiz'i)
   5) 📦 Miktar, Kap & Ölçü Simülatörü (Containers + Quantifiers doluluk sürgüsü)
   6) 🎨 Desenler, Şekiller & Malzemeler Görsel Kartelası
   7) 🎭 Canlı "Eylem Yap — Zamanı Gör!" Simülatörü (+ 🎙️ Sesli Komut!)
   Tamamen çevrimdışı, sıfır API, WCAG yüksek kontrast.
*/
(function (global) {
  "use strict";
  if (global.DHKavramAtlas) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function sfx(t) { try { if (global.DHTema && DHTema.ses) DHTema.ses(t); } catch (e) {} }
  function konf() { try { if (global.DHTema && DHTema.konfeti) DHTema.konfeti(); } catch (e) {} }
  function yay(ok, bec, hedef, cev) {
    try { if (global.dhCevapYay) global.dhCevapYay(!!ok, bec, { hedef: hedef, cevap: cev || "", kaynak: "kavram-atlas" }); } catch (e) {}
  }

  /* ==================== 1) 30 ZIT SIFAT ÇİFTİ (= 60 SIFAT) ==================== */
  var ZIT_SIFATLAR = [
    { a: "tall", atr: "uzun boylu", b: "short", btr: "kısa boylu", exA: "The tower is very tall.", exB: "This stool is quite short.",
      svgA: '<rect x="52" y="14" width="36" height="74" rx="6" fill="#4f46e5"/>', svgB: '<rect x="52" y="60" width="36" height="28" rx="6" fill="#0ea5e9"/>' },
    { a: "wide", atr: "geniş", b: "narrow", btr: "dar", exA: "They walked down a wide avenue.", exB: "The alley is too narrow for cars.",
      svgA: '<rect x="16" y="34" width="108" height="34" rx="8" fill="#0f766e"/>', svgB: '<rect x="58" y="20" width="24" height="62" rx="6" fill="#f59e0b"/>' },
    { a: "full", atr: "dolu", b: "empty", btr: "boş", exA: "My glass is completely full.", exB: "The coffee pot is empty.",
      svgA: '<rect x="44" y="20" width="52" height="66" rx="8" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>', svgB: '<rect x="44" y="20" width="52" height="66" rx="8" fill="#fff" stroke="#0f172a" stroke-width="3"/>' },
    { a: "heavy", atr: "ağır", b: "light", btr: "hafif", exA: "This suitcase is extremely heavy.", exB: "A feather is light as air.",
      svgA: '<polygon points="44,78 96,78 86,42 54,42" fill="#1e293b"/><text x="70" y="68" text-anchor="middle" fill="#fff" font-size="14" font-weight="900">50kg</text>', svgB: '<ellipse cx="70" cy="44" rx="26" ry="12" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/><text x="70" y="48" text-anchor="middle" fill="#0369a1" font-size="11" font-weight="800">10g</text>' },
    { a: "hot", atr: "sıcak", b: "cold", btr: "soğuk", exA: "Be careful—the soup is very hot.", exB: "I love drinking cold lemonade.",
      svgA: '<circle cx="70" cy="52" r="24" fill="#ef4444"/><path d="M56 26 Q62 14 56 8 M70 24 Q76 12 70 6 M84 26 Q90 14 84 8" fill="none" stroke="#f97316" stroke-width="3"/>', svgB: '<circle cx="70" cy="52" r="24" fill="#38bdf8"/><path d="M70 28 V76 M46 52 H94 M53 35 L87 69 M87 35 L53 69" stroke="#fff" stroke-width="3"/>' },
    { a: "fast", atr: "hızlı", b: "slow", btr: "yavaş", exA: "The high-speed train is super fast.", exB: "Traffic is painfully slow today.",
      svgA: '<polygon points="22,50 96,32 96,68" fill="#dc2626"><animateTransform attributeName="transform" type="translate" values="-8,0; 22,0; -8,0" dur="0.7s" repeatCount="indefinite"/></polygon>', svgB: '<circle cx="48" cy="52" r="18" fill="#10b981"><animate attributeName="cx" values="36;96;36" dur="4.5s" repeatCount="indefinite"/></circle>' },
    { a: "bright", atr: "parlak / aydınlık", b: "dim", btr: "loş / karanlık", exA: "The room is bright and sunny.", exB: "The hallway light is too dim to read.",
      svgA: '<circle cx="70" cy="50" r="28" fill="#fde047"/><circle cx="70" cy="50" r="16" fill="#f59e0b"/>', svgB: '<rect x="14" y="14" width="112" height="72" rx="10" fill="#1e293b"/><circle cx="70" cy="50" r="12" fill="#475569"/>' },
    { a: "thick", atr: "kalın", b: "thin", btr: "ince", exA: "Wear a thick coat in January.", exB: "Slice the cucumber very thin.",
      svgA: '<rect x="22" y="30" width="96" height="40" rx="8" fill="#7c3aed"/>', svgB: '<rect x="22" y="46" width="96" height="8" rx="4" fill="#7c3aed"/>' },
    { a: "straight", atr: "düz", b: "curved", btr: "kavisli / eğri", exA: "Draw a straight line with a ruler.", exB: "The bridge has a curved arch.",
      svgA: '<line x1="20" y1="50" x2="120" y2="50" stroke="#2563eb" stroke-width="8" stroke-linecap="round"/>', svgB: '<path d="M20 70 Q70 12 120 70" fill="none" stroke="#db2777" stroke-width="8" stroke-linecap="round"/>' },
    { a: "sharp", atr: "keskin", b: "blunt", btr: "kör / küt", exA: "This chef's knife is razor sharp.", exB: "A blunt pencil is hard to write with.",
      svgA: '<polygon points="24,62 118,50 24,38" fill="#475569"/>', svgB: '<rect x="24" y="38" width="88" height="24" rx="12" fill="#64748b"/>' },
    { a: "tight", atr: "sıkı / dar", b: "loose", btr: "gevşek / bol", exA: "These new shoes feel too tight.", exB: "That screw is loose—let's tighten it.",
      svgA: '<circle cx="70" cy="50" r="18" fill="#4f46e5"/><circle cx="70" cy="50" r="20" fill="none" stroke="#ef4444" stroke-width="5"/>', svgB: '<circle cx="70" cy="50" r="14" fill="#4f46e5"/><circle cx="70" cy="50" r="34" fill="none" stroke="#10b981" stroke-width="4" stroke-dasharray="6 4"/>' },
    { a: "deep", atr: "derin", b: "shallow", btr: "sığ", exA: "Don't dive—the pool isn't deep here.", exB: "Children play safely in shallow water.",
      svgA: '<rect x="22" y="20" width="96" height="68" rx="6" fill="#0369a1"/>', svgB: '<rect x="22" y="64" width="96" height="24" rx="6" fill="#38bdf8"/>' },
    { a: "smooth", atr: "pürüzsüz", b: "rough", btr: "pürüzlü / kaba", exA: "The marble table feels smooth.", exB: "Sandpaper has a very rough surface.",
      svgA: '<line x1="18" y1="54" x2="122" y2="54" stroke="#10b981" stroke-width="7" stroke-linecap="round"/>', svgB: '<polyline points="18,58 30,40 42,62 54,38 66,64 78,40 90,62 102,38 114,60 124,48" fill="none" stroke="#d97706" stroke-width="5" stroke-linejoin="round"/>' },
    { a: "loud", atr: "yüksek sesli", b: "quiet", btr: "sessiz / kısık", exA: "The music was too loud to talk.", exB: "Please stay quiet in the library.",
      svgA: '<circle cx="36" cy="50" r="12" fill="#dc2626"/><path d="M54 32 Q70 50 54 68 M68 22 Q92 50 68 78 M84 14 Q114 50 84 86" fill="none" stroke="#dc2626" stroke-width="4.5"/>', svgB: '<circle cx="54" cy="50" r="10" fill="#64748b"/><path d="M72 42 Q78 50 72 58" fill="none" stroke="#94a3b8" stroke-width="3"/>' },
    { a: "crowded", atr: "kalabalık", b: "uncrowded / empty", btr: "tenha / boş", exA: "The metro is crowded at 8 AM.", exB: "The beach is wonderfully uncrowded early.",
      svgA: '<circle cx="36" cy="40" r="9" fill="#4f46e5"/><circle cx="56" cy="44" r="9" fill="#0f766e"/><circle cx="76" cy="38" r="9" fill="#db2777"/><circle cx="96" cy="44" r="9" fill="#d97706"/><circle cx="46" cy="64" r="9" fill="#2563eb"/><circle cx="68" cy="66" r="9" fill="#7c3aed"/><circle cx="88" cy="64" r="9" fill="#dc2626"/>', svgB: '<circle cx="70" cy="52" r="11" fill="#0f766e"/>' },
    { a: "clean", atr: "temiz", b: "dirty", btr: "kirli", exA: "Put the clean plates in the cupboard.", exB: "Take off your dirty boots outside.",
      svgA: '<rect x="34" y="24" width="72" height="52" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="3"/><text x="70" y="56" text-anchor="middle" font-size="22">✨</text>', svgB: '<rect x="34" y="24" width="72" height="52" rx="10" fill="#fef3c7" stroke="#92400e" stroke-width="3"/><circle cx="56" cy="48" r="9" fill="#78350f"/><circle cx="82" cy="58" r="11" fill="#92400e"/>' },
    { a: "wet", atr: "ıslak", b: "dry", btr: "kuru", exA: "My umbrella is still wet from the rain.", exB: "Use a dry towel to wipe the mirror.",
      svgA: '<path d="M70 18 Q94 52 94 64 A24 24 0 1 1 46 64 Q46 52 70 18 Z" fill="#0284c7"/>', svgB: '<circle cx="70" cy="50" r="22" fill="#fbbf24" stroke="#d97706" stroke-width="3"/>' },
    { a: "hard", atr: "sert / zor", b: "soft", btr: "yumuşak", exA: "Diamonds are extremely hard.", exB: "This wool blanket feels super soft.",
      svgA: '<polygon points="70,18 106,46 92,82 48,82 34,46" fill="#475569" stroke="#1e293b" stroke-width="3"/>', svgB: '<path d="M32 62 Q28 42 48 42 Q58 26 78 34 Q98 30 104 48 Q114 54 106 66 H34 Z" fill="#fbcfe8" stroke="#db2777" stroke-width="2.5"/>' },
    { a: "high", atr: "yüksek", b: "low", btr: "alçak / düşük", exA: "The eagle soared high above the valley.", exB: "My phone battery is running low.",
      svgA: '<line x1="16" y1="82" x2="124" y2="82" stroke="#94a3b8" stroke-width="3"/><circle cx="70" cy="24" r="13" fill="#4f46e5"/>', svgB: '<line x1="16" y1="82" x2="124" y2="82" stroke="#94a3b8" stroke-width="3"/><circle cx="70" cy="68" r="13" fill="#0f766e"/>' },
    { a: "near", atr: "yakın", b: "far", btr: "uzak", exA: "The pharmacy is very near our hotel.", exB: "The airport is far from the center.",
      svgA: '<circle cx="58" cy="50" r="13" fill="#4f46e5"/><circle cx="84" cy="50" r="13" fill="#10b981"/>', svgB: '<circle cx="24" cy="50" r="12" fill="#4f46e5"/><line x1="40" y1="50" x2="100" y2="50" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="116" cy="50" r="12" fill="#10b981"/>' },
    { a: "open", atr: "açık", b: "closed", btr: "kapalı", exA: "The bakery is open until 9 PM.", exB: "Sorry, the museum is closed on Mondays.",
      svgA: '<rect x="34" y="22" width="72" height="56" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/><text x="70" y="56" text-anchor="middle" font-size="16" font-weight="900" fill="#14532d">OPEN</text>', svgB: '<rect x="34" y="22" width="72" height="56" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/><text x="70" y="56" text-anchor="middle" font-size="15" font-weight="900" fill="#991b1b">CLOSED</text>' },
    { a: "strong", atr: "güçlü", b: "weak", btr: "zayıf / güçsüz", exA: "The Wi-Fi signal is strong here.", exB: "The signal gets weak in the basement.",
      svgA: '<rect x="30" y="62" width="14" height="22" rx="3" fill="#10b981"/><rect x="52" y="48" width="14" height="36" rx="3" fill="#10b981"/><rect x="74" y="34" width="14" height="50" rx="3" fill="#10b981"/><rect x="96" y="20" width="14" height="64" rx="3" fill="#10b981"/>', svgB: '<rect x="30" y="62" width="14" height="22" rx="3" fill="#ef4444"/><rect x="52" y="48" width="14" height="36" rx="3" fill="#e2e8f0"/><rect x="74" y="34" width="14" height="50" rx="3" fill="#e2e8f0"/><rect x="96" y="20" width="14" height="64" rx="3" fill="#e2e8f0"/>' },
    { a: "expensive", atr: "pahalı", b: "cheap", btr: "ucuz", exA: "Central hotels are quite expensive.", exB: "Street food here is tasty and cheap.",
      svgA: '<rect x="24" y="26" width="92" height="48" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="3"/><text x="70" y="57" text-anchor="middle" font-size="22" font-weight="900" fill="#92400e">$$$</text>', svgB: '<rect x="24" y="26" width="92" height="48" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/><text x="70" y="57" text-anchor="middle" font-size="22" font-weight="900" fill="#15803d">$</text>' },
    { a: "early", atr: "erken", b: "late", btr: "geç", exA: "We arrived ten minutes early.", exB: "The flight was twenty minutes late.",
      svgA: '<circle cx="70" cy="50" r="28" fill="#ecfdf5" stroke="#10b981" stroke-width="3"/><line x1="70" y1="50" x2="70" y2="32" stroke="#065f46" stroke-width="3.5"/><line x1="70" y1="50" x2="56" y2="42" stroke="#065f46" stroke-width="3"/>', svgB: '<circle cx="70" cy="50" r="28" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/><line x1="70" y1="50" x2="70" y2="30" stroke="#991b1b" stroke-width="3.5"/><line x1="70" y1="50" x2="88" y2="56" stroke="#991b1b" stroke-width="3"/>' },
    { a: "neat", atr: "düzenli / toplu", b: "messy", btr: "dağınık", exA: "Her desk is always neat and tidy.", exB: "Sorry for my messy study room!",
      svgA: '<rect x="30" y="26" width="22" height="48" rx="4" fill="#4f46e5"/><rect x="59" y="26" width="22" height="48" rx="4" fill="#0f766e"/><rect x="88" y="26" width="22" height="48" rx="4" fill="#2563eb"/>', svgB: '<rect x="28" y="34" width="22" height="44" rx="4" fill="#4f46e5" transform="rotate(-24 39 56)"/><rect x="58" y="24" width="22" height="44" rx="4" fill="#f59e0b" transform="rotate(32 69 46)"/><rect x="86" y="42" width="22" height="44" rx="4" fill="#dc2626" transform="rotate(-48 97 64)"/>' },
    { a: "safe", atr: "güvenli", b: "dangerous", btr: "tehlikeli", exA: "This neighborhood is very safe at night.", exB: "Driving on icy roads is dangerous.",
      svgA: '<path d="M70 16 L104 28 V52 Q104 74 70 86 Q36 74 36 52 V28 Z" fill="#10b981"/><path d="M56 50 L66 60 L86 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>', svgB: '<polygon points="70,16 112,82 28,82" fill="#facc15" stroke="#dc2626" stroke-width="4"/><text x="70" y="70" text-anchor="middle" font-size="32" font-weight="900" fill="#dc2626">!</text>' },
    { a: "sweet", atr: "tatlı", b: "sour", btr: "ekşi", exA: "These ripe strawberries are super sweet.", exB: "Fresh lemons taste very sour.",
      svgA: '<circle cx="70" cy="52" r="24" fill="#fb7185"/><circle cx="62" cy="46" r="3" fill="#fff"/><circle cx="78" cy="52" r="3" fill="#fff"/><circle cx="68" cy="60" r="3" fill="#fff"/>', svgB: '<ellipse cx="70" cy="52" rx="30" ry="20" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>' },
    { a: "modern", atr: "modern / çağdaş", b: "ancient", btr: "antik / çok eski", exA: "Istanbul blends modern skyscrapers with history.", exB: "We visited ancient Roman ruins.",
      svgA: '<rect x="44" y="18" width="52" height="68" rx="4" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><line x1="44" y1="36" x2="96" y2="36" stroke="#fff" stroke-width="2"/><line x1="44" y1="54" x2="96" y2="54" stroke="#fff" stroke-width="2"/>', svgB: '<polygon points="30,34 70,16 110,34" fill="#d97706"/><rect x="38" y="34" width="10" height="44" fill="#f59e0b"/><rect x="65" y="34" width="10" height="44" fill="#f59e0b"/><rect x="92" y="34" width="10" height="44" fill="#f59e0b"/><rect x="28" y="78" width="84" height="8" fill="#92400e"/>' },
    { a: "transparent", atr: "şeffaf", b: "opaque", btr: "opak / saydam olmayan", exA: "Clear glass is completely transparent.", exB: "The brick wall is opaque.",
      svgA: '<circle cx="70" cy="50" r="16" fill="#f59e0b"/><rect x="36" y="22" width="68" height="56" rx="8" fill="rgba(56,189,248,.22)" stroke="#0284c7" stroke-width="3"/>', svgB: '<rect x="36" y="22" width="68" height="56" rx="8" fill="#334155" stroke="#0f172a" stroke-width="3"/>' },
    { a: "fresh", atr: "taze", b: "stale", btr: "bayat", exA: "Nothing beats fresh bread in the morning.", exB: "These crackers went stale overnight.",
      svgA: '<ellipse cx="70" cy="54" rx="34" ry="20" fill="#f59e0b" stroke="#92400e" stroke-width="3"/><text x="70" y="30" text-anchor="middle" font-size="16">🌿</text>', svgB: '<ellipse cx="70" cy="54" rx="34" ry="20" fill="#94a3b8" stroke="#475569" stroke-width="3" stroke-dasharray="5 3"/>' }
  ];

  /* ==================== 2) İNTERAKTİF İNSAN VÜCUDU & SAĞLIK (20 BÖLGE) ==================== */
  var VUCUT_BOLGELER = [
    { id: "head", en: "head", tr: "baş", cumle: "I have a splitting headache.", cx: 150, cy: 42, r: 22 },
    { id: "eye", en: "eye", tr: "göz", cumle: "My left eye feels dry and itchy.", cx: 141, cy: 38, r: 7 },
    { id: "ear", en: "ear", tr: "kulak", cumle: "I have a sharp earache after the flight.", cx: 174, cy: 42, r: 8 },
    { id: "nose", en: "nose", tr: "burun", cumle: "My nose is completely blocked.", cx: 150, cy: 46, r: 6 },
    { id: "throat", en: "throat / neck", tr: "boğaz / boyun", cumle: "I have a sore throat and a mild fever.", cx: 150, cy: 72, r: 12 },
    { id: "shoulder", en: "shoulder", tr: "omuz", cumle: "My right shoulder hurts when I lift my arm.", cx: 108, cy: 96, r: 14 },
    { id: "chest", en: "chest / lungs", tr: "göğüs / akciğer", cumle: "Take a deep breath so I can check your chest.", cx: 150, cy: 118, r: 18 },
    { id: "heart", en: "heart", tr: "kalp", cumle: "My heart beats faster when I climb stairs.", cx: 162, cy: 114, r: 10 },
    { id: "stomach", en: "stomach", tr: "mide / karın", cumle: "I have had a stomachache since lunch.", cx: 150, cy: 164, r: 18 },
    { id: "back", en: "lower back", tr: "bel / sırt", cumle: "Sitting all day gives me lower back pain.", cx: 192, cy: 156, r: 12 },
    { id: "arm", en: "arm", tr: "kol", cumle: "He bruised his arm while playing basketball.", cx: 92, cy: 136, r: 12 },
    { id: "elbow", en: "elbow", tr: "dirsek", cumle: "I bumped my elbow on the door frame.", cx: 82, cy: 166, r: 11 },
    { id: "wrist", en: "wrist", tr: "el bileği", cumle: "Typing for hours made my wrist sore.", cx: 74, cy: 196, r: 10 },
    { id: "hand", en: "hand / fingers", tr: "el / parmaklar", cumle: "Wash your hands thoroughly with soap.", cx: 68, cy: 218, r: 12 },
    { id: "hip", en: "hip", tr: "kalça", cumle: "Stretch your hips before jogging.", cx: 128, cy: 204, r: 12 },
    { id: "thigh", en: "leg / thigh", tr: "bacak / uyluk", cumle: "My legs are sore after yesterday's hike.", cx: 130, cy: 244, r: 14 },
    { id: "knee", en: "knee", tr: "diz", cumle: "My knee aches when I walk downhill.", cx: 130, cy: 286, r: 13 },
    { id: "shin", en: "calf / shin", tr: "baldır / kaval", cumle: "I got a cramp in my calf while swimming.", cx: 170, cy: 318, r: 13 },
    { id: "ankle", en: "ankle", tr: "ayak bileği", cumle: "I twisted my ankle on the stairs—it's swollen.", cx: 130, cy: 350, r: 11 },
    { id: "foot", en: "foot / toes", tr: "ayak / ayak parmakları", cumle: "My feet are tired from walking all day.", cx: 124, cy: 374, r: 13 }
  ];

  /* ==================== 3) 24 DUYGU & MİMİK ÇARKI ==================== */
  var DUYGULAR = [
    ["happy","mutlu","#fde047","M54 58 Q70 72 86 58","I'm so happy to see you again!"],
    ["thrilled","çok heyecanlı / coşkulu","#fbbf24","M50 54 Q70 78 90 54 Z","She was thrilled to get the job offer!"],
    ["relieved","rahatlamış","#86efac","M56 60 Q70 68 84 60","I was so relieved when the flight landed safely."],
    ["proud","gururlu","#a78bfa","M54 58 Q70 70 86 58","You should be proud of your progress."],
    ["grateful","minnettar","#6ee7b7","M54 58 Q70 70 86 58","I'm deeply grateful for your support."],
    ["calm","sakin / huzurlu","#93c5fd","M58 60 H82","Take a deep breath and stay calm."],
    ["curious","meraklı","#67e8f9","M58 62 Q70 58 82 62","I'm curious about how that app works."],
    ["surprised","şaşkın","#c4b5fd","M64 60 A6 7 0 1 0 76 60 A6 7 0 1 0 64 60","He looked surprised by the sudden news."],
    ["confused","kafası karışık","#fcd34d","M54 62 Q62 56 70 62 T86 62","I'm a bit confused about this grammar rule."],
    ["embarrassed","utanmış / mahcup","#fda4af","M58 62 Q70 58 82 62","I felt embarrassed when I forgot his name."],
    ["anxious","kaygılı / endişeli","#fdba74","M54 64 Q62 58 70 64 T86 64","She felt anxious before the job interview."],
    ["nervous","gergin","#fed7aa","M56 64 Q70 58 84 64","It's normal to feel nervous speaking aloud."],
    ["bored","sıkılmış","#cbd5e1","M56 62 H84","He looked bored during the long lecture."],
    ["exhausted","bitkin / çok yorgun","#94a3b8","M56 64 Q70 56 84 64","After the 10-hour shift, I was exhausted."],
    ["sad","üzgün","#93c5fd","M54 68 Q70 54 86 68","She felt sad saying goodbye at the station."],
    ["disappointed","hayal kırıklığına uğramış","#a5b4fc","M54 66 Q70 56 86 66","We were disappointed that the match was canceled."],
    ["annoyed","sinirlenmiş / rahatsız","#fca5a5","M56 64 L84 60","He was annoyed by the constant construction noise."],
    ["furious","öfkeli / küplere binmiş","#f87171","M52 68 Q70 50 88 68","The customer was furious about the lost parcel."]
  ];

  /* ==================== 4) KAPLAR, ÖLÇÜLER & MİKTARLAR ==================== */
  var KAPLAR = [
    { en: "a slice of bread / pizza", tr: "bir dilim ekmek / pizza", ex: "Would you like another slice of pizza?", svg: '<polygon points="70,18 110,80 30,80" fill="#f59e0b" stroke="#92400e" stroke-width="3"/><circle cx="66" cy="54" r="6" fill="#dc2626"/><circle cx="80" cy="68" r="6" fill="#dc2626"/>' },
    { en: "a loaf of bread", tr: "bir somun ekmek", ex: "Pick up a fresh loaf of bread on your way home.", svg: '<rect x="22" y="34" width="96" height="42" rx="20" fill="#d97706" stroke="#78350f" stroke-width="3"/><path d="M48 36 L58 56 M70 36 L80 56 M92 36 L100 54" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>' },
    { en: "a jar of honey / jam", tr: "bir kavanoz bal / reçel", ex: "Open the jar of honey for breakfast.", svg: '<rect x="46" y="18" width="48" height="12" rx="4" fill="#dc2626"/><rect x="38" y="30" width="64" height="54" rx="12" fill="#fbbf24" stroke="#b45309" stroke-width="3"/><rect x="48" y="48" width="44" height="20" rx="4" fill="#fff"/>' },
    { en: "a carton of milk / juice", tr: "bir karton süt / meyve suyu", ex: "Check if we need another carton of milk.", svg: '<polygon points="44,34 70,14 96,34" fill="#3b82f6"/><rect x="44" y="34" width="52" height="52" rx="4" fill="#fff" stroke="#2563eb" stroke-width="3"/><rect x="52" y="48" width="36" height="18" rx="3" fill="#93c5fd"/>' },
    { en: "a can of soda / beans", tr: "bir kutu / konserve", ex: "He grabbed a cold can of soda.", svg: '<rect x="46" y="20" width="48" height="64" rx="8" fill="#ef4444" stroke="#991b1b" stroke-width="3"/><ellipse cx="70" cy="22" rx="22" ry="5" fill="#cbd5e1"/>' },
    { en: "a bar of chocolate / soap", tr: "bir kalıp çikolata / sabun", ex: "She broke off two squares from a bar of chocolate.", svg: '<rect x="26" y="28" width="88" height="46" rx="6" fill="#78350f" stroke="#451a03" stroke-width="3"/><path d="M55 28 V74 M85 28 V74 M26 51 H114" stroke="#a16207" stroke-width="2.5"/>' },
    { en: "a pinch of salt", tr: "bir tutam tuz", ex: "Add just a pinch of salt to the soup.", svg: '<circle cx="64" cy="46" r="4" fill="#94a3b8"/><circle cx="74" cy="52" r="4" fill="#94a3b8"/><circle cx="68" cy="62" r="4" fill="#64748b"/><circle cx="78" cy="68" r="3.5" fill="#94a3b8"/>' },
    { en: "a bunch of grapes / keys", tr: "bir salkım üzüm / demet anahtar", ex: "We bought a sweet bunch of green grapes.", svg: '<circle cx="58" cy="36" r="10" fill="#7c3aed"/><circle cx="78" cy="36" r="10" fill="#7c3aed"/><circle cx="68" cy="50" r="10" fill="#8b5cf6"/><circle cx="54" cy="54" r="10" fill="#7c3aed"/><circle cx="82" cy="54" r="10" fill="#7c3aed"/><circle cx="68" cy="68" r="10" fill="#6d28d9"/>' },
    { en: "a bowl of soup / salad", tr: "bir kâse çorba / salata", ex: "A warm bowl of lentil soup feels great.", svg: '<path d="M24 44 H116 Q112 82 70 82 Q28 82 24 44 Z" fill="#0f766e" stroke="#064e3b" stroke-width="3"/><ellipse cx="70" cy="44" rx="46" ry="9" fill="#fb923c"/>' },
    { en: "a cup / mug of coffee", tr: "bir fincan / kupa kahve", ex: "Let's grab a mug of coffee together.", svg: '<rect x="38" y="34" width="54" height="48" rx="10" fill="#fff" stroke="#334155" stroke-width="3"/><path d="M92 44 Q112 44 112 58 Q112 72 92 72" fill="none" stroke="#334155" stroke-width="5"/>' }
  ];

  /* ==================== 5) DESENLER, ŞEKİLLER & MALZEMELER ==================== */
  var DESENLER = [
    { en: "striped", tr: "çizgili", ex: "He wore a blue and white striped shirt.", svg: '<rect x="14" y="14" width="112" height="72" rx="10" fill="#fff" stroke="#334155" stroke-width="2.5"/><rect x="14" y="24" width="112" height="10" fill="#2563eb"/><rect x="14" y="44" width="112" height="10" fill="#2563eb"/><rect x="14" y="64" width="112" height="10" fill="#2563eb"/>' },
    { en: "polka-dotted / spotted", tr: "puantiyeli / benekli", ex: "She chose a red spotted umbrella.", svg: '<rect x="14" y="14" width="112" height="72" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><circle cx="38" cy="34" r="7" fill="#dc2626"/><circle cx="70" cy="34" r="7" fill="#dc2626"/><circle cx="102" cy="34" r="7" fill="#dc2626"/><circle cx="54" cy="64" r="7" fill="#dc2626"/><circle cx="86" cy="64" r="7" fill="#dc2626"/>' },
    { en: "checkered / plaid", tr: "kareli / ekose", ex: "A red checkered tablecloth covered the picnic table.", svg: '<rect x="14" y="14" width="112" height="72" rx="8" fill="#fff" stroke="#1e293b" stroke-width="2.5"/><rect x="14" y="14" width="28" height="24" fill="#1e293b"/><rect x="70" y="14" width="28" height="24" fill="#1e293b"/><rect x="42" y="38" width="28" height="24" fill="#1e293b"/><rect x="98" y="38" width="28" height="24" fill="#1e293b"/><rect x="14" y="62" width="28" height="24" fill="#1e293b"/><rect x="70" y="62" width="28" height="24" fill="#1e293b"/>' },
    { en: "wooden", tr: "ahşap", ex: "They sat around a solid wooden table.", svg: '<rect x="14" y="14" width="112" height="72" rx="10" fill="#b45309" stroke="#78350f" stroke-width="2.5"/><path d="M18 32 Q70 24 122 34 M18 52 Q70 60 122 50 M18 72 Q70 66 122 74" fill="none" stroke="#92400e" stroke-width="3"/>' },
    { en: "metallic", tr: "metalik / madeni", ex: "The laptop has a sleek metallic body.", svg: '<defs><linearGradient id="mtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#f1f5f9"/></linearGradient></defs><rect x="14" y="14" width="112" height="72" rx="10" fill="url(#mtG)" stroke="#334155" stroke-width="2.5"/>' },
    { en: "triangular", tr: "üçgen", ex: "Yield signs are triangular.", svg: '<polygon points="70,14 118,84 22,84" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>' },
    { en: "circular / round", tr: "yuvarlak / dairesel", ex: "Let's take the round table by the window.", svg: '<circle cx="70" cy="50" r="34" fill="#4f46e5" stroke="#312e81" stroke-width="3"/>' },
    { en: "rectangular", tr: "dikdörtgen", ex: "Hang the rectangular mirror above the sink.", svg: '<rect x="20" y="24" width="100" height="52" rx="6" fill="#0f766e" stroke="#064e3b" stroke-width="3"/>' },
    { en: "hexagonal", tr: "altıgen", ex: "Bees build hexagonal honeycomb cells.", svg: '<polygon points="48,18 92,18 112,50 92,82 48,82 28,50" fill="#eab308" stroke="#854d0e" stroke-width="3"/>' },
    { en: "zigzag", tr: "zikzaklı", ex: "The mountain road climbs in a zigzag pattern.", svg: '<rect x="14" y="14" width="112" height="72" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><polyline points="22,68 42,32 62,68 82,32 102,68 118,36" fill="none" stroke="#7c3aed" stroke-width="6" stroke-linejoin="round"/>' }
  ];

  /* ==================== ANA KAVRAM ATLASI EKRANI ==================== */
  function atlasKur(kap, opts) {
    if (!kap) return;
    opts = opts || {};
    var konus = opts.konus || function (t) {
      try { if (global.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t || "")); u.lang = "en-US"; u.rate = 0.94; speechSynthesis.speak(u); } } catch (e) {}
    };
    var sekme = "sifat";
    var SEKMELER = [
      { id: "sifat", ad: "↔️ 60 Zıt Sıfat" },
      { id: "vucut", ad: "🧍 Vücut & Sağlık" },
      { id: "saat",  ad: "🕒 Saat & 🧭 Yön" },
      { id: "duygu", ad: "😀 Duygu Çarkı" },
      { id: "kap",   ad: "📦 Kap & Miktar" },
      { id: "desen", ad: "🎨 Desen & Şekil" }
    ];

    function ciz() {
      kap.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>🎨 Görsel Kavram Atlası (6 İnteraktif Dünya)</h2>' +
            '<span class="pl-badge ok">150+ görsel kavram</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">Sıfatları canlı dönüştür, vücut haritasında doktora şikâyet kur, analog saati ayarla, duyguları ve ölçüleri görerek öğren!</p>' +
          '<div class="pl-row" style="margin-bottom:14px">' + SEKMELER.map(function (s) {
            return '<button type="button" class="pl-btn ' + (s.id === sekme ? "" : "ghost") + '" data-ka="' + s.id + '" style="padding:7px 11px;font-size:13px">' + s.ad + '</button>';
          }).join("") + '</div>' +
          (global.DHMedya && DHMedya.ayarPanelHtml ? DHMedya.ayarPanelHtml() : '') +
          '<div id="kaAlan"></div>' +
        '</div>';
      kap.querySelectorAll("[data-ka]").forEach(function (b) { b.onclick = function () { sekme = b.getAttribute("data-ka"); sfx("tik"); ciz(); }; });
      if (global.DHMedya && DHMedya.ayarPanelBagla) DHMedya.ayarPanelBagla(kap, ciz);
      var alan = kap.querySelector("#kaAlan");
      if (sekme === "sifat") sifatCiz(alan, konus);
      else if (sekme === "vucut") vucutCiz(alan, konus);
      else if (sekme === "saat") saatYonCiz(alan, konus);
      else if (sekme === "duygu") duyguCiz(alan, konus);
      else if (sekme === "kap") kapCiz(alan, konus);
      else desenCiz(alan, konus);
    }
    ciz();
  }

  /* ---- 1) Zıt Sıfatlar ---- */
  function sifatCiz(alan, konus) {
    var durum = {};
    function ciz() {
      alan.innerHTML =
        '<p class="pl-sub" style="margin-bottom:10px">Herhangi bir karta <b>dokun</b> → şekil anında zıt anlamına dönüşür ve İngilizce cümlesi okunur!</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:10px">' +
          ZIT_SIFATLAR.map(function (z, i) {
            var b = !!durum[i];
            var w = b ? z.b : z.a, tr = b ? z.btr : z.atr, ex = b ? z.exB : z.exA, svg = b ? z.svgB : z.svgA;
            return '<button type="button" data-zs="' + i + '" style="text-align:left;padding:11px;border-radius:14px;border:2px solid ' + (b ? "#0f766e" : "#4f46e5") + ';background:#ffffff;color:#0f172a;cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:4px">' +
              '<div data-mterm="' + esc(w.split("/")[0].trim()) + '" style="position:relative;height:112px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;overflow:hidden;display:grid;place-items:center">' +
                '<svg viewBox="0 0 140 100" width="100%" height="100%" style="max-height:96px;display:block">' + svg + '</svg>' +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<b style="font-size:17px;color:' + (b ? "#0f766e" : "#312e81") + '">' + esc(w) + '</b>' +
                '<span style="font-size:11px;font-weight:800;padding:2px 7px;border-radius:99px;background:#eef2ff;color:#312e81">↔ ' + esc(b ? z.a : z.b) + '</span>' +
              '</div>' +
              '<div style="font-size:13px;font-weight:700;color:#0f766e">' + esc(tr) + '</div>' +
              '<div style="font-size:12px;color:#334155">' + esc(ex) + '</div>' +
            '</button>';
          }).join("") +
        '</div>';
      if (global.DHMedya && DHMedya.bagla) DHMedya.bagla(alan);
      alan.querySelectorAll("[data-zs]").forEach(function (btn) {
        btn.onclick = function () {
          var i = +btn.getAttribute("data-zs");
          durum[i] = !durum[i];
          var z = ZIT_SIFATLAR[i], b = durum[i];
          sfx("tik");
          konus((b ? z.b : z.a) + ". " + (b ? z.exB : z.exA));
          ciz();
        };
      });
    }
    ciz();
  }

  /* ---- 2) Vücut & Sağlık Haritası ---- */
  function vucutCiz(alan, konus) {
    var sec = VUCUT_BOLGELER[0], quiz = false, hedef = null, skor = 0;
    function ciz() {
      alan.innerHTML =
        '<div class="pl-row" style="margin-bottom:10px">' +
          '<button type="button" class="pl-btn ' + (!quiz ? "ok" : "sec") + '" id="vcK" style="padding:6px 11px;font-size:12.5px">🔍 Bölgeye Dokun &amp; Öğren</button>' +
          '<button type="button" class="pl-btn ' + (quiz ? "ok" : "sec") + '" id="vcQ" style="padding:6px 11px;font-size:12.5px">🩺 Doktora Göster! (Skor: ' + skor + ')</button>' +
        '</div>' +
        (quiz && hedef
          ? '<div style="padding:10px 12px;border-radius:12px;background:#fef3c7;border:1.5px solid #f59e0b;color:#78350f;margin-bottom:10px"><b>🎯 Where does it hurt?</b> "' + esc(hedef.cumle) + '" → Vücutta <b>' + esc(hedef.en) + '</b> bölgesine tıkla!</div>'
          : '') +
        '<div style="display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:14px;align-items:start">' +
          '<svg viewBox="0 0 300 400" width="100%" style="background:#f8fafc;border-radius:16px;border:1.5px solid #cbd5e1;display:block">' +
            /* İnsan silueti */
            '<circle cx="150" cy="42" r="24" fill="#fde68a" stroke="#92400e" stroke-width="2.5"/>' +
            '<rect x="139" y="64" width="22" height="18" rx="6" fill="#fde68a"/>' +
            '<rect x="108" y="82" width="84" height="122" rx="22" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>' +
            '<path d="M108 94 L70 210" stroke="#fde68a" stroke-width="18" stroke-linecap="round"/>' +
            '<path d="M192 94 L230 210" stroke="#fde68a" stroke-width="18" stroke-linecap="round"/>' +
            '<rect x="114" y="200" width="32" height="162" rx="14" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>' +
            '<rect x="154" y="200" width="32" height="162" rx="14" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>' +
            '<ellipse cx="124" cy="374" rx="20" ry="10" fill="#334155"/><ellipse cx="176" cy="374" rx="20" ry="10" fill="#334155"/>' +
            VUCUT_BOLGELER.map(function (b) {
              var ak = !quiz && sec && sec.id === b.id;
              return '<g data-vb="' + b.id + '" style="cursor:pointer"><circle cx="' + b.cx + '" cy="' + b.cy + '" r="' + Math.max(9, b.r * 0.55) + '" fill="' + (ak ? "#dc2626" : "rgba(79,70,229,.82)") + '" stroke="#fff" stroke-width="2.5"/></g>';
            }).join("") +
          '</svg>' +
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            '<div style="padding:14px;border-radius:14px;border:2px solid #4f46e5;background:#ffffff;color:#0f172a">' +
              '<div style="font-size:22px;font-weight:900;color:#312e81">' + esc(sec.en) + '</div>' +
              '<div style="font-size:15px;font-weight:700;color:#0f766e;margin:2px 0 8px">🇹🇷 ' + esc(sec.tr) + '</div>' +
              '<div style="padding:10px;border-radius:10px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;font-size:14.5px"><b>🩺 Doktor cümlesi:</b> ' + esc(sec.cumle) + '</div>' +
              '<div class="pl-row" style="margin-top:8px"><button type="button" class="pl-btn ok" id="vcSes" style="padding:7px 12px;font-size:13px">🔊 Sesli Dinle</button></div>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px">' +
              VUCUT_BOLGELER.map(function (b) {
                return '<button type="button" data-vb="' + b.id + '" style="padding:5px 9px;border-radius:99px;border:1px solid ' + (sec.id === b.id ? "#4f46e5" : "#cbd5e1") + ';background:' + (sec.id === b.id ? "#eef2ff" : "#fff") + ';color:#0f172a;font:700 12px/1.2 inherit;cursor:pointer">' + esc(b.en) + '</button>';
              }).join("") +
            '</div>' +
            '<div id="vcMsg"></div>' +
          '</div>' +
        '</div>';

      alan.querySelector("#vcK").onclick = function () { quiz = false; ciz(); };
      alan.querySelector("#vcQ").onclick = function () { quiz = true; hedef = VUCUT_BOLGELER[Math.floor(Math.random() * VUCUT_BOLGELER.length)]; konus(hedef.cumle); ciz(); };
      alan.querySelector("#vcSes").onclick = function () { konus(sec.en + ". " + sec.cumle); };
      alan.querySelectorAll("[data-vb]").forEach(function (el) {
        el.onclick = function () {
          var b = VUCUT_BOLGELER.find(function (x) { return x.id === el.getAttribute("data-vb"); });
          if (!b) return;
          if (!quiz) { sec = b; konus(b.en + ". " + b.cumle); ciz(); return; }
          var ok = hedef && b.id === hedef.id;
          yay(ok, "kelime", hedef.en, b.en);
          if (ok) { skor++; sfx("dogru"); sec = b; hedef = VUCUT_BOLGELER[Math.floor(Math.random() * VUCUT_BOLGELER.length)]; ciz(); konus("Correct! " + hedef.cumle); }
          else { sfx("yanlis"); alan.querySelector("#vcMsg").innerHTML = '<div style="padding:8px 10px;border-radius:10px;background:#fee2e2;color:#7f1d1d;font-size:13px">✗ Orası <b>' + esc(b.en) + '</b> (' + esc(b.tr) + '). Tekrar dene!</div>'; }
        };
      });
    }
    ciz();
  }

  /* ---- 3) Sürükle/Ayarla Analog Saat & Pusula ---- */
  function saatIngilizce(h, m) {
    var nums = ["twelve","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
    var h12 = h % 12 || 12, nextH = (h12 % 12) + 1;
    if (m === 0) return "It's " + nums[h12] + " o'clock.";
    if (m === 15) return "It's a quarter past " + nums[h12] + ".";
    if (m === 30) return "It's half past " + nums[h12] + ".";
    if (m === 45) return "It's a quarter to " + nums[nextH] + ".";
    if (m < 30) return "It's " + m + " past " + nums[h12] + ".";
    return "It's " + (60 - m) + " to " + nums[nextH] + ".";
  }

  function saatYonCiz(alan, konus) {
    var h = 3, m = 45, yonIdx = 0;
    var YONLER = [
      { ad: "North (N)", tr: "Kuzey", aci: 0, cumle: "Walk north along the coast." },
      { ad: "Northeast (NE)", tr: "Kuzeydoğu", aci: 45, cumle: "The station is northeast of the square." },
      { ad: "East (E)", tr: "Doğu", aci: 90, cumle: "The sun rises in the east." },
      { ad: "Southeast (SE)", tr: "Güneydoğu", aci: 135, cumle: "Head southeast toward the harbor." },
      { ad: "South (S)", tr: "Güney", aci: 180, cumle: "Birds fly south for the winter." },
      { ad: "Southwest (SW)", tr: "Güneybatı", aci: 225, cumle: "A warm breeze blows from the southwest." },
      { ad: "West (W)", tr: "Batı", aci: 270, cumle: "Turn west at the traffic lights." },
      { ad: "Northwest (NW)", tr: "Kuzeybatı", aci: 315, cumle: "The museum lies northwest of the park." }
    ];
    function ciz() {
      var minA = m * 6, hrA = ((h % 12) * 30) + m * 0.5;
      var enSaat = saatIngilizce(h, m);
      var y = YONLER[yonIdx];
      alan.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">' +
          /* Analog Saat */
          '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;text-align:center">' +
            '<h3 style="margin:0 0 8px;color:#312e81">🕒 İnteraktif Saat</h3>' +
            '<svg viewBox="0 0 180 180" width="160" height="160" style="display:block;margin:0 auto 8px">' +
              '<circle cx="90" cy="90" r="80" fill="#f8fafc" stroke="#312e81" stroke-width="5"/>' +
              [12,1,2,3,4,5,6,7,8,9,10,11].map(function (n, idx) {
                var a = (idx * 30 - 90) * Math.PI / 180;
                return '<text x="' + (90 + 62 * Math.cos(a)).toFixed(1) + '" y="' + (95 + 62 * Math.sin(a)).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#1e293b">' + n + '</text>';
              }).join("") +
              '<line x1="90" y1="90" x2="90" y2="48" stroke="#1e293b" stroke-width="6" stroke-linecap="round" transform="rotate(' + hrA + ' 90 90)"/>' +
              '<line x1="90" y1="90" x2="90" y2="30" stroke="#4f46e5" stroke-width="4" stroke-linecap="round" transform="rotate(' + minA + ' 90 90)"/>' +
              '<circle cx="90" cy="90" r="5" fill="#dc2626"/>' +
            '</svg>' +
            '<div style="font-size:20px;font-weight:900;color:#4f46e5">' + String(h).padStart(2, "0") + ':' + String(m).padStart(2, "0") + '</div>' +
            '<div style="font-size:15.5px;font-weight:800;color:#0f172a;margin:4px 0 8px">' + esc(enSaat) + '</div>' +
            '<label style="display:block;font-size:12px;font-weight:700;color:#475569">Saat: ' + h + '<input id="stH" type="range" min="1" max="12" value="' + h + '" style="width:100%"></label>' +
            '<label style="display:block;font-size:12px;font-weight:700;color:#475569">Dakika: ' + m + '<input id="stM" type="range" min="0" max="55" step="5" value="' + m + '" style="width:100%"></label>' +
            '<button type="button" class="pl-btn ok" id="stSes" style="margin-top:8px;padding:7px 12px;font-size:13px">🔊 Saati Dinle</button>' +
          '</div>' +
          /* Pusula & Yönler */
          '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;text-align:center">' +
            '<h3 style="margin:0 0 8px;color:#0f766e">🧭 Pusula &amp; Yönler</h3>' +
            '<svg viewBox="0 0 180 180" width="160" height="160" style="display:block;margin:0 auto 8px">' +
              '<circle cx="90" cy="90" r="78" fill="#f0fdfa" stroke="#0f766e" stroke-width="4"/>' +
              '<text x="90" y="26" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">N</text>' +
              '<text x="158" y="95" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b">E</text>' +
              '<text x="90" y="164" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b">S</text>' +
              '<text x="22" y="95" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b">W</text>' +
              '<g transform="rotate(' + y.aci + ' 90 90)"><polygon points="90,32 100,90 80,90" fill="#dc2626"/><polygon points="90,148 100,90 80,90" fill="#94a3b8"/></g>' +
              '<circle cx="90" cy="90" r="6" fill="#0f172a"/>' +
            '</svg>' +
            '<div style="font-size:18px;font-weight:900;color:#0f766e">' + esc(y.ad) + ' · ' + esc(y.tr) + '</div>' +
            '<div style="font-size:13.5px;color:#334155;margin:4px 0 10px">' + esc(y.cumle) + '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">' +
              YONLER.map(function (x, i) {
                return '<button type="button" data-yn="' + i + '" style="padding:6px 4px;border-radius:8px;border:1.5px solid ' + (i === yonIdx ? "#0f766e" : "#cbd5e1") + ';background:' + (i === yonIdx ? "#0f766e" : "#f8fafc") + ';color:' + (i === yonIdx ? "#fff" : "#0f172a") + ';font:800 11.5px/1.2 inherit;cursor:pointer">' + esc(x.ad.split(" ")[0]) + '</button>';
              }).join("") +
            '</div>' +
          '</div>' +
        '</div>';
      alan.querySelector("#stH").oninput = function () { h = +this.value; ciz(); };
      alan.querySelector("#stM").oninput = function () { m = +this.value; ciz(); };
      alan.querySelector("#stSes").onclick = function () { konus(enSaat); };
      alan.querySelectorAll("[data-yn]").forEach(function (b) {
        b.onclick = function () { yonIdx = +b.getAttribute("data-yn"); sfx("tik"); konus(YONLER[yonIdx].ad.split(" ")[0] + ". " + YONLER[yonIdx].cumle); ciz(); };
      });
    }
    ciz();
  }

  /* ---- 4) Duygu & Mimik Çarkı ---- */
  function duyguCiz(alan, konus) {
    alan.innerHTML =
      '<p class="pl-sub" style="margin-bottom:10px">Herhangi bir yüz ifadesine dokun — İngilizce duygu sıfatını ve doğal örnek cümlesini sesli dinle!</p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px">' +
        DUYGULAR.map(function (d) {
          return '<button type="button" data-dy="' + esc(d[0] + ". " + d[4]) + '" style="text-align:center;padding:11px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;cursor:pointer;font:inherit">' +
            '<div data-mterm="' + esc(d[0]) + '" style="position:relative;height:96px;border-radius:10px;overflow:hidden;background:#f8fafc;margin-bottom:6px;display:grid;place-items:center">' +
              '<svg viewBox="0 0 140 100" width="84" height="60" style="display:block">' +
                '<circle cx="70" cy="50" r="32" fill="' + d[2] + '" stroke="#334155" stroke-width="2.5"/>' +
                '<circle cx="57" cy="42" r="4" fill="#0f172a"/><circle cx="83" cy="42" r="4" fill="#0f172a"/>' +
                '<path d="' + d[3] + '" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>' +
              '</svg>' +
            '</div>' +
            '<b style="font-size:15.5px;color:#1e1b4b;display:block">' + esc(d[0]) + '</b>' +
            '<span style="font-size:12.5px;font-weight:700;color:#0f766e;display:block;margin:2px 0">' + esc(d[1]) + '</span>' +
            '<small style="font-size:12px;color:#334155;line-height:1.35;display:block">' + esc(d[4]) + '</small>' +
          '</button>';
        }).join("") +
      '</div>';
    if (global.DHMedya && DHMedya.bagla) DHMedya.bagla(alan);
    alan.querySelectorAll("[data-dy]").forEach(function (b) { b.onclick = function () { sfx("tik"); konus(b.getAttribute("data-dy")); }; });
  }

  /* ---- 5) Kap & Miktar Simülatörü ---- */
  function kapCiz(alan, konus) {
    var doluluk = 45;
    function miktarEtiket(p) {
      if (p <= 5) return { en: "none / empty (0%)", tr: "hiç yok / boş", ex: "There is NO water left in the bottle." };
      if (p <= 25) return { en: "a little (sayılamaz) / a few (sayılır)", tr: "biraz / birkaç", ex: "There is A LITTLE milk left, and A FEW cookies." };
      if (p <= 55) return { en: "some / half full", tr: "biraz / yarısı dolu", ex: "We still have SOME juice—the glass is half full." };
      if (p <= 85) return { en: "a lot of / plenty of", tr: "bolca / epey", ex: "Don't worry, there is PLENTY OF water for everyone." };
      return { en: "full / too much (sayılamaz) / too many (sayılır)", tr: "tam dolu / aşırı fazla", ex: "Careful—that's TOO MUCH water, it might overflow!" };
    }
    function ciz() {
      var m = miktarEtiket(doluluk);
      var h = Math.round(doluluk * 0.72);
      alan.innerHTML =
        '<div style="padding:14px;border-radius:14px;border:2px solid #0284c7;background:#ffffff;color:#0f172a;margin-bottom:14px;display:grid;grid-template-columns:120px 1fr;gap:14px;align-items:center">' +
          '<svg viewBox="0 0 100 100" width="110" height="110" style="background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1">' +
            '<rect x="24" y="14" width="52" height="76" rx="8" fill="#fff" stroke="#0f172a" stroke-width="3"/>' +
            '<rect x="26" y="' + (88 - h) + '" width="48" height="' + h + '" rx="5" fill="#38bdf8"/>' +
            '<text x="50" y="56" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">' + doluluk + '%</text>' +
          '</svg>' +
          '<div>' +
            '<div style="font-size:12px;font-weight:800;color:#0284c7">MİKTAR SÜRGÜSÜNÜ KAYDIR (QUANTIFIERS)</div>' +
            '<input id="kpSrg" type="range" min="0" max="100" step="5" value="' + doluluk + '" style="width:100%;margin:6px 0">' +
            '<div style="font-size:16px;font-weight:900;color:#1e1b4b">' + esc(m.en) + '</div>' +
            '<div style="font-size:13.5px;font-weight:700;color:#0f766e">' + esc(m.tr) + '</div>' +
            '<div style="font-size:13px;color:#334155;margin-top:4px">' + esc(m.ex) + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">' +
          KAPLAR.map(function (k) {
            return '<button type="button" data-kp="' + esc(k.en + ". " + k.ex) + '" style="text-align:left;padding:10px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;cursor:pointer;font:inherit">' +
              '<svg viewBox="0 0 140 100" width="100%" style="height:80px;background:#f8fafc;border-radius:10px;display:block;margin-bottom:6px">' + k.svg + '</svg>' +
              '<b style="font-size:14.5px;color:#1e1b4b;display:block">' + esc(k.en) + '</b>' +
              '<span style="font-size:12.5px;font-weight:700;color:#0f766e">' + esc(k.tr) + '</span>' +
            '</button>';
          }).join("") +
        '</div>';
      alan.querySelector("#kpSrg").oninput = function () { doluluk = +this.value; ciz(); };
      alan.querySelectorAll("[data-kp]").forEach(function (b) { b.onclick = function () { konus(b.getAttribute("data-kp")); }; });
    }
    ciz();
  }

  /* ---- 6) Desenler, Şekiller & Malzemeler ---- */
  function desenCiz(alan, konus) {
    alan.innerHTML =
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px">' +
        DESENLER.map(function (d) {
          return '<button type="button" data-ds="' + esc(d.en + ". " + d.ex) + '" style="text-align:left;padding:10px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;cursor:pointer;font:inherit">' +
            '<svg viewBox="0 0 140 100" width="100%" style="height:82px;display:block;margin-bottom:6px">' + d.svg + '</svg>' +
            '<b style="font-size:15px;color:#1e1b4b;display:block">' + esc(d.en) + '</b>' +
            '<span style="font-size:12.5px;font-weight:700;color:#0f766e;display:block">' + esc(d.tr) + '</span>' +
            '<small style="font-size:12px;color:#334155">' + esc(d.ex) + '</small>' +
          '</button>';
        }).join("") +
      '</div>';
    alan.querySelectorAll("[data-ds]").forEach(function (b) { b.onclick = function () { sfx("tik"); konus(b.getAttribute("data-ds")); }; });
  }

  /* ==================== 7) CANLI "EYLEM YAP — ZAMANI GÖR!" SİMÜLATÖRÜ (+ SESLİ KOMUT) ==================== */
  var SANDBOX_EYLEMLER = [
    { id: "jump",   ad: "⬆️ Jump!",       komut: /\bjump\b/i,               simdi: "He IS JUMPING right now!",       bitti: "He JUST JUMPED!",            past: "He jumped two seconds ago.", tr: "Zıplıyor → Az önce zıpladı!" },
    { id: "sit",    ad: "🪑 Sit down!",   komut: /\bsit\b/i,                simdi: "He IS SITTING down on the chair.", bitti: "He HAS SAT down.",          past: "He sat down comfortably.", tr: "Oturuyor → Oturdu!" },
    { id: "wave",   ad: "👋 Wave!",       komut: /\bwave|hello|hi\b/i,      simdi: "He IS WAVING hello to you!",     bitti: "He HAS WAVED hello!",        past: "He waved at you.", tr: "El sallıyor → El salladı!" },
    { id: "window", ad: "🪟 Open window", komut: /\bwindow|open\b/i,        simdi: "He IS OPENING the window.",      bitti: "He HAS OPENED the window!",  past: "He opened the window for fresh air.", tr: "Pencereyi açıyor → Açtı!" },
    { id: "lamp",   ad: "💡 Toggle lamp", komut: /\blamp|light|dark|off|on\b/i, simdi: "He IS SWITCHING the lamp.", bitti: "He HAS SWITCHED the lamp!", past: "He turned the lamp off/on.", tr: "Lambayı açıyor/kapatıyor!" },
    { id: "rain",   ad: "🌧️ Make it rain",komut: /\brain|weather\b/i,       simdi: "It IS RAINING outside!",         bitti: "It HAS STARTED raining!",    past: "It rained outside the window.", tr: "Yağmur yağıyor!" },
    { id: "ball",   ad: "⚽ Drop ball",   komut: /\bball|drop|bounce\b/i,   simdi: "The ball IS BOUNCING!",          bitti: "He HAS DROPPED the ball!",   past: "He dropped the red ball.", tr: "Top zıplıyor → Topu düşürdü!" },
    { id: "push",   ad: "📦 Push box",    komut: /\bpush|box|move\b/i,      simdi: "He IS PUSHING the heavy box!",   bitti: "He HAS PUSHED the box!",     past: "He pushed the box across the floor.", tr: "Kutuyu itiyor → İtti!" }
  ];

  function sandboxKur(kap, opts) {
    if (!kap) return;
    opts = opts || {};
    var konus = opts.konus || function (t) {
      try { if (global.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t || "")); u.lang = "en-US"; u.rate = 0.94; speechSynthesis.speak(u); } } catch (e) {}
    };
    var aktif = null, faz = "hazir"; /* "hazir" | "simdi" | "bitti" */
    var durum = { lamba: true, pencereAcik: false, yagmur: false, oturdu: false, kutuX: 390 };
    var tmr = null;

    function eylemTetikle(id) {
      var e = SANDBOX_EYLEMLER.find(function (x) { return x.id === id; });
      if (!e) return;
      if (tmr) clearTimeout(tmr);
      aktif = e; faz = "simdi";
      if (id === "lamp") durum.lamba = !durum.lamba;
      if (id === "window") durum.pencereAcik = !durum.pencereAcik;
      if (id === "rain") durum.yagmur = !durum.yagmur;
      if (id === "sit") durum.oturdu = !durum.oturdu;
      if (id === "jump") durum.oturdu = false;
      if (id === "push") durum.kutuX = durum.kutuX > 420 ? 370 : 460;
      sfx("dogru");
      konus(e.simdi);
      ciz();
      tmr = setTimeout(function () {
        faz = "bitti";
        ciz();
      }, 2400);
    }

    function ciz() {
      var karanlik = !durum.lamba;
      var arka = karanlik ? "#1e293b" : "#fef9ec";
      var zemin = karanlik ? "#0f172a" : "#e2d2b8";
      var karY = durum.oturdu ? 18 : 0;
      var jumpAnim = (aktif && aktif.id === "jump" && faz === "simdi") ? '<animateTransform attributeName="transform" type="translate" values="0,0; 0,-48; 0,0" dur="0.75s" repeatCount="3"/>' : '';
      var waveAnim = (aktif && aktif.id === "wave" && faz === "simdi") ? '<animateTransform attributeName="transform" type="rotate" values="-28 240 162; 28 240 162; -28 240 162" dur="0.4s" repeatCount="5"/>' : '';
      var ballAnim = (aktif && aktif.id === "ball" && faz === "simdi") ? '<animate attributeName="cy" values="120;224;164;224;196;224" dur="1.8s" fill="freeze"/>' : '';

      kap.innerHTML =
        '<div class="pl-card">' +
          '<div class="pl-row" style="justify-content:space-between;margin-bottom:6px">' +
            '<h2>🎭 Canlı "Eylem Yap — Zamanı Gör!" Simülatörü</h2>' +
            '<span class="pl-badge ok">Present Continuous → Perfect → Past</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">Aşağıdaki bir eyleme bas veya <b>🎙️ Mikrofonla İngilizce komut söyle</b> (ör. <i>"Jump!"</i>, <i>"Open the window!"</i>, <i>"Make it rain!"</i>) — karakter hareket ederken zamanın canlı değişimini izle!</p>' +
          /* Canlı Zaman Bandı */
          '<div style="padding:12px 14px;border-radius:14px;margin-bottom:10px;border:2px solid ' + (faz === "simdi" ? "#f59e0b" : faz === "bitti" ? "#10b981" : "#6366f1") + ';background:' + (faz === "simdi" ? "#fef3c7" : faz === "bitti" ? "#dcfce7" : "#eef2ff") + ';color:#0f172a">' +
            (aktif
              ? (faz === "simdi"
                  ? '<div style="font-size:11.5px;font-weight:900;color:#92400e">⏳ ŞU AN OLUYOR (PRESENT CONTINUOUS)</div><div style="font-size:20px;font-weight:900">' + esc(aktif.simdi) + '</div><div style="font-size:13px;color:#78350f">' + esc(aktif.tr) + '</div>'
                  : '<div style="font-size:11.5px;font-weight:900;color:#065f46">✅ AZ ÖNCE BİTTİ (PRESENT PERFECT &amp; PAST SIMPLE)</div><div style="font-size:18px;font-weight:900">' + esc(aktif.bitti) + ' · <span style="color:#1d4ed8">' + esc(aktif.past) + '</span></div>')
              : '<div style="font-size:14.5px;font-weight:700;color:#312e81">👇 Bir eylem seç veya mikrofonla İngilizce komut ver — zaman farkını canlı gör!</div>') +
          '</div>' +
          /* Canlı Oda SVG */
          '<svg viewBox="0 0 580 270" width="100%" style="border-radius:16px;border:1.5px solid #cbd5e1;display:block;margin-bottom:12px">' +
            '<rect width="580" height="205" fill="' + arka + '"/>' +
            '<rect y="205" width="580" height="65" fill="' + zemin + '"/>' +
            /* Pencere */
            '<rect x="44" y="42" width="128" height="104" rx="8" fill="' + (durum.yagmur ? "#64748b" : "#bae6fd") + '" stroke="#92400e" stroke-width="6"/>' +
            (durum.pencereAcik
              ? '<rect x="148" y="42" width="24" height="104" fill="#fef3c7" opacity=".4"/><text x="108" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">OPEN</text>'
              : '<line x1="108" y1="42" x2="108" y2="146" stroke="#92400e" stroke-width="4"/><line x1="44" y1="94" x2="172" y2="94" stroke="#92400e" stroke-width="4"/>') +
            (durum.yagmur ? '<line x1="68" y1="54" x2="60" y2="94" stroke="#e0f2fe" stroke-width="3"><animate attributeName="y1" values="48;98;48" dur="0.7s" repeatCount="indefinite"/><animate attributeName="y2" values="76;126;76" dur="0.7s" repeatCount="indefinite"/></line><line x1="108" y1="54" x2="100" y2="94" stroke="#e0f2fe" stroke-width="3"><animate attributeName="y1" values="52;102;52" dur="0.6s" repeatCount="indefinite"/><animate attributeName="y2" values="80;130;80" dur="0.6s" repeatCount="indefinite"/></line><line x1="142" y1="54" x2="134" y2="94" stroke="#e0f2fe" stroke-width="3"><animate attributeName="y1" values="46;96;46" dur="0.8s" repeatCount="indefinite"/><animate attributeName="y2" values="74;124;74" dur="0.8s" repeatCount="indefinite"/></line>' : '<circle cx="136" cy="70" r="14" fill="#fde047"/>') +
            /* Lamba */
            '<line x1="290" y1="0" x2="290" y2="34" stroke="#475569" stroke-width="4"/>' +
            '<path d="M262 56 Q290 26 318 56 Z" fill="' + (durum.lamba ? "#f59e0b" : "#475569") + '"/>' +
            (durum.lamba ? '<polygon points="266,56 314,56 360,205 220,205" fill="#fde047" opacity=".16"/>' : '') +
            /* Sandalye */
            '<rect x="192" y="176" width="54" height="10" rx="4" fill="#92400e"/><rect x="194" y="138" width="10" height="44" rx="3" fill="#78350f"/><line x1="198" y1="186" x2="198" y2="232" stroke="#78350f" stroke-width="5"/><line x1="240" y1="186" x2="240" y2="232" stroke="#78350f" stroke-width="5"/>' +
            /* Kutu */
            '<rect x="' + durum.kutuX + '" y="174" width="66" height="58" rx="8" fill="#d97706" stroke="#78350f" stroke-width="3"/><text x="' + (durum.kutuX + 33) + '" y="208" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">BOX</text>' +
            /* Top */
            '<circle cx="342" cy="224" r="14" fill="#ef4444" stroke="#991b1b" stroke-width="2">' + ballAnim + '</circle>' +
            /* Karakter */
            '<g transform="translate(0,' + karY + ')">' +
              '<g>' + jumpAnim +
                '<circle cx="240" cy="116" r="18" fill="#4f46e5"/>' +
                '<circle cx="234" cy="113" r="2.5" fill="#fff"/><circle cx="246" cy="113" r="2.5" fill="#fff"/>' +
                '<path d="M233 122 Q240 128 247 122" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
                '<line x1="240" y1="134" x2="240" y2="188" stroke="#4f46e5" stroke-width="7" stroke-linecap="round"/>' +
                '<line x1="240" y1="152" x2="212" y2="174" stroke="#4f46e5" stroke-width="6" stroke-linecap="round"/>' +
                '<g><line x1="240" y1="152" x2="274" y2="132" stroke="#4f46e5" stroke-width="6" stroke-linecap="round"/>' + waveAnim + '</g>' +
                (durum.oturdu
                  ? '<path d="M240 188 L266 190 L266 216" fill="none" stroke="#312e81" stroke-width="7" stroke-linecap="round"/>'
                  : '<line x1="240" y1="188" x2="222" y2="232" stroke="#312e81" stroke-width="7" stroke-linecap="round"/><line x1="240" y1="188" x2="258" y2="232" stroke="#312e81" stroke-width="7" stroke-linecap="round"/>') +
              '</g>' +
            '</g>' +
          '</svg>' +
          '<div class="pl-row" style="margin-bottom:10px">' +
            SANDBOX_EYLEMLER.map(function (e) {
              return '<button type="button" class="pl-btn ' + (aktif && aktif.id === e.id ? "ok" : "sec") + '" data-sb="' + e.id + '" style="padding:7px 11px;font-size:13px">' + esc(e.ad) + '</button>';
            }).join("") +
            '<button type="button" class="pl-btn" id="sbMik" style="margin-left:auto">🎙️ Sesli Komut Söyle</button>' +
          '</div>' +
          '<div id="sbMikNot" style="font-size:13px;color:#475569"></div>' +
        '</div>';

      kap.querySelectorAll("[data-sb]").forEach(function (b) { b.onclick = function () { eylemTetikle(b.getAttribute("data-sb")); }; });
      kap.querySelector("#sbMik").onclick = function () {
        var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
        var not = kap.querySelector("#sbMikNot");
        if (!SR) { not.textContent = "Bu tarayıcıda sesli komut desteklenmiyor; düğmelere basarak tüm eylemleri oynatabilirsin."; return; }
        var btn = this; btn.disabled = true; btn.textContent = "🔴 Dinliyorum (ör. Jump / Open window)…";
        try {
          var rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
          rec.onresult = function (ev) {
            var txt = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
            not.textContent = 'Duyulan: "' + txt + '"';
            var es = SANDBOX_EYLEMLER.find(function (x) { return x.komut.test(txt); });
            if (es) { yay(true, "konusma", es.id, txt); eylemTetikle(es.id); }
            else { sfx("yanlis"); not.textContent = 'Duyulan: "' + txt + '" — Örnek komutlar: Jump, Sit down, Wave, Open window, Turn off lamp, Make it rain, Drop ball, Push box.'; }
          };
          rec.onend = function () { btn.disabled = false; btn.textContent = "🎙️ Sesli Komut Söyle"; };
          rec.onerror = function () { btn.disabled = false; btn.textContent = "🎙️ Sesli Komut Söyle"; };
          rec.start();
        } catch (e) { btn.disabled = false; btn.textContent = "🎙️ Sesli Komut Söyle"; }
      };
    }
    ciz();
  }

  global.DHKavramAtlas = {
    SURUM: "1",
    ZIT_SIFATLAR: ZIT_SIFATLAR,
    VUCUT_BOLGELER: VUCUT_BOLGELER,
    DUYGULAR: DUYGULAR,
    KAPLAR: KAPLAR,
    DESENLER: DESENLER,
    SANDBOX_EYLEMLER: SANDBOX_EYLEMLER,
    saatIngilizce: saatIngilizce,
    atlasKur: atlasKur,
    sandboxKur: sandboxKur
  };
})(typeof window !== "undefined" ? window : globalThis);
