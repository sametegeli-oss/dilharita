/* youtube-egitim.js — Trancy esinli, Dil Harita'ya özgü aktif YouTube çalışma ekranı. */
(function(global){
"use strict";
var studyApi=null,study=null,record=null,videoId="",videoUrl="",player=null,playerVideoId="",playerReady=null,playerIsReady=false,pendingSeek=null,lastSeekAt=0,autoplayGuardTimer=null,ytApiReady=null,tick=null,active=-1,loopOn=false,loopIndex=-1,seekNonce=0,showEN=true,showTR=true,captionOn=true,muted=false,searchText="",saving=null,recognition=null,shadowTimer=null,studyMode="watch",autoPause=false,karaokeOn=true,autoPausedIndex=-1,selectedWord="",mediaRecorder=null,mediaStream=null,recordedChunks=[],recordedAudioUrl="",recordedAudioBlob=null,shadowStartedAt=0,shadowPlaybackAudio=null,shadowSyncTimer=null,shadowSyncOn=false,ownVoiceOn=false,ownVoiceRecords={},ownVoiceAudio=null,ownVoiceUrl="",ownVoiceKey="",ownVoiceLastTime=-1,guideVoiceOn=false,guideVoiceKey="",guideVoiceLastTime=-1,guideUtterance=null,guideLastStartedAt=0,guideLastStartedKey="",turkishVoiceOn=false,turkishVoiceKey="",turkishVoiceLastTime=-1,turkishUtterance=null,turkishLastStartedAt=0,turkishHoldIndex=-1,turkishPlayingIndex=-1,micAudioContext=null,micSource=null,micAnalyser=null,micMeterFrame=0,micMeterData=null,shadowSignalTimer=null,shadowEndTimer=null,shadowDurationTimer=null,shadowStopHandler=null,shadowTargetSeconds=0,ttsFallback=false,ttsClock=null,ttsCurrent=0,ttsDuration=0,ttsPlaying=false,ttsLastSegment=-1,ttsUtterance=null,jsPdfLoading=null,turkishFontReady=null,shadowOnePass=false;
var guideHoldIndex=-1,guidePlayingIndex=-1;
var sentenceYgWidget=null,sentenceYgLoading=false,sentenceYgPending="",sentenceYgTotal=0,sentenceYgIndex=0;
var alignDraft={index:-1,start:0,end:0,dirty:false,origStart:0,origEnd:0};
var splitDraft={index:-1,enPos:0,trPos:0,time:null},lastSplitUndo=null,lastMergeUndo=null,splitPreviewTimer=null;
var pendingTranscriptMeta=null;
var fullscreenHideTimer=null,pseudoFullscreen=false;
var fullscreenDrawerNode=null,fullscreenDrawerOrigin=null,fullscreenModalOrigins=[];
var requestedFullscreen=false,requestedLaunch=null,launchApplied=false;
try{var initialQuery=new URLSearchParams(location.search),rawSentence=initialQuery.get("sentence"),rawTime=initialQuery.get("t");requestedFullscreen=initialQuery.get("fullscreen")==="1";requestedLaunch={videoId:String(initialQuery.get("video")||""),sentenceKey:String(initialQuery.get("sentenceKey")||""),text:String(initialQuery.get("text")||""),index:rawSentence!==null&&rawSentence!==""?parseInt(rawSentence,10):null,time:rawTime!==null&&rawTime!==""?parseFloat(rawTime):null,loop:initialQuery.get("loop")==="1"}}catch(e){}
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function time(s){s=Math.max(0,Math.floor(+s||0));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function fmtEditTime(sec){sec=Math.max(0,+sec||0);var m=Math.floor(sec/60),s=Math.round((sec-m*60)*100)/100;if(s>=60){m+=1;s-=60}var sStr=(Math.round(s*100)%100===0)?String(Math.round(s)):s.toFixed(2).replace(/0$/,"");var whole=sStr.split(".")[0];if(whole.length<2)sStr="0"+sStr;return m+":"+sStr}
function parseEditTime(str){str=String(str||"").trim().replace(",",".");var m=str.match(/^(\d+):(\d+(?:\.\d+)?)$/);if(m)return(+m[1])*60+(+m[2]);var n=parseFloat(str);return isNaN(n)?0:n}
function endSyncBelow(x,oldEnd){
 if(!study)return;
 var idx=study.segments.indexOf(x),next=idx>=0?study.segments[idx+1]:null,nextStart=next?(+next.startSeconds||0):null;
 var newEnd=+x.endSeconds||0;
 if(nextStart!=null&&newEnd>nextStart){newEnd=nextStart;x.endSeconds=Math.round(newEnd*100)/100}
 if(Math.abs(newEnd-oldEnd)<0.005)return;
 var gaps=study.gapMarkers=Array.isArray(study.gapMarkers)?study.gapMarkers:[],gapIdx=-1;
 for(var i=0;i<gaps.length;i++){if(Math.abs(gaps[i].startSeconds-oldEnd)<0.15){gapIdx=i;break}}
 if(gapIdx>=0){
  if(newEnd>=gaps[gapIdx].endSeconds-0.05){gaps.splice(gapIdx,1)}
  else{gaps[gapIdx].startSeconds=Math.round(newEnd*100)/100}
  return;
 }
 if(nextStart!=null&&nextStart-newEnd>0.15){
  gaps.push({id:"gap"+Date.now()+Math.random().toString(36).slice(2,6),startSeconds:Math.round(newEnd*100)/100,endSeconds:Math.round(nextStart*100)/100});
  gaps.sort(function(a,b){return a.startSeconds-b.startSeconds});
 }
}
function ygNorm(v){return String(v||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim()}
function sentenceYgCandidates(v){var out=[],seen={},plain=ygNorm(v),parts=plain.split(" ").filter(Boolean),fillers=/^(hello|hi|hey|well|okay|ok|yes|no|so|please)$/;function add(a){var q=ygNorm(Array.isArray(a)?a.join(" "):a),n=q?q.split(" ").length:0;if(n<2||n>6||seen[q])return;seen[q]=1;out.push(q)}while(parts.length&&fillers.test(parts[0]))parts.shift();var modal=/^(can|could|would|will|should|may|might)$/,be=/^(is|are|am|was|were)$/,prep=/^(for|to|with|about|at|in|on|from|by|of)$/;if(parts.length){if(modal.test(parts[0]))add(parts.slice(0,parts[0]==="would"&&parts[2]==="mind"?4:3));else if(be.test(parts[0])){var e=3;for(var i=2;i<Math.min(parts.length,6);i++){e=i+1;if(prep.test(parts[i]))break}add(parts.slice(0,e))}else add(parts.slice(0,Math.min(5,parts.length)))}String(v||"").split(/[.!?;:]+/).forEach(function(raw){var w=ygNorm(raw).split(" ").filter(Boolean),i,end;if(w.length<2)return;while(w.length&&fillers.test(w[0]))w.shift();if(w[0]==="the"&&w.length>2&&(w[2]==="is"||w[2]==="are"))add(w.slice(0,3));for(i=1;i<w.length;i++)if(be.test(w[i])&&i<4){var after=w.slice(i+1);while(after.length&&after[0]==="not")after.shift();end=after.findIndex(function(x,j){return j>=3&&/^(even|but|because|although|while)$/.test(x)});add(after.slice(0,end<0?Math.min(5,after.length):end));break}for(i=1;i<w.length-2;i++)if(/^(that|which|who)$/.test(w[i])){var begin=i>1&&/^(a|an|the|my|your|our|their)$/.test(w[i-2])?i-2:i-1;end=i+3;while(end<w.length&&end-begin<6&&!/^(even|but|because|although|while)$/.test(w[end]))end++;add(w.slice(begin,end));break}if(w.length<=6)add(w)});return out.slice(0,6)}
function sentenceYgUrl(q){return"https://youglish.com/pronounce/"+encodeURIComponent(q||"")+"/english"}
function updateSentenceYgNav(){$("sentenceYouglishPosition").textContent=sentenceYgTotal?Math.max(1,sentenceYgIndex)+" / "+sentenceYgTotal:"0 / 0";$("sentenceYouglishPrevious").disabled=!sentenceYgWidget||sentenceYgIndex<=1;$("sentenceYouglishNext").disabled=!sentenceYgWidget||sentenceYgIndex>=sentenceYgTotal}
function moveSentenceYg(delta){if(!sentenceYgWidget)return;try{if(delta<0&&sentenceYgIndex>1)sentenceYgWidget.previous();else if(delta>0&&sentenceYgIndex<sentenceYgTotal)sentenceYgWidget.next()}catch(e){$("sentenceYouglishStatus").textContent="Diğer örneğe geçilemedi."}}
function createSentenceYgWidget(){sentenceYgLoading=false;if(sentenceYgWidget||!global.YG||!YG.Widget)return;try{sentenceYgWidget=new YG.Widget("sentenceYouglishWidget",{autoStart:0,components:220,restrictionMode:1,backgroundColor:"#071321",panelsBackgroundColor:"#0d2134",textColor:"#b9c9db",titleColor:"#eef5ff",captionColor:"#dce8f5",keywordColor:"#55e6d1",markerColor:"#ffca63",captionSize:28,events:{onFetchDone:function(e){sentenceYgTotal=+e.totalResult||0;sentenceYgIndex=sentenceYgTotal?1:0;updateSentenceYgNav();$("sentenceYouglishStatus").textContent=sentenceYgTotal?sentenceYgTotal+" gerçek kullanım bulundu.":"Bu kalıp için sonuç bulunamadı."},onVideoChange:function(e){sentenceYgIndex=Math.max(1,+e.trackNumber||1);updateSentenceYgNav()},onError:function(){$("sentenceYouglishStatus").textContent="YouGlish örneği oynatılamadı."}}});if(sentenceYgPending)searchSentenceYg(sentenceYgPending)}catch(e){$("sentenceYouglishStatus").textContent="YouGlish bileşeni başlatılamadı."}}
function loadSentenceYgApi(){if(global.YG){createSentenceYgWidget();return}if(sentenceYgLoading)return;sentenceYgLoading=true;var tag=document.createElement("script");tag.src="https://youglish.com/public/emb/widget.js";tag.async=true;tag.onerror=function(){sentenceYgLoading=false;$("sentenceYouglishStatus").textContent="Bileşen yüklenemedi; dış bağlantıyı kullanın."};document.head.appendChild(tag)}
global.onYouglishAPIReady=function(){createSentenceYgWidget()};
function searchSentenceYg(q){q=String(q||"").trim();if(!q)return;sentenceYgPending=q;sentenceYgTotal=0;sentenceYgIndex=0;updateSentenceYgNav();$("sentenceYouglishQuery").value=q;$("sentenceYouglishExternal").href=sentenceYgUrl(q);$("sentenceYouglishStatus").textContent="“"+q+"” gerçek konuşmalarda aranıyor…";if(sentenceYgWidget)try{sentenceYgWidget.fetch(q,"english")}catch(e){$("sentenceYouglishStatus").textContent="Arama başlatılamadı."}else loadSentenceYgApi()}
function openSentenceYg(){if(!study||active<0)return;try{player.pauseVideo()}catch(e){}var x=study.segments[active],items=sentenceYgCandidates(x.transcriptEN),box=$("sentenceYouglishChips"),q=items[0]||x.transcriptEN;$("sentenceYouglishTitle").textContent=x.transcriptEN;$("sentenceYouglishQuery").value=q;$("sentenceYouglishExternal").href=sentenceYgUrl(q);box.innerHTML=items.map(function(s){return'<button type="button" data-yg-query="'+esc(s)+'">'+esc(s)+'</button>'}).join("");Array.prototype.forEach.call(box.querySelectorAll("[data-yg-query]"),function(b){b.onclick=function(){Array.prototype.forEach.call(box.querySelectorAll("button"),function(n){n.classList.toggle("is-active",n===b)});searchSentenceYg(b.getAttribute("data-yg-query"))}});$("sentenceYouglishStatus").textContent="Bir kalıba dokun veya arama alanını düzenle.";$("sentenceYouglish").hidden=false}
function closeSentenceYg(){if(sentenceYgWidget&&typeof sentenceYgWidget.pause==="function")try{sentenceYgWidget.pause()}catch(e){}$("sentenceYouglish").hidden=true}
function cleanModuleId(v){return String(v||"").replace(/[^a-z0-9_-]+/gi,"-").replace(/^-+|-+$/g,"").slice(0,42)||"video"}
function moduleImageQuery(v){return ygNorm(v).split(" ").filter(function(w){return w.length>3&&!/^(this|that|with|from|have|your|what|when|where|would|could|should)$/.test(w)}).slice(0,6).join(" ")}
function updateVideoModuleSummary(){if(!study)return;var size=+$('videoModuleSize').value||25,n=study.segments.length,count=Math.ceil(n/size);$('videoModuleSummary').innerHTML='<strong>'+n+' cümle</strong><span>→</span><strong>'+count+' modül</strong><small>Her cümle kaynak videodaki zamanını korur.</small>'}
function closeVideoModuleModal(){$('videoModuleModal').hidden=true}
function showCreatePracticeModule(){if(!study||!study.segments.length)return;try{player.pauseVideo()}catch(e){}$('videoModuleName').value=String(study.title||'YouTube çalışması').slice(0,90);$('videoModuleLevel').value=/^(A1|A2|B1|B2|C1)$/.test(study.level)?study.level:'A2';$('videoModuleStatus').textContent='';updateVideoModuleSummary();$('videoModuleModal').hidden=false}
function createPracticeModule(){return openExistingModuleOrCreate(true)}
async function openExistingModuleOrCreate(choose){
 if(!study||!study.segments.length)return;
 if(!global.DHModul){showCreatePracticeModule();return}
 var x=study.segments[Math.max(0,active)],wantedKey=keyOf(x),wantedText=ygNorm(x.transcriptEN),wantedTime=+x.startSeconds||0,best=null;
 try{
  if(DHModul.hazir)await DHModul.hazir();
  var modules=DHModul.liste()||[];
  for(var i=0;i<modules.length;i++){
   var rows=DHModul.getir(modules[i].id)||[];
   for(var j=0;j<rows.length;j++){
    var row=rows[j];if(!row||String(row.videoId||"")!==String(videoId))continue;
    var score=choose?1:0;
    if(String(row.videoSentenceKey||"")===wantedKey)score=300;
    else if(ygNorm(row.en)===wantedText)score=200;
    else if(Math.abs((+row.videoStartSeconds||0)-wantedTime)<=.35)score=100;
    if(score&&(!best||score>best.score))best={score:score,module:modules[i],row:row,index:j};
   }
  }
  if(!best){showCreatePracticeModule();return}
  if(choose){var decision=await moduleChoice();if(decision==="cancel")return;if(decision==="new"){showCreatePracticeModule();return}}
  var moduleName=String(best.module.ad||best.row.module||"").trim();
  if(DHModul.konumAyarla)await DHModul.konumAyarla(moduleName,best.index);
  location.href="./index-app.html?mod="+encodeURIComponent(moduleName)+"&target="+encodeURIComponent(best.row.id||"")+"&q="+encodeURIComponent(x.transcriptEN||"");
 }catch(e){createPracticeModule()}
}
function videoModuleRecord(x,i,moduleName,partNo,level){var key=keyOf(x);return{id:'YT-'+cleanModuleId(videoId)+'-P'+String(partNo).padStart(2,'0')+'-'+String(i+1).padStart(3,'0'),module:moduleName,part:'P'+partNo+' Video Transcript',stage:'Video',order:i+1,level:level,topic:'Doğal konuşma',scenario:study.title||'YouTube videosu',grammar:'Natural spoken English',highlights:'Videodaki doğal kullanım, vurgu ve bağlama dikkat edin.',pattern:'',en:String(x.transcriptEN||'').trim(),tr:String(x.translationTR||'').trim(),ipa:'',trPron:'',tense:'Mixed',collocations:'',synonyms:'',antonyms:'',commonMistake:'Cümleyi bağlamdan koparıp kelime kelime çevirmek. ❌',aiExplain:'Bu cümle kaynak videodaki doğal konuşmadan alınmıştır.',grammarTags:'video, transcript, natural speech',imgQuery:moduleImageQuery(x.transcriptEN),sourceType:'youtube-transcript',videoId:videoId,videoTitle:study.title||'',videoStartSeconds:+x.startSeconds||0,videoEndSeconds:+x.endSeconds||(+x.startSeconds||0)+2,videoSentenceIndex:study.segments.indexOf(x),videoSentenceKey:key,videoSourceLanguage:isReverse()?'tr':'en'}}
async function saveVideoModules(){var status=$('videoModuleStatus'),submit=$('videoModuleForm').querySelector('[type="submit"]');if(!global.DHModul){status.textContent='Modül kayıt sistemi yüklenemedi.';return}var base=$('videoModuleName').value.trim(),level=$('videoModuleLevel').value,size=+$('videoModuleSize').value||25;if(!base)return;submit.disabled=true;status.textContent='Modüller hazırlanıyor…';try{await DHModul.hazir();var total=Math.ceil(study.segments.length/size);for(var p=0;p<total;p++){var rows=study.segments.slice(p*size,(p+1)*size),name=base+' · P'+(p+1),id='YT-'+cleanModuleId(videoId)+'-P'+String(p+1).padStart(2,'0');DHModul.kaydet(rows.map(function(x,i){return videoModuleRecord(x,i,name,p+1,level)}),{id:id,modulAd:name,alan:'YouTube',seviye:level,kaynakModul:'YouTube:'+videoId})}await DHModul.yazmaBitti();status.textContent='✓ '+total+' modül oluşturuldu. Menü açılıyor…';setTimeout(function(){location.href='./index-app.html'},650)}catch(e){status.textContent='Modüller kaydedilemedi: '+(e&&e.message||'Bilinmeyen hata');submit.disabled=false}}
function previewParam(){if(!/^(127\.0\.0\.1|localhost)$/.test(location.hostname))return"";var p=new URLSearchParams(location.search).get("preview");return p?"&preview="+encodeURIComponent(p):""}
function keyOf(x){return String(x&&x.sentenceKey||(Math.round(+x.startSeconds||0)+"|"+String(x&&x.transcriptEN||"").toLowerCase().replace(/[^a-z0-9']+/g," ").trim()))}
function isReverse(){return!!(study&&study.source&&(study.source.language==="tr"||study.source.sourceLanguage==="tr"||study.source.reverseShadowing))}
function hasExactTiming(){return!!(study&&study.segments&&study.segments.length>0)}
function setTimingState(kind,text){var el=$("timingState");if(!el)return;el.dataset.state=kind;var label=el.querySelector("span");if(label)label.textContent=text||""}
function timingBlockedMessage(){return"YouTube transkriptinde kullanılabilir bir zaman damgası bulunamadı."}
function updateTimingUi(){var exact=hasExactTiming(),practiceReady=exact&&study&&study.segments[active]&&String(study.segments[active].transcriptEN||"").trim(),footer=document.querySelector(".yt-transcript-footer span");document.body.classList.toggle("yt-timing-blocked",!exact);if(exact)setTimingState("exact","Zaman kaynağı · YouTube transkripti");else setTimingState("blocked","YouTube transkript zamanı bulunamadı");["loopToggle","autoPauseToggle","karaokeToggle","captionToggle","prevSentence","nextSentence"].forEach(function(id){var b=$(id);if(b)b.disabled=!exact});["startShadowing","startDictation","guideAudioMode","ownAudioMode"].forEach(function(id){var b=$(id);if(b)b.disabled=!practiceReady});var sync=$("syncSentence");if(sync){sync.disabled=false;sync.title="Bu satırı YouTube transkript zamanında aç"}if(footer)footer.innerHTML=exact?"<i></i> Aktif satır YouTube transkript zamanıyla eşleşir":"<i></i> YouTube transkript zamanı bulunamadı";Array.prototype.forEach.call(document.querySelectorAll('[data-study-mode="shadow"],[data-study-mode="dictation"]'),function(b){b.disabled=!practiceReady;b.title=practiceReady?"":exact?"İngilizce karşılık bulunmadığı için bu çalışma kapalı.":timingBlockedMessage()});if(!exact){loopOn=false;loopIndex=-1;autoPause=false;karaokeOn=false;captionOn=false;var layer=$("captionLayer");if(layer)layer.hidden=true}else{karaokeOn=true;captionOn=true;var layer2=$("captionLayer");if(layer2)layer2.hidden=false}}
function englishGuideDuration(x){var saved=+x.guideDurationSeconds||0;if(saved>0)return saved;var text=String(x.transcriptEN||""),words=text.trim().split(/\s+/).filter(Boolean).length,pauses=(text.match(/[,;:—-]/g)||[]).length*.12+(text.match(/[.!?]/g)||[]).length*.22;return Math.max(.8,Math.min(18,words/2.25+pauses+.18))}
function state(){study.userState=study.userState&&typeof study.userState==="object"?study.userState:{};var s=study.userState;s.learned=s.learned||{};s.hard=s.hard||{};s.favorites=s.favorites||{};s.words=s.words||{};s.grammar=s.grammar||{};s.aiExplanations=s.aiExplanations||{};s.shadowAttempts=s.shadowAttempts||{};return s}
function sharedExplanationGet(sentence){return new Promise(function(resolve){if(!global.indexedDB){resolve(undefined);return}var req=indexedDB.open("DilHaritaAI_DB",1);req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains("ai_explanations"))db.createObjectStore("ai_explanations",{keyPath:"sentence"})};req.onsuccess=function(e){var db=e.target.result,tx=db.transaction(["ai_explanations"],"readonly"),get=tx.objectStore("ai_explanations").get(String(sentence||"").trim());get.onsuccess=function(){var row=get.result;if(!row)resolve(undefined);else if(row.deleted)resolve(null);else resolve(row.explanation?String(row.explanation):"")};get.onerror=function(){resolve(undefined)};tx.oncomplete=function(){db.close()}};req.onerror=function(){resolve(undefined)}})}
function sharedExplanationSave(sentence,explanation){return new Promise(function(resolve){if(!global.indexedDB){resolve(false);return}var req=indexedDB.open("DilHaritaAI_DB",1);req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains("ai_explanations"))db.createObjectStore("ai_explanations",{keyPath:"sentence"})};req.onsuccess=function(e){var db=e.target.result,tx=db.transaction(["ai_explanations"],"readwrite");tx.objectStore("ai_explanations").put({sentence:String(sentence||"").trim(),explanation:String(explanation||"").trim(),deleted:false,timestamp:new Date().toISOString()});tx.oncomplete=function(){db.close();try{global.dispatchEvent(new CustomEvent("dh-ai-explanation-changed",{detail:{sentence:String(sentence||"").trim()}}))}catch(e){}resolve(true)};tx.onerror=function(){db.close();resolve(false)}};req.onerror=function(){resolve(false)}})}
async function sharedExplanationFor(x){if(!x)return"";var sentence=String(x.transcriptEN||"").trim(),key=keyOf(x),local=state().aiExplanations[key]||"",shared=await sharedExplanationGet(sentence);if(typeof shared==="string"&&shared){state().aiExplanations[key]=shared;return shared}if(shared===null){delete state().aiExplanations[key];return""}if(local){await sharedExplanationSave(sentence,local);return local}return""}
function setStatus(text,kind){var el=$("homeStatus");if(!el)return;el.textContent=text||"";el.dataset.kind=kind||""}
function isYouTubeTranscriptSource(src){return!!(src&&/^youtube-(?:direct|pasted)$/.test(String(src.transcriptMode||"")))}
function detectedTranscriptLanguage(cues){
 /* toLocaleLowerCase("tr-TR") KULLANMA: Türkçe kuralında büyük "I" küçülünce "ı" olur.
    İngilizce metinlerde "I" (özne zamiri) çok sık geçtiği için bu, saf İngilizce
    transkriptlerin bile Türkçe karakter içeriyormuş gibi görünüp yanlışlıkla "tr"
    olarak algılanmasına yol açıyordu. Düz toLowerCase() bu dönüşümü yapmaz;
    gerçek Türkçe karakterler (ğ ı ş İ) zaten kendi Unicode noktalarında olduğu
    için tespit gücünden bir şey kaybetmiyoruz.*/
 var text=cues.map(function(x){return x.text}).join(" ").toLowerCase(),tr=(text.match(/\b(ben|sen|bir|bu|ve|için|ama|çok|şimdi|neden|merhaba|evet|hayır|nasıl)\b/g)||[]).length,en=(text.match(/\b(the|you|i|is|are|and|have|this|that|what|hello|with)\b/g)||[]).length;
 if(/[ğışİ]/.test(text)||tr>=3&&tr>en*1.5)return "tr";
 if(en>=3&&en>tr*1.5)return "en";
 return "";
}
function resolveTranscriptLanguage(cues,selected,prior){
 var detected=detectedTranscriptLanguage(cues);
 if(detected)return detected;
 if(/^(tr|en)$/.test(selected||""))return selected;
 if(prior&&/^(tr|en)$/.test(prior.language||""))return prior.language;
 throw new Error("Metnin dili kesin belirlenemedi. Video dili alanından Türkçe veya İngilizce seçin.");
}
function requireEnglishSentence(){
 if(study&&study.segments[active]&&String(study.segments[active].transcriptEN||"").trim())return true;
 showPractice('<p>Bu cümlenin İngilizce karşılığı henüz hazır değil. Gemini çeviri düğmesiyle çeviriyi tamamlayın.</p>');return false;
}
function closeTranscriptPaste(){if($("transcriptPasteModal"))$("transcriptPasteModal").hidden=true}
function openTranscriptPaste(meta){var id=studyApi.videoId($("videoUrl").value||videoUrl);if(!id){setStatus("Önce geçerli bir YouTube video adresi girin.","error");return}videoId=id;videoUrl=studyApi.canonical(id);pendingTranscriptMeta=meta||pendingTranscriptMeta;$("transcriptPasteModal").hidden=false;$("transcriptAutoStatus").textContent="";var ytLink=$("transcriptPasteYoutubeLink"),ytUrl=$("transcriptPasteYoutubeUrl"),link=studyApi.canonical(id);if(ytLink)ytLink.href=link;if(ytUrl)ytUrl.textContent=link;$("transcriptPasteHint").classList.remove("is-error");$("transcriptPasteHint").textContent="YouTube zamanları korunur; bölünmüş parçalar tamamlanmış cümleler hâlinde kaydedilir.";setTimeout(function(){$("transcriptPasteText").focus()},30)}
async function usePastedTranscript(){
 var raw=$("transcriptPasteText").value,id=studyApi.videoId($("videoUrl").value||videoUrl),hint=$("transcriptPasteHint"),saveButton=$("transcriptPasteSave");
 if(!id){hint.classList.add("is-error");hint.textContent="Geçerli YouTube adresi bulunamadı.";return}
 if(saveButton)saveButton.disabled=true;
 hint.classList.remove("is-error");hint.textContent="Zamanlı satırlar okunuyor…";
 try{
  /* Önce yalnız yapıştırılan metni doğrula. Video oynatıcısı, ağ veya Gemini
     hazır olmasa da transkriptin alınmasını ve cihazda saklanmasını engelleme. */
  var cues=studyApi.parseYouTubeTranscriptText(raw,0);
  if(cues.length<2)throw new Error("En az iki zamanlı YouTube transkript satırı bulunmalıdır. Metni zamanlarla birlikte yeniden yapıştırın.");
  hint.textContent=cues.length+" zamanlı satır bulundu · cihazda kaydediliyor…";
  var lastCue=cues[cues.length-1],inferredDuration=Math.max(1,Math.ceil(+lastCue.end||+lastCue.start+4));
  var prior=study&&study.source&&String(study.source.videoId||"")===id?study:record&&record.videoId===id?record.study:null;
  var priorSource=prior&&prior.source&&String(prior.source.videoId||id)===id?prior.source:null;
  var meta=pendingTranscriptMeta&&pendingTranscriptMeta.videoId===id?pendingTranscriptMeta:priorSource||{videoId:id,title:"YouTube "+id,author:"",durationSeconds:0};
  meta=Object.assign({},meta,{videoId:id,durationSeconds:Math.max(+meta.durationSeconds||0,inferredDuration)});
  if(!(pendingTranscriptMeta&&pendingTranscriptMeta.videoId===id&&+pendingTranscriptMeta.durationSeconds>0))meta.durationInferredFromTranscript=true;
  var language=resolveTranscriptLanguage(cues,$("videoLanguage")&&$("videoLanguage").value,priorSource);
  var data=carryStudyState(prior,studyApi.buildStudyFromYouTubeTranscript(meta,{videoId:id,sourceLanguage:language,cues:cues,translatedCues:[],timingSource:"youtube-transcript-paste",mode:"youtube-pasted"}));
  videoId=id;videoUrl=studyApi.canonical(id);
  record=await studyApi.save(id,videoUrl,data);
  translationPlaybackHold=true;closeTranscriptPaste();resetPlayer();renderStudy(data);await renderLibrary();
  setTimingState("exact","Zaman kaynağı · yapıştırılan YouTube transkripti");
  setTranslationMessage(cues.length+" cümle hazır",false);
  setStatus(cues.length+" zamanlı transkript satırı alındı ve cihazda kaydedildi.","ok");
  $("transcriptPasteText").value="";
  pendingTranscriptMeta=null;

  backupYouTubeNow();
  autoResegmentTranscript(study);

 }catch(e){hint.classList.add("is-error");hint.textContent=e&&e.message?e.message:"YouTube transkripti okunamadı."}
 finally{if(saveButton)saveButton.disabled=false}
}
async function tryAutoTranscript(){
 /* Durum yazısı düğmenin hemen altında: alttaki ipucu satırı telefonda ekranın dışında kalıyor. */
 var status=$("transcriptAutoStatus"),button=$("transcriptAutoFetch"),id=studyApi.videoId($("videoUrl").value||videoUrl),base=workerBase();
 function show(text){status.textContent=text;try{status.scrollIntoView({block:"nearest"})}catch(e){}}
 if(!id)return show("Önce geçerli bir YouTube video adresi girin.");
 if(!base){
  /* Adres bu cihazda yoksa burada sor; yalnız sunucu cevap verirse kaydet. */
  var typed=global.prompt("Cloudflare sunucu adresi (bir kez sorulur):","https://dilharita-nvidia-image.sametegeli.workers.dev");
  if(typed===null)return show("Sunucu adresi girilmedi. Metni elle yapıştırabilirsiniz.");
  typed=typed.trim().replace(/\/+$/,"");
  if(!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(typed))return show("Geçerli bir https://….workers.dev adresi girin.");
  show("Sunucu kontrol ediliyor…");button.disabled=true;
  try{var health=await (await fetch(typed+"/health")).json();if(!health||!health.ok)throw new Error("health")}
  catch(e){return show("Bu adreste sunucu cevap vermedi: "+typed+" · Cloudflare panelinden doğru adresi kontrol edin.")}
  finally{button.disabled=false}
  try{localStorage.setItem("dh-nvidia-image-proxy",typed)}catch(e){}
  base=typed;
 }
 show("Transkript otomatik alınıyor…");button.disabled=true;
 var stop=new AbortController(),timer=setTimeout(function(){stop.abort()},25000);
 try{
  var res=await fetch(base+"/transcript?id="+encodeURIComponent(id),{signal:stop.signal}),data=await res.json();
  if(!res.ok||data.error||!data.text)throw new Error((data&&data.error)||"HTTP "+res.status);
  $("transcriptPasteText").value=data.text;
  await usePastedTranscript();
  show($("transcriptPasteModal").hidden?"":$("transcriptPasteHint").textContent);
 }catch(e){show("Otomatik alınamadı ("+(e&&e.name==="AbortError"?"sunucu 25 saniyede cevap vermedi":e&&e.message||"bilinmeyen hata")+"). Metni elle yapıştırabilirsiniz.")}
 finally{clearTimeout(timer);button.disabled=false}
}
function showTimingRequired(){if($("practiceBox"))showPractice('<div class="yt-empty-mini"><h3>⏱ Kesin zaman kaynağı gerekli</h3><p>'+esc(timingBlockedMessage())+'</p><button id="timingImportNow" type="button">SRT/VTT altyazısı yükle</button></div>');var b=$("timingImportNow");if(b)b.onclick=function(){$("subtitleFile").click()}}
function syncBadge(){var el=$("syncState");if(!el)return;var online=navigator.onLine,user=global.DHCloudSync&&DHCloudSync.user;el.querySelector("span").textContent=online?(user?"Bulut senkronu açık":"Cihazda kayıtlı"):"Çevrimdışı çalışma";el.classList.toggle("is-offline",!online)}
function setSyncBadgeText(text){var el=$("syncState"),label=el&&el.querySelector("span");if(label)label.textContent=text}
async function backupYouTubeNow(){
 if(!(global.DHCloudSync&&DHCloudSync.user&&DHCloudSync.push)){syncBadge();return{ok:false,local:true}}
 setSyncBadgeText("Buluta yedekleniyor…");
 try{
  var result=await DHCloudSync.push();
  if(result&&result.ok)setSyncBadgeText("Buluta yedeklendi");
  else if(result&&/sıra|zaten yazılıyor/i.test(String(result.error||"")))setSyncBadgeText("Bulut senkronuna alındı");
  else setSyncBadgeText("Cihazda kayıtlı · bulut bekliyor");
  setTimeout(syncBadge,2600);
  return result||{ok:false};
 }catch(e){setSyncBadgeText("Cihazda kayıtlı · bulut bekliyor");setTimeout(syncBadge,3200);return{ok:false,error:String(e&&e.message||e)}}
}
var translationPlaybackHold=false,translationWorkflowBusy=false;
function translationSourceLanguage(data){return data&&data.source&&data.source.language==="tr"?"tr":"en"}
function detectedStudyLanguage(data){var all=(data&&data.segments||[]).map(function(x){return String(x.transcriptEN||"")+" "+String(x.translationTR||"")}).join(" "),detected=detectedTranscriptLanguage([{text:all}]);return detected||translationSourceLanguage(data)}
function chooseTranslationLanguages(source){return new Promise(function(resolve){var modal=$("translationLanguageModal"),sourceSelect=$("translationSourceSelect"),targetSelect=$("translationTargetSelect"),status=$("translationLanguageStatus");sourceSelect.value=source;targetSelect.value=source==="en"?"tr":"en";status.textContent="";modal.hidden=false;sourceSelect.onchange=function(){targetSelect.value=this.value==="en"?"tr":"en"};function finish(value){modal.hidden=true;resolve(value)}$("translationLanguageContinue").onclick=function(){if(sourceSelect.value===targetSelect.value){status.textContent="Kaynak ve çeviri dili farklı olmalıdır.";return}finish({source:sourceSelect.value,target:targetSelect.value})};$("translationLanguageCancel").onclick=function(){finish(null)}})}
async function runTranslationWorkflow(force,automatic){if(!study||translationWorkflowBusy)return;translationWorkflowBusy=true;translationPlaybackHold=true;var data=study,id=videoId;try{if(player)player.pauseVideo();var choice=await chooseTranslationLanguages(detectedStudyLanguage(data));if(!choice){throw{code:"abort"}}if(!global.DHProviders||!DHProviders.manualChat)throw new Error("Gemini bağlantısı yüklenmedi; sayfayı yenileyip tekrar deneyin.");data=await translateStudyWithGemini(data,force,null,true,choice.source,choice.target);if(videoId!==id)return;if(translationRows(data,false,choice.source,choice.target).length)throw new Error("Eksik çeviriler var.");await backupYouTubeNow();translationPlaybackHold=false;await createPlayer(id);if(videoId===id)seek(+data.segments[0].startSeconds||0,true)}catch(e){translationPlaybackHold=false;setTranslationMessage(e&&e.code==="abort"?"Çeviri atlandı · video hazır":(e.message||"Çeviri alınamadı"),false);if(videoId===id&&!player&&navigator.onLine)createPlayer(id).catch(function(){})}finally{translationPlaybackHold=false;translationWorkflowBusy=false}}
function autoTranslateNewTranscript(data){return runTranslationWorkflow(false,true)}
function translationFingerprint(data,lang){lang=lang||translationSourceLanguage(data);return(data&&data.segments||[]).map(function(x,i){return i+"|"+(+x.startSeconds||0)+"|"+(lang==="tr"?x.translationTR:x.transcriptEN)}).join("\n")}
function translationRows(data,force,sourceLanguage,targetLanguage){var lang=sourceLanguage||translationSourceLanguage(data),target=targetLanguage==="tr"?"translationTR":targetLanguage==="en"?"transcriptEN":lang==="tr"?"transcriptEN":"translationTR",rows=[];(data&&data.segments||[]).forEach(function(x,i){var source=String((lang==="tr"?x.translationTR:x.transcriptEN)||"").trim();if(source&&(force||!String(x[target]||"").trim()))rows.push({index:i,id:"DH-T"+String(i+1).padStart(4,"0"),source:source})});return rows}
function translationBatches(rows){var batches=[],part=[],chars=0;rows.forEach(function(row){var size=row.source.length+48;if(part.length&&(part.length>=120||chars+size>26000)){batches.push(part);part=[];chars=0}part.push(row);chars+=size});if(part.length)batches.push(part);return batches}
function translationPrompt(batch,sourceLanguage){
 var items=batch.map(function(row){return{id:row.id,text:row.source}}),english=sourceLanguage!=="tr";
 var intro=english?"Görevin, aşağıda verilen İngilizce cümlelerin tamamını doğal, anlaşılır ve bağlama uygun TÜRKÇEYE çevirmektir. Hedef dil kesinlikle Türkçedir. Yanıttaki her text alanı ilgili İngilizce cümlenin Türkçe karşılığını içermelidir. Özel adlar dışında İngilizce metni çeviri yerine aynen bırakma.":"Görevin, aşağıda verilen Türkçe cümlelerin tamamını doğal, anlaşılır ve bağlama uygun İNGİLİZCEYE çevirmektir. Hedef dil kesinlikle İngilizcedir. Yanıttaki her text alanı ilgili Türkçe cümlenin İngilizce karşılığını içermelidir.";
 var sourceRule=english?"Kaynak İngilizce cümleleri değiştirme, düzeltme, yeniden yazma, birleştirme, bölme, özetleme veya yeniden sıralama.":"Kaynak Türkçe cümleleri değiştirme, düzeltme, yeniden yazma, birleştirme, bölme, özetleme veya yeniden sıralama.";
 var naturalRule=english?"Kelimesi kelimesine çeviri yerine Türkçede doğal karşılığı kullan.":"Kelimesi kelimesine çeviri yerine İngilizcede doğal karşılığı kullan.";
 return[intro,sourceRule+" Zaman bilgisi üretme. Açıklama, başlık, seviye, test ya da ek içerik ekleme.",naturalRule+" Deyimleri ve kalıpları bağlamdaki anlamlarıyla çevir. Kişi, zaman, olumsuzluk, niyet, kesinlik, nezaket ve duygusal tonu koru. Kaynakta bulunmayan bilgi veya yorum ekleme.","Komşu cümleleri yalnızca bağlamı, zamirleri ve anlamı çözmek için kullan. Her çeviri sadece kendi cümlesinin karşılığı olsun. Bağlam belirsizse kişi, olay veya niyet uydurma.","Her giriş kimliğini cevapta tam bir kez ve giriş sırasıyla koru. Hiçbir kimliği atlama, tekrarlama veya değiştirme; yeni kimlik ekleme.","Görev kimliği satırı isteniyorsa ilk satırda onu yaz; ardından yalnızca geçerli JSON döndür. Markdown veya kod bloğu kullanma.",english?'JSON şeması: {"translations":[{"id":"DH-T0001","text":"İlgili cümlenin doğal Türkçe çevirisi"}]}':'JSON şeması: {"translations":[{"id":"DH-T0001","text":"İlgili cümlenin doğal İngilizce çevirisi"}]}',"Yanıtı tamamlamadan önce her kimliğin tam bir kez bulunduğunu, hiçbir çevirinin boş olmadığını ve bütün çevirilerin "+(english?"Türkçe":"İngilizce")+" olduğunu kontrol et.",(english?"SABİTLENMİŞ İNGİLİZCE CÜMLELER:":"SABİTLENMİŞ TÜRKÇE CÜMLELER:")+"\n"+JSON.stringify(items)].join("\n\n")
}
function normalizeTranslationId(id){return String(id||"").trim().toUpperCase().replace(/^DH-T0*(\d+)$/,"DH-T$1")}
function parseTranslationReply(raw,batch){var parsed=studyApi.parseJsonReply(raw),list=parsed&&Array.isArray(parsed.translations)?parsed.translations:null;if(!list)throw new Error("Gemini cevabında translations dizisi bulunamadı.");if(list.length!==batch.length)throw new Error("Gemini "+batch.length+" çeviri yerine "+list.length+" çeviri döndürdü; hiçbir cümle değiştirilmedi.");var byNorm={};batch.forEach(function(row){byNorm[normalizeTranslationId(row.id)]=row.id});var result={};list.forEach(function(item,i){var rawId=String(item&&item.id||""),text=String(item&&item.text||"").trim(),id=byNorm[normalizeTranslationId(rawId)];if(!id)id=batch[i]&&batch[i].id;if(!id)throw new Error("Gemini bilinmeyen bir cümle kimliği döndürdü: "+rawId);if(result[id])throw new Error("Gemini aynı cümle kimliğini iki kez döndürdü: "+id);if(!text)throw new Error(id+" çevirisi boş geldi.");result[id]=text});batch.forEach(function(row){if(!result[row.id])throw new Error(row.id+" çevirisi eksik.")});return result}
function setTranslationMessage(text,busy){var b=$("translateTranscript"),label=b&&b.querySelector("span");if(label)label.textContent=text||"Gemini ile çevir";if(b)b.disabled=!!busy}
function updateTranslationButton(data){var b=$("translateTranscript"),label=b&&b.querySelector("span");if(!b||!data)return;var missing=translationRows(data,false).length,total=(data.segments||[]).length;b.disabled=false;b.title=missing?missing+" cümlenin yalnız çevirisini Gemini'den al":"Mevcut "+total+" çeviriyi Gemini ile yeniden oluştur";var direction=translationSourceLanguage(data)==="tr"?"İngilizceye çevir":"Türkçeye çevir";b.title=direction+" · "+missing+" eksik cümle";b.setAttribute("aria-label",b.title);if(label)label.textContent=missing?direction+" ("+missing+")":"Çevirileri yenile"}
async function translateStudyWithGemini(data,force,resume,manual,selectedSource,selectedTarget){
 if(!data||!data.segments||!data.segments.length)throw new Error("Çevrilecek cümle bulunamadı.");
 if(!(global.DHProviders&&DHProviders.geminiText))throw new Error("Gemini çeviri bağlantısı yüklenmedi.");
 data=JSON.parse(JSON.stringify(data));
 var language=selectedSource||(resume&&resume.sourceLanguage)||detectedStudyLanguage(data),targetLanguage=selectedTarget||(resume&&resume.targetLanguage)||(language==="tr"?"en":"tr"),targetField=targetLanguage==="tr"?"translationTR":"transcriptEN",sourceField=language==="tr"?"translationTR":"transcriptEN",sourceCount=(data.segments||[]).filter(function(x){return String(x[sourceField]||"").trim()}).length,rows=translationRows(data,!!force,language,targetLanguage),batches=translationBatches(rows),fingerprint=translationFingerprint(data,language),applied=0;
 if(language===targetLanguage)throw new Error("Kaynak ve çeviri dili farklı olmalıdır.");
 if(!sourceCount)throw new Error("Seçilen kaynak dilde çevrilecek transkript bulunamadı.");
 var translationVideoId=String(data.source.videoId||videoId),translationUrl=studyApi.canonical(translationVideoId);
 if(resume&&Array.isArray(resume.rows)){
  if(resume.rows.some(function(row){var x=data.segments[row.index];return !x||String(language==="tr"?x.translationTR:x.transcriptEN).trim()!==row.source}))throw new Error("Bekleyen çevirinin kaynak cümleleri değişmiş. Çeviriyi yeniden başlatın.");
  batches=[resume.rows].concat(translationBatches(rows.filter(function(row){return !resume.rows.some(function(saved){return saved.id===row.id})})));
 }
 if(!rows.length){updateTranslationButton(data);return data}
 try{
  for(var i=0;i<batches.length;i++){
   var batch=batches[i];setTranslationMessage("Gemini çeviri "+(i+1)+"/"+batches.length,true);
   var directPrompt=translationPrompt(batch,language),raw=await (manual?DHProviders.manualChat.bind(DHProviders):DHProviders.geminiText.bind(DHProviders))([{role:"user",content:directPrompt}],{title:"YouTube cümle çevirileri · Bölüm "+(i+1)+"/"+batches.length,temperature:.1,max_tokens:16000,json:true,directPrompt:directPrompt,resume:{type:"youtube-translation",videoId:translationVideoId,rows:batch,force:!!force,sourceLanguage:language,targetLanguage:targetLanguage},validateReply:function(reply){parseTranslationReply(reply,batch)}});
   if(translationFingerprint(data,language)!==fingerprint)throw new Error("Çeviri sırasında özgün transkript değişti; Gemini cevabı uygulanmadı.");
   var translations=parseTranslationReply(raw,batch);
   batch.forEach(function(row){data.segments[row.index][targetField]=translations[row.id]});
   data.source.language=language;data.source.sourceLanguage=language;data.source.reverseShadowing=language==="tr";data.source.translationSource="gemini-sentence-only";data.source.translationLanguage=targetLanguage;data.source.translationUpdatedAt=Date.now();data.source.translationCount=(data.segments||[]).filter(function(x){return String(x[targetField]||"").trim()}).length;
   applied+=batch.length;
  }
  if(videoId!==translationVideoId)throw new Error("Video değişti; çeviri uygulanmadı.");
  if(translationFingerprint(study,language)!==fingerprint)throw new Error("Transkript değişti; çeviri uygulanmadı.");
  record=await studyApi.save(translationVideoId,translationUrl,data);
  renderStudy(data);await renderLibrary();setTranslationMessage(applied+" çeviri hazır",false);return data;
 }catch(e){updateTranslationButton(study);throw e}
}
/* ====================== TRANSKRİPTİ GEMİNİ İLE CÜMLELERE AYIRMA ======================
   Video ilk eklenirken, otomatik noktalama ile bölünmüş ham parçalar Gemini'ye
   gönderilir; Gemini SADECE hangi parçaların birleşip/bölüneceğine karar verir,
   zaman üretmez. Zamanı biz, parçaların ZATEN GERÇEK olan YouTube zamanlarından
   hesaplarız (birleştirmede uç zamanlar, bölmede kelime ağırlığına göre orantılı
   paylaştırma — "uzun cümleyi otomatik böl" özelliğiyle aynı yöntem). Gemini'nin
   döndürdüğü her cümlenin kelimeleri, kaynak parçaların kelimeleriyle birebir
   eşleşmezse o grup uygulanmaz, ham hâliyle bırakılır. */
var RESEGMENT_MAX_ROWS=110,RESEGMENT_MAX_CHARS=20000,resegmentBusy=false;
function resegmentSourceField(data){return(data&&data.source&&data.source.language)==="tr"?"translationTR":"transcriptEN"}
function resegmentRows(data){var field=resegmentSourceField(data);return(data.segments||[]).map(function(x,i){return{id:"DH-R"+String(i+1).padStart(4,"0"),index:i,text:String(x[field]||"").trim(),start:+x.startSeconds||0,end:Math.max((+x.startSeconds||0)+.2,+x.endSeconds||((+x.startSeconds||0)+2))}}).filter(function(r){return r.text})}
function resegmentBatches(rows){var batches=[],part=[],chars=0;rows.forEach(function(row){var size=row.text.length+40;if(part.length&&(part.length>=RESEGMENT_MAX_ROWS||chars+size>RESEGMENT_MAX_CHARS)){batches.push(part);part=[];chars=0}part.push(row);chars+=size});if(part.length)batches.push(part);return batches}
function resegmentFingerprint(data){var field=resegmentSourceField(data);return(data.segments||[]).map(function(x,i){return i+"|"+(+x.startSeconds||0)+"|"+String(x[field]||"")}).join("\n")}
function resegmentPrompt(batch,videoTitle){
 var items=batch.map(function(r){return{id:r.id,text:r.text}});
 return[
  "Bu, Türkçe konuşan öğrencilere İngilizce öğretmek için hazırlanan bir YouTube video transkriptidir. Video başlığı: "+String(videoTitle||""),
  "Öğrenciler bu transkripti tek tek cümle kartları hâlinde çalışacak. Aşağıda otomatik noktalama kurallarıyla bölünmüş ham parçalar var; bazıları cümle ortasında yarım kalmış olabilir, bazıları öğrenci için çok uzun veya birden fazla fikir taşıyor olabilir.",
  "Görevin: bu parçaları öğrenciye en uygun, doğal ve öğretici cümle birimlerine yeniden grupla.",
  "KURALLAR:",
  "- Yarım kalmış veya birbirinin devamı olan parçaları birleştirebilirsin.",
  "- Çok uzun ya da birden fazla fikir taşıyan bir parçayı 2-3 anlamlı noktadan bölebilirsin.",
  "- KESİNLİKLE kelime ekleme, çıkarma, değiştirme, çevirme veya yeniden yazma yapma; sadece verilen kelimeleri OLDUĞU GİBİ kullanarak yeniden grupla. Büyük/küçük harf ve noktalama düzeltmelerine izin var.",
  "- Ham parçaların sırasını asla değiştirme, atlama veya tekrarlama; her ham parça tam olarak bir kez, verilen sırayla kullanılmalı.",
  "- Zaman bilgisi (saniye vb.) ÜRETME; sadece hangi ham parça(lar)ın hangi cümleyi oluşturduğunu kimlikleriyle belirt, zamanı biz hesaplayacağız.",
  "- Bir ham parçayı bölmüyorsan bile onu listede kendi kimliğiyle (tek başına \"from\") mutlaka döndür.",
  "ÇIKTI BİÇİMİ: Sadece geçerli JSON döndür; markdown veya kod bloğu kullanma.",
  'ŞEMA: {"sentences":[{"text":"Birleşmemiş cümle","from":["DH-R0001"]},{"text":"İki parçanın birleşimi","from":["DH-R0002","DH-R0003"]},{"text":"Uzun cümlenin ilk yarısı","from":["DH-R0004"],"part":1,"of":2},{"text":"Uzun cümlenin ikinci yarısı","from":["DH-R0004"],"part":2,"of":2}]}',
  "\"from\" birden fazla ham parça kimliği içeriyorsa bunlar birleştirilmiş demektir. \"part\"/\"of\" alanları varsa bunlar aynı TEK ham parçanın art arda gelen bölümleridir.",
  "HAM PARÇALAR:\n"+JSON.stringify(items)
 ].join("\n\n");
}
function proportionalTimeSplit(start,end,texts){var weights=texts.map(spokenWeight),total=weights.reduce(function(a,b){return a+b},0)||1,span=Math.max(.4,end-start),cursor=start,out=[];texts.forEach(function(t,i){var dur=span*weights[i]/total,segEnd=(i===texts.length-1)?end:cursor+dur;out.push({start:cursor,end:segEnd});cursor=segEnd});return out}
function resegWordsEqual(a,b){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
function applyResegmentBatch(raw,batchRows){
 var parsed=studyApi.parseJsonReply(raw),list=parsed&&Array.isArray(parsed.sentences)?parsed.sentences:null;
 if(!list)throw new Error("Gemini cevabında sentences dizisi bulunamadı.");
 var byId={};batchRows.forEach(function(r){byId[r.id]=r});
 var out=[],dropped=0,cursor=0,i=0;
 while(i<list.length){
  var item=list[i]||{},ids=Array.isArray(item.from)?item.from.map(String):[];
  if(!ids.length||ids.some(function(id){return!byId[id]}))throw new Error("Gemini bilinmeyen veya boş bir kimlik döndürdü.");
  if(!batchRows[cursor]||batchRows[cursor].id!==ids[0])throw new Error("Gemini cevabı sırayı bozdu.");
  for(var k=0;k<ids.length;k++){if(!batchRows[cursor+k]||batchRows[cursor+k].id!==ids[k])throw new Error("Gemini cevabı sırayı bozdu.")}
  var groupRows=ids.map(function(id){return byId[id]});
  if(ids.length===1&&(+item.of||0)>1){
   var of=+item.of,parts=[item],j=i+1;
   while(j<list.length&&parts.length<of){var nx=list[j];if(!nx||!Array.isArray(nx.from)||nx.from.length!==1||nx.from[0]!==ids[0]||+nx.part!==parts.length+1||+nx.of!==of)break;parts.push(nx);j++}
   if(parts.length!==of){out.push(groupRows[0]);dropped++;cursor+=1;i++;continue}
   var srcWords=normWords(groupRows[0].text),flat=[].concat.apply([],parts.map(function(p){return normWords(p.text)}));
   if(!resegWordsEqual(srcWords,flat)){out.push(groupRows[0]);dropped++;cursor+=1;i=j;continue}
   var times=proportionalTimeSplit(groupRows[0].start,groupRows[0].end,parts.map(function(p){return p.text}));
   parts.forEach(function(p,pi){out.push({start:times[pi].start,end:times[pi].end,text:p.text})});
   cursor+=1;i=j;continue;
  }
  var mergedWords=normWords(item.text),srcWords2=[].concat.apply([],groupRows.map(function(r){return normWords(r.text)}));
  if(!resegWordsEqual(mergedWords,srcWords2)){groupRows.forEach(function(r){out.push(r)});dropped++}
  else out.push({start:groupRows[0].start,end:groupRows[groupRows.length-1].end,text:item.text});
  cursor+=ids.length;i++;
 }
 if(cursor!==batchRows.length)throw new Error("Bütün cümleler karşılanmadı.");
 return{rows:out,dropped:dropped};
}
async function runResegmentWorkflow(resume){
 if(!study||resegmentBusy)return;
 var data=study,id=videoId,rows=resegmentRows(data);
 if(!resume&&rows.length<2){autoTranslateNewTranscript(data);return}
 if(!(global.DHProviders&&DHProviders.manualChat)){setTimingState("exact","Gemini bağlantısı yüklenmedi; orijinal bölünmüş cümlelerle devam ediliyor");autoTranslateNewTranscript(data);return}
 resegmentBusy=true;
 var field=resegmentSourceField(data),batches=resegmentBatches(rows),fingerprint=resegmentFingerprint(data);
 var startBatch=resume&&+resume.batchIndex>=0?+resume.batchIndex:0,collected=resume&&Array.isArray(resume.collected)?resume.collected:[],droppedTotal=resume&&+resume.dropped||0;
 try{
  for(var i=startBatch;i<batches.length;i++){
   var batch=batches[i],directPrompt=resegmentPrompt(batch,data.title);
   var raw=await DHProviders.manualChat.bind(DHProviders)([{role:"user",content:directPrompt}],{title:"Transkripti cümlelere ayır · Bölüm "+(i+1)+"/"+batches.length,directPrompt:directPrompt,resume:{type:"youtube-resegment",videoId:id,batchIndex:i,collected:collected,dropped:droppedTotal},validateReply:function(reply){applyResegmentBatch(reply,batch)}});
   if(resegmentFingerprint(study)!==fingerprint)throw new Error("Transkript değişti; yeniden bölme uygulanmadı.");
   var applied=applyResegmentBatch(raw,batch);
   collected=collected.concat(applied.rows);droppedTotal+=applied.dropped;
  }
  if(videoId!==id)throw new Error("Video değişti; yeniden bölme uygulanmadı.");
  if(resegmentFingerprint(study)!==fingerprint)throw new Error("Transkript değişti; yeniden bölme uygulanmadı.");
  var otherField=field==="transcriptEN"?"translationTR":"transcriptEN";
  var newSegments=collected.map(function(r){var seg={};seg[field]=r.text;seg[otherField]="";seg.startSeconds=Math.round(r.start*100)/100;seg.endSeconds=Math.max(seg.startSeconds+.2,Math.round(r.end*100)/100);seg.timingVerified=false;seg.timingConfidence=.5;seg.captionAligned=false;seg.sentenceKey=splitStateKey(seg.startSeconds,r.text);return seg});
  for(var k=0;k<newSegments.length-1;k++){if(newSegments[k].endSeconds>newSegments[k+1].startSeconds)newSegments[k].endSeconds=newSegments[k+1].startSeconds}
  var oldSegments=JSON.parse(JSON.stringify(study.segments));
  var resegIdFn=function(x){return String(x&&x[field]||"").toLowerCase().replace(/[^a-z0-9çğıöşü']+/g," ").trim()};
  study.segments=carryStudyState({segments:oldSegments,userState:study.userState},{segments:newSegments,userState:study.userState},resegIdFn).segments;
  record=await studyApi.save(id,studyApi.canonical(id),study);
  renderStudy(study);await renderLibrary();
  setTimingState("exact","Zaman kaynağı · Gemini ile "+newSegments.length+" cümleye ayrıldı"+(droppedTotal?" ("+droppedTotal+" grup değiştirilmeden bırakıldı)":""));
  await backupYouTubeNow();
  autoTranslateNewTranscript(study);
 }catch(e){
  if(!(e&&e.code==="abort"))setTimingState("exact","Gemini ile yeniden bölme başarısız oldu ("+(e&&e.message||"hata")+"); orijinal bölünmüş cümleler kullanılıyor");
  autoTranslateNewTranscript(study);
 }finally{resegmentBusy=false}
}
function autoResegmentTranscript(data){return runResegmentWorkflow(null)}
function looseNorm(s,keepTr){var re=keepTr?/[^a-z0-9çğıöşü']+/g:/[^a-z0-9']+/g;return String(s||"").toLowerCase().replace(re," ").trim()}
function recoverOrphanedSentenceData(){
 var report={segments:0,explanations:{total:0,alreadyLinked:0,recovered:0,unmatched:0,samples:[]},practice:{total:0,alreadyLinked:0,recovered:0,unmatched:0,samples:[]}};
 if(!study)return report;
 report.segments=study.segments.length;
 var s=state();s.aiExplanations=s.aiExplanations||{};s.practiceExamples=s.practiceExamples||{};
 var liveKeys={};study.segments.forEach(function(x){liveKeys[keyOf(x)]=true});
 [["explanations",s.aiExplanations],["practice",s.practiceExamples]].forEach(function(pair){
  var name=pair[0],store=pair[1],rep=report[name];
  Object.keys(store).forEach(function(oldKey){
   rep.total++;
   if(liveKeys[oldKey]){rep.alreadyLinked++;return}
   var prefixed=/^(?:split|merge)\|\d+\|(.+)$/.exec(oldKey);
   var embedded=prefixed?prefixed[1]:(oldKey.indexOf("|")>=0?oldKey.slice(oldKey.indexOf("|")+1):"");
   if(!embedded){rep.unmatched++;if(rep.samples.length<3)rep.samples.push(oldKey);return}
   var embeddedLoose=looseNorm(embedded,false),embeddedTr=looseNorm(embedded,true);
   var match=study.segments.filter(function(x){
    var en=looseNorm(x.transcriptEN,false),trLoose=looseNorm(x.translationTR,false),trFull=looseNorm(x.translationTR,true);
    return en===embeddedLoose||en===embeddedTr||trLoose===embeddedLoose||trFull===embeddedTr;
   })[0];
   if(match){
    var newKey=keyOf(match);
    if(newKey!==oldKey&&!store[newKey]){store[newKey]=store[oldKey];rep.recovered++}
    else{rep.alreadyLinked++}
   }else{rep.unmatched++;if(rep.samples.length<3)rep.samples.push(embedded.slice(0,60))}
  });
 });
 if(report.explanations.recovered||report.practice.recovered){scheduleSave();backupYouTubeNow()}
 return report;
}
function loadYT(){if(global.YT&&YT.Player)return Promise.resolve();if(ytApiReady)return ytApiReady;ytApiReady=new Promise(function(resolve,reject){var old=global.onYouTubeIframeAPIReady;global.onYouTubeIframeAPIReady=function(){if(typeof old==="function")try{old()}catch(e){}resolve()};var s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=function(){reject(new Error("YouTube oynatıcı yüklenemedi"))};document.head.appendChild(s)});return ytApiReady}
function clearTtsFallback(){if(ttsClock)clearInterval(ttsClock);ttsClock=null;ttsPlaying=false;ttsLastSegment=-1;try{if(global.speechSynthesis)speechSynthesis.cancel()}catch(e){}ttsUtterance=null}
function nextTtsSegment(at){if(!study||!study.segments||!study.segments.length)return-1;var current=findActive(at);if(current>=0)return current;for(var i=0;i<study.segments.length;i++)if((+study.segments[i].startSeconds||0)>=at-.05)return i;return study.segments.length-1}
function speakFallbackSegment(index,force){if(!ttsFallback||muted||turkishVoiceOn||studyMode==="shadow"||index<0||!study||!study.segments[index]||!("speechSynthesis" in global))return false;updateTtsFallbackText(index);if(!force&&ttsLastSegment===index)return true;try{speechSynthesis.cancel();speechSynthesis.resume()}catch(e){}ttsLastSegment=index;var row=study.segments[index],spoken=isReverse()?(row.translationTR||row.transcriptEN):(row.transcriptEN||row.translationTR),u=new SpeechSynthesisUtterance(String(spoken||""));ttsUtterance=u;u.lang=isReverse()?"tr-TR":"en-US";u.rate=.92;u.pitch=1;u.onend=function(){if(ttsUtterance===u)ttsUtterance=null};u.onerror=function(){if(ttsUtterance===u)ttsUtterance=null};try{speechSynthesis.speak(u);return true}catch(e){return false}}
function updateTtsFallbackText(index){var en=$("ttsFallbackEN"),tr=$("ttsFallbackTR");if(!en||!tr)return;var row=study&&study.segments&&study.segments[index];en.textContent=row&&row.transcriptEN||"";tr.textContent=row&&row.translationTR||""}
function activateTtsFallback(message){clearTtsFallback();ttsFallback=true;ttsCurrent=0;ttsDuration=Math.max(1,+(study&&study.source&&study.source.durationSeconds)||0);player={getCurrentTime:function(){return ttsCurrent},getDuration:function(){return ttsDuration},getPlayerState:function(){return ttsPlaying?1:2},playVideo:function(){if(translationPlaybackHold)return;ttsPlaying=true;var first=nextTtsSegment(ttsCurrent);if(first>=0)speakFallbackSegment(first,true);ttsClock=ttsClock||setInterval(function(){if(!ttsPlaying)return;ttsCurrent=Math.min(ttsDuration,ttsCurrent+.1);var i=findActive(ttsCurrent);if(i>=0)speakFallbackSegment(i);if(ttsCurrent>=ttsDuration){ttsPlaying=false;try{speechSynthesis.cancel()}catch(e){}}},100)},pauseVideo:function(){ttsPlaying=false;try{speechSynthesis.pause()}catch(e){}},seekTo:function(sec){ttsCurrent=Math.max(0,Math.min(ttsDuration,+sec||0));ttsLastSegment=-1;try{speechSynthesis.cancel()}catch(e){}},mute:function(){muted=true;try{speechSynthesis.cancel()}catch(e){}},unMute:function(){muted=false},setPlaybackRate:function(){},getPlaybackRate:function(){return 1},destroy:function(){clearTtsFallback()}};var box=$("playerLoading");box.hidden=false;box.innerHTML='<div class="yt-tts-fallback"><b>🔊 Sesli çalışma modu</b><span>'+esc(message||"Bu video YouTube’da gömülü oynatılamıyor.")+'</span><div class="yt-tts-fallback-sentence"><p class="yt-tts-fallback-en" id="ttsFallbackEN"></p><p class="yt-tts-fallback-tr" id="ttsFallbackTR"></p></div><small>Metin, zaman çizelgesi ve cümle döngüsü çalışır; cümleler cihazınızın sesiyle okunur.</small><button id="ttsTest" type="button">🔈 Sesi dene</button></div>';updateTtsFallbackText(Math.max(0,active));startTicker();updatePlayButton();return player}
function clearPlayHint(){clearTimeout(autoplayGuardTimer);autoplayGuardTimer=null;var h=$("ytPlayHint");if(h)h.remove();var tl=$("fullscreenTapLayer");if(tl)tl.style.pointerEvents=""}
function showPlayHint(kind){
 clearPlayHint();
 var card=document.querySelector(".yt-player-card");if(!card)return;
 var d=document.createElement("div");d.id="ytPlayHint";
 d.style.cssText="position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:26;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(7,17,31,.92);border:1.5px solid #38bdf8;color:#f8fafc;font:700 13px/1.25 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);max-width:92%";
 if(kind==="unmute"){
  d.innerHTML='<span>🔇 Tarayıcı sesi kıstı</span><button type="button" id="ytHintUnmute" style="border:0;border-radius:999px;background:#0ea5e9;color:#fff;font:800 12.5px inherit;padding:5px 11px;cursor:pointer">🔊 Sesi aç</button>';
  card.appendChild(d);
  var ub=$("ytHintUnmute");
  if(ub)ub.onclick=function(e){e.stopPropagation();muted=false;clearPlayHint();try{if(player){player.unMute();player.setVolume&&player.setVolume(100);player.playVideo()}}catch(err){}updatePlayButton()};
 }else{
  var tl=$("fullscreenTapLayer");if(tl)tl.style.pointerEvents="none";
  d.innerHTML='<span>▶ Oynatmak için videonun ortasına dokun</span><button type="button" id="ytHintRetry" style="border:0;border-radius:999px;background:#10b981;color:#fff;font:800 12px inherit;padding:5px 10px;cursor:pointer">Tekrar dene</button>';
  card.appendChild(d);
  var rb=$("ytHintRetry");
  if(rb)rb.onclick=function(e){e.stopPropagation();clearPlayHint();try{if(player){if(!muted&&!ownVoiceOn&&!guideVoiceOn&&!turkishVoiceOn&&studyMode!=="shadow")player.unMute();player.playVideo();ensurePlayStarted()}}catch(err){}};
 }
}
function ensurePlayStarted(){
 clearTimeout(autoplayGuardTimer);
 if(ttsFallback||translationPlaybackHold||!player||!playerIsReady)return;
 var nonce=seekNonce;
 autoplayGuardTimer=setTimeout(function(){
  if(nonce!==seekNonce||ttsFallback||translationPlaybackHold||!player||!playerIsReady)return;
  var st=-1;try{st=global.YT&&player.getPlayerState?player.getPlayerState():-1}catch(e){}
  if(st===1||st===3){clearPlayHint();return}
  /* 1. deneme: doğrudan playVideo */
  try{player.playVideo()}catch(e){}
  autoplayGuardTimer=setTimeout(function(){
   if(nonce!==seekNonce||ttsFallback||translationPlaybackHold||!player||!playerIsReady)return;
   var st2=-1;try{st2=global.YT&&player.getPlayerState?player.getPlayerState():-1}catch(e){}
   if(st2===1||st2===3){clearPlayHint();return}
   /* 2. deneme: Chrome autoplay engelini aşmak için sessiz başlatıp sesi geri açmayı dene */
   var wantSound=!muted&&!ownVoiceOn&&!guideVoiceOn&&!turkishVoiceOn&&studyMode!=="shadow";
   try{player.mute();player.playVideo()}catch(e){}
   autoplayGuardTimer=setTimeout(function(){
    if(nonce!==seekNonce||ttsFallback||translationPlaybackHold||!player||!playerIsReady)return;
    var st3=-1;try{st3=global.YT&&player.getPlayerState?player.getPlayerState():-1}catch(e){}
    if(st3===1||st3===3){
     if(wantSound){
      try{player.unMute()}catch(e){}
      setTimeout(function(){
       var st4=-1;try{st4=global.YT&&player.getPlayerState?player.getPlayerState():-1}catch(e){}
       if(st4!==1&&st4!==3){try{player.mute();player.playVideo()}catch(e){}showPlayHint("unmute")}
       else clearPlayHint();
      },300);
     }
     return;
    }
    showPlayHint("tap");
   },500);
  },500);
 },1100);
}
function resetPlayer(){clearPlayHint();clearTtsFallback();ttsFallback=false;playerIsReady=false;pendingSeek=null;stopOwnVoiceAudio();cancelGuideVoice();cancelTurkishVoice();try{if(player&&player.destroy)player.destroy()}catch(e){}player=null;playerVideoId="";playerReady=null;var old=$("ytPlayer"),host=old&&old.parentNode;if(host){var n=document.createElement("div");n.id="ytPlayer";n.className="yt-player";n.setAttribute("aria-label","YouTube video oynatıcı");host.replaceChild(n,old)}var loadBox=$("playerLoading");if(loadBox)loadBox.innerHTML='<span class="yt-spinner"></span><b>Video hazırlanıyor…</b>'}
function createPlayer(id){if(!navigator.onLine)return Promise.reject(new Error("offline"));if(player&&playerVideoId===id)return playerReady||Promise.resolve(player);resetPlayer();playerVideoId=id;$("playerLoading").hidden=false;function mountWithHost(hostUrl){return new Promise(function(resolve,reject){var settled=false,watchTimer=setTimeout(function(){if(settled)return;settled=true;var err=new Error("YouTube oynatıcı zaman aşımına uğradı.");err.youtubeCode=0;reject(err)},9500);var old=$("ytPlayer"),parent=old&&old.parentNode;if(parent&&old.tagName!=="DIV"){var fresh=document.createElement("div");fresh.id="ytPlayer";fresh.className="yt-player";fresh.setAttribute("aria-label","YouTube video oynatıcı");parent.replaceChild(fresh,old)}player=new YT.Player("ytPlayer",{host:hostUrl,videoId:id,playerVars:{playsinline:1,rel:0,cc_load_policy:0,controls:0,enablejsapi:1,origin:location.origin&&location.origin!=="null"?location.origin:undefined,widget_referrer:location.href},events:{onReady:function(ev){if(settled)return;settled=true;playerIsReady=true;clearTimeout(watchTimer);try{var fr=ev&&ev.target&&ev.target.getIframe&&ev.target.getIframe();if(fr){fr.referrerPolicy="strict-origin-when-cross-origin";fr.setAttribute("allow","autoplay; encrypted-media; picture-in-picture; fullscreen")}}catch(e){}$("playerLoading").hidden=true;if(studyMode==="shadow")forceShadowMute();else if(ownVoiceOn||guideVoiceOn||turkishVoiceOn)forceOwnVoiceMute();else if(!muted){try{player.unMute()}catch(e){}}resolve(player);startTicker();if(pendingSeek){var ps=pendingSeek;pendingSeek=null;seek(ps.sec,ps.play)}},onStateChange:function(ev){if(translationPlaybackHold){try{player.pauseVideo()}catch(e){}return}if(ev&&ev.data===1)clearPlayHint();if(studyMode==="shadow")forceShadowMute();else if(ownVoiceOn)handleOwnVoicePlayerState();else if(guideVoiceOn)handleGuidePlayerState();else if(turkishVoiceOn)handleTurkishPlayerState();updatePlayButton()},onError:function(ev){clearTimeout(watchTimer);var code=ev&&+ev.data||0,message=code===101||code===150?"Video sahibi başka uygulamalarda oynatmayı kapattı.":"YouTube oynatıcı hatası "+code;if(settled){activateTtsFallback(message);return}settled=true;var err=new Error(message);err.youtubeCode=code;reject(err)}}});try{var fr0=player&&player.getIframe&&player.getIframe();if(fr0){fr0.referrerPolicy="strict-origin-when-cross-origin";fr0.setAttribute("allow","autoplay; encrypted-media; picture-in-picture; fullscreen")}}catch(e){}})}playerReady=loadYT().then(function(){return mountWithHost("https://www.youtube.com").catch(function(err){if(err&&(err.youtubeCode===101||err.youtubeCode===150))throw err;try{if(player&&player.destroy)player.destroy()}catch(e){}player=null;return mountWithHost("https://www.youtube-nocookie.com")})}).catch(function(error){return activateTtsFallback(error&&(error.youtubeCode===101||error.youtubeCode===150)?"Video sahibi başka uygulamalarda oynatmayı kapattı.":"YouTube oynatıcı başlatılamadı.")});return playerReady}
async function metaFromPlayer(id){var p=null,info={};try{p=await createPlayer(id)}catch(e){}if(p){for(var i=0;i<20;i++){var d=0;try{d=Math.floor(+p.getDuration()||0);info=p.getVideoData&&p.getVideoData()||info}catch(e){}if(d>0)return{videoId:id,title:String(info.title||("YouTube "+id)),author:String(info.author||""),durationSeconds:d,verifiedAt:Date.now()};await new Promise(function(r){setTimeout(r,250)})}}try{var response=await fetch("https://www.youtube.com/oembed?url="+encodeURIComponent(studyApi.canonical(id))+"&format=json",{mode:"cors",credentials:"omit"});if(response.ok){var data=await response.json();info={title:data.title||info.title,author:data.author_name||info.author}}}catch(e){}return{videoId:id,title:String(info.title||("YouTube "+id)),author:String(info.author||""),durationSeconds:0,durationPending:true,verifiedAt:Date.now()}}
function isPlayerPlaying(){var playing=ttsFallback?ttsPlaying:false;try{if(!ttsFallback)playing=!!(player&&global.YT&&player.getPlayerState()===YT.PlayerState.PLAYING)}catch(e){}return!!playing}global.dhMedyaCaliyor=isPlayerPlaying;/* dh-olay: video oynarken etkin süre sayılsın */
function localDayKey(){var d=new Date(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return d.getFullYear()+"-"+m+"-"+day}
function markYoutubeDayComplete(){
 try{
  var today=localDayKey(),planKey="dh-gun-plan-"+today,plan=JSON.parse(localStorage.getItem(planKey)||"null"),now=Date.now();
  if(!plan||!Array.isArray(plan.adimlar))plan={olusturuldu:now,gun:today,dinlenme:false,adimlar:[{id:"youtube-day",tip:"video",etiket:"YouTube video çalışması",href:"./youtube-egitim.html",hedef:1,yapilan:1}]};
  else plan.adimlar.forEach(function(step){step.yapilan=Math.max(1,+step.hedef||1)});
  plan.youtubeTamamlandi=true;plan.youtubeTamamlanmaZamani=now;localStorage.setItem(planKey,JSON.stringify(plan));
  var trackerKey="dh-study-tracker-v1",tracker=JSON.parse(localStorage.getItem(trackerKey)||"null")||{days:{}};tracker.days=tracker.days||{};var row=tracker.days[today]||{date:today,lessons:0,minutes:0,sentences:0,videos:0,reviews:0,errors:0,speaking:0},proofKey="dh-youtube-day-proof-"+today;
  if(!localStorage.getItem(proofKey)){row.videos=Math.max(1,+row.videos||0);row.lessons=Math.max(1,+row.lessons||0);localStorage.setItem(proofKey,String(videoId||"youtube")+":"+now)}tracker.days[today]=row;localStorage.setItem(trackerKey,JSON.stringify(tracker));
  try{global.dispatchEvent(new CustomEvent("dh-plan-updated",{detail:plan}));global.dispatchEvent(new CustomEvent("dh-study-updated",{detail:row}));}catch(e){}
 }catch(e){console.warn("YouTube günlük çalışma kaydı oluşturulamadı",e)}
}
function nativeFullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement||null}
function isVideoFullscreen(){var shell=$("videoShell"),node=nativeFullscreenElement();return!!(shell&&(pseudoFullscreen||node===shell||shell.classList.contains("is-pseudo-fullscreen")))}
function clearFullscreenHide(){clearTimeout(fullscreenHideTimer);fullscreenHideTimer=null}
function updateFullscreenButtons(){var on=isVideoFullscreen(),buttons=[$("fullscreenToggle"),$("focusMode")];buttons.forEach(function(b){if(!b)return;b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",on?"Tam ekrandan çık":"Videoyu tam ekran yap");b.title=on?"Tam ekrandan çık":"Videoyu tam ekran yap";b.textContent=on?"⤢":"⛶"})}
function scheduleFullscreenHide(){var shell=$("videoShell");if(!shell||!isVideoFullscreen()||!isPlayerPlaying()||shell.classList.contains("is-drawer-open")){clearFullscreenHide();if(shell)shell.classList.remove("is-controls-hidden");return}if(fullscreenHideTimer)return;fullscreenHideTimer=setTimeout(function(){fullscreenHideTimer=null;if(isVideoFullscreen()&&isPlayerPlaying()&&!shell.classList.contains("is-drawer-open"))shell.classList.add("is-controls-hidden")},2400)}
function revealFullscreenControls(){var shell=$("videoShell");if(!shell||!isVideoFullscreen())return;shell.classList.remove("is-controls-hidden");scheduleFullscreenHide()}
function syncFullscreenViewportGap(){var shell=$("videoShell");if(!shell)return;var gap=0,v=global.visualViewport;if(isVideoFullscreen()&&v){gap=Math.max(0,Math.round(global.innerHeight-v.height-v.offsetTop));if(gap>180)gap=0}shell.style.setProperty("--yt-mobile-ui-bottom",gap+"px")}
function syncFullscreenToolStates(){var caption=$("fsCaptionState"),speed=$("fsSpeedState"),sound=$("fsSoundState");if(caption)caption.textContent=captionOn?"Açık":"Kapalı";if(speed)speed.textContent=$("speedToggle")?$("speedToggle").textContent:"1×";if(sound)sound.textContent=muted?"Kapalı":"Açık"}
function restoreFullscreenDrawerNode(){if(!fullscreenDrawerNode||!fullscreenDrawerOrigin)return;var o=fullscreenDrawerOrigin;try{o.parent.insertBefore(fullscreenDrawerNode,o.next&&o.next.parentNode===o.parent?o.next:null)}catch(e){}fullscreenDrawerNode=null;fullscreenDrawerOrigin=null}
function portalFullscreenModal(modal){if(!modal||modal.hidden||!isVideoFullscreen()||modal.parentNode===$("videoShell"))return;fullscreenModalOrigins.push({node:modal,parent:modal.parentNode,next:modal.nextSibling});$("videoShell").appendChild(modal);revealFullscreenControls()}
function restoreFullscreenModals(){fullscreenModalOrigins.splice(0).forEach(function(o){try{o.parent.insertBefore(o.node,o.next&&o.next.parentNode===o.parent?o.next:null)}catch(e){}})}
function closeFullscreenDrawer(){var shell=$("videoShell"),drawer=$("fullscreenDrawer"),menu=$("fullscreenToolMenu");restoreFullscreenDrawerNode();if(drawer)drawer.hidden=true;if(menu)menu.hidden=true;if(shell)shell.classList.remove("is-drawer-open");["fullscreenToolsToggle","fullscreenStudyPanel","fullscreenTranscriptPanel"].forEach(function(id){var b=$(id);if(b){b.classList.remove("is-active");b.setAttribute("aria-expanded","false")}})}
function openFullscreenTools(){if(!isVideoFullscreen())return;var menu=$("fullscreenToolMenu"),shell=$("videoShell"),toggle=$("fullscreenToolsToggle");if(!menu||!shell)return;var opening=menu.hidden;closeFullscreenDrawer();if(opening){syncFullscreenToolStates();menu.hidden=false;shell.classList.add("is-drawer-open");toggle.classList.add("is-active");toggle.setAttribute("aria-expanded","true")}revealFullscreenControls()}
function openFullscreenDrawer(kind){if(!isVideoFullscreen())enterPseudoFullscreen();var node=kind==="transcript"?document.querySelector(".yt-transcript-panel"):$("controlRail"),drawer=$("fullscreenDrawer"),body=$("fullscreenDrawerBody"),menu=$("fullscreenToolMenu"),shell=$("videoShell");if(!node||!drawer||!body)return;if(fullscreenDrawerNode===node&&!drawer.hidden){closeFullscreenDrawer();return}closeFullscreenDrawer();if(menu)menu.hidden=true;fullscreenDrawerOrigin={parent:node.parentNode,next:node.nextSibling};fullscreenDrawerNode=node;body.appendChild(node);$("fullscreenDrawerTitle").textContent=kind==="transcript"?"Transkript · cümle seç":"Çalışma araçları";drawer.hidden=false;shell.classList.add("is-drawer-open");var b=$(kind==="transcript"?"fullscreenTranscriptPanel":"fullscreenStudyPanel");if(b){b.classList.add("is-active");b.setAttribute("aria-expanded","true")}revealFullscreenControls()}
function syncFullscreenUi(){var shell=$("videoShell");if(!shell)return;syncFullscreenViewportGap();var layer=$("captionLayer"),overlayBtn=$("captionOverlayToggle");if(!isVideoFullscreen()){closeFullscreenDrawer();restoreFullscreenModals();clearFullscreenHide();shell.classList.remove("is-controls-hidden");if(layer)layer.classList.remove("is-overlay-hidden")}else{revealFullscreenControls();if(layer&&overlayBtn&&!layer.hidden){layer.classList.add("is-overlay-hidden");overlayBtn.setAttribute("aria-pressed","false");overlayBtn.classList.remove("is-active")}}updateFullscreenButtons();syncFullscreenToolStates()}
function enterPseudoFullscreen(){var shell=$("videoShell");if(!shell)return;pseudoFullscreen=true;document.body.classList.add("yt-video-pseudo-fullscreen");shell.classList.add("is-pseudo-fullscreen");syncFullscreenUi()}
function exitPseudoFullscreen(){var shell=$("videoShell");closeFullscreenDrawer();pseudoFullscreen=false;document.body.classList.remove("yt-video-pseudo-fullscreen");if(shell)shell.classList.remove("is-pseudo-fullscreen","is-controls-hidden","is-drawer-open");syncFullscreenUi()}
function enterVideoFullscreen(){var shell=$("videoShell");if(!shell)return;var request=shell.requestFullscreen||shell.webkitRequestFullscreen;if(!request){enterPseudoFullscreen();return}try{var result=request.call(shell);if(result&&typeof result.catch==="function")result.catch(enterPseudoFullscreen)}catch(e){enterPseudoFullscreen()}}
function exitVideoFullscreen(){if(pseudoFullscreen){exitPseudoFullscreen();return}var exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)try{var result=exit.call(document);if(result&&typeof result.catch==="function")result.catch(function(){})}catch(e){}else exitPseudoFullscreen()}
function toggleVideoFullscreen(){if(isVideoFullscreen())exitVideoFullscreen();else enterVideoFullscreen()}
function updatePlayButton(){var b=$("playToggle"),playing=isPlayerPlaying();if(playing&&turkishVoiceOn&&studyMode!=="shadow"){var now=0;try{now=+player.getCurrentTime()||0}catch(e){}syncTurkishVoice(findActive(now),now,false)}if(b){b.textContent=playing?"❚❚":"▶";b.classList.toggle("is-active",playing);b.setAttribute("aria-pressed",String(playing))}var sound=$("soundToggle");if(sound){sound.classList.toggle("is-active",!muted);sound.setAttribute("aria-pressed",String(!muted))}if(isVideoFullscreen()){if(playing)scheduleFullscreenHide();else revealFullscreenControls()}}
function playPause(){if(translationPlaybackHold)return;guideHoldIndex=-1;turkishHoldIndex=-1;autoPausedIndex=-1;if(!player||(!playerIsReady&&!ttsFallback)){if(videoId&&navigator.onLine){pendingSeek={sec:(study&&study.segments&&study.segments[Math.max(0,active)]?+study.segments[Math.max(0,active)].startSeconds||0:0),play:true};if(!player)createPlayer(videoId).catch(function(){})}return}try{if(studyMode==="shadow")forceShadowMute();else if(ownVoiceOn||guideVoiceOn||turkishVoiceOn)forceOwnVoiceMute();else if(!muted&&player.unMute)player.unMute();var playing=ttsFallback?ttsPlaying:(global.YT&&player.getPlayerState()===YT.PlayerState.PLAYING);if(playing){clearPlayHint();player.pauseVideo();if(turkishVoiceOn)cancelTurkishVoice()}else{clearPlayHint();markYoutubeDayComplete();player.playVideo();ensurePlayStarted()}updatePlayButton()}catch(e){}}
function seek(sec,play){if(translationPlaybackHold)play=false;guideHoldIndex=-1;turkishHoldIndex=-1;autoPausedIndex=-1;var at=Math.max(0,+sec||0);if(!player||(!playerIsReady&&!ttsFallback)){pendingSeek={sec:at,play:play};if(!player&&videoId&&navigator.onLine)createPlayer(videoId).catch(function(){});return}if(play!==false)markYoutubeDayComplete();var token=++seekNonce;lastSeekAt=Date.now();function apply(doSeek){if(!player||token!==seekNonce)return;try{if(doSeek)player.seekTo(at,true);if(play!==false){if(!muted&&!ownVoiceOn&&!guideVoiceOn&&!turkishVoiceOn&&studyMode!=="shadow"&&player.unMute)player.unMute();player.playVideo()}}catch(e){}}apply(true);if(play!==false)ensurePlayStarted();setTimeout(function(){if(!player||token!==seekNonce||ttsFallback)return;try{var actual=+player.getCurrentTime()||0,stateNow=global.YT&&player.getPlayerState?player.getPlayerState():-1;if(stateNow===YT.PlayerState.BUFFERING)return;if(Math.abs(actual-at)>1.2)apply(true);else if(play!==false&&stateNow!==YT.PlayerState.PLAYING)apply(false)}catch(e){}},380)}
function setLoop(on){if(on&&!hasExactTiming()){loopOn=false;loopIndex=-1;var blocked=$("loopToggle");if(blocked){blocked.classList.remove("is-active");blocked.setAttribute("aria-pressed","false");blocked.setAttribute("data-loop-state","passive")}showTimingRequired();return}loopOn=!!on;loopIndex=loopOn&&active>=0?active:-1;var b=$("loopToggle");b.classList.toggle("is-active",loopOn);b.setAttribute("aria-pressed",String(loopOn));b.setAttribute("data-loop-state",loopOn?"active":"passive");b.setAttribute("aria-label",loopOn?"Cümle tekrarı açık; kapat":"Cümle tekrarını aç");if(loopOn&&loopIndex>=0&&study)seek(study.segments[loopIndex].startSeconds,true)}
function findActive(sec){if(!study||!study.segments.length)return-1;var a=study.segments,lo=0,hi=a.length-1,best=-1;while(lo<=hi){var m=(lo+hi)>>1;if(+a[m].startSeconds<=sec+.04){best=m;lo=m+1}else hi=m-1}if(best<0)return-1;return sec<=segmentEnd(best)+.04?best:-1}
function segmentEnd(i){if(!study||!study.segments[i])return 0;var x=study.segments[i],start=+x.startSeconds||0,end=+x.endSeconds||0;if(end<=start+.18)end=start+2;return Math.max(start+.18,end)}
function startTicker(){clearInterval(tick);tick=setInterval(function(){if(!player)return;var now=0,dur=0,stNow=1;try{now=+player.getCurrentTime()||0;dur=+player.getDuration()||0;if(!ttsFallback&&global.YT&&player.getPlayerState)stNow=player.getPlayerState()}catch(e){}$("currentTime").textContent=time(now);$("durationTime").textContent=time(dur);var pct=dur?Math.min(100,now/dur*100):0;$("timelineFill").style.width=pct+"%";$("timelineThumb").style.left=pct+"%";if($("alignCursor")&&dur)$("alignCursor").style.left=pct+"%";if(study&&study.segments.length){if(loopOn&&loopIndex>=0&&study.segments[loopIndex]){var lx=study.segments[loopIndex],ls=+lx.startSeconds||0,le=segmentEnd(loopIndex);if(active!==loopIndex)setActive(loopIndex,false);updateKaraoke(now,lx);if(ownVoiceOn&&studyMode!=="shadow")syncOwnVoice(loopIndex,now);else if(guideVoiceOn&&studyMode!=="shadow")syncGuideVoice(loopIndex,now);if(shadowOnePass&&studyMode==="shadow"){if(now>=le-.05){try{player.pauseVideo()}catch(e){}}}else if(stNow!==3&&Date.now()-lastSeekAt>950&&(now>=le-.1||now<ls-.45))seek(ls,true)}else{var i=findActive(now);if(i>=0&&i!==active){setActive(i,true);autoPausedIndex=-1}if(i<0){$("captionEN").textContent="";$("captionTR").textContent=""}else{var x=study.segments[i],end=segmentEnd(i);updateKaraoke(now,x);if(ownVoiceOn&&studyMode!=="shadow")syncOwnVoice(i,now);else if(guideVoiceOn&&studyMode!=="shadow")syncGuideVoice(i,now);if(autoPause&&autoPausedIndex!==i&&now>=end-.08){autoPausedIndex=i;try{player.pauseVideo()}catch(e){}}}}if(guideVoiceOn&&studyMode!=="shadow"&&guideHoldIndex<0&&guidePlayingIndex>=0&&guideUtterance&&study.segments[guidePlayingIndex]&&guideVoiceKey===keyOf(study.segments[guidePlayingIndex])&&now>=segmentEnd(guidePlayingIndex)-.08){guideHoldIndex=guidePlayingIndex;try{player.pauseVideo()}catch(e){}}if(turkishVoiceOn&&studyMode!=="shadow"&&turkishHoldIndex<0&&turkishPlayingIndex>=0&&turkishUtterance&&study.segments[turkishPlayingIndex]&&turkishVoiceKey===keyOf(study.segments[turkishPlayingIndex])&&now>=segmentEnd(turkishPlayingIndex)-.08){turkishHoldIndex=turkishPlayingIndex;try{player.pauseVideo()}catch(e){}}}updatePlayButton()},100)}
function karaokeHtml(text,current){var words=String(text||"").trim().split(/\s+/);return words.map(function(w,i){return'<span class="yt-karaoke-word'+(i<current?' is-spoken':i===current?' is-current':'')+'">'+esc(w)+'</span>'}).join("")}
function updateKaraoke(now,x){if(!captionOn||!showEN||!karaokeOn||!x)return;var words=String(x.transcriptEN||"").trim().split(/\s+/),span=Math.max(.3,(+x.endSeconds||+x.startSeconds+2)-+x.startSeconds),idx=Math.min(words.length-1,Math.max(0,Math.floor(((now-+x.startSeconds)/span)*words.length)));$("captionEN").innerHTML=karaokeHtml(x.transcriptEN,idx)}
function sentenceWords(text){/* Türkçe harfler (ç ğ ı ö ş ü â î û) kelimenin parçasıdır: eskiden "Cümlesinin" → "C" + "ümlesinin" diye bölünüp araya boşluk giriyordu */return String(text||"").split(/(\s+|[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû'’-]+)/).map(function(part){if(/^[A-Za-z][A-Za-z'-]*$/.test(part))return'<button type="button" class="yt-word" data-word="'+esc(part)+'">'+esc(part)+'</button>';return esc(part)}).join("")}

function minAllowedStart(idx){
 if(!study||!study.segments||idx<=0)return 0;
 var prev=study.segments[idx-1];
 return Math.round(((+prev.endSeconds||prev.startSeconds+0.2)+0.05)*100)/100;
}

function normalizeStudyTimelines(){
 if(!study||!study.segments)return;
 study.segments.forEach(function(x){
  x.startSeconds=Math.max(0,Math.round((+x.startSeconds||0)*100)/100);
  x.endSeconds=Math.max(x.startSeconds+0.2,Math.round((+x.endSeconds||x.startSeconds+2)*100)/100);
  x.timingVerified=true;
  x.timingConfidence=1;
  x.captionAligned=true;
 });
 study.segments.sort(function(a,b){return a.startSeconds-b.startSeconds});
 for(var i=0;i<study.segments.length-1;i++){
  var cur=study.segments[i],next=study.segments[i+1];
  if(cur.endSeconds>next.startSeconds){
   var span=next.endSeconds-next.startSeconds;
   next.startSeconds=Math.round((cur.endSeconds+0.05)*100)/100;
   next.endSeconds=Math.round((next.startSeconds+Math.max(0.2,span))*100)/100;
  }
 }
 if(study.source){
  study.source.exactTiming=true;
  study.source.timingVersion=6;
 }
}

function initAlignDraft(idx){
 if(!study||idx<0||!study.segments[idx])return;
 var x=study.segments[idx];
 alignDraft.index=idx;
 alignDraft.start=+x.startSeconds||0;
 alignDraft.end=segmentEnd(idx);
 alignDraft.origStart=+x.startSeconds||0;
 alignDraft.origEnd=segmentEnd(idx);
 alignDraft.dirty=false;
 updateTimelineAlignerUi();
}

function updateTimelineAlignerUi(){
 if(!study||active<0||!study.segments[active])return;
 var x=study.segments[active],dur=player&&player.getDuration?+player.getDuration()||0:0;
 if(!dur&&study.source)dur=+study.source.durationSeconds||0;
 if(dur<=0)return;

 if(alignDraft.index!==active){
  initAlignDraft(active);
  return;
 }

 var targetEl=$("alignTargetText"),block=$("alignSegmentBlock"),times=$("alignTimesText"),durEl=$("alignDurationText"),saveBtn=$("alignSaveBtn");
 if(targetEl){
  targetEl.textContent=(active+1)+". "+(x.transcriptEN||"—")+" ("+(x.translationTR||"")+")";
 }

 var st=alignDraft.start,en=alignDraft.end;
 var lengthSec=Math.max(0.2,en-st);

 var startPct=Math.max(0,Math.min(100,(st/dur)*100));
 var endPct=Math.max(startPct+0.3,Math.min(100,(en/dur)*100));

 if(block){
  block.style.left=startPct+"%";
  block.style.width=Math.max(0.6,endPct-startPct)+"%";
 }
 if(times){
  times.textContent=st.toFixed(1)+"s → "+en.toFixed(1)+"s";
 }
 if(durEl){
  durEl.textContent=lengthSec.toFixed(1)+" sn";
 }
 if(saveBtn){
  saveBtn.classList.toggle("has-changes",alignDraft.dirty);
  saveBtn.textContent=alignDraft.dirty?"✓ Zamanı Kaydet *":"✓ Zamanı Kaydet";
 }
}

function scrollTranscriptRow(row,smooth){var panel=$("panelScroll");if(!row||!panel||!panel.contains(row))return;var panelRect=panel.getBoundingClientRect(),rowRect=row.getBoundingClientRect(),target=panel.scrollTop+(rowRect.top-panelRect.top)-(panel.clientHeight-rowRect.height)/2;target=Math.max(0,Math.min(target,Math.max(0,panel.scrollHeight-panel.clientHeight)));if(panel.scrollTo)panel.scrollTo({top:target,behavior:smooth?"smooth":"auto"});else panel.scrollTop=target}
function updateMergeUi(){var b=$("mergeNextSentence"),available=!!(study&&active>=0&&active<study.segments.length-1);if(!b)return;b.disabled=!available;b.setAttribute("aria-disabled",String(!available));b.setAttribute("data-tooltip",available?"Aktif cümleyi bir sonraki transkript cümlesiyle birleştir":"Son cümleden sonra birleştirilecek satır yok")}
function setActive(i,follow){if(!study||!study.segments.length)return;i=Math.max(0,Math.min(study.segments.length-1,+i||0));var changed=i!==active;active=i;var x=study.segments[i],s=state(),k=keyOf(x);$("activeIndex").textContent="CÜMLE "+(i+1)+" / "+study.segments.length;$("learningEN").innerHTML=patternHtml(x.transcriptEN,x.patterns,sentenceWords);$("learningTR").textContent=x.translationTR||"";$("captionEN").innerHTML=showEN&&captionOn?(karaokeOn?karaokeHtml(x.transcriptEN,0):patternHtml(x.transcriptEN,x.patterns)):"";$("captionTR").textContent=showTR&&captionOn?x.translationTR:"";$("favoriteSentence").classList.toggle("is-favorite",!!s.favorites[k]);$("favoriteSentence").textContent=s.favorites[k]?"♥":"♡";$("markLearned").classList.toggle("is-active",!!s.learned[k]);$("markHard").classList.toggle("is-active",!!s.hard[k]);var sync=$("syncSentence");if(sync){sync.classList.add("is-synced");sync.textContent="▶⏱"}Array.prototype.forEach.call(document.querySelectorAll(".yt-segment.is-active"),function(n){n.classList.remove("is-active")});var row=document.querySelector('.yt-segment[data-index="'+i+'"]');if(row){row.classList.add("is-active");if(follow&&changed)scrollTranscriptRow(row,true)}if(changed){s.lastIndex=i;s.lastTime=+x.startSeconds||0;s.lastOpenedAt=Date.now();$("wordActionBar").hidden=true;selectedWord="";initAlignDraft(i);scheduleSave()}updateTimingUi();bindWordButtons();updateTimelineAlignerUi();updateExplanationButton();updateMergeUi();if(studyMode==="shadow"&&changed)renderShadowReady();if(studyMode==="dictation"&&changed)renderDictationReady();if(!$("grammarPanel").hidden)renderGrammar();renderVocabChips(x)}
function bindWordButtons(){Array.prototype.forEach.call(document.querySelectorAll(".yt-word"),function(b){b.onclick=function(){selectedWord=String(b.getAttribute("data-word")||"").toLowerCase().replace(/[^a-z'-]/g,"");$("selectedWord").textContent=selectedWord;$("wordActionBar").hidden=!selectedWord;if(global.DHWordPop&&DHWordPop.lookup)DHWordPop.lookup(selectedWord)}})}
function wrapExplanationWords(root){ // Gemini açıklama metnindeki kelimeleri tıklanabilir yapar (word popup için)
 if(!root||!root.nodeType)return;
 var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(node){
  var v=node.nodeValue,p=node.parentNode;
  if(!v||!/[A-Za-z]/.test(v))return;
  if(p&&p.closest&&p.closest("a,button,.yt-word,.dh-exp-reader-size,[data-dh-exp-set-size]"))return;
  /* Açıklama Türkçe: yalnız İngilizce bölümler tıklanabilir kelime olur; Türkçe metin olduğu gibi kalır */
  var html;
  if(global.DHAiMetin&&DHAiMetin.ingilizceAraliklar){
   var ar=DHAiMetin.ingilizceAraliklar(v),k=0;html="";
   if(!ar.length)return;
   ar.forEach(function(r){html+=esc(v.slice(k,r[0]))+'<span class="dh-en" lang="en">'+sentenceWords(v.slice(r[0],r[1]))+'</span>';k=r[1]});
   html+=esc(v.slice(k));
  } else html=sentenceWords(v);
  try{var frag=document.createRange().createContextualFragment(html);p.replaceChild(frag,node)}catch(e){}
 });
}
function highlight(text,q){if(!q)return esc(text);var safe=esc(text),needle=esc(q).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");try{return safe.replace(new RegExp("("+needle+")","ig"),"<mark>$1</mark>")}catch(e){return safe}}
/* ====================== "KONUŞMA YOK" İŞARETLERİ (KULLANICI ELLE EKLER) ======================
   study.gapMarkers: [{id,startSeconds,endSeconds}]. study.segments'e dokunmaz; SRS, kalıp bulma,
   pekiştirme, arama, PDF gibi cümle tabanlı hiçbir sistemi etkilemez — sadece transkript
   görünümünde zamanla ilgili bir not olarak gösterilir ve zamanı kullanıcı elle ayarlar. */
var gapEditingId="";
function findGap(id){return(study&&study.gapMarkers||[]).filter(function(g){return g.id===id})[0]}
function openGapAddModal(){
 if(!study||active<0)return;
 var next=study.segments[active+1],belowRadio=$("gapSourceBelow"),aboveRadio=document.querySelector('#gapAddForm input[name="gapSource"][value="above"]');
 belowRadio.disabled=!next;
 if(aboveRadio)aboveRadio.checked=true;
 $("gapAddSeconds").value="2";
 $("gapAddStatus").textContent="Seçtiğin taraftaki cümlenin süresi bu kadar kısalır; boşluk tam o süreyi kaplar.";
 $("gapAddModal").hidden=false;
}
function closeGapAddModal(){$("gapAddModal").hidden=true}
function submitGapAdd(){
 if(!study||active<0)return;
 var x=study.segments[active],next=study.segments[active+1];
 var requested=Math.max(.3,+$("gapAddSeconds").value||0);
 var source=(document.querySelector('#gapAddForm input[name="gapSource"]:checked')||{}).value||"above";
 var gap,take;
 if(source==="below"&&next){
  var avail=Math.max(0,(+next.endSeconds||0)-(+next.startSeconds||0)-.3);
  take=Math.min(requested,avail);
  if(take<.1){$("gapAddStatus").textContent="Alttaki cümlede bu kadar süre yok.";return}
  var origStart=+next.startSeconds||0;
  next.startSeconds=Math.round((origStart+take)*100)/100;
  gap={startSeconds:Math.round(origStart*100)/100,endSeconds:next.startSeconds};
 }else{
  var avail2=Math.max(0,(+x.endSeconds||0)-(+x.startSeconds||0)-.3);
  take=Math.min(requested,avail2);
  if(take<.1){$("gapAddStatus").textContent="Üstteki cümlede bu kadar süre yok.";return}
  var origEnd=+x.endSeconds||0;
  x.endSeconds=Math.round((origEnd-take)*100)/100;
  gap={startSeconds:x.endSeconds,endSeconds:Math.round(origEnd*100)/100};
 }
 gap.id="gap"+Date.now()+Math.random().toString(36).slice(2,6);
 study.gapMarkers=Array.isArray(study.gapMarkers)?study.gapMarkers:[];
 study.gapMarkers.push(gap);
 study.gapMarkers.sort(function(a,b){return a.startSeconds-b.startSeconds});
 gapEditingId="";closeGapAddModal();renderTranscript();setActive(active,false);scheduleSave();backupYouTubeNow();
}
function durLabel(sec){return(Math.round(Math.max(0,+sec||0)*10)/10).toFixed(1)+" sn"}
function segTimeHtml(x){return'<span class="yt-seg-time"><time class="yt-seg-start">'+time(x.startSeconds)+'</time><time class="yt-seg-end">–'+time(x.endSeconds)+'</time><small class="yt-seg-dur">'+durLabel((+x.endSeconds||0)-(+x.startSeconds||0))+'</small></span>'}
function neighborsOfGap(g){
 var prev=null,next=null;
 (study.segments||[]).forEach(function(x){
  if(+x.endSeconds<=+g.startSeconds+.05&&(!prev||+x.endSeconds>+prev.endSeconds))prev=x;
  if(+x.startSeconds>=+g.endSeconds-.05&&(!next||+x.startSeconds<+next.startSeconds))next=x;
 });
 return{prev:prev,next:next};
}
function gapRowHtml(g){
 if(gapEditingId===g.id)return'<div class="yt-gap-row is-editing" data-gap-id="'+esc(g.id)+'"><label>Başlangıç (sn)<input type="number" step="0.1" min="0" id="gapEditStart" value="'+(+g.startSeconds).toFixed(1)+'"></label><label>Bitiş (sn)<input type="number" step="0.1" min="0.1" id="gapEditEnd" value="'+(+g.endSeconds).toFixed(1)+'"></label><div class="yt-gap-edit-actions"><button class="yt-primary" type="button" data-gap-save="'+esc(g.id)+'">Kaydet</button><button type="button" data-gap-cancel="'+esc(g.id)+'">Vazgeç</button></div></div>';
 return'<div class="yt-gap-row" data-gap-id="'+esc(g.id)+'"><button type="button" class="yt-gap-seek" data-gap-seek="'+esc(g.id)+'">🔇 Konuşma yok · <time>'+time(g.startSeconds)+'</time>–<time>'+time(g.endSeconds)+'</time> · '+durLabel(g.endSeconds-g.startSeconds)+'</button><button type="button" class="yt-gap-edit" data-gap-edit="'+esc(g.id)+'" title="Zamanı düzenle" aria-label="Zamanı düzenle">✏️</button><button type="button" class="yt-gap-del" data-gap-del="'+esc(g.id)+'" title="Sil" aria-label="Sil">🗑</button></div>';
}
function wireGapRows(box){
 Array.prototype.forEach.call(box.querySelectorAll("[data-gap-seek]"),function(b){b.onclick=function(){var g=findGap(b.getAttribute("data-gap-seek"));if(g)seek(g.endSeconds,true)}});
 Array.prototype.forEach.call(box.querySelectorAll("[data-gap-edit]"),function(b){b.onclick=function(){gapEditingId=b.getAttribute("data-gap-edit");renderTranscript()}});
 Array.prototype.forEach.call(box.querySelectorAll("[data-gap-cancel]"),function(b){b.onclick=function(){gapEditingId="";renderTranscript()}});
 Array.prototype.forEach.call(box.querySelectorAll("[data-gap-save]"),function(b){b.onclick=function(){
  var g=findGap(b.getAttribute("data-gap-save"));if(!g)return;
  var neighbors=neighborsOfGap(g),prev=neighbors.prev,next=neighbors.next;
  var s=Math.max(0,+$("gapEditStart").value||0),e=Math.max(s+.2,+$("gapEditEnd").value||s+.2);
  if(prev)s=Math.max(s,(+prev.startSeconds||0)+.2);
  if(next)e=Math.min(e,(+next.endSeconds||e)-.2);
  if(e<=s)e=s+.2;
  g.startSeconds=Math.round(s*100)/100;g.endSeconds=Math.round(e*100)/100;
  if(prev)prev.endSeconds=g.startSeconds;
  if(next)next.startSeconds=g.endSeconds;
  study.gapMarkers.sort(function(a,b){return a.startSeconds-b.startSeconds});
  gapEditingId="";renderTranscript();setActive(active,false);scheduleSave();backupYouTubeNow();
 }});
 Array.prototype.forEach.call(box.querySelectorAll("[data-gap-del]"),function(b){b.onclick=function(){if(!global.confirm("Bu 'konuşma yok' işaretini silmek istiyor musun?"))return;var id=b.getAttribute("data-gap-del");study.gapMarkers=(study.gapMarkers||[]).filter(function(g){return g.id!==id});gapEditingId="";renderTranscript();scheduleSave();backupYouTubeNow()}});
}
function renderTranscript(){var box=$("transcriptList");if(!study){box.innerHTML="";return}var s=state(),q=searchText.trim().toLowerCase(),html=[],exact=hasExactTiming();var gaps=Array.isArray(study.gapMarkers)?study.gapMarkers.slice().sort(function(a,b){return a.startSeconds-b.startSeconds}):[],gi=0;study.segments.forEach(function(x,i){if(q&&(String(x.transcriptEN||"")+" "+String(x.translationTR||"")).toLowerCase().indexOf(q)<0)return;var k=keyOf(x);html.push('<button class="yt-segment'+(i===active?' is-active':'')+(s.learned[k]?' is-learned':'')+(ownVoiceRecords[k]?' has-shadow-audio':'')+(drillMode&&drillSel[k]?' is-drill-selected':'')+'" data-index="'+i+'" type="button"'+(drillMode?' aria-pressed="'+(drillSel[k]?"true":"false")+'"':'')+'>'+(drillMode?'<span class="yt-seg-side"><i class="yt-drill-check" aria-hidden="true"></i>'+segTimeHtml(x)+'</span>':segTimeHtml(x))+'<span class="yt-segment-main"><span class="yt-segment-en" lang="en">'+(searchText?highlight(x.transcriptEN,searchText):patternHtml(x.transcriptEN,x.patterns))+'</span><span class="yt-segment-tr" lang="tr">'+highlight(x.translationTR,searchText)+'</span>'+(ownVoiceRecords[k]?'<small class="yt-shadow-audio-badge">🎤 Shadow kaydı</small>':'')+ytBadgeHtml(x)+'</span></button>');if(!q){var nextStart=study.segments[i+1]?(+study.segments[i+1].startSeconds||0):Infinity;while(gi<gaps.length&&gaps[gi].startSeconds<nextStart){html.push(gapRowHtml(gaps[gi]));gi++}}});box.innerHTML=html.join("")||'<div class="yt-empty-mini">Aramayla eşleşen cümle yok.</div>';Array.prototype.forEach.call(box.querySelectorAll(".yt-segment"),function(b){b.onclick=function(){var idx=+b.getAttribute("data-index");if(drillMode){var dk=keyOf(study.segments[idx]);if(!String(study.segments[idx].transcriptEN||"").trim())return;if(drillSel[dk])delete drillSel[dk];else drillSel[dk]=true;b.classList.toggle("is-drill-selected",!!drillSel[dk]);b.setAttribute("aria-pressed",drillSel[dk]?"true":"false");updateDrillBar();return}setActive(idx,true);if(exact){seek(study.segments[idx].startSeconds,true);if(loopOn)setLoop(true)}else showTimingRequired()}});wireGapRows(box);$("sentenceCount").textContent=String(study.segments.length);updateActiveTabLabel();updatePatternMenu()}
function renderPhrases(){var box=$("phrasesPanel"),duration=+(study&&study.source&&study.source.durationSeconds)||0,patHtml=patternListHtml();box.innerHTML=patHtml+(study&&study.phrases||[]).map(function(x,i){var st=Math.max(0,+x.timestampSeconds||0),en=Math.min(duration||st+10,st+10);return'<article class="yt-phrase-card"><strong>'+esc(x.phrase)+'</strong><span>'+esc(x.meaningTR)+'</span><small>'+esc(x.exampleEN)+'</small><button type="button" data-phrase="'+i+'">▶ '+time(st)+' kesitini çalış</button></article>'}).join("")||'<div class="yt-empty-mini">Bu videoda ayrıca kaydedilmiş ifade yok.</div>';Array.prototype.forEach.call(box.querySelectorAll("[data-phrase]"),function(b){b.onclick=function(){var x=study.phrases[+b.getAttribute("data-phrase")],idx=findActive(+x.timestampSeconds||0);setActive(idx,true);setLoop(true)}});Array.prototype.forEach.call(box.querySelectorAll("[data-pat-index]"),function(b){b.onclick=function(){var idx=+b.getAttribute("data-pat-index");setActive(idx,true);if(hasExactTiming())seek(study.segments[idx].startSeconds,true)}})}
function renderQuiz(onlyWrong){var box=$("quizPanel"),s=state();s.quizWrong=s.quizWrong||{};var all=study&&study.quiz||[],wrongIdx=Object.keys(s.quizWrong).map(Number).filter(function(i){return all[i]}),list=onlyWrong?wrongIdx.map(function(i){return[i,all[i]]}):all.map(function(q,i){return[i,q]}),header=wrongIdx.length?'<button type="button" id="quizWrongOnly" class="yt-quiz-wrong-btn">🔁 Yanlışları tekrar sor ('+wrongIdx.length+")</button>":"";box.innerHTML=header+(list.map(function(pair){var i=pair[0],q=pair[1];return'<article class="yt-quiz-card" data-qi="'+i+'"><strong>'+(i+1)+'. '+esc(q.questionTR)+'</strong><div class="yt-quiz-options">'+(q.options||[]).map(function(o,j){return'<button type="button" data-q="'+i+'" data-o="'+j+'">'+esc(o)+'</button>'}).join("")+'</div><p hidden>'+esc(q.explanationTR||"")+'</p></article>'}).join("")||'<div class="yt-empty-mini">Bu video için test bulunmuyor.</div>');var wb=$("quizWrongOnly");if(wb)wb.onclick=function(){renderQuiz(true)};Array.prototype.forEach.call(box.querySelectorAll("[data-q]"),function(b){b.onclick=function(){var qi=+b.getAttribute("data-q"),oi=+b.getAttribute("data-o"),q=study.quiz[qi],card=b.closest(".yt-quiz-card");Array.prototype.forEach.call(card.querySelectorAll("button"),function(o){o.disabled=true;o.classList.toggle("is-correct",+o.getAttribute("data-o")===+q.correctIndex)});if(oi!==+q.correctIndex){b.classList.add("is-wrong");s.quizWrong[qi]=true}else delete s.quizWrong[qi];scheduleSave();card.querySelector("p").hidden=false}})}
function renderWordbook(){if(!study)return;var words=state().words,keys=Object.keys(words).sort(),box=$("wordbookPanel");$("wordCount").textContent=String(keys.length);updateActiveTabLabel();box.innerHTML='<section class="yt-wordbook-head"><h3>Video kelime defteri</h3><p>Kelimeyi geçtiği cümle ve zaman damgasıyla saklar; IndexedDB ve bulut yedeğine dahildir.</p><div class="yt-wordbook-actions"><button type="button" id="wordbookExport">⇩ Markdown indir</button><button type="button" id="wordbookClear">Tümünü temizle</button></div></section>'+keys.map(function(k){var w=words[k];return'<article class="yt-word-card"><header><strong>'+esc(k)+'</strong><time>'+time(w.startSeconds)+'</time></header><p>'+esc(w.sentenceEN||"")+'</p><small>'+esc(w.sentenceTR||"")+'</small><footer><button type="button" data-word-seek="'+esc(k)+'">▶ Videoda aç</button><button type="button" data-word-explain="'+esc(k)+'">✦ Açıkla</button><button class="yt-word-remove" type="button" data-word-remove="'+esc(k)+'">Sil</button></footer></article>'}).join("")+(keys.length?"":'<div class="yt-empty-mini">İngilizce cümlede bir kelimeye dokunun ve “Kelime defterine ekle”yi seçin.</div>');Array.prototype.forEach.call(box.querySelectorAll("[data-word-seek]"),function(b){b.onclick=function(){var w=words[b.getAttribute("data-word-seek")];if(w){setActive(+w.index||0,true);seek(+w.startSeconds||0,true)}}});Array.prototype.forEach.call(box.querySelectorAll("[data-word-explain]"),function(b){b.onclick=function(){selectedWord=b.getAttribute("data-word-explain");askQuestion("Bu cümledeki ‘"+selectedWord+"’ kelimesini; anlamı, türü ve doğal kullanım kalıbıyla açıkla.");$("aiModal").hidden=false}});Array.prototype.forEach.call(box.querySelectorAll("[data-word-remove]"),function(b){b.onclick=function(){delete words[b.getAttribute("data-word-remove")];renderWordbook();scheduleSave()}});var ex=$("wordbookExport"),cl=$("wordbookClear");if(ex)ex.onclick=function(){downloadText(safeName(study.title)+"-kelime-defteri.md",wordbookMarkdown(),"text/markdown;charset=utf-8")};if(cl)cl.onclick=function(){if(keys.length&&confirm("Bu videonun kelime defteri temizlensin mi?")){state().words={};renderWordbook();scheduleSave()}}}
function saveWord(){if(!selectedWord||active<0)return;var x=study.segments[active];state().words[selectedWord]={word:selectedWord,index:active,startSeconds:+x.startSeconds||0,sentenceEN:x.transcriptEN,sentenceTR:x.translationTR,savedAt:Date.now()};renderWordbook();scheduleSave();$("saveSelectedWord").textContent="✓ Deftere eklendi";setTimeout(function(){if($("saveSelectedWord"))$("saveSelectedWord").textContent="＋ Kelime defterine ekle"},1500)}
function renderGrammar(){if(!study||active<0)return;var x=study.segments[active],cached=state().grammar[keyOf(x)]||"",box=$("grammarPanel");box.innerHTML='<section class="yt-grammar-hero"><h3>Bağlamlı dilbilgisi laboratuvarı</h3><p>Aktif cümlenin yapısını, kelime türlerini, kalıplarını ve doğal kullanımını Gemini ile inceler.</p><button id="analyzeGrammar" type="button">✦ Aktif cümleyi çözümle</button></section><div class="yt-grammar-result" id="grammarResult">'+(cached?esc(cached):"Henüz çözümleme yapılmadı.")+'</div>';$("analyzeGrammar").onclick=analyzeGrammar}
function analyzeGrammar(){if(active<0)return;var x=study.segments[active],out=$("grammarResult"),prompt=["Sen deneyimli bir İngilizce öğretmenisin.","Seviye: "+study.level,"Video bağlamındaki cümle: "+x.transcriptEN,"Türkçesi: "+x.translationTR,"Şu başlıklarla kısa ve net Türkçe çözümle: 1) Cümle yapısı 2) Kelime türleri 3) Önemli kalıp/collocation 4) Neden bu zaman/yapı 5) Aynı yapıyla iki doğal örnek. Markdown kullanma."].join("\n");out.textContent="Gemini cümleyi çözümlüyor…";out.classList.add("is-loading");if(!global.DHGemini||!DHGemini.ask){out.textContent="Gemini köprüsü yüklenmedi.";return}DHGemini.ask({title:"Video cümlesi · Dilbilgisi çözümleme",prompt:prompt,hint:"Gemini çözümlemesini buraya yapıştır…",autoApply:true,resume:{type:"youtube-grammar",videoId:videoId,sentenceKey:keyOf(x),sentenceIndex:active},parse:function(t){return String(t||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim()},onResult:function(t){out.classList.remove("is-loading");out.textContent=t||"Çözümleme alınamadı.";state().grammar[keyOf(x)]=t;scheduleSave()},onCancel:function(){out.classList.remove("is-loading");out.textContent="Çözümleme iptal edildi."}})}
function forceShadowMute(){try{if(player)player.mute()}catch(e){}var b=$("soundToggle");if(b){b.textContent="🔇";b.disabled=true;b.title="Shadowing sırasında yalnız görüntü oynar; video sesi kapalıdır."}}
function restoreSound(){if(ownVoiceOn||guideVoiceOn||turkishVoiceOn)return forceOwnVoiceMute();var b=$("soundToggle");if(b){b.disabled=false;b.title="";b.textContent=muted?"🔇":"🔊"}try{if(player){if(muted)player.mute();else player.unMute()}}catch(e){}}
function stopOwnVoiceAudio(){if(ownVoiceAudio){try{ownVoiceAudio.pause();ownVoiceAudio.currentTime=0}catch(e){}}ownVoiceAudio=null;if(ownVoiceUrl){try{URL.revokeObjectURL(ownVoiceUrl)}catch(e){}}ownVoiceUrl="";ownVoiceKey="";ownVoiceLastTime=-1}
function cancelGuideVoice(){try{if(global.speechSynthesis)speechSynthesis.cancel()}catch(e){}guideUtterance=null;guideVoiceKey="";guideVoiceLastTime=-1;guideHoldIndex=-1;guidePlayingIndex=-1}
function cancelTurkishVoice(){try{if(global.speechSynthesis)speechSynthesis.cancel()}catch(e){}turkishUtterance=null;turkishVoiceKey="";turkishVoiceLastTime=-1;turkishHoldIndex=-1;turkishPlayingIndex=-1}
function forceOwnVoiceMute(){try{if(player)player.mute()}catch(e){}var b=$("soundToggle");if(b){b.textContent="🔇";b.disabled=true;b.title="Kendi sesim seçiliyken YouTube'un orijinal sesi kapalıdır."}}
function forceOriginalFallback(){try{if(player)player.unMute()}catch(e){}var b=$("soundToggle");if(b){b.textContent="🔊";b.disabled=true;b.title="Bu cümlede Shadowing kaydınız olmadığı için orijinal ses kullanılıyor."}}
function updateAudioSourceUi(){var reverse=isReverse(),exact=hasExactTiming(),original=$("originalAudioMode"),guide=$("guideAudioMode"),own=$("ownAudioMode"),turkish=$("turkishAudioMode"),count=Object.keys(ownVoiceRecords).length;if($("ownAudioCount"))$("ownAudioCount").textContent=String(count);if(original){original.querySelector("span").textContent=reverse?"Orijinal Türkçe":"Orijinal ses";original.classList.toggle("is-active",!ownVoiceOn&&!guideVoiceOn&&!turkishVoiceOn);original.setAttribute("aria-pressed",String(!ownVoiceOn&&!guideVoiceOn&&!turkishVoiceOn))}if(guide){guide.hidden=!reverse;guide.innerHTML="🇬🇧 <span>"+(guideVoiceOn?"İngilizce seslendiriliyor":"İngilizce seslendir")+"</span>";guide.disabled=!exact;guide.classList.toggle("is-active",guideVoiceOn);guide.setAttribute("aria-pressed",String(guideVoiceOn));guide.title=exact?"Videonun sesini kısar, cümlelerin İngilizce karşılığını İngilizce sesle okur. Çeviri yoksa önce yapay zekâyla çevirir.":timingBlockedMessage()}if(own){own.querySelector("span").textContent=reverse?"Kendi İngilizcem":"Kendi sesim";own.disabled=!exact||!count;own.classList.toggle("is-active",ownVoiceOn);own.setAttribute("aria-pressed",String(ownVoiceOn));own.title=!exact?timingBlockedMessage():(count?(count+" cümlede kayıtlı Shadowing sesiniz var. Kayıtsız cümlelerde "+(reverse?"İngilizce rehber":"orijinal")+" ses kullanılır."):"Önce en az bir cümlede Shadowing kaydı oluşturun.")}if(turkish){turkish.textContent="TR Oku";turkish.setAttribute("aria-label","Türkçe metni Türkçe sesle oku");turkish.disabled=!exact||!("speechSynthesis" in global);turkish.classList.toggle("is-active",turkishVoiceOn);turkish.setAttribute("aria-pressed",String(turkishVoiceOn));turkish.title=!exact?timingBlockedMessage():"Videonun sesini kısar, Türkçe metni Türkçe sesle okur. Okuma bitmeden video sonraki cümleye geçmez."};var ct=$("controlTurkish");if(ct){ct.disabled=!exact||!("speechSynthesis" in global);ct.classList.toggle("is-active",turkishVoiceOn);ct.setAttribute("aria-pressed",String(turkishVoiceOn));ct.querySelector("span:last-child").textContent=turkishVoiceOn?"Orijinal sese dön":"Türkçe seslendir";ct.title=!exact?timingBlockedMessage():""};var ce=$("controlEnglish");if(ce){ce.hidden=!reverse;ce.disabled=!exact||!("speechSynthesis" in global);ce.classList.toggle("is-active",guideVoiceOn);ce.setAttribute("aria-pressed",String(guideVoiceOn));ce.querySelector("span:last-child").textContent=guideVoiceOn?"Orijinal sese dön":"İngilizce seslendir"};var ipucu=$("trSesIpucu");if(ipucu)ipucu.hidden=!(reverse&&exact&&!turkishVoiceOn&&!guideVoiceOn&&("speechSynthesis" in global))}
async function loadOwnVoiceRecords(){var requestedId=videoId;ownVoiceRecords={};stopOwnVoiceAudio();if(studyApi&&studyApi.allShadowAudio&&requestedId){var rows=await studyApi.allShadowAudio(requestedId).catch(function(){return[]});if(requestedId!==videoId||!study)return;rows.forEach(function(r){if(r&&r.sentenceKey&&r.blob)ownVoiceRecords[r.sentenceKey]=r})}if(ownVoiceOn&&!Object.keys(ownVoiceRecords).length)ownVoiceOn=false;updateAudioSourceUi();renderTranscript()}
function eksikIngilizce(){if(!study||!study.segments.length)return 0;return study.segments.filter(function(x){return String(x.translationTR||"").trim()&&!String(x.transcriptEN||"").trim()}).length}
async function ingilizceCeviriAlVeSeslendir(){await runTranslationWorkflow(false,false);if(study&&isReverse()&&!eksikIngilizce())setAudioSource("guide")}
function setAudioSource(source){var wantOwn=source==="own",wantGuide=source==="guide"&&isReverse(),wantTurkish=source==="turkish";if(wantGuide&&eksikIngilizce()){setTranslationMessage(eksikIngilizce()+" cümlenin İngilizce karşılığı yok; önce İngilizceye çeviriyoruz.",false);ingilizceCeviriAlVeSeslendir();return}if((wantOwn||wantGuide||wantTurkish)&&!hasExactTiming()){showTimingRequired();return}if(wantOwn&&!Object.keys(ownVoiceRecords).length){ownVoiceOn=false;guideVoiceOn=false;turkishVoiceOn=false;updateAudioSourceUi();return}ownVoiceOn=wantOwn;guideVoiceOn=wantGuide;turkishVoiceOn=wantTurkish;if(!wantOwn&&!wantGuide&&!wantTurkish)muted=false;stopOwnVoiceAudio();cancelGuideVoice();cancelTurkishVoice();updateAudioSourceUi();if(studyMode==="shadow")return forceShadowMute();var now=0;try{now=+player.getCurrentTime()||0;if(wantOwn||wantGuide||wantTurkish)player.playVideo()}catch(e){}if(ownVoiceOn){forceOwnVoiceMute();syncOwnVoice(findActive(now),now,true)}else if(guideVoiceOn){forceOwnVoiceMute();syncGuideVoice(findActive(now),now,true)}else if(turkishVoiceOn){forceOwnVoiceMute();syncTurkishVoice(findActive(now),now,true)}else restoreSound()}
/* İNGİLİZCE SESLENDİRME (Türkçe video): İngilizce karşılık, seçili İngilizce
   sesle okunur; okuma cümleden uzun sürerse video bekler (TR Oku ile aynı). */
function ingilizceSes(){try{var vs=speechSynthesis.getVoices?speechSynthesis.getVoices():[],g={};try{g=JSON.parse(localStorage.getItem("dh-voice:__global__")||"null")||{}}catch(e){}var t=g.name?vs.filter(function(v){return v.name===g.name})[0]:null;if(t&&/^en/i.test(t.lang||""))return t;var en=vs.filter(function(v){return /^en([-_]|$)/i.test(v.lang||"")});return en.filter(function(v){return /Google|Natural|Neural|Enhanced|Premium|Siri/i.test(v.name||"")&&/US|GB|en-us|en-gb/i.test(v.lang+v.name)})[0]||en[0]||null}catch(e){return null}}
function playGuideVoiceSegment(i,now){if(studyMode==="shadow"||!isReverse()||!study||!study.segments[i]||!("speechSynthesis" in global))return;var x=study.segments[i],k=keyOf(x),stamp=Date.now(),spoken=String(x.transcriptEN||"").trim();if(k===guideLastStartedKey&&stamp-guideLastStartedAt<900)return;cancelGuideVoice();guideLastStartedKey=k;guideLastStartedAt=stamp;guideVoiceKey=k;guideVoiceLastTime=now;guidePlayingIndex=i;forceOwnVoiceMute();if(!spoken)return;try{var u=new SpeechSynthesisUtterance(spoken),v=ingilizceSes();guideUtterance=u;u.lang="en-US";if(v){u.voice=v;u.lang=v.lang}u.rate=.92;u.pitch=1;function birak(){if(guideHoldIndex===i){guideHoldIndex=-1;try{if(player&&guideVoiceOn)player.playVideo()}catch(e){}}}u.onend=function(){if(guideUtterance===u)guideUtterance=null;birak()};u.onerror=function(){if(guideUtterance===u)guideUtterance=null;birak()};speechSynthesis.speak(u)}catch(e){}}
function syncGuideVoice(i,now,force){if(!guideVoiceOn||i<0)return;if(guideHoldIndex>=0)return;var x=study&&study.segments[i],k=x?keyOf(x):"",jumped=guideVoiceLastTime>=0&&now<guideVoiceLastTime-.45;if(!force&&!jumped&&guideUtterance&&guidePlayingIndex>=0&&guidePlayingIndex!==i){guideHoldIndex=guidePlayingIndex;try{player.pauseVideo()}catch(e){}return}forceOwnVoiceMute();if(force||k!==guideVoiceKey||jumped)playGuideVoiceSegment(i,now);guideVoiceLastTime=now}
function playTurkishVoiceSegment(i,now){if(!turkishVoiceOn||studyMode==="shadow"||!study||!study.segments[i]||!("speechSynthesis" in global))return;var x=study.segments[i],spoken=String(x.translationTR||"").trim(),k=keyOf(x),stamp=Date.now();if(k===turkishVoiceKey&&stamp-turkishLastStartedAt<900)return;cancelTurkishVoice();turkishLastStartedAt=stamp;turkishVoiceKey=k;turkishVoiceLastTime=now;turkishPlayingIndex=i;if(!spoken){forceOriginalFallback();return}forceOwnVoiceMute();try{var u=new SpeechSynthesisUtterance(spoken),voices=speechSynthesis.getVoices?speechSynthesis.getVoices():[],trVoices=voices.filter(function(v){return /^tr([-_]|$)/i.test(v.lang||"")}),voice=trVoices.filter(function(v){return /Google|Natural|Neural|Enhanced|Premium|Siri/i.test(v.name||"")})[0]||trVoices[0];turkishUtterance=u;u.lang="tr-TR";if(voice)u.voice=voice;u.rate=.95;u.pitch=1;function releaseHold(){if(turkishHoldIndex===i){turkishHoldIndex=-1;try{if(player&&turkishVoiceOn)player.playVideo()}catch(e){}}}u.onend=function(){if(turkishUtterance===u)turkishUtterance=null;releaseHold()};u.onerror=function(){if(turkishUtterance===u)turkishUtterance=null;releaseHold()};speechSynthesis.speak(u)}catch(e){}}
function syncTurkishVoice(i,now,force){if(!turkishVoiceOn||i<0)return;if(turkishHoldIndex>=0)return;var x=study&&study.segments[i],k=x?keyOf(x):"",jumped=turkishVoiceLastTime>=0&&(now<turkishVoiceLastTime-.45||now>turkishVoiceLastTime+.8);if(!force&&!jumped&&turkishUtterance&&turkishPlayingIndex>=0&&turkishPlayingIndex!==i){turkishHoldIndex=turkishPlayingIndex;try{player.pauseVideo()}catch(e){}return}if(force||k!==turkishVoiceKey||jumped)playTurkishVoiceSegment(i,now);turkishVoiceLastTime=now}
function playOwnVoiceSegment(i,now){if(!ownVoiceOn||studyMode==="shadow"||!study||!study.segments[i])return;var x=study.segments[i],k=keyOf(x),row=ownVoiceRecords[k];stopOwnVoiceAudio();ownVoiceKey=k;ownVoiceLastTime=now;if(!row||!row.blob){if(isReverse()){forceOwnVoiceMute();playGuideVoiceSegment(i,now)}else forceOriginalFallback();return}cancelGuideVoice();forceOwnVoiceMute();try{ownVoiceUrl=URL.createObjectURL(row.blob);var audio=new Audio(ownVoiceUrl);ownVoiceAudio=audio;var offset=Math.max(0,now-(+x.startSeconds||0));function start(){if(!ownVoiceOn||ownVoiceAudio!==audio||studyMode==="shadow")return;try{if(isFinite(audio.duration)&&audio.duration>0)audio.currentTime=Math.min(offset,Math.max(0,audio.duration-.05));audio.play().catch(function(){})}catch(e){}}if(audio.readyState>=1)start();else audio.addEventListener("loadedmetadata",start,{once:true})}catch(e){}}
function syncOwnVoice(i,now,force){if(!ownVoiceOn||i<0)return;var x=study&&study.segments[i],k=x?keyOf(x):"",hasOwn=!!ownVoiceRecords[k],jumped=ownVoiceLastTime>=0&&(now<ownVoiceLastTime-.45||now>ownVoiceLastTime+.8);if(hasOwn)forceOwnVoiceMute();else if(isReverse())forceOwnVoiceMute();else forceOriginalFallback();if(force||k!==ownVoiceKey||jumped)playOwnVoiceSegment(i,now);ownVoiceLastTime=now}
function handleOwnVoicePlayerState(){var playing=false,now=0;try{playing=global.YT&&player.getPlayerState()===YT.PlayerState.PLAYING;now=+player.getCurrentTime()||0}catch(e){}if(!playing){if(ownVoiceAudio)try{ownVoiceAudio.pause()}catch(e){};ownVoiceLastTime=-1}else syncOwnVoice(findActive(now),now,true)}
function handleGuidePlayerState(){var stateNow=-1,now=0;try{stateNow=global.YT&&player.getPlayerState();now=+player.getCurrentTime()||0}catch(e){}if(global.YT&&(stateNow===YT.PlayerState.PAUSED||stateNow===YT.PlayerState.ENDED)){if(guideHoldIndex<0)cancelGuideVoice()}else if(stateNow===YT.PlayerState.PLAYING)syncGuideVoice(findActive(now),now,false)}
function handleTurkishPlayerState(){var stateNow=-1,now=0;try{stateNow=global.YT&&player.getPlayerState();now=+player.getCurrentTime()||0}catch(e){}if(global.YT&&(stateNow===YT.PlayerState.PAUSED||stateNow===YT.PlayerState.ENDED)){if(turkishHoldIndex<0)cancelTurkishVoice()}else if(stateNow===YT.PlayerState.PLAYING)syncTurkishVoice(findActive(now),now,false)}
function persistShadowRecording(x,attempt){if(!recordedAudioBlob||!studyApi||!studyApi.saveShadowAudio)return Promise.resolve(null);var k=keyOf(x),savedVideoId=videoId,blob=recordedAudioBlob;return studyApi.saveShadowAudio(savedVideoId,k,blob,{startSeconds:x.startSeconds,endSeconds:x.endSeconds,transcriptEN:x.transcriptEN,durationSeconds:attempt&&attempt.elapsed,score:attempt&&attempt.textScore}).then(function(row){if(savedVideoId===videoId&&study){ownVoiceRecords[k]=row;updateAudioSourceUi();renderTranscript();var note=$("shadowSaveState");if(note)note.textContent="✓ Shadowing kaydı IndexedDB’ye kalıcı olarak kaydedildi."}return row}).catch(function(){var note=$("shadowSaveState");if(note)note.textContent="Ses kaydı kalıcı olarak saklanamadı.";return null})}
function stopShadowSync(){shadowSyncOn=false;clearTimeout(shadowSyncTimer);shadowSyncTimer=null;if(shadowPlaybackAudio){try{shadowPlaybackAudio.pause();shadowPlaybackAudio.currentTime=0}catch(e){}}shadowPlaybackAudio=null}
function startShadowSync(x){stopShadowSync();if(!recordedAudioUrl||studyMode!=="shadow")return;var xIndex=study&&study.segments?study.segments.indexOf(x):-1;if(xIndex<0)xIndex=active;shadowSyncOn=true;forceShadowMute();setLoop(true);function cycle(){if(!shadowSyncOn||studyMode!=="shadow"||active!==xIndex)return stopShadowSync();forceShadowMute();loopIndex=xIndex;seek(+x.startSeconds||0,true);try{if(shadowPlaybackAudio){shadowPlaybackAudio.pause();shadowPlaybackAudio.currentTime=0}shadowPlaybackAudio=new Audio(recordedAudioUrl);shadowPlaybackAudio.currentTime=0;shadowPlaybackAudio.play().catch(function(){})}catch(e){}var span=Math.max(.7,isReverse()?shadowTargetFor(x):segmentEnd(xIndex)-(+x.startSeconds||0));shadowSyncTimer=setTimeout(cycle,span*1000)}cycle()}
function setStudyMode(mode){if(/^(shadow|dictation)$/.test(mode)&&!requireEnglishSentence())return;if(/^(shadow|dictation)$/.test(mode)&&!hasExactTiming()){studyMode="watch";showTimingRequired();return}var previous=studyMode;studyMode=/^(shadow|dictation)$/.test(mode)?mode:"watch";if(previous==="shadow"&&studyMode!=="shadow"){stopShadowSync();setLoop(false);if(ownVoiceOn||guideVoiceOn||turkishVoiceOn)forceOwnVoiceMute();else restoreSound()}document.body.classList.toggle("yt-mode-shadow",studyMode==="shadow");document.body.classList.toggle("yt-mode-dictation",studyMode==="dictation");Array.prototype.forEach.call(document.querySelectorAll("[data-study-mode]"),function(b){var on=b.getAttribute("data-study-mode")===studyMode;b.classList.toggle("is-active",on);b.setAttribute("aria-selected",String(on))});if(studyMode==="watch"){$("practiceBox").hidden=true;if(ownVoiceOn||guideVoiceOn||turkishVoiceOn)forceOwnVoiceMute()}else if(studyMode==="shadow"){turkishVoiceOn=false;stopOwnVoiceAudio();cancelGuideVoice();cancelTurkishVoice();updateAudioSourceUi();forceShadowMute();setLoop(true);renderShadowReady()}else{if(ownVoiceOn||guideVoiceOn||turkishVoiceOn)forceOwnVoiceMute();renderDictationReady()}}
function renderShadowReady(){if(!requireEnglishSentence())return;if(!study||active<0)return;stopShadowSync();forceShadowMute();if(!loopOn||loopIndex!==active)setLoop(true);var reverse=isReverse(),x=study.segments[active],attempts=state().shadowAttempts[keyOf(x)]||[],target=shadowTargetFor(x);showPractice('<section class="yt-shadow-studio is-ready"><header><span class="yt-shadow-kicker">🎙 SHADOWING</span><span class="yt-shadow-status">∞ Video dönüyor</span></header><div class="yt-shadow-sentence"><strong lang="en">'+esc(x.transcriptEN)+'</strong><span lang="tr">'+esc(x.translationTR)+'</span></div><div class="yt-shadow-meta"><span>Hedef süre</span><b>'+target.toFixed(1)+' saniye</b></div><button class="yt-studio-record" id="shadowStartNow" type="button"><span aria-hidden="true">🎙</span><b>'+(reverse?'İngilizcemi kaydet':'Kaydı başlat')+'</b></button><div class="yt-shadow-quiet">🔇 Özgün video sesi kapalı</div><details class="yt-shadow-disclosure"><summary>ⓘ Nasıl çalışır?</summary><p>'+(reverse?'Türkçe video kesiti sessiz döner. Doğal İngilizce karşılığı siz seslendirirsiniz.':'Video kesiti sessiz ve sürekli döner. Sesiniz kaydedilir ve aynı görüntüyle eşleştirilir.')+' Kayıt bu cümleye bağlı olarak cihazınızda saklanır.</p><button class="yt-open-acoustic" id="openAcousticLab" type="button">〽 Ayrıntılı ses çalışması</button></details>'+(attempts.length?'<details class="yt-shadow-disclosure"><summary>Son çalışmalar <b>'+attempts.length+'</b></summary><div class="yt-attempts">'+attempts.slice(-3).reverse().map(function(a){return'<div class="yt-attempt-row"><span>'+new Date(a.at).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})+'</span><b>Doğruluk %'+a.textScore+' · Tamlık %'+a.completeness+'</b></div>'}).join("")+'</div></details>':'')+'</section>');$("shadowStartNow").onclick=startShadowing;$("openAcousticLab").onclick=openAudioLab}
function openAudioLab(){if(!study||active<0)return;try{if(player)player.pauseVideo()}catch(e){}var x=study.segments[active];$("audioLabSentence").textContent=x.transcriptEN;$("audioLabFrame").src="./sesdalga.html?embed=1&en="+encodeURIComponent(x.transcriptEN)+"&tr="+encodeURIComponent(x.translationTR||"");$("audioLabModal").hidden=false}
function closeAudioLab(){$("audioLabModal").hidden=true;$("audioLabFrame").src="about:blank";if(studyMode==="shadow"&&study){forceShadowMute();setLoop(true)}}
function renderDictationReady(){if(!requireEnglishSentence())return;if(!study||active<0)return;showPractice('<h3>⌨ Dikte modu</h3><p>Altyazı gizlenecek, aktif cümle sürekli çalacak. Hazır olduğunuzda başlayın.</p><button id="dictationStartNow" type="button">Dikteyi başlat</button>');$("dictationStartNow").onclick=startDictation}
function safeName(s){return String(s||"youtube-dersi").replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,90)||"youtube-dersi"}
function srtTime(sec){var ms=Math.max(0,Math.round((+sec||0)*1000)),h=Math.floor(ms/3600000);ms%=3600000;var m=Math.floor(ms/60000);ms%=60000;var s=Math.floor(ms/1000),x=ms%1000;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")+","+String(x).padStart(3,"0")}
function exportLanguage(){var el=document.querySelector('input[name="exportLanguage"]:checked');return el?el.value:"bilingual"}
function segmentText(x,lang,separator){if(lang==="original")return x.transcriptEN||"";if(lang==="translation")return x.translationTR||"";return(x.transcriptEN||"")+(separator||"\n")+(x.translationTR||"")}
function wordbookMarkdown(){var words=state().words,keys=Object.keys(words).sort();return"# "+study.title+" · Kelime Defteri\n\n"+keys.map(function(k){var w=words[k];return"## "+k+" · "+time(w.startSeconds)+"\n\n- "+w.sentenceEN+"\n- "+w.sentenceTR}).join("\n\n")}
function buildExport(format,lang){if(format==="srt")return study.segments.map(function(x,i){return(i+1)+"\n"+srtTime(x.startSeconds)+" --> "+srtTime(x.endSeconds)+"\n"+segmentText(x,lang,"\n")}).join("\n\n");var body="# "+study.title+"\n\n"+study.segments.map(function(x){return"## ["+time(x.startSeconds)+"]\n\n"+segmentText(x,lang,"\n\n")}).join("\n\n");if($("exportWordbook").checked&&Object.keys(state().words).length)body+="\n\n---\n\n"+wordbookMarkdown();return body}
function downloadText(name,textValue,type){var blob=new Blob(["\ufeff"+textValue],{type:type||"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000)}
function exportNow(){var format=(document.querySelector('input[name="exportFormat"]:checked')||{}).value||"pdf",lang=exportLanguage(),name=safeName(study.title);if(format==="srt")downloadText(name+".srt",buildExport("srt",lang),"application/x-subrip;charset=utf-8");else if(format==="md")downloadText(name+".md",buildExport("md",lang),"text/markdown;charset=utf-8");else{var w=window.open("","_blank");if(!w){alert("PDF penceresi engellendi. Açılır pencereye izin verin.");return}var rows=study.segments.map(function(x){return'<section><time>'+time(x.startSeconds)+'</time><p class="en">'+esc(lang==="translation"?"":x.transcriptEN)+'</p><p class="tr">'+esc(lang==="original"?"":x.translationTR)+'</p></section>'}).join("");var wb=$("exportWordbook").checked?Object.keys(state().words).map(function(k){return'<li><b>'+esc(k)+'</b> — '+esc(state().words[k].sentenceEN)+'</li>'}).join(""):"";w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(name)+'</title><style>body{font:15px Arial;max-width:850px;margin:36px auto;color:#182235}h1{font-size:25px}section{break-inside:avoid;border-bottom:1px solid #ddd;padding:11px 0}time{color:#65758b;font-size:11px}.en{font-weight:700}.tr{color:#56657a}@media print{button{display:none}}</style></head><body><button onclick="print()">PDF olarak yazdır / kaydet</button><h1>'+esc(study.title)+'</h1><p>'+esc(study.summaryTR||"")+'</p>'+rows+(wb?'<h2>Kelime defteri</h2><ul>'+wb+'</ul>':"")+'<script>setTimeout(function(){print()},300)<\/script></body></html>');w.document.close()}$("exportModal").hidden=true}
function renderProgress(){if(!study)return;var s=state(),learned=0;study.segments.forEach(function(x){if(s.learned[keyOf(x)])learned++});var total=study.segments.length,pct=total?learned/total*100:0;$("masteryLabel").textContent=learned+" / "+total+" öğrenildi";$("masteryBar").style.width=pct+"%"}
function renderStudy(data){study=studyApi.normalize(data);markYoutubeDayComplete();normalizeStudyTimelines();if(ttsFallback&&player){ttsDuration=Math.max(1,+(study.source&&study.source.durationSeconds)||0);ttsCurrent=Math.min(ttsCurrent,ttsDuration)}ownVoiceRecords={};stopOwnVoiceAudio();cancelGuideVoice();cancelTurkishVoice();guideVoiceOn=false;ownVoiceOn=false;turkishVoiceOn=false;var src=study.source||{},duration=+src.durationSeconds||0,reverse=isReverse(),translated=src.translationSource==="youtube-translated-caption",sourceLabel=src.transcriptMode==="youtube-direct"?"doğrudan YouTube zamanlı":src.transcriptMode==="youtube-pasted"?"YouTube’dan yapıştırılan zamanlı metin":"eski kayıt";document.body.classList.toggle("yt-source-tr",reverse);if($("videoLanguage"))$("videoLanguage").value=reverse?"tr":"en";updateAudioSourceUi();$("videoTitle").textContent=study.title;$("videoLevel").textContent=(study.level||"—")+" · "+(reverse?"TÜRKÇE VİDEO · YOUTUBE TRANSKRİPTİ":"YOUTUBE TRANSKRİPTİ");$("videoMeta").textContent=(src.author?src.author+" · ":"")+time(duration)+" · "+study.segments.length+" transkript satırı · "+(reverse?"TR özgün":"EN özgün")+(translated?" + YouTube çevirisi":" · çeviri yok")+" · "+sourceLabel;$("durationTime").textContent=time(duration);$("homeView").hidden=true;$("studyView").hidden=false;updateTimingUi();renderTranscript();renderPhrases();renderQuiz();renderProgress();var s=state(),idx=Math.max(0,Math.min(study.segments.length-1,+s.lastIndex||0));setActive(idx,false);renderWordbook();renderGrammar();setStudyMode(studyMode);loadOwnVoiceRecords();if(player&&navigator.onLine)seek(+s.lastTime||study.segments[idx].startSeconds,false);history.replaceState(null,"","./youtube-egitim.html?video="+encodeURIComponent(videoId)+previewParam())}
var renderStudyCore=renderStudy;
function resolveRequestedSentence(){
 if(launchApplied||!requestedLaunch||!study||!study.segments||!study.segments.length)return-1;
 if(requestedLaunch.videoId&&String(studyApi.videoId(requestedLaunch.videoId)||requestedLaunch.videoId)!==String(videoId))return-1;
 var rows=study.segments,index=-1;
 if(requestedLaunch.sentenceKey)index=rows.findIndex(function(row){return keyOf(row)===requestedLaunch.sentenceKey});
 if(index<0&&requestedLaunch.text){var wanted=ygNorm(requestedLaunch.text);index=rows.findIndex(function(row){return ygNorm(row.transcriptEN)===wanted})}
 if(index<0&&Number.isFinite(requestedLaunch.time)){var bestDistance=Infinity;rows.forEach(function(row,i){var distance=Math.abs((+row.startSeconds||0)-requestedLaunch.time);if(distance<bestDistance){bestDistance=distance;index=i}});if(bestDistance>2)index=-1}
 if(index<0&&Number.isInteger(requestedLaunch.index)&&requestedLaunch.index>=0&&requestedLaunch.index<rows.length)index=requestedLaunch.index;
 return index
}
function applyRequestedSentence(){
 var index=resolveRequestedSentence();if(index<0)return false;
 launchApplied=true;setActive(index,false);
 var x=study.segments[index],s=state();s.lastIndex=index;s.lastTime=+x.startSeconds||0;s.lastOpenedAt=Date.now();
 if(requestedLaunch.loop){loopOn=true;loopIndex=index;var b=$("loopToggle");if(b){b.classList.add("is-active");b.setAttribute("aria-pressed","true")}}
 scheduleSave();return true
}
renderStudy=function(data){var entering=$("studyView")&&$("studyView").hidden;if(lastSplitUndo&&lastSplitUndo.videoId!==videoId){lastSplitUndo=null;if($("undoSplit"))$("undoSplit").hidden=true}var result=renderStudyCore(data);applyRequestedSentence();var src=study&&study.source||{},meta=$("videoMeta");if(src.translationSource==="gemini-sentence-only"&&meta)meta.textContent=meta.textContent.replace(" · çeviri yok"," + Gemini cümle çevirisi").replace(" + YouTube çevirisi"," + Gemini cümle çevirisi");updateTranslationButton(study);if(entering)try{global.scrollTo({top:0,left:0,behavior:"auto"})}catch(e){global.scrollTo(0,0)}return result};
function textIdentity(x){return String(x&&x.transcriptEN||"").toLowerCase().replace(/[^a-z0-9']+/g," ").trim()+"|"+String(x&&x.translationTR||"").toLowerCase().replace(/[^a-z0-9çğıöşü']+/g," ").trim()}
function carryStudyState(oldStudy,newStudy,identityFn){if(!oldStudy||!newStudy)return newStudy;var idFn=identityFn||textIdentity;var oldSegments=Array.isArray(oldStudy.segments)?oldStudy.segments:[],map={};oldSegments.forEach(function(x){map[idFn(x)]=x});newStudy.segments.forEach(function(x){var old=map[idFn(x)];if(old&&old.sentenceKey)x.sentenceKey=old.sentenceKey});if(oldStudy.userState)newStudy.userState=oldStudy.userState;return newStudy}
async function alignCurrentCaptions(feedback){if(!study||!videoId||!navigator.onLine||!studyApi.alignWithOfficialCaptions)return 0;var button=$("refreshTiming"),oldText=button&&button.innerHTML;if(feedback&&button){button.disabled=true;button.innerHTML="⌛ <span>Altyazı aranıyor</span>";setTimingState("checking","YouTube zaman kodları kontrol ediliyor…")}try{var result=await studyApi.alignWithOfficialCaptions(study,videoId);if(result&&result.exact&&result.data){study=result.data;normalizeStudyTimelines();record=await studyApi.save(videoId,videoUrl,study);renderStudy(study);if(button){button.innerHTML="✓ <span>"+result.alignedCount+" cümle kesin eşleşti</span>";setTimeout(function(){if(button)button.innerHTML=oldText},2600)}return result.alignedCount}if(feedback){setTimingState("blocked","Kesin YouTube zaman kaynağı bulunamadı");showTimingRequired();if(button){button.innerHTML="! <span>SRT/VTT gerekli</span>";setTimeout(function(){if(button)button.innerHTML=oldText},3200)}}return 0}catch(e){if(feedback){setTimingState("blocked","Altyazı zamanları alınamadı");showTimingRequired()}return 0}finally{if(button){button.disabled=false;if(!feedback)button.innerHTML=oldText}}}
async function refreshTiming(){if(!study||!videoId)return;var button=$("refreshTiming"),oldText=button&&button.innerHTML;if(button){button.disabled=true;button.innerHTML="⌛ <span>YouTube transkripti yenileniyor</span>"}try{await analyze(videoId,videoUrl,isReverse()?"tr":"en")}finally{if(button){button.disabled=false;button.innerHTML=oldText}}}
async function importSubtitleFile(file){if(!study||!file)return;var button=$("importSubtitles"),oldText=button.innerHTML;button.disabled=true;button.innerHTML="⌛ <span>Dosya doğrulanıyor</span>";setTimingState("checking","SRT/VTT cümlelerle eşleştiriliyor…");try{var text=await file.text(),cues=studyApi.parseCaptionPayload(text);if(cues.length<2)throw new Error("Dosyada zaman kodlu altyazı bulunamadı.");var result=studyApi.alignSegmentsToCaptionCues(study,cues,"subtitle-file");if(!result||!result.exact)throw new Error(result&&result.errors&&result.errors[0]||"Bütün cümleler altyazıyla eşleşmedi.");study=result.data;study.source.subtitleFileName=file.name;normalizeStudyTimelines();record=await studyApi.save(videoId,videoUrl,study);renderStudy(study);button.innerHTML="✓ <span>Kesin senkron hazır</span>";setTimeout(function(){if(button)button.innerHTML=oldText},2600)}catch(e){setTimingState("blocked","Dosya kabul edilmedi · yanlış senkron kurulmadı");showPractice('<div class="yt-empty-mini"><h3>Altyazı eşleşmedi</h3><p>'+esc(e&&e.message||"Bütün cümlelerin zamanları doğrulanamadı.")+'</p><p class="yt-timing-help">Video ile aynı sürüme ve kaynak dile ait altyazıyı yükleyin. Sistem kısmi eşleşmeyi kabul etmez.</p></div>');button.innerHTML="! <span>Dosya eşleşmedi</span>";setTimeout(function(){if(button)button.innerHTML=oldText},3200)}finally{button.disabled=false;$("subtitleFile").value=""}}
function scheduleSave(){clearTimeout(saving);saving=setTimeout(saveNow,500)}
async function saveNow(){if(!study||!videoId)return;try{record=await studyApi.save(videoId,videoUrl,study);renderProgress();renderLibrary();if(global.DHCloudSync&&DHCloudSync.push)DHCloudSync.push().catch(function(){})}catch(e){}}
function cardHtml(r){var st=r.study&&r.study.userState||{},learned=Object.keys(st.learned||{}).length,segs=r.study&&r.study.segments||[],total=segs.length,pct=total?Math.min(100,learned/total*100):0,link=studyApi.canonical(r.videoId),seen=Math.min(total,Math.max(0,(+st.lastIndex||0)+(total?1:0))),missing=segs.some(function(x){return!String(x&&x.translationTR||"").trim()});return'<div class="yt-library-card'+(missing?" yt-library-card--missing":"")+'"><button class="yt-library-card-open" type="button" data-open-video="'+esc(r.videoId)+'"><span class="yt-library-thumb"><img src="https://i.ytimg.com/vi/'+esc(r.videoId)+'/mqdefault.jpg" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'no-thumb\')"><span class="yt-library-play">▶</span></span><strong>'+esc(r.title||"YouTube çalışması")+'</strong><small>'+esc(r.level||"")+(total?" · "+total+" cümle · "+seen+" görüldü":"")+(navigator.onLine?" · Buluta hazır":" · Çevrimdışı hazır")+(missing?' <span class="yt-library-missing-tag">· Tercüme eksik</span>':"")+'</small><span class="yt-card-progress"><i style="width:'+pct+'%"></i></span></button><div class="yt-library-card-footer"><span class="yt-library-url">'+esc(link)+'</span><a class="yt-library-watch" href="'+esc(link)+'" target="_blank" rel="noopener">▶ İzle</a></div></div>'}
async function renderLibrary(){var rows=await studyApi.all();$("libraryCount").textContent=String(rows.length);$("recentGrid").innerHTML=rows.slice(0,3).map(cardHtml).join("")||'<div class="yt-empty-mini">Henüz kayıtlı video yok. İlk YouTube adresini yukarıya ekleyin.</div>';$("drawerList").innerHTML=rows.map(function(r){return'<div class="yt-drawer-row">'+cardHtml(r)+'<button class="yt-delete-video" type="button" data-delete-video="'+esc(r.videoId)+'" aria-label="Videoyu sil">×</button></div>'}).join("")||'<div class="yt-empty-mini">Kitaplığınız boş.</div>';Array.prototype.forEach.call(document.querySelectorAll("[data-open-video]"),function(b){b.onclick=function(){openSaved(b.getAttribute("data-open-video"));closeLibrary()}});Array.prototype.forEach.call(document.querySelectorAll("[data-delete-video]"),function(b){b.onclick=async function(){var id=b.getAttribute("data-delete-video"),r=await studyApi.get(id);if(!confirm((r&&r.title||"Bu video")+" kitaplıktan silinsin mi?"))return;markVideoDeleted(id,r&&r.title);await studyApi.remove(id);await studyApi.mirrorNow();if(videoId===id)showHome();renderLibrary()}})}
function showHome(){translationPlaybackHold=false;clearInterval(tick);clearTimeout(shadowTimer);stopShadowMedia();stopShadowSync();closeAudioLab();setLoop(false);ownVoiceOn=false;guideVoiceOn=false;turkishVoiceOn=false;ownVoiceRecords={};stopOwnVoiceAudio();cancelGuideVoice();cancelTurkishVoice();updateAudioSourceUi();resetPlayer();study=null;record=null;videoId="";videoUrl="";active=-1;document.body.classList.remove("yt-source-tr","yt-timing-blocked");$("studyView").hidden=true;$("homeView").hidden=false;$("videoUrl").value="";if($("videoLanguage"))$("videoLanguage").value="auto";history.replaceState(null,"","./youtube-egitim.html")}
async function openSaved(id){translationPlaybackHold=false;var r=await studyApi.get(id);if(!r)return;record=r;videoId=id;videoUrl=r.url||studyApi.canonical(id);var src=r.study&&r.study.source||{},hasSegs=!!(r.study&&Array.isArray(r.study.segments)&&r.study.segments.length);if(navigator.onLine&&!isYouTubeTranscriptSource(src)&&!hasSegs){await analyze(id,videoUrl,String(src.language||src.sourceLanguage||"auto"));return}renderStudy(r.study);if(navigator.onLine)createPlayer(id).then(function(){var s=state();seek(+s.lastTime||0,false)}).catch(function(){$("playerLoading").innerHTML="<b>Video oynatılamadı; YouTube transkripti kayıtlı.</b>"});else{$("playerLoading").hidden=false;$("playerLoading").innerHTML="<b>Çevrimdışı: IndexedDB’de kayıtlı YouTube transkripti gösteriliyor.</b>"}}
async function analyze(id,url,requestedLanguage){var submit=$("videoForm").querySelector('button[type="submit"]');submit.disabled=true;setStatus("Video bilgileri YouTube’dan doğrulanıyor…","loading");videoId=id;videoUrl=url;$("homeView").hidden=true;$("studyView").hidden=false;$("videoTitle").textContent="Video yükleniyor…";$("videoLevel").textContent="";$("videoMeta").textContent="";try{var meta=await metaFromPlayer(id);pendingTranscriptMeta=meta;$("videoTitle").textContent=meta.title||("YouTube "+id);$("videoMeta").textContent=(meta.author?meta.author+" · ":"")+(meta.durationSeconds?time(meta.durationSeconds):"");setStatus(meta.durationSeconds?time(meta.durationSeconds)+" video doğrulandı. YouTube konuşma metnini zamanlarıyla yapıştırın.":"Video bulundu. Süre, yapıştıracağınız son transkript zamanından hesaplanacak.","ok");openTranscriptPaste(meta)}catch(e){setStatus(e&&e.message?e.message:"Video doğrulanamadı.","error");$("homeView").hidden=false;$("studyView").hidden=true}finally{submit.disabled=false}}
var YOUTUBE_DELETED_KEY="dh-youtube-deleted-v1";
function deletedVideos(){try{return JSON.parse(localStorage.getItem(YOUTUBE_DELETED_KEY)||"{}")||{}}catch(e){return{}}}
function markVideoDeleted(id,title){var rows=deletedVideos();rows[id]={title:String(title||"Video"),deletedAt:Date.now()};try{localStorage.setItem(YOUTUBE_DELETED_KEY,JSON.stringify(rows))}catch(e){}}
function clearVideoDeleted(id){var rows=deletedVideos();if(!rows[id])return;delete rows[id];try{localStorage.setItem(YOUTUBE_DELETED_KEY,JSON.stringify(rows))}catch(e){}}
function videoReloadChoice(kind,title){return new Promise(function(resolve){var modal=$("videoReloadModal"),open=$("videoReloadOpen");$("videoReloadTitle").textContent=kind==="deleted"?"Bu video daha önce silinmiş":"Bu video sistemde mevcut";$("videoReloadMessage").textContent=kind==="deleted"?(String(title||"Bu video")+" daha önce silinmiş. Transkripti ve çevirileri yeniden çekmek ister misiniz?"):(String(title||"Bu video")+" zaten kayıtlı. Mevcut kaydı açabilir veya transkripti ve çevirileri yeniden çekebilirsiniz.");open.hidden=kind==="deleted";modal.hidden=false;function finish(value){modal.hidden=true;resolve(value)}open.onclick=function(){finish("open")};$("videoReloadAgain").onclick=function(){finish("again")};$("videoReloadCancel").onclick=function(){finish("cancel")}})}
async function openOrAnalyze(raw){var id=studyApi.videoId(raw),requested=$("videoLanguage")?$("videoLanguage").value:"auto";if(!id){setStatus("Geçerli bir YouTube video adresi yapıştırın.","error");return}var old=await studyApi.get(id),deleted=deletedVideos()[id],decision,reloadMeta=null;if(old&&old.study){decision=await videoReloadChoice("existing",old.title);if(decision==="open"){openSaved(id);return}if(decision!=="again")return;reloadMeta=Object.assign({},old.study.source||{},{videoId:id,title:old.title||"YouTube "+id})}else if(deleted){decision=await videoReloadChoice("deleted",deleted.title);if(decision!=="again")return;reloadMeta={videoId:id,title:deleted.title||"YouTube "+id,author:"",durationSeconds:0}}clearVideoDeleted(id);if(reloadMeta){videoId=id;videoUrl=studyApi.canonical(id);pendingTranscriptMeta=reloadMeta;setStatus("Video yeniden çekilecek. Zamanlı transkripti yapıştırın.","ok");openTranscriptPaste(reloadMeta);return}analyze(id,studyApi.canonical(id),requested)}
function closeLibrary(){$("libraryDrawer").hidden=true}
function openLibrary(){$("libraryDrawer").hidden=false}
function switchPanel(name){Array.prototype.forEach.call(document.querySelectorAll("[data-panel]"),function(b){b.classList.toggle("is-active",b.getAttribute("data-panel")===name)});["transcript","phrases","quiz","wordbook","grammar"].forEach(function(n){var id=n==="transcript"?"transcriptList":n+"Panel";$(id).hidden=n!==name});if(name==="wordbook")renderWordbook();if(name==="grammar")renderGrammar();updateActiveTabLabel()}
function updateActiveTabLabel(){var lab=$("activeTabLabel"),b=document.querySelector("[data-panel].is-active");if(!lab||!b)return;var icon=(b.firstChild&&b.firstChild.nodeType===3?b.firstChild.textContent:"").trim(),name=(b.querySelector("span")||{}).textContent||"",count=b.querySelector("b");lab.innerHTML=esc(icon+" "+name)+(count&&count.textContent?' <b>'+esc(count.textContent)+"</b>":"")}
function updateSearchDot(){var t=$("transcriptMoreToggle"),q=$("transcriptSearch");if(t&&q)t.classList.toggle("has-active",!!q.value.trim())}
function initHeadToggle(){var t=$("headToggle"),sv=$("studyView"),title=$("videoTitle");if(!t||!sv)return;function tip(){var name=title&&title.textContent.trim()||"";var open=sv.classList.contains("is-head-open"),label=(open?"Video bilgilerini gizle":"Video bilgilerini göster")+(name&&!open?" · "+name:"");t.setAttribute("data-tooltip",label);t.setAttribute("aria-label",label)}t.onclick=function(){var open=!sv.classList.contains("is-head-open");sv.classList.toggle("is-head-open",open);t.setAttribute("aria-expanded",open?"true":"false");tip()};if(title&&global.MutationObserver)new MutationObserver(tip).observe(title,{childList:true,characterData:true,subtree:true});tip()}
function initSentenceActionsCollapse(){var card=$("learningCard"),t=$("sentenceActionsToggle"),open=false;try{open=localStorage.getItem("dh-yt-sentence-actions-open")==="1"}catch(e){}function apply(){if(!card||!t)return;card.classList.toggle("is-actions-open",open);t.setAttribute("aria-expanded",open?"true":"false")}if(t)t.onclick=function(){open=!open;try{localStorage.setItem("dh-yt-sentence-actions-open",open?"1":"0")}catch(e){}apply()};apply()}
function toggleMark(type){if(active<0)return;var s=state(),k=keyOf(study.segments[active]),map=s[type];map[k]=!map[k];if(!map[k])delete map[k];renderTranscript();setActive(active,false);renderProgress();scheduleSave()}
function markHard(){toggleMark("hard");var x=study.segments[active],s=state();if(s.hard[keyOf(x)])videoSrsGrade(x,"hard",{kind:"zor-isareti"})}
/* ---- Kanaldan video listeleme ---- */
function workerBase(){try{return String(localStorage.getItem("dh-nvidia-image-proxy")||"").replace(/\/+$/,"")}catch(e){return""}}
async function searchChannel(raw){var box=$("channelResults"),base=workerBase();box.hidden=false;if(!base){box.innerHTML='<div class="yt-empty-mini">Önce görsel üretimde kullandığınız Cloudflare Worker adresini ayarlayın (Kelime defteri → Görsel bağlantısı).</div>';return}var handle=String(raw||"").trim();if(!handle){box.innerHTML='<div class="yt-empty-mini">Bir kanal adı veya adresi yazın.</div>';return}box.innerHTML='<div class="yt-empty-mini">Kanal taranıyor…</div>';try{var res=await fetch(base+"/channel?handle="+encodeURIComponent(handle)),data=await res.json();if(!res.ok||data.error)throw new Error((data&&data.error||"Kanal alınamadı.")+(data&&data.status?" (HTTP "+data.status+")":"")+(data&&data.channelId?" · id:"+data.channelId:""));renderChannelResults(data.videos||[])}catch(e){box.innerHTML='<div class="yt-empty-mini">Kanal alınamadı: '+esc(e&&e.message||"bilinmeyen hata")+'</div>'}}
function renderChannelResults(videos){var box=$("channelResults");if(!videos.length){box.innerHTML='<div class="yt-empty-mini">Video bulunamadı.</div>';return}box.innerHTML=videos.map(function(v){var link="https://www.youtube.com/watch?v="+v.videoId;return'<article class="yt-channel-item"><img src="'+esc(v.thumb)+'" alt="" loading="lazy"><div><strong>'+esc(v.title||"Video")+'</strong><small>'+esc(v.duration||"")+(v.published?" · "+esc(v.published):"")+'</small>'+(v.summary?'<p>'+esc(v.summary)+'</p>':"")+'<a class="yt-channel-watch" href="'+esc(link)+'" target="_blank" rel="noopener">▶ YouTube\'da aç</a></div><button type="button" data-channel-load="'+esc(v.videoId)+'">Bu videoyu yükle</button></article>'}).join("")}
/* ── YOUTUBE SRS: ortak Hata Defteri / Akıllı Tekrar sistemi ─────────────
   Eski ayrı kuyruk (dh-video-srs-v1) bir kez LearningErrorDB'ye taşınır.
   Tüm notlamalar kaynak "youtube" ile oraya yazılır. */
var VIDEO_SRS_KEY="dh-video-srs-v1",ytRecs={};
function ytNorm(s){return global.LearningErrorDB&&LearningErrorDB.eqNorm?LearningErrorDB.eqNorm(s):String(s||"").toLowerCase().replace(/[^a-z0-9']+/g," ").trim()}
function ytRecFor(x){return x?ytRecs[ytNorm(x.transcriptEN)]||null:null}
function ytShortDate(ms){try{return new Date(+ms).toLocaleDateString("tr-TR",{day:"numeric",month:"short"})}catch(e){return""}}
async function loadYtRecs(){if(!global.LearningErrorDB||!LearningErrorDB.youtubeRecords)return;try{var list=await LearningErrorDB.youtubeRecords(),map={};list.forEach(function(r){if(r&&r.target)map[ytNorm(r.target)]=r});ytRecs=map}catch(e){}if(study)renderTranscript();renderVideoReviewBanner()}
async function migrateOldVideoSrs(){try{if(localStorage.getItem("dh-video-srs-migrated-v1")||!global.LearningErrorDB||!LearningErrorDB.youtubeGrade)return;var map=JSON.parse(localStorage.getItem(VIDEO_SRS_KEY)||"{}"),entries=Object.keys(map).map(function(k){var r=map[k]||{},ok=(+r.rep||0)>0;return{videoId:r.videoId,videoTitle:r.videoTitle,sentenceKey:r.key,en:r.en,tr:r.tr,grade:ok?"good":"hard",score:ok?75:40,kind:"eski-srs",at:+r.last||Date.now(),srs:{rep:+r.rep||0,interval:+r.interval||0,ef:+r.ef||2.5,last:+r.last||0,due:+r.due||0}}}).filter(function(e){return e.en});if(entries.length)await LearningErrorDB.youtubeGrade(entries);localStorage.setItem("dh-video-srs-migrated-v1","1")}catch(e){}}
function dhCevapYay(ok,bec,hedef,cevap,kaynak,konular){try{global.dispatchEvent(new CustomEvent("dh-cevap",{detail:{ok:!!ok,beceri:bec,hedef:hedef||"",cevap:cevap||"",konular:konular||[],ekran:"youtube-egitim.html",kaynak:kaynak}}))}catch(e){}}
function videoSrsGrade(x,grade,extra){try{var __k=(extra||{}).kind||"";if(__k!=="zor-isareti"&&x)dhCevapYay(grade!=="hard",__k==="shadowing"?"konusma":"dinleme",x.transcriptEN,(extra||{}).answer,"video-"+(__k||"tekrar"))}catch(e){}if(!study||!x||!global.LearningErrorDB||!LearningErrorDB.youtubeGrade)return Promise.resolve([]);extra=extra||{};var entry=Object.assign({videoId:videoId,videoTitle:study.title||"",level:study.level||"",sentenceKey:keyOf(x),startSeconds:+x.startSeconds||0,en:x.transcriptEN,tr:x.translationTR,grade:grade},extra);return LearningErrorDB.youtubeGrade([entry]).then(function(out){(out||[]).forEach(function(r){ytRecs[ytNorm(r.target)]=r});renderSegmentBadge(x);renderVideoReviewBanner();return out}).catch(function(){return[]})}
function videoSrsDueList(){var now=Date.now();return Object.keys(ytRecs).map(function(k){return ytRecs[k]}).filter(function(r){return r&&r.videoId&&r.srs&&(+r.srs.due||0)<=now}).sort(function(a,b){return(+a.srs.due||0)-(+b.srs.due||0)}).map(function(r){return{videoId:r.videoId,key:r.sentenceKey,en:r.target,tr:r.sentenceTR}})}
function videoSrsDueCount(){return videoSrsDueList().length}
function renderVideoReviewBanner(){var el=$("homeStatus");if(!el||!el.parentNode)return;var due=videoSrsDueCount(),bar=document.getElementById("ytReviewBanner");if(!due){if(bar)bar.remove();return}if(!bar){bar=document.createElement("button");bar.type="button";bar.id="ytReviewBanner";bar.className="yt-review-banner";bar.onclick=startVideoReview;el.parentNode.insertBefore(bar,el)}bar.textContent="🔁 YouTube SRS · bugün "+due+" cümle tekrar zamanında"}
function ytBadgeHtml(x){var r=ytRecFor(x);if(!r||!r.srs)return"";var h=Array.isArray(r.history)?r.history:[],studied=h.filter(function(e){return e&&e.kind!=="eski-srs"}),last=h.length?h[h.length-1].at:(+r.srs.last||0),due=+r.srs.due||0,isDue=!!due&&due<=Date.now(),parts=[];if(last)parts.push("📅 "+ytShortDate(last));if(studied.length)parts.push(studied.length+". çalışma");if(r.score!=null&&r.score!=="")parts.push(Math.round(+r.score||0)+" puan");if(due)parts.push("⏰ "+(isDue?"tekrar zamanı":ytShortDate(due)));return parts.length?'<small class="yt-srs-badge'+(isDue?" is-due":"")+(r.grade==="hard"?" is-hard":r.grade==="easy"?" is-easy":"")+'">'+esc(parts.join(" · "))+"</small>":""}
function renderSegmentBadge(x){if(!study)return;var i=study.segments.indexOf(x),row=i>=0?document.querySelector('#transcriptList .yt-segment[data-index="'+i+'"]'):null;if(!row)return;var main=row.querySelector(".yt-segment-main"),old=main&&main.querySelector(".yt-srs-badge");if(old)old.remove();if(main)main.insertAdjacentHTML("beforeend",ytBadgeHtml(x))}
/* ── ⋯ MENÜLERİ: kontrol çubuğu ve transkript araç çubuğu ──────────────
   Kontrol çubuğu geniş ekranda tüm düğmeleri gösterir (CSS container
   query); dar ekranda az kullanılanlar ⋯ altında etiketli bir satırda açılır. */
function setMoreMenu(toggleId,menuId,open){var t=$(toggleId),m=$(menuId);if(!t||!m)return;m.hidden=!open;t.setAttribute("aria-expanded",open?"true":"false");t.classList.toggle("is-open",!!open);if(toggleId==="controlMoreToggle"){var bar=t.closest(".yt-controls");if(bar)bar.classList.toggle("is-more-open",!!open)}}
function syncMoreDot(){var t=$("controlMoreToggle"),m=$("controlMoreMenu");if(!t||!m)return;t.classList.toggle("has-active",!!m.querySelector('.is-active,[aria-pressed="true"],[aria-expanded="true"]'))}
/* Üst çubuk yok: Kitaplığım/senkron/tam ekran grubu görünür olan yere taşınır. */
function placeTopActions(){var g=$("topActions");if(!g)return;var sv=$("studyView"),head=document.querySelector(".yt-video-head"),target;if(!sv||sv.hidden)target=$("homeActionsSlot");else target=$("dockActionsSlot");if(target&&g.parentNode!==target)target.appendChild(g)}
function wirePlaceTopActions(){placeTopActions();var sv=$("studyView");if(sv&&global.MutationObserver)new MutationObserver(placeTopActions).observe(sv,{attributes:true,attributeFilter:["hidden"]});if(global.MutationObserver)new MutationObserver(placeTopActions).observe(document.body,{attributes:true,attributeFilter:["class"]});global.addEventListener("resize",placeTopActions);global.addEventListener("orientationchange",placeTopActions)}
function wireMoreMenus(){[["controlMoreToggle","controlMoreMenu"],["transcriptMoreToggle","transcriptMoreMenu"]].forEach(function(p){var t=$(p[0]),m=$(p[1]);if(!t||!m)return;t.addEventListener("click",function(e){e.stopPropagation();setMoreMenu(p[0],p[1],m.hidden)});m.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("button"))setTimeout(function(){setMoreMenu(p[0],p[1],false)},0)})});document.addEventListener("click",function(e){[["controlMoreToggle","controlMoreMenu"],["transcriptMoreToggle","transcriptMoreMenu"]].forEach(function(p){var t=$(p[0]),m=$(p[1]);if(t&&m&&!m.hidden&&!t.contains(e.target)&&!m.contains(e.target))setMoreMenu(p[0],p[1],false)})});document.addEventListener("keydown",function(e){if(e.key==="Escape"){setMoreMenu("controlMoreToggle","controlMoreMenu",false);setMoreMenu("transcriptMoreToggle","transcriptMoreMenu",false)}});var bar=document.querySelector(".yt-controls"),host=bar&&bar.parentElement;function fitBar(){if(!bar||!host)return;var wide=host.clientWidth>=960;bar.classList.toggle("is-wide",wide);if(wide)setMoreMenu("controlMoreToggle","controlMoreMenu",false)}if(host&&global.ResizeObserver)new ResizeObserver(fitBar).observe(host);fitBar();var m=$("controlMoreMenu");if(m&&global.MutationObserver){new MutationObserver(syncMoreDot).observe(m,{subtree:true,attributes:true,attributeFilter:["class","aria-pressed","aria-expanded"]});syncMoreDot()}}
/* ── KALIP VURGUSU ────────────────────────────────────────────────────
   Gemini transkripti YENİDEN YAZMAZ; her cümle için yalnız kalıp listesini
   (x.patterns) döndürür. Program kalıbı metinde bulup renkli/altı çizili
   gösterir. Metin hiçbir zaman değişmez. */
var PATTERN_BATCH_SIZE=25,PATTERN_PREF_KEY="dh-yt-patterns-on",DEFAULT_PATTERN_PROMPT="Sen Türk öğrencilere İngilizce öğreten deneyimli bir öğretmensin. Aşağıda bir YouTube videosundan alınmış cümleler var. Her cümlede öğrencinin KALIP olarak öğrenmesi gereken ifadeleri bul.\n\nÖğrenci seviyesi: {seviye}\nVideo: {video}\n\nKALIP SAYILANLAR\n- Phrasal verb (give up, look for, run out of)\n- Kalıplaşmış eşdizimler / collocation (make a decision, take care of)\n- Deyimler ve sabit ifadeler (call it a day, no way, by the way)\n- Konuşmada sık kullanılan gramer çerçeveleri (be supposed to, used to, what if, I'd rather, have got to)\n\nKALIP SAYILMAYANLAR\n- Tek başına sıradan kelimeler (house, very, go)\n- Özel isimler, sayılar, cümlenin tamamı\n\nKURALLAR\n1. \"en\" alanına ifadeyi cümlede YAZILDIĞI GİBİ, harfi harfine kopyala (aynı yazım, aynı çekim; örneğin cümlede \"gave up\" varsa \"gave up\" yaz, \"give up\" yazma). Cümlede bitişik geçmeyen parçaları birleştirme.\n2. Her cümle için 0–4 kalıp ver; en öğretici olanları seç. Kalıp yoksa \"items\": [] yaz.\n3. \"tr\" alanına bu cümledeki anlamını kısa Türkçe ver (en fazla 5 kelime).\n4. \"type\" alanı: \"phrasal verb\", \"collocation\", \"idiom\" veya \"grammar\" değerlerinden biri.\n5. Listedeki HER id için bir kayıt döndür.\n6. YALNIZCA aşağıdaki biçimde tek bir JSON ver; öncesinde veya sonrasında metin yazma. Metin alanlarında çift tırnak kullanma.\n\n{\"patterns\":[{\"id\":\"DH-P0001\",\"items\":[{\"en\":\"gave up\",\"tr\":\"vazgeçti\",\"type\":\"phrasal verb\"}]}]}\n\nCÜMLELER\n{cümleler}";
function patternsOn(){try{return localStorage.getItem(PATTERN_PREF_KEY)!=="0"}catch(e){return true}}
function patTypeLabel(t){return{"phrasal verb":"phrasal verb","collocation":"eşdizim","idiom":"deyim","grammar":"gramer kalıbı"}[String(t||"").toLowerCase()]||String(t||"")}
function patNorm(s){return String(s||"").replace(/[’‘]/g,"'").toLowerCase()}
function patternRanges(text,list){var t=patNorm(text),out=[];(Array.isArray(list)?list:[]).slice().sort(function(a,b){return String(b.en||"").length-String(a.en||"").length}).forEach(function(p){var needle=patNorm(p&&p.en).trim();if(needle.length<2)return;var from=0,i;while((i=t.indexOf(needle,from))>=0){var j=i+needle.length,okL=i===0||!/[a-z0-9']/.test(t[i-1]),okR=j>=t.length||!/[a-z0-9']/.test(t[j]);if(okL&&okR&&!out.some(function(r){return i<r.e&&j>r.s})){out.push({s:i,e:j,p:p});break}from=i+1}});return out.sort(function(a,b){return a.s-b.s})}
function patternHtml(text,list,render){text=String(text||"");render=render||esc;if(!patternsOn())return render(text);var rs=patternRanges(text,list);if(!rs.length)return render(text);var out="",last=0;rs.forEach(function(r){out+=render(text.slice(last,r.s));var tip=[r.p.tr,r.p.type&&patTypeLabel(r.p.type)].filter(Boolean).join(" · ");out+='<span class="yt-pat" data-pat-type="'+esc(String(r.p.type||"").replace(/\s+/g,"-"))+'"'+(tip?' title="'+esc(tip)+'"':"")+">"+render(text.slice(r.s,r.e))+"</span>";last=r.e});return out+render(text.slice(last))}
function patternRowsAll(){var rows=[];(study&&study.segments||[]).forEach(function(x,i){if(String(x.transcriptEN||"").trim()&&!x.patternsChecked)rows.push({index:i,id:"DH-P"+String(i+1).padStart(4,"0"),key:keyOf(x),en:String(x.transcriptEN).trim()})});return rows}
function patternPrompt(rows){return DEFAULT_PATTERN_PROMPT.replace("{seviye}",study&&study.level||"belirtilmedi").replace("{video}",study&&study.title||"YouTube videosu").replace("{cümleler}",rows.map(function(r){return"["+r.id+"] "+r.en}).join("\n"))}
function parsePatternReply(raw,rows){var api=studyApi||global.DHYouTubeStudy,text=String(raw||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim(),data;try{data=api.parseJsonReply(text)}catch(e){var m=text.match(/\{[\s\S]*\}/);if(!m)throw new Error("JSON bulunamadı. Gemini'nin verdiği JSON'u eksiksiz yapıştırın.");data=api.parseJsonReply(m[0])}var list=data&&Array.isArray(data.patterns)?data.patterns:null;if(!list)throw new Error("Gemini cevabında \"patterns\" listesi yok.");var byId={};rows.forEach(function(r){byId[drillIdNorm(r.id)]=r});var applied=0,found=0,dropped=0,byKey={};(study.segments||[]).forEach(function(x){byKey[keyOf(x)]=x});list.forEach(function(it){var row=byId[drillIdNorm(it&&it.id)];if(!row)return;var seg=byKey[row.key];if(!seg)return;var items=(Array.isArray(it.items)?it.items:[]).map(function(p){return{en:String(p&&p.en||"").trim(),tr:String(p&&p.tr||"").trim().slice(0,60),type:String(p&&p.type||"").trim().toLowerCase().slice(0,20)}}).filter(function(p){return p.en});var ok=items.filter(function(p){return patternRanges(seg.transcriptEN,[p]).length>0});dropped+=items.length-ok.length;seg.patterns=ok.slice(0,6);seg.patternsChecked=true;applied++;found+=ok.length});if(!applied)throw new Error("JSON'daki kimlikler (DH-P…) bu turdaki cümlelerle eşleşmedi.");return{applied:applied,found:found,dropped:dropped,total:rows.length}}
function findPatternsWorkflow(){if(!study)return;var all=patternRowsAll(),rows=all.slice(0,PATTERN_BATCH_SIZE);if(!rows.length){setStatus("Tüm cümlelerde kalıplar işaretlendi.","ok");return}if(!global.DHGemini||!DHGemini.ask){setStatus("Gemini köprüsü yüklenmedi.","error");return}DHGemini.ask({title:"🔤 Kalıpları bul · bu turda "+rows.length+" cümle (toplam "+all.length+" kaldı)",providerName:"Gemini",openUrl:DHGemini.url,prompt:patternPrompt(rows),noJobId:true,hint:"Gemini'nin verdiği JSON'u buraya yapıştır…",autoApply:true,resume:{type:"youtube-patterns",videoId:videoId},parse:function(t){return parsePatternReply(t,rows)},onResult:function(r){renderTranscript();if(active>=0)setActive(active,false);renderPhrases();updatePatternMenu();scheduleSave();backupYouTubeNow();var remain=patternRowsAll().length;setStatus(r.applied+" cümlede "+r.found+" kalıp işaretlendi."+(r.dropped?" Cümlede bulunamayan "+r.dropped+" öneri atlandı.":"")+(remain?" "+remain+" cümle kaldı; “Kalıpları bul”a tekrar basın.":" Tüm cümleler tamamlandı."),"ok")}})}
function setPatternsOn(on){try{localStorage.setItem(PATTERN_PREF_KEY,on?"1":"0")}catch(e){}document.body.classList.toggle("yt-patterns-off",!on);if(study){renderTranscript();if(active>=0)setActive(active,false);renderPhrases()}updatePatternMenu()}
function updatePatternMenu(){var b=$("patternFind"),t=$("patternToggle");if(b){var n=study?patternRowsAll().length:0;b.textContent=n?"🔤 Kalıpları Gemini ile bul ("+n+" cümle kaldı)":"🔤 Kalıplar tamam · yeniden tara";b.setAttribute("data-remaining",String(n))}if(t)t.textContent=patternsOn()?"◉ Kalıp vurgusu: Açık":"○ Kalıp vurgusu: Kapalı"}
function resetPatterns(){if(!study)return;study.segments.forEach(function(x){delete x.patternsChecked});updatePatternMenu()}
function patternListHtml(){if(!study)return"";var map={};study.segments.forEach(function(x,i){(x.patterns||[]).forEach(function(p){var k=patNorm(p.en);if(!map[k])map[k]={p:p,count:0,first:i};map[k].count++})});var arr=Object.keys(map).map(function(k){return map[k]}).sort(function(a,b){return a.first-b.first});if(!arr.length)return"";return'<section class="yt-pat-list"><h4>🔤 Bu videodaki kalıplar <b>'+arr.length+'</b></h4>'+arr.map(function(o){return'<button type="button" class="yt-pat-item" data-pat-index="'+o.first+'"><span class="yt-pat">'+esc(o.p.en)+'</span>'+(o.p.tr?'<small>'+esc(o.p.tr)+'</small>':"")+(o.p.type?'<i>'+esc(patTypeLabel(o.p.type))+'</i>':"")+(o.count>1?'<em>×'+o.count+'</em>':"")+'</button>'}).join("")+"</section>"}
/* ── GEMİNİ İLE PEKİŞTİRME ──────────────────────────────────────────────
   Seçili cümleler kimlikli olarak Gemini'ye gider; ders Gemini'de yapılır;
   sonunda Gemini'nin verdiği JSON puanları YouTube SRS'e işlenir. */
var drillMode=false,drillSel={},DRILL_MAX=25,DRILL_PROMPT_KEY="dh-youtube-drill-prompt-v1";
var DEFAULT_DRILL_PROMPT="Sen, Türk öğrencilere İngilizce öğreten deneyimli ve sabırlı bir öğretmensin. Şimdi benimle birebir bir PEKİŞTİRME DERSİ yapacaksın. Amaç: aşağıdaki cümleleri yalnızca anlamam değil; hatırlayıp yeni durumlarda kendim kurabilmem.\n\nSeviyem: {seviye}\nKaynak video: {video}\nCümle sayısı: {sayı}\n\nÇALIŞILACAK CÜMLELER\n{cümleler}\n\nDERSİN YAPISI — 3 TUR\nCümleleri karışık sırayla çalıştır; aynı cümleyi art arda sorma.\n1. TUR · TANIMA: Çoktan seçmeli (A–D, 4 makul seçenek, tek doğru) ve boşluk doldurma.\n2. TUR · HATIRLAMA: Türkçeden İngilizceye çeviri ve kelime sıralama (parçaları \" / \" ile ayırarak karışık ver).\n3. TUR · ÜRETME: Yeni bağlamda kullanma (farklı bir yaşam alanından Türkçe bir durum ver, hedef kalıbı kullanarak İngilizce cümle kurmamı iste) ve dönüştürme (soru, olumsuz, farklı zaman veya kişi).\nHer cümle en az 3 farklı alıştırma türüyle çalışılsın. Altı türün hepsi ders boyunca kullanılsın.\n\nSORU KURALLARI\n- Her mesajda TEK soru sor ve cevabımı bekle. Asla birden fazla soru sorma, cevabı soruda ele verme.\n- Mesajın ilk satırı şu biçimde olsun: \"Soru 7 · 2. Tur · [DH-S0003] · Boşluk doldurma\"\n- Boşluk doldururken anlamlı parçayı boşalt (kalıp, phrasal verb, collocation); \"a/the\" gibi önemsiz kelimeleri boşaltma.\n- Tanıma sorularında orijinal cümleyi aynen gösterme; cevabı açık etmeyecek biçimde bağlam ver.\n\nCEVAP DEĞERLENDİRME\n- Önce ✅ veya ❌, sonra doğru biçim, sonra en fazla 3 satır Türkçe açıklama.\n- Doğal ve doğru alternatifleri kabul et; neden kabul ettiğini söyle.\n- Küçük yazım hatalarını yanlış sayma ama belirt.\n- Yanlış yaptığım cümleyi dersin ilerleyen kısmında farklı bir alıştırma türüyle mutlaka yeniden sor.\n- Açıklamalar Türkçe, örnekler İngilizce olsun. Övgüyü kısa tut.\n\nKOMUTLARIM\nİPUCU → cevabı vermeden ipucu ver (o soru yarım puan sayılır)\nGEÇ → doğru cevabı göster, sonraki soruya geç (0 puan)\nBİTİR → dersi bitir ve sonucu ver\n\nPUANLAMA (içinden tut, ders boyunca gösterme)\nHer cümle için 0–100 puan: Tanıma %20, Hatırlama %40, Üretme %40.\nİpuçlu doğru yarım puan; GEÇ ve yanlış 0.\ngrade: 90 ve üstü ve ipuçsuz → \"easy\" · 60–89 → \"good\" · 60 altı → \"hard\"\n\nBİTİŞ\nTüm cümleler 3 turu tamamlayınca ya da BİTİR yazınca, YALNIZCA aşağıdaki JSON'u tek bir kod bloğu içinde ver; öncesinde veya sonrasında hiçbir metin yazma. Hiç çalışılmamış cümleyi listeye koyma. Metin alanlarında çift tırnak kullanma.\n{\"type\":\"dh-drill-result\",\"version\":1,\n \"results\":[{\"id\":\"DH-S0003\",\"score\":85,\"grade\":\"good\",\"attempts\":4,\"correct\":3,\"hints\":1,\"mistakes\":[\"kısa hata açıklaması\"],\"weakPoint\":\"en zayıf nokta, 1 cümle\",\"note\":\"kısa öneri\"}],\n \"summary\":\"genel değerlendirme, 2-3 cümle, Türkçe\"}\n\nBAŞLANGIÇ\nİlk mesajında 2 satırla dersi ve komutları tanıt, sonra hemen 1. soruyu sor.";
function savedDrillPrompt(){try{var r=JSON.parse(localStorage.getItem(DRILL_PROMPT_KEY)||"null");return r&&typeof r.text==="string"?r.text:""}catch(e){return""}}
function drillCount(){if(!study)return 0;return study.segments.filter(function(x){return drillSel[keyOf(x)]}).length}
function updateDrillBar(){var n=drillCount(),c=$("drillCount"),b=$("drillStart");if(c){c.textContent=n+" cümle seçildi"+(n>DRILL_MAX?" · en fazla "+DRILL_MAX:"");c.classList.toggle("is-over",n>DRILL_MAX)}if(b)b.disabled=!n||n>DRILL_MAX}
function setDrillMode(on){drillMode=!!on;var t=$("drillToggle"),bar=$("drillBar"),list=$("transcriptList");if(t){t.classList.toggle("is-active",drillMode);t.setAttribute("aria-pressed",drillMode?"true":"false")}if(bar)bar.hidden=!drillMode;if(list)list.classList.toggle("is-drill-mode",drillMode);if(drillMode)switchPanel("transcript");renderTranscript();updateDrillBar()}
function drillPick(kind){if(!study)return;var s=state();if(kind==="clear")drillSel={};else study.segments.forEach(function(x){var k=keyOf(x),r=ytRecFor(x),ok=kind==="favorites"?!!s.favorites[k]:kind==="hard"?!!s.hard[k]:kind==="due"?!!(r&&r.srs&&(+r.srs.due||0)<=Date.now()):kind==="unstudied"?!r:false;if(ok&&String(x.transcriptEN||"").trim())drillSel[k]=true});renderTranscript();updateDrillBar()}
function drillPickRange(from,to){if(!study)return;var n=study.segments.length,a=Math.max(1,Math.min(n,parseInt(from,10)||0)),b=Math.max(1,Math.min(n,parseInt(to,10)||a));if(!a)return;if(b<a){var t=a;a=b;b=t}for(var i=a-1;i<b;i++){var x=study.segments[i];if(String(x.transcriptEN||"").trim())drillSel[keyOf(x)]=true}renderTranscript();updateDrillBar()}
function drillRows(){return study.segments.map(function(x,i){return{x:x,i:i}}).filter(function(o){return drillSel[keyOf(o.x)]&&String(o.x.transcriptEN||"").trim()}).map(function(o){return{id:"DH-S"+String(o.i+1).padStart(4,"0"),key:keyOf(o.x),en:String(o.x.transcriptEN||"").trim(),tr:String(o.x.translationTR||"").trim()}})}
function drillPrompt(rows){var tpl=savedDrillPrompt()||DEFAULT_DRILL_PROMPT,list=rows.map(function(r){return"["+r.id+"] EN: "+r.en+" | TR: "+(r.tr||"—")}).join("\n"),vals={"seviye":study&&study.level||"belirtilmedi","video":study&&study.title||"YouTube videosu","cümleler":list,"sayı":String(rows.length)},hasList=tpl.indexOf("{cümleler}")>=0,out=tpl.replace(/\{(seviye|video|cümleler|sayı)\}/g,function(_,k){return vals[k]});return hasList?out:out+"\n\nÇALIŞILACAK CÜMLELER\n"+list}
function drillIdNorm(v){var m=String(v||"").match(/(\d+)/);return m?String(parseInt(m[1],10)):""}
function parseDrillResult(raw,rows){var api=studyApi||global.DHYouTubeStudy,text=String(raw||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim(),data;try{data=api.parseJsonReply(text)}catch(e){var m=text.match(/\{[\s\S]*\}/);if(!m)throw new Error("JSON bulunamadı. Derste BİTİR yazıp Gemini'nin verdiği JSON kod bloğunu kopyalayın.");data=api.parseJsonReply(m[0])}var list=data&&Array.isArray(data.results)?data.results:Array.isArray(data)?data:null;if(!list)throw new Error("Gemini cevabında \"results\" listesi yok. Derste BİTİR yazıp yalnızca JSON'u kopyalayın.");var byId={};rows.forEach(function(r){byId[drillIdNorm(r.id)]=r});var items=[],seen={};list.forEach(function(it){var row=byId[drillIdNorm(it&&it.id)];if(!row||seen[row.id])return;seen[row.id]=1;var sc=parseFloat(String(it.score==null?"":it.score).replace(",","."));if(!isFinite(sc))return;var score=Math.max(0,Math.min(100,Math.round(sc))),hints=Math.max(0,parseInt(it.hints,10)||0),mistakes=Array.isArray(it.mistakes)?it.mistakes:(it.mistakes?[it.mistakes]:[]);items.push({row:row,score:score,hints:hints,grade:score>=90&&!hints?"easy":score>=60?"good":"hard",attempts:parseInt(it.attempts,10)||0,correct:parseInt(it.correct,10)||0,mistakes:mistakes.map(function(v){return String(v||"").trim()}).filter(Boolean).slice(0,8),weakPoint:String(it.weakPoint||it.weak_point||"").trim(),note:String(it.note||"").trim()})});if(!items.length)throw new Error("JSON'daki kimlikler (DH-S…) seçili cümlelerle eşleşmedi.");return{items:items,summary:String(data&&data.summary||"").trim(),total:rows.length}}
function startDrill(rowsOverride){if(!study)return;var rows=Array.isArray(rowsOverride)&&rowsOverride.length?rowsOverride:drillRows();if(!rows.length){setStatus("Önce pekiştirilecek cümleleri seçin.","error");return}if(rows.length>DRILL_MAX){setStatus("En fazla "+DRILL_MAX+" cümle seçebilirsiniz (şu an "+rows.length+").","error");return}if(!global.DHGemini||!DHGemini.ask){setStatus("Gemini köprüsü yüklenmedi.","error");return}if(!global.LearningErrorDB||!LearningErrorDB.youtubeGrade){setStatus("Tekrar sistemi (Hata Defteri) yüklenmedi.","error");return}var vid=videoId;DHGemini.ask({title:"🎯 Gemini ile pekiştirme · "+rows.length+" cümle",providerName:"Gemini",openUrl:DHGemini.url,prompt:drillPrompt(rows),noJobId:true,promptEditor:{get:function(){return savedDrillPrompt()||DEFAULT_DRILL_PROMPT},render:function(){return drillPrompt(rows)},save:async function(text){localStorage.setItem(DRILL_PROMPT_KEY,JSON.stringify({text:text,updatedAt:Date.now()}));return"Pekiştirme promptu bu cihaza kaydedildi."}},hint:"Ders bitince (BİTİR) Gemini'nin verdiği JSON sonucunu buraya yapıştır…",autoApply:true,resume:{type:"youtube-drill",videoId:vid,rows:rows},parse:function(t){return parseDrillResult(t,rows)},onResult:function(res){applyDrillResult(res,vid).catch(function(e){setStatus("Pekiştirme sonucu kaydedilemedi: "+(e&&e.message||e),"error")})}})}
async function applyDrillResult(res,vid){var st=study&&videoId===vid?study:null,rec=st?null:await studyApi.get(vid);st=st||rec&&rec.study;if(!st)throw new Error("Video kaydı bulunamadı.");var byKey={},now=Date.now();(st.segments||[]).forEach(function(x){byKey[keyOf(x)]=x});var entries=res.items.map(function(it){var x=byKey[it.row.key]||{};return{videoId:vid,videoTitle:st.title||"",level:st.level||"",sentenceKey:it.row.key,startSeconds:+x.startSeconds||0,en:x.transcriptEN||it.row.en,tr:x.translationTR||it.row.tr,grade:it.grade,score:it.score,kind:"gemini-pekistirme",mistakes:it.mistakes,weakPoint:it.weakPoint,note:it.note,at:now}});try{entries.forEach(function(e){dhCevapYay(e.grade!=="hard","yazma",e.en,"","video-pekistirme")})}catch(e){}var saved=await LearningErrorDB.youtubeGrade(entries);(saved||[]).forEach(function(r){ytRecs[ytNorm(r.target)]=r});if(study&&videoId===vid){var s=state(),marked=false;res.items.forEach(function(it){if(it.grade==="hard"&&!s.hard[it.row.key]){s.hard[it.row.key]=true;marked=true}});if(marked){renderProgress();scheduleSave()}}drillSel={};if(drillMode)setDrillMode(false);else if(study)renderTranscript();renderVideoReviewBanner();showDrillResult(res,saved||[])}
function showDrillResult(res,saved){var modal=$("drillResultModal"),body=$("drillResultBody");if(!modal||!body)return;var byNorm={};saved.forEach(function(r){byNorm[ytNorm(r.target)]=r});var avg=Math.round(res.items.reduce(function(a,it){return a+it.score},0)/Math.max(1,res.items.length)),label={easy:"Kolay",good:"İyi",hard:"Zor"};$("drillResultTitle").textContent="Ortalama "+avg+" puan · "+res.items.length+"/"+res.total+" cümle";body.innerHTML=(res.summary?'<p class="yt-drill-summary">'+esc(res.summary)+"</p>":"")+res.items.map(function(it){var r=byNorm[ytNorm(it.row.en)],due=r&&r.srs&&r.srs.due;return'<article class="yt-drill-item is-'+it.grade+'"><header><b>'+esc(it.row.id)+'</b><span class="yt-drill-grade">'+label[it.grade]+" · "+it.score+'</span></header><p lang="en">'+esc(it.row.en)+'</p><i class="yt-drill-meter"><i style="width:'+it.score+'%"></i></i>'+(it.weakPoint?'<p class="yt-drill-weak">🎯 '+esc(it.weakPoint)+"</p>":"")+(it.mistakes.length?'<ul class="yt-drill-mistakes">'+it.mistakes.map(function(m){return"<li>"+esc(m)+"</li>"}).join("")+"</ul>":"")+(it.note?'<p class="yt-drill-note">💡 '+esc(it.note)+"</p>":"")+(due?'<small class="yt-drill-due">⏰ Sonraki tekrar: '+esc(ytShortDate(due))+"</small>":"")+"</article>"}).join("");modal.hidden=false}
var reviewQueue=[],reviewIndex=0;
async function startVideoReview(){reviewQueue=videoSrsDueList();reviewIndex=0;await openReviewItem()}
async function openReviewItem(){if(reviewIndex>=reviewQueue.length){reviewQueue=[];setStatus("Bugünkü video tekrarı tamamlandı.","ok");renderVideoReviewBanner();return}var item=reviewQueue[reviewIndex];await openSaved(item.videoId);var idx=study.segments.findIndex(function(s){return keyOf(s)===item.key});if(idx<0)idx=0;setActive(idx,true);showPractice('<section class="yt-review-card"><span class="yt-shadow-kicker">🔁 TEKRAR '+(reviewIndex+1)+"/"+reviewQueue.length+'</span><p lang="en"><strong>'+esc(item.en)+'</strong></p><p lang="tr">'+esc(item.tr)+'</p><div class="yt-review-grade"><button data-grade="hard" type="button">Zor</button><button data-grade="good" type="button">Normal</button><button data-grade="easy" type="button">Kolay</button></div></section>');Array.prototype.forEach.call($("practiceBox").querySelectorAll("[data-grade]"),function(b){b.onclick=function(){videoSrsGrade(study.segments[idx],b.getAttribute("data-grade"),{kind:"video-tekrar"});reviewIndex++;openReviewItem()}})}
/* ---- Cümledeki B1+ kelimeleri otomatik önerme ---- */
var vocabDict=null,vocabDictPromise=null;
function loadVocabDict(){if(vocabDict)return Promise.resolve(vocabDict);if(vocabDictPromise)return vocabDictPromise;vocabDictPromise=fetch("./data/dictionary.json").then(function(r){return r.ok?r.json():{}}).then(function(j){vocabDict=j||{};return vocabDict}).catch(function(){vocabDict={};return vocabDict});return vocabDictPromise}
function renderVocabChips(x){var anchor=$("learningEN");if(!anchor)return;var box=document.getElementById("ytVocabChips");if(!box){box=document.createElement("div");box.id="ytVocabChips";box.className="yt-vocab-chips";anchor.parentNode.insertBefore(box,anchor.nextSibling)}box.innerHTML="";loadVocabDict().then(function(dict){var known={};((global.DHWordStudyList&&DHWordStudyList.all&&DHWordStudyList.all())||[]).forEach(function(w){known[w.word]=true});var words=String(x.transcriptEN||"").toLowerCase().match(/[a-z']+/g)||[],seen={},chips=[];words.forEach(function(w){if(seen[w]||known[w]||chips.length>=5)return;seen[w]=true;var e=dict[w]||dict[w.replace(/s$/,"")]||dict[w.replace(/ed$/,"")]||dict[w.replace(/ing$/,"")];if(e&&/^(B1|B2|C1|C2)$/.test(e.seviye||""))chips.push({word:w,meaning:(e.anlamlar||[])[0]||""})});box.innerHTML=chips.map(function(c){return'<button type="button" class="yt-vocab-chip" data-word="'+esc(c.word)+'">+ '+esc(c.word)+(c.meaning?" · "+esc(c.meaning):"")+"</button>"}).join("");Array.prototype.forEach.call(box.querySelectorAll("[data-word]"),function(b){b.onclick=function(){if(global.DHWordStudyList)DHWordStudyList.add({word:b.getAttribute("data-word"),meaning:"",sentence:x.transcriptEN});b.classList.add("is-added");b.disabled=true}})})}
function syncSentenceToCurrent(){if(!study||active<0||!player)return;var x=study.segments[active],b=$("syncSentence");seek(+x.startSeconds||0,false);if(b){b.textContent="✓ YouTube zamanına gidildi";setTimeout(function(){if(study&&active>=0)setActive(active,false)},1800)}}
function splitBoundaries(text){var out=[],re=/\S+/g,m;while((m=re.exec(String(text||""))))out.push({text:m[0],start:m.index,end:re.lastIndex});return out}
function defaultSplitPos(text){var value=String(text||""),parts=splitBoundaries(value);if(parts.length<2)return 0;for(var i=0;i<parts.length-1;i++)if(/[.!?]["'’)]?$/.test(parts[i].text))return parts[i+1].start;return parts[Math.max(1,Math.floor(parts.length/2))].start}
function splitParts(text,pos){var value=String(text||""),at=Math.max(0,Math.min(value.length,+pos||0));return[value.slice(0,at).trim(),value.slice(at).trim()]}
function splitWordsHtml(text,pos,lang){var parts=splitBoundaries(text),html=[];parts.forEach(function(part,i){html.push('<span>'+esc(part.text)+'</span>');if(i<parts.length-1){var boundary=parts[i+1].start;html.push('<button type="button" class="yt-split-point'+(boundary===pos?' is-active':'')+'" data-split-lang="'+lang+'" data-split-pos="'+boundary+'" aria-label="Bu noktadan böl">✂</button>')}});return html.join("")}
function splitTimeBounds(){var x=study&&study.segments[splitDraft.index];if(!x)return{min:0,max:0};return{min:(+x.startSeconds||0)+.2,max:(+x.endSeconds||(+x.startSeconds||0)+2)-.2}}
function updateSplitModal(){var x=study&&study.segments[splitDraft.index];if(!x)return;$("splitENWords").innerHTML=splitWordsHtml(x.transcriptEN,splitDraft.enPos,"en");$("splitTRWords").innerHTML=splitWordsHtml(x.translationTR,splitDraft.trPos,"tr");var en=splitParts(x.transcriptEN,splitDraft.enPos),tr=splitParts(x.translationTR,splitDraft.trPos);$("splitPreviewEN1").textContent=en[0];$("splitPreviewEN2").textContent=en[1];$("splitPreviewTR1").textContent=tr[0];$("splitPreviewTR2").textContent=tr[1];var validText=!!(en[0]&&en[1]&&tr[0]&&tr[1]),bounds=splitTimeBounds(),validTime=splitDraft.time!=null&&splitDraft.time>=bounds.min&&splitDraft.time<=bounds.max;$("splitTimeValue").textContent=validTime?time(splitDraft.time)+"."+String(Math.round((splitDraft.time%1)*10)):"Seçilmedi";$("splitListenFirst").disabled=!validTime;$("splitListenSecond").disabled=!validTime;$("splitSave").disabled=!(validText&&validTime);$("splitStatus").textContent=!validText?"Her iki dilde de iki dolu cümle oluşturacak bir bölme noktası seçin.":!validTime?"Videoyu ayrılma noktasında durdurup ‘Bölme zamanını burası yap’ düğmesine basın.":"Hazır: sonraki cümlelerin zamanları değiştirilmeyecek.";Array.prototype.forEach.call($("splitModal").querySelectorAll("[data-split-lang]"),function(b){b.onclick=function(){var p=+b.getAttribute("data-split-pos");if(b.getAttribute("data-split-lang")==="en")splitDraft.enPos=p;else splitDraft.trPos=p;updateSplitModal()}})}
function openSplitModal(){if(!study||active<0)return;var x=study.segments[active];if(splitBoundaries(x.transcriptEN).length<2||splitBoundaries(x.translationTR).length<2){alert("Bu cümleyi bölebilmek için İngilizce ve Türkçe metinde en az iki kelime olmalıdır.");return}splitDraft={index:active,enPos:defaultSplitPos(x.transcriptEN),trPos:defaultSplitPos(x.translationTR),time:null};$("splitModal").hidden=false;updateSplitModal();try{player.pauseVideo()}catch(e){}}
function closeSplitModal(){clearInterval(splitPreviewTimer);splitPreviewTimer=null;$("splitModal").hidden=true}
function useCurrentSplitTime(){if(!study||splitDraft.index<0)return;var now=0;try{now=+player.getCurrentTime()||0}catch(e){}var bounds=splitTimeBounds();if(now<bounds.min||now>bounds.max){$("splitStatus").textContent="Video zamanı seçili cümlenin başlangıç ve bitiş aralığında olmalıdır.";return}splitDraft.time=Math.round(now*100)/100;updateSplitModal()}
function nudgeSplitTime(delta){if(splitDraft.time==null)return;var bounds=splitTimeBounds();splitDraft.time=Math.max(bounds.min,Math.min(bounds.max,Math.round((splitDraft.time+delta)*100)/100));updateSplitModal()}
function previewSplitRange(which){var x=study&&study.segments[splitDraft.index];if(!x||splitDraft.time==null)return;clearInterval(splitPreviewTimer);var start=which===1?(+x.startSeconds||0):splitDraft.time,end=which===1?splitDraft.time:(+x.endSeconds||splitDraft.time+.2);seek(start,true);splitPreviewTimer=setInterval(function(){var now=0;try{now=+player.getCurrentTime()||0}catch(e){}if(now>=end-.04){clearInterval(splitPreviewTimer);splitPreviewTimer=null;try{player.pauseVideo()}catch(e){}}},80)}
/* ---- Uzun cumleleri noktadan otomatik bolme ---- */
function numberWordCount(digits){
  var s=String(digits||"").replace(/[^\d]/g,"");
  if(!s)return 1;
  var n=parseInt(s,10);
  if(isNaN(n))return Math.max(1,Math.ceil(s.length/2));
  function under100(x){if(x<20)return 1;return x%10===0?1:2}
  function under1000(x){var w=0;if(x>=100){w+=2;x%=100;if(x)w+=under100(x);return w}return under100(x)}
  if(n<1000)return under1000(n);
  if(n<1000000){var th=Math.floor(n/1000),rest=n%1000;return under1000(th)+1+(rest?under1000(rest):0)}
  return Math.max(2,Math.ceil(s.length/2))
}
function spokenWeight(text){
  var tokens=String(text||"").trim().split(/\s+/).filter(Boolean),total=0;
  tokens.forEach(function(tok){var d=tok.replace(/[^\d]/g,"");total+=(d&&/\d/.test(tok))?numberWordCount(d):1});
  return total||1
}
function splitSentencesRough(text){
  var abbr=/\b(mr|mrs|ms|dr|prof|sr|jr|st|vs|etc|approx|apt|dept|est|gov|corp|inc|co|ltd|ave|blvd|rd|e\.g|i\.e)$/i,PROTECT="\u0000",s=String(text||"");
  var protectedText=s.replace(/(\d)\.(\d)/g,function(m,a,b){return a+PROTECT+b});
  var tokens=protectedText.split(/([.!?]+(?:["')\]]*)\s+)/),out=[],buf="";
  for(var i=0;i<tokens.length;i+=2){
    buf+=tokens[i]+(tokens[i+1]||"");
    var trimmedEnd=(tokens[i]||"").trim();
    var delim=tokens[i+1]||"";
    var periodOnly=/^\.+["')\]]*$/.test(delim.trim()); // yalnız "." ile bitenlerde kısaltma kontrolü uygula, "?"/"!" hep böl
    if(delim&&!(periodOnly&&abbr.test(trimmedEnd))){out.push(buf.trim());buf=""}
  }
  if(buf.trim())out.push(buf.trim());
  return out.map(function(x){return x.split(PROTECT).join(".")}).filter(Boolean)
}
function splitTextProportional(text,ratios){
  var words=String(text||"").trim().split(/\s+/).filter(Boolean);
  if(!words.length)return ratios.map(function(){return ""});
  var weights=words.map(function(w){var d=w.replace(/[^\d]/g,"");return(d&&/\d/.test(w))?numberWordCount(d):1});
  var total=weights.reduce(function(a,b){return a+b},0)||1,cutsAt=[],acc=0;
  for(var i=0;i<ratios.length-1;i++){acc+=ratios[i];cutsAt.push(acc)}
  var out=[],wi=0,cum=0;
  for(var ci=0;ci<cutsAt.length;ci++){
    var target=cutsAt[ci]*total,segWords=[];
    while(wi<words.length&&cum<target){segWords.push(words[wi]);cum+=weights[wi];wi++}
    out.push(segWords.join(" "))
  }
  out.push(words.slice(wi).join(" "));
  return out
}
async function autoSplitLongSegments(){
  if(!study||!study.segments||!study.segments.length)return;
  var newSegments=[],splitCount=0;
  study.segments.forEach(function(x){
    var enSentences=splitSentencesRough(x.transcriptEN);
    if(enSentences.length<2){newSegments.push(x);return}
    var enWeights=enSentences.map(spokenWeight),totalW=enWeights.reduce(function(a,b){return a+b},0)||1;
    var ratios=enWeights.map(function(w){return w/totalW});
    var trSentences=splitSentencesRough(x.translationTR);
    if(trSentences.length!==enSentences.length)trSentences=splitTextProportional(x.translationTR,ratios);
    var start=+x.startSeconds||0,end=+x.endSeconds||start+2,span=Math.max(.4,end-start),cursor=start;
    enSentences.forEach(function(enText,i){
      var dur=span*ratios[i],segStart=cursor,segEnd=(i===enSentences.length-1)?end:cursor+dur;
      cursor=segEnd;
      var seg=Object.assign({},x,{transcriptEN:enText,translationTR:trSentences[i]||"",startSeconds:segStart,endSeconds:segEnd,timingVerified:false,timingConfidence:.4,captionAligned:false,sentenceKey:splitStateKey(segStart,enText)});
      seg.sourceText=isReverse()?seg.translationTR:seg.transcriptEN;
      seg.targetText=isReverse()?seg.transcriptEN:seg.translationTR;
      seg.guideDurationSeconds=englishGuideDuration(seg);
      newSegments.push(seg)
    });
    splitCount++
  });
  if(!splitCount){setStatus("Bolunecek uzun cumle bulunamadi.","ok");return}
  study.segments=newSegments;
  study.source=study.source||{};
  study.source.autoSplitCount=(+study.source.autoSplitCount||0)+splitCount;
  active=0;
  renderTranscript();setActive(0,false);renderWordbook();renderProgress();
  setStatus(splitCount+" uzun cumle noktadan bolundu. Zamanlar tahmini (kelime/sayi agirligina gore); istersen tek tek dinleyip kesinlestirebilirsin.","ok");
  await saveNow();await backupYouTubeNow()
}
function splitStateKey(start,text){return"split|"+Math.round(start*1000)+"|"+String(text||"").toLowerCase().replace(/[^a-z0-9çğıöşü']+/g," ").trim()}
async function saveSentenceSplit(){var idx=splitDraft.index,x=study&&study.segments[idx];if(!x||splitDraft.time==null)return;var bounds=splitTimeBounds(),at=Math.max(bounds.min,Math.min(bounds.max,+splitDraft.time)),en=splitParts(x.transcriptEN,splitDraft.enPos),tr=splitParts(x.translationTR,splitDraft.trPos);if(!en[0]||!en[1]||!tr[0]||!tr[1])return;var original=JSON.parse(JSON.stringify(x)),oldKey=keyOf(x),stateBefore=JSON.parse(JSON.stringify(state())),first=Object.assign({},x,{transcriptEN:en[0],translationTR:tr[0],endSeconds:at,sentenceKey:splitStateKey(+x.startSeconds||0,en[0]),timingVerified:true,timingConfidence:1,captionAligned:true}),second=Object.assign({},x,{transcriptEN:en[1],translationTR:tr[1],startSeconds:at,endSeconds:+x.endSeconds||at+.2,sentenceKey:splitStateKey(at,en[1]),timingVerified:true,timingConfidence:1,captionAligned:true});first.sourceText=isReverse()?first.translationTR:first.transcriptEN;first.targetText=isReverse()?first.transcriptEN:first.translationTR;second.sourceText=isReverse()?second.translationTR:second.transcriptEN;second.targetText=isReverse()?second.transcriptEN:second.translationTR;first.guideDurationSeconds=englishGuideDuration(first);second.guideDurationSeconds=englishGuideDuration(second);lastSplitUndo={videoId:videoId,index:idx,original:original,userState:stateBefore};lastMergeUndo=null;var s=state(),k1=keyOf(first),k2=keyOf(second);["learned","hard","favorites"].forEach(function(name){var value=s[name][oldKey];delete s[name][oldKey];if(value){s[name][k1]=value;s[name][k2]=value}});Object.keys(s.words||{}).forEach(function(word){var w=s.words[word];if(+w.index>idx)w.index=+w.index+1;else if(+w.index===idx){var inFirst=first.transcriptEN.toLowerCase().indexOf(word.toLowerCase())>=0,wseg=inFirst?first:second;w.index=inFirst?idx:idx+1;w.startSeconds=wseg.startSeconds;w.sentenceEN=wseg.transcriptEN;w.sentenceTR=wseg.translationTR}});study.segments.splice(idx,1,first,second);study.source=study.source||{};study.source.manualSplitCount=(+study.source.manualSplitCount||0)+1;active=idx;ownVoiceRecords[oldKey]&&delete ownVoiceRecords[oldKey];closeSplitModal();renderTranscript();setActive(idx,false);renderWordbook();renderProgress();$("undoMerge").hidden=true;$("undoSplit").hidden=false;await saveNow();await backupYouTubeNow()}
async function undoSentenceSplit(){if(!lastSplitUndo||!study||lastSplitUndo.videoId!==videoId)return;var u=lastSplitUndo;if(!study.segments[u.index]||!study.segments[u.index+1])return;study.segments.splice(u.index,2,JSON.parse(JSON.stringify(u.original)));study.userState=JSON.parse(JSON.stringify(u.userState));study.source.manualSplitCount=Math.max(0,(+study.source.manualSplitCount||1)-1);active=u.index;lastSplitUndo=null;$("undoSplit").hidden=true;renderTranscript();setActive(active,false);renderWordbook();renderProgress();await saveNow();await backupYouTubeNow()}
function mergedText(a,b){a=String(a||"").trim();b=String(b||"").trim();if(!a)return b;if(!b)return a;return/[-–—/]$/.test(a)?a+b:a+" "+b}
function mergeStateKey(start,text){return"merge|"+Math.round((+start||0)*1000)+"|"+String(text||"").toLowerCase().replace(/[^a-z0-9çğıöşü']+/g," ").trim()}
function openMergeModal(){if(!study||active<0||active>=study.segments.length-1){updateMergeUi();return}var a=study.segments[active],b=study.segments[active+1],en=mergedText(a.transcriptEN,b.transcriptEN),tr=mergedText(a.translationTR,b.translationTR),speakerA=String(a.speaker||"").trim(),speakerB=String(b.speaker||"").trim(),warning=$("mergeSpeakerWarning");$("mergeCurrentEN").textContent=a.transcriptEN||"";$("mergeCurrentTR").textContent=a.translationTR||"";$("mergeNextEN").textContent=b.transcriptEN||"";$("mergeNextTR").textContent=b.translationTR||"";$("mergePreviewEN").textContent=en;$("mergePreviewTR").textContent=tr;$("mergeTimeRange").textContent=time(a.startSeconds)+" → "+time(b.endSeconds);warning.textContent=speakerA&&speakerB&&speakerA!==speakerB?"Konuşmacılar: "+speakerA+" → "+speakerB:"Aynı konuşma akışı";warning.classList.toggle("is-warning",!!(speakerA&&speakerB&&speakerA!==speakerB));$("mergeModal").hidden=false;try{player.pauseVideo()}catch(e){}}
function closeMergeModal(){$("mergeModal").hidden=true}
async function mergeNextSentence(){if(!study||active<0||active>=study.segments.length-1)return;var idx=active,a=study.segments[idx],b=study.segments[idx+1],ka=keyOf(a),kb=keyOf(b),stateBefore=JSON.parse(JSON.stringify(state())),speakerA=String(a.speaker||"").trim(),speakerB=String(b.speaker||"").trim(),merged=Object.assign({},a,{transcriptEN:mergedText(a.transcriptEN,b.transcriptEN),translationTR:mergedText(a.translationTR,b.translationTR),startSeconds:+a.startSeconds||0,endSeconds:Math.max(+a.startSeconds+.2,+b.endSeconds||+b.startSeconds+2),speaker:speakerA===speakerB?speakerA:(speakerA&&speakerB?speakerA+" → "+speakerB:speakerA||speakerB),timingVerified:true,timingConfidence:1,captionAligned:true,mergedSentenceKeys:[ka,kb]});merged.sentenceKey=mergeStateKey(merged.startSeconds,merged.transcriptEN);merged.sourceText=isReverse()?merged.translationTR:merged.transcriptEN;merged.targetText=isReverse()?merged.transcriptEN:merged.translationTR;merged.guideDurationSeconds=englishGuideDuration(merged);var km=keyOf(merged),s=state();lastMergeUndo={videoId:videoId,index:idx,originals:JSON.parse(JSON.stringify([a,b])),mergedKey:km,userState:stateBefore};lastSplitUndo=null;["learned","hard","favorites"].forEach(function(name){var value=!!(s[name][ka]||s[name][kb]);delete s[name][ka];delete s[name][kb];if(value)s[name][km]=true});["grammar","aiExplanations","shadowAttempts"].forEach(function(name){delete s[name][ka];delete s[name][kb];delete s[name][km]});Object.keys(s.words||{}).forEach(function(word){var w=s.words[word],wi=+w.index;if(wi===idx||wi===idx+1){w.index=idx;w.startSeconds=merged.startSeconds;w.sentenceEN=merged.transcriptEN;w.sentenceTR=merged.translationTR}else if(wi>idx+1)w.index=wi-1});study.segments.splice(idx,2,merged);study.source=study.source||{};study.source.manualMergeCount=(+study.source.manualMergeCount||0)+1;s.lastIndex=idx;s.lastTime=merged.startSeconds;active=idx;closeMergeModal();renderTranscript();setActive(idx,false);renderWordbook();renderProgress();$("undoSplit").hidden=true;$("undoMerge").hidden=false;if(loopOn)setLoop(true);await saveNow();await backupYouTubeNow()}
async function undoSentenceMerge(){if(!lastMergeUndo||!study||lastMergeUndo.videoId!==videoId)return;var u=lastMergeUndo,current=study.segments[u.index];if(!current||keyOf(current)!==u.mergedKey)return;study.segments.splice(u.index,1,JSON.parse(JSON.stringify(u.originals[0])),JSON.parse(JSON.stringify(u.originals[1])));study.userState=JSON.parse(JSON.stringify(u.userState));study.source.manualMergeCount=Math.max(0,(+study.source.manualMergeCount||1)-1);active=u.index;lastMergeUndo=null;$("undoMerge").hidden=true;renderTranscript();setActive(active,false);renderWordbook();renderProgress();if(loopOn)setLoop(true);await saveNow();await backupYouTubeNow()}
function editOpen(){if(active<0)return;var x=study.segments[active];$("editEN").value=x.transcriptEN;$("editTR").value=x.translationTR;$("editStart").value=fmtEditTime(x.startSeconds);$("editEnd").value=fmtEditTime(x.endSeconds);$("editStart").readOnly=false;$("editEnd").readOnly=false;$("editModal").hidden=false}
function editClose(){$("editModal").hidden=true}
function updateExplanationButton(){var b=$("explainSentenceGemini"),x=study&&study.segments&&study.segments[active],cached=x&&state().aiExplanations[keyOf(x)],activeKey=x&&keyOf(x);if(!b)return;function paint(value){if(!study||active<0||keyOf(study.segments[active])!==activeKey)return;b.classList.toggle("has-cache",!!value);b.setAttribute("data-tooltip",value?"Bu cümlenin video ve modülde ortak kayıtlı açıklamasını aç":"Bu cümleyi Gemini ile ayrıntılı açıkla ve iki ekranda ortak kaydet")}paint(cached);if(x)sharedExplanationGet(x.transcriptEN).then(function(shared){if(typeof shared==="string"&&shared){state().aiExplanations[activeKey]=shared;paint(shared)}else if(shared===null){delete state().aiExplanations[activeKey];paint("")}})}
function moduleChoice(){return new Promise(function(resolve){var modal=$("existingModuleModal");modal.hidden=false;function finish(value){modal.hidden=true;resolve(value)}$("existingModuleStudy").onclick=function(){finish("study")};$("existingModuleNew").onclick=function(){finish("new")};$("existingModuleCancel").onclick=function(){finish("cancel")}})}
var YT_PROMPT_KEY="dh-youtube-explanation-prompt-v1";
function savedYoutubePrompt(){try{var r=JSON.parse(localStorage.getItem(YT_PROMPT_KEY)||"null");return r&&typeof r.text==="string"?r.text:""}catch(e){return ""}}
function openPromptEditor(){var text=savedYoutubePrompt()||DEFAULT_YOUTUBE_PROMPT;$("youtubePromptText").value=text;$("youtubePromptStatus").textContent="";$("youtubePromptModal").hidden=false}
async function savePromptEditor(){var text=$("youtubePromptText").value.trim(),status=$("youtubePromptStatus");if(!text||text.length>30000){status.textContent="1–30000 karakterlik bir prompt girin.";return}try{localStorage.setItem(YT_PROMPT_KEY,JSON.stringify({text:text,updatedAt:Date.now()}))}catch(e){status.textContent="Cihaza kaydedilemedi.";return}status.textContent="Cihaza kaydedildi. Bulut eşitlemesi bekleniyor.";try{if(global.DHCloudSync&&DHCloudSync.user){var result=await DHCloudSync.push();status.textContent=result&&result.ok?"Cihaza ve buluta kaydedildi.":"Cihaza kaydedildi; bulut eşitlemesi bekleniyor."}else status.textContent="Cihaza kaydedildi. Bulut için hesabınıza giriş yapın."}catch(e){status.textContent="Cihaza kaydedildi; bulut eşitlemesi bekleniyor."}}
var DEFAULT_YOUTUBE_PROMPT="Sen Dil Harita’da Türk öğrencilere doğal ve anlaşılır İngilizce öğreten deneyimli bir öğretmensin.\n\nAşağıdaki cümleyi Türkçe olarak çok detaylı açıkla, benzer örneklerle pekiştir. Amacın öğrencinin hem duyduğu orijinal ifadeyi anlaması hem de aynı düşünceyi günlük hayatta hangi durumda, nasıl söyleyeceğini öğrenmesidir.\n\nÖğrenci seviyesi: {seviye}\nVideo: {video}\nAktif İngilizce cümle: {cümle}\nMevcut Türkçe karşılık: {çeviri}\n\nÖğrencinin seviyesine uygun açıklama yap. Seviye belirtilmemişse kolay Türkçe kullan ve gramer terimlerini ilk kullanıldıkları yerde açıkla. Çok detaylı ol; ancak ayrıntıyı anlam, kullanım ve öğrenmeye katkı sağlayacak noktalara ayır. Aynı bilgiyi tekrarlayarak metni uzatma.\n\nAçıklamanı aşağıdaki etiketlerle düzenle. Her etiketi ayrı satıra aynen yaz.\n\n[ANLAM]\nCümlenin bağlamdaki doğal Türkçe karşılığını ver. Mevcut çeviride hata varsa düzelt ve nedenini açıkla. Bağlam eksikse kesin yorum yapmak yerine belirsizliği belirt. Videonun başlığından hareketle olay veya konuşmacı niyeti uydurma.\n\n[YAPI VE KALIPLAR]\nCümleyi anlamlı parçalara ayır. Kelimeleri, kalıpları, zamanı ve gramer yapısını bu cümle üzerinden çok detaylı açıkla. Kelimesi kelimesine çevirinin neden yanıltabileceğini göster. Kelimelerin bu cümledeki anlamıyla diğer olası anlamlarını birbirinden ayır.\n\n[HANGİ DURUMDA DOĞAL]\nİfadenin günlük konuşmada, hikâye anlatımında, iş ortamında veya başka bir durumda nasıl duyulduğunu açıkla. Samimi, resmi, edebi, dramatik, sert veya yumuşak bir tonu varsa belirt. Bu değerlendirmeyi bağlama göre yap; yerleşik bir ifadeyi her ortamda en uygun seçenek olarak sunma.\n\n[DAHA SADE NASIL SÖYLERİM]\nAynı düşünceyi temel kelimeler ve kolay takip edilen yapılarla ifade eden doğal alternatifler ver. Gereksiz alternatif üretme. Orijinal cümle zaten sade ve doğalsa bunu belirt.\n\nAlternatiflerin doğal Türkçe karşılıklarını yaz. Sadeleştirirken kişi, zaman, olumsuzluk, niyet ve kesinlik derecesini mümkün olduğunca koru.\n\nAnlam, nezaket veya duygusal ton değişiyorsa farkı açıkça anlat. Özellikle istemek, niyet etmek ve gelecekte bir şey yapacağını ya da yapmayacağını söylemek arasındaki farkları koru. Yakın anlamlı cümleleri tamamen aynı diye sunma. Tam eşdeğer sade bir karşılık yoksa bunu belirt.\n\n[HANGİSİNİ KULLANMALIYIM]\nFarklı ana dillere sahip insanlarla günlük iletişim kuracak öğrenciye bir seçenek öner ve nedenini açıkla. Sadelik, doğallık, duruma uygunluk ve amaçlanan anlamı korumayı birlikte değerlendir. Orijinal ifadenin hangi ortamda tercih edilebileceğini de belirt.\n\n“Herkes anlar”, “yanlış anlaşılma riski sıfır” veya kanıtsız biçimde “en yaygın ifade” gibi kesin iddialar kullanma. Anlaşılabilirliğin kişinin dil seviyesine ve bağlama bağlı olduğunu gözet. Doğal İngilizceyi gösterişli konuşmakla özdeşleştirme.\n\n[BENZER ÖRNEKLER]\nÖğrenilen yapıları farklı günlük durumlarda gösteren İngilizce örnekler ve doğal Türkçe karşılıklarını ver. Yararlı olduğunda orijinal yapıyla sade alternatifini karşılaştır. Her örnek yeni bir kullanım veya anlam farkı öğretsin. Yalnızca kişi adını ya da tek bir kelimeyi değiştirerek örnekleri çoğaltma.\n\n[KISA KONUŞMA]\nÖnerdiğin ifadeyi iki veya üç repliklik doğal bir konuşmada göster. Durumu kısaca belirt ve her İngilizce repliğin Türkçe karşılığını ver. Öğrenci ifadeyi ne zaman söyleyeceğini ve karşılığında ne duyabileceğini görsün.\n\n[TELAFFUZ]\nÖnemli vurgu, kısaltma ve ses bağlantılarını açıkla. Türkçe harflerle telaffuz verirsen bunun yaklaşık olduğunu belirt. Açık ve anlaşılır söyleyişi temel al; sesleri azaltmanın veya hızlı konuşmanın zorunlu olduğu izlenimini verme.\n\n[YAYGIN HATALAR]\nTürk öğrencilerin bu cümlede yapabileceği anlam, yapı ve kullanım hatalarını doğru biçimleriyle açıkla. Gramer açısından yanlış olan bir ifadeyle doğru fakat bağlama daha az uygun olan bir ifadeyi birbirinden ayır.\n\n[SIRA SENDE]\nÖğrenciden öğrendiği yapıyla kısa bir cümle kurmasını veya iki ifade arasındaki anlam farkını değerlendirmesini isteyen tek bir alıştırma sorusu sor. Soru, açıklamada öğretilen bir noktayı ölçsün.\n\n[ÖRNEK CEVAP]\nAlıştırmanın örnek cevabını ve kısa gerekçesini ver. Birden fazla doğru cevap mümkünse sunduğun cevabın tek seçenek olmadığını belirt.\n\nMetin içinde geçen her İngilizce kelime, kalıp veya cümleyi köşeli parantez içine al; örnek: [That price is just for the campaign.] Türkçe metni parantez içine alma, yalnızca İngilizce kısımları işaretle.\n\nTürkçe yanıt ver. Bölüm etiketleri ve bu köşeli parantezler dışında Markdown, JSON, HTML, tablo, kod bloğu, bağlantı, emoji, yıldız veya başına # konmuş başlık kullanma. Etiketlerden önce veya son bölümden sonra ek açıklama yazma.";
function explanationPrompt(x){var prev=study.segments[active-1],next=study.segments[active+1],context={level:study.level,videoTitle:study.title,time:time(x.startSeconds),previous:prev&&prev.transcriptEN,sentence:x.transcriptEN,translation:x.translationTR,next:next&&next.transcriptEN};var custom=savedYoutubePrompt();if(custom)return custom.replace(/\{(seviye|video|cümle|çeviri)\}/g,function(_,key){return String({seviye:context.level||"belirtilmedi",video:context.videoTitle||"belirtilmedi",cümle:context.sentence||"",çeviri:context.translation||"yok"}[key])});if(global.DHGemini&&DHGemini.explanationPrompt)return DHGemini.explanationPrompt(context);return"Bu cümleyi detaylı açıkla.\nAKTİF İNGİLİZCE CÜMLE: "+x.transcriptEN+"\nMevcut Türkçe karşılık: "+(x.translationTR||"yok")}
function setAiAnswerPlain(value){var out=$("aiAnswer"),nb=$("aiNotes");if(nb)nb.hidden=true;hideExplanationNoteForm();out.classList.remove("is-formatted-explanation");out.textContent=String(value||"");wrapExplanationWords(out);bindWordButtons()}
function renderAiExplanation(value){var out=$("aiAnswer"),text=String(value||"").trim();out.classList.remove("is-loading");if(text&&global.DHGemini&&DHGemini.formatExplanation){out.classList.add("is-formatted-explanation");out.innerHTML=DHGemini.formatExplanation(text)}else{out.classList.remove("is-formatted-explanation");out.textContent=text||"Açıklama alınamadı."}wrapExplanationWords(out);bindWordButtons();hideExplanationNoteForm();renderExplanationNotes()}
/* EK AÇIKLAMALAR: kullanıcı açıklamanın altına kendi sorusunu sorar;
   Gemini'ye yalnızca asıl cümle + soru gider, soru-cevap cümleye eklenir.
   Silme "del" işaretiyle yapılır ki bulut birleştirmesinde geri gelmesin. */
function explanationNotesStore(){var s=state();s.explanationNotes=s.explanationNotes&&typeof s.explanationNotes==="object"?s.explanationNotes:{};return s.explanationNotes}
function explanationNotesFor(key){var list=explanationNotesStore()[key];return Array.isArray(list)?list.filter(function(n){return n&&!n.del&&n.a}):[]}
function renderExplanationNotes(){var box=$("aiNotes"),x=study&&study.segments&&study.segments[active];if(!box)return;var list=x?explanationNotesFor(keyOf(x)):[];if(!list.length){box.hidden=true;box.innerHTML="";return}box.hidden=false;box.innerHTML='<h4>Ek açıklamalar</h4>'+list.map(function(n,i){return'<article class="yt-ai-note"><div class="yt-ai-note-q"><span><b>❓ '+(i+1)+'.</b> '+esc(n.q)+'</span><button type="button" class="yt-ai-note-del" data-note-del="'+esc(String(n.at))+'" title="Bu eki sil" aria-label="Bu eki sil">🗑</button></div><div class="yt-ai-note-a'+(global.DHGemini&&DHGemini.formatNote?' is-formatted':'')+'">'+(global.DHGemini&&DHGemini.formatNote?DHGemini.formatNote(n.a):esc(n.a))+'</div></article>'}).join("");Array.prototype.forEach.call(box.querySelectorAll(".yt-ai-note-a"),wrapExplanationWords);bindWordButtons()}
function hideExplanationNoteForm(){var f=$("aiNoteForm");if(f)f.hidden=true}
function openExplanationNoteForm(){var f=$("aiNoteForm"),q=$("aiNoteQuestion");if(!f||!q)return;f.hidden=false;q.value="";q.focus()}
function deleteExplanationNote(at){var x=study&&study.segments&&study.segments[active];if(!x)return;var list=explanationNotesStore()[keyOf(x)];if(!Array.isArray(list))return;list.forEach(function(n){if(n&&String(n.at)===String(at)){n.del=true;n.q="";n.a=""}});renderExplanationNotes();scheduleSave();backupYouTubeNow()}
function reopenExplanationModal(key){if(!study||active<0||keyOf(study.segments[active])!==key)return;var cached=state().aiExplanations[key]||"";$("aiQuick").innerHTML="";$("aiModal").hidden=false;$("aiFooter").hidden=!cached;if(cached)renderAiExplanation(cached);else renderExplanationNotes()}
function askExplanationNote(question){if(!study||active<0)return;var q=String(question||"").trim();if(!q){var input=$("aiNoteQuestion");if(input)input.focus();return}var x=study.segments[active],key=keyOf(x),idx=active;hideExplanationNoteForm();if(!global.DHGemini||!DHGemini.ask){setStatus("Gemini köprüsü yüklenmedi.","error");return}$("aiModal").hidden=true;DHGemini.ask({title:"Ek açıklama · Gemini'ye sor",providerName:"Gemini",openUrl:DHGemini.url,prompt:'Cümle: "'+String(x.transcriptEN||"").trim()+'"\n\n'+q,noJobId:true,hint:"Gemini'nin cevabını yapıştır…",autoApply:true,resume:{type:"youtube-explanation-note",videoId:videoId,sentenceKey:key,sentenceIndex:idx,question:q},parse:function(t){return String(t||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim()},onResult:function(t){var a=String(t||"").trim();if(a){var store=explanationNotesStore();if(!Array.isArray(store[key]))store[key]=[];store[key].push({q:q,a:a,at:Date.now()});scheduleSave();backupYouTubeNow()}reopenExplanationModal(key)},onCancel:function(){reopenExplanationModal(key)}})}
async function openSentenceExplanation(force){if(!study||active<0)return;var x=study.segments[active],key=keyOf(x),cached=await sharedExplanationFor(x);$("aiQuick").innerHTML="";if(cached&&!force){$("aiModal").hidden=false;$("aiFooter").hidden=false;renderAiExplanation(cached);return}$("aiModal").hidden=true;if(!global.DHGemini||!DHGemini.ask){$("aiModal").hidden=false;$("aiFooter").hidden=true;setAiAnswerPlain("Gemini kopyala–yapıştır köprüsü yüklenmedi.");return}DHGemini.ask({title:"Cümleyi Gemini ile açıkla · Düz metin",providerName:"Gemini",openUrl:DHGemini.url,prompt:explanationPrompt(x),promptEditor:{get:function(){return savedYoutubePrompt()||DEFAULT_YOUTUBE_PROMPT},render:function(){return explanationPrompt(x)},save:async function(text){localStorage.setItem(YT_PROMPT_KEY,JSON.stringify({text:text,updatedAt:Date.now()}));if(global.DHCloudSync&&DHCloudSync.user){try{var r=await DHCloudSync.push();if(r&&r.ok)return "Prompt cihaza ve buluta kaydedildi."}catch(e){}}return "Prompt cihaza kaydedildi; bulut için giriş ve bağlantı gerekir."}},hint:"Gemini'nin etiketli düz metin cevabını yapıştır…",autoApply:true,confirmResult:!!(force&&cached),resume:{type:"youtube-explanation",videoId:videoId,sentenceKey:key,sentenceIndex:active},parse:function(t){return String(t||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim()},onResult:function(t){var value=String(t||"").trim();$("aiModal").hidden=false;renderAiExplanation(value);$("aiFooter").hidden=!value;if(value){state().aiExplanations[key]=value;sharedExplanationSave(x.transcriptEN,value);updateExplanationButton();scheduleSave();backupYouTubeNow()}},onCancel:function(){if(cached){$("aiModal").hidden=false;renderAiExplanation(cached);$("aiFooter").hidden=false}}})}
function askOpen(){openSentenceExplanation(false)}
function askQuestion(question){var x=study.segments[active],prev=study.segments[active-1],next=study.segments[active+1],prompt=["Sen Dil Harita İngilizce öğretmenisin. Kullanıcının seviyesi: "+study.level,"Video: "+study.title+" · zaman: "+time(x.startSeconds),"Önceki cümle: "+(prev?prev.transcriptEN:"yok"),"AKTİF CÜMLE: "+x.transcriptEN,"Türkçesi: "+x.translationTR,"Sonraki cümle: "+(next?next.transcriptEN:"yok"),"Kullanıcı isteği: "+question,"Türkçe, kısa, öğretici ve bu bağlama özel cevap ver."].join("\n");$("aiFooter").hidden=true;setAiAnswerPlain("Gemini cevabı bekleniyor…");$("aiAnswer").classList.add("is-loading");if(!global.DHGemini||!DHGemini.ask){setAiAnswerPlain("Gemini köprüsü yüklenmedi.");return}DHGemini.ask({title:"Aktif cümleyi Gemini ile incele",prompt:prompt,hint:"Gemini cevabını buraya yapıştır…",autoApply:true,resume:{type:"youtube-question",videoId:videoId,sentenceKey:keyOf(x),sentenceIndex:active,question:String(question||"")},parse:function(t){return String(t||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim()},onResult:function(t){$("aiAnswer").classList.remove("is-loading");setAiAnswerPlain(t||"Cevap alınamadı.")},onCancel:function(){$("aiAnswer").classList.remove("is-loading");setAiAnswerPlain("Soru iptal edildi.")}})}
function restorePendingGemini(){
 if(!study||!global.DHGemini||!DHGemini.pending||(DHGemini.hasOverlay&&DHGemini.hasOverlay()))return false;
 var job=DHGemini.pending(),resume=job&&job.resume;if(!job||job.page!==location.pathname||!resume||String(resume.videoId||"")!==String(videoId))return false;
 if(resume.type==="youtube-resegment"){runResegmentWorkflow(resume);return true}
 if(resume.type==="youtube-translation"){translateStudyWithGemini(study,!!resume.force,resume,true,resume.sourceLanguage,resume.targetLanguage).catch(function(e){setTranslationMessage(e&&e.message||"Çeviri bekliyor · yeniden dene",false)});return true}
 if(resume.type==="youtube-patterns"){findPatternsWorkflow();return true}
 if(resume.type==="youtube-drill"){startDrill(Array.isArray(resume.rows)?resume.rows:[]);return true}
 var index=(study.segments||[]).findIndex(function(row){return keyOf(row)===String(resume.sentenceKey||"")});
 if(index<0&&+resume.sentenceIndex>=0&&study.segments[+resume.sentenceIndex])index=+resume.sentenceIndex;
 if(index<0)return false;setActive(index,false);
 if(resume.type==="youtube-explanation"){openSentenceExplanation(true);return true}
 if(resume.type==="youtube-explanation-note"){askExplanationNote(String(resume.question||""));return true}
 if(resume.type==="youtube-question"){$("aiModal").hidden=false;askQuestion(String(resume.question||"Bu cümleyi açıkla"));return true}
 if(resume.type==="youtube-grammar"){switchPanel("grammar");analyzeGrammar();return true}
 return false;
}
function normWords(s){return String(s||"").toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim().split(" ").filter(Boolean)}
function levenshtein(a,b){var m=a.length,n=b.length,row=Array(n+1),next=[],i,j;for(j=0;j<=n;j++)row[j]=j;for(i=1;i<=m;i++){next=[i];for(j=1;j<=n;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}return row[n]}
function compare(target,heard){var a=normWords(target),b=normWords(heard),max=Math.max(a.length,b.length,1),score=Math.max(0,Math.round((1-levenshtein(a,b)/max)*100));return{score:score,target:a.join(" "),heard:b.join(" ")}}
function showPractice(html){var box=$("practiceBox");box.hidden=false;box.innerHTML=html;var meter=box.querySelector(".yt-shadow-wave.is-recording");if(meter){meter.id="shadowToneMeter";meter.classList.add("yt-tone-meter");meter.insertAdjacentHTML("beforebegin",'<div class="yt-tone-head"><b>Canlı ses tonu</b><span id="shadowToneLabel" class="is-quiet">Gri · ses bekleniyor</span></div>');meter.insertAdjacentHTML("afterend",'<div class="yt-tone-legend"><span><i class="is-strong"></i>Koyu yeşil · iyi</span><span><i class="is-soft"></i>Açık yeşil · hafif</span><span><i></i>Gri · sessiz</span></div>');setTimeout(function(){if(mediaStream)startMicMeter(mediaStream)},0)}}
function startDictation(){if(!requireEnglishSentence())return;if(active<0)return;if(!hasExactTiming()){showTimingRequired();return}setLoop(true);captionOn=false;$("captionLayer").hidden=true;var x=study.segments[active];showPractice('<h3>⌨ Duyduğunu yaz</h3><p>Cümle döngüde. Duyduğunuz İngilizce cümleyi yazın.</p><form id="dictationForm"><input id="dictationInput" autocomplete="off" placeholder="Duyduğunu İngilizce yaz…"><button type="submit">Kontrol et</button></form><div id="dictationResult"></div>');$("dictationForm").onsubmit=function(e){e.preventDefault();var heard=$("dictationInput").value,r=compare(x.transcriptEN,heard),out=$("dictationResult");out.className="yt-practice-result "+(r.score>=85?"good":"bad");out.textContent="%"+r.score+" eşleşme · "+(r.score>=85?"Harika, cümleyi yakaladınız.":"Tekrar dinleyin: "+x.transcriptEN);captionOn=true;$("captionLayer").hidden=false;videoSrsGrade(x,r.score>=85?"good":"hard",{score:r.score,answer:r.score<85?heard:"",kind:"dikte"})}}
function stopMicMeter(){if(micMeterFrame){try{(global.cancelAnimationFrame||clearTimeout)(micMeterFrame)}catch(e){}}micMeterFrame=0;try{if(micSource)micSource.disconnect()}catch(e){}micSource=null;micAnalyser=null;micMeterData=null;if(micAudioContext){try{micAudioContext.close()}catch(e){}}micAudioContext=null}
function startMicMeter(stream){stopMicMeter();var C=global.AudioContext||global.webkitAudioContext;if(!C||!stream)return;try{micAudioContext=new C();micAnalyser=micAudioContext.createAnalyser();micAnalyser.fftSize=256;micAnalyser.smoothingTimeConstant=.72;micSource=micAudioContext.createMediaStreamSource(stream);micSource.connect(micAnalyser);micMeterData=new Uint8Array(micAnalyser.fftSize)}catch(e){stopMicMeter();return}var raf=global.requestAnimationFrame||function(fn){return setTimeout(fn,50)};function draw(){if(!micAnalyser||!micMeterData)return;micAnalyser.getByteTimeDomainData(micMeterData);var sum=0;for(var i=0;i<micMeterData.length;i++){var v=(micMeterData[i]-128)/128;sum+=v*v}var rms=Math.sqrt(sum/micMeterData.length),state=rms<.025?"quiet":rms<.085?"soft":"strong",level=state==="quiet"?0:Math.min(1,Math.max(.12,(rms-.018)*8)),bars=document.querySelectorAll("#shadowToneMeter i"),filled=Math.max(0,Math.round(level*bars.length));Array.prototype.forEach.call(bars,function(b,n){b.className=n<filled?(state==="strong"?"is-strong":"is-soft"):"";b.style.height=(8+Math.round((n<filled?level:.04)*26*(.55+((n*7)%10)/20)))+"px"});var label=$("shadowToneLabel");if(label){label.className="is-"+state;label.textContent=state==="strong"?"Koyu yeşil · iyi seviye":state==="soft"?"Açık yeşil · biraz daha güçlü":"Gri · ses bekleniyor"}micMeterFrame=raf(draw)}draw()}
function stopShadowMedia(done){shadowOnePass=false;stopShadowGuides();stopMicMeter();var rec=mediaRecorder,called=false;function complete(){if(called)return;called=true;if(done)done()}try{if(rec&&rec.state!=="inactive"){var prior=rec.onstop;rec.onstop=function(e){if(prior)prior.call(rec,e);complete()};rec.stop()}else complete()}catch(e){complete()}try{if(mediaStream)mediaStream.getTracks().forEach(function(t){t.stop()})}catch(e){}mediaStream=null}
function shadowWordHtml(target,heard){var got=normWords(heard),used={};return normWords(target).map(function(w){var hit=false;for(var i=0;i<got.length;i++)if(!used[i]&&got[i]===w){used[i]=true;hit=true;break}return'<span class="'+(hit?'hit':'')+'">'+esc(w)+'</span>'}).join(" ")}
function renderShadowResult(x,heard,confidence,elapsed){var r=compare(x.transcriptEN,heard),target=normWords(x.transcriptEN),said=normWords(heard),matched=0,copy=said.slice();target.forEach(function(w){var i=copy.indexOf(w);if(i>=0){matched++;copy.splice(i,1)}});var completeness=Math.round(matched/Math.max(1,target.length)*100),expected=Math.max(1,(+x.endSeconds-+x.startSeconds)),ratio=elapsed/expected,fluency=Math.max(0,Math.min(100,Math.round(100-Math.abs(1-ratio)*45))),trust=Math.max(0,Math.min(100,Math.round((+confidence||0)*100))),attempt={at:Date.now(),textScore:r.score,completeness:completeness,fluency:fluency,confidence:trust,heard:heard,elapsed:elapsed},k=keyOf(x),list=state().shadowAttempts[k]||[];list.push(attempt);state().shadowAttempts[k]=list.slice(-10);scheduleSave();var rows=[["Doğruluk",r.score],["Tamlık",completeness],["Akıcılık",fluency]];showPractice('<section class="yt-shadow-studio is-result"><header><span class="yt-shadow-kicker">✓ KAYIT TAMAMLANDI</span><strong class="yt-shadow-score">%'+r.score+'</strong></header><div class="yt-score-list">'+rows.map(function(row){return'<div><span>'+row[0]+'</span><i><b style="width:'+row[1]+'%"></b></i><strong>%'+row[1]+'</strong></div>'}).join("")+'</div><div class="yt-shadow-record yt-shadow-result-actions"><button class="yt-record-primary" id="shadowSyncToggle" type="button">■ Eşleşmeyi durdur</button><button id="shadowRetry" type="button">↻ Tekrarla</button></div><p class="yt-shadow-save" id="shadowSaveState">Cihaza kaydediliyor…</p><details class="yt-shadow-disclosure"><summary>Sözcük karşılaştırması</summary><p>Algılanan: “'+esc(heard||"—")+'”</p><div class="yt-shadow-words">'+shadowWordHtml(x.transcriptEN,heard)+'</div></details><details class="yt-shadow-disclosure"><summary>Ayrıntılı sonuçlar</summary><div class="yt-shadow-detail-grid"><span>Tanıma güveni <b>%'+trust+'</b></span><span>Kayıt süresi <b>'+elapsed.toFixed(1)+' sn</b></span></div><button class="yt-open-acoustic" id="openAcousticLab" type="button">〽 Ayrıntılı ses analizi</button></details></section>');persistShadowRecording(x,attempt);$("shadowRetry").onclick=function(){stopShadowSync();startShadowing()};$("shadowSyncToggle").onclick=function(){if(shadowSyncOn){stopShadowSync();this.textContent="▶ Kaydımı oynat"}else{startShadowSync(x);this.textContent="■ Eşleşmeyi durdur"}};$("openAcousticLab").onclick=openAudioLab;setTimeout(function(){startShadowSync(x)},140);videoSrsGrade(x,r.score>=85?"good":"hard",{score:r.score,answer:r.score<85?heard:"",kind:"shadowing"})}
function shadowTargetFor(x){var i=study&&study.segments?study.segments.indexOf(x):-1,start=+x.startSeconds||0,end=i>=0?segmentEnd(i):(+x.endSeconds||start+2);return Math.max(.8,end-start)}
function stopShadowGuides(){clearInterval(shadowSignalTimer);clearInterval(shadowDurationTimer);clearTimeout(shadowEndTimer);shadowSignalTimer=null;shadowDurationTimer=null;shadowEndTimer=null;shadowStopHandler=null}
function showShadowEndSignal(){var signal=$("shadowSignal"),text=$("shadowSignalText"),hint=$("shadowDurationHint"),fill=$("shadowDurationFill");if(signal){signal.classList.remove("is-start","is-ready");signal.classList.add("is-stop")}if(text)text.textContent="BİTİR";if(hint)hint.textContent="Süre tamamlandı · konuşmayı bırakın.";if(fill){fill.style.width="100%";fill.classList.add("is-complete")}}
function startShadowCountdown(x,start){var handler=shadowStopHandler;stopShadowGuides();shadowStopHandler=handler;shadowTargetSeconds=shadowTargetFor(x);forceShadowMute();setLoop(true);showPractice('<section class="yt-shadow-studio is-countdown"><span class="yt-shadow-kicker">HAZIR OL</span><div class="yt-countdown-number" id="shadowSignal"><b id="shadowSignalText">3</b></div><strong class="yt-countdown-sentence">'+esc(x.transcriptEN)+'</strong><div class="yt-shadow-meta"><span>Hedef süre</span><b>'+shadowTargetSeconds.toFixed(1)+' saniye</b></div><p>Yeşil işarette konuşmaya başlayın.</p></section>');var n=3;shadowSignalTimer=setInterval(function(){if(studyMode!=="shadow"){stopShadowGuides();return}n--;var text=$("shadowSignalText");if(n>0){if(text)text.textContent=String(n);return}clearInterval(shadowSignalTimer);shadowSignalTimer=null;if(start)start()},850)}
function startShadowDurationGuide(x){clearInterval(shadowDurationTimer);clearTimeout(shadowEndTimer);shadowTargetSeconds=shadowTargetFor(x);function update(){var elapsed=Math.max(0,(Date.now()-shadowStartedAt)/1000),ratio=elapsed/shadowTargetSeconds,fill=$("shadowDurationFill"),elapsedEl=$("shadowElapsed"),remaining=$("shadowRemaining"),hint=$("shadowDurationHint");if(fill){fill.style.width=Math.min(100,ratio*100)+"%";fill.classList.toggle("is-near",ratio>=.72&&ratio<1);fill.classList.toggle("is-complete",ratio>=1)}if(elapsedEl)elapsedEl.textContent=elapsed.toFixed(1)+" sn";if(remaining)remaining.textContent=Math.max(0,shadowTargetSeconds-elapsed).toFixed(1)+" sn kaldı";if(hint)hint.textContent=ratio<.72?"Cümleyi doğal hızda sürdürün.":ratio<1?"Hedef süreye yaklaşıyorsunuz.":"Süre tamamlandı · konuşmayı bırakın."}update();shadowDurationTimer=setInterval(update,50);var passed=Math.max(0,Date.now()-shadowStartedAt);shadowEndTimer=setTimeout(function(){showShadowEndSignal();if(shadowStopHandler)shadowStopHandler(true)},Math.max(0,shadowTargetSeconds*1000-passed))}
function renderShadowRecording(x,stop){var target=shadowTargetFor(x);showPractice('<section class="yt-shadow-studio is-recording"><header><span class="yt-shadow-live"><i></i> KAYIT YAPILIYOR</span><b>'+target.toFixed(1)+' sn</b></header><strong class="yt-recording-sentence">'+esc(x.transcriptEN)+'</strong><div class="yt-shadow-wave is-recording">'+new Array(25).fill("<i></i>").join("")+'</div><div class="yt-shadow-duration"><div class="yt-duration-track"><i id="shadowDurationFill"></i><em></em></div><footer><b id="shadowElapsed">0.0 sn</b><span id="shadowRemaining">'+target.toFixed(1)+' sn kaldı</span></footer><small id="shadowDurationHint">Cümleyi doğal hızda sürdürün.</small></div><div class="yt-signal is-start" id="shadowSignal" hidden><b id="shadowSignalText">BAŞLA</b></div><button class="yt-studio-stop" id="shadowStop" type="button">■ Bitir</button></section>');$("shadowStop").onclick=function(){stop(false)};startShadowDurationGuide(x)}
async function beginShadowCapture(x,R){recordedChunks=[];recordedAudioBlob=null;if(recordedAudioUrl){URL.revokeObjectURL(recordedAudioUrl);recordedAudioUrl=""}try{mediaStream=await navigator.mediaDevices.getUserMedia({audio:true});if(!global.MediaRecorder)throw new Error("MediaRecorder desteklenmiyor");mediaRecorder=new MediaRecorder(mediaStream);mediaRecorder.ondataavailable=function(e){if(e.data&&e.data.size)recordedChunks.push(e.data)};mediaRecorder.onstop=function(){if(recordedChunks.length){recordedAudioBlob=new Blob(recordedChunks,{type:mediaRecorder.mimeType||"audio/webm"});recordedAudioUrl=URL.createObjectURL(recordedAudioBlob)}}}catch(e){mediaStream=null;showPractice('<h3>Mikrofon açılamadı</h3><p>Sesinizi görüntüyle eşleştirebilmek için mikrofon izni gereklidir.</p><button id="shadowRetry" type="button">Yeniden dene</button>');$("shadowRetry").onclick=startShadowing;return}recognition=new R();recognition.lang="en-US";recognition.continuous=true;recognition.interimResults=false;var heard=[],confidences=[],userStopped=false,finalized=false,fatal=false,captureStarted=false,autoEnded=false,restartTimer=null;function finish(){if(finalized)return;finalized=true;clearTimeout(restartTimer);var elapsed=Math.max(.5,(Date.now()-shadowStartedAt)/1000),text=heard.join(" ").trim(),confidence=confidences.length?confidences.reduce(function(a,b){return a+b},0)/confidences.length:0;stopShadowMedia(function(){setTimeout(function(){renderShadowResult(x,text,confidence,elapsed)},autoEnded?650:220)})}function fail(){if(finalized)return;finalized=true;clearTimeout(restartTimer);stopShadowMedia();showPractice('<h3>Mikrofon tamamlanamadı</h3><p>Mikrofon iznini ve internet bağlantısını kontrol edin. Sessiz video döngüsü devam ediyor.</p><button id="shadowRetry" type="button">Yeniden dene</button>');$("shadowRetry").onclick=startShadowing}function stopCapture(auto){if(userStopped)return;userStopped=true;autoEnded=!!auto;showShadowEndSignal();try{recognition.stop()}catch(e){finish()}setTimeout(finish,500)}shadowStopHandler=stopCapture;recognition.onstart=function(){if(captureStarted)return;captureStarted=true;renderShadowRecording(x,stopCapture)};recognition.onresult=function(ev){for(var i=ev.resultIndex||0;i<ev.results.length;i++){var result=ev.results[i],alt=result&&result[0];if(result&&result.isFinal&&alt){heard.push(String(alt.transcript||"").trim());confidences.push(+alt.confidence||0)}}};recognition.onerror=function(ev){fatal=!!(ev&&/not-allowed|service-not-allowed|audio-capture/.test(ev.error||""));if(fatal)fail()};recognition.onend=function(){if(finalized)return;if(userStopped)return finish();if(fatal)return;restartTimer=setTimeout(function(){if(finalized||userStopped||studyMode!=="shadow")return finish();try{recognition.start()}catch(e){restartTimer=setTimeout(function(){try{recognition.start()}catch(x){fail()}},300)}},120)};startShadowCountdown(x,function(){if(studyMode!=="shadow")return stopShadowMedia();var ls=+x.startSeconds||0;shadowOnePass=true;seek(ls,true);waitShadowVideoStart(ls).then(function(){if(studyMode!=="shadow"||finalized)return;try{shadowStartedAt=Date.now();mediaRecorder.start();recognition.start()}catch(e){fail()}})})}
/* Kayit saati ancak video cumlenin basindan GERCEKTEN oynamaya basladiginda baslar;
   aksi halde YouTube seek gecikmesi kadar sure farki olusuyordu. */
function waitShadowVideoStart(ls){return new Promise(function(resolve){if(ttsFallback||!player||!global.YT){resolve();return}var t0=Date.now();(function poll(){var ok=false;try{ok=player.getPlayerState()===YT.PlayerState.PLAYING&&Math.abs((+player.getCurrentTime()||0)-ls)<.6}catch(e){ok=true}if(ok||Date.now()-t0>2500)return resolve();setTimeout(poll,40)})()})}
function startShadowing(){if(!requireEnglishSentence())return;if(active<0)return;if(!hasExactTiming()){showTimingRequired();return}var R=global.SpeechRecognition||global.webkitSpeechRecognition;if(!R){showPractice("<h3>🎙 Shadowing</h3><p>Bu tarayıcı konuşma tanımayı desteklemiyor. Sessiz video döngüsünü izleyerek cümleyi sesli tekrar edebilirsiniz.</p>");return}clearTimeout(shadowTimer);stopShadowSync();forceShadowMute();setLoop(true);beginShadowCapture(study.segments[active],R)}

function bindTimelineAligner(){
 var track=$("alignTrack"),handleL=$("alignHandleLeft"),handleR=$("alignHandleRight"),dragBody=$("alignDragBody");
 var dragMode=null,startX=0,initialStart=0,initialEnd=0;

 function onPointerDown(e,mode){
  if(!study||active<0||alignDraft.index!==active)return;
  dragMode=mode;
  startX=e.clientX||(e.touches&&e.touches[0].clientX)||0;
  initialStart=alignDraft.start;
  initialEnd=alignDraft.end;
  window.addEventListener("pointermove",onPointerMove);
  window.addEventListener("pointerup",onPointerUp);
  e.preventDefault();
 }

 function onPointerMove(e){
  if(!dragMode||!study||active<0)return;
  var dur=player&&player.getDuration?+player.getDuration()||0:0;
  if(!dur&&study.source)dur=+study.source.durationSeconds||0;
  if(dur<=0)return;

  var curX=e.clientX||(e.touches&&e.touches[0].clientX)||0;
  var dx=curX-startX;
  var trackW=track.getBoundingClientRect().width||1;
  var dSec=(dx/trackW)*dur;
  var minStart=minAllowedStart(active);

  if(dragMode==="move"){
   var span=initialEnd-initialStart;
   var newS=Math.max(minStart,Math.min(dur-span,initialStart+dSec));
   alignDraft.start=Math.round(newS*100)/100;
   alignDraft.end=Math.round((newS+span)*100)/100;
  }else if(dragMode==="left"){
   var newSL=Math.max(minStart,Math.min(alignDraft.end-0.3,initialStart+dSec));
   alignDraft.start=Math.round(newSL*100)/100;
  }else if(dragMode==="right"){
   var newER=Math.max(alignDraft.start+0.3,Math.min(dur,initialEnd+dSec));
   alignDraft.end=Math.round(newER*100)/100;
  }
  alignDraft.dirty=true;
  updateTimelineAlignerUi();
  seek(alignDraft.start,false);
 }

 function onPointerUp(){
  if(dragMode){
   dragMode=null;
   window.removeEventListener("pointermove",onPointerMove);
   window.removeEventListener("pointerup",onPointerUp);
  }
 }

 if(handleL)handleL.onpointerdown=function(e){onPointerDown(e,"left")};
 if(handleR)handleR.onpointerdown=function(e){onPointerDown(e,"right")};
 if(dragBody)dragBody.onpointerdown=function(e){onPointerDown(e,"move")};

 if(track){
  track.onclick=function(e){
   if(e.target.closest("#alignSegmentBlock"))return;
   var rect=track.getBoundingClientRect();
   var pct=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
   var dur=player&&player.getDuration?+player.getDuration()||0:0;
   if(!dur&&study.source)dur=+study.source.durationSeconds||0;
   seek(dur*pct,true);
  };
 }

 if($("alignStartEarlier")){
  $("alignStartEarlier").onclick=function(){
   if(active<0||!study)return;
   var minStart=minAllowedStart(active);
   alignDraft.start=Math.max(minStart,Math.round((alignDraft.start-0.2)*100)/100);
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(alignDraft.start,true);
  };
 }

 if($("alignStartLater")){
  $("alignStartLater").onclick=function(){
   if(active<0||!study)return;
   alignDraft.start=Math.min(alignDraft.end-0.3,Math.round((alignDraft.start+0.2)*100)/100);
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(alignDraft.start,true);
  };
 }

 if($("alignEndEarlier")){
  $("alignEndEarlier").onclick=function(){
   if(active<0||!study)return;
   alignDraft.end=Math.max(alignDraft.start+0.3,Math.round((alignDraft.end-0.2)*100)/100);
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(Math.max(alignDraft.start,alignDraft.end-1),true);
  };
 }

 if($("alignEndLater")){
  $("alignEndLater").onclick=function(){
   if(active<0||!study)return;
   var dur=player&&player.getDuration?+player.getDuration()||0:0;
   if(!dur&&study.source)dur=+study.source.durationSeconds||9999;
   alignDraft.end=Math.min(dur,Math.round((alignDraft.end+0.2)*100)/100);
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(Math.max(alignDraft.start,alignDraft.end-1),true);
  };
 }

 if($("alignNudgeLeft")){
  $("alignNudgeLeft").onclick=function(){
   if(active<0||!study)return;
   var span=alignDraft.end-alignDraft.start;
   var minStart=minAllowedStart(active);
   alignDraft.start=Math.max(minStart,Math.round((alignDraft.start-0.5)*100)/100);
   alignDraft.end=Math.round((alignDraft.start+span)*100)/100;
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(alignDraft.start,true);
  };
 }

 if($("alignNudgeRight")){
  $("alignNudgeRight").onclick=function(){
   if(active<0||!study)return;
   var span=alignDraft.end-alignDraft.start;
   alignDraft.start=Math.round((alignDraft.start+0.5)*100)/100;
   alignDraft.end=Math.round((alignDraft.start+span)*100)/100;
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(alignDraft.start,true);
  };
 }

 if($("alignSetCurrentStart")){
  $("alignSetCurrentStart").onclick=function(){
   if(active<0||!study||!player)return;
   var now=+player.getCurrentTime()||0;
   var span=Math.max(0.8,alignDraft.end-alignDraft.start);
   var minStart=minAllowedStart(active);
   alignDraft.start=Math.max(minStart,Math.round(now*100)/100);
   alignDraft.end=Math.round((alignDraft.start+span)*100)/100;
   alignDraft.dirty=true;
   updateTimelineAlignerUi();
   seek(alignDraft.start,true);
  };
 }

 if($("alignTestPlay")){
  $("alignTestPlay").onclick=function(){
   seek(alignDraft.start,true);
  };
 }

 if($("alignResetBtn")){
  $("alignResetBtn").onclick=function(){
   if(active<0||!study)return;
   initAlignDraft(active);
   seek(alignDraft.start,false);
  };
 }

 if($("alignSaveBtn")){
  $("alignSaveBtn").onclick=async function(){
   if(active<0||!study||!study.segments[active])return;
   var curIdx=active;
   var x=study.segments[curIdx];
   var rippleAll=$("alignRippleAll")&&$("alignRippleAll").checked;
   var minStart=minAllowedStart(curIdx);
   var newStart=Math.max(minStart,alignDraft.start);
   var newEnd=Math.max(newStart+0.2,alignDraft.end);

   x.startSeconds=newStart;
   x.endSeconds=newEnd;

   // Sonraki cümleleri kendi sürelerini (uzunluklarını) koruyarak ardışık ötele
   if(rippleAll){
    for(var j=curIdx+1;j<study.segments.length;j++){
     var prevSeg=study.segments[j-1];
     var thisSeg=study.segments[j];
     var thisLength=Math.max(0.3,Math.round(((+thisSeg.endSeconds||thisSeg.startSeconds+2)-(+thisSeg.startSeconds||0))*100)/100);
     thisSeg.startSeconds=Math.round((prevSeg.endSeconds+0.05)*100)/100;
     thisSeg.endSeconds=Math.round((thisSeg.startSeconds+thisLength)*100)/100;
    }
   }else{
    for(var k=curIdx+1;k<study.segments.length;k++){
     var pSeg=study.segments[k-1];
     var tSeg=study.segments[k];
     if(tSeg.startSeconds<pSeg.endSeconds){
      var tLen=Math.max(0.3,Math.round(((+tSeg.endSeconds||tSeg.startSeconds+2)-(+tSeg.startSeconds||0))*100)/100);
      tSeg.startSeconds=Math.round((pSeg.endSeconds+0.05)*100)/100;
      tSeg.endSeconds=Math.round((tSeg.startSeconds+tLen)*100)/100;
     }
    }
   }

   normalizeStudyTimelines();
   active=study.segments.indexOf(x);
   initAlignDraft(active);
   renderTranscript();
   setActive(active,false);
   
   if(studyApi&&studyApi.save&&videoId){
    record=await studyApi.save(videoId,videoUrl,study);
    if(global.DHCloudSync&&DHCloudSync.push)DHCloudSync.push().catch(function(){});
   }

   var btn=$("alignSaveBtn");
   if(btn){
    btn.textContent=rippleAll?"✓ Tüm Cümleler Revize Edildi!":"✓ Kaydedildi!";
    setTimeout(function(){updateTimelineAlignerUi()},1600);
   }
  };
 }
}

function initThreeColumnLayout(){var rail=$("controlRail"),mode=document.querySelector(".yt-modebar"),card=$("learningCard");if(!rail)return;if(mode&&mode.parentNode!==rail)rail.appendChild(mode);if(card&&card.parentNode!==rail)rail.appendChild(card)}
function initCompactWorkspace(){
 var workspace=document.querySelector(".yt-workspace"),mode=document.querySelector(".yt-modebar"),card=$("learningCard");if(!workspace)return;
 var key="dh-youtube-workspace-v1",state={control:true,video:true,transcript:true,tools:true,advanced:false};
 try{var saved=JSON.parse(localStorage.getItem(key)||"null");if(saved)Object.keys(state).forEach(function(k){if(typeof saved[k]==="boolean")state[k]=saved[k]})}catch(e){}
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}}
 function render(){
  workspace.classList.toggle("is-control-closed",!state.control);workspace.classList.toggle("is-video-closed",!state.video);workspace.classList.toggle("is-transcript-closed",!state.transcript);
  [["toggleControlPanel","control"],["toggleVideoPanel","video"],["toggleTranscriptPanel","transcript"]].forEach(function(pair){var b=$(pair[0]),on=state[pair[1]];if(b){b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on))}});
  if(mode){mode.classList.toggle("is-tools-collapsed",!state.tools);var mt=$("modeToolsToggle");if(mt)mt.setAttribute("aria-expanded",String(state.tools))}
  if(card){card.classList.toggle("is-advanced-open",state.advanced);var at=$("advancedToolsToggle");if(at)at.setAttribute("aria-expanded",String(state.advanced))}
 }
 function toggle(name){var openCount=[state.control,state.video,state.transcript].filter(Boolean).length;if(state[name]&&openCount===1)return;state[name]=!state[name];save();render()}
 if($("toggleControlPanel"))$("toggleControlPanel").onclick=function(){toggle("control")};if($("toggleVideoPanel"))$("toggleVideoPanel").onclick=function(){toggle("video")};if($("toggleTranscriptPanel"))$("toggleTranscriptPanel").onclick=function(){toggle("transcript")};
 if($("resetPanelLayout"))$("resetPanelLayout").onclick=function(){state.control=state.video=state.transcript=true;save();render()};
 if($("modeToolsToggle"))$("modeToolsToggle").onclick=function(){state.tools=!state.tools;save();render()};if($("advancedToolsToggle"))$("advancedToolsToggle").onclick=function(){state.advanced=!state.advanced;save();render()};
 render();
}
function initPracticeCompactCard(){var card=$("learningCard"),toggle=$("practiceActionsToggle");if(!card||!toggle)return;
 /* ⋯ düğmesi eskiden yalnız gölgeleme/dikte modunda çalışıyordu; normal izleme modunda
    tıklanınca hiçbir şey olmuyordu. Artık her modda cümle düğmelerini (YouTube zamanına git,
    favori, YouGlish, modül oluştur…) açıp kapatıyor. */
 function pratikModu(){return document.body.classList.contains("yt-mode-shadow")||document.body.classList.contains("yt-mode-dictation")}
 function acikMi(){return pratikModu()?card.classList.contains("is-practice-menu-open"):card.classList.contains("is-actions-open")}
 function etiket(){var o=acikMi();toggle.setAttribute("aria-expanded",String(o));toggle.setAttribute("aria-label",o?"Düğmeleri gizle":"Cümle düğmeleri");toggle.setAttribute("data-tooltip",o?"Cümle düğmelerini gizle":"Cümle düğmelerini göster")}
 toggle.onclick=function(){if(pratikModu())card.classList.toggle("is-practice-menu-open");else{var s=$("sentenceActionsToggle");if(s&&s.onclick)s.onclick();else card.classList.toggle("is-actions-open")}etiket()};
 document.addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#sentenceActionsToggle"))setTimeout(etiket,0)},true);
 etiket()}
function initProfessionalTooltips(){var tip=document.createElement("div"),active=null;tip.className="yt-smart-tooltip";tip.setAttribute("role","tooltip");tip.hidden=true;document.body.appendChild(tip);function place(el){var r=el.getBoundingClientRect(),tr=tip.getBoundingClientRect(),left=Math.max(10,Math.min(innerWidth-tr.width-10,r.left+(r.width-tr.width)/2)),top=r.top-tr.height-10;if(top<10)top=Math.min(innerHeight-tr.height-10,r.bottom+10);tip.style.left=Math.round(left)+"px";tip.style.top=Math.round(top)+"px"}function show(el){var text=el&&el.getAttribute("data-tooltip");if(!text)return;active=el;tip.textContent=text;tip.hidden=false;requestAnimationFrame(function(){if(active===el){tip.classList.add("is-visible");place(el)}})}function hide(el){if(el&&active!==el)return;active=null;tip.classList.remove("is-visible");setTimeout(function(){if(!active)tip.hidden=true},120)}document.addEventListener("pointerover",function(e){var el=e.target.closest&&e.target.closest("[data-tooltip]");if(el)show(el)});document.addEventListener("pointerout",function(e){var el=e.target.closest&&e.target.closest("[data-tooltip]");if(el&&!el.contains(e.relatedTarget))hide(el)});document.addEventListener("focusin",function(e){var el=e.target.closest&&e.target.closest("[data-tooltip]");if(el)show(el)});document.addEventListener("focusout",function(e){var el=e.target.closest&&e.target.closest("[data-tooltip]");if(el)hide(el)});global.addEventListener("scroll",function(){if(active)place(active)},true);global.addEventListener("resize",function(){if(active)place(active)})}
function bind(){
 initThreeColumnLayout();
 initCompactWorkspace();
 initPracticeCompactCard();
 initProfessionalTooltips();
 $("openSentenceYouglish").onclick=openSentenceYg;
 $("controlYouglish").onclick=openSentenceYg;
 $("closeSentenceYouglish").onclick=closeSentenceYg;
 $("sentenceYouglishPrevious").onclick=function(){moveSentenceYg(-1)};
 $("sentenceYouglishNext").onclick=function(){moveSentenceYg(1)};
 $("sentenceYouglishSearch").onsubmit=function(e){e.preventDefault();searchSentenceYg($("sentenceYouglishQuery").value)};
 $("createPracticeModule").onclick=createPracticeModule;
 $("controlModule").onclick=openExistingModuleOrCreate;
 $("controlShadow").onclick=function(){setStudyMode("shadow");if(isVideoFullscreen())openFullscreenDrawer("study")};
 $("controlDictation").onclick=function(){setStudyMode("dictation");if(isVideoFullscreen())openFullscreenDrawer("study")};
/* ---- Tüm cümleler için toplu Gemini açıklaması (parça parça, kaliteden taviz vermeden) ---- */
function explanationRows(data){var rows=[];(data&&data.segments||[]).forEach(function(x,i){var key=keyOf(x);if(x.transcriptEN&&!state().aiExplanations[key])rows.push({index:i,id:"DH-E"+String(i+1).padStart(4,"0"),en:x.transcriptEN,tr:x.translationTR||""})});return rows}
function normalizeExplanationId(id){return String(id||"").trim().toUpperCase().replace(/^DH-E0*(\d+)$/,"DH-E$1")}
function practiceExamplesStore(){var s=state();s.practiceExamples=s.practiceExamples||{};return s.practiceExamples}
function practiceExamplesBatchPrompt(rows,videoTitle,level){return "Sen Dil Harita’da Türk öğrencilere İngilizce öğreten deneyimli bir öğretmensin. Aşağıdaki her cümledeki ana, yeniden kullanılabilir İngilizce kalıbı veya gramer yapısını belirle ve o yapıyı gerçekten kullanan TAM BEŞ yeni örnek üret. Mevcut açıklamayı yeniden yazma; yalnızca uygulama örnekleri üret.\n\nÖğrenci seviyesi: "+(level||"belirtilmedi")+"\nVideo: "+(videoTitle||"belirtilmedi")+"\n\nHer text alanı tam olarak şu biçimde olsun:\n1. [İngilizce örnek cümle]\nTürkçesi: Doğal Türkçe karşılığı\n2. [İngilizce örnek cümle]\nTürkçesi: Doğal Türkçe karşılığı\n3. [İngilizce örnek cümle]\nTürkçesi: Doğal Türkçe karşılığı\n4. [İngilizce örnek cümle]\nTürkçesi: Doğal Türkçe karşılığı\n5. [İngilizce örnek cümle]\nTürkçesi: Doğal Türkçe karşılığı\n\nÇEŞİTLİLİK KURALI (ZORUNLU): Beş örneğin hepsi cümledeki ana kalıbı veya yapıyı kullansın, ama her biri BAMBAŞKA bir yaşam alanından olsun. Şu alanlardan beş FARKLI tanesini seç: iş/ofis, aile/ev, okul/eğitim, seyahat/ulaşım, alışveriş/para, sağlık/spor, yemek/restoran, teknoloji/internet, arkadaşlık/sosyal hayat, hava durumu/doğa. Aynı alandan iki örnek verme. TEKRAR YASAĞI: Örnekler birbirinin basit tekrarı olmasın. Sadece özneyi, ismi, sayıyı veya tek bir kelimeyi değiştirerek yeni örnek üretme. Kalıp dışındaki ana fiil, nesne ve konu her örnekte değişsin; bir örnekte kullandığın içerik kelimesini diğer örneklerde tekrar kullanma. Altıncı örnek, ek açıklama veya bölüm etiketi ekleme.\n\nÇOK ÖNEMLİ — UZUNLUK KURALI: Bu liste uzun olabilir, tek yanıtta hepsini bitiremeyebilirsin. Bu sorun değil. Yanıtını yarıda KESME; hiçbir cümlenin örneklerini kısaltıp yarım bırakma veya 5’ten az örnek verme. Sığdırabildiğin kadar cümleyi BAŞTAN SONA TAM ve EKSİKSİZ tamamla, tamamlayamadıklarını dizinin dışında bırak. Devamını ayrı bir mesajda isteyeceğim; sadece beş örneğini de eksiksiz tamamladığın cümleleri dön.\n\nİngilizce örnekleri köşeli paranteze al; Türkçe satırları paranteze alma.\n\nYalnızca geçerli JSON döndür: {\"examples\":[{\"id\":\"DH-E0001\",\"text\":\"1. [Example.]\\nTürkçesi: Örnek.\\n...\"}]}\n\nCÜMLELER:\n"+JSON.stringify(rows.map(function(r){return{id:r.id,en:r.en,tr:r.tr}}))}
function practiceExamplesText(raw){var text=String(raw||"").replace(/\r/g,""),match=/^\s*\[5 UYGULAMA CÜMLESİ\]\s*$/im.exec(text);return match?text.slice(match.index+match[0].length).trim():""}
function explanationWithoutPractice(raw){var text=String(raw||"").replace(/\r/g,""),match=/^\s*\[5 UYGULAMA CÜMLESİ\]\s*$/im.exec(text);return match?text.slice(0,match.index).trim():text}
function hasFivePracticeExamples(text){var examples=String(text||"").trim();return!!examples&&[1,2,3,4,5].every(function(n){return new RegExp("^\\s*"+n+"[.)]\\s+","m").test(examples)})}
var PRACTICE_BATCH_SIZE=25; /* tek istekte gönderilecek azami cümle: daha fazlası promptu
   kopyalama/yapıştırma sırasında kırpılacak kadar uzatıyordu (listenin sonu Gemini'ye hiç ulaşmıyordu). */
function practiceExplanationRowsAll(data){var rows=[],examples=practiceExamplesStore();(data&&data.segments||[]).forEach(function(x,i){if(x.transcriptEN&&!hasFivePracticeExamples(examples[keyOf(x)]))rows.push({index:i,id:"DH-E"+String(i+1).padStart(4,"0"),en:x.transcriptEN,tr:x.translationTR||""})});return rows}
function practiceExplanationRows(data){return practiceExplanationRowsAll(data).slice(0,PRACTICE_BATCH_SIZE)}
function explanationBatchPrompt(rows,videoTitle,level){return "Sen Dil Harita’da Türk öğrencilere doğal ve anlaşılır İngilizce öğreten deneyimli bir öğretmensin.\n\nAşağıda bir YouTube videosundan alınmış birden çok cümle var (id, İngilizce cümle, mevcut Türkçe çeviri). Her cümle için aşağıdaki 11 bölümlü şablonla ÇOK DETAYLI bir açıklama üret. Kaliteden ödün verme; kısaltma veya özetleme yapma, tek cümlelik derin analiz kalitesini koru.\n\nÖğrenci seviyesi: "+(level||"belirtilmedi")+"\nVideo: "+(videoTitle||"belirtilmedi")+"\n\nHer cümlenin açıklamasını, \"text\" alanı İÇİNDE şu etiketlerle ayrı satırlara böl (etiketleri aynen kullan):\n\n[ANLAM] Cümlenin bağlamdaki doğal Türkçe karşılığı; mevcut çeviride hata varsa düzelt ve nedenini açıkla.\n[YAPI VE KALIPLAR] Cümleyi parçalara ayırıp kelime, kalıp, zaman ve gramer yapısını çok detaylı açıkla.\n[HANGİ DURUMDA DOĞAL] İfadenin hangi ortamda ve hangi tonla doğal olduğunu açıkla.\n[DAHA SADE NASIL SÖYLERİM] Daha sade doğal alternatifler ver, anlam/ton farkı varsa belirt.\n[HANGİSİNİ KULLANMALIYIM] Öğrenciye bir öneri ver ve nedenini açıkla; kesin iddialarda bulunma.\n[BENZER ÖRNEKLER] Farklı günlük durumlarda benzer İngilizce örnekler ve Türkçe karşılıklarını ver.\n[KISA KONUŞMA] İki-üç repliklik doğal bir konuşma örneği ver, her repliğin Türkçesini de yaz.\n[TELAFFUZ] Vurgu, kısaltma ve ses bağlantılarını açıkla.\n[YAYGIN HATALAR] Türk öğrencilerin yapabileceği hataları doğrularıyla açıkla.\n[SIRA SENDE] Öğrenciye tek bir alıştırma sorusu sor.\n[ÖRNEK CEVAP] Alıştırmanın örnek cevabını ve kısa gerekçesini ver.\n\nMetin içinde geçen her İngilizce kelime, kalıp veya cümleyi köşeli parantez içine al; örnek: [That price is just for the campaign.] Türkçe metni köşeli parantez içine alma.\n\nÇOK ÖNEMLİ — UZUNLUK KURALI: Bu liste uzun olabilir, tek yanıtta hepsini bitiremeyebilirsin. Bu sorun değil. Yanıtını yarıda KESME; hiçbir cümlenin açıklamasını kısaltıp yarım bırakma veya atlama görüntüsü verme. Sığdırabildiğin kadar cümleyi BAŞTAN SONA TAM ve EKSİKSİZ tamamla, tamamlayamadıklarını dizinin dışında bırak. Devamını ayrı bir mesajda isteyeceğim; sadece tamamladığın cümleleri dön.\n\nYanıtı SADECE geçerli JSON olarak ver, markdown veya kod bloğu kullanma. Şema: {\"explanations\":[{\"id\":\"DH-E0001\",\"text\":\"[ANLAM]\\n...\\n[ÖRNEK CEVAP]\\n...\"}]}\n\nCÜMLELER:\n"+JSON.stringify(rows.map(function(r){return{id:r.id,en:r.en,tr:r.tr}}))}
function parseExplanationBatchReply(raw,rows){var parsed=studyApi.parseJsonReply(raw),list=parsed&&Array.isArray(parsed.explanations)?parsed.explanations:null;if(!list)throw new Error("Gemini cevabında explanations dizisi bulunamadı.");var byNorm={};rows.forEach(function(r){byNorm[normalizeExplanationId(r.id)]=r});var applied=0;list.forEach(function(item){var rawId=String(item&&item.id||""),text=String(item&&item.text||"").trim(),row=byNorm[normalizeExplanationId(rawId)];if(!row||!text)return;var seg=study.segments[row.index];if(!seg)return;var key=keyOf(seg);state().aiExplanations[key]=text;sharedExplanationSave(seg.transcriptEN,text);applied++});if(!applied)throw new Error("Hiçbir cümle eşleşmedi; JSON içindeki id'leri kontrol edin.");return{applied:applied,total:rows.length}}
async function explainAllWorkflow(){if(!study)return;var rows=explanationRows(study);if(!rows.length){setStatus("Tüm cümlelerin açıklaması zaten kayıtlı.","ok");return}if(!global.DHGemini||!DHGemini.ask){setStatus("Gemini kopyala-yapıştır köprüsü yüklenmedi.","error");return}DHGemini.ask({title:"Tüm cümle açıklamaları · "+rows.length+" cümle kaldı",providerName:"Gemini",openUrl:DHGemini.url,prompt:explanationBatchPrompt(rows,study.title,study.level),hint:"Gemini cevabı birkaç mesaja bölerse hepsini toplayıp (istersen Claude'a verip birleştirterek) TEK bir JSON hâlinde buraya yapıştırın. Kısmi yapıştırsanız da uygulanan kısmı kaydeder; kalanlar için düğmeye tekrar basabilirsiniz.",resume:{type:"youtube-explanation-all",videoId:videoId},parse:function(t){return parseExplanationBatchReply(String(t||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim(),rows)},onResult:function(r){updateExplanationButton();scheduleSave();backupYouTubeNow();var remain=explanationRows(study).length;setStatus(r.applied+"/"+r.total+" cümle açıklaması kaydedildi."+(remain?" "+remain+" cümle kaldı; “Tümünü açıkla”ya tekrar basın.":" Hepsi tamamlandı."),"ok")},onCancel:function(){}})}
function parsePracticeExplanationBatchReply(raw,rows){var parsed=studyApi.parseJsonReply(raw),list=parsed&&Array.isArray(parsed.examples)?parsed.examples:null;if(!list)throw new Error("Gemini cevabında examples dizisi bulunamadı.");var byNorm={};rows.forEach(function(r){byNorm[normalizeExplanationId(r.id)]=r});var examples=practiceExamplesStore(),applied=0,skipped=0;list.forEach(function(item){var rawId=String(item&&item.id||""),text=String(item&&item.text||"").trim(),row=byNorm[normalizeExplanationId(rawId)];if(!row||!text)return;if(!hasFivePracticeExamples(text)){skipped++;return}var seg=study.segments[row.index];if(!seg)return;examples[keyOf(seg)]=text;applied++});if(!applied)throw new Error("Gemini yanıtında eksiksiz 5 uygulama cümlesi bulunamadı.");return{applied:applied,total:rows.length,skipped:skipped}}
async function explainAllWithPracticeWorkflow(){if(!study)return;var totalRemaining=practiceExplanationRowsAll(study).length,rows=practiceExplanationRows(study);if(!rows.length){setStatus("Tüm cümlelerde 5 uygulama cümlesi kayıtlı.","ok");return}if(!global.DHGemini||!DHGemini.ask){setStatus("Gemini kopyala-yapıştır köprüsü yüklenmedi.","error");return}DHGemini.ask({title:"5 uygulama cümlesi · bu turda "+rows.length+" cümle (toplam "+totalRemaining+" kaldı)",providerName:"Gemini",openUrl:DHGemini.url,prompt:practiceExamplesBatchPrompt(rows,study.title,study.level),hint:"Gemini cevabı birkaç mesaja bölerse hepsini toplayıp TEK bir JSON hâlinde buraya yapıştırın. Her text alanı 1’den 5’e kadar eksiksiz örnek içermelidir.",resume:{type:"youtube-practice-examples",videoId:videoId},parse:function(t){return parsePracticeExplanationBatchReply(String(t||"").replace(/^\s*DH-ID:[^\n]*\n/i,"").trim(),rows)},onResult:function(r){updateExplanationButton();scheduleSave();backupYouTubeNow();var remain=practiceExplanationRowsAll(study).length;setStatus(r.applied+"/"+r.total+" cümleye 5 uygulama örneği kaydedildi."+(r.skipped?" "+r.skipped+" eksik yanıt atlandı.":"")+(remain?" "+remain+" cümle kaldı; “5 örnek üret”e tekrar basın.":" Hepsi tamamlandı."),"ok")},onCancel:function(){}})}
  $("explainSentenceGemini").onclick=function(){openSentenceExplanation(false)};
function loadJsPdf(){if(global.jspdf&&global.jspdf.jsPDF)return Promise.resolve(global.jspdf.jsPDF);if(!jsPdfLoading)jsPdfLoading=new Promise(function(resolve,reject){var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";s.onload=function(){resolve(global.jspdf.jsPDF)};s.onerror=function(){reject(new Error("PDF kütüphanesi yüklenemedi."))};document.head.appendChild(s)});return jsPdfLoading}
async function fetchFontBase64(url){var res=await fetch(url);if(!res.ok)throw new Error("Yazı tipi indirilemedi: "+url);var buf=await res.arrayBuffer(),bytes=new Uint8Array(buf),bin="";for(var i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));return btoa(bin)}
async function loadTurkishFont(doc){
 if(turkishFontReady){doc.addFileToVFS("NotoSans-Regular.ttf",turkishFontReady.reg);doc.addFont("NotoSans-Regular.ttf","NotoSans","normal");doc.addFileToVFS("NotoSans-Bold.ttf",turkishFontReady.bold);doc.addFont("NotoSans-Bold.ttf","NotoSans","bold");return}
 var base="https://cdn.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/";
 var reg=await fetchFontBase64(base+"NotoSans-Regular.ttf"),bold=await fetchFontBase64(base+"NotoSans-Bold.ttf");
 turkishFontReady={reg:reg,bold:bold};
 doc.addFileToVFS("NotoSans-Regular.ttf",reg);doc.addFont("NotoSans-Regular.ttf","NotoSans","normal");
 doc.addFileToVFS("NotoSans-Bold.ttf",bold);doc.addFont("NotoSans-Bold.ttf","NotoSans","bold");
}
function stripExplanationTags(raw){return explanationWithoutPractice(raw).replace(/\[([^\[\]]+)\]/g,"$1").replace(/^\s*(ANLAM|YAPI VE KALIPLAR|HANGİ DURUMDA DOĞAL|DAHA SADE NASIL SÖYLERİM|HANGİSİNİ KULLANMALIYIM|BENZER ÖRNEKLER|KISA KONUŞMA|TELAFFUZ|YAYGIN HATALAR|SIRA SENDE|ÖRNEK CEVAP)\s*$/gim,"").replace(/\n{2,}/g,"\n").trim()}
async function startPdfCaptureStream(){var s=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false});var v=document.createElement("video");v.muted=true;v.srcObject=s;await v.play();return{stream:s,el:v}}
function capturePlayerFrame(capture){var v=capture.el,c=document.createElement("canvas");c.width=320;c.height=180;var ctx=c.getContext("2d");try{ctx.drawImage(v,0,0,320,180)}catch(e){}return c.toDataURL("image/jpeg",.72)}
async function runPdfExport(startLine,endLine,includeExplain,capture,darkMode){var JsPDFCtor=await loadJsPdf(),doc=new JsPDFCtor({unit:"pt",format:"a4"});await loadTurkishFont(doc);doc.setFont("NotoSans","normal");doc.setLineHeightFactor(1.15);var pageW=doc.internal.pageSize.getWidth(),pageH=doc.internal.pageSize.getHeight(),margin=36,y,imgW=110,imgH=62,gap=12;
 var PAL={light:{headerAccent:[22,103,125],headerText:[22,47,71],title:[17,28,43],subtitle:[92,108,126],coverBoxBg:[21,43,67],coverOverlay:[12,29,49],coverBorder:[224,229,235],metaBoxBg:[245,248,250],metaLabel:[112,128,145],metaValue:[35,52,70],explainBoxBg:[246,247,249],explainBoxBorder:[225,229,235],explainLabel:[120,130,145],explainText:[60,68,80],practiceBoxBg:[239,248,247],practiceBoxBorder:[202,225,222],practiceLabel:[22,103,125],practiceText:[42,66,78],noteBoxBg:[253,248,236],noteLabel:[150,100,20],noteText:[70,60,40],sentenceTagBg:[241,245,249],sentenceTagText:[112,128,145],enText:[20,24,30],trText:[70,80,95],patternText:[13,128,116],divider:[222,227,233],pageBg:null},dark:{headerAccent:[94,234,212],headerText:[226,232,240],title:[241,245,249],subtitle:[148,163,184],coverBoxBg:[15,26,42],coverOverlay:[8,14,24],coverBorder:[51,65,85],metaBoxBg:[30,41,59],metaLabel:[148,163,184],metaValue:[226,232,240],explainBoxBg:[30,41,59],explainBoxBorder:[51,65,85],explainLabel:[148,163,184],explainText:[203,213,225],practiceBoxBg:[20,40,38],practiceBoxBorder:[34,74,70],practiceLabel:[94,234,212],practiceText:[203,232,228],noteBoxBg:[45,38,20],noteLabel:[250,204,110],noteText:[232,218,180],sentenceTagBg:[30,41,59],sentenceTagText:[148,163,184],enText:[241,245,249],trText:[178,190,208],patternText:[94,234,212],divider:[51,65,85],pageBg:[0,0,0]}};
 var P=darkMode?PAL.dark:PAL.light;
 function paintPage(){if(P.pageBg){doc.setFillColor.apply(doc,P.pageBg);doc.rect(0,0,pageW,pageH,"F")}}
 paintPage();
 function ensureSpace(h){if(y+h>pageH-margin){doc.addPage();paintPage();y=margin}}
 function blockH(lines,size){return lines.length?doc.getTextDimensions(lines,{fontSize:size}).h:0} // gerçek jsPDF ölçüsü, tahmin değil
 function drawExplanation(lines){
  var remaining=lines.slice(),continuation=false;
  while(remaining.length){
   var available=pageH-margin-y,count=0;
   while(count<remaining.length&&blockH(remaining.slice(0,count+1),9.5)+34<=available)count++;
   if(!count){doc.addPage();paintPage();y=margin;continue}
   var part=remaining.slice(0,count),partH=blockH(part,9.5)+34;
   doc.setDrawColor.apply(doc,P.explainBoxBorder);doc.setFillColor.apply(doc,P.explainBoxBg);doc.roundedRect(margin,y,pageW-margin*2,partH,4,4,"F");
   doc.setFont("NotoSans","normal");doc.setFontSize(9);doc.setTextColor.apply(doc,P.explainLabel);doc.text(continuation?"Açıklama (devam)":"Açıklama",margin+8,y+13);
   doc.setFontSize(9.5);doc.setTextColor.apply(doc,P.explainText);doc.text(part,margin+8,y+26);
   y+=partH;remaining=remaining.slice(count);continuation=true;
   if(remaining.length){doc.addPage();paintPage();y=margin}
  }
 }
 function drawPracticeExamples(lines){
  var remaining=lines.slice(),continuation=false;
  while(remaining.length){
   var available=pageH-margin-y,count=0;
   while(count<remaining.length&&blockH(remaining.slice(0,count+1),9.5)+34<=available)count++;
   if(!count){doc.addPage();paintPage();y=margin;continue}
   var part=remaining.slice(0,count),partH=blockH(part,9.5)+34;
   doc.setDrawColor.apply(doc,P.practiceBoxBorder);doc.setFillColor.apply(doc,P.practiceBoxBg);doc.roundedRect(margin,y,pageW-margin*2,partH,4,4,"F");
   doc.setFont("NotoSans","bold");doc.setFontSize(9);doc.setTextColor.apply(doc,P.practiceLabel);doc.text(continuation?"5 Uygulama Cümlesi (devam)":"5 Uygulama Cümlesi",margin+8,y+13);
   doc.setFont("NotoSans","normal");doc.setFontSize(9.5);doc.setTextColor.apply(doc,P.practiceText);doc.text(part,margin+8,y+26);
   y+=partH;remaining=remaining.slice(count);continuation=true;
   if(remaining.length){doc.addPage();paintPage();y=margin}
  }
 }
 function cleanNoteForPdf(text){return String(text||"").replace(/\r/g,"").replace(/\*\*|__/g,"").replace(/^#{1,6}\s*/gm,"").replace(/^\s*[*-]\s+/gm,"• ").replace(/\n{3,}/g,"\n\n").trim()}
 function drawNote(lines,no){
  var remaining=lines.slice(),continuation=false,title="Ek açıklama "+no;
  while(remaining.length){
   var available=pageH-margin-y,count=0;
   while(count<remaining.length&&blockH(remaining.slice(0,count+1),9.5)+34<=available)count++;
   if(!count){doc.addPage();paintPage();y=margin;continue}
   var part=remaining.slice(0,count),partH=blockH(part,9.5)+34;
   doc.setFillColor.apply(doc,P.noteBoxBg);doc.roundedRect(margin,y,pageW-margin*2,partH,4,4,"F");
   doc.setFont("NotoSans","bold");doc.setFontSize(9);doc.setTextColor.apply(doc,P.noteLabel);doc.text(continuation?title+" (devam)":title,margin+8,y+13);
   doc.setFont("NotoSans","normal");doc.setFontSize(9.5);doc.setTextColor.apply(doc,P.noteText);doc.text(part,margin+8,y+26);
   y+=partH;remaining=remaining.slice(count);continuation=true;
   if(remaining.length){doc.addPage();paintPage();y=margin}
  }
 }
 // KAPAK SAYFASI: yayın kapağı hiyerarşisi, belirgin başlık ve bağlam veren video karesi
 var coverMidIdx=Math.min(study.segments.length-1,startLine-1+Math.floor((endLine-startLine)/2)),coverSeg=study.segments[coverMidIdx];
 var title=study.title||"YouTube video",coverX=margin,coverW=pageW-margin*2,coverH=coverW*9/16,coverY=335,metaY=0,dateText=new Date().toLocaleDateString("tr-TR"),levelText=study.level||"Seviye";
 doc.setFillColor.apply(doc,P.headerAccent);doc.roundedRect(margin,72,4,20,2,2,"F");
 doc.setFont("NotoSans","bold");doc.setFontSize(9);doc.setTextColor.apply(doc,P.headerText);doc.text("DİL HARİTA  /  YOUTUBE ÇALIŞMA DOSYASI",margin+14,86);
 doc.setFontSize(29);doc.setTextColor.apply(doc,P.title);var titleLines=doc.splitTextToSize(title,coverW),subtitleY=142+blockH(titleLines,29)+19;doc.text(titleLines,margin,142);
 doc.setFont("NotoSans","normal");doc.setFontSize(11);doc.setTextColor.apply(doc,P.subtitle);doc.text("İngilizce konuşma analizi ve Türkçe açıklamalar",margin,subtitleY);
 coverY=Math.max(335,subtitleY+62);metaY=coverY+coverH+42;
 doc.setFillColor.apply(doc,P.coverBoxBg);doc.roundedRect(coverX,coverY,coverW,coverH,6,6,"F");
 if(coverSeg){
  setStatus("Kapak görseli hazırlanıyor…","loading");
  try{player.seekTo(+coverSeg.startSeconds||0,true);player.pauseVideo()}catch(e){}
  await new Promise(function(r){setTimeout(r,500)});
  var coverImg=capturePlayerFrame(capture);
  try{
   doc.addImage(coverImg,"JPEG",coverX,coverY,coverW,coverH);
   if(doc.GState){doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:.28}));doc.setFillColor.apply(doc,P.coverOverlay);doc.rect(coverX,coverY,coverW,coverH,"F");doc.restoreGraphicsState()}
  }catch(e){}
 }
 doc.setDrawColor.apply(doc,P.coverBorder);doc.setLineWidth(.6);doc.roundedRect(coverX,coverY,coverW,coverH,6,6,"S");
 [["SEVİYE",levelText],["CÜMLELER",String(endLine-startLine+1)],["TARİH",dateText]].forEach(function(item,n){var x=margin+n*(coverW+12)/3,w=(coverW-24)/3;doc.setFillColor.apply(doc,P.metaBoxBg);doc.roundedRect(x,metaY,w,38,5,5,"F");doc.setFont("NotoSans","bold");doc.setFontSize(7.5);doc.setTextColor.apply(doc,P.metaLabel);doc.text(item[0],x+10,metaY+13);doc.setFont("NotoSans","normal");doc.setFontSize(10);doc.setTextColor.apply(doc,P.metaValue);doc.text(item[1],x+10,metaY+28)});
 doc.addPage();paintPage();y=margin;
 for(var i=startLine-1;i<=endLine-1&&i<study.segments.length;i++){
  var x=study.segments[i];if(!x)continue;
  setStatus((i-startLine+2)+"/"+(endLine-startLine+1)+" cümle işleniyor…","loading");
  try{player.seekTo(+x.startSeconds||0,true);player.pauseVideo()}catch(e){}
  await new Promise(function(r){setTimeout(r,650)});
  var img=capturePlayerFrame(capture);
  var en=String(x.transcriptEN||""),tr=String(x.translationTR||""),textW=pageW-margin*2-imgW-gap;
  doc.setFontSize(11);var enLines=doc.splitTextToSize(en,textW),enH=blockH(enLines,11);
  doc.setFontSize(10.5);var trLines=doc.splitTextToSize(tr,textW),trH=blockH(trLines,10.5);
  var patList=patternsOn()?patternRanges(en,x.patterns).map(function(r){return en.slice(r.s,r.e)+(r.p.tr?" ("+r.p.tr+")":"")}):[];doc.setFontSize(9.5);var patLines=patList.length?doc.splitTextToSize("Kalıplar: "+patList.join(" · "),textW):[],patH=patLines.length?blockH(patLines,9.5)+6:0;
  var tagH=16,textTop=tagH+14,textH=textTop+enH+6+trH+patH;
  var expText="",expLines=[],practiceText="",practiceLines=[],noteBlocks=[];
  if(includeExplain){var key=keyOf(x),raw=state().aiExplanations&&state().aiExplanations[key],savedPractice=practiceExamplesStore()[key]||"";if(raw)expText=stripExplanationTags(raw);practiceText=(savedPractice||practiceExamplesText(raw)).replace(/\[([^\[\]]+)\]/g,"$1");doc.setFontSize(9.5);expLines=doc.splitTextToSize(expText,pageW-margin*2-16);practiceLines=doc.splitTextToSize(practiceText,pageW-margin*2-16);noteBlocks=explanationNotesFor(key).map(function(n){return doc.splitTextToSize("Soru: "+n.q+"\n\n"+cleanNoteForPdf(n.a),pageW-margin*2-16)})}
  ensureSpace(Math.max(textH,imgH)+16);
  var imgX=margin,textX=margin+imgW+gap;
  try{doc.addImage(img,"JPEG",imgX,y,imgW,imgH)}catch(e){}
  doc.setFont("NotoSans","normal");doc.setFontSize(8.5);var sentenceTag="Cümle "+(i+1)+" · "+time(+x.startSeconds||0),tagW=doc.getTextWidth(sentenceTag)+12;
  doc.setFillColor.apply(doc,P.sentenceTagBg);doc.roundedRect(textX,y,tagW,tagH,8,8,"F");doc.setTextColor.apply(doc,P.sentenceTagText);doc.text(sentenceTag,textX+6,y+11);
  if(videoId){try{doc.link(textX,y,tagW,tagH,{url:"https://youtu.be/"+videoId+"?t="+Math.max(0,Math.round(+x.startSeconds||0))+"s"})}catch(e){}}
  doc.setFontSize(11);doc.setTextColor.apply(doc,P.enText);doc.setFont("NotoSans","bold");doc.text(enLines,textX,y+textTop);
  doc.setFont("NotoSans","normal");doc.setFontSize(10.5);doc.setTextColor.apply(doc,P.trText);doc.text(trLines,textX,y+textTop+enH+6);if(patLines.length){doc.setFont("NotoSans","bold");doc.setFontSize(9.5);doc.setTextColor.apply(doc,P.patternText);doc.text(patLines,textX,y+textTop+enH+6+trH+6);doc.setFont("NotoSans","normal")}
  y+=Math.max(textH,imgH)+10;
  if(expLines.length){
   drawExplanation(expLines);y+=10;
  }
  if(practiceLines.length){
   drawPracticeExamples(practiceLines);y+=10;
  }
  noteBlocks.forEach(function(lines,ni){drawNote(lines,ni+1);y+=10});
  if(y+14>pageH-margin){doc.addPage();paintPage();y=margin}
  doc.setDrawColor.apply(doc,P.divider);doc.setLineWidth(.6);doc.line(margin,y,pageW-margin,y);y+=12;
  $("pdfExportBar").style.width=Math.round((i-startLine+2)/(endLine-startLine+1)*100)+"%";
 }
 doc.save((study.title||"video").replace(/[^\w\-]+/g,"_").slice(0,60)+"_"+startLine+"-"+endLine+".pdf");
}
async function pdfExportSubmit(e){e.preventDefault();var startLine=+$("pdfExportStart").value||1,endLine=+$("pdfExportEnd").value||1,includeExplain=$("pdfExportExplain").checked,darkMode=$("pdfExportDark").checked;if(startLine<1||endLine<startLine||endLine>study.segments.length){setStatus("Geçerli bir satır aralığı girin.","error");return}
 var btn=$("pdfExportStart2");btn.disabled=true;$("pdfExportProgressLabel").textContent="Tam ekrana geçiliyor…";
 var layer=$("captionLayer"),wasOverlayHidden=layer.classList.contains("is-overlay-hidden"),wasFullscreen=isVideoFullscreen();
 try{
  $("pdfExportModal").hidden=true;
  $("pdfExportProgressLabel").textContent="Ekran paylaşımı isteniyor…";
  var capture=await startPdfCaptureStream(); // izin diyaloğu tam ekranı otomatik kapatır; bu yüzden önce izin, sonra tam ekran
  if(!wasFullscreen)enterVideoFullscreen();
  layer.classList.add("is-overlay-hidden"); // updateTimingUi() her setActive()'de .hidden'ı geri açıyor; bu sınıf ondan etkilenmiyor
  await new Promise(function(r){setTimeout(r,500)});
  setStatus("PDF hazırlanıyor, video sarılırken pencereyi değiştirmeyin…","loading");
  await runPdfExport(startLine,endLine,includeExplain,capture,darkMode);
  capture.stream.getTracks().forEach(function(t){t.stop()});
  setStatus("PDF hazır ve indirildi.","ok");
 }catch(err){setStatus("PDF oluşturulamadı: "+(err&&err.message||"bilinmeyen hata"),"error")}
 finally{
  if(!wasOverlayHidden)layer.classList.remove("is-overlay-hidden");
  if(!wasFullscreen)exitVideoFullscreen();
  btn.disabled=false;
 }
}
  $("explainAllGemini").onclick=explainAllWorkflow;
  $("generatePracticeExamples").onclick=explainAllWithPracticeWorkflow;
  $("pdfExportOpen").onclick=function(){if(!study||!study.segments||!study.segments.length)return;$("pdfExportTotal").textContent="Bu videoda toplam "+study.segments.length+" cümle var.";$("pdfExportStart").max=study.segments.length;$("pdfExportEnd").max=study.segments.length;$("pdfExportEnd").value=Math.min(study.segments.length,50);$("pdfExportProgress").hidden=true;$("pdfExportModal").hidden=false};
  Array.prototype.forEach.call(document.querySelectorAll("[data-close-pdf-export]"),function(b){b.onclick=function(){$("pdfExportModal").hidden=true}});
  $("pdfExportForm").onsubmit=pdfExportSubmit;
  $("youtubePromptSave").onclick=savePromptEditor;$("youtubePromptClose").onclick=function(){$("youtubePromptModal").hidden=true};$("youtubePromptDefault").onclick=function(){$("youtubePromptText").value=DEFAULT_YOUTUBE_PROMPT};
  $("regenerateExplanation").onclick=function(){openSentenceExplanation(true)};
  wireMoreMenus();wirePlaceTopActions();$("patternFind").onclick=function(){if(study&&!patternRowsAll().length){if(!confirm("Tüm cümlelerin kalıpları yeniden taransın mı? Mevcut işaretler Gemini cevabıyla güncellenir."))return;resetPatterns()}findPatternsWorkflow()};$("patternToggle").onclick=function(){setPatternsOn(!patternsOn())};document.body.classList.toggle("yt-patterns-off",!patternsOn());updatePatternMenu();initSentenceActionsCollapse();updateActiveTabLabel();initHeadToggle();
  $("drillToggle").onclick=function(){setDrillMode(!drillMode)};$("drillStart").onclick=function(){startDrill()};Array.prototype.forEach.call(document.querySelectorAll("[data-drill-pick]"),function(b){b.onclick=function(){drillPick(b.getAttribute("data-drill-pick"))}});$("drillRangeForm").onsubmit=function(e){e.preventDefault();drillPickRange($("drillFrom").value,$("drillTo").value)};Array.prototype.forEach.call(document.querySelectorAll("[data-close-drill]"),function(b){b.onclick=function(){$("drillResultModal").hidden=true}});$("drillResultModal").onclick=function(e){if(e.target===this)this.hidden=true};global.addEventListener("learning-errors-merged",function(){loadYtRecs()});
  $("addExplanationNote").onclick=openExplanationNoteForm;$("aiNoteCancel").onclick=hideExplanationNoteForm;$("aiNoteForm").onsubmit=function(e){e.preventDefault();askExplanationNote($("aiNoteQuestion").value)};$("aiNoteQuestion").onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();askExplanationNote(this.value)}};$("aiNotes").onclick=function(e){var b=e.target.closest&&e.target.closest("[data-note-del]");if(b&&confirm("Bu ek açıklama silinsin mi?"))deleteExplanationNote(b.getAttribute("data-note-del"))};
  
  $("fullscreenStudyPanel").onclick=function(){openFullscreenDrawer("study")};
  $("fullscreenTranscriptPanel").onclick=function(){openFullscreenDrawer("transcript")};
  $("fullscreenDrawerClose").onclick=closeFullscreenDrawer;
  function runFullscreenTool(target){closeFullscreenDrawer();var b=$(target);if(b)b.click();syncFullscreenToolStates()}
  $("fsActionYouglish").onclick=function(){runFullscreenTool("controlYouglish")};
  $("fsActionGemini").onclick=function(){runFullscreenTool("explainSentenceGemini")};
  $("fsActionShadow").onclick=function(){runFullscreenTool("controlShadow")};
  $("fsActionDictation").onclick=function(){runFullscreenTool("controlDictation")};
  $("fsActionCaptions").onclick=function(){runFullscreenTool("captionToggle")};
  $("fsActionSpeed").onclick=function(){runFullscreenTool("speedToggle")};
  $("fsActionSound").onclick=function(){runFullscreenTool("soundToggle")};
  $("fsActionExit").onclick=function(){closeFullscreenDrawer();exitVideoFullscreen()};
 if(global.MutationObserver){var modalObserver=new MutationObserver(function(rows){rows.forEach(function(row){var modal=row.target;if(row.attributeName==="hidden"&&!modal.hidden)portalFullscreenModal(modal)})});Array.prototype.forEach.call(document.querySelectorAll(".yt-modal-overlay"),function(modal){modalObserver.observe(modal,{attributes:true,attributeFilter:["hidden"]})})}
 $("videoModuleSize").onchange=updateVideoModuleSummary;
 $("videoModuleForm").onsubmit=function(e){e.preventDefault();saveVideoModules()};
 Array.prototype.forEach.call(document.querySelectorAll("[data-close-video-module]"),function(b){b.onclick=closeVideoModuleModal});
 $("videoModuleModal").onclick=function(e){if(e.target===this)closeVideoModuleModal()};
 if($("turkishAudioMode"))$("turkishAudioMode").onclick=function(){setAudioSource("turkish")};if($("controlEnglish"))$("controlEnglish").onclick=function(){setAudioSource(guideVoiceOn?"original":"guide")};if($("controlTurkish"))$("controlTurkish").onclick=function(){setAudioSource(turkishVoiceOn?"original":"turkish")};
 $("translateTranscript").onclick=function(){runTranslationWorkflow(false,false)};
 $("retranslateTranscript").onclick=function(){runTranslationWorkflow(true,false)};
 $("pasteTranscriptOpen").onclick=function(){openTranscriptPaste()};$("transcriptAutoFetch").onclick=tryAutoTranscript;$("channelForm").onsubmit=function(e){e.preventDefault();searchChannel($("channelHandle").value)};$("channelResults").addEventListener("click",function(e){var b=e.target.closest("[data-channel-load]");if(!b)return;$("videoUrl").value="https://www.youtube.com/watch?v="+b.getAttribute("data-channel-load");openOrAnalyze($("videoUrl").value)});$("transcriptPasteForm").onsubmit=function(e){e.preventDefault();usePastedTranscript()};Array.prototype.forEach.call(document.querySelectorAll("[data-close-transcript-paste]"),function(b){b.onclick=closeTranscriptPaste});$("transcriptPasteModal").onclick=function(e){if(e.target===this)closeTranscriptPaste()};
 Array.prototype.forEach.call(document.querySelectorAll("[data-study-mode]"),function(b){b.onclick=function(){setStudyMode(b.getAttribute("data-study-mode"))}});
 $("autoPauseToggle").onclick=function(){autoPause=!autoPause;autoPausedIndex=-1;this.classList.toggle("is-active",autoPause);this.setAttribute("aria-pressed",String(autoPause))};
 $("karaokeToggle").onclick=function(){karaokeOn=!karaokeOn;this.classList.toggle("is-active",karaokeOn);this.setAttribute("aria-pressed",String(karaokeOn));if(study)setActive(active,false)};
 $("refreshTiming").onclick=refreshTiming;
 $("importSubtitles").onclick=function(){$("subtitleFile").click()};
 $("subtitleFile").onchange=function(){if(this.files&&this.files[0])importSubtitleFile(this.files[0])};
 $("exportOpen").onclick=function(){if(study)$("exportModal").hidden=false};$("exportDownload").onclick=exportNow;Array.prototype.forEach.call(document.querySelectorAll("[data-close-export]"),function(b){b.onclick=function(){$("exportModal").hidden=true}});$("exportModal").onclick=function(e){if(e.target===this)this.hidden=true};
 $("saveSelectedWord").onclick=saveWord;$("explainSelectedWord").onclick=function(){if(!selectedWord)return;$("aiModal").hidden=false;askQuestion("Bu cümledeki ‘"+selectedWord+"’ kelimesini; anlamı, kelime türü, telaffuz ipucu ve doğal kalıbıyla açıkla.")};
 $("closeAudioLab").onclick=closeAudioLab;
 $("videoForm").onsubmit=function(e){e.preventDefault();openOrAnalyze($("videoUrl").value)};$("openLibrary").onclick=openLibrary;$("showAllLibrary").onclick=openLibrary;$("closeLibrary").onclick=closeLibrary;$("libraryDrawer").onclick=function(e){if(e.target===$("libraryDrawer"))closeLibrary()};$("closeStudy").onclick=showHome;$("playToggle").onclick=playPause;$("prevSentence").onclick=function(){if(active>0){setActive(active-1,true);if(loopOn)setLoop(true);else seek(study.segments[active].startSeconds,true)}};$("nextSentence").onclick=function(){if(study&&active<study.segments.length-1){setActive(active+1,true);if(loopOn)setLoop(true);else seek(study.segments[active].startSeconds,true)}};$("loopToggle").onclick=function(){setLoop(!loopOn)};$("speedToggle").onclick=function(){var rates=[.5,.75,1,1.25,1.5],cur=1;try{cur=player.getPlaybackRate()}catch(e){}var next=rates[(rates.indexOf(cur)+1)%rates.length];try{player.setPlaybackRate(next)}catch(e){}this.textContent=next+"×"};$("captionToggle").onclick=function(){captionOn=!captionOn;this.classList.toggle("is-active",captionOn);this.setAttribute("aria-pressed",String(captionOn));$("captionLayer").hidden=!captionOn;if(captionOn)setActive(active,false)};$("captionOverlayToggle").onclick=toggleCaptionOverlay;function toggleCaptionOverlay(){var layer=$("captionLayer"),btn=$("captionOverlayToggle"),willShow=layer.hidden||layer.classList.contains("is-overlay-hidden");if(willShow){captionOn=true;layer.hidden=false;layer.classList.remove("is-overlay-hidden");setActive(active,false)}else{layer.classList.add("is-overlay-hidden")}if(btn){btn.setAttribute("aria-pressed",String(willShow));btn.classList.toggle("is-active",willShow)}}$("soundToggle").onclick=function(){if(studyMode==="shadow"||ownVoiceOn||guideVoiceOn)return;muted=!muted;try{muted?player.mute():player.unMute()}catch(e){}this.textContent=muted?"🔇":"🔊"};$("timelineThumb").parentNode.onclick=function(e){if(!player)return;var r=this.getBoundingClientRect(),pct=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),dur=0;try{dur=player.getDuration()}catch(x){}seek(dur*pct,true)};$("scrollActive").onclick=function(){var r=document.querySelector(".yt-segment.is-active");if(r)r.scrollIntoView({block:"center",behavior:"smooth"})};$("toggleEN").onclick=function(){showEN=!showEN;this.classList.toggle("is-active",showEN);this.setAttribute("aria-pressed",String(showEN));document.querySelector(".yt-transcript-panel").classList.toggle("hide-en",!showEN);setActive(active,false)};$("toggleTR").onclick=function(){showTR=!showTR;this.classList.toggle("is-active",showTR);this.setAttribute("aria-pressed",String(showTR));document.querySelector(".yt-transcript-panel").classList.toggle("hide-tr",!showTR);setActive(active,false)};$("transcriptSearch").oninput=function(){searchText=this.value;renderTranscript();updateSearchDot()};Array.prototype.forEach.call(document.querySelectorAll("[data-panel]"),function(b){b.onclick=function(){switchPanel(b.getAttribute("data-panel"))}});$("favoriteSentence").onclick=function(){toggleMark("favorites")};$("markLearned").onclick=function(){var x=study.segments[active];toggleMark("learned");if(x&&state().learned[keyOf(x)])videoSrsGrade(x,"easy",{kind:"ogrendim"})};$("markHard").onclick=markHard;$("syncSentence").onclick=syncSentenceToCurrent;$("editSentence").onclick=editOpen;$("askGemini").onclick=askOpen;Array.prototype.forEach.call(document.querySelectorAll("[data-close-modal]"),function(b){b.onclick=editClose});Array.prototype.forEach.call(document.querySelectorAll("[data-close-ai]"),function(b){b.onclick=function(){$("aiModal").hidden=true}});$("editModal").onclick=function(e){if(e.target===this)editClose()};$("aiModal").onclick=function(e){if(e.target===this)this.hidden=true};$("editForm").onsubmit=function(e){e.preventDefault();var x=study.segments[active],old=keyOf(x);x.transcriptEN=$("editEN").value.trim();x.translationTR=$("editTR").value.trim();var oldEnd=+x.endSeconds||0;x.startSeconds=Math.max(0,parseEditTime($("editStart").value));x.endSeconds=Math.max(x.startSeconds+.2,parseEditTime($("editEnd").value)||x.startSeconds+.2);endSyncBelow(x,oldEnd);var s=state(),fresh=keyOf(x);["learned","hard","favorites"].forEach(function(k){if(s[k][old]){s[k][fresh]=s[k][old];delete s[k][old]}});normalizeStudyTimelines();active=study.segments.indexOf(x);renderTranscript();setActive(active,false);editClose();scheduleSave()};$("fullscreenToggle").onclick=toggleVideoFullscreen;$("originalAudioMode").onclick=function(){setAudioSource("original")};$("guideAudioMode").onclick=function(){setAudioSource("guide")};$("ownAudioMode").onclick=function(){setAudioSource("own")};
 bindTimelineAligner();
 $("splitSentence").onclick=openSplitModal;$("mergeNextSentence").onclick=openMergeModal;$("undoSplit").onclick=undoSentenceSplit;$("undoMerge").onclick=undoSentenceMerge;Array.prototype.forEach.call(document.querySelectorAll("[data-close-split]"),function(b){b.onclick=closeSplitModal});Array.prototype.forEach.call(document.querySelectorAll("[data-close-merge]"),function(b){b.onclick=closeMergeModal});$("splitModal").onclick=function(e){if(e.target===this)closeSplitModal()};$("mergeModal").onclick=function(e){if(e.target===this)closeMergeModal()};$("mergeForm").onsubmit=function(e){e.preventDefault();mergeNextSentence()};$("splitForm").onsubmit=function(e){e.preventDefault();saveSentenceSplit()};$("splitPlaySource").onclick=function(){var x=study&&study.segments[splitDraft.index];if(x)seek(+x.startSeconds||0,true)};$("splitUseCurrent").onclick=useCurrentSplitTime;$("splitTimeBack").onclick=function(){nudgeSplitTime(-.1)};$("splitTimeForward").onclick=function(){nudgeSplitTime(.1)};$("splitListenFirst").onclick=function(){previewSplitRange(1)};$("splitListenSecond").onclick=function(){previewSplitRange(2)};$("autoSplitAll").onclick=function(){if(confirm("Birden çok cümle içeren tüm uzun satırlar noktadan bölünecek. Zamanlar tahmini olacak. Devam edilsin mi?"))autoSplitLongSegments()};
$("addGapMarker").onclick=openGapAddModal;
$("recoverExplanations").onclick=function(){
 var r=recoverOrphanedSentenceData();renderStudy(study);
 var e=r.explanations,p=r.practice,totalRecovered=e.recovered+p.recovered;
 var msg="Cümle: "+r.segments+" · Açıklama kayıtlı "+e.total+" (bağlı "+e.alreadyLinked+", kurtarılan "+e.recovered+", eşleşmeyen "+e.unmatched+") · 5 örnek kayıtlı "+p.total+" (bağlı "+p.alreadyLinked+", kurtarılan "+p.recovered+", eşleşmeyen "+p.unmatched+")";
 if(e.samples.length||p.samples.length)msg+=" · eşleşmeyen örnek: "+(e.samples.concat(p.samples)).slice(0,3).join(" | ");
 setStatus(totalRecovered?totalRecovered+" kayıt geri bağlandı. "+msg:msg,totalRecovered?"ok":"error");
};
Array.prototype.forEach.call(document.querySelectorAll("[data-close-gap-add]"),function(b){b.onclick=closeGapAddModal});
$("gapAddModal").onclick=function(e){if(e.target===this)closeGapAddModal()};
$("gapAddForm").onsubmit=function(e){e.preventDefault();submitGapAdd()};
 $("scrollActive").onclick=function(){var row=document.querySelector(".yt-segment.is-active");if(row)scrollTranscriptRow(row,true)};
 document.addEventListener("click",function(e){if(!e.target||e.target.id!=="ttsTest"||!ttsFallback)return;var index=nextTtsSegment(ttsCurrent);if(index>=0){muted=false;speakFallbackSegment(index,true)}});
 global.addEventListener("online",syncBadge);global.addEventListener("offline",syncBadge);global.addEventListener("dh-cloud-synced",syncBadge);document.addEventListener("keydown",function(e){if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;if(e.code==="Space"){e.preventDefault();playPause()}else if(e.key==="ArrowLeft")$("prevSentence").click();else if(e.key==="ArrowRight")$("nextSentence").click();else if(e.key.toLowerCase()==="l")$("loopToggle").click();else if(e.key.toLowerCase()==="a")$("autoPauseToggle").click();else if(e.key.toLowerCase()==="s")setStudyMode("shadow");else if(e.key.toLowerCase()==="d")setStudyMode("dictation")})
 var videoShell=$("videoShell"),tapLayer=$("fullscreenTapLayer"),videoChrome=$("videoChrome");
 if(tapLayer)tapLayer.onclick=function(e){e.preventDefault();e.stopPropagation();if(videoShell&&videoShell.classList.contains("is-controls-hidden")){revealFullscreenControls();return}playPause();revealFullscreenControls()};
 if(videoShell){videoShell.addEventListener("pointermove",revealFullscreenControls,{passive:true});videoShell.addEventListener("pointerdown",revealFullscreenControls,{passive:true});(function(){var sy=0,sx=0,active=false;videoShell.addEventListener("touchstart",function(e){if(!isVideoFullscreen()||!e.touches[0])return;sy=e.touches[0].clientY;sx=e.touches[0].clientX;active=true},{passive:true});videoShell.addEventListener("touchend",function(e){if(!active)return;active=false;if(!isVideoFullscreen()||!e.changedTouches[0])return;var dy=sy-e.changedTouches[0].clientY,dx=Math.abs(sx-e.changedTouches[0].clientX);if(dy>60&&dx<80)toggleCaptionOverlay()},{passive:true})})()}
 if(videoChrome)videoChrome.addEventListener("click",revealFullscreenControls);
  document.addEventListener("fullscreenchange",syncFullscreenUi);document.addEventListener("webkitfullscreenchange",syncFullscreenUi);
  global.addEventListener("resize",syncFullscreenViewportGap,{passive:true});if(global.visualViewport){global.visualViewport.addEventListener("resize",syncFullscreenViewportGap,{passive:true});global.visualViewport.addEventListener("scroll",syncFullscreenViewportGap,{passive:true})}
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&pseudoFullscreen){e.preventDefault();exitPseudoFullscreen()}});
 updateFullscreenButtons();
 }
global.addEventListener("dh-cloud-synced",function(){
 if(!studyApi){syncBadge();return}
 Promise.resolve(studyApi.applyMirror?studyApi.applyMirror():0)
  .then(function(){return renderLibrary()})
  .then(syncBadge)
  .catch(syncBadge);
});
async function boot(){studyApi=global.DHYouTubeStudy;if(!studyApi){setStatus("YouTube veri katmanı yüklenemedi.","error");return}bind();await studyApi.applyMirror().catch(function(){});await renderLibrary();syncBadge();renderVideoReviewBanner();var q=new URLSearchParams(location.search),id=studyApi.videoId(q.get("video")||""),previewMode=q.get("preview")||"";if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&/^(study|reverse)$/.test(previewMode)){videoId="HAG4uyrkVfA";videoUrl=studyApi.canonical(videoId);var lines=[[8,10,"Doctor","You have a bacterial infection in your throat.","Boğazınızda bakteriyel bir enfeksiyon var."],[10,13,"Doctor","Take your medicine and drink more water.","İlacınızı alın ve daha fazla su için."],[13,17,"Tom","How long should I take the antibiotics?","Antibiyotikleri ne kadar süre kullanmalıyım?"],[17,21,"Doctor","Take them twice a day for one week.","Bir hafta boyunca günde iki kez alın."],[21,25,"Tom","Should I stay home from work?","İşe gitmeyip evde kalmalı mıyım?"],[25,29,"Doctor","You should rest until the fever is gone.","Ateşiniz geçene kadar dinlenmelisiniz."],[29,33,"Tom","I feel exhausted and a little dizzy.","Kendimi bitkin ve biraz başı dönmüş hissediyorum."],[33,37,"Doctor","That can happen when your body fights an infection.","Vücudunuz enfeksiyonla savaşırken bu olabilir."],[37,41,"Doctor","Come back if you do not feel better.","Kendinizi daha iyi hissetmezseniz tekrar gelin."],[41,45,"Tom","Thank you for explaining everything.","Her şeyi açıkladığınız için teşekkür ederim."]];var sample={title:"I Went to the Doctor and THIS Happened | Health Vocabulary",level:"A2",summaryTR:"Doktor muayenesinde hastalık belirtileri, tedavi ve tavsiye ifadeleri.",source:{videoId:videoId,author:"Daily English Talk",durationSeconds:1021,completeVideo:true,chunkCount:3,language:previewMode==="reverse"?"tr":"en",sourceLanguage:previewMode==="reverse"?"tr":"en",reverseShadowing:previewMode==="reverse"},segments:lines.map(function(a){return{startSeconds:a[0],endSeconds:a[1],speaker:a[2],transcriptEN:a[3],translationTR:a[4],listenTR:"Cümleyi dinleyip tekrar edin."}}),phrases:[{phrase:"take your medicine",meaningTR:"ilacını almak",exampleEN:"Take your medicine after dinner.",timestampSeconds:10},{phrase:"feel exhausted",meaningTR:"bitkin hissetmek",exampleEN:"I feel exhausted today.",timestampSeconds:29}],quiz:[{questionTR:"Doktor ilacın ne kadar süre kullanılmasını söylüyor?",options:["Bir gün","Bir hafta","Bir ay"],correctIndex:1,explanationTR:"Doktor bir hafta boyunca kullanılmasını söylüyor."}],roleplay:{}};renderStudy(studyApi.applyYouTubeTranscriptAuthority(sample,"youtube-transcript"));createPlayer(videoId).catch(function(){});return}var pendingJob=global.DHGemini&&DHGemini.pending?DHGemini.pending():null,pendingVideo=pendingJob&&pendingJob.resume&&pendingJob.page===location.pathname?studyApi.videoId(pendingJob.resume.videoId||""):"";if(!id&&pendingVideo)id=pendingVideo;if(id){await openSaved(id);restorePendingGemini()}}
var bootWithRequestedVideo=boot;
boot=async function(){await bootWithRequestedVideo();if(study)return;var recent=await studyApi.all();if(recent&&recent.length){var lastId=studyApi.videoId(recent[0].videoId||recent[0].url||"");if(lastId){await openSaved(lastId);restorePendingGemini()}}};
try{placeTopActions()}catch(e){}
(global.DHYouTubeSessionReady||Promise.resolve()).then(boot).then(function(){if(study)enterPseudoFullscreen()}).then(migrateOldVideoSrs).then(loadYtRecs).catch(function(){});
})(window);
