/* coach-bubble.js — GLOBAL AI KOÇ BALONU (yüzlü, tüm sayfalarda tek dosya)
   Kullanım: <script src="./coach-bubble.js"></script> — başka hiçbir şey gerekmez.
   Dışa açık API:
     window.dhCoachSay(msg, kind, faceOverride)   — doğrudan bir mesaj göster
     window.dhCoachEvaluate(opts)                  — cevap değerlendirmesinden karar üretir ve gösterir
       opts: {sentenceId, en, answer, ok, commonMistake}
   Tüm kararlar YEREL veriye (hata defteri geçmişi) dayanır — AI çağrısı YOK, anlık ve ücretsiz.
*/
(function(){
  var __dhLastSayAt=0;
  "use strict";
  if(window.__dhCoachInstalled) return;
  window.__dhCoachInstalled = true;

  /* ÖNEMLİ DÜZELTME: "sayfayı ziyaret etmek" görev tamamlama için ARTIK yeterli değil —
     meşale/hedef gerçek cevaplara bakarken, adım işaretleri yalnız ziyarete bakıyordu ve
     bu ikisi çelişiyordu (3 görev "tamamlandı" görünürken meşale "0 gün" kalabiliyordu).
     Artık "görev tamamlandı" da SADECE gerçek etkileşimde (dhCoachEvaluate/sohbet mesajı) işaretlenir. */
  var __dhPage=(location.pathname.split("/").pop()||"index.html");
  window.dhCoachMarkStepDone=function(page){
    try{ var k="dh-koc-steps-done-"+new Date().toISOString().slice(0,10); var s=JSON.parse(localStorage.getItem(k)||"{}")||{}; s[page]=1; localStorage.setItem(k, JSON.stringify(s)); }catch(e){}
  };

  /* ---------- 🔗 GÜNLÜK PLAN ZİNCİRİ ----------
     ~10 gerçek etkileşimden sonra: bu sayfa bugünkü planın bir adımıysa,
     koç "adım tamam ✅ sıradaki: ..." balonuyla bir SONRAKİ adımın linkini uzatır.
     Kullanıcı menüye dönmeden günü koçun elinden bitirir. Sayfa başına günde 1 kez. */
  function dhToday(){ return new Date().toISOString().slice(0,10); }
  function dhEpoch(){
    try{ return JSON.parse(localStorage.getItem("dh-koc-epoch-"+dhToday())||"null")||null; }catch(e){ return null; }
  }
  /* Bugünün sayaçları — "Sonraki günü başlat" sıfır noktası düşülmüş hali.
     Karne, efor, övgü ve temiz-gün metni hep bunu kullanır. */
  function dhRecToday(){
    var rec={}; try{ var __t=JSON.parse(localStorage.getItem("dh-study-tracker-v1")||"{}")||{}; rec=(__t.days||{})[dhToday()]||{}; }catch(e){}
    var ep=dhEpoch();
    if(!ep) return rec;
    return { lessons:Math.max(0,(rec.lessons||0)-(ep.lessons||0)),
             sentences:Math.max(0,(rec.sentences||0)-(ep.sentences||0)),
             reviews:Math.max(0,(rec.reviews||0)-(ep.reviews||0)),
             videos:Math.max(0,(rec.videos||0)-(ep.videos||0)) };
  }
  function dhEffortNow(){
    var d=dhRecToday(); return (d.sentences||0)+(d.reviews||0);
  }
  /* Gün kapalı mı? Kapanış kullanıcının açık kararıdır ve aynı takvim günü içinde
     yeni etkinlik yapılsa bile kendiliğinden geri alınmaz. Gün yalnız
     dhCoachReopenDay ile, kullanıcı "Günü yeniden aç" dediğinde yeniden açılır.
     {t,effort} ve eski "1" biçimleri geri uyum için kapalı sayılır. */
  function dhDayClosed(){
    try{
      var raw=localStorage.getItem("dh-day-closed-"+dhToday()); if(!raw) return false;
      return true;
    }catch(e){ return false; }
  }
  /* GÜNÜN KARNESİ — kapanma şartlarının tek doğruluk kaynağı.
     Profesyonel kural: SRS uygulamasında TEKRAR pazarlık konusu değildir.
       • Tekrar: bekleyen varsa en az min(10, bekleyen) tekrar ŞART
       • Cümle:  en az 5 cümle çalışması (üretim/yeni öğrenme)
     Gün ancak TÜM şartlar sağlanınca "hakkıyla" kapanır; kapanış turu da
     +N efor değil, bu karneyi geçmekle tamamlanır. */
  var __dueCache={t:0,v:null};
  function dhCountDueSRS(){
    return new Promise(function(res){
      if(Date.now()-__dueCache.t<60000 && __dueCache.v!=null) return res(__dueCache.v);
      try{
        var r=indexedDB.open("sentence-mode",1);
        r.onsuccess=function(){ var db=r.result, n=0, now=Date.now();
          try{
            var q=db.transaction("kv","readonly").objectStore("kv").openCursor();
            q.onsuccess=function(e){ var c=e.target.result;
              if(c){ var k=String(c.key), v=c.value||{};
                if((k.indexOf("srs:")===0||k.indexOf("wsrs:")===0) && (v.due||0)<=now) n++;
                c.continue();
              } else { db.close(); __dueCache={t:Date.now(),v:n}; res(n); } };
            q.onerror=function(){ try{db.close()}catch(_){} res(null); };
          }catch(e2){ try{db.close()}catch(_){} res(null); }
        };
        r.onerror=function(){ res(null); };
      }catch(e){ res(null); }
    });
  }
  async function dhDayRequirements(){
    var rec=dhRecToday();
    /* bekleyen tekrar: ÖNCE canlı SRS sayımı (cümle srs: + kelime wsrs:);
       DB okunamazsa plandaki dueCount'a düşer. Plandaki sayı üretim anında
       0 kalabildiği için tek başına GÜVENİLMEZ — karnenin çökme nedeni buydu. */
    var due=null; try{ due=await dhCountDueSRS(); }catch(e){}
    /* Tekrar ekranının gösterdiği bekleyen sayı varsa aynı etikette aynı sayıyı
       kullan. Canlı IndexedDB taraması kelime SRS'sini de kapsayabildiği için
       kullanıcıya görünen cümle kuyruğundan farklı çıkabiliyordu. */
    try{ var shown=parseInt(localStorage.getItem("dh-son-bekleyen"),10); if(!isNaN(shown)) due=shown; }catch(e){}
    if(due==null){ try{ var pl=JSON.parse(localStorage.getItem("dh-koc-plan-"+dhToday())||"null"); due=(pl&&pl.dueCount)||0; }catch(e){ due=0; } }
    var items=[];
    /* Kapanış penceresi artık ayrı bir 10/5 karnesi üretmez. Ana ekranda
       dondurulan DHPlan ve tekrar sayfasının günlük porsiyonu tek kaynaktır.
       Böylece ana ekran 4/4 tamam derken pencere 3/10, 0/5 diyemez. */
    var fp=null, fa=[];
    try{ fp=JSON.parse(localStorage.getItem("dh-gun-plan-"+dhToday())||"null"); fa=(fp&&fp.adimlar)||[]; }catch(e){ fp=null; fa=[]; }
    function tip(t){ for(var z=0;z<fa.length;z++) if(String(fa[z].tip||fa[z].id)===t) return fa[z]; return null; }
    var ra=tip("tekrar"), pa=tip("yeni"), tg=null;
    try{ tg=JSON.parse(localStorage.getItem("dh-tekrar-gun-"+dhToday())||"null"); }catch(e){}
    var needRev=ra ? (ra.hedef|0) : (tg&&tg.hedef ? tg.hedef|0 : Math.min(10,due));
    var gotRev=Math.max(rec.reviews||0, ra?(ra.yapilan|0):0, tg?(tg.yapilan|0):0);
    var needProd=pa ? (pa.hedef|0) : 5;
    var gotProd=Math.max(rec.sentences||0, pa?(pa.yapilan|0):0);
    items.push({key:"rev", label:"Tekrar (SRS)", got:Math.min(gotRev,needRev), need:needRev,
                ok:gotRev>=needRev, href:"./tekrar.html?plan=1", cta:"⚡ Tekrarları yap"});
    items.push({key:"prod", label:"Cümle çalışması", got:Math.min(gotProd,needProd), need:needProd,
                ok:gotProd>=needProd, href:"./index-app.html", cta:"📖 Cümle çalış"});
    return { ok: items.every(function(i){return i.ok;}), items:items, rec:rec, due:due };
  }
  /* Kapanış turu: kullanıcıyı tekrar sayfasına gönderdiysek koç SUSAR.
     Durumlar: 0=tur yok · 1=tur sürüyor (teklifi bastırır) · 2=tur bitti (+8 efor
     birikti → kutlamalı teklif). 45 dk sonra bayat tur kendiliğinden düşer. */
  function dhTourState(req){
    try{
      var raw=localStorage.getItem("dh-close-tour"); if(!raw) return 0;
      var o=JSON.parse(raw);
      /* "tamamlandı" kalıcıdır — okuma bayrağı TÜKETMEZ (aksi halde aynı sayfadaki
         ikinci kontrol bayrağı bulamayıp kutlamanın üstüne sıradan teklif yazıyordu).
         Bayrağı ancak günün kapanması (dhCoachDayClose) ya da 12 saat düşürür. */
      if(o.done){ if(Date.now()-(o.t||0)>12*3600000){ localStorage.removeItem("dh-close-tour"); return 0; } return 2; }
      if(req && req.ok){
        localStorage.setItem("dh-close-tour", JSON.stringify({done:1, t:o.t||Date.now()}));
        return 2;
      }
      if(Date.now()-(o.t||0)<45*60000) return 1;
      localStorage.removeItem("dh-close-tour"); return 0;
    }catch(e){ return 0; }
  }
  /* 🏋️ Yarım kalan antrenman: her sayfada devam çipi; #dh-drill-resume ile otomatik */
  function dhDrillPending(){
    try{ var st=JSON.parse(sessionStorage.getItem("dh-drill-state")||"null");
      if(st&&st.items&&Date.now()-(st.t||0)<2*3600000) return st; }catch(e){}
    return null;
  }
  function dhMountDrillChip(){
    var st=dhDrillPending(); if(!st) return;
    if(document.getElementById("dhDrillChip")||document.getElementById("dhDrillOverlay")) return;
    var chip=document.createElement("button");
    chip.id="dhDrillChip";
    chip.textContent="🏋️ Antrenmana devam ("+Math.min((st.qi||0)+1, st.q.length)+"/"+st.q.length+")";
    chip.style.cssText="position:fixed;left:14px;bottom:14px;z-index:2147482900;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;border:0;border-radius:999px;padding:11px 16px;font:800 13.5px system-ui;box-shadow:0 8px 22px rgba(0,0,0,.45);cursor:pointer";
    chip.onclick=function(){
      chip.remove();
      dhLoadDrill(function(){ window.dhErrorDrill&&window.dhErrorDrill.resume&&window.dhErrorDrill.resume(); });
    };
    document.body.appendChild(chip);
  }
  setTimeout(function(){
    try{
      if(location.hash==="#dh-drill-resume" && dhDrillPending()){
        history.replaceState(null,"",location.pathname+location.search);
        dhLoadDrill(function(){ window.dhErrorDrill&&window.dhErrorDrill.resume&&window.dhErrorDrill.resume(); });
      } else dhMountDrillChip();
      dhMountPlanPill();
    }catch(e){}
  }, 900);

  window.dhCoachReopenDay=function(){
    /* Yeniden açmak = taze oturum: kilit KALKAR, plan adımlarının ✓ işaretleri
       SIFIRLANIR (yeşil/üstü çizili kalmasın — kullanıcı isteği). Plan ve tüm
       öğrenme verileri korunur; kart güncel görünsün diye sayfa tazelenir. */
    try{ localStorage.removeItem("dh-day-closed-"+dhToday()); }catch(e){}
    try{ localStorage.removeItem("dh-koc-steps-done-"+dhToday()); }catch(e){}
    try{ localStorage.removeItem("dh-close-tour"); }catch(e){}
    try{ localStorage.setItem("dh-just-reopened", String(Date.now())); }catch(e){}
    try{ window.dhCoachSay("Gün yeniden açıldı — adımlar sıfırlandı, haydi baştan 💪","praise"); }catch(e){}
    try{ setTimeout(function(){ location.reload(); }, 1300); }catch(e){}
  };
  function dhPlanSteps(){ try{ var p=JSON.parse(localStorage.getItem("dh-koc-plan-"+dhToday())||"null"); return (p&&p.steps)||[]; }catch(e){ return []; } }
  function dhStepsDone(){ try{ return JSON.parse(localStorage.getItem("dh-koc-steps-done-"+dhToday())||"{}")||{}; }catch(e){ return {}; } }

  /* 📋 PLAN HAPI — her sayfada "ne çalışacağım / ne çalıştım / ne kaldı".
     Adım seviyesi + GERÇEK sayılar (uydurma yok). Yeni bar/overlay değil: tek küçük
     hap, dokununca adım listesi açılır. Sınav sayfalarında gösterilmez. */
  function dhEscLite(s){ return String(s||"").replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]; }); }
  function dhTrackToday(){ try{ var t=JSON.parse(localStorage.getItem("dh-study-tracker-v1")||"{}")||{}; return (t.days||{})[dhToday()]||{}; }catch(e){ return {}; } }
  function dhSentGoal(){ try{ if(window.DHProfile&&DHProfile.hedef){ var h=DHProfile.hedef()|0; if(h) return h; } }catch(e){} return 5; }
  function dhReviewTarget(){
    try{ var g=JSON.parse(localStorage.getItem("dh-tekrar-gun-"+dhToday())||"null"); if(g&&g.hedef) return g.hedef|0; }catch(e){}
    try{ var p=JSON.parse(localStorage.getItem("dh-koc-plan-"+dhToday())||"null"); if(p&&typeof p.dueCount==="number") return Math.min(p.dueCount,15); }catch(e){}
    return 0;
  }
  /* DENİZ TEK PLAN: plan Deniz'inse durum Deniz'in ölçüsüyle (süre + koç modu) hesaplanır — panel ve ana sayfayla aynı */
  function dhDenizDurum(){
    try{
      var p=JSON.parse(localStorage.getItem("dh-koc-plan-"+dhToday())||"null");
      if(!(p&&p.deniz&&window.DHKocModu&&DHKocModu.planDurumu)) return null;
      var dur=DHKocModu.planDurumu(); if(!dur.length) return null;
      var out=dur.map(function(x){ return { label:x.ad, page:x.url.split("?")[0], href:x.url, got:Math.min(+x.a.dk||0,Math.floor((x.sn||0)/60)), need:+x.a.dk||0, ok:!!x.tamam, dk:true }; });
      var dc=out.filter(function(x){return x.ok;}).length;
      return { steps:out, doneCount:dc, total:out.length, current:out.filter(function(x){return !x.ok;})[0]||null, deniz:true };
    }catch(e){ return null; }
  }
  function dhPlanProgress(){
    var dz=dhDenizDurum(); if(dz) return dz;
    var steps=dhPlanSteps(); if(!steps.length) return null;
    var frozen=null; try{ frozen=JSON.parse(localStorage.getItem("dh-gun-plan-"+dhToday())||"null"); }catch(e){}
    var frozenSteps=(frozen&&frozen.adimlar)||[];
    function frozenFor(page){
      var t=/^tekrar/.test(page)?"tekrar":(/^chat/.test(page)?"sohbet":(page==="practice.html"?"uretim":(page==="index-app.html"?"yeni":(/^hata-defteri/.test(page)?"hata":""))));
      for(var q=0;q<frozenSteps.length;q++) if(String(frozenSteps[q].tip||frozenSteps[q].id)===t) return frozenSteps[q];
      return null;
    }
    var done=dhStepsDone(), rec=dhTrackToday(), out=[];
    steps.forEach(function(s){
      var page=String(s.href||"").split("?")[0], got=null, need=null, ok=false, fs=frozenFor(page);
      if(fs){ need=fs.hedef|0; got=Math.min(fs.yapilan|0,need); ok=got>=need; }
      else if(page==="tekrar.html"){ need=dhReviewTarget(); got=need?Math.min(rec.reviews||0,need):(rec.reviews||0); ok=need?((rec.reviews||0)>=need):!!done[page]; }
      else if(page==="index-app.html"||page==="practice.html"){ need=dhSentGoal(); got=Math.min(rec.sentences||0,need); ok=(rec.sentences||0)>=need; }
      else if(/^chat/.test(page)){ var konus=(rec.lessons||0)>0||(rec.speaking||0)>0; ok=konus||!!done[page]||Object.keys(done).some(function(k){return /^chat/.test(k);}); got=ok?1:0; need=1; }
      else { ok=!!done[page]; got=ok?1:0; need=1; }
      out.push({label:s.label||page, page:page, href:s.href||page, got:got, need:need, ok:ok});
    });
    var doneCount=out.filter(function(x){return x.ok;}).length;
    return { steps:out, doneCount:doneCount, total:out.length, current:out.filter(function(x){return !x.ok;})[0]||null };
  }
  window.dhPlanProgress = dhPlanProgress;
  window.dhPlanAllDone = function(){ var p=dhPlanProgress(); return !!(p && p.total>0 && p.doneCount>=p.total); };
  function dhShortLabel(l){ l=String(l||""); return l.length>22 ? l.slice(0,21)+"…" : l; }
  function dhTogglePlanPanel(pr){
    var ex=document.getElementById("dhPlanPanel"); if(ex){ ex.remove(); return; }
    var bitti = pr.doneCount>=pr.total;
    var box=document.createElement("div"); box.id="dhPlanPanel";
    box.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:56px;z-index:2147482801;width:min(92vw,380px);background:#0b172d;border:1px solid #24487a;border-radius:14px;padding:12px;box-shadow:0 18px 50px rgba(0,0,0,.6);color:#e8eef7;font:700 13px system-ui";
    if(window.innerWidth>=1000){ box.style.left="16px"; box.style.transform="none"; }   /* kutuyla aynı yerde açılsın */
    var rows=pr.steps.map(function(s,i){
      var mark=s.ok?'<span style="color:#22c55e">✓</span>':'<span style="color:#64748b">○</span>';
      var cnt=s.need?('<span style="color:#9fb3d9;font-weight:700">'+s.got+'/'+s.need+(s.dk?' dk':'')+'</span>'):'';
      var cur=(!s.ok && pr.current && pr.current.page===s.page)?';border-color:#2563eb;background:#0d1f3a':'';
      var doneStyle=s.ok?';background:linear-gradient(135deg,#14532d,#052e16);border-color:#4ade80;color:#dcfce7;pointer-events:none':'';
      return '<a href="./'+s.href+'" style="display:flex;align-items:center;gap:9px;padding:9px 11px;margin-top:7px;border:1px solid #1e3a5f;border-radius:10px;text-decoration:none;color:#e8eef7'+cur+doneStyle+'">'
        +mark+'<span style="flex:1;'+(s.ok?'font-weight:900':'')+'">'+(i+1)+') '+dhEscLite(s.label)+(s.ok?' · Tamamlandı':'')+'</span>'+cnt+'</a>';
    }).join("");
    var banner = bitti
      ? '<div style="background:#0a2818;border:1px solid #14532d;border-radius:11px;padding:11px;margin:6px 0 2px;text-align:center;color:#a7f3d0;font-weight:900">🎉 Günün planı tamam! Gün bitti.</div>'
      : '';
    var kapatBtn = bitti
      ? '<button id="dhPlanClose" style="display:block;width:100%;margin-top:9px;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;border:0;border-radius:11px;padding:11px;font:900 13.5px system-ui;cursor:pointer">🌙 Günü kapat</button>'
      : '';
    box.innerHTML='<div style="font-weight:900;font-size:13.5px;margin-bottom:2px;display:flex;justify-content:space-between;align-items:center">Bugünkü planım <span id="dhPlanPanelX" style="cursor:pointer;color:#94a3b8;font-weight:400">✕</span></div>'
      +banner+rows
      +'<div style="text-align:center;margin-top:9px;font-size:11.5px;color:#64748b">✓ ne yaptım · ○ ne kaldı · ▸ şu an buradayım</div>'
      +kapatBtn;
    document.body.appendChild(box);
    try{ var ph=document.getElementById("dhPlanPill");
      if(ph){ var pr2=ph.getBoundingClientRect(); box.style.bottom=Math.round(innerHeight-pr2.top+8)+"px"; }
      else box.style.bottom=Math.round(innerHeight-altCubukUst()+10)+"px";   /* menüden açıldı */
    }catch(e){}
    document.getElementById("dhPlanPanelX").onclick=function(){ box.remove(); };
    var kb=document.getElementById("dhPlanClose"); if(kb) kb.onclick=function(){ box.remove(); try{ if(window.dhCoachDayClose) window.dhCoachDayClose(); }catch(e){} };
  }
  /* TAM EKRAN SAYFALAR (kullanıcı kararı "B", 11 Kasım): alt kenarı kendi
     mikrofon/gönder/kontrol çubuğuyla kullanan sayfalarda plan kutusu HİÇ
     gösterilmez (sohbette düğmeleri örtüyordu). Liste kolay-kullanim.js'teki
     TAM_EKRAN ile aynı; ayrıca sohbet kabuğu / video sayfası olan her sayfa. */
  var DH_TAM_EKRAN=/(^|\/)(chat|chatteacher1|chatteacher2|chatdoctor|chathotel|chatairport|chatrestaurant|teacher-chat|teacher|teacher1|teacher3|ogren|videopractice|sesdalga|immersive|youtube-egitim|youtube-pratik|sesli-calis)\.html?$/;
  function dhTamEkran(){
    return DH_TAM_EKRAN.test(location.pathname) || !!document.querySelector(".chat-shell,.video-page");
  }
  /* MENÜYE TAŞINDI (kullanıcı isteği, 11 Kasım): kolay görünümün Menü'sü
     varsa plan kutusu ve koç yüzü ekranda kaymaz; Menü açılınca "Bugün"
     bölümünde görünür (kolay-kullanim.js bugunCiz). Menü yoksa eski davranış. */
  function dhKolayMenu(){
    try{ return !!(window.DHKolay && DHKolay.ayar && DHKolay.ayar().acik) && !!document.querySelector("[data-kk-menu]"); }catch(e){ return false; }
  }
  function dhMountPlanPill(){
    if(/seviye-testi\.html|modul-testi\.html|module-test/.test(location.pathname)) return;
    var old=document.getElementById("dhPlanPill"); if(old) old.remove();
    if(dhKolayMenu()) return;
    if(dhTamEkran()) return;
    /* koç modu açıkken üstte lacivert şerit zaten adımı gösteriyor: ikinci kutu çıkmasın */
    try{ var __km=window.DHKocModu&&DHKocModu.durum(); if(__km&&__km.aktif) return; }catch(e){}
    var pr=dhPlanProgress(); if(!pr) return;
    var pill=document.createElement("button"); pill.id="dhPlanPill";
    var bitti = pr.doneCount>=pr.total, c=pr.current;
    /* Bulunduğun sayfanın adımı bitmediyse onu göster (3 Aralık: Tekrar'dayken "Kelime 0/5 dk" yazıyordu) */
    try{
      var __bu=(location.pathname.split("/").pop()||"index.html");
      var __burada=pr.steps.filter(function(x){ return !x.ok && x.page===__bu; })[0];
      if(__burada) c=__burada;
    }catch(e){}
    var base="position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:2147482800;max-width:min(90vw,380px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:999px;padding:9px 15px;font:800 12.5px system-ui;box-shadow:0 8px 22px rgba(0,0,0,.4);cursor:pointer;color:#fff;border:1px solid ";
    if(bitti){ pill.style.cssText=base+"#34d399;background:linear-gradient(135deg,#059669,#0d9488)"; pill.textContent="🎉 Gün bitti — planın tamam!"; }
    else { pill.style.cssText=base+"#24487a;background:linear-gradient(135deg,#0f2540,#13294d);color:#e8eef7"; pill.textContent="📋 Plan "+pr.doneCount+"/"+pr.total+(c?(" · ▸ "+dhShortLabel(c.label)+(c.need?(" "+c.got+"/"+c.need+(c.dk?" dk":"")):"")):""); }
    pill.onclick=function(){ dhTogglePlanPanel(pr); };
    /* Kolay görünüm yazıyı büyütüp kutuyu 3 satıra çıkarıyordu: tek satır kalsın */
    pill.setAttribute("data-kk-atla","");
    pill.style.fontSize="15px";
    /* Geniş ekranda ortada değil sol altta dursun: ortadaki kartın düğmelerini örtüyordu */
    if(window.innerWidth>=1000){ pill.style.left="16px"; pill.style.transform="none"; }
    document.body.appendChild(pill);
    /* Kayan sayfada son düğmeler kutunun altında kalmasın: sayfa sonuna
       kutu boyu kadar boşluk; kullanıcı kaydırınca hepsi kutunun üstüne çıkar */
    if(!document.getElementById("dhPlanBosluk")){
      var bs=document.createElement("div"); bs.id="dhPlanBosluk"; bs.setAttribute("aria-hidden","true");
      bs.style.cssText="height:76px;width:1px;pointer-events:none";
      document.body.appendChild(bs);
    }
    pillYerlestir(pill);
  }
  /* PLAN KUTUSU YERLEŞİMİ (11 Kasım): kutu altta sabit duruyordu ve altındaki
     düğmelere bakmıyordu; sohbetteki yazı satırını ve alt çubuğu örtüyordu.
     Koç balonuyla aynı kural: alt çubuğun ve ekranın alt yarısında YERİNDE
     SABİT duran düğmelerin (sohbet yazı satırı gibi) hemen üstüne oturur. */
  function pillYerlestir(pill){
    if(!pill || !pill.isConnected) return;
    if(dhTamEkran()){ pill.remove(); var pn=document.getElementById("dhPlanPanel"); if(pn) pn.remove(); return; }
    var taban=altCubukUst();
    var se=document.scrollingElement||document.documentElement;
    var sayfaKayar=se.scrollHeight>innerHeight+4;
    /* sohbetteki görev satırı ("🎯 Selamlaş…") düğme değil ama okunmalı: o da engel */
    [].slice.call(document.querySelectorAll(ETKILESIM+",#taskBar")).forEach(function(e){
      if(e===pill || pill.contains(e) || (e.closest && e.closest("#dhPlanPanel"))) return;
      if(bizim(e) || !gorunur(e)) return;
      if(!(sabitMi(e) || (!kayanAta(e) && !sayfaKayar))) return;
      var r=kutu(e);
      if(r.top>innerHeight*0.5 && r.top<taban) taban=r.top;
    });
    var yeni=Math.max(8, Math.round(innerHeight-taban+8))+"px";
    if(pill.style.bottom!==yeni) pill.style.bottom=yeni;
  }
  document.addEventListener("visibilitychange", function(){ if(!document.hidden){ try{ var pn=document.getElementById("dhPlanPanel"); if(pn) pn.remove(); dhMountPlanPill(); }catch(e){} } });
  var __chainN=0;
  window.dhCoachChainBump=function(){
    __chainN++;
    if(__chainN!==10) return;
    try{
      /* koç modu açıksa adım geçişini o yönetir; ikinci "sıradaki adım" mesajı çıkmasın */
      try{ var __km=window.DHKocModu&&DHKocModu.durum(); if(__km&&__km.aktif) return; }catch(e){}
      var dz=dhDenizDurum();
      if(dz){
        if(!dz.steps.some(function(x){ return x.page===__dhPage; })) return;
        var Gd="dh-koc-chain-"+dhToday()+"-"+__dhPage; if(localStorage.getItem(Gd)) return; localStorage.setItem(Gd,"1");
        var sir=dz.steps.filter(function(x){ return !x.ok && x.page!==__dhPage; })[0];
        if(sir) window.dhCoachSay("Bu adımı hakkıyla çalıştın ✅ Deniz'in planında sıradaki: "+sir.label+" ("+sir.need+" dk)","praise",null,{actionHref:"./"+sir.href, actionLabel:"▶ Devam et"});
        else if(dz.doneCount>=dz.total && !dhDayClosed()) window.dhCoachSay("GÜNÜN PLANI TAMAM! 🎉 Günü kapatmadan önce bugünün hatalarından kısa bir ders çıkaralım mı?","praise",null,{dayClose:true});
        return;
      }
      var steps=dhPlanSteps(); if(!steps.length) return;
      var isStep=steps.some(function(st){ return String(st.href||"").split("?")[0]===__dhPage; });
      if(!isStep) return;
      var G="dh-koc-chain-"+dhToday()+"-"+__dhPage;
      if(localStorage.getItem(G)) return;
      localStorage.setItem(G,"1");
      window.dhCoachMarkStepDone(__dhPage);
      var done=dhStepsDone(), next=null;
      for(var i=0;i<steps.length;i++){
        var pg=String(steps[i].href||"").split("?")[0];
        if(pg!==__dhPage && !done[pg]){ next=steps[i]; break; }
      }
      if(next){
        window.dhCoachSay("Bu adımı hakkıyla çalıştın ✅ Plandaki sıradaki adım: "+(next.label||"devam"),"praise",null,
          {actionHref:"./"+next.href, actionLabel:"▶ Devam et"});
      } else {
        if(!dhDayClosed()) window.dhCoachSay("GÜNÜN PLANI TAMAM! 🎉 Günü kapatmadan önce bugünün hatalarından kısa bir ders çıkaralım mı?","praise",null,{dayClose:true});
      }
    }catch(e){}
  };
  /* index-app'te dhCoachEvaluate çağrılmaz (React) — kart notlama (.grade-bar)
     tıklamalarını etkileşim sinyali olarak kullan.
     DÜZELTME: bu tıklamalar GÜNLÜK SAYACA (dh-study-tracker-v1) hiç yazılmıyordu;
     karne "Cümle çalışması 0/5"te takılıyor, koç ne kadar çalışılırsa çalışılsın
     "5 kaldı" diyordu. Artık her notlama = 1 cümle çalışması sayılır.
     Aynı cümleyi hemen yeniden notlamayı çift saymamak için 4 sn eşik var. */
  if(__dhPage==="index-app.html"){
    var __dhLastGradeBump=0;
    document.addEventListener("click",function(e){
      try{
        if(e.target && e.target.closest && e.target.closest(".grade-bar")){
          window.dhCoachMarkStepDone(__dhPage);
          window.dhCoachChainBump();
          var gb=e.target.closest(".grade-btn");
          if(gb && Date.now()-__dhLastGradeBump>4000){
            __dhLastGradeBump=Date.now();
            bumpDailyTracker("sentence");
            try{ window.dhLogActivity("📖 Cümle notlandı ("+((gb.textContent||"").trim())+")","correct"); }catch(err2){}
          }
        }
      }catch(err){}
    }, true);
  }

  /* ---------- 📋 GÜNLÜK AKTİVİTE KAYDI ("Bugünkü Aktivitem" ekranı için) ---------- */
  var PAGE_LABEL={"index.html":"Ana Menü","practice.html":"Pratik","tekrar.html":"Tekrar","index-app.html":"Cümle Öğrenimi",
    "chat.html":"Sohbet Seçimi","chathotel.html":"Sohbet: Otel","chatrestaurant.html":"Sohbet: Restoran","chatdoctor.html":"Sohbet: Doktor",
    "chatairport.html":"Sohbet: Havaalanı","chatteacher.html":"Sohbet: Öğretmen","teacher.html":"Öğretmen","kelime-ogren.html":"Kelime Öğren",
    "videopractice.html":"Video Pratik","hata-defteri.html":"Hata Defteri","rapor.html":"İlerleme Raporu",
    /* eksik sayfalar dosya adıyla ("sesdalga.html sayfasını açtı") görünüyordu */
    "sesdalga.html":"Telaffuz Stüdyosu","ders.html":"Bugünkü Ders","menu.html":"Menü","immersive.html":"İngilizceyi Yaşa","youtube-egitim.html":"YouTube Eğitim Stüdyosu","youtube-pratik.html":"YouTube'dan Çalış","library.html":"Kütüphane","phrasal-verbs.html":"Öbek Fiiller","pv-practice.html":"Öbek Fiil Alıştırması","modullerim.html":"Modüllerim","foto-ekle.html":"Fotoğraftan Ekle","ocr-sentence.html":"Taranan Cümleler","harita.html":"İlerleme Haritası","ilerleme.html":"İlerleme","aktivite.html":"Bugünkü Aktivite","seviye-testi.html":"Seviye Belirleme","profil.html":"Profil","teacher-chat.html":"Öğretmenle Sohbet","gemini-rapor-arsivi.html":"Gemini Rapor Arşivi","kilavuz.html":"Kullanım Kılavuzu","ses-secim.html":"Ses Seçimi","veri-gizlilik.html":"Gizlilik"};
  window.dhLogActivity=function(detail, kind){
    try{
      var K="dh-activity-log-v1";
      var log=JSON.parse(localStorage.getItem(K)||"[]")||[];
      var today=new Date().toISOString().slice(0,10);
      // KALICI GEÇMİŞ: son 30 gün (koç planı, 24 Kasım; eskiden 10) / en fazla 600 kayıt saklanır. Bu sınır bilinçli seçildi:
      // Firestore'un tek-alan 1MB sınırına (bu projede daha önce ciddi soruna yol açmıştı)
      // asla yaklaşmasın diye — buluta senkronlanacağı için boyutu kesinlikle güvenli tutuyoruz.
      var cutoff=Date.now()-30*86400000;
      log=log.filter(function(e){ return (e.ts||0)>=cutoff; });
      log.push({ts:Date.now(), d:today, page:(location.pathname.split("/").pop()||"index.html"), detail:String(detail||"").slice(0,140), kind:kind||"info"});
      log.sort(function(a,b){ return a.ts-b.ts; });
      while(log.length>600 || JSON.stringify(log).length>150000) log.shift();   // hem sayı hem gerçek boyut sınırı
      localStorage.setItem(K, JSON.stringify(log));
    }catch(e){}
  };
  try{ window.dhLogActivity(PAGE_LABEL[__dhPage]?( "📍 "+PAGE_LABEL[__dhPage]+" sayfasını açtı"):("📍 "+__dhPage+" sayfasını açtı"), "visit"); }catch(e){}

  /* ---------- SVG YÜZ (dış dosyaya bağımlı değil, her zaman çalışır) ---------- */
  function faceSvg(kind){
    var mouth = kind==="praise" ? '<path d="M20 40 Q32 52 44 40" stroke="#0a1628" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : kind==="warn" ? '<path d="M20 46 Q32 36 44 46" stroke="#0a1628" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<line x1="22" y1="42" x2="42" y2="42" stroke="#0a1628" stroke-width="4" stroke-linecap="round"/>';
    var eyeShape = kind==="praise"
      ? '<path d="M16 26 Q20 20 24 26" stroke="#0a1628" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M40 26 Q44 20 48 26" stroke="#0a1628" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      : '<circle cx="20" cy="25" r="3.5" fill="#0a1628"/><circle cx="44" cy="25" r="3.5" fill="#0a1628"/>';
    var bg = kind==="praise" ? "#4ade80" : kind==="warn" ? "#f59e0b" : kind==="stat" ? "#a78bfa" : "#38bdf8";
    var brow = kind==="warn" ? '<path d="M14 18 L26 21" stroke="#0a1628" stroke-width="3" stroke-linecap="round"/><path d="M50 18 L38 21" stroke="#0a1628" stroke-width="3" stroke-linecap="round"/>' : "";
    return '<svg viewBox="0 0 64 64" width="46" height="46" style="flex:0 0 auto"><circle cx="32" cy="32" r="30" fill="'+bg+'"/>'+brow+eyeShape+mouth+'</svg>';
  }

  /* ---------- CSS + KUTU ---------- */
  var css=document.createElement("style");
  css.textContent=".dh-coach{position:fixed !important;left:50% !important;top:auto !important;bottom:16px !important;width:min(92vw,400px);"
    +"transform:translateX(-50%) translateY(40px) scale(.85);opacity:0;max-height:33vh !important;overflow-y:auto !important;overscroll-behavior:contain;"
    +"max-width:min(95vw,640px);background:#111827;border-left:8px solid #38bdf8;border-radius:16px;"
    +"padding:12px 16px;box-shadow:0 20px 60px rgba(0,0,0,.7);z-index:2147483000;font:800 17px/1.45 system-ui,sans-serif;color:#f8fafc;"
    +"display:flex;gap:12px;align-items:center;transition:opacity .3s,transform .3s;pointer-events:none}"
    /* Düğme metni sıkıştırmasın: metin tam satır, düğme altta */
    +".dh-coach{flex-wrap:wrap}.dh-coach>span:not(.face):not(.x){flex:1 1 calc(100% - 70px)!important;min-width:0}"
    +".dh-coach .dh-coach-teach{order:5;margin:4px 0 0 58px!important;font-size:16px!important;padding:9px 16px!important}"
    +".dh-coach.show{opacity:1;transform:translateX(-50%) translateY(0) scale(1);pointer-events:auto}"
    +".dh-coach.show.praise{animation:dhClap .6s ease 2}"
    +".dh-coach.show.warn{animation:dhShake .5s ease}"
    +".dh-coach.show.tip,.dh-coach.show.stat{animation:dhPulse .5s ease}"
    +"@keyframes dhPulse{0%{transform:translateX(-50%) translateY(0) scale(1.08)}100%{transform:translateX(-50%) translateY(0) scale(1)}}"
    +"@keyframes dhClap{0%,100%{transform:translateX(-50%) translateY(0) scale(1) rotate(0)}25%{transform:translateX(-50%) translateY(-6px) scale(1.05) rotate(-2deg)}50%{transform:translateX(-50%) translateY(0) scale(1.1) rotate(2deg)}75%{transform:translateX(-50%) translateY(-4px) scale(1.05) rotate(-1deg)}}"
    +"@keyframes dhShake{0%,100%{transform:translateX(-50%) translateY(0) scale(1)}20%{transform:translate(calc(-50% - 10px),0) scale(1)}40%{transform:translate(calc(-50% + 10px),0) scale(1)}60%{transform:translate(calc(-50% - 6px),0) scale(1)}80%{transform:translate(calc(-50% + 6px),0) scale(1)}}"
    +".dh-coach .face{animation:dhFaceBob .5s ease 3}"
    +"@keyframes dhFaceBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}"
    +".dh-coach .x{position:absolute;top:6px;right:6px;width:48px;height:48px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#1e293b;border:1px solid #475569;font-size:18px;color:#e2e8f0;cursor:pointer;font-weight:700;line-height:1}"
    /* ✕ büyüdü: metin ✕'nin altına girmesin */
    +".dh-coach{padding-right:60px!important}"
    +".dh-coach.praise{border-color:#22c55e;background:linear-gradient(135deg,#111827,#0d2818)}"
    +".dh-coach.warn{border-color:#f59e0b;background:linear-gradient(135deg,#111827,#2d1a06)}"
    +".dh-coach.tip{border-color:#38bdf8;background:linear-gradient(135deg,#111827,#0a2233)}"
    +".dh-coach.stat{border-color:#a78bfa;background:linear-gradient(135deg,#111827,#22183f)}"
    +".dh-avatar{position:fixed !important;right:14px;bottom:88px;z-index:2147482900;width:54px;height:54px;border-radius:50%;"
    +"background:#111827;border:3px solid #38bdf8;box-shadow:0 6px 20px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;"
    +"cursor:pointer;animation:dhBreathe 3s ease-in-out infinite}"
    +"@keyframes dhBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}"
    +".dh-avatar.reacting{animation:dhAvatarReact .6s ease}"
    +"@keyframes dhAvatarReact{0%{transform:scale(1)}30%{transform:scale(1.25)}60%{transform:scale(.95)}100%{transform:scale(1)}}"
    +".dh-avatar svg{width:40px;height:40px}"
    +".dh-avatar .ring{position:absolute;inset:-3px;border-radius:50%;border:2px solid #38bdf8;opacity:0;pointer-events:none}"
    +".dh-avatar.reacting .ring{animation:dhRing .8s ease}"
    +"@keyframes dhRing{0%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(1.6)}}";
  document.head.appendChild(css);
  var box=document.createElement("div"); box.className="dh-coach";
  /* ---------- ÖĞRETMEN YÜZÜ: koç, seçili öğretmenin fotoğrafıyla konuşur ----------
     Tek öğretmen (18 Kasım): her zaman canlı yüzlü öğretmenin fotoğrafı.
     Fotoğraf yüklenemezse img kendini siler ve SVG yüz devreye girer. */
  function coachFace(kind, big){
    var px=big?48:34;   /* tek öğretmen (canlı yüzün fotoğrafı) */
    /* Fotoğraf yüklenemezse img kendini siler ve gizli SVG yüz görünür olur */
    return '<img class="dh-tface" src="./assets/avatars_v4/teacher/duygu-mutlu.webp" alt="" '
      +'style="width:'+px+'px;height:'+px+'px;border-radius:50%;object-fit:cover;object-position:center 20%;background:#e9edf2;display:block;box-shadow:0 0 0 2px #ffffff26" '
      +'onerror="this.nextElementSibling&&(this.nextElementSibling.style.display=\'\');this.remove();">'
      +'<span class="dh-svg-fb" style="display:none">'+faceSvg(kind)+'</span>';
  }
  /* ── ÖĞRETMENE GİDERKEN GERÇEK MALZEME YOLLA ───────────────────
     Eskiden öğretmene sadece "?focus=<etiket>" gidiyordu. Etiket çoğu zaman
     bir plan adımı adıydı ("review" gibi), yani öğretmen NE çalışılacağını
     bilmiyor, elinde tek bir cümle bile olmadan "bu kalıpla cümle yaz"
     diyerek boş başlıyordu.
     Artık gitmeden önce hata defterinden SOMUT malzeme hazırlanıp
     sessionStorage'a yazılıyor — öğretmen zaten bu anahtarı okuyor
     (chat-core.js: dh-teach-focus) ve dersi doğrudan bu cümlelerden kuruyor. */
  var JUNK_FOCUS=/^(review|tekrar|practice|pratik|calis|çalış|study|genel|general|plan|devam)$/i;
  function stashTeachFromDB(focus){
    return new Promise(function(done){
      var out={ label:"", items:[] };
      try{
        if(!(window.LearningErrorDB && window.LearningErrorDB.all)) return done(out);
        Promise.resolve(window.LearningErrorDB.all()).then(function(all){
          try{
            all=(all||[]).filter(function(r){ return r && r.target && !(r.source==="chat" || (r.source==="konuskan" && ["sentence","exam"].indexOf(String(r.mode||""))<0)); }); /* sohbet cümleleri çalışma cümlesi değil */
            var t0=new Date(); t0.setHours(0,0,0,0);
            var real = focus && !JUNK_FOCUS.test(focus) ? String(focus) : "";
            /* 1) istenen türdeki hatalar 2) bugünküler 3) öncelik sırasına göre defter */
            var pick=[];
            if(real) pick=all.filter(function(r){ return (r.primaryType||"")===real || (r.types||[]).indexOf(real)>=0; });
            if(!pick.length) pick=all.filter(function(r){ return new Date(r.createdAt||0)>=t0; });
            if(!pick.length) pick=all.slice().sort(function(a,b){ return (b.reviewPriority||0)-(a.reviewPriority||0); });
            pick=pick.slice(0,5);
            if(!pick.length) return done(out);
            var TL=window.DH_COACH_TYPE_LABEL||{}, TT=window.DH_COACH_TYPE_TIP||{};
            var top=pick[0], tp=real||top.primaryType||"general";
            out.label=TL[tp]||tp;
            out.items=pick.map(function(r){
              return { target:r.target, answer:r.answer||"", tr:r.sentenceTR||"", type:r.primaryType||"" };
            });
            sessionStorage.setItem("dh-teach-focus", JSON.stringify({
              t:Date.now(), type:tp, label:out.label,
              target:top.target, answer:top.answer||"", tr:top.sentenceTR||"",
              tip:TT[tp]||"", items:out.items, from:"coach"
            }));
          }catch(e){}
          done(out);
        }).catch(function(){ done(out); });
      }catch(e){ done(out); }
    });
  }
  /* Düğmeye basılınca: önce malzemeyi hazırla, sonra git */
  window.dhCoachGoTeacher=function(ev, focus){
    try{ ev && ev.preventDefault && ev.preventDefault(); ev && ev.stopPropagation && ev.stopPropagation(); }catch(e){}
    var go=function(res){
      var lbl=(res&&res.label)||"";
      var f = (focus && !JUNK_FOCUS.test(focus)) ? focus : (lbl||"");
      location.href=teacherHref(f);
    };
    var timer=setTimeout(function(){ timer=null; go(null); },1500); /* defter yavaşsa bekletme */
    stashTeachFromDB(focus).then(function(res){ if(timer){ clearTimeout(timer); go(res); } });
  };
  /* Koç artık sohbet öğretmenine (chatteacher1/2) değil, cümle inceleyen
     teacher.html'e gönderiyor. teacher.html ?s= (cümle) / ?t= (Türkçesi) okur;
     malzeme zaten dh-teach-focus'a yazılıyor, oradan alınıp URL'ye konuyor. */
  function teachStash(){
    try{
      var o=JSON.parse(sessionStorage.getItem("dh-teach-focus")||"null");
      if(o && Date.now()-(o.t||0) < 2*3600000) return o;
    }catch(e){}
    return null;
  }
  function teacherHref(focus){
    var q=[], st=teachStash();
    if(st && st.target){
      q.push("s="+encodeURIComponent(st.target));
      if(st.tr) q.push("t="+encodeURIComponent(st.tr));
    }
    if(focus) q.push("focus="+encodeURIComponent(focus));
    return "./teacher.html"+(q.length?("?"+q.join("&")):"");
  }
  function focusBtnHtml(t){
    if(!t) return "";
    var ft=String(t).replace(/'/g,"\\'").replace(/"/g,"&quot;");
    return '<a class="dh-coach-teach" href="'+teacherHref(t)+'" onclick="window.dhCoachGoTeacher(event,\''+ft+'\')" '
      +'style="margin-left:6px;flex:none;align-self:center;background:#1d4ed8;color:#fff;text-decoration:none;'
      +'font-weight:800;font-size:13px;padding:7px 12px;border-radius:999px;white-space:nowrap">🧑‍🏫 Öğretmenle çalış</a>';
  }
  /* Genel eylem düğmesi: plan zinciri vb. için {actionHref, actionLabel} */
  function actionBtnHtml(a){
    if(!a || !a.actionHref) return "";
    /* Zaten o sayfadaysak "Tekrara git" gibi bir düğme anlamsız */
    try{ var hedef=String(a.actionHref).replace(/^\.\//,"").split("?")[0];
      if(hedef && (location.pathname.split("/").pop()||"index.html")===hedef) return ""; }catch(e){}
    var lbl=String(a.actionLabel||"Devam et").replace(/[<>&"]/g,function(c){return{"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c];});
    var hrf=String(a.actionHref).replace(/"/g,"&quot;");
    return '<a class="dh-coach-teach" href="'+hrf+'" onclick="event.stopPropagation()" '
      +'style="margin-left:6px;flex:none;align-self:center;background:#15803d;color:#fff;text-decoration:none;'
      +'font-weight:800;font-size:13px;padding:7px 12px;border-radius:999px;white-space:nowrap">'+lbl+'</a>';
  }

  /* ---------- 🌙 GÜNÜ KAPAT: hata dersi → rakamlı takdir → mini test → yarın ----------
     Pedagojik sıra kullanıcının önerisi: gün, o günün hatalarının DERSİYLE kapanır
     (hatalar tazeyken düzeltmek en kalıcısı), sonra somut takdir, uyku öncesi
     bir geri çağırma sorusu ve yarının küçük sözü. Gün kapandıktan sonra
     "bugünü kaçırma" tarzı dürtmeler o gün için susturulur. */
  function dcEsc(t){ return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  /* error-drill.js'i ihtiyaç anında yükle — HTML dosyalarına ekleme gerekmez */
  window.dhCoachLoadDrill=dhLoadDrill;
  function dhLoadDrill(cb){
    if(window.dhErrorDrill) return cb();
    var sc=document.createElement("script");
    sc.src="./error-drill.js?v=3"; sc.onload=cb;
    sc.onerror=function(){ alert("Antrenman modülü yüklenemedi."); };
    document.head.appendChild(sc);
  }
  window.dhCoachDayClose=async function(force){
    if(document.getElementById("dhDayClosePanel")) return;
    /* Arkadaki kapanış teklifini hemen kaldır. İşlem tamamlanınca aynı mesajın
       yeniden açılabilmesi için bellekteki son dayClose durumunu da temizle. */
    try{ window.dhCoachHide&&window.dhCoachHide(); }catch(e){}
    lastDayClose=false;
    var ov=document.createElement("div");
    ov.id="dhDayClosePanel";
    ov.style.cssText="position:fixed;inset:0;z-index:2147483200;background:rgba(2,8,20,.72);display:flex;align-items:center;justify-content:center;padding:14px";
    ov.innerHTML='<div style="background:#0f1f3a;border:1px solid #1e3a5f;border-radius:18px;width:min(560px,96vw);max-height:88vh;display:flex;flex-direction:column;overflow:hidden">'
      +'<div style="display:flex;align-items:center;gap:10px;padding:13px 16px;border-bottom:1px solid #1e3a5f">'
      +coachFace("tip")
      +'<b style="color:#e8eef7;font-size:16px;flex:1">🌙 Günü Kapat</b>'
      +'<button id="dhDcX" style="background:#13294d;border:1px solid #1e3a5f;color:#e8eef7;border-radius:8px;width:32px;height:32px;cursor:pointer">✕</button>'
      +'</div>'
      +'<div id="dhDcBody" style="padding:16px;overflow-y:auto;color:#dbe7ff;font-size:15.5px;line-height:1.7">⏳ Günün hataları inceleniyor…</div>'
      +'</div>';
    document.body.appendChild(ov);
    document.getElementById("dhDcX").onclick=function(){ ov.remove(); };
    ov.addEventListener("click",function(e){ if(e.target===ov) ov.remove(); });
    var body=document.getElementById("dhDcBody");

    /* 0) DÜRÜSTLÜK KAPISI — plan adımları "bitmiş" görünebilir ama gün gerçekten
       dolu mu? Adımlar sayfa ziyaretiyle işaretlenebildiği için tek ölçü olamaz.
       Gerçek efor = cümle + tekrar. Hafifse önce kısa bir kapanış turu öneririz. */
    var req0=await dhDayRequirements();
    if(!force && !req0.ok){
      var rows=req0.items.map(function(it){
        return '<div style="display:flex;align-items:center;gap:9px;padding:9px 11px;margin-top:7px;border-radius:10px;'
          +'background:'+(it.ok?"#0a2818":"#2a0f14")+';border:1px solid '+(it.ok?"#14532d":"#7f1d1d")+'">'
          +'<span style="font-size:16px">'+(it.ok?"✅":"❌")+'</span>'
          +'<span style="flex:1;font-weight:700">'+it.label+'</span>'
          +'<b style="color:'+(it.ok?"#4ade80":"#f87171")+'">'+it.got+' / '+it.need+'</b></div>';
      }).join("");
      var firstFail=req0.items.filter(function(it){return !it.ok;})[0];
      body.innerHTML='<div style="font-weight:800;color:#facc15">Günü kapatmak için karneyi tamamla:</div>'+rows
        +(req0.due>0?'<div style="font-size:12px;color:#9fb3d9;margin-top:7px">Toplam bekleyen tekrar: '+req0.due+' — hepsini değil, sadece günlük payını istiyorum.</div>':'')
        +'<a id="dhDcTour" href="'+firstFail.href+'" style="display:block;text-align:center;margin-top:12px;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;text-decoration:none;font-weight:900;padding:13px;border-radius:12px">'+firstFail.cta+' ('+(firstFail.need-firstFail.got)+' kaldı)</a>'
        +'<button id="dhDcAnyway" style="display:block;width:100%;margin-top:8px;background:#334155;border:0;color:#cbd5e1;border-radius:11px;padding:11px;font-weight:700;cursor:pointer">Yine de günü kapat (karne eksik kalır)</button>';
      document.getElementById("dhDcAnyway").onclick=function(){ ov.remove(); window.dhCoachDayClose(true); };
      var __tour=document.getElementById("dhDcTour");
      if(__tour) __tour.addEventListener("click",function(){
        try{ localStorage.setItem("dh-close-tour", JSON.stringify({t:Date.now()})); }catch(e){}
      });
      return;
    }
    try{ localStorage.setItem("dh-day-closed-"+dhToday(), JSON.stringify({t:Date.now(),effort:dhEffortNow()})); }catch(e){}
    lastDayClose=false;
    try{ window.dhCoachHide&&window.dhCoachHide(); }catch(e){}
    try{ localStorage.removeItem("dh-close-tour"); }catch(e){}

    /* 1) Bugünün hataları — bugün YOKSA interaktif kapanış defter birikiminden
       kurulur (öncelik puanı en yüksek eski hatalar). Kapanış asla pasif geçmez. */
    var errs=[], backlog=[];
    try{
      if(window.LearningErrorDB && LearningErrorDB.all){
        var all=await LearningErrorDB.all();
        var t0=new Date(); t0.setHours(0,0,0,0);
        errs=all.filter(function(r){ return new Date(r.createdAt||0)>=t0; }).slice(0,8);
        if(!errs.length){
          backlog=all.filter(function(r){ return r && r.target; })
            .sort(function(a,b){ return (b.reviewPriority||0)-(a.reviewPriority||0); })
            .slice(0,6);
        }
      }
    }catch(e){}

    var lessonHtml="";
    if(!errs.length){
      var __prod=dhRecToday().sentences||0;
      lessonHtml = __prod>=5
        ? '<div style="background:#0a2818;border:1px solid #14532d;border-radius:12px;padding:12px">'+__prod+' cümle çalıştın ve hiç hata kaydı yok — gerçekten temiz bir gün 👏'+(backlog.length?'<div style="margin-top:6px;font-size:13px;color:#9fb3d9">Ama defterinde çözülmeyi bekleyen eski hataların var — kapanış antrenmanını onlardan kurdum 👇</div>':'')+'</div>'
        : '<div style="background:#2a1f0a;border:1px solid #92610a;border-radius:12px;padding:12px">Bugün hata kaydı yok ama üretim de azdı ('+__prod+' cümle). Hata çıkmıyorsa yeterince konuşup yazmıyorsun demektir 😉 Yarın konuşma/yazma ekleyelim.</div>';
    } else {
      /* kural tabanlı taban: tür bazlı gruplar + öğrencinin kendi cümleleri */
      var groups={};
      errs.forEach(function(r){ var t=r.primaryType||"general"; (groups[t]=groups[t]||[]).push(r); });
      var TL=window.DH_COACH_TYPE_LABEL||{}, TT=window.DH_COACH_TYPE_TIP||{};
      lessonHtml=Object.keys(groups).map(function(t){
        var g=groups[t];
        return '<div style="background:#13294d;border:1px solid #1e3a5f;border-radius:12px;padding:12px;margin-bottom:10px">'
          +'<b style="color:#facc15">'+dcEsc(TL[t]||t)+'</b> ('+g.length+' kez)'
          +'<div style="margin:6px 0;font-size:13px;color:#9fb3d9">'+dcEsc(TT[t]||"Bu kalıba dikkat.")+'</div>'
          +g.slice(0,2).map(function(r){
            return '<div style="margin-top:6px;font-size:13.5px">✗ <s style="color:#f87171">'+dcEsc(r.answer||"")+'</s><br>✓ <span style="color:#4ade80">'+dcEsc(r.target||"")+'</span></div>';
          }).join("")
          +'</div>';
      }).join("");
      /* AI varsa kök neden dersiyle zenginleştir */
      if(window.DHProviders && DHProviders.hasAnyKey && DHProviders.hasAnyKey()){
        try{
          var sys="Türkçe konuşan sıcak bir İngilizce öğretmenisin. Öğrencinin BUGÜN yaptığı hatalar verilecek. Görevin: (1) hataları KÖK NEDENE göre en fazla 3 grupta topla, (2) her grup için 2-3 cümlelik Türkçe mini ders yaz ve öğrencinin KENDİ yanlış cümlesini yanlış→doğru olarak örnek göster, (3) her gruba tek satırlık küçük bir alıştırma sorusu ekle. Kısa ve samimi tut; başlıklara emoji koy.";
          var usr=errs.map(function(r){ return "Yanlış: "+(r.answer||"")+" | Doğru: "+(r.target||"")+" | Tür: "+(r.primaryType||""); }).join("\n");
          var ai=await DHProviders.chat([{role:"system",content:sys},{role:"user",content:usr}],{temperature:0.4,max_tokens:900,cacheType:"coach-topic-explanation",cacheInput:usr});
          if(ai && ai.trim()){
            lessonHtml='<div style="white-space:pre-wrap;background:#13294d;border:1px solid #1e3a5f;border-radius:12px;padding:12px">'+dcEsc(ai.trim())+'</div>';
          }
        }catch(e){ /* AI yoksa kural tabanlı ders zaten hazır */ }
      }
    }

    /* 2) Rakamlı takdir */
    var rec=dhRecToday();
    var reqP=await dhDayRequirements();
    var praise='📊 Bugün: <b>'+(rec.lessons||0)+'</b> ders · <b>'+(rec.sentences||0)+'</b> cümle · <b>'+(rec.reviews||0)+'</b> tekrar'
      +(errs.length?' · <b>'+errs.length+'</b> hatadan ders çıkarıldı':'')
      +(reqP.ok
        ? '. Karne tam — dolu dolu bir gün, planı hakkıyla bitirdin 👏'
        : '. Karne eksik kapandı — yarın önce tekrarlardan başlayalım 💪');

    /* 3) Mini test: bugünkü bir hatanın doğru cümlesi, TR ipucuyla */
    var quiz="";
    var q=(errs.length?errs:backlog).filter(function(r){ return r.sentenceTR && r.target; })[0];
    if(q){
      quiz='<div style="background:#1a1033;border:1px solid #4c1d95;border-radius:12px;padding:12px;margin-top:12px">'
        +'<b style="color:#c4b5fd">🌙 Uyku öncesi mini test</b>'
        +'<div style="margin-top:6px">"'+dcEsc(q.sentenceTR)+'" — İngilizcesi neydi?</div>'
        +'<button id="dhDcReveal" style="margin-top:8px;background:#4c1d95;border:0;color:#fff;border-radius:9px;padding:8px 13px;font-weight:800;cursor:pointer">Cevabı göster</button>'
        +'<div id="dhDcAnswer" style="display:none;margin-top:8px;color:#4ade80;font-weight:800">'+dcEsc(q.target)+'</div>'
        +'</div>';
    }

    /* 4) Yarının tohumu */
    var due=0; try{ var pl=JSON.parse(localStorage.getItem("dh-koc-plan-"+dhToday())||"null"); due=(pl&&pl.dueCount)||0; }catch(e){}
    var tomorrow='<div style="margin-top:12px;font-size:13px;color:#9fb3d9">🌅 Yarın: '+(due?('tekrarlarından 15\'i'):'yeni planın')+' ve taze bir modül seni bekliyor — 10 dakikan yeter. Şimdi dinlenmeyi hak ettin, iyi geceler! 🌙</div>';

    /* Tekrarda "Zor" denen kalemler antrenman setine katılır (yanlış-cevapsız kalem) */
    var hardRev=[];
    try{ hardRev=(JSON.parse(localStorage.getItem("dh-hard-reviews-"+dhToday())||"[]")||[])
      .map(function(h){ return {target:h.en, sentenceTR:h.tr||"", answer:"", primaryType:"review", module:"tekrar"}; }); }catch(e){}
    var seenT={}; 
    var __t0rev=new Date(); __t0rev.setHours(0,0,0,0);
    var todaySet=errs.concat(hardRev).filter(function(r){
      /* bugün zaten drill'de gözden geçirilmiş kalemi tekrar sayma — buton hiç temizlenmiyordu */
      if(r.lastReviewedAt && new Date(r.lastReviewedAt)>=__t0rev) return false;
      var k=String(r.target||"").toLowerCase(); if(!k||seenT[k]) return false; seenT[k]=1; return true;
    }).slice(0,8);
    var drillSet = todaySet.length ? todaySet : backlog;
    var drillBtn = drillSet.length
      ? '<button id="dhDcDrill" style="display:block;width:100%;margin-top:12px;background:linear-gradient(135deg,#059669,#0d9488);border:0;color:#fff;border-radius:12px;padding:13px;font-weight:900;font-size:15px;cursor:pointer">🏋️ '
        +(todaySet.length?('Şimdi interaktif çalış ('+todaySet.length+' kalem)'):('Kapanış antrenmanı: defterden '+backlog.length+' hata'))+'</button>'
      : "";
    /* 📋 GÜNÜN KARNESİ — not harfi, ilerleme çubukları, rozetler */
    var ratios=reqP.items.map(function(it){ return Math.min(1,(it.got||0)/Math.max(1,it.need||1)); });
    var pct=Math.round(100*ratios.reduce(function(a,b){return a+b;},0)/Math.max(1,ratios.length));
    var gLetter = pct>=100?"A+":(pct>=85?"A":(pct>=60?"B":(pct>=35?"C":"D")));
    var gColor  = pct>=85?"#4ade80":(pct>=60?"#38bdf8":(pct>=35?"#facc15":"#f87171"));
    var kRows=reqP.items.map(function(it){
      var w=Math.round(100*Math.min(1,(it.got||0)/Math.max(1,it.need||1)));
      return '<div style="margin-top:10px">'
        +'<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">'
        +'<span>'+(it.ok?"✅":"⏳")+' '+it.label+'</span><b style="color:'+(it.ok?"#4ade80":"#facc15")+'">'+it.got+' / '+it.need+'</b></div>'
        +'<div style="height:8px;background:#0b1120;border-radius:99px;overflow:hidden">'
        +'<div style="height:100%;width:'+w+'%;background:linear-gradient(90deg,'+(it.ok?"#059669,#4ade80":"#b45309,#facc15")+');border-radius:99px;transition:width .6s"></div></div></div>';
    }).join("");
    var wins=[];
    if((rec.sentences||0)>0) wins.push("📖 "+rec.sentences+" cümle");
    if((rec.reviews||0)>0) wins.push("🔁 "+rec.reviews+" tekrar");
    if((rec.lessons||0)>0) wins.push("🎓 "+rec.lessons+" ders");
    var modsToday=[];
    try{ var vd=JSON.parse(localStorage.getItem("dh-mod-visited-v1")||"{}")||{};
      for(var mk in vd){ if(vd[mk]===dhToday()) modsToday.push(mk.replace(/^[A-C]\d-M\d+[\s-]*/,"")); } }catch(e){}
    modsToday.slice(0,3).forEach(function(m){ wins.push("🗺️ "+m); });
    var strug=[];
    hardRev.slice(0,3).forEach(function(h){
      strug.push('<a href="./sesdalga.html?en='+encodeURIComponent(h.target)+'&tr='+encodeURIComponent(h.sentenceTR||'')
        +'" style="color:inherit;text-decoration:underline dotted" title="Stüdyoda söyle">"'+dcEsc(h.target)+'" 🎙️</a>');
    });
    if(hardRev.length>3) strug.push("+"+(hardRev.length-3)+" kalem");
    if(errs.length){
      var tCnt={}; errs.forEach(function(r){ var t=r.primaryType||"general"; tCnt[t]=(tCnt[t]||0)+1; });
      var TLK=window.DH_COACH_TYPE_LABEL||{};
      Object.keys(tCnt).slice(0,3).forEach(function(t){ strug.push((TLK[t]||t)+" ×"+tCnt[t]); });
    }
    function chips(arr,bg,bd){ return arr.map(function(x){
      return '<span style="display:inline-block;background:'+bg+';border:1px solid '+bd+';border-radius:999px;padding:5px 11px;margin:3px 4px 0 0;font-size:12.5px">'+x+'</span>'; }).join(""); }
    var karne='<div style="margin-top:14px;background:linear-gradient(180deg,#101c33,#0b1424);border:1px solid #24406b;border-radius:16px;padding:14px;box-shadow:0 8px 24px rgba(0,0,0,.35)">'
      +'<div style="display:flex;align-items:center;gap:12px">'
      +'<div style="width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;'
      +'font-size:21px;font-weight:900;color:'+gColor+';background:conic-gradient('+gColor+' '+(pct*3.6)+'deg,#1a2947 0);'
      +'"><span style="background:#0b1424;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center">'+gLetter+'</span></div>'
      +'<div><b style="color:#93c5fd;letter-spacing:.5px">📋 GÜNÜN KARNESİ</b>'
      +'<div style="font-size:12px;color:#9fb3d9">'+dhToday()+' · doluluk %'+pct+'</div></div></div>'
      +kRows
      +'<div style="margin-top:12px;font-size:13px;color:#4ade80;font-weight:800">💪 Başardıkların</div>'
      +'<div>'+(wins.length?chips(wins,"#0a2818","#14532d"):'<span style="color:#64748b;font-size:12.5px">—</span>')+'</div>'
      +'<div style="margin-top:10px;font-size:13px;color:#f87171;font-weight:800">🔻 Zorlandıkların</div>'
      +'<div>'+(strug.length?chips(strug,"#2a0f14","#7f1d1d"):'<span style="color:#9fb3d9;font-size:12.5px">kayıt yok — pürüzsüz gün 🎉</span>')+'</div>'
      +'</div>';
    body.innerHTML=lessonHtml + karne + drillBtn
      +'<div style="margin-top:12px;background:#0a2818;border:1px solid #14532d;border-radius:12px;padding:12px">'+praise+'</div>'
      +quiz+tomorrow;
    var db=document.getElementById("dhDcDrill");
    if(db) db.onclick=function(){ dhLoadDrill(function(){ window.dhErrorDrill&&window.dhErrorDrill.open(drillSet); }); };
    var rv=document.getElementById("dhDcReveal");
    if(rv) rv.onclick=function(){ rv.style.display="none"; document.getElementById("dhDcAnswer").style.display="block"; };
  };

  function reopenBtnHtml(on){
    if(!on) return "";
    return '<button style="background:#334155;border:0;color:#fff;font-weight:800;font-size:12px;'
      +'padding:7px 12px;border-radius:999px;cursor:pointer;margin-left:6px;flex-shrink:0" '
      +'onclick="event.stopPropagation();window.dhCoachReopenDay&&window.dhCoachReopenDay()">🔓 Günü yeniden aç</button>';
  }
  function dayCloseBtnHtml(on){
    if(!on) return "";
    return '<button class="dh-coach-teach" style="margin-left:6px;flex:none;align-self:center;border:0;cursor:pointer;'
      +'background:#0e7490;color:#fff;font-weight:800;font-size:13px;padding:7px 12px;border-radius:999px;white-space:nowrap" '
      +'onclick="event.stopPropagation();window.dhCoachDayClose&&window.dhCoachDayClose()">🌙 Günü kapat</button>';
  }

  try{
    var tfCss=document.createElement("style");
    tfCss.textContent=".dh-coach .face .dh-tface{flex:none}";
    document.head.appendChild(tfCss);
  }catch(e){}

  var avatar=document.createElement("div"); avatar.className="dh-avatar"; avatar.title="Koçun — tıkla, son yorumunu tekrar göster";
  avatar.innerHTML='<div class="ring"></div>'+coachFace("tip", true);
  function mount(){ document.body.appendChild(box); document.body.appendChild(avatar); yuzGorunurluk(); }
  /* Koç yüzü: kolay görünümün Menü'sü varsa ekranda durmaz (Menü → Koçum) */
  function yuzGorunurluk(){ try{ avatar.style.display = dhKolayMenu() ? "none" : ""; }catch(e){} }
  setTimeout(yuzGorunurluk, 300); setTimeout(yuzGorunurluk, 1500);
  if(document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  /* ---------- BALON VE KOÇ YÜZÜ DÜĞMELERİ ÖRTMESİN (kullanıcı kararı: "A") ----------
     Balon hep ALTTA durur (alt çubuk varsa çubuğun hemen üstünde) ve yalnız ✕ ile
     kapanır. Örtmemek için:
       1) Altta sabit duran düğmeler (sohbet yazı satırı gibi) varsa balon onların
          ÜSTÜNE oturur.
       2) Kayan içerikteki bir düğme balonun altında kalıyorsa sayfanın sonuna
          balon boyu kadar boşluk eklenir ve içerik o düğme balonun üstüne
          gelecek kadar kaydırılır.
       3) Sağ alttaki küçük koç yüzü bir düğmenin üstündeyse boş bir yere çıkar. */
  var ETKILESIM="button,a[href],input:not([type=hidden]),textarea,select,summary,[role=button],[onclick]";
  var yerBosluk=null, yerPadEl=null, yerT=null, yerMo=null;
  function kutu(e){ return e.getBoundingClientRect(); }
  function kesisir(a,b){ return a.left<b.right-1 && b.left<a.right-1 && a.top<b.bottom-1 && b.top<a.bottom-1; }
  /* Sabit (fixed/sticky) bir atanın içinde ama araya kaydırılabilen bir kutu
     girmiyorsa "yerinde sabit"tir. Kaydırılabilen pencere içindeki düğme sabit değil. */
  function sabitMi(e){
    for(var a=e; a && a!==document.body; a=a.parentElement){
      var st=getComputedStyle(a);
      if(a!==e && /(auto|scroll)/.test(st.overflowY) && a.scrollHeight>a.clientHeight+4) return false;
      if(st.position==="fixed"||st.position==="sticky") return true;
    }
    return false;
  }
  function gorunur(e){
    var r=kutu(e); if(r.width<4||r.height<4) return false;
    var s=getComputedStyle(e); return s.visibility!=="hidden" && s.display!=="none" && +s.opacity>0.05;
  }
  /* Bütün pencereyi kaplayan tıklanabilir kap (arka plan, kart) düğme sayılmaz */
  function buyukKap(e){ var r=kutu(e); return r.width*r.height > innerWidth*innerHeight*0.25; }
  function bizim(e){ if(buyukKap(e)) return true; return box.contains(e)||avatar.contains(e)||!!(e.closest&&e.closest(".dh-coach,.dh-avatar,.kk-alt,.dh-mobile-menu-button,.kk-ust-menu,[aria-hidden=true]")); }
  function altCubukUst(){
    var c=document.querySelector(".kk-alt");
    if(c && gorunur(c)) return kutu(c).top;
    return innerHeight;
  }
  function kayanAta(e){
    for(var a=e.parentElement; a && a!==document.body && a!==document.documentElement; a=a.parentElement){
      var s=getComputedStyle(a);
      if(/(auto|scroll)/.test(s.overflowY) && a.scrollHeight>a.clientHeight+4) return a;
    }
    return null;
  }
  function yerTemizle(){
    if(yerBosluk){ yerBosluk.remove(); yerBosluk=null; }
    if(yerPadEl){ yerPadEl.style.paddingBottom=yerPadEl.dataset.dhKocPad||""; delete yerPadEl.dataset.dhKocPad; yerPadEl=null; }
    box.style.removeProperty("top"); box.style.removeProperty("bottom");
  }
  function boslukVer(sp, h){
    if(!sp){
      if(!yerBosluk){ yerBosluk=document.createElement("div"); yerBosluk.className="dh-koc-yer"; yerBosluk.setAttribute("aria-hidden","true"); }
      yerBosluk.style.cssText="height:"+h+"px;width:1px;pointer-events:none";
      if(yerBosluk.parentNode!==document.body || document.body.lastElementChild!==yerBosluk) document.body.appendChild(yerBosluk);
    } else if(yerPadEl!==sp){
      if(yerPadEl){ yerPadEl.style.paddingBottom=yerPadEl.dataset.dhKocPad||""; delete yerPadEl.dataset.dhKocPad; }
      yerPadEl=sp; sp.dataset.dhKocPad=sp.style.paddingBottom||"";
      sp.style.paddingBottom=(parseFloat(getComputedStyle(sp).paddingBottom)||0)+h+"px";
    }
  }
  function balonYerlestir(){
    if(!box.classList.contains("show")){ yerTemizle(); return; }
    /* 1) Altta sabit duran etkileşimli öğelerin en üstü */
    var taban=altCubukUst();
    var hepsi=[].slice.call(document.querySelectorAll(ETKILESIM)).filter(function(e){ return !bizim(e) && gorunur(e); });
    var bH=box.offsetHeight||0;
    var se=document.scrollingElement||document.documentElement;
    var sayfaKayar=se.scrollHeight>innerHeight+4;
    /* Kaydırılamayan yerdeki düğme (sabit yükseklikli sahne/sohbet ekranı) de
       yerinden oynatılamaz: sabit sayılır, balon onun üstüne oturur. */
    function yerindeSabit(e){ return sabitMi(e) || (!kayanAta(e) && !sayfaKayar); }
    hepsi.forEach(function(e){
      if(!yerindeSabit(e)) return;
      var r=kutu(e);
      /* Ekranın alt yarısında sabit duran düğme: balon onun üstünde dursun */
      if(r.top>innerHeight*0.5 && r.top<taban) taban=r.top;
    });
    var alt=Math.max(8, Math.round(innerHeight-taban+10));
    /* Ekranın üst kısmına taşmasın: sığmıyorsa en fazla ekranın 3'te 2'sine kadar */
    if(innerHeight-alt-bH<70) alt=Math.max(8, innerHeight-bH-70);
    box.style.setProperty("top","auto","important");
    box.style.setProperty("bottom",alt+"px","important");
    /* 2) Kayan içerikte balonun altında kalan düğme varsa yer aç */
    var b=kutu(box), ortulen=null, en=-1;
    hepsi.forEach(function(e){
      if(yerindeSabit(e)) return;
      var r=kutu(e); if(!kesisir(r,b)) return;
      if(r.bottom>en){ en=r.bottom; ortulen=e; }
    });
    if(!ortulen) return;
    var sp=kayanAta(ortulen);
    boslukVer(sp, Math.round(b.height+24));
    var fark=Math.ceil(kutu(ortulen).bottom-(b.top-10));
    if(fark>0){
      /* düğme ekranın üstünden çıkmasın (başlık/soru da görünür kalsın) */
      var ust=kutu(ortulen).top-fark;
      if(ust<60) fark-=Math.ceil(60-ust);
      if(fark>0){ if(sp) sp.scrollBy({top:fark,behavior:"smooth"}); else scrollBy({top:fark,behavior:"smooth"}); }
    }
    clearTimeout(sonT); sonT=setTimeout(sonKontrol, 520);
  }
  /* Kaydırma yetmediyse (düğme sabit yükseklikli bir kutunun içinde): balon
     örtülen düğmelerin hemen üstüne; orada yer yoksa altlarına oturur. */
  var sonT=null;
  function sonKontrol(){
    if(!box.classList.contains("show")) return;
    var b=kutu(box), bH=b.height;
    var ortulen=[].slice.call(document.querySelectorAll(ETKILESIM)).filter(function(e){ return !bizim(e) && gorunur(e) && kesisir(kutu(e),b); });
    if(!ortulen.length) return;
    var ust=Math.min.apply(null, ortulen.map(function(e){ return kutu(e).top; }));
    var alt=Math.max.apply(null, ortulen.map(function(e){ return kutu(e).bottom; }));
    var taban=altCubukUst();
    if(ust-10-bH>=60) box.style.setProperty("bottom", Math.round(innerHeight-ust+10)+"px","important");
    else if(taban-alt-10>=bH) box.style.setProperty("bottom", Math.round(innerHeight-taban+8)+"px","important");
  }
  /* 2b) Son kontrol: balon hâlâ bir düğmenin/seçeneğin üstündeyse ekranda hiçbir
     düğmeye değmeyen boş bir yer ara (ör. resim alanı); yoksa kısa süre sonra gizle. */
  function balonBosYer(){
    if(!box.classList.contains("show")) return;
    var hepsi=[].slice.call(document.querySelectorAll(ETKILESIM+",h1,h2,h3,.word,.pron,.qprompt")).filter(function(e){ return !bizim(e) && gorunur(e); });   /* sorulan kelime/başlık da kapanmasın */
    var b=kutu(box);
    if(!hepsi.some(function(e){ return kesisir(kutu(e),b); })) return;
    var bH=b.height, rs=hepsi.map(kutu);
    for(var y=8; y<innerHeight-bH-8; y+=12){
      var r={left:b.left, right:b.right, top:innerHeight-y-bH, bottom:innerHeight-y};
      if(!rs.some(function(k){ return kesisir(r,k); })){ box.style.setProperty("top","auto","important"); box.style.setProperty("bottom",y+"px","important"); return; }
    }
    /* boş yer yok: seçenekleri kapatmasın, 2,5 sn sonra kapanır */
    clearTimeout(box._gizleT); box._gizleT=setTimeout(function(){ try{ box.classList.remove("show"); }catch(e){} }, 2500);
  }
  /* 3) Koç yüzü: altında düğme varsa yukarıda boş yer bul */
  function yuzYerlestir(){
    if(!avatar.isConnected || !gorunur(avatar)) return;
    var onceki=avatar.style.getPropertyValue("bottom");
    avatar.style.removeProperty("bottom");
    var hepsi=[].slice.call(document.querySelectorAll(ETKILESIM)).filter(function(e){ return !bizim(e) && gorunur(e); });
    var temel=parseFloat(getComputedStyle(avatar).bottom)||88, h=avatar.offsetHeight||54, sag=avatar.getBoundingClientRect();
    var b=box.classList.contains("show")?kutu(box):null;
    for(var y=temel; y<innerHeight*0.6; y+=16){
      var r={left:sag.left-4, right:sag.right+4, top:innerHeight-y-h-4, bottom:innerHeight-y+4};
      var dolu=hepsi.some(function(e){ return kesisir(r,kutu(e)); }) || (b && kesisir(r,b));
      if(!dolu){ if(y!==temel) avatar.style.setProperty("bottom",y+"px","important"); return; }
    }
    if(onceki) avatar.style.setProperty("bottom",onceki,"important");
  }
  function yerlestirSonra(ms){
    clearTimeout(yerT);
    yerT=setTimeout(function(){ try{ pillYerlestir(document.getElementById("dhPlanPill")); balonYerlestir(); balonBosYer(); yuzYerlestir(); }catch(e){} }, ms||120);
  }
  window.dhCoachYerlestir=function(){ yerlestirSonra(0); };
  try{
    new MutationObserver(function(){
      yerlestirSonra(140);
      /* balon açıkken ekrana yeni düğmeler gelirse (sıradaki soru) yeniden bak */
      if(box.classList.contains("show")){
        if(!yerMo){ yerMo=new MutationObserver(function(l){
          for(var i=0;i<l.length;i++){ var t=l[i].target; if(t!==box && !box.contains(t) && !avatar.contains(t) && t!==yerBosluk){ yerlestirSonra(260); return; } }
        }); yerMo.observe(document.body,{childList:true,subtree:true}); }
      } else if(yerMo){ yerMo.disconnect(); yerMo=null; }
    }).observe(box,{attributes:true,attributeFilter:["class"]});
  }catch(e){}
  addEventListener("resize", function(){ yerlestirSonra(200); });
  var kaydirT=null;
  addEventListener("scroll", function(){ clearTimeout(kaydirT); kaydirT=setTimeout(function(){ try{ yuzYerlestir(); }catch(e){} }, 300); }, true);
  setTimeout(function(){ yerlestirSonra(0); }, 1500);
  /* Ekran sonradan değişebilir (sohbet açılış penceresi kapanınca yazı satırı
     görünür olur): plan kutusunun yeri ara ara yeniden hesaplanır. */
  setInterval(function(){ try{ if(!document.hidden){ yuzGorunurluk(); pillYerlestir(document.getElementById("dhPlanPill")); } }catch(e){} }, 2000);
  /* Sonradan açılan pencereler (Hatanı Düzelt gibi) için koç yüzünü yeniden yerleştir */
  var yuzT=null;
  try{
    new MutationObserver(function(l){
      for(var i=0;i<l.length;i++){ var t=l[i].target; if(box.contains(t)||avatar.contains(t)||t===box||t===avatar) continue;
        clearTimeout(yuzT); yuzT=setTimeout(function(){ try{ yuzYerlestir(); }catch(e){} }, 450); return; }
    }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden","style"]});
  }catch(e){}

  var avatarResetT=null;
  function clearFace(){
    try{
      avatar.querySelectorAll("svg,.dh-tface,.dh-svg-fb").forEach(function(n){ n.remove(); });
    }catch(e){}
  }
  function setAvatarFace(kind){
    try{
      clearFace();
      avatar.insertAdjacentHTML("beforeend", coachFace(kind||"tip", true));
      avatar.classList.remove("reacting"); void avatar.offsetWidth; avatar.classList.add("reacting");
      clearTimeout(avatarResetT);
      avatarResetT=setTimeout(function(){
        clearFace();
        avatar.insertAdjacentHTML("beforeend", coachFace("tip", true));   // nötr yüze dön
      }, 8000);
    }catch(e){}
  }

  var hideT=null, lastMsg="", lastAt=0, lastKind="tip", lastFocus="", lastAction=null, lastDayClose=false, lastReopen=false;
  var lastRefText="";
  /* Balonu hemen gizle — yeni cümleye geçince eski mesaj asılı kalmasın. */
  window.dhCoachHide=function(){ try{ if(box) box.classList.remove("show"); lastMsg=""; }catch(e){} };
  /* Görsel diff şeridi: eksik kelimeyi kırmızı boş yuva, fazlayı üstü çizili gösterir.
     Metnin yanına küçük, renkli bir "ne eksik/ne fazla" görseli koyar. */
  function coachVisualDiff(wd, refText){
    if(!wd || (!wd.missing.length && !wd.extra.length)) return "";
    var esc=function(s){ return String(s).replace(/[<>&]/g,function(c){return{"<":"&lt;",">":"&gt;","&":"&amp;"}[c];}); };
    var chips="";
    wd.missing.slice(0,4).forEach(function(w){
      chips+='<span style="display:inline-block;margin:2px 3px;padding:2px 8px;border-radius:6px;background:#7f1d1d;color:#fecaca;font-weight:700;border:1px dashed #f87171;">＋ '+esc(w)+'</span>';
    });
    wd.extra.slice(0,4).forEach(function(w){
      chips+='<span style="display:inline-block;margin:2px 3px;padding:2px 8px;border-radius:6px;background:#334155;color:#94a3b8;text-decoration:line-through;">'+esc(w)+'</span>';
    });
    var legend="";
    if(wd.missing.length) legend+='<span style="color:#fca5a5;">＋ eksik: ekle</span>';
    if(wd.missing.length && wd.extra.length) legend+=' · ';
    if(wd.extra.length) legend+='<span style="color:#94a3b8;">üstü çizili: fazla</span>';
    return '<div style="margin-top:8px;padding:8px 10px;background:#0b1830;border:1px solid #1e3a5f;border-radius:10px;">'
         + '<div style="font-size:10px;color:#64748b;margin-bottom:4px;letter-spacing:.3px;">GÖRSEL FARK</div>'
         + '<div style="line-height:1.9;">'+chips+'</div>'
         + '<div style="font-size:10px;margin-top:4px;">'+legend+'</div>'
         + '</div>';
  }

  window.dhCoachSay=function(msg, kind, faceOverride, opts){
    __dhLastSayAt=Date.now();
    if(!msg || !document.body) return;
    /* Günü kapanmış kullanıcıya hiçbir eski/asenkron kapanış çağrısını gösterme. */
    if(opts && opts.dayClose && dhDayClosed()) return;
    if(msg===lastMsg && Date.now()-lastAt<4000) return;
    lastMsg=msg; lastAt=Date.now(); lastKind=kind||"tip";
    lastFocus=(opts && opts.focusType) || "";
    lastAction=(opts && opts.actionHref) ? opts : null;
    lastDayClose=!!(opts && opts.dayClose);
    lastReopen=!!(opts && opts.reopen);
    setAvatarFace(kind);
    box.classList.remove("show");
    void box.offsetWidth;
    box.className="dh-coach "+(kind||"tip");
    var _visual = (opts && opts.wordDiff) ? coachVisualDiff(opts.wordDiff, (opts.refText||lastRefText||"")) : "";
    box.innerHTML='<span class="face">'+(faceOverride||coachFace(kind))+'</span><span style="flex:1">'+String(msg).replace(/[<>&]/g,function(c){return{"<":"&lt;",">":"&gt;","&":"&amp;"}[c];})+_visual+'</span>'+focusBtnHtml(lastFocus)+actionBtnHtml(lastAction)+dayCloseBtnHtml(lastDayClose)+reopenBtnHtml(lastReopen)+'<span class="x" role="button" aria-label="Kapat" onclick="event.stopPropagation();this.parentElement.classList.remove(\'show\')">✕</span>';
    requestAnimationFrame(function(){ box.classList.add("show"); });
    clearTimeout(hideT);
    // otomatik kapanma KALDIRILDI — kullanıcı isteği: balon yalnız ✕ ile veya elle kapatılır
  };
  /* Balona dokunmak onu KAPATMAZ (dokunuş boşa gitmesin); yalnız ✕ kapatır. */
  avatar.onclick=function(){
    if(lastDayClose && dhDayClosed()){ lastMsg=""; lastDayClose=false; }
    if(lastMsg && Date.now()-lastAt<600000){ box.className="dh-coach "+lastKind; box.innerHTML='<span class="face">'+coachFace(lastKind)+'</span><span style="flex:1">'+lastMsg.replace(/[<>&]/g,function(c){return{"<":"&lt;",">":"&gt;","&":"&amp;"}[c];})+'</span>'+focusBtnHtml(lastFocus)+actionBtnHtml(lastAction)+dayCloseBtnHtml(lastDayClose)+reopenBtnHtml(lastReopen)+'<span class="x" role="button" aria-label="Kapat" onclick="event.stopPropagation();this.parentElement.classList.remove(\'show\')">✕</span>'; box.classList.add("show"); clearTimeout(hideT); hideT=setTimeout(function(){ box.classList.remove("show"); },7500); }
    else { try{ window.__dhCoachManualStatus && window.__dhCoachManualStatus(); }catch(e){} }
  };

  /* Menü için (kolay-kullanim.js "Bugün" bölümü) */
  window.dhCoachMenuBilgi=function(){
    var pr=null; try{ pr=dhPlanProgress(); }catch(e){}
    return { plan: pr ? { yapilan:pr.doneCount, toplam:pr.total, sirada:(pr.current&&pr.current.label)||"" } : null };
  };
  window.dhCoachPlanAc=function(){
    var pr=null; try{ pr=dhPlanProgress(); }catch(e){}
    if(!pr) return false;
    var ex=document.getElementById("dhPlanPanel"); if(ex) ex.remove();
    dhTogglePlanPanel(pr); return true;
  };
  window.dhCoachGoster=function(){
    try{ avatar.onclick(); }catch(e){}
    /* Durum hesabı bazı sayfalarda birkaç saniye sürebiliyor: boş beklemesin */
    setTimeout(function(){ if(!box.classList.contains("show")) dhCoachSay("Durumunuza bakıyorum…","tip"); }, 1200);
  };

  /* ---------- ORTAK TÜR ETİKETİ + SOMUT TAVSİYE ---------- */
  var TYPE_LABEL={
    "missing-word":"kelime atlama","extra-word":"fazladan kelime","auxiliary-missing":"yardımcı fiil eksikliği (am/is/are/do/did...)",
    "auxiliary-extra":"gereksiz yardımcı fiil","article":"a/an/the kullanımı","pronoun":"zamir kullanımı",
    "past-simple":"geçmiş zaman (past simple)","present-continuous":"şimdiki zaman (present continuous)",
    "question-order":"soru cümlesi sıralaması","pronunciation":"telaffuz","sentence-accuracy":"cümle doğruluğu"
  };
  var TYPE_TIP={
    "missing-word":"Cümleyi yazmadan önce zihninde İngilizce olarak yüksek sesle tekrar et.",
    "extra-word":"Yazdıktan sonra cümleyi kelime kelime referansla karşılaştır, fazlalık varsa sil.",
    "auxiliary-missing":"Her cümlede önce 'yardımcı fiil var mı?' diye kontrol et: am/is/are/was/were/do/does/did.",
    "auxiliary-extra":"Basit cümlelerde gereksiz yere 'do/does' ekleme — sadece soru ve olumsuzda gerekir.",
    "article":"'a' ünsüzle, 'an' ünlüyle başlar; belirli nesnede 'the' kullan.",
    "pronoun":"Özneyi (I/you/he/she...) cümlenin başında MUTLAKA belirt.",
    "past-simple":"Fiilin -ed halini ya da düzensiz geçmiş formunu (was/were/went/did) kullanmayı unutma.",
    "present-continuous":"'am/is/are' + fiil-ing kalıbını birlikte kullan.",
    "question-order":"Soruda yardımcı fiil ÖZNEDEN ÖNCE gelir: Do you...? / Are you...?",
    "sentence-accuracy":"Kalıbı bütün olarak hatırla, kelime kelime çevirme."
  };
  window.DH_COACH_TYPE_LABEL=TYPE_LABEL; window.DH_COACH_TYPE_TIP=TYPE_TIP;

  var state={ evalCount:0, correctStreak:0, errCache:null, errCacheAt:0, seenTypesToday:{} };
  async function errHistory(){
    var now=Date.now();
    if(state.errCache && now-state.errCacheAt<15000) return state.errCache;
    try{ state.errCache=(window.LearningErrorDB && await LearningErrorDB.all())||[]; }catch(e){ state.errCache=[]; }
    state.errCacheAt=now;
    return state.errCache;
  }

  /* ---------- CEVAP DEĞERLENDİRME (practice/tekrar ORTAK karar mantığı) ---------- */
  /* ---------- 🔥 GÜNLÜK TAKİP (streak/meşale) — KANITLANDI: dh-study-tracker-v1'i
     sistemde hiçbir dosya yazmıyordu, bu yüzden meşale hep "0 gün" kalıyordu.
     Artık her gerçek cevap değerlendirmesinde bugünün kaydı burada oluşturulur/güncellenir. */
  /* Bu cihaza özel kimlik. Senkron listesinde OLMADIĞI için her cihazda
     farklı kalır — cihaz bazlı sayaçların temeli budur. */
  function deviceId(){
    var k="dh-device-id";
    try{
      var v=localStorage.getItem(k);
      if(!v){ v="d"+Date.now().toString(36)+Math.random().toString(36).slice(2,8); localStorage.setItem(k,v); }
      return v;
    }catch(e){ return "d0"; }
  }
  function bumpDailyTracker(kind){
    try{
      var K="dh-study-tracker-v1";
      var tr=JSON.parse(localStorage.getItem(K)||"{}")||{};
      if(!tr.days) tr.days={};
      var today=new Date().toISOString().slice(0,10);
      if(!tr.days[today]) tr.days[today]={date:today,lessons:0,minutes:0,sentences:0,videos:0,reviews:0,errors:0};
      var d=tr.days[today];
      var field = kind==="sentence"?"sentences" : kind==="review"?"reviews"
                : kind==="video"?"videos" : kind==="lesson"?"lessons"
                : kind==="speaking"?"speaking" : null;
      if(!field) return;
      d[field]=(d[field]||0)+1;
      /* CİHAZ BAZLI KOVA: aynı gün hem telefonda hem bilgisayarda çalışınca
         toplam doğru çıksın diye her cihazın katkısı ayrı tutulur.
         Birleştirmede kovalar toplanır (bkz. cloud-sync mergeTracker) —
         böylece tekrar tekrar senkronda çift sayım olmaz. */
      var dev=deviceId();
      if(!d.by) d.by={};
      if(!d.by[dev]) d.by[dev]={};
      d.by[dev][field]=(d.by[dev][field]||0)+1;
      localStorage.setItem(K, JSON.stringify(tr));
      /* GÜNLÜK HEDEF TAMAM: eskiden cümle ekranında hedef dolunca hiçbir şey
         söylenmiyordu; kullanıcı ne zaman durabileceğini bilmiyordu. Günde bir kez. */
      if(field==="sentences"){
        var hedef=5;
        try{ if(window.DHProfile&&DHProfile.hedef) hedef=DHProfile.hedef()||5;
             else { var pr=JSON.parse(localStorage.getItem("dh-profile-v1")||"{}")||{}; hedef=+pr.gunlukHedef||5; } }catch(e){}
        var HK="dh-hedef-kutlandi-"+today;
        if(d.sentences>=hedef && !localStorage.getItem(HK)){
          localStorage.setItem(HK,"1");
          setTimeout(function(){ try{ window.dhCoachSay("🎉 Bugünkü "+hedef+" cümlelik hedefini tamamladın! İstersen devam edebilirsin; ya da ana sayfadan günün sıradaki adımına geç.","praise",null,{actionHref:"./index.html",actionLabel:"Ana sayfaya dön"}); }catch(e){} }, 900);
        }
      }
    }catch(e){}
  }
  window.dhDeviceId=deviceId;
  window.dhBumpDailyTracker=bumpDailyTracker;

  var __dhSession={correct:0, wrong:0};
  function logSessionRate(force){
    var total=__dhSession.correct+__dhSession.wrong;
    if(!total) return;
    if(!force && total%10!==0) return;   // her 10 cevapta bir, ya da sayfadan ayrılırken (force)
    var pct=Math.round(100*__dhSession.correct/total);
    try{ window.dhLogActivity("📊 Oturum doğruluğu: %"+pct+" ("+__dhSession.correct+"/"+total+")", "rate"); }catch(e){}
    /* 🔬 %85 KURALI (optimal öğrenme zorluğu): bilimsel bulgu, öğrenmenin
       ~%80-85 başarı oranında en hızlı olduğunu gösteriyor. Koç sapmalarda
       yön verir — oturumda her uyarı türü 1 kez. */
    if(!force && total>=10){
      try{
        if(pct>=95 && !sessionStorage.getItem("dh-85-easy")){
          sessionStorage.setItem("dh-85-easy","1");
          window.dhCoachSay("Doğruluğun %"+pct+" — bu içerik sana KOLAY geliyor 🎯 Öğrenme bilimi en hızlı ilerlemenin %80-85 zorlukta olduğunu söylüyor: üretim moduna geç (yazarak/söyleyerek) ya da bir sonraki modüle atla.","tip");
        } else if(pct<=60 && !sessionStorage.getItem("dh-85-hard")){
          sessionStorage.setItem("dh-85-hard","1");
          window.dhCoachSay("Doğruluk %"+pct+" — şu an fazla zorlanıyorsun, bu normal 💪 Tempoyu düşür: cümleyi önce 1-2 kez dinle, gerekirse yavaş oynat, sonra dene. %80'lere çıkınca hız kendiliğinden gelir.","warn");
        }
      }catch(e){}
    }
  }
  window.addEventListener("pagehide", function(){ logSessionRate(true); });
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState==="hidden") logSessionRate(true); });

  window.dhCoachEvaluate=async function(opts){
    try{
      opts=opts||{};
      /* silentTrack: "Kontrol et" anında çağrılır — geri bildirim ver ama istatistik SAYMA
         (asıl sayım Bildim/Zor anında yapılır, yoksa seri ve doğruluk iki kez artar). */
      if(!opts.silentTrack){
        bumpDailyTracker(opts.trackKind||"sentence");
        window.dhCoachMarkStepDone && window.dhCoachMarkStepDone(__dhPage);
        try{ window.dhCoachChainBump && window.dhCoachChainBump(); }catch(e){}
        if(opts.ok) __dhSession.correct++; else __dhSession.wrong++;
        try{ window.dhLogActivity((opts.ok?"✅ Doğru: ":"❌ Yanlış: ")+(opts.en||opts.sentenceId||""), opts.ok?"correct":"wrong"); }catch(e){}
        logSessionRate(false);
        /* TEK AKTİVİTE KAYDI (dh-olay.js): beceri + konu ile doğru/yanlış. */
        if(opts.trackKind!=="skip") try{
          var kon=[]; if(opts.grammar) kon.push(opts.grammar);
          if(!opts.ok && window.LearningErrorDB && LearningErrorDB.detectTypes){
            try{ kon=kon.concat(LearningErrorDB.detectTypes({target:opts.en, answer:opts.answer, grammar:opts.grammar||"", module:opts.module||"", topic:opts.topic||""})||[]); }catch(_e){}
          }
          var bec=(opts.module==="vocabulary"||opts.topic==="kelime")?"kelime"
                 :(__dhPage==="ogren.html"||__dhPage==="videopractice.html")?"konusma":null;
          window.dispatchEvent(new CustomEvent("dh-cevap",{detail:{ok:!!opts.ok, beceri:bec, konular:kon, ekran:__dhPage, kaynak:opts.trackKind||"sentence"}}));
        }catch(_e){}
      }
      /* Eşdeğer yazım (didn't=did not, he=she=it): aslında DOĞRU cevap */
      if(!opts.ok && opts.en && opts.answer && window.LearningErrorDB && LearningErrorDB.eqNorm
         && LearningErrorDB.eqNorm(opts.en)===LearningErrorDB.eqNorm(opts.answer)){
        dhCoachSay("Cevabın aslında TAM DOĞRU ✓ (didn't = did not, he/she/it eşdeğer sayılır). Hata yazmadım.","praise");
        return;
      }
      /* Yazım sürçmesi (was→wad): hata muamelesi YOK — nazik düzeltme, defter yok */
      if(!opts.ok && opts.en && opts.answer && window.LearningErrorDB && LearningErrorDB.isTypoOnly
         && LearningErrorDB.isTypoOnly(opts.en, opts.answer)){
        dhCoachSay("Bu sadece bir yazım sürçmesi 🙂 Doğrusu: "+opts.en+" — hata defterine İŞLEMEDİM, parmak hatası sayılmaz.","tip");
        return;
      }
      var hist=await errHistory();
      var curTypes = (window.LearningErrorDB && LearningErrorDB.detectTypes)
        ? LearningErrorDB.detectTypes({target:opts.en, answer:opts.answer, grammar:opts.grammar||"", module:opts.module||"", topic:opts.topic||""})
        : [];
      var sameSentencePast = hist.filter(function(r){ return r.sentenceId===opts.sentenceId && r.grade==="hard"; });

      /* TAM DOĞRU mu, YALNIZCA YAKIN mı?
         opts.ok tek başına yetmiyordu: practice.html "good" (Neredeyse) notunu da ok=true
         gönderiyor. Koç bu ikisini ayırmayınca yarım doğruya "tam doğru yaptın" diyordu
         ve seriyi de şişiriyordu. Artık:
           perfect (easy / skor ~100) -> tam övgü, seri sayılır
           partial (good / Neredeyse) -> "yaklaştın" tonu, TAM DOĞRU DENMEZ, seri SAYILMAZ */
      var _sc = (opts.score!=null) ? (opts.score<=1 ? opts.score*100 : opts.score) : null;
      var perfect = opts.grade ? (opts.grade==="easy")
                  : (opts.ok && (_sc==null || _sc>=99.9));
      var partial = opts.ok && !perfect;

      if(!opts.silentTrack){ if(perfect) state.correctStreak++; else state.correctStreak=0; }

      if(perfect && state.correctStreak>=3 && state.correctStreak%3===0){
        dhCoachSay("HARİKASIN! Art arda "+state.correctStreak+" cümleyi TAM doğru yaptın, bu ritmi koru!","praise");
        return;
      }
      /* SOMUT KELİME GERİ BİLDİRİMİ — ama körlemesine değil.
         Öğrenci "work" yerine "have been working" yazınca bu bir EŞDEĞER YAPI olabilir,
         "work'ü atladın" demek yanlış olur. Bu yüzden:
           - Yüksek benzerlik (≥%85) VE tek yönlü küçük fark → gerçek eksik/fazla, somut söyle.
           - Aksi halde (orta bant veya hem eksik hem fazla bir arada) → yapı farkı olabilir,
             kesin dil KULLANMA, öğrenciyi anlam hakemine (Gemini) yönlendir. */
      /* ANALYZER SONUCU: kesin sınıflanmış gramer hatası varsa, koç TÜRÜNÜ net söyler.
         Bu en güvenilir kaynaktır; kelime-diff sezgisinden önce gelir. */
      var az = opts.analyzer;
      if(az && az.verdict==="labeled" && az.errors && az.errors.length){
        var LBL = {
          TENSE_ERROR:"Fiil zamanı/çekimi hatası",
          AUXILIARY_ERROR:"Yardımcı fiil hatası",
          WORD_ORDER_ERROR:"Kelime sırası hatası",
          MISSING_WORD:"Eksik kelime",
          EXTRA_WORD:"Fazla kelime",
          WORD_CHOICE_ERROR:"Kelime seçimi"
        };
        var e0 = az.errors.find(function(e){ return e.type!=="TYPO"; }) || az.errors[0];
        var detail="";
        if(e0.type==="TENSE_ERROR") detail=" “"+e0.user+"” yerine “"+e0.ref+"” olmalı (zaman uyumu).";
        else if(e0.type==="AUXILIARY_ERROR") detail = e0.user ? " “"+e0.user+"” yerine “"+e0.ref+"”." : " “"+e0.ref+"” yardımcı fiili eksik.";
        else if(e0.type==="MISSING_WORD") detail=" “"+e0.ref+"” kelimesi eksik.";
        else if(e0.type==="EXTRA_WORD") detail=" “"+e0.user+"” fazla.";
        else if(e0.type==="WORD_ORDER_ERROR") detail=" Kelimeler doğru ama sıraları yanlış.";
        var typoTail = az.typoCount>0 ? " (Ayrıca "+az.typoCount+" yazım sürçmesi düzeltildi.)" : "";
        dhCoachSay((LBL[e0.type]||"Hata")+":"+detail+typoTail+" Doğrusu: "+opts.en, "warn", null, {wordDiff:opts.wordDiff, refText:opts.en});
        return;
      }

      var wd = opts.wordDiff;
      if(wd && (wd.missing.length || wd.extra.length)){
        var scNow = (_sc==null? 100 : _sc);
        var bothSides = wd.missing.length>0 && wd.extra.length>0;   // kelime değiştirilmiş
        var totalDiff = wd.missing.length + wd.extra.length;
        /* Somut geri bildirim ver (hakeme yönlendirme) şu durumlarda:
             - Tek yönlü küçük eksik/fazla + benzerlik ≥85, VEYA
             - Benzerlik çok yüksek (≥90) ve toplam fark ≤2 kelime (ör. solve→resolve).
           Bu, "neredeyse tam" cümlelerde gereksiz 'farklı yapı' uyarısını önler. */
        var smallOneSided = !bothSides && totalDiff <= 2 && scNow >= 85;
        var tinyChange   = totalDiff <= 2 && scNow >= 90;
        var concreteOK   = smallOneSided || tinyChange;

        if(!concreteOK){
          /* Hakem (Gemini/AI) zaten onayladıysa: yargılama yok, tebrik et. */
          if(opts.semanticOk){
            dhCoachSay("Farklı ama GEÇERLİ bir yapı kurmuşsun ✓ Anlam doğru — böyle esneklik iyidir. Referans: " + opts.en, "praise");
            return;
          }
          /* Otomatik hakem çalışıyor: koç henüz yargılamasın, sonucu beklesin. */
          if(opts.refereePending){
            dhCoachSay("Farklı bir yapı kurmuşsun — anlamı doğru mu diye yapay zekâ hakem kontrol ediyor… 🤖", "tip");
            return;
          }
          /* Eşdeğer yapı ihtimali (anahtar yok): koç yargılamaz, kontrol etmeye yönlendirir. */
          dhCoachSay("Referanstan farklı bir yapı kurmuşsun (ör. farklı zaman/kelime). Anlam doğru olabilir — "
            + "“Gemini’ye Sor” ile doğrula. Referans: " + opts.en,
            partial?"tip":"warn");
          return;
        }

        var repeatNote = "";
        try{
          if(wd.missing.length){
            var dropKey = "dh-coach-dropped-words";
            var dropped = JSON.parse(localStorage.getItem(dropKey)||"{}")||{};
            var w0 = wd.missing[0];
            var seenBefore = dropped[w0]||0;
            if(!opts.silentTrack){
              wd.missing.forEach(function(w){ dropped[w]=(dropped[w]||0)+1; });
              localStorage.setItem(dropKey, JSON.stringify(dropped));
              seenBefore = dropped[w0];
            }
            if(seenBefore >= 2) repeatNote = " Bu kelimeyi daha önce de atladın ("+seenBefore+". kez) — bilinçli olarak ekle.";
          }
        }catch(e){}
        var parts=[];
        if(bothSides && wd.missing.length===wd.extra.length){
          /* Kelime değişimi (ör. solve→resolve): atladın/fazla yerine 'değiştirmişsin'. */
          var pairs=[];
          for(var _p=0;_p<Math.min(wd.missing.length,3);_p++){
            pairs.push("“"+wd.extra[_p]+"” yerine “"+wd.missing[_p]+"”");
          }
          parts.push(pairs.join(", ")+" beklenir (anlamca yakın olabilir)");
        } else {
          if(wd.missing.length) parts.push("“"+wd.missing.slice(0,3).join(", ")+"” "+(wd.missing.length>1?"kelimelerini":"kelimesini")+" atladın");
          if(wd.extra.length) parts.push("“"+wd.extra.slice(0,3).join(", ")+"” fazladan yazdın");
        }
        var kindD = perfect ? "praise" : (partial ? "tip" : "warn");
        var leadD = perfect ? "Neredeyse tam! " : "Çok yaklaştın — ";
        dhCoachSay(leadD + parts.join(" ve ") + "." + repeatNote + " Doğrusu: " + opts.en, kindD, null, {wordDiff:wd, refText:opts.en});
        return;
      }

      if(perfect && sameSentencePast.length){
        dhCoachSay("MÜKEMMEL! Daha önce bu cümlede zorlanmıştın, şimdi tam doğru yaptın. Aynı dikkatle devam et!","praise");
        return;
      }
      if(partial && sameSentencePast.length){
        dhCoachSay("İLERLEME VAR: Bu cümlede daha önce zorlanmıştın, bu sefer çok yaklaştın — ama henüz tam değil. Farkı yukarıdan karşılaştır.","tip");
        return;
      }
      if(partial){
        dhCoachSay("YAKLAŞTIN, ama tam değil. Kırmızı işaretli yerlere bak — küçük bir düzeltmeyle tam doğru olacak.","tip");
        return;
      }
      if(!opts.ok && sameSentencePast.length){
        var _safe = stripAnswer(opts.commonMistake, opts.en);
        dhCoachSay("DİKKAT: Bu cümlede daha önce de hata yapmıştın. "
          + (_safe ? (_safe+".") : "Kelime sırasına ve yardımcı fiile dikkat et.")
          + " Devam etmeden önce bir kez daha oku.","warn");
        return;
      }
      if(!opts.ok){
        var overlap = hist.filter(function(r){ return r.grade==="hard" && Array.isArray(r.types) && r.types.some(function(t){return curTypes.indexOf(t)>=0;}); });
        if(overlap.length>=2 && curTypes.length){
          var tp=curTypes[0];
          dhCoachSay("TEKRARLANAN HATA: "+(TYPE_LABEL[tp]||tp)+". Yapman gereken: "+(TYPE_TIP[tp]||"Cümle kurarken buna özellikle dikkat et.")+" Bir sonraki cümlede bilerek uygula!","warn",null,{focusType:tp});
          return;
        }
      }

      if(!opts.silentTrack) state.evalCount++;
      if(state.evalCount%5===0){
        var tally={};
        hist.forEach(function(r){ if(r.grade==="hard" && Array.isArray(r.types)) r.types.forEach(function(t){ tally[t]=(tally[t]||0)+1; }); });
        var top=Object.keys(tally).sort(function(a,b){return tally[b]-tally[a];})[0];
        if(top && tally[top]>=3){
          dhCoachSay("GENEL DEĞERLENDİRME: En çok "+(TYPE_LABEL[top]||top)+" konusunda hata yapıyorsun ("+tally[top]+" kez). Tavsiyem: "+(TYPE_TIP[top]||"buna özellikle dikkat et")+".","stat",null,{focusType:top});
          return;
        }
      }
      // HİÇBİR ÖZEL KOŞUL TUTMADI: "her aktivitede yorum" ilkesi gereği yine de kısa bir tepki ver.
      // NOT: partial (Neredeyse) durumu YUKARIDA yakalanıp döndü — buraya yalnız
      // TAM DOĞRU ya da YANLIŞ düşer. Bu yüzden "tam isabet" demek artık güvenli.
      var DEF_OK=["Doğru! Böyle devam et.","Aferin, tam isabet.","Güzel, ilerliyorsun.","Doğru cevap — bir sonrakine geç."];
      /* "Bilmiyordum" de bu yola düşüyor; "Yanlış" demek yerine yumuşak dil */
      var DEF_NO=["Sorun değil, doğrusuna bak ve devam et.","Bu sefer olmadı; bir dahaki sefere hatırlarsın.","Bilmemek öğrenmenin parçası, devam et."];
      var pick = perfect ? DEF_OK[state.evalCount%DEF_OK.length] : DEF_NO[state.evalCount%DEF_NO.length];
      dhCoachSay(pick, perfect?"praise":"warn");
    }catch(e){}
  };
  /* CEVAP SIZDIRMA KORUMASI:
     "YENİ KONU" mesajı SORU EKRANDAYKEN gösteriliyor (cevaptan ÖNCE). commonMistake
     alanı ise çoğu zaman TAM bir örnek cümle içeriyor ("Everyone is here but John
     isn't coming ✕ (farklı yapı)") — bu cümle, boşluğa girecek kelimeyi de barındırdığı
     için testi bozuyordu: koç cevabı öğrenciye söylemiş oluyordu.
     Artık örnek cümle ATILIR, yalnız parantez içindeki KISA AÇIKLAMA gösterilir
     ("farklı yapı" gibi). Açıklama yoksa ya da açıklama bile hedef cümleden kelime
     sızdırıyorsa mesaj HİÇ gösterilmez — ipucu vermektense susmak yeğdir. */
  function stripAnswer(commonMistake, target){
    var cm=String(commonMistake||"").trim();
    if(!cm) return "";

    // 1) Parantez içindeki kısa açıklamayı çıkar: "... ✕ (özne farklı)" -> "özne farklı"
    var note="";
    var mp=/\(([^()]{3,60})\)\s*$/.exec(cm);
    if(mp) note=mp[1].trim();

    // 2) Açıklama yoksa: metin bir ÖRNEK CÜMLE mi, yoksa zaten açıklama mı?
    //    Örnek cümle işareti: arka arkaya 3+ İNGİLİZCE kelime (Türkçe'ye özgü harf yok).
    //    "Zaman uyumu hatası" gibi Türkçe açıklamalar boşa atılmasın diye tr harf denetimi şart.
    if(!note){
      var hasTr=/[çğıöşüÇĞİÖŞÜ]/.test(cm);
      var looksLikeSentence = !hasTr && /\b[A-Za-z']+\s+[A-Za-z']+\s+[A-Za-z']+\b/.test(cm);
      if(looksLikeSentence) return "";   // örnek cümle var, açıklama yok -> güvenli değil, sus
      note=cm;
    }

    // 3) SON KONTROL: açıklama, hedef cümlenin kelimelerini içeriyor mu?
    //    Kısa kelimeler DE sızıntıdır ("due", "for", "up" gibi cevaplar 3 harflik olabilir),
    //    o yüzden uzunluk filtresi YOK. Yalnız gerçekten anlamsız/dolgu kelimeler muaf.
    //    Kelime SINIRIYLA eşleşme aranır ki "is" -> "his/this" gibi yanlış eşleşme olmasın.
    if(target){
      var STOP={the:1,a:1,an:1,and:1,or:1,of:1,to:1,in:1,on:1,at:1,i:1,you:1,he:1,she:1,it:1,we:1,they:1};
      var tw=String(target).toLowerCase().replace(/[^a-z' ]/g," ").split(/\s+/)
              .filter(function(w){ return w && !STOP[w]; });
      var nl=" "+note.toLowerCase().replace(/[^a-zçğıöşü' ]/g," ")+" ";
      for(var i=0;i<tw.length;i++){
        if(nl.indexOf(" "+tw[i]+" ")>=0) return "";   // hedeften kelime sızıyor -> sus
      }
    }
    return note;
  }

  window.dhCoachModuleIntro=function(mod, commonMistake, target){
    try{
      if(!mod || state.seenTypesToday[mod]) return;
      state.seenTypesToday[mod]=1;
      var note=stripAnswer(commonMistake, target);
      /* Veri "-" gibi boş yer tutucu olunca "nokta: -." çıkıyordu. */
      if(note && !/[a-zA-ZçğıöşüÇĞİÖŞÜ0-9]/.test(note)) note="";
      if(note) dhCoachSay("Yeni konu. Dikkat: "+note+".","tip");
      else     dhCoachSay("Yeni konu: acele etme, önce yapıyı düşün.","tip");
    }catch(e){}
  };

  /* ---------- PASİF SAYFALAR İÇİN GENEL YÖNLENDİRME + GENEL DURUM YORUMU ---------- */
  async function buildStatusMessage(manual){
    /* 🌙 Öncelik sırası: gün kapandıysa veda; plan bittiyse Günü Kapat TEKLİFİ.
       (Eskiden bu iki durumda bile "bugünü kaçırma!" nag'ı dönüyordu — avatar
       tıklamasındaki manuel yol korumasızdı, teklifi de ezebiliyordu.) */
    try{
      /* az önce "günü yeniden aç" dendi: seri dürtmesi yerine devam selamı */
      try{
        var __ro=+localStorage.getItem("dh-just-reopened")||0;
        if(__ro && Date.now()-__ro<2*60000){
          /* bayrak TÜKETİLMEZ — 2 dk penceresi içinde her yol aynı selamı verir
             (ilk okuyanın yutması, avatara tıklayana eski nag'ı gösteriyordu) */
          return {msg:"Gün yeniden açık 🔓 Adımlar sıfırlandı — kaldığın yerden devam, ben buradayım!", kind:"praise"};
        }
      }catch(e){}
      if(dhDayClosed())
        return {msg:"Bugünü kapattın 🌙 Dinlenmek de antrenmanın parçası. Devam etmek istersen günü yeniden açabilirsin.", kind:"praise", reopen:true};
      if(allPlanStepsDone()){
        var rq=await dhDayRequirements();
        var tv=dhTourState(rq);
        if(tv===2) return {msg:"Kapanış turunu tamamladın 💪 Şimdi günü gönül rahatlığıyla kapatabiliriz.", kind:"praise", dayClose:true};
        if(tv===1){
          if(!manual) return {msg:"", kind:"tip"};   /* tur sürerken otomatik teklif YOK */
          /* avatara tıklayana bağlam ver: hangi şart, ne kadar kaldı + tura dönüş düğmesi */
          var ff=rq.items.filter(function(i){return !i.ok;})[0];
          var kal=ff?(ff.need-ff.got):0;
          return {msg:"Kapanış turundasın — "+(ff?(ff.label+" için "+kal+" kaldı ("+ff.got+"/"+ff.need+")"):"az kaldı")+". Bitir, günü birlikte kapatalım 💪",
                  kind:"tip", actionHref:(ff&&ff.href)||"./tekrar.html?plan=1", actionLabel:"⚡ Tura dön"};
        }
        if(!rq.ok){
          var miss=rq.items.filter(function(i){return !i.ok;}).map(function(i){return (i.need-i.got)+" "+i.label.toLowerCase();}).join(" + ");
          return {msg:"Plan adımları tamam ama karnede eksik var: "+miss+". Kapanış turuna çıkalım mı? 🌙", kind:"tip", dayClose:true};
        }
        return {msg:"Bugünün planı tamam 🎉 Karne de tam — günü kapatalım mı? Hataların dersini çıkarıp interaktif çalışabilirsin.", kind:"praise", dayClose:true};
      }
    }catch(e){}
    var tr={}; try{ tr=JSON.parse(localStorage.getItem("dh-study-tracker-v1")||"{}")||{}; }catch(e){}
    var d=new Date(), streak=0;
    if(!(tr.days||{})[d.toISOString().slice(0,10)]) d.setDate(d.getDate()-1);
    for(;;){ if((tr.days||{})[d.toISOString().slice(0,10)]){streak++; d.setDate(d.getDate()-1);} else break; }
    var due=0, learned=0;
    try{
      var r=await new Promise(function(res){ var rq=indexedDB.open("sentence-mode",1); rq.onsuccess=function(){res(rq.result);}; rq.onerror=function(){res(null);}; });
      if(r){ await new Promise(function(res){ var now=Date.now(), q=r.transaction("kv","readonly").objectStore("kv").openCursor();
        q.onsuccess=function(e){ var c=e.target.result; if(c){ var k=String(c.key); if(k.indexOf("srs:")===0 && c.value && (c.value.due||0)<=now && (c.value.rep||0)>0) due++; c.continue(); } else { r.close(); res(); } };
        q.onerror=function(){ res(); }; }); }
    }catch(e){}
    try{ var m=JSON.parse(localStorage.getItem("dh-progress-mirror-v1")||"{}")||{}; for(var k in m){ if(m[k]&&m[k][0]===2) learned++; } }catch(e){}
    var msg=null, kind="tip", git=null;
    var TEKRAR={actionHref:"./tekrar.html?plan=1", actionLabel:"Tekrara git"};
    if(streak===0 && due>10){ msg="Bugün henüz çalışmadın ama "+due+" tekrar bekliyor — hemen 10 dakikanı ayır, seriye başla!"; kind="warn"; git=TEKRAR; }
    else if(streak>=7){ msg="🔥 "+streak+" günlük serin devam ediyor, harikasın! Bugünü de kaçırma, meşale sönmesin."; kind="praise"; }
    else if(streak>=3){ msg=streak+" günlük serin devam ediyor, iyi gidiyorsun — bugünü de kaçırma!"; kind="praise"; }
    else if(due>30){ msg="Tekrar bekleyen "+due+" cümle birikmiş — bugün önce tekrarları bitir, sonra yeni cümlelere geç."; kind="warn"; git=TEKRAR; }
    /* Eskiden: "Genel durumun: 0 öğrenilmiş kayıt, 0 tekrar bekliyor. İstersen
       'Tekrar' ya da 'Yeni Cümleler'den devam et." — yeni kullanıcıya bilgi
       vermiyor, adı geçen düğmeler de çoğu sayfada yok. Artık hiç
       çalışmamış kullanıcıya kendiliğinden söylenmez; söylenen her durum
       mesajı gidilecek yerin düğmesini taşır. */
    else if(learned===0 && due===0){
      if(manual){ msg="Bugünkü dersinle başlayalım: öğretmen konuyu anlatacak, sonra birlikte çalışacağız."; git={actionHref:"./ders.html", actionLabel:"Derse git"}; }
    }
    else if(due>0){ msg=learned+" cümle öğrendin, "+due+" tanesi tekrar bekliyor."; git=TEKRAR; }
    else { msg=learned+" cümle öğrendin. Yeni cümlelerle devam edebilirsin."; git={actionHref:"./ders.html", actionLabel:"Derse git"}; }
    return {msg:msg, kind:kind, actionHref:git&&git.actionHref, actionLabel:git&&git.actionLabel};
  }
  window.__dhCoachManualStatus=async function(){
    try{ var s=await buildStatusMessage(true);
      if(s.msg) dhCoachSay(s.msg, s.kind, null, {dayClose:!!s.dayClose, reopen:!!s.reopen, actionHref:s.actionHref, actionLabel:s.actionLabel});
      /* Menüden "Koçum" denince hiçbir şey olmaması kafa karıştırıyordu */
      else dhCoachSay("Şu an yeni bir yorumum yok. Çalışmaya devam edin; bir şey fark edersem burada söylerim.","tip");
    }catch(e){}
  };
  function allPlanStepsDone(){
    /* koç kartındaki (koc.js) "tamamlandı" kurallarının BİREBİR kopyası —
       fark yüzünden kart ✓ gösterirken burası "bitmemiş" sanıyordu:
       1) bugün gerçek aktivite yoksa hiçbir adım tamam sayılmaz,
       2) chat.html adımı HERHANGİ bir sohbet sayfası ziyaretiyle tamamlanır. */
    try{
      var dz=dhDenizDurum(); if(dz) return dz.total>0 && dz.doneCount>=dz.total;
      var steps=dhPlanSteps(); if(!steps.length) return false;
      var done=dhStepsDone();
      var tr={}; try{ tr=JSON.parse(localStorage.getItem("dh-study-tracker-v1")||"{}")||{}; }catch(e){}
      var td=(tr.days||{})[dhToday()];
      if(!(td && ((td.sentences||0)+(td.reviews||0)+(td.lessons||0)+(td.videos||0)>0))) return false;
      var anyChat=Object.keys(done).some(function(k){ return /^chat[a-z0-9]*\.html$/.test(k); });
      return steps.every(function(st){
        var page=String(st.href||"").split("?")[0];
        return !!done[page] || (page==="chat.html" && anyChat);
      });
    }catch(e){ return false; }
  }
  /* 🌙 Plan bitmiş ama gün kapatılmamışsa: sayfa açılışında teklif et.
     (Eski tetikleyici yalnız son adım biterken çalışıyordu — plan zaten
     bitmişse teklif hiç doğmuyordu. Artık kalıcı bir kapı var.) */
  setTimeout(async function(){
    try{
      if(dhDayClosed()) return;
      if(!allPlanStepsDone()) return;
      var rq2=await dhDayRequirements();
      var tv=dhTourState(rq2);
      if(tv===1) return;   /* kapanış turu sürüyor: öğrencinin üstüne balon açma */
      if(tv===2){ window.dhCoachSay("Kapanış turunu tamamladın 💪 Şimdi günü gönül rahatlığıyla kapatabiliriz.","praise",null,{dayClose:true}); return; }
      window.dhCoachSay(rq2.ok
        ? "Bugünün planı tamam 🎉 Karne de tam — günü kapatalım mı? Hataların dersini çıkarıp interaktif çalışabilirsin."
        : "Plan adımları tamam ama karnede eksik var: "+rq2.items.filter(function(i){return !i.ok;}).map(function(i){return (i.need-i.got)+" "+i.label.toLowerCase();}).join(" + ")+". Kapanış turuna çıkalım mı? 🌙",
        rq2.ok?"praise":"tip",null,{dayClose:true});
    }catch(e){}
  }, 2800);

  (async function genericTip(){
    try{
      /* 🌙 gün kapatıldıysa: periyodik mesaj tamamen susar
         (plan bittiyse buildStatusMessage zaten nag yerine Günü Kapat teklifi döndürür) */
      try{ if(dhDayClosed()) return; }catch(e){}
      /* sohbet / öğretmen / derste kullanıcı meşgul: genel hatırlatma araya girmesin */
      try{ if(/^(chat[a-z]*|teacher\d*|ders|basla|seviye-testi)\.html$/i.test((location.pathname.split("/").pop()||""))) return; }catch(e){}
      /* balonda ŞU AN görünen bir mesaj varsa üstüne yazma (örn. az önceki
         değerlendirme/yazım mesajını ezmesin) */
      /* son 15 sn içinde koç bir şey söylediyse genel mesajla ÜSTÜNE YAZMA
         (.show sınıfı animasyon gecikmeli eklendiğinden tek başına güvenilmez) */
      if(Date.now()-__dhLastSayAt<15000) return;
      try{ var __b=document.querySelector(".dh-coach"); if(__b&&__b.classList.contains("show")) return; }catch(e){}
      var lastT=+localStorage.getItem("dh-coach-last-generic-tip")||0;
      if(Date.now()-lastT<20*60000) return;   // 20 dakikada bir en fazla — "koç her yerde olmalı" isteği gereği sıklaştırıldı
      var s=await buildStatusMessage();
      /* durum hesabı beklenirken koç başka bir şey söylediyse ÜSTÜNE YAZMA
         (koruma await ÖNCESİNDEydi — yarışta geç kalan mesaj taze mesajı eziyordu) */
      if(Date.now()-__dhLastSayAt<15000) return;
      if(s.msg){ dhCoachSay(s.msg, s.kind, null, {dayClose:!!s.dayClose, reopen:!!s.reopen, actionHref:s.actionHref, actionLabel:s.actionLabel}); localStorage.setItem("dh-coach-last-generic-tip", String(Date.now())); }
    }catch(e){}
  })();
})();
