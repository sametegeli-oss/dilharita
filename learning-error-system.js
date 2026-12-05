/* learning-error-system.js
   Kullanıcının yanlışlarından öğrenen ortak hata defteri.
   Practice, Video Practice, sohbet/teacher gibi tüm ekranlar buraya hata kaydedebilir.
*/
(function(){
"use strict";
const DB_NAME="sentence-learning-system";
const DB_VER=1;
const ERROR_STORE="errors";
const FALLBACK_KEY="learning-errors-v1";
const TOMBSTONE_KEY="dh-error-tombstones-v1";

/* Silinen hata kaydı doğrudan yok edilirse başka cihazdaki/buluttaki eski
   kopya sonraki birleşimde yeniden eklenir. Kimlik ve cümle anahtarı için
   zaman damgalı mezar taşı tutuyoruz; daha sonra gerçekten yapılmış YENİ
   bir hata daha yeni updatedAt taşıdığı için yeniden kaydedilebilir. */
function tombRead(){
  try{ var x=JSON.parse(localStorage.getItem(TOMBSTONE_KEY)||"{}");return x&&typeof x==="object"?x:{}; }
  catch(e){ return {}; }
}
function tombSave(t){
  t=t||{};t.ids=t.ids||{};t.keys=t.keys||{};
  var cut=Date.now()-180*86400000,k;
  for(k in t.ids)if((+t.ids[k]||0)<cut)delete t.ids[k];
  for(k in t.keys)if((+t.keys[k]||0)<cut)delete t.keys[k];
  try{localStorage.setItem(TOMBSTONE_KEY,JSON.stringify(t));}catch(e){}
}
function recTime(r){var n=Date.parse(r&&r.updatedAt||r&&r.createdAt||"");return isFinite(n)?n:0;}
function isTombstoned(r,t){
  if(!r)return true;t=t||tombRead();var tm=Math.max(+t.allBefore||0,+((t.ids||{})[r.id]||0),+((t.keys||{})[duplicateKey(r)]||0));
  return !!tm&&recTime(r)<=tm;
}

/* ── YAZMADAN ÖNCE ELEME: zamir/kısaltma farkından ibaret "sahte hatalar"ın
   hata defterine hiç yazılmasını engelleyen güvenlik katmanı. */
const _CONTRACTIONS={"isn't":["is","not"],"aren't":["are","not"],"wasn't":["was","not"],"weren't":["were","not"],
  "don't":["do","not"],"doesn't":["does","not"],"didn't":["did","not"],"can't":["can","not"],"won't":["will","not"],
  "i'm":["i","am"],"you're":["you","are"],"he's":["he","is"],"she's":["she","is"],"it's":["it","is"],
  "we're":["we","are"],"they're":["they","are"],"i've":["i","have"],"i'll":["i","will"],"i'd":["i","would"]};
function _tokenize(s){ return (String(s||"").match(/[A-Za-z']+(?:-[A-Za-z']+)*|\d+/g) || []); }
function _norm(w){ return w.toLowerCase().replace(/[\u2019\u2018]/g,"'").replace(/[.,!?;:"()]/g,"").trim(); }
function _normSeq(text){ var out=[]; _tokenize(text).forEach(function(raw){ var n=_norm(raw); if(_CONTRACTIONS[n]) _CONTRACTIONS[n].forEach(function(x){out.push(x);}); else out.push(n); }); return out; }
const _PRONOUN_GROUPS=[["he","she","it"],["him","her","it"],["his","her","its"]];
function isFalsePositive(target, answer){
  if(!target || !answer) return false;
  var a=_normSeq(answer), b=_normSeq(target);
  if(a.length!==b.length) return false;
  for(var i=0;i<a.length;i++){
    if(a[i]===b[i]) continue;
    var grp=_PRONOUN_GROUPS.find(function(g){ return g.indexOf(a[i])>=0 && g.indexOf(b[i])>=0; });
    if(!grp) return false;
  }
  return true;
}

function uid(){
  return "err_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,8);
}
function nowISO(){ return new Date().toISOString(); }
function clean(s){ return String(s||"").replace(/\s+/g," ").trim(); }
function cleanAnswer(s){
  var t=clean(s);
  /* Birlesme/AI hatasi ayni cumleyi yuzlerce kez eklemisse hata defterini
     kirletme. Normal bir ogrenci cevabi icin 600 karakter fazlasiyla yeterli. */
  return t.length>600 ? t.slice(0,600) : t;
}
function esc(s){return String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}
function normEN(s){
  return String(s||"")
    .toLowerCase()
    .replace(/[’]/g,"'")
    .replace(/[^a-z0-9'\s]/g," ")
    .replace(/\s+/g," ")
    .trim();
}
function words(s){ return normEN(s).split(/\s+/).filter(Boolean); }

function openDB(){
  return new Promise((res,rej)=>{
    if(!("indexedDB" in window)) return rej(new Error("IndexedDB yok"));
    const r=indexedDB.open(DB_NAME,DB_VER);
    r.onupgradeneeded=()=>{
      const db=r.result;
      if(!db.objectStoreNames.contains(ERROR_STORE)){
        const st=db.createObjectStore(ERROR_STORE,{keyPath:"id"});
        st.createIndex("createdAt","createdAt");
        st.createIndex("sentenceId","sentenceId");
        st.createIndex("module","module");
        st.createIndex("primaryType","primaryType");
        st.createIndex("source","source");
      }
    };
    r.onsuccess=()=>res(r.result);
    r.onerror=()=>rej(r.error);
  });
}
async function idbAdd(record){
  const db=await openDB();
  return await new Promise((res,rej)=>{
    const tx=db.transaction(ERROR_STORE,"readwrite");
    tx.objectStore(ERROR_STORE).put(record);
    tx.oncomplete=()=>res(true);
    tx.onerror=()=>rej(tx.error);
  });
}
async function idbAll(){
  const db=await openDB();
  return await new Promise((res,rej)=>{
    const rq=db.transaction(ERROR_STORE,"readonly").objectStore(ERROR_STORE).getAll();
    rq.onsuccess=()=>res(rq.result||[]);
    rq.onerror=()=>rej(rq.error);
  });
}
async function idbClear(){
  const db=await openDB();
  return await new Promise((res,rej)=>{
    const rq=db.transaction(ERROR_STORE,"readwrite").objectStore(ERROR_STORE).clear();
    rq.onsuccess=()=>res(true);
    rq.onerror=()=>rej(rq.error);
  });
}
function fbAll(){
  try{return JSON.parse(localStorage.getItem(FALLBACK_KEY)||"[]")}catch{return []}
}
function fbSave(arr){ try{localStorage.setItem(FALLBACK_KEY,JSON.stringify(arr));return true}catch{return false} }

const __COMMON_EN=new Set(("a an the is am are was were be been has have had do does did done he she it we they you i "
  +"in on at of to for and or not no so if as by my his her its our your their this that these those will would can could may might").split(" "));
function __lev1(a,b){
  if(a===b) return true;
  var la=a.length, lb=b.length;
  if(Math.abs(la-lb)>1) return false;
  var i=0,j=0,edits=0;
  while(i<la&&j<lb){
    if(a[i]===b[j]){i++;j++;continue;}
    if(++edits>1) return false;
    if(la>lb) i++; else if(lb>la) j++; else {i++;j++;}
  }
  return edits+(la-i)+(lb-j)<=1;
}
/* "was→wad" gibi TEK HARFLİK yazım sürçmesi: tespit edilir ama DEFTERE İŞLENMEZ.
   Koşul: yalnız 1 kelime farklı + aradaki fark 1 harf + yazılan kelime gerçek bir
   sık kelime DEĞİL (was→has gerçek karıştırmadır, kaydedilir). */
function isTypoOnly(target, answer){
  try{
    var T=String(target||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ").trim().split(/\s+/);
    var A=String(answer||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ").trim().split(/\s+/);
    if(!T.length||T.length!==A.length) return false;
    var diff=[];
    for(var i=0;i<T.length;i++) if(T[i]!==A[i]) diff.push(i);
    if(diff.length!==1) return false;
    var t=T[diff[0]], a=A[diff[0]];
    if(t.length<3||a.length<2) return false;
    if(__COMMON_EN.has(a)) return false;
    return __lev1(t,a);
  }catch(e){ return false; }
}
function eqNorm(t){
  t=String(t||"").toLowerCase().replace(/[\u2019\u2018]/g,"'");
  var C={"don't":"do not","doesn't":"does not","didn't":"did not","isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","can't":"can not","cannot":"can not","couldn't":"could not","won't":"will not","wouldn't":"would not","shouldn't":"should not","mustn't":"must not","haven't":"have not","hasn't":"has not","hadn't":"had not","i'm":"i am","you're":"you are","we're":"we are","they're":"they are","he's":"he is","she's":"she is","it's":"it is","that's":"that is","there's":"there is","let's":"let us"};
  t=t.replace(/\b[a-z']+\b/g,function(w){ return C[w]||w; });
  t=t.replace(/\b(he|she|it|him|her|his|hers|its)\b/g,"o3");
  return t.replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
}
async function add(record){
  if(isFalsePositive(record&&record.target, record&&record.answer)) return null;
  /* eşdeğer yazımlar (didn't=did not, he=she=it, him=her=it) HATA DEĞİLDİR */
  if(record&&record.answer&&eqNorm(record.target)===eqNorm(record.answer)) return null;
  if(isTypoOnly(record&&record.target, record&&record.answer)) return null;   // yazım sürçmesi: hata değil
  record.id=record.id||uid();
  record.createdAt=record.createdAt||nowISO();
  record.updatedAt=nowISO();
  record.target=clean(record.target);
  record.answer=cleanAnswer(record.answer);
  record.sentenceTR=clean(record.sentenceTR);
  record.module=clean(record.module);
  record.level=clean(record.level);
  record.grammar=clean(record.grammar || record.grammarStructure || record.pattern);
  record.source=record.source||"practice";
  record.score=Number(record.score||0);
  record.grade=record.grade||"hard";
  record.types=Array.isArray(record.types)&&record.types.length?record.types:detectTypes(record);
  record.primaryType=record.types[0]||"general";
  record.reviewPriority=priority(record);
  /* TEKİLLEŞTİRME: aynı hedef cümle defterde varsa yeni kayıt AÇMA —
     mevcut kaydı güncelle (son yanlış cevap, tür birleşimi, sayaç+öncelik artar). */
  try{
    var __nt=String(record.target||"").toLowerCase().replace(/[^a-z0-9']+/g," ").trim();
    if(__nt){
      var __arr=await allFull();
      var __dup=__arr.find(function(r){ return String(r.target||"").toLowerCase().replace(/[^a-z0-9']+/g," ").trim()===__nt; });
      if(__dup){
        __dup.answer=cleanAnswer(record.answer||__dup.answer);
        __dup.sentenceTR=__dup.sentenceTR||record.sentenceTR;
        __dup.updatedAt=nowISO();
        __dup.count=(__dup.count||1)+1;
        if(__dup.srsOnly)__dup.srsOnly=false;               /* artık gerçek bir hata */
        if(record.source==="youtube")__dup.source="youtube";
        __dup.types=Array.from(new Set((__dup.types||[]).concat(record.types||[])));
        __dup.primaryType=__dup.types[0]||__dup.primaryType||"general";
        __dup.reviewPriority=priority(record);
        try{ await idbAdd(__dup); }catch(e){ const a2=fbAll().filter(function(r){return r.id!==__dup.id;}); a2.unshift(__dup); fbSave(a2.slice(0,2000)); }
        window.dispatchEvent(new CustomEvent("learning-error-added",{detail:__dup}));
        return __dup;
      }
    }
  }catch(e){}
  try{ await idbAdd(record); }
  catch(e){ const arr=fbAll(); arr.unshift(record); fbSave(arr.slice(0,2000)); }
  window.dispatchEvent(new CustomEvent("learning-error-added",{detail:record}));
  return record;
}
function duplicateKey(r){
  /* Ayn? c?mlenin farkl? id/kaynak/cevapla yeniden kaydedilmesi yeni kay?t de?ildir. */
  return eqNorm((r&&r.target)||(r&&r.sentenceEN)||"");
}
function uniqueRecords(arr){
  var keep=[], byKey={};
  (arr||[]).slice().sort((a,b)=>String(b.updatedAt||b.createdAt||"").localeCompare(String(a.updatedAt||a.createdAt||""))).forEach(function(r){
    var k=duplicateKey(r);
    if(!k){ keep.push(r); return; }
    if(!byKey[k]){ byKey[k]=r; keep.push(r); return; }
    var dst=byKey[k];
    dst.count=Math.max(Number(dst.count||1),1)+Math.max(Number(r.count||1),1);
    dst.types=Array.from(new Set((dst.types||[]).concat(r.types||[])));
    if(!dst.sentenceTR)dst.sentenceTR=r.sentenceTR||"";
  });
  return keep;
}
/* allFull: YouTube SRS'inde tutulan ama hiç hata yapılmamış (srsOnly)
   cümleler dahil TÜM kayıtlar. all(): yalnızca gerçek hatalar — hata
   sayaçlarını kullanan eski ekranlar etkilenmesin diye. */
async function allFull(){
  let arr=[];
  try{arr=await idbAll();}catch{arr=fbAll();}
  var tomb=tombRead();
  return uniqueRecords(arr.filter(function(r){return !isTombstoned(r,tomb);}));
}
async function all(){
  return (await allFull()).filter(function(r){return !(r&&r.srsOnly);});
}
async function deleteMany(ids){
  var idSet={}; (ids||[]).forEach(function(id){ idSet[id]=1; });
  if(!Object.keys(idSet).length) return 0;
  var now=Date.now(),tomb=tombRead();tomb.ids=tomb.ids||{};tomb.keys=tomb.keys||{};
  Object.keys(idSet).forEach(function(id){tomb.ids[id]=Math.max(+tomb.ids[id]||0,now);});
  try{
    var before=[];try{before=await idbAll();}catch(e){before=fbAll();}
    before.forEach(function(r){if(r&&idSet[r.id]){var k=duplicateKey(r);if(k)tomb.keys[k]=Math.max(+tomb.keys[k]||0,now);}});
  }catch(e){}
  tombSave(tomb);
  var n=0;
  try{
    var db=await openDB();
    await new Promise(function(res){
      var tx=db.transaction(ERROR_STORE,"readwrite"), st=tx.objectStore(ERROR_STORE);
      Object.keys(idSet).forEach(function(id){ try{ st.delete(id); n++; }catch(e){} });
      tx.oncomplete=res; tx.onerror=res;
    });
  }catch(e){}
  try{ var arr=fbAll(); var kept=arr.filter(function(r){ return !idSet[r.id]; }); fbSave(kept); }catch(e){}
  window.dispatchEvent(new CustomEvent("learning-errors-deleted",{detail:{ids:Object.keys(idSet),at:now}}));
  return n;
}
async function clearAll(){
  var tomb=tombRead(),now=Date.now();tomb.allBefore=Math.max(+tomb.allBefore||0,now);tombSave(tomb);
  try{await idbClear();}catch{}
  fbSave([]);
  window.dispatchEvent(new CustomEvent("learning-errors-cleared"));
}
function priority(r){
  const score=Number(r.score||0);
  if(r.grade==="hard" || score<55) return "high";
  if(r.grade==="good" || score<80) return "medium";
  return "low";
}
function detectTypes(r){
  /* ÖNCE gerçek hizalama analizi (sentence-analyzer). Cümlenin metadata'sına
     (grammar alanı) körlemesine güvenmek yerine, öğrencinin GERÇEKTE yaptığı farkı
     analiz eder. Analyzer yoksa eski sezgisel yönteme düşer. */
  if(typeof window!=="undefined" && window.SentenceAnalyzer && r.target && r.answer){
    try{
      var a = window.SentenceAnalyzer.analyze(r.target, r.answer);
      var MAP = {
        TENSE_ERROR:"tense", AUXILIARY_ERROR:"auxiliary", WORD_ORDER_ERROR:"word-order",
        MISSING_WORD:"missing-word", EXTRA_WORD:"extra-word", WORD_CHOICE_ERROR:"word-choice"
      };
      var out=[];
      (a.types||[]).forEach(function(tp){ if(MAP[tp] && out.indexOf(MAP[tp])<0) out.push(MAP[tp]); });
      // yalnızca yazım sürçmesi ise ayrı etiket (öğrenme verisini kirletmesin)
      if(a.verdict==="typo-only") return ["typo"];
      if(a.verdict==="correct") return [];
      // ses/telaffuz bağlamı
      if(r.source==="video" || r.mode==="voice") out.push("pronunciation");
      // analyzer belirsizse (eşanlamlı olabilir) ve başka etiket yoksa, genel doğruluk
      if(!out.length && Number(r.score||0)<80) out.push(a.verdict==="uncertain"?"word-choice":"sentence-accuracy");
      return out.filter(function(v,i,aa){ return aa.indexOf(v)===i; });
    }catch(e){ /* analyzer patlarsa aşağıdaki eski yönteme düş */ }
  }

  // --- ESKİ SEZGİSEL YÖNTEM (analyzer yoksa yedek) ---
  const target=words(r.target);
  const answer=words(r.answer);
  const parts=Array.isArray(r.diffParts)?r.diffParts:[];
  const missing=parts.filter(p=>p.type==="missing").map(p=>normEN(p.word)).filter(Boolean);
  const extra=parts.filter(p=>p.type==="extra").map(p=>normEN(p.word)).filter(Boolean);
  const types=[];
  const grammar=normEN(r.grammar+" "+r.module+" "+r.pattern+" "+r.topic);
  const aux=["am","is","are","was","were","do","does","did","have","has","had","will","would","can","could","should","must"];
  const articles=["a","an","the"];
  const pronouns=["i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","their","our"];
  if(missing.length) types.push("missing-word");
  if(extra.length) types.push("extra-word");
  if(missing.some(w=>aux.includes(w))) types.unshift("auxiliary-missing");
  if(extra.some(w=>aux.includes(w))) types.unshift("auxiliary-extra");
  if(missing.some(w=>articles.includes(w)) || extra.some(w=>articles.includes(w))) types.unshift("article");
  if(missing.some(w=>pronouns.includes(w)) || extra.some(w=>pronouns.includes(w))) types.unshift("pronoun");
  if(/past simple|did|was|were/.test(grammar)) types.push("past-simple");
  if(/present continuous|am is are|ing/.test(grammar)) types.push("present-continuous");
  if(/question|questions|\?/.test(grammar+" "+r.target)) types.push("question-order");
  if(r.source==="video" || r.mode==="voice") types.push("pronunciation");
  if(!types.length && Number(r.score||0)<80) types.push("sentence-accuracy");
  return [...new Set(types)];
}
function makePracticeRecord({sentence,answer,grade,score,layer,diff}){
  const s=sentence||{};
  const parts=(diff&&Array.isArray(diff.parts)?diff.parts:[]).map(p=>({type:p.type,word:p.word,heard:p.heard||""}));
  return {
    source:"practice",
    mode:layer||"",
    sentenceId:s.id||"",
    target:s.en||s.SentenceEN||"",
    answer:answer||"",
    sentenceTR:s.tr||s.SentenceTR||"",
    level:s.level||s.Level||"",
    module:s.module||s.Module||"",
    grammar:s.grammarStructure||s.GrammarStructure||s.pattern||s.Pattern||"",
    topic:s.topic||s.Topic||"",
    score:score||Math.round(((diff&&diff.ratio)||0)*100),
    grade:grade||"hard",
    diffParts:parts,
    commonMistake:s.commonMistake||"",
    aiExplain:s.aiExplain||""
  };
}
function makeVideoRecord({sentence,heard,grade,score,diff,mode,source}){
  const s=sentence||{};
  const parts=(diff&&Array.isArray(diff.parts)?diff.parts:[]).map(p=>({type:p.type,word:p.word,heard:p.heard||""}));
  return {
    source:source==="youtube"?"youtube":"video",
    mode:mode||"voice",
    sentenceId:s.id||"",
    target:s.en||s.SentenceEN||"",
    answer:heard||"",
    sentenceTR:s.tr||s.SentenceTR||"",
    level:s.level||s.Level||"",
    module:s.module||s.Module||"",
    grammar:s.grammarStructure||s.GrammarStructure||s.pattern||s.Pattern||"",
    topic:s.topic||s.Topic||"",
    score:score||0,
    grade:grade||"hard",
    diffParts:parts
  };
}
async function logFromPractice(payload){
  try{
    const rec=makePracticeRecord(payload||{});
    if(rec.grade==="easy" && rec.score>=90) return null;
    return await add(rec);
  }catch(e){console.warn("Hata defteri kaydı yazılamadı:",e);return null;}
}
async function logFromVideo(payload){
  try{
    const rec=makeVideoRecord(payload||{});
    if(rec.grade==="easy" && rec.score>=90) return null;
    return await add(rec);
  }catch(e){console.warn("Video hata defteri kaydı yazılamadı:",e);return null;}
}
function summarize(records){
  const arr=records||[];
  const byType={}, byModule={}, bySentence={};
  for(const r of arr){
    (r.types||[r.primaryType||"general"]).forEach(t=>byType[t]=(byType[t]||0)+1);
    const m=r.module||"Modül yok"; byModule[m]=(byModule[m]||0)+1;
    const sid=r.sentenceId||r.target||r.id; bySentence[sid]=(bySentence[sid]||0)+1;
  }
  const top=(obj)=>Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,10);
  return {total:arr.length, high:arr.filter(r=>r.reviewPriority==="high").length, byType:top(byType), byModule:top(byModule), repeated:top(bySentence).filter(x=>x[1]>1)};
}

// Senkron için: gelen kayıtları mevcutlarla birleştir (aynı id varsa atla).
// Buluttan gelen hata kayıtlarını yerel IndexedDB'ye ekler, kopya oluşturmaz.
async function bulkMerge(records){
  if(!Array.isArray(records) || !records.length) return 0;
  /* 5 Aralık: yeni gelen kayıtta doğru ile cevap yalnız noktalama / büyük harf (ve eşdeğer yazım) farkındaysa hata değildir */
  records=records.filter(function(r){ if(!r) return false; var t=r.target||r.sentenceEN, a=r.answer; return !(t&&a&&!r.updatedAt&&eqNorm(t)===eqNorm(a)); });
  if(!records.length) return 0;
  let existing=[];
  try{ existing=await idbAll(); }catch(e){ existing=fbAll(); }
  /* Aynı kayıt (id veya cümle) iki tarafta da varsa DAHA YENİ updatedAt
     kazanır. Eskiden mevcut kayıt hiç güncellenmediği için SRS tarihleri
     (sonraki tekrar) cihazlar arasında taşınmıyordu. */
  const byId=new Map(), byKey=new Map();
  existing.forEach(function(r){ if(!r) return; if(r.id) byId.set(r.id,r); var k=duplicateKey(r); if(k&&(!byKey.has(k)||recTime(r)>recTime(byKey.get(k)))) byKey.set(k,r); });
  let added=0, updated=0;
  const tomb=tombRead();
  for(const rec of records){
    if(!rec || !rec.id) continue;
    if(isTombstoned(rec,tomb)) continue;
    var dk=duplicateKey(rec), old=byId.get(rec.id)||(dk&&byKey.get(dk));
    if(old){
      if(recTime(rec)<=recTime(old)) continue;
      var merged=Object.assign({},old,rec,{id:old.id});
      if(old.history||rec.history) merged.history=mergeHistory(old.history,rec.history);
      merged.count=Math.max(Number(old.count||1),Number(rec.count||1));
      if(old.srsOnly===false||rec.srsOnly===false) merged.srsOnly=false;
      try{ await idbAdd(merged); }
      catch(e){ const arr=fbAll().filter(function(r){return r.id!==merged.id;}); arr.unshift(merged); fbSave(arr.slice(0,2000)); }
      byId.set(merged.id,merged); if(dk)byKey.set(dk,merged); updated++;
      continue;
    }
    try{ await idbAdd(rec); }
    catch(e){ const arr=fbAll(); arr.unshift(rec); fbSave(arr.slice(0,2000)); }
    byId.set(rec.id,rec); if(dk)byKey.set(dk,rec); added++;
  }
  if(added||updated) window.dispatchEvent(new CustomEvent("learning-errors-merged",{detail:{added,updated}}));
  return added+updated;
}
const DAY_MS = 86400000;
function srsDefault(){ return { rep:0, interval:0, ef:2.5, last:0, due:0 }; }
// Bu fonksiyon practice.html/tekrar.html'deki SM-2 zamanlamasının BİREBİR aynısı —
// tüm site genelinde tutarlı bir aralıklı tekrar (SRS) ritmi sağlamak için.
function srsGrade(prev, grade){
  if (typeof window !== "undefined" && window.DHFSRS) return window.DHFSRS.notla(prev, grade);
  const n = Object.assign(srsDefault(), prev||{});
  const now = Date.now();
  if (grade === "hard"){
    n.rep = 0; n.interval = 0; n.ef = Math.max(1.3, n.ef - 0.2);
  } else {
    const q = grade === "easy" ? 5 : 4;
    n.ef = Math.max(1.3, n.ef + (0.1 - (5-q) * (0.08 + (5-q) * 0.02)));
    n.rep += 1;
    if (n.rep === 1)      n.interval = grade === "easy" ? 3 : 1;
    else if (n.rep === 2) n.interval = grade === "easy" ? 7 : 4;
    else                  n.interval = Math.round(n.interval * n.ef * (grade === "easy" ? 1.3 : 1));
  }
  n.last = now;
  n.due  = now + n.interval * DAY_MS;
  return n;
}

// 🆕 Bir hata kaydı gerçekten "çalışıldı" sayıldığında (akıllı tekrarda doğru
// cevaplandığında) skorunu/önceliğini VE bir sonraki gözden geçirme tarihini
// (SRS) kalıcı olarak günceller. "hard" (Tekrar) → hemen tekrar due; "easy"/"good"
// (Bildim) → SM-2 ladder'ına göre günler sonrasına ertelenir. Bu olmadan aynı
// kayıt her boot()'ta hep aynı filtreye takılıp sonsuza dek tekrar listesine düşüyordu.
async function markReviewed(id, opts){
  opts = opts || {};
  const grade = opts.grade || "easy";
  const boostScore = grade === "hard" ? null : Number(opts.score != null ? opts.score : 90);
  function applyPatch(rec){
    /* Hata defterindeki "Bildim" varsayılan olarak easy gelir; FSRS'te Kolay çok uzun
       aralık verir (4→37→358 gün). Düzeltilmiş hata için "İyi" sayılır. */
    rec.srs = srsGrade(rec.srs, grade === "easy" && !opts.gercekKolay ? "good" : grade);
    if (boostScore != null) rec.score = Math.max(Number(rec.score||0), boostScore);
    rec.grade = grade;
    rec.reviewPriority = priority(rec);
    rec.lastReviewedAt = nowISO();
    rec.reviewCount = Number(rec.reviewCount||0) + (grade !== "hard" ? 1 : 0);
    rec.dueAt = rec.srs.due; // buildQueue'nun düz alan olarak kolayca okuyabilmesi için
    rec.updatedAt = nowISO(); // bulut birleştirmesinde yeni SRS durumu kazansın
    if (rec.source === "youtube") rec.history = mergeHistory(rec.history, [{ at: Date.now(), score: rec.score, grade: grade, kind: "akilli-tekrar" }]);
    return rec;
  }
  let rec = null;
  try{
    const arr = await idbAll();
    const idx = arr.findIndex(r=>r&&r.id===id);
    if(idx<0) return null;
    rec = applyPatch(arr[idx]);
    await idbAdd(rec); // put => aynı id'yi (aynı kaydı) günceller, kopya oluşturmaz
  }catch(e){
    const arr = fbAll();
    const idx = arr.findIndex(r=>r&&r.id===id);
    if(idx<0) return null;
    rec = applyPatch(arr[idx]);
    arr[idx] = rec;
    fbSave(arr);
  }
  window.dispatchEvent(new CustomEvent("learning-error-updated",{detail:rec}));
  return rec;
}
/* ── YOUTUBE SRS ────────────────────────────────────────────────
   YouTube stüdyosundaki her notlama (Gemini pekiştirme sonucu, dikte,
   shadowing, zor/öğrendim işareti) aynı SM-2 zamanlamasıyla bu ortak
   sisteme yazılır; kaynak "youtube" olur. Hata yapılmamış cümleler
   srsOnly:true taşır: tekrar takviminde vardır, hata sayaçlarında yoktur. */
function mergeHistory(a,b){
  var m={};
  [].concat(Array.isArray(a)?a:[],Array.isArray(b)?b:[]).forEach(function(h){ if(h&&h.at) m[h.at+"|"+(h.kind||"")]=h; });
  return Object.keys(m).map(function(k){return m[k];}).sort(function(x,y){return x.at-y.at;}).slice(-40);
}
async function youtubeGrade(entries){
  entries=(Array.isArray(entries)?entries:[entries]).filter(function(e){ return e&&clean(e.en); });
  if(!entries.length) return [];
  let arr=[];
  try{ arr=await idbAll(); }catch(e){ arr=fbAll(); }
  const tomb=tombRead(), byKey={};
  arr.forEach(function(r){ if(!r||isTombstoned(r,tomb)) return; var k=duplicateKey(r); if(k&&(!byKey[k]||recTime(r)>recTime(byKey[k]))) byKey[k]=r; });
  const out=[], now=Date.now();
  for(const e of entries){
    const grade=(e.grade==="easy"||e.grade==="good")?e.grade:"hard";
    const rawScore=e.score!=null&&e.score!==""?Number(e.score):(grade==="easy"?95:grade==="good"?75:30);
    const score=Math.max(0,Math.min(100,Math.round(isFinite(rawScore)?rawScore:0)));
    const target=clean(e.en), k=eqNorm(target);
    if(e.srs&&byKey[k]&&byKey[k].srs&&byKey[k].srs.last) continue;   /* taşıma: mevcut SRS'i ezme */
    const answer=cleanAnswer(e.answer||"");
    const fakeError=!!answer&&(isFalsePositive(target,answer)||eqNorm(answer)===k||isTypoOnly(target,answer));
    const isErr=grade==="hard"&&!e.srs&&!fakeError;
    let rec=byKey[k];
    if(!rec) rec={id:uid(),createdAt:nowISO(),source:"youtube",srsOnly:true,count:0,answer:"",types:[]};
    else rec=Object.assign({},rec);
    if(!rec.source||rec.source==="video"||rec.source==="youtube") rec.source="youtube";
    rec.mode=e.kind||rec.mode||"youtube";
    rec.target=target;
    rec.sentenceTR=clean(e.tr)||rec.sentenceTR||"";
    rec.level=clean(e.level)||rec.level||"";
    rec.videoId=String(e.videoId||rec.videoId||"");
    rec.videoTitle=clean(e.videoTitle)||rec.videoTitle||"";
    rec.module=rec.videoTitle||rec.module||"";
    rec.sentenceKey=String(e.sentenceKey||rec.sentenceKey||"");
    if(e.startSeconds!=null) rec.startSeconds=Number(e.startSeconds)||0;
    if(rec.videoId) rec.sentenceId=rec.videoId+":"+rec.sentenceKey;
    rec.srs=e.srs?Object.assign(srsDefault(),e.srs):srsGrade(rec.srs,grade);
    rec.dueAt=rec.srs.due;
    rec.score=score; rec.grade=grade;
    if(isErr){ rec.srsOnly=false; rec.count=Number(rec.count||0)+1; }
    if(answer&&!fakeError&&grade==="hard") rec.answer=answer;
    if(Array.isArray(e.mistakes)) rec.mistakes=e.mistakes.map(clean).filter(Boolean).slice(0,8);
    if(e.weakPoint!=null) rec.weakPoint=clean(e.weakPoint);
    if(e.note!=null) rec.note=clean(e.note);
    if(isErr){
      var t=rec.answer?detectTypes({target:rec.target,answer:rec.answer,score:score,source:"youtube",diffParts:[]}):[];
      rec.types=Array.from(new Set((rec.types||[]).concat(t.length?t:["sentence-accuracy"])));
    }
    rec.types=Array.isArray(rec.types)?rec.types:[];
    rec.primaryType=rec.types[0]||"general";
    rec.history=mergeHistory(rec.history,[{at:Number(e.at)||now,score:score,grade:grade,kind:e.kind||"youtube"}]);
    rec.lastReviewedAt=nowISO();
    rec.reviewCount=Number(rec.reviewCount||0)+(e.srs?0:1);
    rec.reviewPriority=priority(rec);
    rec.updatedAt=nowISO();
    try{ await idbAdd(rec); }
    catch(err){ const a2=fbAll().filter(function(r){return r.id!==rec.id;}); a2.unshift(rec); fbSave(a2.slice(0,2000)); }
    byKey[k]=rec; out.push(rec);
  }
  window.dispatchEvent(new CustomEvent("learning-error-updated",{detail:{youtube:true,count:out.length}}));
  return out;
}
async function youtubeRecords(){
  return (await allFull()).filter(function(r){ return r&&r.source==="youtube"; });
}
/* TEK SEFERLİK: YouTube stüdyosu ve YouTube pratikten eskiden "video"
   kaynağıyla yazılmış kayıtları "youtube" olarak etiketle. */
setTimeout(async function retagYoutubeOnce(){
  try{
    if(localStorage.getItem("dh-errdb-youtube-retag-v1")) return;
    let arr=[]; try{ arr=await idbAll(); }catch(e){ arr=fbAll(); }
    let n=0;
    for(const r of arr){
      if(!r||r.source!=="video") continue;
      var sid=String(r.sentenceId||"");
      if(/^yt:/.test(sid)||r.mode==="youtube-repeat"||/^[A-Za-z0-9_-]{11}:\d+$/.test(sid)){
        r.source="youtube"; if(!r.videoId) r.videoId=sid.replace(/^yt:/,"").split(":")[0];
        r.updatedAt=nowISO();
        try{ await idbAdd(r); }catch(e){ const a2=fbAll().map(function(x){return x.id===r.id?r:x;}); fbSave(a2); }
        n++;
      }
    }
    localStorage.setItem("dh-errdb-youtube-retag-v1","1");
    if(n) window.dispatchEvent(new CustomEvent("learning-errors-merged",{detail:{updated:n}}));
  }catch(e){}
}, 3000);
/* GEÇMİŞ TEMİZLİĞİ (tek sefer): aynı hedef cümlenin eski kopyalarını birleştir */
setTimeout(async function dedupeOnce(){
  try{
    if(localStorage.getItem("dh-errdb-deduped-v1")) return;
    var arr=await all(); var seen={}, kill=[];
    arr.slice().reverse().forEach(function(r){       // eskiden yeniye: İLK kayıt kalır
      var k=String(r.target||"").toLowerCase().replace(/[^a-z0-9']+/g," ").trim();
      if(!k) return;
      if(seen[k]){ seen[k].count=(seen[k].count||1)+1; kill.push(r.id); }
      else seen[k]=r;
    });
    if(kill.length && typeof deleteMany==="function") await deleteMany(kill);
    localStorage.setItem("dh-errdb-deduped-v1","1");
  }catch(e){}
}, 2500);
window.LearningErrorDB={ isTypoOnly:isTypoOnly, __isCommon:function(w){ return __COMMON_EN.has(String(w||"").toLowerCase()); }, eqNorm:eqNorm, duplicateKey:duplicateKey, uniqueRecords:uniqueRecords, add,all,allFull,deleteMany,clearAll,logFromPractice,logFromVideo,summarize,detectTypes,esc,bulkMerge,markReviewed,youtubeGrade,youtubeRecords,mergeHistory};
})();
