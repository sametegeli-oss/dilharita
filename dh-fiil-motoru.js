/* dh-fiil-motoru.js — 310+ Hareket Fiili & 881 Öbek Fiil Animasyon Motoru (v2)
   =================================================================================
   1) 310+ Hareket & Eylem Fiili — 10 eksiksiz kategori (Beden, El/Nesne, Yüz/Mimik,
      Mutfak, Doğa/Hava, Ulaşım, Spor, Ev/Teknoloji, Sosyal/İş, Zihin/İletişim),
      her biri V1/V2/V3, IPA, Türkçe anlam, örnek cümle, zıt fiil eşleşmesi ve
      insan figürü / el / yüz / nesne / doğa tabanlı canlı SMIL animasyonuyla!
   2) data/phrasal-verbs.json'daki TÜM 881 öbek fiili anında yükler (= 1.190+ fiil).
   3) Yavaşlatma (0.5x / 1x), FSRS Akıllı Tekrar'a tek tık / quiz hatasında otomatik ekleme.
   4) 3 Mod: 📚 Tüm Fiiller Atlası · 🧩 Fiil+Edat Birleştirici · 🎯 Hareketi Tahmin Et Quiz'i.
   5) Dışarıya `cumledeFiilBul(en)` sunar → Dil Sahne, Tekrar ve Hata Defteri kartlarında
      otomatik mini hareket animasyonu göstermek için!
*/
(function (global) {
  "use strict";
  if (global.DHFiilMotoru && global.DHFiilMotoru.SURUM === "3") return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ==================== 1) 10 KATEGORİDE 310+ HAREKET FİİLİ ====================
     Format: [v1, v2, v3, ipa, tr, örnek, hareketTipi, kategori, zıtFiil?] */
  var KATEGORILER = [
    { id: "beden", ad: "🏃 Beden & Hareket" },
    { id: "el", ad: "✋ El & Nesne" },
    { id: "mimik", ad: "😀 Mimik & İletişim" },
    { id: "mutfak", ad: "🍳 Mutfak & Yeme" },
    { id: "doga", ad: "🌦️ Doğa & Fizik" },
    { id: "ulasim", ad: "🚗 Ulaşım & Yol" },
    { id: "spor", ad: "⚽ Spor & Oyun" },
    { id: "ev", ad: "💻 Ev & Teknoloji" },
    { id: "sosyal", ad: "🛍️ Alışveriş & İş" },
    { id: "zihin", ad: "🧠 Zihin & Günlük" }
  ];

  var TEMEL_HAM = [
    /* --- 1) BEDEN & HAREKET (40) --- */
    ["walk","walked","walked","/wɔːk/","yürümek","We walked along the river at sunset.","stick-walk","beden","run"],
    ["run","ran","run","/rʌn/","koşmak","She runs in the park every morning.","stick-run","beden","walk"],
    ["jog","jogged","jogged","/dʒɑːɡ/","tempolu koşmak","He jogs three kilometers before breakfast.","stick-run","beden","sprint"],
    ["sprint","sprinted","sprinted","/sprɪnt/","son sürat koşmak","She sprinted to catch the last train.","stick-run","beden","walk"],
    ["jump","jumped","jumped","/dʒʌmp/","zıplamak","The kids jumped over the puddle.","stick-jump","beden","crouch"],
    ["hop","hopped","hopped","/hɑːp/","tek ayakla zıplamak","The rabbit hopped across the grass.","bounce","beden"],
    ["leap","leapt","leapt","/liːp/","uzun sıçramak","The cat leapt onto the high shelf.","over","beden"],
    ["crawl","crawled","crawled","/krɔːl/","emeklemek, sürünmek","The baby crawled toward the bright toy.","crawl","beden","stand"],
    ["kneel","knelt","knelt","/niːl/","diz çökmek","He knelt down to tie his shoelace.","sit-anim","beden","stand"],
    ["crouch","crouched","crouched","/kraʊtʃ/","çömelmek","She crouched to pet the little dog.","sit-anim","beden","stretch"],
    ["stretch","stretched","stretched","/strɛtʃ/","esnemek, gerinmek","Always stretch your muscles after running.","stretch","beden","crouch"],
    ["bend","bent","bent","/bɛnd/","eğilmek, bükmek","Bend your knees when lifting heavy boxes.","bend","beden","stretch"],
    ["lean","leaned","leaned","/liːn/","yaslanmak, eğilmek","Don't lean against the wet paint.","lean","beden"],
    ["balance","balanced","balanced","/ˈbæl.əns/","dengede durmak","She balanced gracefully on one foot.","seesaw","beden","fall"],
    ["trip","tripped","tripped","/trɪp/","tökezlemek","Be careful not to trip on that loose cable.","fall-anim","beden"],
    ["slip","slipped","slipped","/slɪp/","ayağı kaymak","He almost slipped on the icy sidewalk.","slide-down","beden"],
    ["stumble","stumbled","stumbled","/ˈstʌm.bəl/","sendelemek","I stumbled in the dark hallway.","lean","beden"],
    ["fall","fell","fallen","/fɔːl/","düşmek","Autumn leaves fall gently to the ground.","fall-anim","beden","rise"],
    ["climb","climbed","climbed","/klaɪm/","tırmanmak","They climbed to the top of the hill.","up-step","beden","descend"],
    ["descend","descended","descended","/dɪˈsɛnd/","inmek, alçalmak","The hikers descended before dark.","down-step","beden","climb"],
    ["march","marched","marched","/mɑːrtʃ/","uygun adım yürümek","The band marched down the main avenue.","stick-walk","beden"],
    ["tiptoe","tiptoed","tiptoed","/ˈtɪp.toʊ/","parmak ucunda yürümek","She tiptoed past the sleeping baby.","stick-walk","beden"],
    ["limp","limped","limped","/lɪmp/","topallamak","He limped off the field with a sore ankle.","lean","beden"],
    ["skip","skipped","skipped","/skɪp/","sekerek gitmek, atlamak","The child skipped happily down the path.","bounce","beden"],
    ["spin","spun","spun","/spɪn/","kendi etrafında dönmek","The dancer spun smoothly on stage.","spin","beden"],
    ["turn","turned","turned","/tɜːrn/","dönmek, çevirmek","Turn left at the second traffic light.","spin","beden"],
    ["dive","dived","dived","/daɪv/","dalmak","She dived cleanly into the deep pool.","slide-down","beden","rise"],
    ["swim","swam","swum","/swɪm/","yüzmek","He swam across the pool in thirty seconds.","wave-move","beden"],
    ["float","floated","floated","/floʊt/","suyun üstünde yüzmek","Wood floats on water while iron sinks.","float","beden","sink"],
    ["sink","sank","sunk","/sɪŋk/","batmak","The heavy stone sank to the bottom.","drop","beden","float"],
    ["sit","sat","sat","/sæt/","oturmak","Come in and sit wherever you like.","sit-anim","beden","stand"],
    ["stand","stood","stood","/stænd/","ayakta durmak, kalkmak","Everyone stood up to applaud.","stand-anim","beden","sit"],
    ["lie","lay","lain","/laɪ/","uzanmak, yatmak","I like to lie in the hammock on Sundays.","float","beden","stand"],
    ["slide","slid","slid","/slaɪd/","kaymak","The kids slid down the snowy hill.","slide-down","beden"],
    ["swing","swung","swung","/swɪŋ/","sallanmak","Children love to swing at the playground.","pendulum","beden"],
    ["dance","danced","danced","/dæns/","dans etmek","They danced all evening at the wedding.","stick-jump","beden"],
    ["bow","bowed","bowed","/baʊ/","eğilerek selam vermek","The violinist bowed to the audience.","bend","beden"],
    ["chase","chased","chased","/tʃeɪs/","kovalamak","The puppy chased the rolling tennis ball.","follow","beden","escape"],
    ["escape","escaped","escaped","/ɪˈskeɪp/","kaçmak, kurtulmak","The bird escaped from the open cage.","out","beden","catch"],
    ["follow","followed","followed","/ˈfɑː.loʊ/","takip etmek","Please follow the signs to Gate 12.","follow","beden","lead"],

    /* --- 2) EL, KAVRAMA & NESNE EYLEMLERİ (42) --- */
    ["push","pushed","pushed","/pʊʃ/","itmek","Push the door firmly to open it.","push","el","pull"],
    ["pull","pulled","pulled","/pʊl/","çekmek","Pull the handle toward you.","pull","el","push"],
    ["lift","lifted","lifted","/lɪft/","kaldırmak","Can you help me lift this heavy box?","lift-up","el","drop"],
    ["drop","dropped","dropped","/drɑːp/","düşürmek, bırakmak","Be careful not to drop your phone!","drop","el","lift"],
    ["throw","threw","thrown","/θroʊ/","fırlatmak, atmak","He threw the ball across the yard.","over","el","catch"],
    ["catch","caught","caught","/kætʃ/","yakalamak","She caught the keys with one hand.","catch","el","throw"],
    ["carry","carried","carried","/ˈkær.i/","taşımak","She carried two bags of groceries upstairs.","move-right","el"],
    ["hold","held","held","/hoʊld/","tutmak","Hold the handrail on the escalator.","pulse-center","el","release"],
    ["grab","grabbed","grabbed","/ɡræb/","kapmak, sıkıca yakalamak","Grab your umbrella—it's starting to pour!","catch","el","release"],
    ["release","released","released","/rɪˈliːs/","serbest bırakmak","Release the button once the light turns green.","out","el","grab"],
    ["squeeze","squeezed","squeezed","/skwiːz/","sıkmak","Squeeze fresh lemon juice over the fish.","squeeze","el"],
    ["pinch","pinched","pinched","/pɪntʃ/","çimdiklemek, tutam almak","Add a pinch of salt and pinch the dough edges.","squeeze","el"],
    ["poke","poked","poked","/poʊk/","dürtmek","Poke the cake with a toothpick to check if it's done.","push","el"],
    ["scratch","scratched","scratched","/skrætʃ/","kaşımak, çizmek","Don't scratch the screen with your keys.","shake","el"],
    ["rub","rubbed","rubbed","/rʌb/","ovmak, sürtmek","He rubbed his cold hands together.","together","el"],
    ["wipe","wiped","wiped","/waɪp/","silmek (bezle)","Wipe the kitchen counter with a damp cloth.","wipe","el"],
    ["scrub","scrubbed","scrubbed","/skrʌb/","ovarak temizlemek","Scrub the pan gently with warm soapy water.","wipe","el"],
    ["open","opened","opened","/ˈoʊ.pən/","açmak","Could you open the window for fresh air?","apart","el","close"],
    ["close","closed","closed","/kloʊz/","kapatmak","Please close the lid tightly.","together","el","open"],
    ["fold","folded","folded","/foʊld/","katlamak","He folded the letter and put it in his pocket.","together","el","unfold"],
    ["unfold","unfolded","unfolded","/ʌnˈfoʊld/","katını açmak","Unfold the map on the dining table.","apart","el","fold"],
    ["wrap","wrapped","wrapped","/ræp/","sarmak, paketlemek","She wrapped the birthday gift in blue paper.","around","el","unwrap"],
    ["unwrap","unwrapped","unwrapped","/ʌnˈræp/","paketini açmak","The child eagerly unwrapped the present.","apart","el","wrap"],
    ["tie","tied","tied","/taɪ/","bağlamak (ip/ayakkabı)","Tie your shoelaces before running.","together","el","untie"],
    ["untie","untied","untied","/ʌnˈtaɪ/","çözmek (düğüm)","He untied the boat from the wooden dock.","apart","el","tie"],
    ["zip","zipped","zipped","/zɪp/","fermuar çekmek","Zip up your coat—it's freezing outside.","up","el","unzip"],
    ["unzip","unzipped","unzipped","/ʌnˈzɪp/","fermuar açmak","Unzip your backpack at airport security.","down","el","zip"],
    ["cut","cut","cut","/kʌt/","kesmek","Cut the bread into thin slices.","cut-anim","el"],
    ["tear","tore","torn","/tɛr/","yırtmak","Don't tear the receipt—you might need it.","shatter","el"],
    ["break","broke","broken","/breɪk/","kırmak","He accidentally broke his favorite mug.","shatter","el","fix"],
    ["smash","smashed","smashed","/smæʃ/","parçalamak, ezmek","The glass slipped and smashed on the tiles.","shatter","el"],
    ["crush","crushed","crushed","/krʌʃ/","ezmek","Crush two cloves of garlic for the sauce.","squeeze","el"],
    ["build","built","built","/bɪld/","inşa etmek","They built a small cabin by the lake.","stack-up","el","break"],
    ["fix","fixed","fixed","/fɪks/","tamir etmek","The mechanic fixed the brakes in an hour.","gear","el","break"],
    ["hammer","hammered","hammered","/ˈhæm.ər/","çekiçle çakmak","He hammered a nail into the wooden frame.","hammer","el"],
    ["saw","sawed","sawn","/sɔː/","testere ile kesmek","Saw the plank cleanly along the pencil line.","wipe","el"],
    ["drill","drilled","drilled","/drɪl/","matkapla delmek","Drill two small holes to hang the shelf.","through","el"],
    ["screw","screwed","screwed","/skruː/","vidalamak","Screw the legs tightly onto the desk.","spin","el"],
    ["glue","glued","glued","/ɡluː/","yapıştırmak","She glued the broken handle back on.","together","el"],
    ["paint","painted","painted","/peɪnt/","boyamak","We painted the living room walls warm white.","wipe","el"],
    ["dig","dug","dug","/dɪɡ/","kazmak","The dog dug a deep hole in the garden.","down-step","el"],
    ["plant","planted","planted","/plænt/","dikmek (fidan/tohum)","We planted tomatoes on the balcony.","grow-plant","el"],

    /* --- 3) YÜZ İFADELERİ, MİMİK & İLETİŞİM (35) --- */
    ["smile","smiled","smiled","/smaɪl/","gülümsemek","She smiled warmly as we walked in.","face-smile","mimik","frown"],
    ["laugh","laughed","laughed","/læf/","kahkaha atmak, gülmek","We laughed so hard at his story.","face-laugh","mimik","cry"],
    ["frown","frowned","frowned","/fraʊn/","kaş çatmak","He frowned when he saw the unexpected bill.","face-frown","mimik","smile"],
    ["cry","cried","cried","/kraɪ/","ağlamak","The baby cried until she was picked up.","face-cry","mimik","laugh"],
    ["wink","winked","winked","/wɪŋk/","göz kırpmak","He winked to show he was only joking.","face-wink","mimik"],
    ["blink","blinked","blinked","/blɪŋk/","göz kırpıştırmak","She blinked in the bright morning sunlight.","face-blink","mimik"],
    ["stare","stared","stared","/stɛr/","dik dik bakmak","It's impolite to stare at strangers.","face-stare","mimik","glance"],
    ["glance","glanced","glanced","/ɡlæns/","kısaca göz atmak","She glanced at her watch during the meeting.","scan","mimik","stare"],
    ["yawn","yawned","yawned","/jɔːn/","esnemek (uyku)","He yawned widely after a long flight.","face-yawn","mimik"],
    ["sneeze","sneezed","sneezed","/sniːz/","hapşırmak","Cover your nose when you sneeze.","burst","mimik"],
    ["cough","coughed","coughed","/kɔːf/","öksürmek","She coughed softly to get their attention.","sound-wave","mimik"],
    ["sigh","sighed","sighed","/saɪ/","iç çekmek","He sighed with relief when the exam ended.","wind","mimik"],
    ["gasp","gasped","gasped","/ɡæsp/","şaşkınlıkla nefes kesilmek","Everyone gasped at the sudden fireworks.","face-surprised","mimik"],
    ["blush","blushed","blushed","/blʌʃ/","yüzü kızarmak","She blushed when the manager praised her.","face-blush","mimik"],
    ["nod","nodded","nodded","/nɑːd/","başını sallayıp onaylamak","He nodded quietly to show agreement.","nod","mimik"],
    ["shrug","shrugged","shrugged","/ʃrʌɡ/","omuz silkmek","She shrugged because she didn't know the answer.","shrug","mimik"],
    ["wave","waved","waved","/weɪv/","el sallamak","They waved goodbye from the train window.","wave-hand","mimik"],
    ["clap","clapped","clapped","/klæp/","alkışlamak","The crowd clapped loudly after the speech.","together","mimik"],
    ["point","pointed","pointed","/pɔɪnt/","parmakla işaret etmek","He pointed toward the museum entrance.","point","mimik"],
    ["hug","hugged","hugged","/hʌɡ/","sarılmak","The old friends hugged warmly at the airport.","together","mimik"],
    ["shake","shook","shaken","/ʃeɪk/","sallamak, el sıkışmak","They shook hands to seal the agreement.","shake","mimik"],
    ["speak","spoke","spoken","/spiːk/","konuşmak","She speaks three languages fluently.","sound-wave","mimik"],
    ["say","said","said","/seɪ/","söylemek","What did he say about the schedule?","sound-wave","mimik"],
    ["tell","told","told","/tɛl/","anlatmak, bildirmek","Tell me what happened at the airport.","sound-wave","mimik"],
    ["whisper","whispered","whispered","/ˈwɪs.pər/","fısıldamak","She whispered the answer in my ear.","sound-soft","mimik","shout"],
    ["shout","shouted","shouted","/ʃaʊt/","bağırmak","Don't shout—I can hear you clearly.","burst","mimik","whisper"],
    ["whistle","whistled","whistled","/ˈwɪs.əl/","ıslık çalmak","He whistled a cheerful tune while cooking.","sound-wave","mimik"],
    ["sing","sang","sung","/sɪŋ/","şarkı söylemek","She sang softly while driving home.","sound-wave","mimik"],
    ["cheer","cheered","cheered","/tʃɪr/","tezahürat yapmak","The fans cheered when the ball went in.","sparkle","mimik"],
    ["ask","asked","asked","/æsk/","sormak, istemek","Don't hesitate to ask if anything is unclear.","bounce","mimik","answer"],
    ["answer","answered","answered","/ˈæn.sər/","cevaplamak","She answered every question calmly.","back","mimik","ask"],
    ["listen","listened","listened","/ˈlɪs.ən/","dinlemek","Listen carefully to the stress in each word.","sound-wave","mimik"],
    ["hear","heard","heard","/hɪr/","duymak","Did you hear the thunder last night?","sound-wave","mimik"],
    ["see","saw","seen","/siː/","görmek","I saw an old friend on the subway.","scan","mimik"],
    ["watch","watched","watched","/wɑːtʃ/","izlemek","We watched a documentary about oceans.","scan","mimik"],

    /* --- 4) MUTFAK, YEME & İÇME (28) --- */
    ["cook","cooked","cooked","/kʊk/","yemek pişirmek","He cooked pasta with fresh basil.","bubble","mutfak"],
    ["boil","boiled","boiled","/bɔɪl/","kaynatmak","Boil the water before adding the noodles.","bubble","mutfak","freeze"],
    ["fry","fried","fried","/fraɪ/","kızartmak (tavada)","Fry the onions in olive oil until golden.","flame","mutfak"],
    ["bake","baked","baked","/beɪk/","fırında pişirmek","She baked fresh sourdough bread on Sunday.","glow","mutfak"],
    ["grill","grilled","grilled","/ɡrɪl/","ızgara yapmak","We grilled vegetables on the balcony.","flame","mutfak"],
    ["roast","roasted","roasted","/roʊst/","fırında kızartmak","Roast the potatoes with rosemary for 30 minutes.","flame","mutfak"],
    ["steam","steamed","steamed","/stiːm/","buharda pişirmek","Steam the broccoli so it stays crisp.","bubble","mutfak"],
    ["pour","poured","poured","/pɔːr/","dökmek (sıvı)","She poured hot tea into two cups.","pour","mutfak"],
    ["spill","spilled","spilled","/spɪl/","kazayla dökmek","Oops, I spilled coffee on my notebook!","drop","mutfak"],
    ["splash","splashed","splashed","/splæʃ/","sıçratmak","The kids splashed water in the pool.","burst","mutfak"],
    ["stir","stirred","stirred","/stɜːr/","kaşıkla karıştırmak","Stir the soup slowly so it doesn't stick.","spin","mutfak"],
    ["mix","mixed","mixed","/mɪks/","karıştırmak","Mix the flour and eggs until smooth.","spin","mutfak"],
    ["whisk","whisked","whisked","/wɪsk/","çırpmak","Whisk the eggs vigorously for the omelet.","spin","mutfak"],
    ["chop","chopped","chopped","/tʃɑːp/","doğramak (küp/iri)","Chop the tomatoes on the wooden board.","cut-anim","mutfak"],
    ["slice","sliced","sliced","/slaɪs/","dilimlemek","Slice the cucumber very thinly.","cut-anim","mutfak"],
    ["peel","peeled","peeled","/piːl/","kabuğunu soymak","Peel the apples before making the pie.","apart","mutfak"],
    ["grate","grated","grated","/ɡreɪt/","rendelemek","Grate some parmesan cheese over the pasta.","wipe","mutfak"],
    ["spread","spread","spread","/sprɛd/","sürmek (tereyağı/reçel)","Spread butter evenly on warm toast.","wipe","mutfak"],
    ["sprinkle","sprinkled","sprinkled","/ˈsprɪŋ.kəl/","serpmek","Sprinkle cinnamon on top of the latte.","rain","mutfak"],
    ["toast","toasted","toasted","/toʊst/","ekmek kızartmak","Toast two slices of rye bread for breakfast.","up","mutfak"],
    ["eat","ate","eaten","/iːt/","yemek yemek","Let's eat something light before the flight.","bounce","mutfak"],
    ["drink","drank","drunk","/drɪŋk/","içmek","Drink plenty of water during the day.","pour","mutfak"],
    ["sip","sipped","sipped","/sɪp/","yudumlamak","She sipped her espresso slowly by the window.","pour","mutfak"],
    ["chew","chewed","chewed","/tʃuː/","çiğnemek","Chew your food thoroughly for good digestion.","squeeze","mutfak"],
    ["swallow","swallowed","swallowed","/ˈswɑː.loʊ/","yutmak","Swallow the tablet with a full glass of water.","down","mutfak"],
    ["taste","tasted","tasted","/teɪst/","tadına bakmak","Taste the sauce to see if it needs salt.","sparkle","mutfak"],
    ["rinse","rinsed","rinsed","/rɪns/","durulamak","Rinse the strawberries under cold water.","rain","mutfak"],
    ["serve","served","served","/sɜːrv/","servis etmek","Serve the soup hot with crusty bread.","transfer-right","mutfak"],

    /* --- 5) DOĞA, HAVA & FİZİKSEL DEĞİŞİM (30) --- */
    ["rain","rained","rained","/reɪn/","yağmur yağmak","It rained steadily all afternoon.","rain","doga"],
    ["snow","snowed","snowed","/snoʊ/","kar yağmak","It snowed heavily in the mountains last night.","snow","doga"],
    ["thunder","thundered","thundered","/ˈθʌn.dər/","gök gürlemek","It thundered loudly right before the storm.","lightning","doga"],
    ["shine","shone","shone","/ʃaɪn/","parlamak (güneş)","The sun shone brightly all afternoon.","sun-shine","doga"],
    ["glow","glowed","glowed","/ɡloʊ/","ışıldamak","City lights glowed across the Bosphorus.","glow","doga"],
    ["rise","rose","risen","/raɪz/","yükselmek, doğmak","The sun rises earlier in summer.","up","doga","set"],
    ["set","set","set","/sɛt/","batmak (güneş), kurmak","The sun set behind the hills at seven.","down","doga","rise"],
    ["blow","blew","blown","/bloʊ/","esmek, üflemek","A cool breeze blew off the sea.","wind","doga"],
    ["freeze","froze","frozen","/friːz/","donmak","The lake froze solid in January.","sparkle","doga","melt"],
    ["melt","melted","melted","/mɛlt/","erimek","The snow melted quickly in the warm sun.","drop","doga","freeze"],
    ["burn","burned","burned","/bɜːrn/","yanmak","Keep the heat low so the garlic doesn't burn.","flame","doga"],
    ["smoke","smoked","smoked","/smoʊk/","duman tütmek","The chimney smoked gently in the winter air.","bubble","doga"],
    ["explode","exploded","exploded","/ɪkˈsploʊd/","patlamak","The balloon exploded with a loud pop.","burst","doga"],
    ["grow","grew","grown","/ɡroʊ/","büyümek, gelişmek","The sunflower grew taller every week.","grow-plant","doga","shrink"],
    ["shrink","shrank","shrunk","/ʃrɪŋk/","küçülmek, çekmek","My wool sweater shrank in hot water.","shrink","doga","grow"],
    ["expand","expanded","expanded","/ɪkˈspænd/","genişlemek","Metal expands slightly when heated.","grow","doga","shrink"],
    ["bloom","bloomed","bloomed","/bluːm/","çiçek açmak","Tulips bloom across Istanbul in April.","grow-plant","doga","wilt"],
    ["wilt","wilted","wilted","/wɪlt/","solmak (çiçek)","The flowers wilted without fresh water.","bend","doga","bloom"],
    ["sprout","sprouted","sprouted","/spraʊt/","filizlenmek","Little green shoots sprouted in spring.","grow-plant","doga"],
    ["crack","cracked","cracked","/kræk/","çatlamak","The dry earth cracked under the hot sun.","shatter","doga"],
    ["shatter","shattered","shattered","/ˈʃæt.ər/","paramparça olmak","The vase fell and shattered into pieces.","shatter","doga"],
    ["bounce","bounced","bounced","/baʊns/","zekmek, sekmek","The basketball bounced high off the floor.","bounce","doga"],
    ["roll","rolled","rolled","/roʊl/","yuvarlanmak","The coin rolled under the sofa.","roll","doga"],
    ["vibrate","vibrated","vibrated","/ˈvaɪ.breɪt/","titreşmek","My phone vibrated on the wooden desk.","shake","doga"],
    ["drip","dripped","dripped","/drɪp/","damlamak","The kitchen faucet dripped all night.","drop","doga"],
    ["leak","leaked","leaked","/liːk/","sızdırmak, akıtmak","Water leaked through the old roof.","drop","doga"],
    ["overflow","overflowed","overflowed","/ˌoʊ.vərˈfloʊ/","taşmak","The river overflowed after three days of rain.","bubble","doga"],
    ["evaporate","evaporated","evaporated","/ɪˈvæp.ə.reɪt/","buharlaşmak","Puddles evaporate quickly in sunny weather.","bubble","doga"],
    ["rust","rusted","rusted","/rʌst/","paslanmak","Left in the rain, the old chain rusted.","fade-away","doga"],
    ["fade","faded","faded","/feɪd/","solmak (renk/ses)","The bright red curtain faded in the sun.","fade-away","doga"],

    /* --- 6) ULAŞIM, TRAFİK & YOLCULUK (28) --- */
    ["drive","drove","driven","/draɪv/","araba sürmek","She drives to work every weekday.","car-go","ulasim"],
    ["park","parked","parked","/pɑːrk/","park etmek","We parked two blocks away from the café.","car-park","ulasim"],
    ["reverse","reversed","reversed","/rɪˈvɜːrs/","geri gitmek (araç)","Reverse slowly out of the narrow garage.","back","ulasim"],
    ["brake","braked","braked","/breɪk/","fren yapmak","He braked suddenly for a crossing pedestrian.","stop","ulasim","accelerate"],
    ["accelerate","accelerated","accelerated","/ækˈsɛl.ə.reɪt/","hızlanmak","The train accelerated smoothly out of the station.","car-go","ulasim","brake"],
    ["steer","steered","steered","/stɪr/","direksiyonu çevirmek","Steer gently around the sharp curve.","spin","ulasim"],
    ["overtake","overtook","overtaken","/ˌoʊ.vərˈteɪk/","sollamak","Never overtake on a blind hill.","over","ulasim"],
    ["fly","flew","flown","/flaɪ/","uçmak","We flew directly from Istanbul to Vienna.","plane-fly","ulasim"],
    ["land","landed","landed","/lænd/","iniş yapmak (uçak)","The flight landed ten minutes ahead of schedule.","slide-down","ulasim"],
    ["board","boarded","boarded","/bɔːrd/","uçağa/trene binmek","Passengers in Group 1 may now board.","in","ulasim"],
    ["sail","sailed","sailed","/seɪl/","yelken açmak, denizde gitmek","The ferry sailed smoothly across the strait.","wave-move","ulasim"],
    ["row","rowed","rowed","/roʊ/","kürek çekmek","We rowed a small wooden boat on the lake.","wave-move","ulasim"],
    ["ride","rode","ridden","/raɪd/","bisiklet/motosiklet/ata binmek","He rode his bike through the quiet street.","car-go","ulasim"],
    ["pedal","pedaled","pedaled","/ˈpɛd.əl/","pedal çevirmek","Pedal harder to get up the steep slope.","spin","ulasim"],
    ["hike","hiked","hiked","/haɪk/","doğa yürüyüşü yapmak","They hiked along the coastal trail.","up-step","ulasim"],
    ["cross","crossed","crossed","/krɔːs/","karşıdan karşıya geçmek","Look both ways before you cross the street.","through","ulasim"],
    ["arrive","arrived","arrived","/əˈraɪv/","varmak, ulaşmak","The train arrived right on schedule.","in","ulasim","leave"],
    ["depart","departed","departed","/dɪˈpɑːrt/","hareket etmek, ayrılmak","Flight TK14 departs from Gate B8.","out","ulasim","arrive"],
    ["leave","left","left","/liːv/","ayrılmak, çıkmak","We left the office around six o'clock.","out","ulasim","arrive"],
    ["pack","packed","packed","/pæk/","bavul toplamak","Pack a light raincoat just in case.","in","ulasim","unpack"],
    ["unpack","unpacked","unpacked","/ʌnˈpæk/","bavul açmak","We unpacked as soon as we reached the hotel.","out","ulasim","pack"],
    ["queue","queued","queued","/kjuː/","sıraya girmek","Tourists queued outside the gallery.","follow","ulasim"],
    ["commute","commuted","commuted","/kəˈmjuːt/","işe gidip gelmek","She commutes by metro every morning.","transfer-right","ulasim"],
    ["navigate","navigated","navigated","/ˈnæv.ɪ.ɡeɪt/","yön bulmak","He navigated the old city using a paper map.","around","ulasim"],
    ["detour","detoured","detoured","/ˈdiː.tʊr/","dolambaçlı yoldan gitmek","Roadwork forced us to detour around the square.","over","ulasim"],
    ["stop","stopped","stopped","/stɑːp/","durmak","The bus stopped right in front of the hotel.","stop","ulasim","go"],
    ["go","went","gone","/ɡoʊ/","gitmek","Let's go to the seaside this weekend.","move-right","ulasim","come"],
    ["come","came","come","/kʌm/","gelmek","Come over whenever you're free!","in","ulasim","go"],

    /* --- 7) SPOR & OYUN (24) --- */
    ["kick","kicked","kicked","/kɪk/","tekmelemek, şut çekmek","He kicked the soccer ball into the top corner.","over","spor"],
    ["dribble","dribbled","dribbled","/ˈdrɪb.əl/","top sürmek","She dribbled past two defenders smoothly.","bounce","spor"],
    ["pass","passed","passed","/pæs/","pas vermek","Pass the ball to the open player on the wing.","transfer-right","spor"],
    ["shoot","shot","shot","/ʃuːt/","şut / atış yapmak","He shot from outside the penalty box.","fly-right","spor"],
    ["score","scored","scored","/skɔːr/","gol / sayı atmak","Our team scored in the final minute!","sparkle","spor"],
    ["pitch","pitched","pitched","/pɪtʃ/","top atmak (beyzbol)","She pitched a fastball right down the middle.","fly-right","spor"],
    ["hit","hit","hit","/hɪt/","vurmak","Hit the tennis ball right over the net.","push","spor"],
    ["block","blocked","blocked","/blɑːk/","engellemek, bloklamak","The goalkeeper blocked the penalty kick.","stop","spor"],
    ["tackle","tackled","tackled","/ˈtæk.əl/","müdahale etmek, top kapmak","He made a clean tackle near midfield.","together","spor"],
    ["box","boxed","boxed","/bɑːks/","boks yapmak","She boxes twice a week for fitness.","push","spor"],
    ["squat","squatted","squatted","/skwɑːt/","çömelme (squat) yapmak","Keep your back straight when you squat.","sit-anim","spor"],
    ["stretch","stretched","stretched","/strɛtʃ/","esneme hareketi yapmak","Stretch for five minutes before lifting.","stretch","spor"],
    ["surf","surfed","surfed","/sɜːrf/","sörf yapmak","He learned to surf on the Atlantic coast.","wave-move","spor"],
    ["ski","skied","skied","/skiː/","kayak yapmak","They skied down the pine-lined slope.","slide-down","spor"],
    ["skate","skated","skated","/skeɪt/","paten kaymak","Children skated around the winter rink.","move-right","spor"],
    ["race","raced","raced","/reɪs/","yarışmak","Two runners raced toward the finish line.","stick-run","spor"],
    ["win","won","won","/wɪn/","kazanmak","Our team won the regional tournament.","sparkle","spor","lose"],
    ["lose","lost","lost","/luːz/","kaybetmek","Even when you lose, you learn something.","fade-away","spor","win"],
    ["draw","drew","drawn","/drɔː/","berabere kalmak / çizmek","The match ended in a 1–1 draw.","seesaw","spor"],
    ["train","trained","trained","/treɪn/","antrenman yapmak","She trained six months for the marathon.","lift-up","spor"],
    ["aim","aimed","aimed","/eɪm/","nişan almak, hedeflemek","Aim carefully at the center of the target.","for","spor"],
    ["roll","rolled","rolled","/roʊl/","yuvarlamak (bowling)","He rolled a strike on his very first frame.","roll","spor"],
    ["climb","climbed","climbed","/klaɪm/","tırmanış yapmak","She climbs indoors at the bouldering gym.","up-step","spor"],
    ["lead","led","led","/liːd/","önde gitmek, liderlik etmek","She led the race from start to finish.","move-right","spor","follow"],

    /* --- 8) EV, OFİS, TEKNOLOJİ & GÜNLÜK RUTİN (35) --- */
    ["type","typed","typed","/taɪp/","klavyeyle yazmak","She typed the reply in under a minute.","write","ev"],
    ["click","clicked","clicked","/klɪk/","tıklamak","Click the green button to save changes.","pulse-center","ev"],
    ["scroll","scrolled","scrolled","/skroʊl/","ekranı kaydırmak","Scroll down to read the full summary.","down","ev"],
    ["swipe","swiped","swiped","/swaɪp/","parmakla kaydırmak","Swipe left to archive the notification.","move-right","ev"],
    ["zoom","zoomed","zoomed","/zuːm/","yakınlaştırmak","Zoom in to inspect the small map details.","grow","ev"],
    ["charge","charged","charged","/tʃɑːrdʒ/","şarj etmek","Remember to charge your laptop overnight.","lightning","ev"],
    ["scan","scanned","scanned","/skæn/","taramak","Scan the QR code at the boarding gate.","scan","ev"],
    ["print","printed","printed","/prɪnt/","yazdırmak","Could you print two copies of the agenda?","out","ev"],
    ["upload","uploaded","uploaded","/ˌʌpˈloʊd/","buluta yüklemek","Upload your finished slides before noon.","up","ev","download"],
    ["download","downloaded","downloaded","/ˌdaʊnˈloʊd/","indirmek","Download the offline audio pack for the flight.","down","ev","upload"],
    ["delete","deleted","deleted","/dɪˈliːt/","silmek","Be careful not to delete the original folder.","fade-away","ev","save"],
    ["save","saved","saved","/seɪv/","kaydetmek, biriktirmek","Press Ctrl+S often to save your progress.","stack-up","ev","delete"],
    ["lock","locked","locked","/lɑːk/","kilitlemek","Did you remember to lock the front door?","pulse-center","ev","unlock"],
    ["unlock","unlocked","unlocked","/ʌnˈlɑːk/","kilidi açmak","Unlock the phone with your fingerprint.","apart","ev","lock"],
    ["knock","knocked","knocked","/nɑːk/","kapı çalmak","Knock twice before entering the office.","hammer","ev"],
    ["ring","rang","rung","/rɪŋ/","zil / telefon çalmak","My phone rang right in the middle of class.","shake","ev"],
    ["sweep","swept","swept","/swiːp/","süpürmek","Sweep the crumbs off the kitchen floor.","wipe","ev"],
    ["mop","mopped","mopped","/mɑːp/","paspaslamak","He mopped the hallway until it shone.","wipe","ev"],
    ["vacuum","vacuumed","vacuumed","/ˈvæk.juːm/","elektrik süpürgesi çekmek","I vacuum the living room rug every Saturday.","pull","ev"],
    ["wash","washed","washed","/wɑːʃ/","yıkamak","Wash your hands before dinner.","bubble","ev"],
    ["dry","dried","dried","/draɪ/","kurulamak, kurutmak","Dry the glasses with a clean cotton towel.","sun-shine","ev"],
    ["iron","ironed","ironed","/ˈaɪ.ərn/","ütülemek","He ironed his white shirt for the interview.","wipe","ev"],
    ["hang","hung","hung","/hæŋ/","asmak","Hang your coat on the rack by the door.","pendulum","ev"],
    ["clean","cleaned","cleaned","/kliːn/","temizlemek","We cleaned the whole apartment on Sunday.","sparkle","ev"],
    ["water","watered","watered","/ˈwɔː.tər/","sulamak (çiçek)","Water the balcony plants every other morning.","rain","ev"],
    ["wake","woke","woken","/weɪk/","uyanmak","She woke up before the alarm rang.","sun-shine","ev","sleep"],
    ["sleep","slept","slept","/sliːp/","uyumak","I slept for eight straight hours.","float","ev","wake"],
    ["brush","brushed","brushed","/brʌʃ/","fırçalamak (diş/saç)","Brush your teeth for two full minutes.","wipe","ev"],
    ["comb","combed","combed","/koʊm/","taramak (saç)","He combed his hair before the video call.","wipe","ev"],
    ["shave","shaved","shaved","/ʃeɪv/","tıraş olmak","He shaved quickly before getting dressed.","wipe","ev"],
    ["dress","dressed","dressed","/drɛs/","giyinmek","Dress warmly—there's a cold wind today.","in","ev"],
    ["write","wrote","written","/raɪt/","yazmak","She wrote a clear summary of the meeting.","write","ev"],
    ["read","read","read","/riːd/","okumak","I read twenty pages before going to sleep.","scan","ev"],
    ["work","worked","worked","/wɜːrk/","çalışmak","She works remotely three days a week.","gear","ev"],
    ["wait","waited","waited","/weɪt/","beklemek","We waited ten minutes for a table.","pendulum","ev"],

    /* --- 9) SOSYAL, ALIŞVERİŞ & İŞ (24) --- */
    ["buy","bought","bought","/baɪ/","satın almak","We bought fresh bread from the bakery.","transfer-right","sosyal","sell"],
    ["sell","sold","sold","/sɛl/","satmak","He sold his old car online.","transfer-right","sosyal","buy"],
    ["pay","paid","paid","/peɪ/","ödemek","Can I pay by contactless card?","transfer-right","sosyal"],
    ["spend","spent","spent","/spɛnd/","harcamak (para/zaman)","We spent two hours exploring the museum.","pour","sosyal","save"],
    ["give","gave","given","/ɡɪv/","vermek","They gave us a warm welcome.","transfer-right","sosyal","take"],
    ["take","took","taken","/teɪk/","almak, götürmek","Take a jacket—it might get chilly.","pull","sosyal","give"],
    ["bring","brought","brought","/brɪŋ/","getirmek","Please bring your passport to the desk.","in","sosyal"],
    ["send","sent","sent","/sɛnd/","göndermek","I'll send you the updated quote today.","fly-right","sosyal","receive"],
    ["receive","received","received","/rɪˈsiːv/","teslim almak","Did you receive my confirmation email?","in","sosyal","send"],
    ["deliver","delivered","delivered","/dɪˈlɪv.ər/","teslim etmek","The courier delivered the parcel at noon.","car-go","sosyal"],
    ["borrow","borrowed","borrowed","/ˈbɑːr.oʊ/","ödünç almak","May I borrow your charger for ten minutes?","in","sosyal","lend"],
    ["lend","lent","lent","/lɛnd/","ödünç vermek","Sure, I can lend you my spare pen.","out","sosyal","borrow"],
    ["share","shared","shared","/ʃɛr/","paylaşmak","Let's share a large pizza and a salad.","apart","sosyal"],
    ["exchange","exchanged","exchanged","/ɪksˈtʃeɪndʒ/","değiştirmek, takas etmek","Can I exchange this shirt for a medium?","together","sosyal"],
    ["weigh","weighed","weighed","/weɪ/","tartmak","Weigh the apples on the produce scale.","seesaw","sosyal"],
    ["measure","measured","measured","/ˈmɛʒ.ər/","ölçmek","Measure the doorway before buying the sofa.","scan","sosyal"],
    ["sign","signed","signed","/saɪn/","imzalamak","Please sign at the bottom of page two.","write","sosyal"],
    ["stamp","stamped","stamped","/stæmp/","damgalamak","The officer stamped my passport with a smile.","hammer","sosyal"],
    ["present","presented","presented","/prɪˈzɛnt/","sunum yapmak","She presented the Q3 roadmap clearly.","glow","sosyal"],
    ["negotiate","negotiated","negotiated","/nɪˈɡoʊ.ʃi.eɪt/","müzakere etmek","They negotiated a fair delivery timeline.","seesaw","sosyal"],
    ["vote","voted","voted","/voʊt/","oy vermek","Team members voted on the new logo.","in","sosyal"],
    ["meet","met","met","/miːt/","buluşmak, tanışmak","Let's meet outside the station at noon.","together","sosyal"],
    ["make","made","made","/meɪk/","yapmak, üretmek","He made coffee for the whole team.","stack-up","sosyal"],
    ["do","did","done","/duː/","yapmak (eylem)","I always do my reviews in the morning.","pulse-center","sosyal"],

    /* --- 10) ZİHİN & TEMEL SÜREÇLER (24) --- */
    ["think","thought","thought","/θɪŋk/","düşünmek","Let me think about it for a minute.","bubble","zihin"],
    ["know","knew","known","/noʊ/","bilmek","I've known her since university.","glow","zihin"],
    ["understand","understood","understood","/ˌʌn.dərˈstænd/","anlamak","Now I finally understand how it works!","glow","zihin"],
    ["learn","learned","learned","/lɜːrn/","öğrenmek","You learn fastest by practicing aloud.","grow","zihin","teach"],
    ["teach","taught","taught","/tiːtʃ/","öğretmek","He taught math at a local high school.","glow","zihin","learn"],
    ["study","studied","studied","/ˈstʌd.i/","ders çalışmak","She studied English for twenty minutes today.","scan","zihin"],
    ["remember","remembered","remembered","/rɪˈmɛm.bər/","hatırlamak","I can't remember where I parked.","sparkle","zihin","forget"],
    ["forget","forgot","forgotten","/fərˈɡɛt/","unutmak","Don't forget to attach the PDF file.","fade-away","zihin","remember"],
    ["imagine","imagined","imagined","/ɪˈmædʒ.ɪn/","hayal etmek","Imagine ordering coffee effortlessly in London.","bubble","zihin"],
    ["compare","compared","compared","/kəmˈpɛr/","karşılaştırmak","Compare the two offers side by side.","seesaw","zihin"],
    ["choose","chose","chosen","/tʃuːz/","seçmek","Choose the option that sounds most natural.","pulse-center","zihin"],
    ["decide","decided","decided","/dɪˈsaɪd/","karar vermek","We decided to postpone the trip.","pulse-center","zihin"],
    ["search","searched","searched","/sɜːrtʃ/","aramak","She searched her bag for the boarding pass.","for","zihin"],
    ["find","found","found","/faɪnd/","bulmak","She found her keys under the sofa.","sparkle","zihin","lose"],
    ["hide","hid","hidden","/haɪd/","saklamak, saklanmak","The cat hid behind the curtain.","behind","zihin","show"],
    ["show","showed","shown","/ʃoʊ/","göstermek","Could you show me on the map?","glow","zihin","hide"],
    ["begin","began","begun","/bɪˈɡɪn/","başlamak","The concert begins at eight sharp.","move-right","zihin","finish"],
    ["finish","finished","finished","/ˈfɪn.ɪʃ/","bitirmek","We finished the report ahead of time.","sparkle","zihin","begin"],
    ["continue","continued","continued","/kənˈtɪn.juː/","devam etmek","Continue straight until you see the bridge.","move-right","zihin","stop"],
    ["check","checked","checked","/tʃɛk/","kontrol etmek","Check the departure board for gate updates.","scan","zihin"],
    ["count","counted","counted","/kaʊnt/","saymak","Count to ten and take a deep breath.","stack-up","zihin"],
    ["connect","connected","connected","/kəˈnɛkt/","bağlamak","Connect the cable to the USB port.","together","zihin"],
    ["separate","separated","separated","/ˈsɛp.ə.reɪt/","ayırmak","Separate the glass bottles for recycling.","apart","zihin","connect"],
    ["protect","protected","protected","/prəˈtɛkt/","korumak","Sunscreen protects your skin at the beach.","glow","zihin"]
  ];

  /* Aynı fiil iki kategoride yer aldıysa tekilleştir */
  var _gor = {};
  var TEMEL_FIILLER = [];
  TEMEL_HAM.forEach(function (r) {
    if (_gor[r[0]]) return;
    _gor[r[0]] = true;
    var duz = r[1] === r[0] + "ed" || r[1] === r[0] + "d" || (r[0].slice(-1) === "y" && r[1] === r[0].slice(0, -1) + "ied") || r[1] === r[0] + r[0].slice(-1) + "ed";
    TEMEL_FIILLER.push({
      id: "v-" + r[0],
      tip: "temel",
      en: r[0],
      v1: r[0],
      v2: r[1],
      v3: r[2],
      duzensiz: !duz,
      ipa: r[3],
      tr: r[4],
      cumle: r[5],
      hareket: r[6],
      kat: r[7],
      zit: r[8] || "",
      freq: 5
    });
  });

  /* ==================== 2) ÖZEL EL YAPIMI ANİMASYONLU SVG'LER (26 ADET) ==================== */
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
    "break down": '<rect x="28" y="50" width="76" height="26" rx="8" fill="#ef4444"/><circle cx="46" cy="78" r="9" fill="#1e293b"/><circle cx="88" cy="78" r="9" fill="#1e293b"/><circle cx="98" cy="40" r="8" fill="#94a3b8"><animate attributeName="cy" values="46;14;46" dur="1.7s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0;0.9" dur="1.7s" repeatCount="indefinite"/></circle>',
    "wake up": '<circle cx="70" cy="56" r="24" fill="#fef3c7" stroke="#d97706" stroke-width="3"><animateTransform attributeName="transform" type="rotate" values="-5 70 56; 5 70 56; -5 70 56" dur="0.35s" repeatCount="indefinite"/></circle><line x1="70" y1="56" x2="70" y2="42" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="56" x2="80" y2="56" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>',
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

  /* ==================== 3) ZENGİN İNSAN/MİMİK/DOĞA/NESNE ANİMASYON ŞABLONLARI (55+) ==================== */
  var HAREKET_SABLON = {
    /* İnsan figürlü hareketler */
    "stick-walk": function (c) { return '<line x1="10" y1="84" x2="130" y2="84" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="30" cy="36" r="8" fill="' + c + '"/><path d="M30 44 L30 64 M30 50 L20 60 M30 50 L40 58 M30 64 L22 82 M30 64 L38 82" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 76,0; 0,0" dur="2.4s" repeatCount="indefinite"/></g>'; },
    "stick-run":  function (c) { return '<line x1="10" y1="84" x2="130" y2="84" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="32" cy="36" r="8" fill="' + c + '"/><path d="M30 44 L25 64 M28 50 L42 54 M28 50 L18 58 M25 64 L14 80 M25 64 L38 78" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 80,0; 0,0" dur="1.3s" repeatCount="indefinite"/></g>'; },
    "stick-jump": function (c) { return '<line x1="16" y1="86" x2="124" y2="86" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="70" cy="40" r="8" fill="' + c + '"/><path d="M70 48 L70 68 M70 54 L54 44 M70 54 L86 44 M70 68 L58 84 M70 68 L82 84" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 0,-26; 0,0" dur="1.15s" repeatCount="indefinite"/></g>'; },
    "crawl":      function (c) { return '<line x1="10" y1="84" x2="130" y2="84" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="48" cy="64" r="7" fill="' + c + '"/><path d="M42 68 L22 68 M40 68 L44 82 M24 68 L18 82" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,0; 64,0; 0,0" dur="2.4s" repeatCount="indefinite"/></g>'; },
    "sit-anim":   function (c) { return '<rect x="48" y="60" width="44" height="8" rx="3" fill="#92400e"/><line x1="52" y1="68" x2="52" y2="86" stroke="#78350f" stroke-width="4"/><line x1="88" y1="68" x2="88" y2="86" stroke="#78350f" stroke-width="4"/><g><circle cx="70" cy="30" r="8" fill="' + c + '"/><path d="M70 38 L70 56 L86 58 L86 78" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,-10; 0,4; 0,4; 0,-10" dur="2.1s" repeatCount="indefinite"/></g>'; },
    "stand-anim": function (c) { return '<line x1="20" y1="86" x2="120" y2="86" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="70" cy="36" r="8" fill="' + c + '"/><path d="M70 44 L70 68 M70 52 L56 62 M70 52 L84 62 M70 68 L62 84 M70 68 L78 84" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,16; 0,-6; 0,-6; 0,16" dur="2s" repeatCount="indefinite"/></g>'; },
    "stretch":    function (c) { return '<line x1="20" y1="86" x2="120" y2="86" stroke="#cbd5e1" stroke-width="3"/><circle cx="70" cy="38" r="8" fill="' + c + '"/><line x1="70" y1="46" x2="70" y2="70" stroke="' + c + '" stroke-width="4"/><line x1="70" y1="70" x2="62" y2="85" stroke="' + c + '" stroke-width="4"/><line x1="70" y1="70" x2="78" y2="85" stroke="' + c + '" stroke-width="4"/><path d="M70 50 L48 30 M70 50 L92 30" stroke="' + c + '" stroke-width="4" stroke-linecap="round"><animate attributeName="d" values="M70 50 L54 62 M70 50 L86 62;M70 50 L50 22 M70 50 L90 22;M70 50 L54 62 M70 50 L86 62" dur="2s" repeatCount="indefinite"/></path>'; },
    "bend":       function (c) { return '<line x1="20" y1="86" x2="120" y2="86" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="70" cy="30" r="8" fill="' + c + '"/><path d="M70 38 L70 62 M70 48 L84 56" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="0 70 62; 48 70 62; 0 70 62" dur="2.1s" repeatCount="indefinite"/></g><path d="M70 62 L62 84 M70 62 L78 84" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>'; },
    "lean":       function (c) { return '<line x1="20" y1="86" x2="120" y2="86" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="70" cy="30" r="8" fill="' + c + '"/><path d="M70 38 L70 84 M70 52 L56 64 M70 52 L84 64" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="-16 70 84; 18 70 84; -16 70 84" dur="2s" repeatCount="indefinite"/></g>'; },
    "fall-anim":  function (c) { return '<line x1="16" y1="84" x2="124" y2="84" stroke="#cbd5e1" stroke-width="3"/><g><circle cx="60" cy="30" r="8" fill="' + c + '"/><path d="M60 38 L60 76 M60 50 L46 60 M60 50 L74 60" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="0 60 80; 82 60 80; 82 60 80; 0 60 80" dur="2.2s" repeatCount="indefinite"/></g>'; },
    "wave-hand":  function (c) { return '<circle cx="64" cy="34" r="10" fill="' + c + '"/><path d="M64 44 L64 78 M64 56 L48 68" stroke="' + c + '" stroke-width="4.5" stroke-linecap="round"/><g><path d="M64 54 L92 32" stroke="' + c + '" stroke-width="4.5" stroke-linecap="round"/><circle cx="94" cy="30" r="5" fill="#f59e0b"/><animateTransform attributeName="transform" type="rotate" values="-18 64 54; 22 64 54; -18 64 54" dur="0.7s" repeatCount="indefinite"/></g>'; },
    "shrug":      function (c) { return '<circle cx="70" cy="36" r="10" fill="' + c + '"/><path d="M70 46 L70 80" stroke="' + c + '" stroke-width="4.5"/><g><path d="M70 56 L46 50 M70 56 L94 50" stroke="' + c + '" stroke-width="4.5" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="0,4; 0,-10; 0,4" dur="1.4s" repeatCount="indefinite"/></g>'; },
    "nod":        function (c) { return '<path d="M70 64 L70 86" stroke="' + c + '" stroke-width="5"/><g><circle cx="70" cy="40" r="18" fill="#fef3c7" stroke="' + c + '" stroke-width="3"/><circle cx="64" cy="36" r="2.5" fill="#0f172a"/><circle cx="76" cy="36" r="2.5" fill="#0f172a"/><path d="M63 46 Q70 52 77 46" fill="none" stroke="#0f172a" stroke-width="2.5"/><animateTransform attributeName="transform" type="translate" values="0,-4; 0,8; 0,-4" dur="1.1s" repeatCount="indefinite"/></g>'; },
    "point":      function (c) { return '<g><rect x="24" y="42" width="44" height="16" rx="8" fill="' + c + '"/><polygon points="68,42 96,50 68,58" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 16,0; 0,0" dur="1.3s" repeatCount="indefinite"/></g><circle cx="116" cy="50" r="9" fill="#f59e0b"/>'; },

    /* Yüz & Mimik animasyonları */
    "face-smile":     function () { return '<circle cx="70" cy="50" r="30" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/><circle cx="58" cy="42" r="4" fill="#1e293b"/><circle cx="82" cy="42" r="4" fill="#1e293b"/><path d="M54 58 Q70 72 86 58" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"><animate attributeName="d" values="M54 58 Q70 62 86 58;M52 56 Q70 76 88 56;M54 58 Q70 62 86 58" dur="2s" repeatCount="indefinite"/></path>'; },
    "face-laugh":     function () { return '<g><circle cx="70" cy="50" r="30" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/><path d="M52 42 Q58 36 64 42 M76 42 Q82 36 88 42" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/><path d="M54 54 Q70 76 86 54 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.5"/><animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="0.45s" repeatCount="indefinite"/></g>'; },
    "face-frown":     function () { return '<circle cx="70" cy="50" r="30" fill="#fed7aa" stroke="#ea580c" stroke-width="3"/><line x1="50" y1="34" x2="64" y2="40" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/><line x1="90" y1="34" x2="76" y2="40" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/><circle cx="58" cy="44" r="3.5" fill="#1e293b"/><circle cx="82" cy="44" r="3.5" fill="#1e293b"/><path d="M54 66 Q70 52 86 66" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"><animate attributeName="d" values="M56 64 Q70 58 84 64;M54 68 Q70 50 86 68;M56 64 Q70 58 84 64" dur="2s" repeatCount="indefinite"/></path>'; },
    "face-cry":       function () { return '<circle cx="70" cy="48" r="28" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><circle cx="58" cy="42" r="3.5" fill="#1e293b"/><circle cx="82" cy="42" r="3.5" fill="#1e293b"/><path d="M56 62 Q70 52 84 62" fill="none" stroke="#1e293b" stroke-width="3"/><circle cx="58" cy="50" r="4" fill="#38bdf8"><animate attributeName="cy" values="48;82;48" dur="1.3s" repeatCount="indefinite"/></circle><circle cx="82" cy="54" r="4" fill="#38bdf8"><animate attributeName="cy" values="52;86;52" dur="1.5s" repeatCount="indefinite"/></circle>'; },
    "face-wink":      function () { return '<circle cx="70" cy="50" r="30" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/><circle cx="58" cy="42" r="4" fill="#1e293b"/><ellipse cx="82" cy="42" rx="5" ry="4" fill="#1e293b"><animate attributeName="ry" values="4;0.6;4;4" dur="1.8s" repeatCount="indefinite"/></ellipse><path d="M54 58 Q70 70 86 58" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>'; },
    "face-blink":     function () { return '<circle cx="70" cy="50" r="30" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/><ellipse cx="58" cy="42" rx="4.5" ry="4.5" fill="#1e293b"><animate attributeName="ry" values="4.5;0.5;4.5;4.5" dur="1.5s" repeatCount="indefinite"/></ellipse><ellipse cx="82" cy="42" rx="4.5" ry="4.5" fill="#1e293b"><animate attributeName="ry" values="4.5;0.5;4.5;4.5" dur="1.5s" repeatCount="indefinite"/></ellipse><line x1="58" y1="60" x2="82" y2="60" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>'; },
    "face-stare":     function () { return '<circle cx="70" cy="50" r="30" fill="#f1f5f9" stroke="#475569" stroke-width="3"/><circle cx="57" cy="44" r="8" fill="#fff" stroke="#0f172a" stroke-width="2"/><circle cx="83" cy="44" r="8" fill="#fff" stroke="#0f172a" stroke-width="2"/><circle cx="57" cy="44" r="3.5" fill="#0f172a"><animate attributeName="r" values="3.5;5;3.5" dur="2s" repeatCount="indefinite"/></circle><circle cx="83" cy="44" r="3.5" fill="#0f172a"><animate attributeName="r" values="3.5;5;3.5" dur="2s" repeatCount="indefinite"/></circle><line x1="58" y1="64" x2="82" y2="64" stroke="#0f172a" stroke-width="3"/>'; },
    "face-yawn":      function () { return '<circle cx="70" cy="50" r="30" fill="#fef3c7" stroke="#d97706" stroke-width="3"/><path d="M52 40 Q58 36 64 40 M76 40 Q82 36 88 40" fill="none" stroke="#1e293b" stroke-width="3"/><ellipse cx="70" cy="60" rx="8" ry="12" fill="#991b1b"><animate attributeName="ry" values="4;13;4" dur="2.2s" repeatCount="indefinite"/></ellipse>'; },
    "face-surprised": function () { return '<circle cx="70" cy="50" r="30" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/><circle cx="58" cy="40" r="5" fill="#1e293b"/><circle cx="82" cy="40" r="5" fill="#1e293b"/><circle cx="70" cy="62" r="9" fill="#1e293b"><animate attributeName="r" values="5;10;5" dur="1.4s" repeatCount="indefinite"/></circle>'; },
    "face-blush":     function () { return '<circle cx="70" cy="50" r="30" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/><circle cx="58" cy="42" r="3.5" fill="#1e293b"/><circle cx="82" cy="42" r="3.5" fill="#1e293b"/><circle cx="50" cy="54" r="8" fill="#fb7185"><animate attributeName="opacity" values="0.15;0.85;0.15" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="90" cy="54" r="8" fill="#fb7185"><animate attributeName="opacity" values="0.15;0.85;0.15" dur="1.8s" repeatCount="indefinite"/></circle><path d="M60 60 Q70 67 80 60" fill="none" stroke="#1e293b" stroke-width="3"/>'; },

    /* Doğa, alet & nesne animasyonları */
    "rain":       function () { return '<path d="M36 42 Q34 26 52 26 Q60 14 78 20 Q96 18 100 34 Q108 38 104 46 H38 Z" fill="#64748b"/><line x1="48" y1="54" x2="44" y2="70" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"><animate attributeName="y1" values="50;72;50" dur="0.9s" repeatCount="indefinite"/><animate attributeName="y2" values="64;86;64" dur="0.9s" repeatCount="indefinite"/></line><line x1="70" y1="54" x2="66" y2="70" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"><animate attributeName="y1" values="54;76;54" dur="1.1s" repeatCount="indefinite"/><animate attributeName="y2" values="68;90;68" dur="1.1s" repeatCount="indefinite"/></line><line x1="92" y1="54" x2="88" y2="70" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"><animate attributeName="y1" values="48;70;48" dur="0.8s" repeatCount="indefinite"/><animate attributeName="y2" values="62;84;62" dur="0.8s" repeatCount="indefinite"/></line>'; },
    "snow":       function () { return '<path d="M36 40 Q34 24 52 24 Q60 14 78 18 Q96 16 100 32 Q108 36 104 44 H38 Z" fill="#94a3b8"/><circle cx="48" cy="54" r="4.5" fill="#38bdf8"><animate attributeName="cy" values="48;86;48" dur="2.1s" repeatCount="indefinite"/></circle><circle cx="70" cy="60" r="5" fill="#0ea5e9"><animate attributeName="cy" values="50;88;50" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="92" cy="52" r="4.5" fill="#38bdf8"><animate attributeName="cy" values="46;84;46" dur="2.4s" repeatCount="indefinite"/></circle>'; },
    "lightning":  function () { return '<path d="M34 38 Q34 22 52 22 Q60 12 78 16 Q96 14 100 30 Q108 34 104 42 H36 Z" fill="#334155"/><polygon points="74,42 56,66 68,66 60,90 88,60 74,60" fill="#facc15"><animate attributeName="opacity" values="1;0.15;1;0.15;1" dur="1.4s" repeatCount="indefinite"/></polygon>'; },
    "sun-shine":  function () { return '<g><circle cx="70" cy="50" r="18" fill="#facc15" stroke="#eab308" stroke-width="3"/><path d="M70 16 V26 M70 74 V84 M36 50 H46 M94 50 H104 M46 26 L53 33 M87 67 L94 74 M94 26 L87 33 M53 67 L46 74" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" from="0 70 50" to="360 70 50" dur="8s" repeatCount="indefinite"/></g>'; },
    "grow-plant": function () { return '<line x1="20" y1="86" x2="120" y2="86" stroke="#92400e" stroke-width="4"/><rect x="66" y="40" width="8" height="46" rx="4" fill="#16a34a"><animate attributeName="y" values="76;36;76" dur="2.2s" repeatCount="indefinite"/><animate attributeName="height" values="10;50;10" dur="2.2s" repeatCount="indefinite"/></rect><circle cx="70" cy="34" r="14" fill="#22c55e"><animate attributeName="cy" values="70;30;70" dur="2.2s" repeatCount="indefinite"/><animate attributeName="r" values="5;15;5" dur="2.2s" repeatCount="indefinite"/></circle>'; },
    "cut-anim":   function (c) { return '<rect x="26" y="54" width="42" height="22" rx="4" fill="#d97706"/><rect x="72" y="54" width="42" height="22" rx="4" fill="#f59e0b"><animateTransform attributeName="transform" type="translate" values="0,0; 10,0; 0,0" dur="1.5s" repeatCount="indefinite"/></rect><polygon points="66,18 74,18 70,58" fill="' + c + '"><animateTransform attributeName="transform" type="translate" values="0,-10; 0,14; 0,-10" dur="1.5s" repeatCount="indefinite"/></polygon>'; },
    "hammer":     function (c) { return '<rect x="68" y="64" width="6" height="22" fill="#475569"/><g><rect x="34" y="34" width="38" height="8" rx="3" fill="#92400e"/><rect x="62" y="24" width="16" height="28" rx="4" fill="' + c + '"/><animateTransform attributeName="transform" type="rotate" values="-36 36 38; 16 36 38; -36 36 38" dur="1.1s" repeatCount="indefinite"/></g>'; },
    "squeeze":    function (c) { return '<ellipse cx="70" cy="50" rx="28" ry="22" fill="' + c + '"><animate attributeName="rx" values="30;16;30" dur="1.4s" repeatCount="indefinite"/><animate attributeName="ry" values="20;28;20" dur="1.4s" repeatCount="indefinite"/></ellipse>'; },
    "wipe":       function (c) { return '<rect x="16" y="64" width="108" height="10" rx="4" fill="#cbd5e1"/><g><rect x="26" y="42" width="34" height="22" rx="6" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 54,0; 0,0" dur="1.4s" repeatCount="indefinite"/></g>'; },
    "seesaw":     function (c) { return '<polygon points="70,56 58,82 82,82" fill="#64748b"/><g><line x1="22" y1="56" x2="118" y2="56" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="46" r="8" fill="#f59e0b"/><circle cx="110" cy="46" r="8" fill="#10b981"/><animateTransform attributeName="transform" type="rotate" values="-16 70 56; 16 70 56; -16 70 56" dur="2s" repeatCount="indefinite"/></g>'; },
    "roll":       function (c) { return '<line x1="12" y1="80" x2="128" y2="80" stroke="#94a3b8" stroke-width="3"/><g><circle cx="28" cy="62" r="16" fill="' + c + '"/><line x1="28" y1="46" x2="28" y2="78" stroke="#fff" stroke-width="3"/><animateTransform attributeName="transform" type="translate" values="0,0; 84,0; 0,0" dur="2s" repeatCount="indefinite"/></g>'; },
    "burst":      function (c) { return '<circle cx="70" cy="50" r="10" fill="' + c + '"><animate attributeName="r" values="8;30;8" dur="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.15;1" dur="1.3s" repeatCount="indefinite"/></circle><circle cx="70" cy="50" r="6" fill="#facc15"/>'; },
    "sound-soft": function (c) { return '<circle cx="44" cy="50" r="10" fill="' + c + '"/><path d="M62 40 Q72 50 62 60" fill="none" stroke="' + c + '" stroke-width="3" stroke-dasharray="3 3"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.6s" repeatCount="indefinite"/></path>'; },
    "car-park":   function (c) { return '<rect x="78" y="24" width="44" height="58" rx="6" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="6 4"/><text x="100" y="42" text-anchor="middle" font-size="14" font-weight="900" fill="#2563eb">P</text><g><rect x="14" y="46" width="38" height="20" rx="6" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 66,0; 66,0; 0,0" dur="2.5s" repeatCount="indefinite"/></g>'; },
    "plane-fly":  function (c) { return '<g><path d="M18 58 L62 48 L74 54 L30 64 Z" fill="' + c + '"/><path d="M34 50 L26 38 L44 46 Z" fill="#60a5fa"/><animateTransform attributeName="transform" type="translate" values="0,8; 56,-22; 0,8" dur="2.2s" repeatCount="indefinite"/></g>'; },

    /* Genel yön & hareket arketipleri (881 öbek fiilin tamamı için) */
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
    "move-right":function (c) { return '<line x1="12" y1="78" x2="128" y2="78" stroke="#cbd5e1" stroke-width="3"/><g><rect x="20" y="42" width="32" height="24" rx="8" fill="' + c + '"/><animateTransform attributeName="transform" type="translate" values="0,0; 72,0; 0,0" dur="2s" repeatCount="indefinite"/></g>'; },
    "bounce":    function (c) { return '<line x1="16" y1="84" x2="124" y2="84" stroke="#cbd5e1" stroke-width="3"/><circle cx="70" cy="68" r="14" fill="' + c + '"><animate attributeName="cy" values="68;24;68" dur="1.2s" repeatCount="indefinite"/></circle>'; },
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
    "sparkle":   function (c) { return '<polygon points="70,18 78,42 102,50 78,58 70,82 62,58 38,50 62,42" fill="' + c + '"><animate attributeName="opacity" values="1;0.35;1" dur="1.4s" repeatCount="indefinite"/></polygon>'; },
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
    "stop":      function () { return '<polygon points="54,22 86,22 102,38 102,62 86,78 54,78 38,62 38,38" fill="#dc2626"><animate attributeName="opacity" values="1;0.65;1" dur="1.2s" repeatCount="indefinite"/></polygon><rect x="52" y="46" width="36" height="8" rx="3" fill="#fff"/>'; },
    "flame":     function () { return '<path d="M70 16 Q94 46 86 72 Q70 86 54 72 Q46 46 70 16 Z" fill="#f97316"><animate attributeName="opacity" values="1;0.65;1" dur="0.7s" repeatCount="indefinite"/></path><path d="M70 36 Q82 54 78 70 Q70 78 62 70 Q58 54 70 36 Z" fill="#facc15"/>'; },
    "wind":      function (c) { return '<path d="M16 38 H96 Q108 38 108 28 Q108 20 98 20" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="-12,0; 14,0; -12,0" dur="1.7s" repeatCount="indefinite"/></path><path d="M22 60 H108 Q120 60 120 70 Q120 78 110 78" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="-8,0; 16,0; -8,0" dur="1.5s" repeatCount="indefinite"/></path>'; },
    "shake":     function (c) { return '<rect x="50" y="26" width="40" height="48" rx="8" fill="' + c + '"><animateTransform attributeName="transform" type="rotate" values="-8 70 50; 8 70 50; -8 70 50" dur="0.45s" repeatCount="indefinite"/></rect>'; },
    "behind":    function (c) { return '<circle cx="62" cy="48" r="14" fill="' + c + '"><animate attributeName="cx" values="42;70;42" dur="2s" repeatCount="indefinite"/></circle><rect x="56" y="34" width="40" height="40" rx="8" fill="#cbd5e1" stroke="#475569" stroke-width="2.5" opacity=".92"/>'; },
    "follow":    function (c) { return '<circle cx="88" cy="50" r="11" fill="#475569"><animate attributeName="cx" values="64;114;64" dur="2s" repeatCount="indefinite"/></circle><circle cx="48" cy="50" r="11" fill="' + c + '"><animate attributeName="cx" values="28;82;28" dur="2s" repeatCount="indefinite"/></circle>'; },
    "catch":     function (c) { return '<path d="M92 34 L106 34 L106 66 L92 66" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="50" r="10" fill="' + c + '"><animate attributeName="cx" values="22;94;94;22" dur="1.8s" repeatCount="indefinite"/></circle>'; }
  };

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

  /* Kök haritası: cümlede geçen herhangi bir fiili (V1/V2/V3/-ing/-s) hızla bul */
  var _fiilIndeks = {};
  TEMEL_FIILLER.forEach(function (f) {
    _fiilIndeks[f.v1] = f;
    if (f.v2 && f.v2 !== f.v1) _fiilIndeks[f.v2] = f;
    if (f.v3 && f.v3 !== f.v1) _fiilIndeks[f.v3] = f;
    _fiilIndeks[f.v1 + "s"] = f;
    _fiilIndeks[f.v1 + "es"] = f;
    _fiilIndeks[f.v1 + "ing"] = f;
    if (f.v1.slice(-1) === "e") _fiilIndeks[f.v1.slice(0, -1) + "ing"] = f;
    if (/[^aeiou][aeiou][bcdfghlmnprstvwz]$/.test(f.v1)) {
      _fiilIndeks[f.v1 + f.v1.slice(-1) + "ing"] = f;
    }
  });

  var YARDIMCI_FIIL = /^(is|are|was|were|be|been|being|have|has|had|do|does|did|will|would|can|could|may|might|must|shall|should|go|went|gone|going|come|came|coming|make|made|making|get|got|getting|take|took|taken|taking|say|said|saying|see|saw|seen)$/;
  var SOYUT_FIIL = /^(learn|try|want|need|decide|plan|hope|begin|start|continue|stop|finish|keep|help|remember|forget|think|know|understand|imagine|compare|choose|study|teach|love|like|hate|prefer|promise|manage|seem|appear|practice|prepare|tell|ask|hear|feel|work|wait|spend|give|send|receive|borrow|lend|share|exchange|negotiate|vote|make|do|protect|check|count|connect|separate|find|search|hide|show|watch|listen)$/;
  var ATLA_TANIM = /^(a|an|the|my|your|his|her|its|our|their|this|that|these|those|some|any|many|much|several|few|very|really|quite|just|all|both|each)$/;
  var DUR_SINIR = /^(for|since|while|when|where|because|although|though|but|and|or|after|before|until|till|during|every|yesterday|today|tomorrow|tonight|ago|last|next|now|already|yet|always|never|often|usually|sometimes|here|there|still|too|very|so|then|however|instead|if|unless|whether|that|which|who|whom)$/;
  var YER_EDAT = /^(in|on|at|to|into|onto|across|over|under|through|with|from|around|down|up|off|out|by)$/;

  function cumleSorguUret(en, fiilObj, hitIdx) {
    var s = String(en || "").toLowerCase();
    var ws = s.match(/[a-z]+/g) || [];
    if (!ws.length) return (fiilObj && fiilObj.en) || "";
    var base = fiilObj && fiilObj.en ? fiilObj.en : "";
    var start = (typeof hitIdx === "number" && hitIdx >= 0) ? (hitIdx + 1) : -1;
    if (start < 0 && base) {
      var bToks = base.split(/\s+/);
      for (var i = 0; i < ws.length; i++) {
        if (ws[i] === bToks[0] || (_fiilIndeks[ws[i]] && _fiilIndeks[ws[i]].en === base)) {
          start = i + bToks.length;
          break;
        }
      }
    }
    if (start < 0 || !base) return base;

    /* 1) Fiilden hemen sonraki doğrudan nesne / sıfat öbeğini (en çok 3 anlamlı kelime) al */
    var obj = [];
    var edatIdx = -1;
    for (var j = start; j < ws.length && obj.length < 3; j++) {
      var w = ws[j];
      if (DUR_SINIR.test(w)) break;
      if (YER_EDAT.test(w)) {
        if (!obj.length && edatIdx < 0) { edatIdx = j; continue; }
        break;
      }
      if (ATLA_TANIM.test(w)) continue;
      if (w.length <= 1) continue;
      /* "learning to cook Italian food" gibi durumlarda sonsuzluk eki "to" sonrası yeni fiile atlama */
      if (obj.length === 0 && _fiilIndeks[w] && SOYUT_FIIL.test(base)) {
        base = _fiilIndeks[w].en;
        continue;
      }
      obj.push(w);
    }
    if (obj.length) return (base + " " + obj.join(" ")).trim();

    /* 2) Doğrudan nesne yoksa ama yer/araç edatından sonra nesne varsa onu al (ör. "swim across the lake") */
    if (edatIdx >= 0) {
      for (var k = edatIdx + 1; k < ws.length && obj.length < 2; k++) {
        var wk = ws[k];
        if (DUR_SINIR.test(wk) || YER_EDAT.test(wk)) break;
        if (ATLA_TANIM.test(wk) || wk.length <= 1) continue;
        obj.push(wk);
      }
      if (obj.length) return (base + " " + obj.join(" ")).trim();
    }
    return base;
  }

  function cumledeFiilBul(en) {
    var s = String(en || "").toLowerCase();
    var ws = s.match(/[a-z]+/g) || [];
    for (var k in OZEL_SVG) {
      if (OZEL_SVG.hasOwnProperty(k) && new RegExp("\\b" + k.replace(/\s+/g, "\\s+") + "\\b").test(s)) {
        var ozelObj = { en: k, tr: "", hareket: k, ozel: true };
        ozelObj.sorgu = cumleSorguUret(en, ozelObj, -1);
        return ozelObj;
      }
    }
    var enIyi = null, enPuan = -1, enIdx = -1;
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      var f = _fiilIndeks[w];
      if (!f) continue;
      var puan = 0;
      if (YARDIMCI_FIIL.test(w)) {
        puan = 5;
      } else if (SOYUT_FIIL.test(f.en) || f.kat === "zihin") {
        puan = 22;
      } else if (f.kat === "sosyal") {
        puan = 72;
      } else {
        puan = 100;
      }
      /* "learning to cook" / "trying to fix" / "decided to swim": "to + somut fiil" en yüksek öncelik! */
      if (i > 0 && ws[i - 1] === "to" && puan >= 70) puan += 18;
      if (puan > enPuan) {
        enPuan = puan;
        enIyi = f;
        enIdx = i;
      }
    }
    if (!enIyi) return null;
    var kopya = Object.assign({}, enIyi);
    kopya.sorgu = cumleSorguUret(en, enIyi, enIdx);
    return kopya;
  }

  function animSvg(item, opts) {
    var ad = String(typeof item === "string" ? item : (item && (item.en || item.pv)) || "").toLowerCase().trim();
    var svg = "";
    if (OZEL_SVG[ad]) svg = OZEL_SVG[ad];
    else if (typeof item === "string" && _fiilIndeks[ad]) {
      var f = _fiilIndeks[ad];
      var renk0 = PALET[hash(f.en) % PALET.length];
      svg = (HAREKET_SABLON[f.hareket] || HAREKET_SABLON["pulse-center"])(renk0);
    } else {
      var renk = PALET[hash(ad) % PALET.length];
      var tip = (item && item.hareket) ? item.hareket : edatBul(ad);
      var fn = HAREKET_SABLON[tip] || HAREKET_SABLON["pulse-center"];
      var etiket = ad.split(/\s+/).slice(-1)[0].toUpperCase();
      var rozet = ad.indexOf(" ") > 0
        ? '<rect x="4" y="4" width="' + Math.min(66, Math.max(30, etiket.length * 8 + 12)) + '" height="18" rx="9" fill="' + renk + '" opacity=".16"/><text x="10" y="16" font-size="10" font-weight="800" fill="' + renk + '">' + esc(etiket) + '</text>'
        : '';
      svg = rozet + fn(renk);
    }
    if (opts && opts.yavas) {
      svg = svg.replace(/dur="([0-9.]+)s"/g, function (_, n) { return 'dur="' + (parseFloat(n) * 2).toFixed(2) + 's"'; });
    }
    return svg;
  }

  /* FSRS & Kelimelerim köprüsü: zorlanılan fiili hem kelime listesine hem FSRS tekrar kuyruğuna ekle */
  function tekraraEkle(en, tr, cumle) {
    try {
      var w = String(en || "").toLowerCase().trim();
      if (!w) return false;
      var K = "dh-word-study-list-v1", arr = JSON.parse(localStorage.getItem(K) || "[]") || [];
      if (!arr.some(function (x) { return String(x.word || "").toLowerCase() === w; })) {
        arr.push({ word: w, meaning: tr || "", sentence: cumle || "", createdAt: Date.now(), updatedAt: Date.now() });
        localStorage.setItem(K, JSON.stringify(arr));
      }
      if (global.DHStorage && DHStorage.set) {
        DHStorage.set("wsrs:" + w, { due: Date.now() - 1000, stability: 0.4, difficulty: 6, reps: 0, lapses: 1, state: 1 }).catch(function () {});
      }
      return true;
    } catch (e) { return false; }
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
    var grup = "temel";  /* "temel" | "tumu" | "yaygin" | "obek" */
    var kat = "";
    var edat = "";
    var ara = "";
    var yavas = false;
    var limit = 24;
    var pvList = [];

    var EDAT_CIPLER = ["up", "out", "on", "off", "in", "down", "over", "back", "away", "into", "through", "for", "with"];

    function havuz() {
      var list = [];
      if (grup === "temel") list = TEMEL_FIILLER.slice();
      else if (grup === "yaygin") list = TEMEL_FIILLER.slice(0, 50).concat(pvList.filter(function (x) { return x.freq >= 3; }));
      else if (grup === "obek") list = pvList.slice();
      else list = TEMEL_FIILLER.concat(pvList.slice().sort(function (a, b) { return b.freq - a.freq || a.en.localeCompare(b.en); }));

      if (kat && grup !== "obek") {
        list = list.filter(function (x) { return x.kat === kat; });
      }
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
            '<h2>🎬 ' + toplamSay + ' Hareketli Fiil &amp; Öbek Fiil Atlası</h2>' +
            '<span class="pl-badge ok">' + TEMEL_FIILLER.length + ' hareket + ' + (pvList.length || 881) + ' öbek</span>' +
          '</div>' +
          '<p class="pl-sub" style="margin-bottom:10px">10 eksiksiz kategoride <b>' + TEMEL_FIILLER.length + ' hareket fiili</b> + <b>' + (pvList.length || 881) + ' öbek fiil</b> canlı insan/mimik/doğa/nesne animasyonları, zıt fiil bağlantıları ve FSRS tekrar desteğiyle!</p>' +
          '<div class="pl-row" style="margin-bottom:12px">' +
            '<button type="button" class="pl-btn ' + (sekme === "atlas" ? "" : "ghost") + '" data-fs="atlas">📚 Tüm Fiiller (' + toplamSay + ')</button>' +
            '<button type="button" class="pl-btn ' + (sekme === "birlestir" ? "" : "ghost") + '" data-fs="birlestir">🧩 Fiil + Edat Birleştirici</button>' +
            '<button type="button" class="pl-btn ' + (sekme === "quiz" ? "" : "ghost") + '" data-fs="quiz">🎯 Hareketi Tahmin Et!</button>' +
            '<button type="button" class="pl-btn ' + (yavas ? "ok" : "sec") + '" id="fmYavas" style="margin-left:auto;padding:7px 11px;font-size:12.5px">' + (yavas ? "🐢 0.5× Yavaş" : "⚡ 1× Normal") + '</button>' +
          '</div>' +
          (global.DHMedya && DHMedya.ayarPanelHtml ? DHMedya.ayarPanelHtml() : '') +
          '<div id="fmAlan"></div>' +
        '</div>';

      kap.querySelectorAll("[data-fs]").forEach(function (b) { b.onclick = function () { sekme = b.getAttribute("data-fs"); ciz(); }; });
      kap.querySelector("#fmYavas").onclick = function () { yavas = !yavas; ciz(); };
      if (global.DHMedya && DHMedya.ayarPanelBagla) DHMedya.ayarPanelBagla(kap, ciz);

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
          '<input id="fmAra" type="search" value="' + esc(ara) + '" placeholder="Fiil, V2/V3 veya Türkçe anlam ara (ör. sneeze, chop, give up, zıplamak…)" style="flex:1;min-width:200px;padding:10px 12px;border:1.5px solid #94a3b8;border-radius:12px;font:600 14.5px/1.3 inherit">' +
        '</div>' +
        '<div class="pl-row" style="margin-bottom:8px">' +
          [["temel", "🏃 " + TEMEL_FIILLER.length + " Hareket Fiili"], ["tumu", "🌐 Tümü (" + (TEMEL_FIILLER.length + pvList.length) + ")"], ["yaygin", "🔥 Çok Yaygın"], ["obek", "🔗 881 Öbek Fiil"]].map(function (g) {
            return '<button type="button" class="pl-btn ' + (grup === g[0] ? "ok" : "sec") + '" data-fg="' + g[0] + '" style="padding:6px 11px;font-size:12.5px">' + g[1] + '</button>';
          }).join("") +
        '</div>' +
        (grup !== "obek"
          ? '<div style="display:flex;gap:5px;overflow-x:auto;padding:2px 0 8px">' +
              '<button type="button" class="pl-btn ' + (!kat ? "" : "ghost") + '" data-fk="" style="padding:5px 10px;font-size:12px">Tüm kategoriler</button>' +
              KATEGORILER.map(function (k) {
                return '<button type="button" class="pl-btn ' + (kat === k.id ? "" : "ghost") + '" data-fk="' + k.id + '" style="padding:5px 10px;font-size:12px">' + k.ad + '</button>';
              }).join("") +
            '</div>'
          : '<div style="display:flex;gap:5px;overflow-x:auto;padding:2px 0 8px">' +
              '<button type="button" class="pl-btn ' + (!edat ? "" : "ghost") + '" data-fe="" style="padding:5px 10px;font-size:12px">Tüm edatlar</button>' +
              EDAT_CIPLER.map(function (e) {
                return '<button type="button" class="pl-btn ' + (edat === e ? "" : "ghost") + '" data-fe="' + e + '" style="padding:5px 10px;font-size:12px">' + e + '</button>';
              }).join("") +
            '</div>') +
        '<p class="pl-sub" style="margin:0 0 8px"><b>' + l.length + '</b> fiil eşleşti · Animasyona dokunarak sesli dinle, zıt fiile atla veya FSRS Tekrar\'a ekle.</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px">' +
          (goster.map(function (it) {
            var vBilgi = it.tip === "temel"
              ? '<div style="font-size:11.5px;font-weight:700;color:#4338ca;margin:2px 0">' + esc(it.v1) + ' → ' + esc(it.v2) + ' → ' + esc(it.v3) + (it.duzensiz ? ' <span style="background:#fef3c7;color:#92400e;padding:1px 5px;border-radius:6px">düzensiz</span>' : '') + '</div>'
              : (it.freq >= 3 ? '<span style="font-size:11px;font-weight:800;color:#b45309">★★★ Çok yaygın</span>' : '');
            var zitBtn = it.zit ? '<button type="button" data-fzit="' + esc(it.zit) + '" style="border:1px solid #cbd5e1;background:#fef3c7;color:#78350f;border-radius:8px;padding:3px 7px;font-size:11px;font-weight:800;cursor:pointer">↔ ' + esc(it.zit) + '</button>' : '';
            return '<div style="padding:11px;border-radius:14px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;display:flex;flex-direction:column;gap:4px">' +
              '<div data-mterm="' + esc(it.en) + '"' + (yavas ? ' data-myavas="1"' : '') + ' data-fsay="' + esc(it.en + ". " + it.cumle) + '" style="position:relative;height:132px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;overflow:hidden;cursor:pointer;display:grid;place-items:center">' +
                '<svg viewBox="0 0 140 100" width="100%" height="100%" style="max-height:112px;display:block">' + animSvg(it, { yavas: yavas }) + '</svg>' +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-top:2px">' +
                '<b style="font-size:16px;color:#1e1b4b">' + esc(it.en) + '</b>' +
                '<div style="display:flex;gap:4px">' + zitBtn +
                  '<button type="button" data-fklip="' + esc(it.en) + '" data-fklip-tr="' + esc(it.tr || it.anlamEn) + '" title="Gerçek klipler & Özel GIF ekle" style="border:1px solid #cbd5e1;background:#ffe4e6;color:#9f1239;border-radius:8px;padding:3px 7px;font-size:11.5px;font-weight:800;cursor:pointer">🎞️📎</button>' +
                  '<button type="button" data-fsay="' + esc(it.en + ". " + it.cumle) + '" style="border:1px solid #cbd5e1;background:#eef2ff;color:#312e81;border-radius:8px;padding:3px 7px;font-size:12px;font-weight:700;cursor:pointer">🔊</button>' +
                '</div>' +
              '</div>' +
              vBilgi +
              '<div style="font-size:13px;font-weight:700;color:#0f766e">' + esc(it.tr || it.anlamEn) + '</div>' +
              '<div style="font-size:12.5px;color:#334155;line-height:1.4">' + esc(it.cumle) + '</div>' +
              (it.cumleTr ? '<div style="font-size:11.5px;color:#475569;font-style:italic">' + esc(it.cumleTr) + '</div>' : '') +
              '<div style="margin-top:auto;padding-top:6px"><button type="button" data-fekle="' + esc(it.en) + '" data-ftr="' + esc(it.tr) + '" data-fc="' + esc(it.cumle) + '" style="width:100%;padding:5px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font:700 11.5px/1.2 inherit;cursor:pointer">+ Kelimelerim &amp; FSRS Tekrar</button></div>' +
            '</div>';
          }).join("") || '<p class="pl-sub">Aramana uygun fiil bulunamadı.</p>') +
        '</div>' +
        (l.length > limit ? '<div style="text-align:center;margin-top:12px"><button type="button" class="pl-btn sec" id="fmDaha">Daha fazla göster (+36 · kalan ' + (l.length - limit) + ')</button></div>' : '');

      var inp = alan.querySelector("#fmAra");
      if (inp) {
        inp.oninput = function () { ara = this.value.trim(); limit = 24; atlasCiz(alan); var el = alan.querySelector("#fmAra"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
      }
      alan.querySelectorAll("[data-fg]").forEach(function (b) { b.onclick = function () { grup = b.getAttribute("data-fg"); if (grup === "temel") edat = ""; if (grup === "obek") kat = ""; limit = 24; atlasCiz(alan); }; });
      alan.querySelectorAll("[data-fk]").forEach(function (b) { b.onclick = function () { kat = b.getAttribute("data-fk"); limit = 24; atlasCiz(alan); }; });
      alan.querySelectorAll("[data-fe]").forEach(function (b) { b.onclick = function () { edat = b.getAttribute("data-fe"); limit = 24; atlasCiz(alan); }; });
      alan.querySelectorAll("[data-fzit]").forEach(function (b) { b.onclick = function () { ara = b.getAttribute("data-fzit"); kat = ""; grup = "temel"; atlasCiz(alan); }; });
      alan.querySelectorAll("[data-fsay]").forEach(function (b) { b.onclick = function () { konus(b.getAttribute("data-fsay")); }; });
      alan.querySelectorAll("[data-fklip]").forEach(function (b) {
        b.onclick = function () { if (global.DHMedya && DHMedya.klipModalAc) DHMedya.klipModalAc(b.getAttribute("data-fklip"), b.getAttribute("data-fklip-tr")); };
      });
      if (global.DHMedya && DHMedya.bagla) DHMedya.bagla(alan);
      alan.querySelectorAll("[data-fekle]").forEach(function (b) {
        b.onclick = function () {
          var ok = tekraraEkle(b.getAttribute("data-fekle"), b.getAttribute("data-ftr"), b.getAttribute("data-fc"));
          b.textContent = ok ? "✓ FSRS Tekrara Eklendi" : "Hata"; b.disabled = ok;
          if (ok && global.DHTema) global.DHTema.ses("dogru");
        };
      });
      var dh = alan.querySelector("#fmDaha");
      if (dh) dh.onclick = function () { limit += 36; atlasCiz(alan); };
    }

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
            ? '<div style="padding:16px;border-radius:16px;border:2px solid #6366f1;background:#ffffff;color:#0f172a;display:grid;grid-template-columns:180px 1fr;gap:14px;align-items:center">' +
                '<div data-mterm="' + esc(secItem.en) + '"' + (yavas ? ' data-myavas="1"' : '') + ' style="position:relative;width:180px;height:132px;background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1;overflow:hidden;display:grid;place-items:center">' +
                  '<svg viewBox="0 0 140 100" width="150" height="108">' + animSvg(secItem, { yavas: yavas }) + '</svg>' +
                '</div>' +
                '<div>' +
                  '<div style="font-size:24px;font-weight:800;color:#312e81">' + esc(secKok) + ' <span style="color:#0f766e">' + esc(secItem.edat) + '</span></div>' +
                  '<div style="font-size:15px;font-weight:700;color:#0f766e;margin:4px 0">' + esc(secItem.tr || secItem.anlamEn) + '</div>' +
                  (secItem.anlamEn ? '<div style="font-size:13px;color:#475569;margin-bottom:6px">' + esc(secItem.anlamEn) + '</div>' : '') +
                  '<div style="padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:14px;color:#0f172a"><b>Örnek:</b> ' + esc(secItem.cumle) +
                    (secItem.cumleTr ? '<div style="font-size:12.5px;color:#475569;margin-top:2px">' + esc(secItem.cumleTr) + '</div>' : '') + '</div>' +
                  '<div class="pl-row" style="margin-top:8px"><button type="button" class="pl-btn ok" id="fbSes" style="padding:7px 12px;font-size:13px">🔊 Sesli Dinle</button>' +
                  '<button type="button" class="pl-btn sec" id="fbKlip" style="padding:7px 12px;font-size:13px">🎞️ Gerçek Videoda İzle</button></div>' +
                '</div></div>'
            : '<p class="pl-sub">Öbek fiiller yükleniyor…</p>');

        alan.querySelectorAll("[data-bk]").forEach(function (b) { b.onclick = function () { secKok = b.getAttribute("data-bk"); secEd = ""; if (global.DHTema) global.DHTema.ses("tik"); cizB(); }; });
        alan.querySelectorAll("[data-be]").forEach(function (b) { b.onclick = function () { secEd = b.getAttribute("data-be"); if (global.DHTema) global.DHTema.ses("tik"); cizB(); }; });
        var sb = alan.querySelector("#fbSes");
        if (sb && secItem) sb.onclick = function () { konus(secItem.en + ". " + secItem.cumle); };
        var fk = alan.querySelector("#fbKlip");
        if (fk && secItem) fk.onclick = function () { if (global.DHMedya && DHMedya.klipModalAc) DHMedya.klipModalAc(secItem.en, secItem.tr || secItem.anlamEn); };
        if (global.DHMedya && DHMedya.bagla) DHMedya.bagla(alan);
      }
      cizB();
    }

    function quizCiz(alan) {
      var pool = TEMEL_FIILLER.concat(pvList.filter(function (x) { return x.freq >= 2 && x.tr; }));
      var skor = 0, toplam = 0, seri = 0;
      function soru() {
        var hedef = pool[Math.floor(Math.random() * pool.length)];
        var aday = pool.filter(function (x) { return x.en !== hedef.en && x.tr !== hedef.tr; });
        var yakin = aday.filter(function (x) {
          return (hedef.kok && x.kok === hedef.kok) || (hedef.edat && x.edat === hedef.edat) || (hedef.kat && x.kat === hedef.kat);
        });
        var kar = yakin.concat(aday), cel = [];
        while (cel.length < 3 && kar.length) {
          var pick = kar[Math.floor(Math.random() * Math.min(20, kar.length))];
          if (pick && cel.indexOf(pick) < 0) cel.push(pick);
          kar = kar.filter(function (x) { return x !== pick; });
        }
        var ops = [hedef].concat(cel).sort(function () { return Math.random() - 0.5; });
        var bosluklu = hedef.cumle.replace(new RegExp("\\b" + hedef.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:s|es|ed|ing)?\\b", "i"), "______");

        alan.innerHTML =
          '<div style="padding:14px;border-radius:16px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a">' +
            '<div class="pl-row" style="justify-content:space-between;margin-bottom:8px">' +
              '<span class="pl-badge">🎯 Hareketi &amp; Bağlamı Tahmin Et</span>' +
              '<span style="font-weight:800;font-size:13.5px;color:#0f766e">Skor: ' + skor + '/' + toplam + (seri >= 2 ? ' · 🔥 ' + seri + ' seri' : '') + '</span>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:180px 1fr;gap:14px;align-items:center;margin-bottom:12px">' +
              '<div data-mterm="' + esc(hedef.en) + '"' + (yavas ? ' data-myavas="1"' : '') + ' style="position:relative;width:180px;height:132px;background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1;overflow:hidden;display:grid;place-items:center">' +
                '<svg viewBox="0 0 140 100" width="150" height="108">' + animSvg(hedef, { yavas: yavas }) + '</svg>' +
              '</div>' +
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

        if (global.DHMedya && DHMedya.bagla) DHMedya.bagla(alan);
        alan.querySelectorAll("[data-qo]").forEach(function (b) {
          b.onclick = function () {
            var sec = ops[+b.getAttribute("data-qo")], ok = sec.en === hedef.en;
            toplam++; if (ok) { skor++; seri++; } else { seri = 0; tekraraEkle(hedef.en, hedef.tr, hedef.cumle); }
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
                '<span><b>' + (ok ? "✓ Harika!" : "✗ Doğrusu: " + esc(hedef.en) + " (FSRS Tekrar'a eklendi!)") + '</b> — ' + esc(hedef.cumle) + '</span>' +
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
    SURUM: "5",
    KATEGORILER: KATEGORILER,
    TEMEL_FIILLER: TEMEL_FIILLER,
    OZEL_SVG: OZEL_SVG,
    animSvg: animSvg,
    cumleSorguUret: cumleSorguUret,
    cumledeFiilBul: cumledeFiilBul,
    tekraraEkle: tekraraEkle,
    pvYukle: pvYukle,
    kur: kur
  };
})(typeof window !== "undefined" ? window : globalThis);
