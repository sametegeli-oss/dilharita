/* word-popup.js — ZENGİN KELİME AÇIKLAMA POPUP (v2; v3: tek dokunuş, her ekranda auth-guard ekler)
   Dil Harita — Her sayfada İngilizce kelimeye tıkla, tam donanımlı panel aç.

   Özellikler: anlamlar + okunuş + seviye/frekans, EŞ ANLAMLILAR (kullanım
   sıklığına göre sıralı), heceler, Dinle/Yavaş/Hızlı, Kelime Açıklama (AI),
   Telaffuzunu dene, geçtiği cümleler.

   Sözlük:      data/dictionary.json
   Cümleler:    data/sentences.json
   Eş anlamlı:  data/synonyms.json      (tools/synonyms-uret.py üretir)
   Yedek frekans: data/ngram-yedek.json (tools/ngram-yedek-uret.py üretir)

   ── EŞ ANLAMLI SIRALAMASI (v3) ───────────────────────────────────────
   Liste, kelimelerin GERÇEK kullanım sıklığına göre çoktan aza sıralanır.
   Sıklık kaynağı önceliği:
     1) Google Books Ngram — CANLI. Google bu uç noktada CORS başlığı
        döndürmediği için tarayıcıdan doğrudan çağrılamaz; araya kendi
        proxy'miz girer. Proxy adresi:
             window.DH_NGRAM_PROXY   ya da   localStorage["dh-ngram-proxy"]
        Kurulum: tools/ngram-proxy.gs (Google Apps Script, 5 dakika).
        Alınan değerler localStorage'da 30 gün önbelleklenir — aynı
        kelimeye ikinci tıklamada ağa hiç çıkılmaz. Google arka arkaya
        isteklerde engelliyor, önbellek bunun için şart.
     2) data/ngram-yedek.json — proxy yoksa/çevrimdışıysa. Değerler Ngram
        ile aynı birimde ama yaklaşıktır; arayüzde "~" ile işaretlenir.
   Ayrıca her kelimenin yanında sözlükteki `frekans` alanı gösterilir:
   bu, kelimenin BU UYGULAMANIN kendi cümle korpusunda kaç kez geçtiği.
   Genel İngilizce sıklığı değildir, o yüzden sıralamada kullanılmaz —
   "yaygın ama ben hiç görmedim" ayrımını göstermek için durur.

   API: DHWordPop.lookup("running") / enable() / disable()
*/
(function(global){
  "use strict";
  if(global.DHWordPop && global.DHWordPop.__v2) return;
  /* Geri dönüş (4 Aralık, v4 tasarım): localStorage "dh-kelime-pencere" = "eski" ise eski pencere yüklenir. */
  try{ if(localStorage.getItem("dh-kelime-pencere")==="eski"){ var es=document.createElement("script"); es.src="./word-popup-eski.js?v=1"; (document.head||document.documentElement).appendChild(es); return; } }catch(e){}

  var DICT_PATHS = ["./data/dictionary.json","data/dictionary.json","./dictionary.json"];
  /* Hafif örnek havuzu önce: 8.26 MB tam veri yerine 1.16 MB id/en/tr.
     Eski dosya, eski dağıtımlar ve üretim hataları için güvenlik ağıdır. */
  var SENT_PATHS = ["./data/sentences/examples.json","data/sentences/examples.json","./data/sentences.json","data/sentences.json","./sentences.json"];
  var SYN_PATHS  = ["./data/synonyms.json","data/synonyms.json","./synonyms.json"];
  var NGY_PATHS  = ["./data/ngram-yedek.json","data/ngram-yedek.json","./ngram-yedek.json"];
  var dict=null, dictLoading=null, sentences=null, sentLoading=null;
  var syn=null, synLoading=null, ngYedek=null, ngYedekLoading=null;
  var enabled=true, popEl=null;

  /* ---------- Ngram: proxy adresi + önbellek ---------- */
  var NG_CACHE_KEY = "dh-ngram-v1";
  var NG_TTL = 30*24*60*60*1000;              /* 30 gün */
  var NG_MAX = 4000;                          /* önbellekte en fazla kelime */

  function ngProxy(){
    try{
      if(global.DH_NGRAM_PROXY) return String(global.DH_NGRAM_PROXY);
      var v=localStorage.getItem("dh-ngram-proxy");
      if(v) return v;
    }catch(e){}
    return "";
  }
  function ngCacheOku(){
    try{ return JSON.parse(localStorage.getItem(NG_CACHE_KEY)||"{}")||{}; }
    catch(e){ return {}; }
  }
  function ngCacheYaz(obj){
    try{
      var ks=Object.keys(obj);
      if(ks.length>NG_MAX){
        /* en eski kayıtları at */
        ks.sort(function(a,b){ return (obj[a].t||0)-(obj[b].t||0); });
        for(var i=0;i<ks.length-NG_MAX;i++) delete obj[ks[i]];
      }
      localStorage.setItem(NG_CACHE_KEY, JSON.stringify(obj));
    }catch(e){}
  }

  function loadDict(){
    if(dict) return Promise.resolve(dict);
    if(dictLoading) return dictLoading;
    dictLoading=(function tryPath(i){
      if(i>=DICT_PATHS.length) return Promise.resolve({});
      return fetch(DICT_PATHS[i]).then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(d){ dict=d||{}; return dict; }).catch(function(){ return tryPath(i+1); });
    })(0);
    return dictLoading;
  }
  function loadSentences(){
    if(sentences) return Promise.resolve(sentences);
    if(sentLoading) return sentLoading;
    sentLoading=(function tryPath(i){
      if(i>=SENT_PATHS.length) return Promise.resolve([]);
      return fetch(SENT_PATHS[i]).then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(d){ sentences=Array.isArray(d)?d:[]; return sentences; }).catch(function(){ return tryPath(i+1); });
    })(0);
    return sentLoading;
  }

  function loadSyn(){
    if(syn) return Promise.resolve(syn);
    if(synLoading) return synLoading;
    synLoading=(function tryPath(i){
      if(i>=SYN_PATHS.length) return Promise.resolve({});
      return fetch(SYN_PATHS[i]).then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(d){ syn=d||{}; return syn; }).catch(function(){ return tryPath(i+1); });
    })(0);
    return synLoading;
  }
  function loadNgYedek(){
    if(ngYedek) return Promise.resolve(ngYedek);
    if(ngYedekLoading) return ngYedekLoading;
    ngYedekLoading=(function tryPath(i){
      if(i>=NGY_PATHS.length) return Promise.resolve({});
      return fetch(NGY_PATHS[i]).then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(d){ ngYedek=d||{}; return ngYedek; }).catch(function(){ return tryPath(i+1); });
    })(0);
    return ngYedekLoading;
  }

  /* ================= 💎 KELİME ANALİZİ DEPOSU (IndexedDB) =================
     Neden localStorage değil: analiz kaydı kelime başına birkaç yüz bayt ve
     zamanla binlerce kelimeye çıkar; localStorage'ın ~5 MB sınırına dayanır
     ve o sınıra çarptığında SESSİZCE yazamaz (bu projede daha önce yaşandı).
     IndexedDB'nin böyle bir sorunu yok.
     Ayrı bir veritabanı kullanılıyor ("sentence-mode" değil) — cümle
     ilerlemesiyle aynı depoya yazmak dh-plan-kopru.js'in taramasını
     kirletirdi. */
  var KA_DB="dh-kelime-analiz", KA_STORE="kelimeler", kaDbP=null;

  function kaOpen(){
    if(kaDbP) return kaDbP;
    kaDbP=new Promise(function(res,rej){
      if(!global.indexedDB) return rej(0);
      var r=global.indexedDB.open(KA_DB,1);
      r.onupgradeneeded=function(){
        var db=r.result;
        if(!db.objectStoreNames.contains(KA_STORE))
          db.createObjectStore(KA_STORE,{keyPath:"w"});
      };
      r.onsuccess=function(){ res(r.result); };
      r.onerror=function(){ rej(r.error); };
    }).catch(function(){ return null; });
    return kaDbP;
  }
  function kaGet(w){
    return kaOpen().then(function(db){
      if(!db) return null;
      return new Promise(function(res){
        try{
          var q=db.transaction(KA_STORE,"readonly").objectStore(KA_STORE).get(w);
          q.onsuccess=function(){ res(q.result||null); };
          q.onerror=function(){ res(null); };
        }catch(e){ res(null); }
      });
    }).catch(function(){ return null; });
  }
  function kaPut(rec){
    return kaOpen().then(function(db){
      if(!db) return false;
      return new Promise(function(res){
        try{
          var t=db.transaction(KA_STORE,"readwrite");
          t.objectStore(KA_STORE).put(rec);
          t.oncomplete=function(){ res(true); };
          t.onerror=function(){ res(false); };
        }catch(e){ res(false); }
      });
    }).catch(function(){ return false; });
  }
  /* Dışarıdan erişim: yedekleme/aktarma için (DHWordPop.analiz.*) */
  function kaAll(){
    return kaOpen().then(function(db){
      if(!db) return [];
      return new Promise(function(res){
        var out=[];
        try{
          var q=db.transaction(KA_STORE,"readonly").objectStore(KA_STORE).openCursor();
          q.onsuccess=function(e){
            var c=e.target.result;
            if(!c) return res(out);
            out.push(c.value); c.continue();
          };
          q.onerror=function(){ res(out); };
        }catch(e){ res(out); }
      });
    }).catch(function(){ return []; });
  }

  function cleanWord(w){ return String(w||"").toLowerCase().replace(/[^a-z'-]/g,"").replace(/^'+|'+$/g,""); }
  /* Çok sözcüklü ifadelerde boşlukları koruyan temizleyici. */
  function cleanTerm(w){
    return String(w||"").toLowerCase().replace(/[’]/g,"'")
      .replace(/[^a-z' -]+/g," ").replace(/\s+/g," ").trim()
      .replace(/^'+|'+$/g,"");
  }
  function variants(w){
    var v=[w];
    if(w.length>4){
      if(/ies$/.test(w)) v.push(w.replace(/ies$/,"y"));
      if(/es$/.test(w)) v.push(w.replace(/es$/,""));
      if(/s$/.test(w)) v.push(w.replace(/s$/,""));
      if(/ing$/.test(w)){ v.push(w.replace(/ing$/,"")); v.push(w.replace(/ing$/,"e")); }
      if(/ed$/.test(w)){ v.push(w.replace(/ed$/,"")); v.push(w.replace(/ed$/,"e")); }
      if(/ied$/.test(w)) v.push(w.replace(/ied$/,"y"));
      if(/er$/.test(w)) v.push(w.replace(/er$/,""));
      if(/est$/.test(w)) v.push(w.replace(/est$/,""));
    }
    return v;
  }
  function aiHafizaBul(term){
    var k=String(term||"").toLowerCase().trim();
    if(!k) return null;
    try{
      var aiCache=JSON.parse(localStorage.getItem("dh-word-ai-cache-v2")||"{}")||{};
      var hit=aiCache[k];
      if(hit && Array.isArray(hit.v) && hit.v.length){
        return { word:k, data:{ anlamlar:hit.v, oku:"", frekans:"", seviye:"", aiHafiza:true } };
      }
      var pkgCache=JSON.parse(localStorage.getItem("dh-word-package-v3")||"{}")||{};
      var ph=pkgCache[k];
      if(ph && ph.data){
        var anl=Array.isArray(ph.data.anlamlar)&&ph.data.anlamlar.length ? ph.data.anlamlar : (ph.data.tanim ? [String(ph.data.tanim)] : []);
        if(anl.length){
          return { word:k, data:{ anlamlar:anl, oku:ph.data.telaffuz||"", frekans:"", seviye:"", aiHafiza:true } };
        }
      }
    }catch(e){}
    return null;
  }
  function findEntry(raw){
    var term=cleanTerm(raw); if(!term) return null;
    /* 1) Yerel sözlükte (kalıp veya çekim) doğrudan kayıtlıysa önce onu kullan. */
    if(dict){
      if(term.indexOf(" ")>=0){ if(dict[term]) return {word:term,data:dict[term]}; }
      else{
        var w0=cleanWord(term);
        if(w0){
          var vs0=variants(w0);
          for(var i=0;i<vs0.length;i++){ if(dict[vs0[i]]) return { word:vs0[i], data:dict[vs0[i]] }; }
        }
      }
    }
    /* 2) Daha önce AI ile öğrenilip hafızaya kaydedilmişse anında hafızadan getir! */
    var ah=aiHafizaBul(term); if(ah) return ah;
    if(term.indexOf(" ")<0){
      var w1=cleanWord(term);
      if(w1){
        var vs1=variants(w1);
        for(var j=0;j<vs1.length;j++){ var ah2=aiHafizaBul(vs1[j]); if(ah2) return ah2; }
      }
    }
    return null;
  }

  function syllabify(word){
    var w=String(word||"").toLowerCase();
    if(w.length<=3) return w;
    var parts=[], i=0, isV=function(c){ return "aeiouy".indexOf(c)>=0; };
    while(i<w.length){
      var seg=w[i]; i++;
      while(i<w.length && !isV(w[i]) && !isV(seg[seg.length-1])){ seg+=w[i]; i++; }
      while(i<w.length && isV(w[i])){ seg+=w[i]; i++; }
      parts.push(seg);
    }
    // sesli harf içermeyen parçaları (sadece ünsüz) bir öncekine yapıştır
    var merged=[];
    for(var j=0;j<parts.length;j++){
      var p=parts[j];
      var hasV=/[aeiouy]/.test(p);
      if(!hasV && merged.length){ merged[merged.length-1]+=p; }
      else merged.push(p);
    }
    return merged.join(" · ")||w;
  }

  // Cümleyi PANOYA KOPYALA (garanti) + Google Translate'i aç. Açılınca yapıştırılır.
  function openGoogleTranslate(text){
    text=String(text||"").trim(); if(!text) return;
    function fallbackCopy(t){
      try{ var ta=document.createElement("textarea"); ta.value=t; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.focus(); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); }catch(e){}
    }
    try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).catch(function(){ fallbackCopy(text); }); } else { fallbackCopy(text); } }catch(e){ fallbackCopy(text); }
    try{
      var n=document.createElement("div");
      n.textContent="📋 Cümle kopyalandı — Translate'te yapıştır";
      n.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;background:#0f1f3a;color:#fff;border:1px solid #2563eb;padding:12px 18px;border-radius:12px;font:700 13px system-ui;box-shadow:0 8px 30px rgba(0,0,0,.5);max-width:90vw;text-align:center";
      document.body.appendChild(n);
      setTimeout(function(){ n.style.transition="opacity .4s"; n.style.opacity="0"; setTimeout(function(){ n.remove(); },400); },3000);
    }catch(e){}
    window.open("https://translate.google.com/?sl=en&tl=tr&op=translate&text="+encodeURIComponent(text), "_blank");
  }

  function speak(text, rate){
    try{
      speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(String(text||""));
      u.lang="en-US"; u.rate=rate||0.9;
      u.__dhMixed=true; u.__longTTSAvatarSync=true;
      speechSynthesis.speak(u);
    }catch(e){}
  }

  /* ================= GÖRÜNÜM (v4, 4 Aralık): sade sözlük kartı =================
     Alttan açılan kart (masaüstünde ortada). Üstte kelime, okunuş, seviye, Dinle;
     sekmeler: Anlam · Örnekler · Telaffuz · Benzer; altta Yavaş · Söyle · Kartlarıma · Daha fazla.
     Yapay zekâ işleri (derin açıklama, Gemini analizi), videolar, Google Çeviri ve düzeltme
     "Daha fazla"da; hiçbiri kendiliğinden açılmaz. Sayfa koyuysa kart da koyu. Eski kimlikler
     (dhWp*) korunur: eş anlamlı, ses dalgası, AI, ezber listesi kodu aynen çalışır. */
  var IKON={
    ses:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    x:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    yavas:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 1.5M10 3h4"/></svg>',
    mik:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/></svg>',
    arti:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    tik:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    daha:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    oynat:'<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    yildiz:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.3L20 10l-5.8 1.7L12 17l-2.2-5.3L4 10l5.8-1.7z"/></svg>',
    liste:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7"/></svg>',
    video:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9v6l5-3z"/></svg>',
    dunya:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
    kalem:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    geri:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>'
  };
  var TUR_AD={"i":"İSİM","f":"FİİL","s":"SIFAT","zf":"ZARF","ed":"EDAT","bağ":"BAĞLAÇ","zm":"ZAMİR","z":"ZAMİR","ünl":"ÜNLEM","interj":"ÜNLEM","expr":"DEYİM","abrev":"KISALTMA"};
  /* "koşma [i.]" → {m:"koşma", tur:"i"} */
  function anlamAyir(m){ var x=/^(.*?)\s*\[([a-zçğıöşü]+)\.\]\s*$/i.exec(String(m||"")); return x?{m:x[1].trim(),tur:x[2].toLowerCase()}:{m:String(m||"").trim(),tur:""}; }
  function trKok(s){
    s=String(s||"").toLocaleLowerCase("tr").replace(/\(.*?\)/g," ").replace(/[^a-zçğıöşü ]/g," ").trim().split(/\s+/)[0]||"";
    if(/m[ae]k$/.test(s) && s.length>4) return s.slice(0,-3);          /* almak → al, götürmek → götür */
    return s.length>=5 ? s.slice(0,Math.max(3,s.length-2)) : s;         /* koşma → koş, güzel → güz */
  }
  /* Türkçe cümlede kök bir kelimenin BAŞINDA geçiyor mu ("al" → "alıyor" evet, "kalem" hayır) */
  function kokVar(tr, kk){ if(!kk) return false; var i=-1; while((i=tr.indexOf(kk,i+1))>=0){ if(i===0 || !/[a-zçğıöşü]/.test(tr.charAt(i-1))) return true; } return false; }

  function injectCSS(){
    if(document.getElementById("dh-wordpop-css")) return;
    var st=document.createElement("style"); st.id="dh-wordpop-css";
    st.textContent =
     ".dh-wp-ov{--wp-bg:#fff;--wp-ink:#0F1417;--wp-ink2:#5A646D;--wp-ink3:#99A2AA;--wp-line:#EDF0F2;--wp-line2:#D6DCE1;--wp-soft:#F7F9FA;--wp-chip:#EDF0F2;--wp-chip-ink:#2A3138;--wp-acc:#0F7A5A;--wp-acc-soft:#E4F1EB;--wp-acc-ink:#0B5C43;--wp-ok:#127A4B;--wp-ok-soft:#E3F2E9;--wp-uyari:#B45309;"
      +"position:fixed;inset:0;z-index:2147483600;background:rgba(15,20,23,.42);display:flex;align-items:flex-end;justify-content:center;animation:dhWpF .15s ease;font-family:Figtree,Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}"
    +".dh-wp-ov.koyu{--wp-bg:#131b26;--wp-ink:#E8EEF4;--wp-ink2:#9FB0C2;--wp-ink3:#6B7C8F;--wp-line:#1F2A38;--wp-line2:#2C3A4C;--wp-soft:#182231;--wp-chip:#1F2A38;--wp-chip-ink:#D5DEE8;--wp-acc:#22A57A;--wp-acc-soft:#123A2D;--wp-acc-ink:#7EE2B8;--wp-ok:#4ADE80;--wp-ok-soft:#123A2D;--wp-uyari:#FBBF24;background:rgba(0,0,0,.55)}"
    +".wp-box{--wp-bg:#131b26;--wp-ink:#E8EEF4;--wp-ink2:#9FB0C2;--wp-ink3:#6B7C8F;--wp-line:#1F2A38;--wp-line2:#2C3A4C;--wp-soft:#182231;--wp-chip:#1F2A38;--wp-chip-ink:#D5DEE8;--wp-acc:#22A57A;--wp-acc-soft:#123A2D;--wp-acc-ink:#7EE2B8}" /* index-app React penceresi (word-gemini-addon) eş anlamlı çizimi */
    +"@keyframes dhWpF{from{opacity:0}to{opacity:1}}"
    +".dh-wp{box-sizing:border-box;background:var(--wp-bg);color:var(--wp-ink);width:100%;max-width:520px;height:min(72vh,620px);display:flex;flex-direction:column;border-radius:26px 26px 0 0;box-shadow:0 -12px 40px rgba(15,20,23,.22);animation:dhWpUp .22s cubic-bezier(.2,.8,.2,1);padding-bottom:env(safe-area-inset-bottom);transition:height .2s ease}"
    +".dh-wp.buyuk{height:92vh}"
    +".dh-wp *{box-sizing:border-box}"
    +".dh-wp-ov .dh-wp:focus,.dh-wp-ov .dh-wp:focus-visible{outline:none!important}"
    +".dh-wp-ov .dh-wp-oy svg{width:16px!important;height:16px!important;flex:none}"
    +"@media(min-width:620px){.dh-wp-ov{align-items:center}.dh-wp{border-radius:22px;height:min(80vh,680px)}.dh-wp.buyuk{height:90vh}}"
    +"@keyframes dhWpUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}"
    +":where(.dh-wp) button{font-family:inherit;font-size:15px;font-weight:600;color:inherit;line-height:1.25;letter-spacing:normal;text-transform:none;margin:0;box-shadow:none;-webkit-tap-highlight-color:transparent}"
    +".dh-wp-tut{border:0;background:none;width:100%;display:flex;justify-content:center;padding:10px 0 4px;cursor:pointer}"
    +".dh-wp-tut i{display:block;width:40px;height:5px;border-radius:3px;background:var(--wp-line2)}"
    +".dh-wp-head{display:flex;align-items:flex-start;gap:12px;padding:6px 20px 12px}"
    +".dh-wp-kim{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}"
    +".dh-wp-word{margin:0;font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.05;color:var(--wp-ink);word-break:break-word}"
    +".dh-wp-alt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:15px;color:var(--wp-ink2)}"
    +".dh-wp-read{font-style:normal}"
    +".dh-wp-cip{padding:3px 10px;border-radius:999px;background:var(--wp-chip);color:var(--wp-chip-ink);font-size:12.5px;font-weight:700;border:0;cursor:default}"
    +".dh-wp-cip.seviye{background:var(--wp-acc-soft);color:var(--wp-acc-ink)}"
    +".dh-wp-cip.kok{cursor:pointer;text-decoration:underline;text-underline-offset:3px}"
    +".dh-wp-dinle{flex:none;width:52px;height:52px;border-radius:50%;border:0;background:var(--wp-acc);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}"
    +".dh-wp-x{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--wp-chip);color:var(--wp-chip-ink);display:flex;align-items:center;justify-content:center;cursor:pointer}"
    +".dh-wp-sekmeler{display:flex;gap:6px;padding:0 20px 12px;border-bottom:1px solid var(--wp-line);overflow-x:auto;scrollbar-width:none}"
    +".dh-wp-sekmeler::-webkit-scrollbar{display:none}"
    +".dh-wp-sekme{flex:none;padding:9px 14px;border-radius:999px;border:0;background:var(--wp-chip);color:var(--wp-chip-ink);font-size:14.5px;font-weight:600;cursor:pointer;white-space:nowrap}"
    +".dh-wp-sekme[aria-selected=true]{background:var(--wp-ink);color:var(--wp-bg);font-weight:700}"
    +".dh-wp-govde{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px 20px 18px}"
    +".dh-wp-bolme[hidden]{display:none!important}"
    +".dh-wp-etiket{display:block;margin:0 0 8px;font-size:12.5px;font-weight:800;letter-spacing:.08em;color:var(--wp-ink2)}"
    +".dh-wp-grup{margin-bottom:16px}"
    +".dh-wp-mean{display:flex;gap:10px;align-items:baseline;padding:4px 0;font-size:18px;font-weight:600;line-height:1.35;color:var(--wp-ink)}"
    +".dh-wp-mean b{flex:none;width:16px;font-size:15px;color:var(--wp-ink3)}"
    +".dh-wp-mean small{font-weight:400;color:var(--wp-ink2);font-size:15px}"
    +".dh-wp-ornek{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:16px;background:var(--wp-soft);border:1px solid var(--wp-line)}"
    +".dh-wp-ornek .en{font-size:16px;line-height:1.4;color:var(--wp-ink)}"
    +".dh-wp-ornek .tr{font-size:14px;color:var(--wp-ink2);margin-top:2px}"
    +".dh-wp-ornek mark{background:none;color:var(--wp-acc-ink);font-weight:800}"
    +".dh-wp-oy{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:var(--wp-acc-soft);color:var(--wp-acc-ink);display:flex;align-items:center;justify-content:center;cursor:pointer}"
    +".dh-wp-sents{display:flex;flex-direction:column;gap:10px}"
    +".dh-wp-sent-sag{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}"
    +".dh-wp-suz{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}"
    +".dh-wp-suz button{padding:6px 12px;border-radius:999px;border:1px solid var(--wp-line2);background:transparent;color:var(--wp-chip-ink);font-size:13.5px;font-weight:600;cursor:pointer}"
    +".dh-wp-suz button[aria-pressed=true]{border:1.5px solid var(--wp-acc);color:var(--wp-acc-ink);font-weight:800}"
    +".dh-wp-muted{color:var(--wp-ink2);font-size:14.5px;padding:6px 0}"
    +".dh-wp-heceler{font-size:30px;font-weight:800;letter-spacing:.01em;margin:0 0 6px;color:var(--wp-ink)}"
    +".dh-wp-heceler span{color:var(--wp-ink3);font-weight:600;margin:0 4px}"
    +".dh-wp-uc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 16px}"
    +".dh-wp-dg{min-height:50px;border-radius:14px;border:1px solid var(--wp-line2);background:var(--wp-bg);color:var(--wp-chip-ink);font-size:15px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 8px}"
    +".dh-wp-dg.ana{border:0;background:var(--wp-acc);color:#fff}"
    +".dh-wp-dg.koyu{border:0;background:var(--wp-ink);color:var(--wp-bg)}"
    +".dh-wp-dg:disabled{opacity:.45;cursor:default}"
    +".dh-wp-kart{border:1px solid var(--wp-line);border-radius:18px;padding:14px;margin-bottom:14px}"
    +".dh-wp-kart h3{margin:0 0 10px;font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px}"
    +".dh-wp-rec-out{font-size:14.5px;font-weight:700;margin:8px 0 0;min-height:18px}"
    +".dh-wp-wave-wrap{position:relative;width:100%;height:96px;background:var(--wp-soft);border:1px solid var(--wp-line);border-radius:12px;overflow:hidden;margin-bottom:8px}"
    +".dh-wp-wave-wrap canvas{position:absolute;inset:0;width:100%;height:100%;display:block}"
    +".dh-wp-wave-meta{display:flex;gap:8px;align-items:center;font-size:12px;font-weight:700;color:var(--wp-ink2);margin-bottom:8px}"
    +".dh-wp-wave-meta .dur{background:var(--wp-chip);padding:2px 8px;border-radius:6px;font-variant-numeric:tabular-nums}"
    +".dh-wp-wave-score{margin-left:auto;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:800;color:#03131c;display:none}"
    +".dh-wp-wv-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px}"
    +".dh-wp-wv-row button{min-height:44px;border-radius:12px;border:1px solid var(--wp-line2);background:var(--wp-bg);color:var(--wp-chip-ink);font-size:13.5px;font-weight:700;cursor:pointer;padding:4px}"
    +".dh-wp-wv-row button:disabled{opacity:.4;cursor:default}"
    +".dh-wp-wv-coach{border:0!important;background:#2F5BD3!important;color:#fff!important}"
    +".dh-wp-wv-rec.on{background:#C2410C!important;color:#fff!important;border:0!important;animation:dhWvPulse 1s infinite}"
    +"@keyframes dhWvPulse{50%{opacity:.6}}"
    +".dh-wp-wv-status{font-size:13px;color:var(--wp-ink2);min-height:16px;line-height:1.45}"
    +".dh-wp-alt-bar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:12px 16px 16px;border-top:1px solid var(--wp-line)}"
    +".dh-wp-ab{min-height:60px;border-radius:14px;border:1px solid var(--wp-line2);background:var(--wp-bg);color:var(--wp-chip-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13px;font-weight:700;cursor:pointer;padding:4px}"
    +".dh-wp-ab.kart{border:0;background:var(--wp-acc-soft);color:var(--wp-acc-ink)}"
    +".dh-wp-ab.kart.eklendi{background:var(--wp-ok-soft);color:var(--wp-ok)}"
    +".dh-wp-ab[aria-pressed=true]{border-color:var(--wp-ink);color:var(--wp-ink)}"
    +".dh-wp-menu{display:flex;flex-direction:column;gap:8px}"
    +".dh-wp-mi{display:flex;align-items:center;gap:14px;min-height:62px;padding:10px 12px;border:0;border-radius:14px;background:var(--wp-soft);color:var(--wp-ink);text-align:left;cursor:pointer;width:100%}"
    +".dh-wp-mi .ik{flex:none;width:38px;height:38px;border-radius:11px;background:var(--wp-chip);color:var(--wp-chip-ink);display:flex;align-items:center;justify-content:center}"
    +".dh-wp-mi .ik.yz{background:var(--wp-acc-soft);color:var(--wp-acc-ink)}"
    +".dh-wp-mi .yz2{display:flex;flex-direction:column;gap:2px;font-size:16px;font-weight:700}"
    +".dh-wp-mi .yz2 small{font-size:13.5px;font-weight:400;color:var(--wp-ink2)}"
    +".dh-wp-mi:disabled{opacity:.6}"
    +".dh-wp-menu-bas{margin:6px 2px 2px;font-size:12.5px;font-weight:800;letter-spacing:.08em;color:var(--wp-ink2)}"
    +".dh-wp-ai-out{background:var(--wp-soft);border:1px solid var(--wp-line);border-radius:14px;padding:14px;margin:10px 0;color:var(--wp-ink);font-size:15px;line-height:1.55;white-space:pre-wrap}"
    /* ---- eş anlamlılar ---- */
    +"#dhWpSynBox:not([style*=none])+#dhWpSynYok{display:none}"
    +".dh-wp-syn{display:block;position:relative;background:var(--wp-soft);border:1px solid var(--wp-line);border-radius:14px;padding:11px 13px;margin-bottom:8px;cursor:pointer;text-align:left;width:100%;color:var(--wp-ink)}"
    +".dh-wp-syn:disabled{cursor:default}"
    +".dh-wp-syn.self{border-color:var(--wp-acc);background:var(--wp-acc-soft)}"
    +".dh-wp-syn-ust{display:flex;align-items:baseline;gap:8px}"
    +".dh-wp-syn-k{font-size:16.5px;font-weight:800;color:var(--wp-ink)}"
    +".dh-wp-syn-tr{font-size:14px;color:var(--wp-ink2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}"
    +".dh-wp-syn-yuzde{margin-left:auto;font-size:12px;font-weight:800;color:var(--wp-acc-ink);font-variant-numeric:tabular-nums;flex:0 0 auto}"
    +".dh-wp-syn-cubuk{height:4px;border-radius:99px;background:var(--wp-chip);margin-top:7px;overflow:hidden}"
    +".dh-wp-syn-cubuk i{display:block;height:100%;background:var(--wp-acc);border-radius:99px}"
    +".dh-wp-syn-alt{font-size:12px;color:var(--wp-ink2);margin-top:5px;display:flex;gap:8px;flex-wrap:wrap}"
    +".dh-wp-syn-alt b{color:var(--wp-ink);font-weight:700}"
    +".dh-wp-syn-not{font-size:12.5px;color:var(--wp-ink2);line-height:1.5;margin-top:4px}"
    +".dh-wp-syn-not a{color:var(--wp-acc-ink)}"
    +".dh-wp-syn-kaynak{float:right;font-size:12px;font-weight:700;color:var(--wp-ink2)}"
    +".dh-wp-syn-grup{margin-bottom:14px}"
    +".dh-wp-syn-grup:last-child{margin-bottom:0}"
    +".dh-wp-syn-gbas{display:flex;align-items:baseline;gap:7px;font-size:14px;font-weight:800;color:var(--wp-ink);margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid var(--wp-line)}"
    +".dh-wp-syn-gno{background:var(--wp-acc-soft);color:var(--wp-acc-ink);border-radius:6px;padding:1px 7px;font-size:12px;flex:0 0 auto}"
    +".dh-wp-syn-gbos{font-size:13px;color:var(--wp-ink2);padding:2px 0 4px}"
    /* ---- ezber listesi (word-learning-list.js) kartın renklerine ---- */
    +".dh-wp .dh-wsl-controls button{border:1px solid var(--wp-line2)!important;background:var(--wp-bg)!important;color:var(--wp-chip-ink)!important;border-radius:12px!important;min-height:46px}"
    +".dh-wp .dh-wsl-controls span{color:var(--wp-ok)!important}"
    /* ---- Gemini yapıştırma kutusu (ayrı pencere) ---- */
    +".dh-wp-gk{position:fixed;inset:0;z-index:2147483620;background:rgba(2,6,23,.72);display:flex;align-items:center;justify-content:center;padding:14px}"
    +".dh-wp-gk-card{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:#fff;border-radius:18px;padding:18px;color:#0F1417;font-family:Figtree,Inter,system-ui,sans-serif}"
    +".dh-wp-gk-card h4{margin:0 0 6px;font-size:18px;font-weight:800}"
    +".dh-wp-gk-ad{font-size:14px;color:#5A646D;line-height:1.55;margin:0 0 12px}"
    +".dh-wp-gk-ad b{color:#0B5C43}"
    +".dh-wp-gk-row{display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap}"
    +".dh-wp-gk-row button{flex:1;min-width:126px;min-height:48px;border:0;border-radius:12px;padding:10px 8px;font-size:14px;font-weight:700;cursor:pointer}"
    +".dh-wp-gk-copy{background:#0F7A5A;color:#fff}"
    +".dh-wp-gk-open{background:#EDF0F2;color:#2A3138}"
    +".dh-wp-gk-ta{width:100%;box-sizing:border-box;min-height:110px;background:#F7F9FA;color:#0F1417;border:1px solid #D6DCE1;border-radius:12px;padding:11px;font-size:14px;line-height:1.5;resize:vertical;font-family:ui-monospace,monospace}"
    +".dh-wp-gk-ta:focus{outline:2px solid #0F7A5A;outline-offset:1px}"
    +".dh-wp-gk-msg{font-size:13.5px;font-weight:700;min-height:17px;margin:7px 0;line-height:1.45}"
    +".dh-wp-gk-send{background:#0F7A5A;color:#fff}"
    +".dh-wp-gk-close{background:#EDF0F2;color:#2A3138}";
    document.head.appendChild(st);
  }

  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];}); }
  function close(){ wvCleanup(); if(popEl){ popEl.remove(); popEl=null; } try{ speechSynthesis.cancel(); }catch(e){} }
  /* Sayfa koyu mu? (gövde zemininin parlaklığı) */
  function sayfaKoyu(){
    try{
      var els=[document.body,document.documentElement];
      for(var i=0;i<els.length;i++){
        var c=getComputedStyle(els[i]).backgroundColor, m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c||"");
        if(m && (m[4]===undefined || +m[4]>0.5)) return (0.299*m[1]+0.587*m[2]+0.114*m[3]) < 110;
      }
      return !!(global.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    }catch(e){ return false; }
  }
  /* Kök: "running" → sözlükte "run" da varsa göster */
  function kokBul(w){
    if(!dict || w.indexOf(" ")>=0) return "";
    var DUZENSIZ={went:"go",gone:"go",took:"take",taken:"take",made:"make",saw:"see",seen:"see",came:"come",got:"get",gotten:"get",gave:"give",given:"give",ran:"run",said:"say",told:"tell",knew:"know",known:"know",thought:"think",bought:"buy",brought:"bring",felt:"feel",left:"leave",kept:"keep",found:"find",wrote:"write",written:"write",spoke:"speak",spoken:"speak",ate:"eat",eaten:"eat",drank:"drink",began:"begin",begun:"begin",met:"meet",paid:"pay",sold:"sell",sent:"send",spent:"spend",built:"build",understood:"understand",stood:"stand",sat:"sit",slept:"sleep",heard:"hear",held:"hold",lost:"lose",became:"become",chose:"choose",chosen:"choose",forgot:"forget",forgotten:"forget",children:"child",men:"man",women:"woman",feet:"foot",teeth:"tooth",better:"good",best:"good",worse:"bad",worst:"bad",was:"be",were:"be",been:"be",is:"be",are:"be",has:"have",had:"have",did:"do",done:"do",does:"do"};
    var vs=variants(w);
    if(DUZENSIZ[w]) vs.splice(1,0,DUZENSIZ[w]);
    var cift=/([bcdfgklmnprstvz])\1(ing|ed|er|est)$/.exec(w); if(cift) vs.splice(1,0,w.slice(0,w.length-cift[2].length-1));
    for(var i=1;i<vs.length;i++){ if(vs[i]!==w && vs[i].length>1 && dict[vs[i]]) return vs[i]; }
    return "";
  }
  var _anlamSira=null;   /* örnek cümlelerden anlam ağırlığı: {kok: sayı} */
  function anlamCiz(anlamlar){
    var host=document.getElementById("dhWpMeans"); if(!host) return;
    var liste=(anlamlar||[]).map(function(m,i){ var a=anlamAyir(m); a.i=i; a.puan=_anlamSira?(_anlamSira[trKok(a.m)]||0):0; return a; });
    if(_anlamSira) liste.sort(function(a,b){ return (b.puan-a.puan)||(a.i-b.i); });
    if(!liste.length){ host.innerHTML='<p class="dh-wp-muted">Anlam bulunamadı.</p>'; return; }
    var gruplar=[], gor={};
    liste.forEach(function(a){ var k=a.tur||"-"; if(!gor[k]){ gor[k]={tur:a.tur,ogeler:[]}; gruplar.push(gor[k]); } gor[k].ogeler.push(a); });
    var no=0;
    host.innerHTML=gruplar.map(function(g){
      return '<div class="dh-wp-grup">'+(g.tur&&TUR_AD[g.tur]?'<span class="dh-wp-etiket">'+TUR_AD[g.tur]+'</span>':'')
        +g.ogeler.map(function(a){ no++; return '<div class="dh-wp-mean"><b>'+no+'</b><span>'+esc(a.m)+'</span></div>'; }).join("")+'</div>';
    }).join("");
  }

  function open(entry){
    injectCSS(); close(); _anlamSira=null;
    var w=entry.word, d=entry.data;
    var anlamlar=Array.isArray(d.anlamlar)?d.anlamlar:(d.anlamlar?[d.anlamlar]:[]);
    var kok=kokBul(w);
    var ov=document.createElement("div"); ov.className="dh-wp-ov"+(sayfaKoyu()?" koyu":"");
    ov.innerHTML =
     '<section class="dh-wp no-wordpop kk-ui" data-no-vis-guard="1" role="dialog" aria-modal="true" aria-label="Kelime: '+esc(w)+'">'
     +'<div class="dh-wp-tut" id="dhWpTut" tabindex="0" aria-label="Kartı büyüt ya da küçült"><i></i></div>'
     +'<div class="dh-wp-head">'
       +'<div class="dh-wp-kim">'
         +'<h2 class="dh-wp-word">'+esc(w)+'</h2>'
         +'<div class="dh-wp-alt">'
           +(d.oku?'<span class="dh-wp-read" title="Türkçe harflerle okunuşu">okunuşu: '+esc(String(d.oku).toLocaleLowerCase("tr"))+'</span>':'')
           +(d.seviye?'<span class="dh-wp-cip seviye">'+esc(d.seviye)+'</span>':'')
           +(d.aiHafiza?'<span class="dh-wp-cip seviye" title="Daha önce yapay zekâ ile öğrenilip hafızaya kaydedildi">✨ Hafızadan</span>':'')
           +(kok?'<span class="dh-wp-cip kok" id="dhWpKok" tabindex="0" title="Kök kelimeyi aç">'+esc(kok)+' kelimesinden ›</span>':'')
         +'</div>'
       +'</div>'
       +'<button type="button" class="dh-wp-dinle" id="dhWpListen" aria-label="Dinle">'+IKON.ses+'</button>'
       +'<button type="button" class="dh-wp-x" id="dhWpX" aria-label="Kapat">'+IKON.x+'</button>'
     +'</div>'
     +'<div class="dh-wp-sekmeler" role="tablist" aria-label="Bölümler">'
       +'<button type="button" class="dh-wp-sekme" role="tab" data-b="anlam" aria-selected="true">Anlam</button>'
       +'<button type="button" class="dh-wp-sekme" role="tab" data-b="ornek" aria-selected="false" id="dhWpSentTitle">Örnekler</button>'
       +'<button type="button" class="dh-wp-sekme" role="tab" data-b="telaffuz" aria-selected="false">Telaffuz</button>'
       +'<button type="button" class="dh-wp-sekme" role="tab" data-b="benzer" aria-selected="false">Benzer</button>'
     +'</div>'
     +'<div class="dh-wp-govde" id="dhWpGovde">'
       /* ANLAM */
       +'<div class="dh-wp-bolme" data-bolme="anlam">'
         +'<div id="dhWpMeans"></div>'
         +'<div id="dhWpEx1"></div>'
       +'</div>'
       /* ÖRNEKLER */
       +'<div class="dh-wp-bolme" data-bolme="ornek" hidden>'
         +'<div class="dh-wp-suz" id="dhWpSuz"></div>'
         +'<div class="dh-wp-sents" id="dhWpSents"><div class="dh-wp-muted">Cümleler yükleniyor…</div></div>'
       +'</div>'
       /* TELAFFUZ */
       +'<div class="dh-wp-bolme" data-bolme="telaffuz" hidden>'
         +'<span class="dh-wp-etiket">HECELER</span>'
         +'<p class="dh-wp-heceler">'+String(syllabify(w)).split(" · ").map(esc).join('<span>·</span>')+'</p>'
         +(d.oku?'<p class="dh-wp-muted" style="padding:0">Türkçe harflerle: <b>'+esc(String(d.oku).toLocaleLowerCase("tr"))+'</b></p>':'')
         +'<div class="dh-wp-uc">'
           +'<button type="button" class="dh-wp-dg ana" id="dhWpListen2">'+IKON.ses+'Dinle</button>'
           +'<button type="button" class="dh-wp-dg" id="dhWpSlow">Yavaş</button>'
           +'<button type="button" class="dh-wp-dg" id="dhWpFast">Hızlı</button>'
         +'</div>'
         +'<div class="dh-wp-kart"><h3>'+IKON.mik+'Söyle, dinleyeyim</h3>'
           +'<button type="button" class="dh-wp-dg koyu" id="dhWpRec" style="width:100%">'+IKON.mik+'Söylemeye başla</button>'
           +'<div class="dh-wp-rec-out" id="dhWpRecOut"></div>'
         +'</div>'
         +'<div class="dh-wp-kart"><h3>Ses dalgası: öğretmen ve sen</h3>'
           +'<div class="dh-wp-wave-wrap"><canvas id="dhWpWvCanvas"></canvas></div>'
           +'<div class="dh-wp-wave-meta">'
             +'<span class="dur">Öğretmen <span id="dhWpWvDurC">0.0s</span></span>'
             +'<span class="dur">Sen <span id="dhWpWvDurU">0.0s</span></span>'
             +'<span class="dh-wp-wave-score" id="dhWpWvScore"></span>'
           +'</div>'
           +'<div class="dh-wp-wv-row">'
             +'<button type="button" class="dh-wp-wv-coach" id="dhWpWvCoach">1. Öğretmen</button>'
             +'<button type="button" class="dh-wp-wv-rec" id="dhWpWvRec" disabled>2. Sen oku</button>'
             +'<button type="button" class="dh-wp-wv-cmp" id="dhWpWvCmp" disabled>3. Kıyasla</button>'
           +'</div>'
           +'<div class="dh-wp-wv-row">'
             +'<button type="button" class="dh-wp-wv-play" id="dhWpWvPlayC" disabled>Öğretmeni dinle</button>'
             +'<button type="button" class="dh-wp-wv-play" id="dhWpWvPlayU" disabled>Beni dinlet</button>'
             +'<button type="button" class="dh-wp-wv-play" id="dhWpWvDuet" disabled>Birlikte</button>'
           +'</div>'
           +'<div class="dh-wp-wv-status" id="dhWpWvStatus">Önce “1. Öğretmen”e dokun: öğretmenin dalgası mavi, seninki yeşil çizilir.</div>'
         +'</div>'
       +'</div>'
       /* BENZER */
       +'<div class="dh-wp-bolme" data-bolme="benzer" hidden>'
         +'<div id="dhWpSynBox" style="display:none">'
           +'<span class="dh-wp-etiket">AYNI ANLAMA GELEN KELİMELER <span class="dh-wp-syn-kaynak" id="dhWpSynKaynak">…</span></span>'
           +'<div id="dhWpSynList"></div>'
           +'<div class="dh-wp-syn-not" id="dhWpSynNot"></div>'
         +'</div>'
         +'<p class="dh-wp-muted" id="dhWpSynYok">Hazır benzer kelime bulunamadıysa “Daha fazla → Gemini kelime analizi” ile her anlam için benzerlerini çıkarabilirsin.</p>'
       +'</div>'
       /* DAHA FAZLA */
       +'<div class="dh-wp-bolme" data-bolme="daha" hidden>'
         +'<div class="dh-wp-menu">'
           +'<div class="dh-wp-menu-bas">YAPAY ZEKÂ</div>'
           +'<button type="button" class="dh-wp-mi" id="dhWpAI"><span class="ik yz">'+IKON.yildiz+'</span><span class="yz2"><span id="dhWpAILbl">Derin açıklama</span><small>Kullanımı, kalıplar, örnekler, akılda tutma ipucu</small></span></button>'
           +'<div id="dhWpAIOut"></div>'
           +'<button type="button" class="dh-wp-mi" id="dhWpGem"><span class="ik yz">'+IKON.liste+'</span><span class="yz2">Gemini kelime analizi<small>Her anlam için ayrı benzer kelimeler (kopyala-yapıştır)</small></span></button>'
           +'<div class="dh-wp-menu-bas">DİNLE VE GÖR</div>'
           +'<button type="button" class="dh-wp-mi" id="dhWpVideo"><span class="ik">'+IKON.video+'</span><span class="yz2">Gerçek videolarda dinle<small>YouGlish: kelimenin geçtiği konuşma kesitleri</small></span></button>'
           +'<button type="button" class="dh-wp-mi" id="dhWpGtr"><span class="ik">'+IKON.dunya+'</span><span class="yz2">Google Çeviri\'de aç<small>Dış site</small></span></button>'
           +'<div class="dh-wp-menu-bas">KELİMEM</div>'
           +'<button type="button" class="dh-wp-mi" id="dhWpEdit"><span class="ik">'+IKON.kalem+'</span><span class="yz2">Kelimeyi düzelt<small>Yanlış kelime ya da kalıp seçildiyse yeniden yaz</small></span></button>'
         +'</div>'
       +'</div>'
     +'</div>'
     +'<div class="dh-wp-alt-bar">'
       +'<button type="button" class="dh-wp-ab" id="dhWpSlowAlt">'+IKON.yavas+'Yavaş</button>'
       +'<button type="button" class="dh-wp-ab" id="dhWpSoyle">'+IKON.mik+'Söyle</button>'
       +'<button type="button" class="dh-wp-ab kart" id="dhWpKart">'+IKON.arti+'<span>Kartlarıma</span></button>'
       +'<button type="button" class="dh-wp-ab" id="dhWpDaha" aria-pressed="false">'+IKON.daha+'Daha fazla</button>'
     +'</div>'
     +'</section>';
    document.body.appendChild(ov); popEl=ov;
    var kart=ov.querySelector(".dh-wp");
    anlamCiz(anlamlar);
    /* v747 + v750: Kelime Derinliği + Görsel Resmiyet Termometresi + Zihin Haritası — sıfır API çağrısı */
    try{
      var der = window.DHKelimeDerinlik && DHKelimeDerinlik.bul && DHKelimeDerinlik.bul(w);
      var anBol = ov.querySelector('[data-bolme="anlam"]');
      if(der && anBol){
        var dh = '<div class="dh-wp-kart" style="margin-top:10px;border-color:rgba(15,122,90,.35)"><h3>🌳 Kelime Derinliği</h3>';
        if(der.aile){
          if(window.DHGorsel && DHGorsel.zihinHaritasi) dh += DHGorsel.zihinHaritasi(der.aile);
          else dh += '<p style="margin:4px 0;font-size:13px"><b>Aile:</b> Fiil: <code>'+esc(der.aile.v)+'</code> · İsim: <code>'+esc(der.aile.n)+'</code> · Sıfat: <code>'+esc(der.aile.adj)+'</code> · Zarf: <code>'+esc(der.aile.adv)+'</code></p>';
        }
        if(der.esdizim && der.esdizim.length){
          dh += '<p style="margin:4px 0;font-size:13px"><b>Eşdizim:</b> '+der.esdizim.map(function(e){ return '<b>'+esc(e.dogru)+'</b> <span style="opacity:.75">(<s>'+esc(e.yanlis)+'</s> ❌)</span>'; }).join(" · ")+'</p>';
        }
        if(der.resmi){
          if(window.DHGorsel && DHGorsel.resmiyetOlcegi) dh += DHGorsel.resmiyetOlcegi(der.resmi);
          else dh += '<p style="margin:4px 0;font-size:13px"><b>Resmiyet:</b> 💬 '+esc(der.resmi.gunluk)+' → 📘 '+esc(der.resmi.notr)+' → 🎩 '+esc(der.resmi.resmi)+'</p>';
        }
        dh += '<a href="./pedagoji-studyo.html#derinlik" style="display:inline-block;margin-top:6px;font-size:12.5px;font-weight:700;color:#38bdf8;text-decoration:none">Kelime Derinliği &amp; Zihin Haritası →</a></div>';
        anBol.insertAdjacentHTML("beforeend", dh);
      }
      /* v750: Somut kelimeler için hafif önbellekli görsel (bulunamazsa gizli kalır) */
      var resAcik = true;
      try{ if(window.DHPedagoji && DHPedagoji.ayar().resimliKelime === false) resAcik = false; }catch(e){}
      if(resAcik && anBol && /^[a-z]{3,16}$/i.test(String(w||""))){
        var resKutu = document.createElement("div");
        resKutu.style.cssText = "display:none;margin:0 0 10px;border-radius:12px;overflow:hidden;border:1px solid rgba(148,163,184,.25)";
        anBol.insertBefore(resKutu, anBol.firstChild);
        var hedefKel = String(w).toLowerCase();
        var resmiGetir = function(){
          if(!(window.DHResimAra && DHResimAra.bul)) return;
          DHResimAra.bul(hedefKel, hedefKel).then(function(url){
            if(!url || !resKutu.isConnected) return;
            var im = new Image(); im.alt = hedefKel; im.loading = "lazy";
            im.style.cssText = "width:100%;max-height:145px;object-fit:cover;display:block";
            im.onload = function(){ resKutu.style.display = "block"; };
            im.src = url;
            resKutu.appendChild(im);
          }).catch(function(){});
        };
        if(window.DHResimAra && DHResimAra.bul) resmiGetir();
        else if(!document.querySelector('script[src*="dh-resim-ara.js"]')){
          var rs=document.createElement("script"); rs.src="./dh-resim-ara.js?v=3"; rs.onload=resmiGetir; document.head.appendChild(rs);
        }
      }
    }catch(e){}
    /* sekmeler */
    function bolumAc(b){
      ov.querySelectorAll(".dh-wp-bolme").forEach(function(x){ x.hidden = x.getAttribute("data-bolme")!==b; });
      ov.querySelectorAll(".dh-wp-sekme").forEach(function(x){ x.setAttribute("aria-selected", x.getAttribute("data-b")===b ? "true":"false"); });
      var dg=document.getElementById("dhWpDaha"); if(dg) dg.setAttribute("aria-pressed", b==="daha"?"true":"false");
      var g=document.getElementById("dhWpGovde"); if(g) g.scrollTop=0;
      if(b==="telaffuz") setTimeout(wvDraw,30);
      if(b!=="anlam" && !kart.classList.contains("buyuk") && global.innerHeight<760) kart.classList.add("buyuk");
    }
    ov.querySelectorAll(".dh-wp-sekme").forEach(function(x){ x.onclick=function(){ bolumAc(x.getAttribute("data-b")); }; });
    ov.addEventListener("click", function(e){ if(e.target===ov) close(); });
    ov.addEventListener("keydown", function(e){ if(e.key==="Escape") close(); });
    document.getElementById("dhWpTut").onclick=function(){ kart.classList.toggle("buyuk"); };
    document.getElementById("dhWpX").onclick=close;
    var kb=document.getElementById("dhWpKok"); if(kb) kb.onclick=function(){ var k=kok; close(); setTimeout(function(){ global.DHWordPop.lookup(k); },60); };
    document.getElementById("dhWpEdit").onclick=function(){
      var changed=global.prompt("Kelimeyi veya kalıbı düzenleyin:",w);
      if(changed===null)return;
      changed=cleanTerm(changed);
      if(!changed||changed.length<2||changed.split(" ").length>8||!/^[a-z' -]+$/.test(changed)){
        global.alert("Yalnızca İngilizce bir kelime veya en fazla 8 sözcüklü kalıp yazın.");return;
      }
      loadDict().then(function(){var corrected=findEntry(changed);if(corrected)open(corrected);else defineWithAI(changed);});
    };
    document.getElementById("dhWpListen").onclick=function(){ speak(w,0.9); };
    document.getElementById("dhWpListen2").onclick=function(){ speak(w,0.9); };
    document.getElementById("dhWpSlow").onclick=function(){ speak(w,0.55); };
    document.getElementById("dhWpSlowAlt").onclick=function(){ speak(w,0.55); };
    document.getElementById("dhWpFast").onclick=function(){ speak(w,1.25); };
    document.getElementById("dhWpSoyle").onclick=function(){ bolumAc("telaffuz"); tryPronounce(w); };
    document.getElementById("dhWpDaha").onclick=function(){ bolumAc(this.getAttribute("aria-pressed")==="true" ? "anlam" : "daha"); };
    document.getElementById("dhWpVideo").onclick=function(){ window.open("https://youglish.com/pronounce/"+encodeURIComponent(w)+"/english","_blank"); };
    document.getElementById("dhWpGtr").onclick=function(){ openGoogleTranslate(w); };
    document.getElementById("dhWpAI").onclick=function(){ aiExplain(w, anlamlar); };
    document.getElementById("dhWpGem").onclick=function(){ gemAnaliz(w, anlamlar); };
    document.getElementById("dhWpRec").onclick=function(){ tryPronounce(w); };
    /* Kartlarıma: ezber listesine (word-learning-list.js) ekle */
    var kb2=document.getElementById("dhWpKart");
    function kartDurum(){ try{ var var_=global.DHWordStudyList && global.DHWordStudyList.all().some(function(x){ return x.word===w; }); kb2.classList.toggle("eklendi", !!var_); kb2.querySelector("span").textContent = var_ ? "Kartlarında" : "Kartlarıma"; if(var_) kb2.firstChild.outerHTML=IKON.tik; }catch(e){} }
    kb2.onclick=function(){
      try{
        if(!global.DHWordStudyList){ return; }
        var ilk=anlamAyir(anlamlar[0]||"").m, ex=document.querySelector("#dhWpSents .dh-wp-sent-en"), ak=document.querySelector(".card-en");
        global.DHWordStudyList.add({ word:w, meaning: (document.querySelector("#dhWpMeans .dh-wp-mean span")||{}).textContent || ilk, sentence: (ak&&ak.textContent.trim()) || (ex&&ex.textContent.trim()) || "" });
        kartDurum();
      }catch(e){}
    };
    setTimeout(kartDurum,0);
    wvInit(w);
    fillSynonyms(w);
    fillSentences(w, anlamlar);
    try{ kart.setAttribute("tabindex","-1"); kart.focus({preventScroll:true}); }catch(e){}
  }

  /* ================= 🔁 EŞ ANLAMLILAR =================
     Akış: adayları topla → sıklıkları getir (önbellek → proxy → yedek)
     → çoktan aza sırala → çiz. Ağ beklenmez: liste önce yedek/önbellek
     değerleriyle ANINDA çizilir, canlı Ngram gelince yeniden sıralanır. */

  /* Ngram değerlerini getir. Dönüş: {kelime: oran}
     kaynak: "canli" | "yedek" | "karma" */
  function ngramGetir(kelimeler){
    var cache=ngCacheOku(), simdi=Date.now();
    var sonuc={}, eksik=[];
    kelimeler.forEach(function(k){
      var c=cache[k];
      if(c && (simdi-(c.t||0))<NG_TTL){ if(typeof c.v==="number") sonuc[k]=c.v; }
      else eksik.push(k);
    });

    var proxy=ngProxy();
    if(!eksik.length) return Promise.resolve({deger:sonuc, kaynak:"canli"});
    if(!proxy){
      return loadNgYedek().then(function(y){
        eksik.forEach(function(k){ if(typeof y[k]==="number") sonuc[k]=y[k]; });
        return {deger:sonuc, kaynak: Object.keys(cache).length?"karma":"yedek"};
      });
    }

    /* Ngram uç noktası virgülle birden çok kelime kabul eder — tek istek. */
    var url = proxy + (proxy.indexOf("?")<0?"?":"&") + "content=" +
      encodeURIComponent(eksik.join(",")) +
      "&year_start=2015&year_end=2019&corpus=en-2019&smoothing=3";

    return fetch(url).then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(arr){
        if(!Array.isArray(arr)) throw 0;
        var yeni=ngCacheOku();
        arr.forEach(function(it){
          var ad=String((it&&it.ngram)||"").replace(/_[A-Z]+$/,"").toLowerCase();
          var ts=it&&it.timeseries;
          if(!ad || !Array.isArray(ts) || !ts.length) return;
          var v=Number(ts[ts.length-1])||0;
          sonuc[ad]=v; yeni[ad]={v:v,t:simdi};
        });
        /* Ngram'da hiç geçmeyen kelime cevapta gelmez; 0 olarak
           önbelleğe yaz ki her açılışta tekrar sorulmasın. */
        eksik.forEach(function(k){
          if(!(k in sonuc)){ sonuc[k]=0; yeni[k]={v:0,t:simdi}; }
        });
        ngCacheYaz(yeni);
        return {deger:sonuc, kaynak:"canli"};
      })
      .catch(function(){
        return loadNgYedek().then(function(y){
          eksik.forEach(function(k){ if(typeof y[k]==="number") sonuc[k]=y[k]; });
          return {deger:sonuc, kaynak:"yedek"};
        });
      });
  }

  function ngramYazi(v){
    if(!(v>0)) return "—";
    var yuzde=v*100;
    if(yuzde>=0.01) return yuzde.toFixed(3)+"%";
    if(yuzde>=0.0001) return yuzde.toFixed(5)+"%";
    return yuzde.toExponential(1)+"%";
  }

  function synCiz(host, liste, enBuyuk, kendisi){
    host.innerHTML = liste.map(function(r){
      var oran = enBuyuk>0 ? Math.max(2, Math.round(100*r.v/enBuyuk)) : 0;
      var alt=[];
      alt.push("<b>"+ngramYazi(r.v)+"</b> Ngram");
      if(typeof r.korpus==="number") alt.push("bu uygulamada <b>"+r.korpus+"</b> kez");
      if(r.seviye) alt.push(esc(r.seviye));
      return '<button type="button" class="dh-wp-syn'+(r.k===kendisi?" self":"")+'" data-w="'+esc(r.k)+'"'+(r.k===kendisi?" disabled":"")+'>'
        +'<div class="dh-wp-syn-ust">'
          +'<span class="dh-wp-syn-k">'+esc(r.k)+(r.k===kendisi?" ←":"")+'</span>'
          +'<span class="dh-wp-syn-tr">'+esc(r.tr||"")+'</span>'
          +'<span class="dh-wp-syn-yuzde">'+ngramYazi(r.v)+'</span>'
        +'</div>'
        +'<div class="dh-wp-syn-cubuk"><i style="width:'+oran+'%"></i></div>'
        +'<div class="dh-wp-syn-alt">'+alt.join(" · ")+'</div>'
      +'</button>';
    }).join("");
    host.querySelectorAll(".dh-wp-syn:not(.self)").forEach(function(b){
      b.onclick=function(){
        var w=b.getAttribute("data-w");
        close();
        setTimeout(function(){ global.DHWordPop.lookup(w); }, 60);
      };
    });
  }

  /* ================= 💎 GEMINI KELİME ANALİZİ =================
     Sözlükte bir kelimenin BİRDEN FAZLA anlamı var ("book" → ayırtmak /
     kitap / deftere işlemek) ve bunlar çoğu zaman bambaşka anlamlar.
     Tek bir eş anlamlı listesi bu durumda yanıltıcı: ekranda "ayırtmak"
     yazarken "volume, publication" göstermek öğrencinin kafasını karıştırır.

     Bu düğme, kelimeyi Gemini'ye HER ANLAMI AYRI AYRI analiz ettirir.
     Akış: prompt panoya kopyalanır → Gemini açılır → dönen JSON buradaki
     kutuya yapıştırılır → IndexedDB'ye yazılır → popup anlam anlam gruplu
     liste çizer. Kayıt kalıcı: aynı kelimeye bir daha tıklandığında
     Gemini'ye gitmeye gerek kalmaz, analiz anında gelir.

     Sıralama Gemini'ye bırakılmaz: her grup, elimizdeki Ngram değerlerine
     göre yeniden sıralanır (canlı proxy → önbellek → yedek dosya). Model
     sıklık konusunda yanılabilir, ölçülen değer yanılmaz. */

  /* ── PROMPT ──────────────────────────────────────────────────────
     ÇÖZÜLEN HATA: Gemini sürekli boş cevap veriyordu —
       {"kelime":"global","anlamlar":[]}   ya da   ..."es":[] ...

     SEBEP: Promptun SON satırı, hedef kelimenin adıyla ve "es":[] boş
     dizileriyle kurulmuş bir JSON şablonuydu. Modelin gördüğü son şey
     tam da doldurması istenen cevabın boş hali olunca onu aynen geri
     yazıyordu. Üstüne "eş anlamlısı yoksa boş bırak" kuralı listenin
     başındaydı ve bu davranışı pekiştiriyordu.

     ÇÖZÜM: Örnek artık BAŞKA bir kelime için ve DOLU. Hedef kelimenin
     adı örnekte hiç geçmiyor, yani kopyalanacak bir kalıp yok. Boş
     bırakma kuralı geri plana alındı ve "hepsini boş döndürmek yanlış
     cevaptır" uyarısı eklendi.                                       */
  function gemPrompt(word, anlamlar){
    var temiz=(anlamlar||[]).map(function(m){
      return String(m).replace(/\s*\[[^\]]*\]/g,"").trim();
    }).filter(Boolean);

    var bas, gorev;
    if(temiz.length){
      bas = 'Bu kelimenin uygulamamızdaki Türkçe karşılıkları:\n'
          + temiz.map(function(m,i){ return (i+1)+". "+m; }).join("\n");
      gorev = "GÖREV: Yukarıdaki HER Türkçe anlam için, o anlamda kullanılan "
            + "İngilizce eş anlamlıları yaz. \"tr\" alanına o Türkçe anlamı "
            + "aynen yaz, \"es\" alanına o anlamın eş anlamlılarını.";
    } else {
      bas = "(Bu kelimenin Türkçe karşılıkları elimde yok.)";
      gorev = "GÖREV: Önce bu kelimenin belirgin biçimde farklı 2-4 anlamını "
            + "belirle ve her birini kısa bir Türkçe karşılıkla \"tr\" alanına yaz. "
            + "Sonra her anlam için o anlamda kullanılan İngilizce eş anlamlıları "
            + "\"es\" alanına yaz.";
    }

    return [
      'İngilizce "'+word+'" kelimesini analiz et.',
      "",
      bas,
      "",
      gorev,
      "Her listeyi EN ÇOK KULLANILANDAN EN AZ KULLANILANA doğru sırala",
      "(Google Books Ngram sıklığını esas al).",
      "",
      "KURALLAR",
      "1. Eş anlamlıları o anlama göre ver. Kelimenin başka anlamının eş",
      "   anlamlılarını o gruba KARIŞTIRMA.",
      "2. Yalnızca cümlede yerine konabilecek kelimeler yaz. \"Yakın anlamlı\",",
      "   \"ilgili kavram\", \"üst kavram\" yazma.",
      "3. Sadece sözlük kökü yaz: çoğul, -ed, -ing, -er/-est biçimleri yok.",
      "4. Tek kelimelik eş anlamlılar yaz; deyim/fiil öbeği yazma (\"give up\").",
      "5. Kelimenin kendisini ve farklı yazımını (color/colour) yazma.",
      "6. Öğrencinin gerçekten kullanabileceği yaygın kelimeler yaz; nadir,",
      "   kitabi kelimeler yazma.",
      "7. Her anlam için en fazla 6 kelime.",
      temiz.length ? "8. Anlam sırasını KORU, anlamları birleştirme veya atlama." : "8. Anlamları en yaygından en az yaygına doğru sırala.",
      "9. Bir anlamın gerçekten hiç eş anlamlısı yoksa o anlamın \"es\" listesini",
      "   boş bırak — ama bu bir İSTİSNADIR. Çoğu kelimenin en az bir eş",
      "   anlamlısı vardır; zorlama, uydurma, ama kolayca da pes etme.",
      "",
      "ÇIKTI BİÇİMİ — aşağıdaki örnek BAŞKA bir kelime içindir, yalnızca",
      "biçimi göstermek amaçlıdır:",
      '{"kelime":"book","anlamlar":[{"tr":"ayırtmak","es":["reserve","arrange"]},'
        + '{"tr":"kitap","es":["volume","publication","tome"]},'
        + '{"tr":"deftere işlemek","es":["record","register","log"]}]}',
      "",
      'Şimdi AYNI biçimde, yalnızca "'+word+'" kelimesi için JSON üret.',
      "Örnekteki kelimeleri kopyalama. \"es\" listelerini GERÇEKTEN doldur;",
      "hepsini boş döndürmek yanlış cevaptır.",
      "SADECE JSON yaz — öncesinde ya da sonrasında tek kelime bile olmasın,",
      "markdown kod bloğu kullanma."
    ].join("\n");
  }

  function gemKopyala(t){
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(t); return true;
      }
    }catch(e){}
    try{
      var ta=document.createElement("textarea");
      ta.value=t; ta.style.cssText="position:fixed;opacity:0;left:-9999px";
      document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove(); return true;
    }catch(e){ return false; }
  }

  /* Kendi yapıştırma kutusu — gemini-bridge.js her sayfada yüklü değil
     (word-popup 16 sayfada var, köprü 6'sında). Bağımlılık kurmak yerine
     küçük kutuyu burada tutmak daha güvenli. */
  /* bitince(rec): kayıt başarıyla yazıldıktan sonra çağrılır.
     index-app.html'deki React popup'ına enjekte eden addon bunu kullanır
     (bkz. word-gemini-addon.js) — o sayfada dhWpSynBox yoktur. */
  function gemKutu(word, prompt, bitince){
    injectCSS();
    var ov=document.createElement("div"); ov.className="dh-wp-gk no-wordpop";
    ov.innerHTML=
      '<div class="dh-wp-gk-card">'
      +'<h4>💎 '+esc(word)+' — Gemini analizi</h4>'
      +'<p class="dh-wp-gk-ad">1) <b>Kopyala</b> → 2) <b>Gemini\'yi aç</b>, yapıştır ve gönder → '
      +'3) Gemini\'nin JSON cevabını buraya yapıştırıp <b>Kaydet</b>\'e bas.</p>'
      +'<div class="dh-wp-gk-row">'
        +'<button type="button" class="dh-wp-gk-copy" id="dhWpGkCopy">📋 Soruyu kopyala</button>'
        +'<button type="button" class="dh-wp-gk-open" id="dhWpGkOpen">💎 Gemini\'yi aç</button>'
      +'</div>'
      +'<textarea class="dh-wp-gk-ta" id="dhWpGkTa" placeholder=\'{"kelime":"...","anlamlar":[...]}\' spellcheck="false"></textarea>'
      +'<div class="dh-wp-gk-msg" id="dhWpGkMsg"></div>'
      +'<div class="dh-wp-gk-row">'
        +'<button type="button" class="dh-wp-gk-send" id="dhWpGkSend">Kaydet</button>'
        +'<button type="button" class="dh-wp-gk-close" id="dhWpGkClose">Kapat</button>'
      +'</div></div>';
    document.body.appendChild(ov);

    var msg=ov.querySelector("#dhWpGkMsg");
    function bilgi(t,renk){ msg.style.color=renk||"#9fb3d9"; msg.textContent=t; }

    if(gemKopyala(prompt)) bilgi("📋 Prompt panoya kopyalandı.","#4ade80");

    ov.querySelector("#dhWpGkCopy").onclick=function(){
      bilgi(gemKopyala(prompt) ? "📋 Kopyalandı." : "Kopyalanamadı, metni elle seç.",
            gemKopyala(prompt) ? "#4ade80" : "#f59e0b");
    };
    ov.querySelector("#dhWpGkOpen").onclick=function(){
      /* Kopyala + aç: tek merkez (ai-providers.js) */
      if(global.DHProviders&&DHProviders.openWeb) DHProviders.openWeb({site:"gemini",prompt:prompt});
      else gemKopyala(prompt);
    };
    ov.querySelector("#dhWpGkClose").onclick=function(){ ov.remove(); };
    ov.addEventListener("click",function(e){ if(e.target===ov) ov.remove(); });
    ov.querySelector("#dhWpGkSend").onclick=function(){
      var ham=ov.querySelector("#dhWpGkTa").value||"";
      var rec;
      try{ rec=gemAyristir(word, ham); }
      catch(err){ bilgi("✗ "+err.message,"#f87171"); return; }
      bilgi("⏳ Kaydediliyor…","#38bdf8");
      kaPut(rec).then(function(ok){
        ov.remove();
        if(!ok) return;
        if(typeof bitince==="function"){ try{ bitince(rec); }catch(e){} return; }
        if(popEl) fillSynonyms(word);      /* popup hâlâ açıksa anında çiz */
      });
    };
    setTimeout(function(){ try{ ov.querySelector("#dhWpGkTa").focus(); }catch(e){} }, 80);
  }

  function gemAyristir(word, ham){
    var t=String(ham||"").trim();
    if(!t) throw new Error("Önce Gemini'nin cevabını yapıştır.");
    t=t.replace(/^```[a-z]*\s*/i,"").replace(/```\s*$/,"").trim();
    var d=null;
    try{ d=JSON.parse(t); }
    catch(e){
      var m=t.match(/\{[\s\S]*\}/);
      if(m){ try{ d=JSON.parse(m[0]); }catch(e2){} }
    }
    if(!d || typeof d!=="object") throw new Error("JSON okunamadı. Cevabın tamamını yapıştırdığından emin ol.");
    var ham2=Array.isArray(d.anlamlar)?d.anlamlar:null;
    if(!ham2) throw new Error("Cevapta \"anlamlar\" listesi yok.");

    var temiz=[];
    ham2.forEach(function(g){
      if(!g) return;
      var tr=String(g.tr||"").trim();
      var es=Array.isArray(g.es)?g.es:[];
      var out=[];
      es.forEach(function(x){
        var k=String(x||"").toLowerCase().trim();
        k=k.replace(/\([^)]*\)/g,"").trim();
        if(!/^[a-z][a-z-]*$/.test(k)) return;      /* öbek/işaretli: at */
        if(k===word) return;                        /* kelimenin kendisi */
        if(out.indexOf(k)<0) out.push(k);
      });
      temiz.push({ tr:tr, es:out.slice(0,6) });
    });
    if(!temiz.length) throw new Error("Cevapta hiç anlam bulunamadı — JSON'un tamamını yapıştırdığından emin ol.");
    /* Hepsi boş gelirse KAYDETME. Boş kayıt "bu kelimenin eş anlamlısı yok"
       demek olur ve popup bir daha hiç sormaz; modelin tembel bir cevabı
       kalıcı bir yanlışa dönüşürdü. */
    var doluVar = temiz.some(function(g){ return g.es && g.es.length; });
    if(!doluVar) throw new Error("Gemini tüm listeleri boş döndürdü. Sohbette \"listeleri doldur, boş bırakma\" deyip tekrar sor, sonra yeni cevabı yapıştır.");
    return { w:word, at:Date.now(), anlamlar:temiz };
  }

  function gemAnaliz(word, anlamlar){
    gemKutu(word, gemPrompt(word, anlamlar));
  }

  /* Gruplu çizim: her anlam kendi başlığı altında, kendi içinde sıklığa
     göre sıralı. Kelimenin kendisi her grupta yer alır ki öğrenci "bu
     anlamda hangisi daha yaygın" sorusunun cevabını görsün. */
  /* GENEL ÇİZİCİ — hem bu dosyanın popup'ı hem de index-app.html'deki
     React popup'ı (word-gemini-addon.js) aynı kodu kullanır. Tek kaynak:
     iki yerde ayrı çizim = iki ayrı davranış demekti. */
  function analizCiz(host, word, rec, bilgiEl){
    if(!host) return Promise.resolve();
    host.innerHTML='<div class="dh-wp-muted">Sıklık değerleri alınıyor…</div>';

    var hepsi=[word];
    (rec.anlamlar||[]).forEach(function(g){
      (g.es||[]).forEach(function(k){ if(hepsi.indexOf(k)<0) hepsi.push(k); });
    });

    return loadDict().then(function(){ return ngramGetir(hepsi); }).then(function(res){
      function satir(k){
        var d=(dict&&dict[k])||{};
        var anl=(d.anlamlar&&d.anlamlar[0])||"";
        return { k:k, v:res.deger[k]||0,
                 tr:String(anl).replace(/\s*\[[^\]]*\]/g,"").trim(),
                 korpus: typeof d.frekans==="number"?d.frekans:null,
                 seviye:d.seviye||"" };
      }
      var html="", gruplar=[];
      (rec.anlamlar||[]).forEach(function(g,i){
        var kelimeler=[word].concat((g.es||[]).filter(function(k){ return k!==word; }));
        var satirlar=kelimeler.map(satir);
        satirlar.sort(function(a,b){ return b.v!==a.v ? b.v-a.v : (a.k<b.k?-1:1); });
        gruplar.push({ satirlar:satirlar, enBuyuk:satirlar.length?satirlar[0].v:0, bos:!(g.es||[]).length });

        html+='<div class="dh-wp-syn-grup">'
            +'<div class="dh-wp-syn-gbas"><span class="dh-wp-syn-gno">'+(i+1)+'</span>'
            +esc(g.tr||"")+'</div>';
        html+= gruplar[i].bos
             ? '<div class="dh-wp-syn-gbos">Bu anlam için eş anlamlı bulunamadı.</div>'
             : '<div class="dh-wp-syn-govde" data-grup="'+i+'"></div>';
        html+='</div>';
      });
      host.innerHTML=html;
      gruplar.forEach(function(g,i){
        if(g.bos) return;
        var kap=host.querySelector('.dh-wp-syn-govde[data-grup="'+i+'"]');
        if(kap) synCiz(kap, g.satirlar, g.enBuyuk, word);
      });

      if(bilgiEl){
        var tarih="";
        try{ tarih=new Date(rec.at||Date.now()).toLocaleDateString("tr-TR"); }catch(e){}
        bilgiEl.innerHTML="Anlam anlam Gemini analizi ("+esc(tarih)+"). Sıralama "
          + (res.kaynak==="canli" ? "Google Books Ngram değerlerine" : "yaklaşık (çevrimdışı) sıklık değerlerine")
          + " göre yapıldı. Yenilemek için 💎 düğmesine tekrar bas.";
      }
      return res;
    });
  }

  function synGrupCiz(word, rec){
    var box=document.getElementById("dhWpSynBox");
    var host=document.getElementById("dhWpSynList");
    var etiket=document.getElementById("dhWpSynKaynak");
    var not=document.getElementById("dhWpSynNot");
    if(!box||!host) return;
    box.style.display="";
    etiket.textContent="💎 Gemini";
    analizCiz(host, word, rec, not);
  }

  function fillSynonyms(word){
    var box=document.getElementById("dhWpSynBox");
    var host=document.getElementById("dhWpSynList");
    var etiket=document.getElementById("dhWpSynKaynak");
    var not=document.getElementById("dhWpSynNot");
    if(!box||!host) return;

    /* ÖNCELİK: Gemini'nin anlam anlam analizi varsa o çizilir. Statik
       synonyms.json tek düz liste verir; analiz daha zengin ve o kelimeye
       özel olduğu için onun önüne geçer. */
    kaGet(word).then(function(rec){
      if(rec && Array.isArray(rec.anlamlar) && rec.anlamlar.length){
        synGrupCiz(word, rec);
        return;
      }
      synDuzCiz(word);
    });
  }

  function synDuzCiz(word){
    var box=document.getElementById("dhWpSynBox");
    var host=document.getElementById("dhWpSynList");
    var etiket=document.getElementById("dhWpSynKaynak");
    var not=document.getElementById("dhWpSynNot");
    if(!box||!host) return;

    loadSyn().then(function(sz){
      var liste=(sz && sz[word]) || [];
      if(!liste.length){
        /* Anahtar VAR ama liste boşsa: bu kelimenin eş anlamlısı olmadığı
           daha önce belirlenmiş demektir (Gemini toplu üretimi boş döndü).
           Her açılışta AI'a yeniden sormanın anlamı yok. */
        if(sz && Object.prototype.hasOwnProperty.call(sz, word)) return;
        synAI(word);
        return;
      }

      var hepsi=[word].concat(liste.filter(function(k){ return k!==word; }));
      box.style.display="";
      host.innerHTML='<div class="dh-wp-muted">Sıklık değerleri alınıyor…</div>';
      etiket.textContent="…";

      /* satır iskeleti — sözlükten Türkçe anlam, seviye, korpus sayısı */
      var satirlar=hepsi.map(function(k){
        var d=(dict&&dict[k])||{};
        var anl=(d.anlamlar&&d.anlamlar[0])||"";
        return { k:k, v:0, tr:String(anl).replace(/\s*\[[^\]]*\]/g,"").trim(),
                 korpus: typeof d.frekans==="number"?d.frekans:null, seviye:d.seviye||"" };
      });

      ngramGetir(hepsi).then(function(res){
        satirlar.forEach(function(r){ r.v=res.deger[r.k]||0; });
        satirlar.sort(function(a,b){
          if(b.v!==a.v) return b.v-a.v;
          return a.k<b.k?-1:1;
        });
        var enBuyuk=satirlar.length?satirlar[0].v:0;
        synCiz(host, satirlar, enBuyuk, word);

        if(res.kaynak==="canli"){
          etiket.textContent="Google Ngram";
          not.innerHTML="Değerler Google Books Ngram (en-2019) kaynaklıdır — "
            +"bir kelimenin tüm kitaplardaki kelimelere oranı.";
        } else {
          etiket.textContent="~ çevrimdışı";
          not.innerHTML="Canlı Ngram alınamadı, yaklaşık değerler gösteriliyor. "
            +"Canlı değerler için Ngram proxy adresini tanımlayın "
            +"(bkz. tools/ngram-proxy.gs).";
        }
      });
    });
  }

  /* Statik dosyada yoksa AI'dan iste; sonuç kalıcı önbelleğe yazılır ki
     aynı kelime için bir daha sorulmasın. */
  /* ── AI YEDEĞİ ───────────────────────────────────────────────────
     Statik synonyms.json'da olmayan kelimeler için DHProviders'a sorar.

     ÇÖZÜLEN HATA: Listede TÜRKÇE ve harfleri eksik kelimeler çıkıyordu —
       allocation → atama, ayrma, dalm, datm, paylatrma, tahsis
     İki ayrı kusur üst üste binmişti:
       1) Model Türkçe cevap veriyordu (prompt Türkçe yazılmıştı ve
          "İngilizce yaz" talimatı yeterince baskın değildi):
          ayırma, dağılım, dağıtım, paylaştırma...
       2) Temizleyici geçersiz karakteri ELEMEK yerine SİLİYORDU:
             x.replace(/[^a-z'-]/g,"")
          "ayırma" → "ayrma", "dağılım" → "dalm". Yani hatalı kelime
          atılmıyor, tanınmaz hale getirilip listeye konuyordu.

     ÇÖZÜM
       · Kelime ASCII a-z kalıbına uymuyorsa ATILIR (kırpılmaz).
       · Sonuç, uygulamanın kendi İngilizce sözlüğüyle doğrulanır: sözlükte
         olmayan aday kabul edilmez. "atama"/"tahsis" gibi ASCII yazılan
         Türkçe kelimeleri de bu eler. Yan faydası: gösterilen her eş
         anlamlının Türkçe karşılığı ve seviyesi de vardır.
       · Prompt İngilizce yazıldı ve örneklendi.                        */
  function synAI(word, elle){
    var box=document.getElementById("dhWpSynBox");
    if(!box) return;
    var AK="dh-syn-ai-v1", depo={};
    try{ depo=JSON.parse(localStorage.getItem(AK)||"{}")||{}; }catch(e){}

    function goster(list){
      if(!list.length){ box.style.display="none"; return; }
      if(!syn) syn={};
      syn[word]=list;
      synDuzCiz(word);
      /* synDuzCiz etiketi Ngram kaynağıyla eziyor; AI olduğunu kaybetme */
      setTimeout(function(){
        var e=document.getElementById("dhWpSynKaynak");
        if(e) e.textContent="AI";
      },0);
    }

    if(Array.isArray(depo[word])){
      /* Eski sürümün ürettiği bozuk kayıtlar önbellekte kalmış olabilir;
         doğrulamadan geçmeyenleri at ve önbelleği tazele. */
      var suzulmus=depo[word].filter(gecerliEsAnlamli(word));
      if(suzulmus.length!==depo[word].length){
        depo[word]=suzulmus;
        try{ localStorage.setItem(AK, JSON.stringify(depo)); }catch(e){}
      }
      if(!suzulmus.length) return;
      goster(suzulmus);
      return;
    }
    /* v4 (4 Aralık): yapay zekâ kendiliğinden çağrılmaz. Gemini modunda chat() kopyala-yapıştır
       kutusunu açıyordu; kelimeye her dokunuşta o kutu fırlıyordu. Artık Benzer sekmesinde düğme var. */
    if(!elle){
      var yok=document.getElementById("dhWpSynYok");
      if(yok && !yok.querySelector("button")){
        var b=document.createElement("button"); b.type="button"; b.className="dh-wp-dg"; b.style.cssText="width:100%;margin-top:10px";
        b.textContent="Yapay zekâ ile benzer kelime bul";
        b.onclick=function(){ b.disabled=true; synAI(word, true); };
        yok.appendChild(document.createElement("br")); yok.appendChild(b);
      }
      return;
    }
    if(!(global.DHProviders && DHProviders.hasAnyKey && DHProviders.hasAnyKey())){
      var y2=document.getElementById("dhWpSynYok"); if(y2) y2.textContent="Yapay zekâ anahtarı bulunamadı. “Daha fazla → Gemini kelime analizi” anahtarsız da çalışır.";
      return;
    }

    box.style.display="";
    document.getElementById("dhWpSynList").innerHTML=
      '<div class="dh-wp-muted">Eş anlamlılar aranıyor…</div>';
    document.getElementById("dhWpSynKaynak").textContent="AI";

    var sys="You are an English thesaurus. Reply with ENGLISH WORDS ONLY, "
      +"as a comma-separated list, at most 6 items. Never answer in Turkish "
      +"or any other language. Never translate the word. Give dictionary base "
      +"forms only (no plurals, no -ed/-ing). Do not repeat the given word. "
      +"Do not write phrases or explanations. If there is no true synonym, "
      +"reply with nothing.\n"
      +"Example — input: allocation → output: distribution, assignment, quota\n"
      +"Example — input: abbreviation → output:";
    DHProviders.chat([{role:"system",content:sys},{role:"user",content:word}],
                     {temperature:0.2,max_tokens:60})
      .then(function(txt){
        var list=String(txt||"").toLowerCase().split(/[,\n]/)
          .map(function(x){ return x.trim(); })
          .filter(gecerliEsAnlamli(word))
          .slice(0,6);
        /* tekrarları at */
        var tekil=[]; list.forEach(function(x){ if(tekil.indexOf(x)<0) tekil.push(x); });
        depo[word]=tekil;
        try{ localStorage.setItem(AK, JSON.stringify(depo)); }catch(e){}
        goster(tekil);
      })
      .catch(function(){ box.style.display="none"; });
  }

  /* Aday gerçekten İngilizce bir kelime mi? Sözlükte varsa evet.
     (dict bu noktada yüklüdür; popup açılışı loadDict'ten sonra olur.) */
  function gecerliEsAnlamli(word){
    return function(k){
      if(!k || k===word) return false;
      if(!/^[a-z][a-z-]{1,}$/.test(k)) return false;   // ASCII değilse AT, kırpma
      if(dict && !dict[k]) return false;               // sözlükte yoksa İngilizce sayma
      return true;
    };
  }

  function aiExplain(word, anlamlar){
    var out=document.getElementById("dhWpAIOut"), btn=document.getElementById("dhWpAI");
    if(!global.DHProviders){
      out.innerHTML='<div class="dh-wp-ai-out">AI bağlantısı hazırlanıyor…</div>';
      var old=document.querySelector('script[data-dh-word-ai-provider]');
      if(old){old.addEventListener("load",function(){aiExplain(word,anlamlar);},{once:true});return;}
      var ps=document.createElement("script");ps.src="./ai-providers.js?v=t38";ps.dataset.dhWordAiProvider="1";
      ps.onload=function(){aiExplain(word,anlamlar);};
      ps.onerror=function(){out.innerHTML='<div class="dh-wp-ai-out">AI bağlantısı yüklenemedi. İnternet bağlantını kontrol et.</div>';};
      document.head.appendChild(ps);
      return;
    }
    var cacheKey="dh-word-package-v3", cache={};
    try{ cache=JSON.parse(localStorage.getItem(cacheKey)||"{}")||{}; }catch(e){}
    var ck=String(word||"").toLowerCase(), old=cache[ck];
    function draw(p){
      var lines=[];
      if(p.tanim) lines.push("📖 "+p.tanim);
      if(p.kullanim) lines.push("🧭 "+p.kullanim);
      if(p.telaffuz) lines.push("🔊 "+p.telaffuz);
      if(Array.isArray(p.kaliplar)&&p.kaliplar.length) lines.push("🧩 Kalıplar: "+p.kaliplar.join(", "));
      if(Array.isArray(p.esAnlamlilar)&&p.esAnlamlilar.length) lines.push("🔁 Eş anlamlılar: "+p.esAnlamlilar.join(", "));
      if(Array.isArray(p.ornekler)) p.ornekler.forEach(function(x){ if(x&&x.en) lines.push("• "+x.en+(x.tr?" — "+x.tr:"")); });
      if(p.ipucu) lines.push("💡 "+p.ipucu);
      out.innerHTML='<div class="dh-wp-ai-out" style="white-space:pre-line">'+esc(lines.join("\n"))+'</div>';
    }
    if(old&&old.data){ draw(old.data); return; }
    var lbl=document.getElementById("dhWpAILbl")||btn; lbl.textContent="Kelime paketi hazırlanıyor…"; btn.disabled=true;
    var sys="Sen Türk öğrenciye İngilizce öğreten bir öğretmensin. Kelimeyi tek pakette analiz et. Yalnız geçerli JSON döndür: {\"anlamlar\":[\"en uygun kısa Türkçe karşılık\",\"varsa ikinci anlam\"],\"tanim\":\"kısa Türkçe tanım\",\"kullanim\":\"ne zaman/nasıl kullanılır\",\"telaffuz\":\"Türkçe telaffuz ipucu\",\"esAnlamlilar\":[\"English word\"],\"kaliplar\":[\"English collocation\"],\"ornekler\":[{\"en\":\"English sentence\",\"tr\":\"Türkçesi\"}],\"ipucu\":\"akılda tutma ipucu\"}. anlamlar alanını ASLA boş bırakma. En fazla 6 eş anlamlı, 5 kalıp ve A1/B1/B2 düzeylerinde 3 örnek ver. Eş anlamlılar yalnız İngilizce temel biçimde olsun.";
    var usr="Kelime: \""+word+"\"\nYerel sözlük anlamları: "+anlamlar.join(", ");
    var messages=[{role:"system",content:sys},{role:"user",content:usr}];
    var badge=document.getElementById("dh-ai-source-badge");if(badge)badge.remove();
    function acceptPackage(txt){
        var t=String(txt||"").replace(/```json|```/gi,"").trim(), m=t.match(/\{[\s\S]*\}/), p=m?JSON.parse(m[0]):null;
        if(!p||!p.tanim) throw new Error("Kelime paketi okunamadı");
        var meanings=Array.isArray(p.anlamlar)?p.anlamlar.map(function(x){return String(x||"").trim();}).filter(Boolean).slice(0,4):[];
        if(!meanings.length&&p.tanim)meanings=[String(p.tanim).trim()];
        if(meanings.length){updateMeanings(meanings);if(dict)dict[ck]={anlamlar:meanings,oku:p.telaffuz||"",frekans:"",seviye:"",aiHafiza:true};try{var mc=JSON.parse(localStorage.getItem("dh-word-ai-cache-v2")||"{}")||{};mc[ck]={t:Date.now(),v:meanings};localStorage.setItem("dh-word-ai-cache-v2",JSON.stringify(mc));}catch(e){}}
        cache[ck]={at:Date.now(),data:p};
        try{ localStorage.setItem(cacheKey,JSON.stringify(cache)); }catch(e){}
        if(Array.isArray(p.esAnlamlilar)){
          var synCache={}; try{synCache=JSON.parse(localStorage.getItem("dh-syn-ai-v1")||"{}")||{};}catch(e){}
          synCache[ck]=p.esAnlamlilar.map(function(x){return String(x).toLowerCase();}).filter(gecerliEsAnlamli(ck)).slice(0,6);
          try{localStorage.setItem("dh-syn-ai-v1",JSON.stringify(synCache));}catch(e){}
        }
        draw(p);
        return p;
      }
    DHProviders.chat(messages,{temperature:0.4,max_tokens:1000,json:true,title:"💎 "+word+" kelime paketini hazırla",forceRefresh:true})
      .then(acceptPackage)
      .catch(function(err){
        if(err&&err.code==="abort")throw err;
        if(!(DHProviders.manualChat))throw err;
        out.innerHTML='<div class="dh-wp-ai-out">API yanıtı alınamadı. Gemini kopyala-yapıştır ile devam et.</div>';
        return DHProviders.manualChat(messages,{json:true,title:"💎 "+word+" anlamı ve kelime paketi"}).then(acceptPackage);
      })
      .catch(function(err){ out.innerHTML='<div class="dh-wp-ai-out">'+((err&&err.code==="abort")?'İşlem kapatıldı. İstersen yeniden deneyebilirsin.':'Açıklama alınamadı. AI tercihini veya bağlantını kontrol et.')+'</div>'; })
      .then(function(){ var l2=document.getElementById("dhWpAILbl")||btn; l2.textContent="Derin açıklama"; btn.disabled=false; });
  }

  function tryPronounce(word){
    var out=document.getElementById("dhWpRecOut");
    var SR=global.SpeechRecognition||global.webkitSpeechRecognition;
    if(!SR){ out.style.color="#f87171"; out.textContent="Bu cihaz/tarayıcı ses tanımayı desteklemiyor."; return; }
    var rec=new SR(); rec.lang="en-US"; rec.interimResults=false; rec.maxAlternatives=3;
    out.style.color="#38bdf8"; out.textContent="🎙 Dinliyorum… kelimeyi söyle.";
    rec.onresult=function(e){
      var heard="";
      for(var i=0;i<e.results[0].length;i++){ heard=(e.results[0][i].transcript||"").toLowerCase().trim(); if(heard.indexOf(word.toLowerCase())>=0) break; }
      var ok=heard.indexOf(word.toLowerCase())>=0;
      out.style.color= ok?"#34d399":"#f59e0b";
      out.textContent= ok?"✓ Harika! Doğru telaffuz ("+heard+")":"Duyduğum: \""+heard+"\" — tekrar dene.";
    };
    rec.onerror=function(){ out.style.color="#f87171"; out.textContent="Ses alınamadı, tekrar dene."; };
    try{ rec.start(); }catch(e){ out.textContent="Başlatılamadı."; }
  }

  /* Örnek cümleler: tekrarsız (aynı İngilizce cümle bir kez), en fazla 12; anlamlara göre süzülebilir.
     Cümlelerin Türkçesinde en sık geçen anlam, Anlam sekmesinde öne alınır. */
  function fillSentences(word, anlamlar){
    loadSentences().then(function(list){
      var host=document.getElementById("dhWpSents"); if(!host) return;
      var re=new RegExp("\\b"+word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i");
      var found=[], gor={}, tum=[];
      for(var i=0;i<list.length && tum.length<300;i++){
        var en=String(list[i].en||""); if(!re.test(en)) continue;
        tum.push(list[i]);
        var k=en.toLowerCase().replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
        if(gor[k] || found.length>=12) continue; gor[k]=1; found.push(list[i]);
      }
      /* anlam ağırlığı: her anlamın Türkçe kökü cümle çevirilerinde kaç kez geçiyor */
      var anl=(anlamlar||[]).map(function(m){ return anlamAyir(m).m; }).filter(Boolean);
      if(anl.length && tum.length){
        var sira={}, trler=tum.map(function(s){ return String(s.tr||"").toLocaleLowerCase("tr"); });
        anl.forEach(function(m){ var kk=trKok(m); if(!kk) return; sira[kk]=trler.filter(function(t){ return kokVar(t,kk); }).length; });
        if(Object.keys(sira).some(function(k){ return sira[k]>0; })){ _anlamSira=sira; anlamCiz(anlamlar); }
      }
      var titleEl=document.getElementById("dhWpSentTitle");
      if(titleEl) titleEl.textContent="Örnekler"+(found.length?" "+found.length:"");
      function satir(s){
        var en=esc(s.en||"").replace(re, function(m){ return "<mark>"+m+"</mark>"; });
        return '<div class="dh-wp-ornek"><button type="button" class="dh-wp-oy" data-en="'+esc(s.en||"")+'" aria-label="Cümleyi dinle">'+IKON.oynat+'</button>'
          +'<div class="dh-wp-sent-sag"><div class="en dh-wp-sent-en">'+en+'</div>'+(s.tr?'<div class="tr">'+esc(s.tr)+'</div>':'')+'</div></div>';
      }
      function bagla(kap){ kap.querySelectorAll(".dh-wp-oy").forEach(function(b){ b.onclick=function(){ speak(b.getAttribute("data-en"),0.9); }; }); }
      var ex1=document.getElementById("dhWpEx1");
      if(ex1 && found.length){ ex1.innerHTML='<span class="dh-wp-etiket">ÖRNEK</span>'+satir(found[0]); bagla(ex1); }
      if(!found.length){ host.innerHTML='<div class="dh-wp-muted">Bu kelime için örnek cümle bulunamadı.</div>'; return; }
      /* süzgeç: anlam köküne göre */
      var suz=document.getElementById("dhWpSuz"), secili="";
      var cipler=anl.map(function(m){ var kk=trKok(m); return { m:m, kk:kk, n: kk?found.filter(function(s){ return kokVar(String(s.tr||"").toLocaleLowerCase("tr"),kk); }).length:0 }; }).filter(function(c){ return c.n>0; });
      function ciz(){
        var liste=secili ? found.filter(function(s){ return kokVar(String(s.tr||"").toLocaleLowerCase("tr"),secili); }) : found;
        host.innerHTML=liste.map(satir).join(""); bagla(host);
        if(suz) suz.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed", (b.getAttribute("data-k")||"")===secili ? "true":"false"); });
      }
      if(suz && cipler.length>1){
        suz.innerHTML='<button type="button" data-k="" aria-pressed="true">Hepsi</button>'+cipler.map(function(c){ return '<button type="button" data-k="'+esc(c.kk)+'" aria-pressed="false">'+esc(c.m)+' · '+c.n+'</button>'; }).join("");
        suz.querySelectorAll("button").forEach(function(b){ b.onclick=function(){ secili=b.getAttribute("data-k")||""; ciz(); }; });
      }
      ciz();
    });
  }

  function updateMeanings(list){
    if(!popEl) return;
    anlamCiz((list||[]).map(function(m){ return String(m); }));
  }

  /* Kelime yerel sözlükte (variants dahil) bulunamazsa: büyük ekranı yine de
     aç, ve AI (Groq/Cerebras/Gemini) ile anlık Türkçe anlam üretmeyi dene. */
  function defineWithAI(word){
    open({ word: word, data: { anlamlar: ["⏳ Sözlükte yok — AI ile anlam aranıyor…"], oku:"", frekans:"", seviye:"" } });
    /* AI tanımlarını 30 gün cihazda tut: aynı nadir kelime için yeniden
       sağlayıcı çağrısı yapılmaz. Anahtar veya içerik buluta gönderilmez. */
    var aiCacheKey="dh-word-ai-cache-v2", aiCache={};
    try{ aiCache=JSON.parse(localStorage.getItem(aiCacheKey)||"{}")||{}; }catch(e){}
    var cached=aiCache[String(word||"").toLowerCase()];
    if(cached && Array.isArray(cached.v) && cached.v.length){
      updateMeanings(cached.v); return;
    }
    /* İKİ AYRI DURUM — eskiden ikisi de "anahtar ekle" diyordu ve
       anahtarı olan kullanıcı neden çalışmadığını anlayamıyordu.
       word-popup.js 16 sayfada yüklüyken ai-providers.js bunların
       yalnızca 11'inde yüklüydü. */
    if(!global.DHProviders){
      updateMeanings(["📕 Bu kelime yerel sözlükte yok.",
        "⚠ Bu sayfada AI sağlayıcı betiği (ai-providers.js) yüklü değil — anahtarın kayıtlı olsa bile buradan kullanılamaz. “Daha fazla → Gemini kelime analizi” yine de çalışır."]);
      return;
    }
    if(!(DHProviders.hasAnyKey && DHProviders.hasAnyKey())){
      updateMeanings(["📕 Bu kelime yerel sözlükte yok. AI açıklaması için öğretmen sayfasından bir API anahtarı ekle (Groq, Cerebras veya Gemini)."]);
      return;
    }
    var sys="Sen İngilizce-Türkçe sözlük gibi çalışıyorsun. Verilen İngilizce kelimenin veya kalıbın bağlama uygun 1-3 kısa Türkçe karşılığını bul. Yalnız geçerli JSON döndür: {\"anlamlar\":[\"en uygun Türkçe karşılık\",\"varsa ikinci karşılık\"]}. anlamlar alanını boş bırakma.";
    var usr="Kelime: \""+word+"\"";
    var badge=document.getElementById("dh-ai-source-badge");if(badge)badge.remove();
    DHProviders.chat([{role:"system",content:sys},{role:"user",content:usr}],{temperature:0.2,max_tokens:140,json:true,forceRefresh:true})
      .then(function(txt){
        var text=String(txt||"").replace(/```(?:json)?|```/gi,"").trim(),match=text.match(/\{[\s\S]*\}/),obj=match?JSON.parse(match[0]):{},list=Array.isArray(obj.anlamlar)?obj.anlamlar.map(function(s){return String(s||"").trim();}).filter(Boolean).slice(0,3):[];
        if(!list.length)throw new Error("meaning-format");
        updateMeanings(list);
        var ck2=String(word||"").toLowerCase().trim();
        if(dict) dict[ck2]={ anlamlar:list, oku:"", frekans:"", seviye:"", aiHafiza:true };
        try{
          aiCache[ck2]={t:Date.now(),v:list};
          var keys=Object.keys(aiCache); if(keys.length>1000) keys.sort(function(a,b){return aiCache[b].t-aiCache[a].t;}).slice(1000).forEach(function(k){delete aiCache[k];});
          localStorage.setItem(aiCacheKey,JSON.stringify(aiCache));
        }catch(e){}
      })
      .catch(function(err){
        var code = err && err.code;
        var msg =
          code==="no-key" ? "📕 Bu kelime yerel sözlükte yok ve AI anahtarı bulunamadı. Öğretmen sayfasından bir API anahtarı ekle (Groq, Cerebras veya Gemini)." :
          code==="rate" || code==="all-failed" ? "⏳ Tüm AI sağlayıcıları şu an limitte/başarısız. Biraz sonra tekrar dene." :
          code==="bad-key" ? "🔑 API anahtarı geçersiz görünüyor. Öğretmen sayfasından anahtarını kontrol et." :
          code==="network" ? "📡 Ağ/CORS hatası — internet bağlantını kontrol et." :
          "Anlam otomatik alınamadı. “Daha fazla → Derin açıklama” ile yeniden dene.";
        updateMeanings([msg]);
      });
  }

  /* ================= 🌊 SES DALGASI (sesdalga.html mantığı — kelime bazlı) =================
     Aynı ölçüm hattı: analyser fftSize=64, 40ms örnekleme, ortalama genlik.
     Hoca: TTS hoparlörden konuşurken mikrofon (yankı bastırma KAPALI) gerçek sesi kaydeder.
     Kıyas: sessizlik kırpma (eşik 8) → süre (tempo), zirve konumu (vurgu), STT (söz). */
  var WV = null;
  function wvCleanup(){
    if(!WV) return;
    try{ if(WV.timer) clearInterval(WV.timer); }catch(e){}
    try{ if(WV.rec && WV.rec.state!=="inactive") WV.rec.stop(); }catch(e){}
    try{ if(WV.stream) WV.stream.getTracks().forEach(function(t){t.stop();}); }catch(e){}
    try{ if(WV.sr) WV.sr.stop(); }catch(e){}
    try{ (WV.playing||[]).forEach(function(a){a.pause();}); }catch(e){}
    if(WV.coachUrl){ try{ URL.revokeObjectURL(WV.coachUrl); }catch(e){} }
    if(WV.userUrl){ try{ URL.revokeObjectURL(WV.userUrl); }catch(e){} }
    WV=null;
  }
  function wvEl(id){ return document.getElementById(id); }
  function wvStatus(msg,color){ var s=wvEl("dhWpWvStatus"); if(s){ s.textContent=msg; s.style.color=color||"#9fb3d9"; } }
  function wvAvg(arr){ var t=0; for(var i=0;i<arr.length;i++) t+=arr[i]; return t/arr.length; }
  function wvTrim(d){ var TH=8,s=0,e=d.length-1; while(s<d.length&&d[s]<TH)s++; while(e>s&&d[e]<TH)e--; return d.slice(s,e+1); }
  function wvResample(data,len){
    if(!data.length||data.length===len) return data.slice();
    var out=[],r=(data.length-1)/Math.max(len-1,1);
    for(var i=0;i<len;i++){ var p=i*r,a=Math.floor(p),b=Math.min(a+1,data.length-1),w=p-a; out.push(data[a]*(1-w)+data[b]*w); }
    return out;
  }
  function wvTemplate(word){
    var n=Math.max(1,syllabify(word).split("·").length), frames=Math.max(14,n*11), out=[];
    for(var i=0;i<frames;i++){
      var pos=i/frames*n, k=Math.floor(pos), c=(pos-k)-0.5;
      out.push(Math.max(6,Math.round(62*Math.exp(-c*c*10))));
    }
    return out;
  }
  function wvDraw(){
    if(!WV) return;
    var cv=wvEl("dhWpWvCanvas"); if(!cv) return;
    var w=cv.clientWidth,h=cv.clientHeight;
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    var ctx=cv.getContext("2d"); ctx.clearRect(0,0,w,h);
    var C=WV.viewC||[], U=WV.viewU||[];
    if(C.length&&U.length&&C.length===U.length){
      ctx.fillStyle="rgba(244,63,94,0.12)"; ctx.beginPath();
      var st=w/Math.max(C.length-1,1);
      for(var i=0;i<C.length;i++){
        var yC=h-(C[i]/100)*(h*0.85)-2, yU=h-((U[i]||0)/100)*(h*0.85)-2, x=i*st;
        if(i===0) ctx.moveTo(x,yC); else ctx.lineTo(x,yC);
        ctx.lineTo(x,yU);
      }
      ctx.fill();
    }
    function line(data,color){
      if(!data.length) return;
      ctx.strokeStyle=color; ctx.lineWidth=2; ctx.beginPath();
      var st=w/Math.max(data.length-1,1);
      for(var i=0;i<data.length;i++){
        var y=h-(data[i]/100)*(h*0.85)-2;
        if(i===0) ctx.moveTo(0,y); else ctx.lineTo(i*st,y);
      }
      ctx.stroke();
    }
    line(C,"#38bdf8"); line(U,"#4ade80");
  }
  function wvInit(word){
    wvCleanup();
    WV={word:word,coach:[],user:[],viewC:[],viewU:[],coachUrl:null,userUrl:null,
        coachDur:0,userDur:0,timer:null,stream:null,rec:null,sr:null,heard:"",
        recording:false,playing:[]};
    var bC=wvEl("dhWpWvCoach"),bR=wvEl("dhWpWvRec"),bK=wvEl("dhWpWvCmp"),
        pC=wvEl("dhWpWvPlayC"),pU=wvEl("dhWpWvPlayU"),pD=wvEl("dhWpWvDuet");
    if(!bC) return;
    bC.onclick=function(){ wvCoach(word); };
    bR.onclick=function(){ WV.recording ? wvStopRec() : wvRecord(word); };
    bK.onclick=function(){ wvCompare(word); };
    pC.onclick=function(){ wvPlay("coach",word); };
    pU.onclick=function(){ wvPlay("user",word); };
    pD.onclick=function(){ wvPlay("duet",word); };
    setTimeout(wvDraw,60);
  }
  function wvStopAudio(){ try{ (WV.playing||[]).forEach(function(a){a.pause();}); }catch(e){} WV.playing=[]; }
  function wvCoach(word){
    var me=WV; if(!me) return;
    wvStopAudio();
    me.coach=[]; me.viewC=[]; me.viewU=me.user.slice();
    if(me.coachUrl){ try{ URL.revokeObjectURL(me.coachUrl); }catch(e){} me.coachUrl=null; }
    var sc=wvEl("dhWpWvScore"); if(sc) sc.style.display="none";
    wvEl("dhWpWvCoach").disabled=true;
    wvStatus("🎓 Hoca konuşuyor — hoparlör açık olsun, dalga canlı çiziliyor…","#38bdf8");
    var capStream=null,capCtx=null,capAn=null,capData=null,capRec=null,chunks=[],micFail=false;
    function finish(){
      if(WV!==me) return;
      clearInterval(me.timer); me.timer=null;
      try{ if(capRec&&capRec.state!=="inactive") capRec.stop(); }catch(e){}
      try{ if(capStream) capStream.getTracks().forEach(function(t){t.stop();}); }catch(e){}
      try{ if(capCtx) capCtx.close(); }catch(e){}
      setTimeout(function(){
        if(WV!==me) return;
        var mx=0; for(var i=0;i<me.coach.length;i++) if(me.coach[i]>mx) mx=me.coach[i];
        if(micFail||!me.coach.length||mx<20){
          me.coach=wvTemplate(word); me.coachUrl=null;
          wvStatus(micFail?"⚠️ Mikrofon izni yok — ritim şablonu kullanıldı. Yine de kaydını kıyaslayabilirsin.":"⚠️ Mikrofon hocayı duyamadı (kulaklık takılı olabilir) — ritim şablonu kullanıldı.","#f59e0b");
        }else{
          wvStatus("🎓 Hoca hazır (gerçek kayıt). Şimdi '2. Sen Oku' ile aynı kelimeyi söyle.","#4ade80");
        }
        me.coachDur=me.coach.length*0.04;
        me.viewC=me.coach.slice();
        wvEl("dhWpWvDurC").textContent=me.coachDur.toFixed(1)+"s";
        wvEl("dhWpWvCoach").disabled=false;
        wvEl("dhWpWvRec").disabled=false;
        wvEl("dhWpWvPlayC").disabled=false;
        if(me.user.length) wvEl("dhWpWvCmp").disabled=false;
        wvDraw();
      },250);
    }
    var pStream = (navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)
      ? navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false}})
      : Promise.reject();
    pStream.then(function(st){
      if(WV!==me){ st.getTracks().forEach(function(t){t.stop();}); return; }
      capStream=st;
      capCtx=new (window.AudioContext||window.webkitAudioContext)();
      capAn=capCtx.createAnalyser(); capAn.fftSize=64;
      capData=new Uint8Array(capAn.frequencyBinCount);
      capCtx.createMediaStreamSource(st).connect(capAn);
      try{
        capRec=new MediaRecorder(st);
        capRec.ondataavailable=function(e){ if(e.data.size>0) chunks.push(e.data); };
        capRec.onstop=function(){ if(chunks.length&&WV===me) me.coachUrl=URL.createObjectURL(new Blob(chunks,{type:"audio/webm"})); };
        capRec.start();
      }catch(e){}
    }).catch(function(){ micFail=true; })
    .then(function(){
      if(WV!==me) return;
      if(!("speechSynthesis" in window)){ me.coach=wvTemplate(word); finish(); return; }
      try{ speechSynthesis.cancel(); }catch(e){}
      var u=new SpeechSynthesisUtterance(word);
      u.lang="en-US"; u.rate=0.78; u.__dhMixed=true;
      me.timer=setInterval(function(){
        var vol=15;
        if(capAn){ capAn.getByteFrequencyData(capData); vol=wvAvg(capData); }
        me.coach.push(vol);
        me.viewC=me.coach;
        wvEl("dhWpWvDurC").textContent=(me.coach.length*0.04).toFixed(1)+"s";
        wvDraw();
      },40);
      u.onend=finish;
      u.onerror=finish;
      speechSynthesis.speak(u);
      setTimeout(function(){ if(me.timer) finish(); },6000); /* emniyet */
    });
  }
  function wvRecord(word){
    var me=WV; if(!me||me.recording) return;
    wvStopAudio();
    me.user=[]; me.viewU=[]; me.viewC=me.coach.slice(); me.heard="";
    if(me.userUrl){ try{ URL.revokeObjectURL(me.userUrl); }catch(e){} me.userUrl=null; }
    var sc=wvEl("dhWpWvScore"); if(sc) sc.style.display="none";
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
      if(WV!==me){ st.getTracks().forEach(function(t){t.stop();}); return; }
      me.stream=st;
      var ctxA=new (window.AudioContext||window.webkitAudioContext)();
      me.ctxA=ctxA;
      var an=ctxA.createAnalyser(); an.fftSize=64;
      var da=new Uint8Array(an.frequencyBinCount);
      ctxA.createMediaStreamSource(st).connect(an);
      var chunks=[];
      try{
        me.rec=new MediaRecorder(st);
        me.rec.ondataavailable=function(e){ if(e.data.size>0) chunks.push(e.data); };
        me.rec.onstop=function(){ if(chunks.length&&WV===me){ me.userUrl=URL.createObjectURL(new Blob(chunks,{type:"audio/webm"})); wvEl("dhWpWvPlayU").disabled=false; if(me.coachUrl) wvEl("dhWpWvDuet").disabled=false; } };
        me.rec.start();
      }catch(e){}
      var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(SR){ try{ me.sr=new SR(); me.sr.lang="en-US"; me.sr.onresult=function(e){ me.heard=(e.results[0][0].transcript||"").toLowerCase(); }; me.sr.start(); }catch(e){ me.sr=null; } }
      me.recording=true;
      var b=wvEl("dhWpWvRec"); b.textContent="■ Durdur"; b.classList.add("on");
      wvStatus("🎙️ Kaydediliyor — \""+word+"\" de ve durdur…","#f43f5e");
      me.timer=setInterval(function(){
        an.getByteFrequencyData(da);
        me.user.push(wvAvg(da));
        me.viewU=me.user;
        wvEl("dhWpWvDurU").textContent=(me.user.length*0.04).toFixed(1)+"s";
        wvDraw();
        if(me.user.length*0.04>=6) wvStopRec(); /* tek kelime için emniyet tavanı */
      },40);
    }).catch(function(){ wvStatus("Mikrofon izni verilmedi.","#f87171"); });
  }
  function wvStopRec(){
    var me=WV; if(!me||!me.recording) return;
    me.recording=false;
    clearInterval(me.timer); me.timer=null;
    try{ if(me.rec&&me.rec.state!=="inactive") me.rec.stop(); }catch(e){}
    try{ if(me.stream) me.stream.getTracks().forEach(function(t){t.stop();}); }catch(e){}
    try{ if(me.ctxA) me.ctxA.close(); }catch(e){}
    try{ if(me.sr) me.sr.stop(); }catch(e){}
    me.stream=null; me.rec=null;
    me.userDur=me.user.length*0.04;
    var b=wvEl("dhWpWvRec"); b.textContent="🎙️ 2. Sen Oku"; b.classList.remove("on");
    if(me.coach.length) wvEl("dhWpWvCmp").disabled=false;
    wvStatus("Kaydın hazır. '3. Kıyasla' ile hocayla karşılaştır.","#4ade80");
  }
  function wvNormEnv(d){
    var mx=0; for(var i=0;i<d.length;i++) if(d[i]>mx) mx=d[i];
    if(mx<=0) return d.slice();
    var out=[]; for(var j=0;j<d.length;j++) out.push(d[j]/mx*100);
    return out;
  }
  function wvPearson(a,b){
    var n=Math.min(a.length,b.length); if(n<3) return 0;
    var ma=0,mb=0,i;
    for(i=0;i<n;i++){ ma+=a[i]; mb+=b[i]; } ma/=n; mb/=n;
    var num=0,da=0,db=0;
    for(i=0;i<n;i++){ var x=a[i]-ma,y=b[i]-mb; num+=x*y; da+=x*x; db+=y*y; }
    var den=Math.sqrt(da*db);
    return den?num/den:0;
  }
  function wvLevSim(a,b){
    a=String(a||""); b=String(b||"");
    if(!a.length||!b.length) return 0;
    if(a===b) return 1;
    var m=a.length,n=b.length,d=[],i,j;
    for(i=0;i<=m;i++) d[i]=[i];
    for(j=0;j<=n;j++) d[0][j]=j;
    for(i=1;i<=m;i++) for(j=1;j<=n;j++)
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    return 1-d[m][n]/Math.max(m,n);
  }
  function wvSozScore(heard,word){
    heard=String(heard||"").toLowerCase(); word=String(word||"").toLowerCase();
    if(!heard) return null;
    if(heard.indexOf(word)>=0) return 100;
    var best=0, toks=heard.split(/[^a-z']+/);
    for(var i=0;i<toks.length;i++){ var s=wvLevSim(toks[i],word); if(s>best) best=s; }
    if(best>=0.8) return 100;
    if(best>=0.5) return Math.round(60+best*40);
    return Math.round(40+best*40);
  }
  function wvCompare(word){
    var me=WV; if(!me||!me.coach.length||!me.user.length) return;
    var sC=wvTrim(me.coach), sU=wvTrim(me.user);
    if(!sC.length||!sU.length){ wvStatus("Ses algılanamadı — tekrar dene.","#f59e0b"); return; }
    var dC=sC.length*0.04, dU=sU.length*0.04;
    var nC=wvNormEnv(sC), nU=wvNormEnv(sU);
    var rU=wvResample(nU,nC.length);
    me.viewC=nC; me.viewU=rU; wvDraw();
    wvEl("dhWpWvDurC").textContent=dC.toFixed(1)+"s Net";
    wvEl("dhWpWvDurU").textContent=dU.toFixed(1)+"s Net";
    /* Tempo: tek kelimede ±0.15s serbest, sonrası yumuşak ceza */
    var excess=Math.max(0,Math.abs(dC-dU)-0.15);
    var tempo=Math.max(0,Math.round(100-excess/Math.max(dC,0.2)*80));
    /* Şekil: normalize zarfların korelasyonu; r=1→100, r=0→50 */
    var r=Math.max(-1,Math.min(1,wvPearson(nC,rU)));
    var shape=Math.round(((r+1)/2)*100);
    /* Vurgu: zirve konumu, %12 kayma serbest */
    var mC=0,iC=0,mU=0,iU=0;
    for(var i=0;i<nC.length;i++){
      if(nC[i]>mC){mC=nC[i];iC=i;}
      if(rU[i]>mU){mU=rU[i];iU=i;}
    }
    var shift=Math.abs(iC-iU)/nC.length;
    var vurgu=shift<=0.12?100:Math.max(0,Math.round(100-(shift-0.12)*220));
    var soz=wvSozScore(me.heard,word);
    var genel=(soz!==null)
      ? Math.round(soz*0.4+shape*0.25+vurgu*0.15+tempo*0.2)
      : Math.round(shape*0.4+vurgu*0.25+tempo*0.35);
    var sc=wvEl("dhWpWvScore");
    sc.style.display="inline-block"; sc.style.color="#03131c";
    if(genel>=85){ sc.textContent="Kusursuz 🌟 %"+genel; sc.style.background="#10b981"; }
    else if(genel>=65){ sc.textContent="İyi 👍 %"+genel; sc.style.background="#3b82f6"; sc.style.color="#fff"; }
    else{ sc.textContent="Gelişmeli 🎯 %"+genel; sc.style.background="#f59e0b"; }
    var det="Şekil %"+shape+" • Tempo %"+tempo+" • Vurgu %"+vurgu+(soz!==null?" • Söz %"+soz:"");
    if(genel>=85) wvStatus("🌟 "+det+" — dalgan hocayla neredeyse örtüşüyor.","#34d399");
    else if(genel>=65) wvStatus("👍 "+det+" — Düet ile farkı dinleyip tekrar dene.","#60a5fa");
    else wvStatus("🎯 "+det+" — hocayı dinle, ▶ Düet ile aynala.","#f59e0b");
  }
  function wvPlay(mode,word){
    var me=WV; if(!me) return;
    wvStopAudio();
    function coachAudio(){
      if(me.coachUrl){ var a=new Audio(me.coachUrl); me.playing.push(a); a.play().catch(function(){}); }
      else speak(word,0.78);
    }
    function userAudio(){
      if(me.userUrl){ var a=new Audio(me.userUrl); me.playing.push(a); a.play().catch(function(){}); }
    }
    if(mode==="coach") coachAudio();
    else if(mode==="user") userAudio();
    else{ coachAudio(); userAudio(); } /* düet: birebir senkron */
  }
  /* ================= /SES DALGASI ================= */

  function onClick(e){
    if(!enabled || popEl) return;
    var t=e.target; if(!t) return;
    if(t.closest && t.closest("input,textarea,button,a,select,.no-wordpop")) return;
    /* ?ift t?klama taray?c?da kelimeyi se?er; bu se?im a??lmay? engellememeli. */
    var word=termAtPoint(e); if(!word) return;
    var cleaned=cleanTerm(word);
    if(!cleaned || cleaned.length<2 || !/^[a-z' -]+$/.test(cleaned)) return;
    loadDict().then(function(){ var entry=findEntry(cleaned); if(entry) open(entry); else sorChip(e, cleaned); });
  }
  /* ---- TEK DOKUNUŞ (v3, 4 Aralık): her ekranda İngilizce kelimeye tek dokununca açılır ----
     Açmaz: düğme/bağlantı/form ve dokununca başka iş yapan yerler (imleç "pointer"), .no-wordpop içi,
     Türkçe harf (çğıöşü) geçen metin, seçim yapılırken, kelimenin üstünde değil boşluğa dokunulunca.
     Sözlükte olmayan kelimede yapay zekâ kendiliğinden çağrılmaz: küçük "Yapay zekâ ile açıkla" düğmesi çıkar.
     Cümle çalışması (index-app) kendi penceresini kullanır: orada yalnız çift tıklama (eski davranış). */
  var TEK_KAPALI = /(^|\/)index-app\.html$/i.test(location.pathname);
  var TR_HARF = /[çğıöşüÇĞİÖŞÜ]/;
  function etkilesimli(el){
    for(var i=0; el && el.nodeType===1 && i<8; i++, el=el.parentElement){
      var tg=el.tagName;
      if(/^(A|BUTTON|INPUT|TEXTAREA|SELECT|LABEL|SUMMARY|OPTION|VIDEO|AUDIO|IFRAME|CANVAS|SVG)$/i.test(tg)) return true;
      if(el.isContentEditable || el.hasAttribute("onclick") || el.getAttribute("role")==="button" || el.getAttribute("role")==="tab") return true;
      if(el.classList && (el.classList.contains("no-wordpop") || el.hasAttribute("data-no-wordpop"))) return true;
      if(i===0){ try{ if(getComputedStyle(el).cursor==="pointer") return true; }catch(x){} }
    }
    try{ if(el && el.closest && el.closest(".no-wordpop,[data-no-wordpop]")) return true; }catch(x){}
    return false;
  }
  function kelimeUstunde(e){
    try{
      var range=null;
      if(document.caretRangeFromPoint) range=document.caretRangeFromPoint(e.clientX,e.clientY);
      else if(document.caretPositionFromPoint){ var p=document.caretPositionFromPoint(e.clientX,e.clientY); if(p){ range=document.createRange(); range.setStart(p.offsetNode,p.offset); } }
      if(!range || !range.startContainer || range.startContainer.nodeType!==3) return null;
      var node=range.startContainer, text=node.textContent||"", off=range.startOffset, s=off, en=off;
      if(TR_HARF.test(text)) return null;
      while(s>0 && /[a-zA-Z'-]/.test(text[s-1])) s--;
      while(en<text.length && /[a-zA-Z'-]/.test(text[en])) en++;
      if(en<=s) return null;
      var r=document.createRange(); r.setStart(node,s); r.setEnd(node,en);
      var rs=r.getClientRects();
      for(var i=0;i<rs.length;i++){ var b=rs[i]; if(e.clientX>=b.left-2&&e.clientX<=b.right+2&&e.clientY>=b.top-2&&e.clientY<=b.bottom+2) return { w:text.slice(s,en), metin:text }; }
      return null;
    }catch(err){ return null; }
  }
  var _sorChip=null;
  function sorChip(e, kelime){
    try{
      if(_sorChip) _sorChip.remove();
      var c=document.createElement("div"); c.className="dhwp-sor no-wordpop";
      c.style.cssText="position:fixed;z-index:2147483610;left:"+Math.max(8,Math.min(e.clientX-120,innerWidth-268))+"px;top:"+Math.max(8,Math.min(e.clientY+14,innerHeight-110))+"px;width:260px;padding:12px 14px;border-radius:14px;background:#0f172a;color:#fff;font:15px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)";
      c.innerHTML='<div style="margin-bottom:8px">“<b></b>” sözlükte yok.</div><button type="button" style="all:unset;cursor:pointer;display:inline-block;padding:9px 14px;border-radius:999px;background:#fff;color:#0f172a;font-weight:700">Yapay zekâ ile açıkla</button>';
      c.querySelector("b").textContent=kelime;
      c.querySelector("button").onclick=function(ev){ ev.stopPropagation(); c.remove(); _sorChip=null; defineWithAI(kelime); };
      document.body.appendChild(c); _sorChip=c;
      setTimeout(function(){ if(_sorChip===c){ c.remove(); _sorChip=null; } }, 5000);
      setTimeout(function(){ document.addEventListener("click", function kap(ev){ if(!c.contains(ev.target)){ c.remove(); if(_sorChip===c) _sorChip=null; } document.removeEventListener("click", kap, true); }, true); }, 0);
    }catch(err){}
  }
  function onTek(e){
    if(TEK_KAPALI || !enabled || popEl || e.defaultPrevented || e.button) return;
    var t=e.target; if(!t || t.nodeType!==1) return;
    if(_sorChip && _sorChip.contains(t)) return;
    try{ var sel=global.getSelection&&global.getSelection(); if(sel && !sel.isCollapsed && String(sel).trim()) return; }catch(x){}
    if(etkilesimli(t)) return;
    var hit=kelimeUstunde(e); if(!hit) return;
    var cleaned=cleanTerm(hit.w);
    if(!cleaned || cleaned.length<2 || !/^[a-z' -]+$/.test(cleaned)) return;
    loadDict().then(function(){
      if(popEl) return;
      /* Türkçe metni ayıkla: satırdaki kelimelerin çoğu İngilizce sözlükte olmalı ("Hata Defteri", "her gün" açmasın) */
      var ws=(hit.metin.match(/[A-Za-z][A-Za-z'-]*/g)||[]).slice(0,40), bulunan=0;
      ws.forEach(function(x){ if(findEntry(cleanTerm(x))) bulunan++; });
      if(!ws.length || bulunan/ws.length < 0.6) return;
      var entry=findEntry(cleaned); if(entry) open(entry); else sorChip(e, cleaned);
    });
  }
  function selectedTermAtPoint(e){
    try{
      var sel=global.getSelection&&global.getSelection();
      if(!sel || sel.isCollapsed || !sel.rangeCount) return "";
      var text=cleanTerm(sel.toString());
      if(!text || text.split(" ").length>8) return "";
      var rects=sel.getRangeAt(0).getClientRects(),inside=false;
      for(var i=0;i<rects.length;i++){
        var x=rects[i];
        if(e.clientX>=x.left-3&&e.clientX<=x.right+3&&e.clientY>=x.top-3&&e.clientY<=x.bottom+3){inside=true;break;}
      }
      return inside?text:"";
    }catch(err){return "";}
  }
  function termAtPoint(e){
    var selected=selectedTermAtPoint(e);
    if(selected && selected.indexOf(" ")>0) return selected;
    var one=wordAtPoint(e); if(!one) return "";
    /* Tarayıcı çift tıklamada tek sözcük seçse de komşu parçacıkları
       birleştir: catch/up tıklamalarının ikisi de "catch up" açar. */
    try{
      var range=null;
      if(document.caretRangeFromPoint) range=document.caretRangeFromPoint(e.clientX,e.clientY);
      else if(document.caretPositionFromPoint){var cp=document.caretPositionFromPoint(e.clientX,e.clientY);if(cp){range=document.createRange();range.setStart(cp.offsetNode,cp.offset);}}
      if(!range||!range.startContainer||range.startContainer.nodeType!==3)return one;
      var text=range.startContainer.textContent||"",re=/[A-Za-z][A-Za-z'-]*/g,words=[],m,hit=-1;
      while((m=re.exec(text))){words.push({w:m[0],s:m.index,e:m.index+m[0].length});if(range.startOffset>=m.index&&range.startOffset<=m.index+m[0].length)hit=words.length-1;}
      if(hit<0)return one;
      var particles={up:1,down:1,in:1,out:1,on:1,off:1,over:1,away:1,back:1,around:1,along:1,across:1,through:1,after:1,apart:1,aside:1,forward:1,with:1,into:1,for:1,to:1,from:1};
      var auxiliaries={am:1,is:1,are:1,was:1,were:1,be:1,been:1,being:1,can:1,could:1,will:1,would:1,shall:1,should:1,may:1,might:1,must:1,do:1,does:1,did:1,have:1,has:1,had:1,i:1,you:1,he:1,she:1,it:1,we:1,they:1};
      for(var len=3;len>=2;len--){
        for(var start=Math.max(0,hit-len+1);start<=hit&&start+len<=words.length;start++){
          var part=words.slice(start,start+len);
          if(auxiliaries[cleanWord(part[0].w)] || !particles[cleanWord(part[part.length-1].w)])continue;
          var adjacent=true;
          for(var j=1;j<part.length;j++){if(!/^\s+$/.test(text.slice(part[j-1].e,part[j].s))){adjacent=false;break;}}
          if(adjacent)return cleanTerm(part.map(function(x){return x.w;}).join(" "));
        }
      }
    }catch(err){}
    return one;
  }
  function wordAtPoint(e){
    try{
      var range=null;
      if(document.caretRangeFromPoint) range=document.caretRangeFromPoint(e.clientX,e.clientY);
      else if(document.caretPositionFromPoint){ var p=document.caretPositionFromPoint(e.clientX,e.clientY); if(p){ range=document.createRange(); range.setStart(p.offsetNode,p.offset); } }
      if(!range || !range.startContainer || range.startContainer.nodeType!==3) return "";
      var text=range.startContainer.textContent||"", off=range.startOffset, s=off, en=off;
      while(s>0 && /[a-zA-Z'-]/.test(text[s-1])) s--;
      while(en<text.length && /[a-zA-Z'-]/.test(text[en])) en++;
      return text.slice(s,en);
    }catch(err){ return ""; }
  }

  global.DHWordPop = {
    __v2:true,
    /* 💎 kelime analizi deposu — yedekleme/aktarma için */
    /* 💎 kelime analizi — hem bu popup hem de index-app.html'deki React
       popup'ı (word-gemini-addon.js) bu API'yi kullanır. */
    analiz:{
      oku:kaGet, yaz:kaPut, tumu:kaAll,
      prompt:gemPrompt, ayristir:gemAyristir,
      /* Kutuyu aç: kopyala → Gemini'yi aç → JSON yapıştır → kaydet.
         bitince(rec) kayıttan sonra çağrılır. */
      iste:function(word, anlamlar, bitince){ gemKutu(word, gemPrompt(word, anlamlar), bitince); },
      ciz:analizCiz,          /* (host, kelime, kayit, bilgiEl) */
      ngram:ngramGetir,
      sozluk:loadDict,
      stil:injectCSS
    },
    lookup:function(w){ var term=cleanTerm(w); loadDict().then(function(){ var e=findEntry(term); if(e) open(e); else defineWithAI(term); }); },
    enable:function(){ enabled=true; }, disable:function(){ enabled=false; }, close:close
  };
  function baglaTiklama(){
    if(document.__dhWpBound) return;
    document.__dhWpBound=true;
    document.addEventListener("dblclick",onClick,true);
    document.addEventListener("click",onTek,false);
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",baglaTiklama,{once:true});
  else baglaTiklama();
  /* Klasik ve React word-popup için ortak çalışma listesi. */
  (function(){if(document.querySelector('script[data-dh-word-study-list]'))return;var s=document.createElement("script");s.src="./word-learning-list.js?v=t22";s.dataset.dhWordStudyList="1";document.head.appendChild(s);})();
})(window);
