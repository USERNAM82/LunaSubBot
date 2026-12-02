(function(){
"use strict";
var root=document.documentElement,body=document.body,$=function(i){return document.getElementById(i)};
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches,fine=matchMedia("(pointer:fine)").matches;
function lang(){return /^(ar|en|fr)$/.test(root.lang)?root.lang:"ar"}
function nf(n){try{return new Intl.NumberFormat(lang()).format(n)}catch(e){return String(n)}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function st(k){try{return localStorage.getItem(k)}catch(e){return null}}function sv(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var timers=[],rafs={},starters=[];
function every(fn,ms){starters.push([fn,ms]);timers.push(setInterval(fn,ms))}
function stopAll(){timers.forEach(clearInterval);timers=[];Object.keys(rafs).forEach(function(k){cancelAnimationFrame(rafs[k]);delete rafs[k]})}
addEventListener("pagehide",stopAll);
addEventListener("pageshow",function(e){if(e.persisted&&!timers.length)starters.forEach(function(s){timers.push(setInterval(s[0],s[1]))})});
document.addEventListener("visibilitychange",function(){root.classList.toggle("p3-hid",document.hidden)});
var bg=document.createElement("div");bg.className="p3-bg";bg.setAttribute("aria-hidden","true");body.insertBefore(bg,body.firstChild);
function pulse(){bg.classList.add("pulse");setTimeout(function(){bg.classList.remove("pulse")},700)}
if(RM){var sp=$("splash");if(sp)sp.remove();document.querySelectorAll(".rv").forEach(function(e){e.classList.add("in")})}
var M={ar:{start:"تم تحميل الواجهة",sp:"بدأ تشغيل المحاكاة",sx:"توقفت المحاكاة مؤقتاً",stg:function(n,t){return"المرحلة "+n+": "+t},q:function(l){return"جودة الحركة التلقائية: "+({eco:"موفّرة",bal:"متوازنة",high:"عالية"}[l]||l)},su:"الخادم متصل",sd:"تعذّر الاتصال بالخادم",ss:"الخادم بطيء الاستجابة",ok:"تم إنشاء كود الاقتران",er:"تعذّر إنشاء الكود",uo:"تم طلب إلغاء التنصيب",ue:"تعذّر إلغاء التنصيب",lg:function(l){return"تغيّرت اللغة إلى "+l},md:function(m){return"تغيّر الوضع إلى "+(m==="light"?"الفاتح":"الداكن")},empty:"لا أحداث بعد.",clr:"مسح السجل",ttl:"أحداث هذه الجلسة، محفوظة في متصفحك فقط."},
en:{start:"Interface loaded",sp:"Simulation started",sx:"Simulation paused",stg:function(n,t){return"Stage "+n+": "+t},q:function(l){return"Auto motion quality: "+l},su:"Server connected",sd:"Cannot reach the server",ss:"Server responding slowly",ok:"Pairing code created",er:"Could not create the code",uo:"Uninstall requested",ue:"Uninstall failed",lg:function(l){return"Language changed to "+l},md:function(m){return"Mode changed to "+m},empty:"No events yet.",clr:"Clear log",ttl:"Events from this session, kept in your browser only."},
fr:{start:"Interface chargée",sp:"Simulation démarrée",sx:"Simulation en pause",stg:function(n,t){return"Étape "+n+" : "+t},q:function(l){return"Qualité auto : "+l},su:"Serveur connecté",sd:"Serveur injoignable",ss:"Réponse lente du serveur",ok:"Code de liaison créé",er:"Échec de création du code",uo:"Désinstallation demandée",ue:"Échec de la désinstallation",lg:function(l){return"Langue : "+l},md:function(m){return"Mode : "+m},empty:"Aucun événement.",clr:"Effacer",ttl:"Événements de cette session, gardés dans votre navigateur."}};
var LOG=[];
window.LunaLog={add:function(k,key,a,b){LOG.unshift({t:Date.now(),k:k,m:key,a:a,b:b});if(LOG.length>60)LOG.pop();document.dispatchEvent(new Event("luna:log"))},
html:function(l){var m=M[l]||M.ar,h='<div class="p3l-bar"><small>'+esc(m.ttl)+'</small><button type="button" class="hub-go" id="p3clr" style="margin:0">'+esc(m.clr)+"</button></div>";
 if(!LOG.length)return h+"<p>"+esc(m.empty)+"</p>";
 return h+'<ul class="p3l" aria-live="polite">'+LOG.map(function(e){var f=m[e.m],tx=typeof f==="function"?f(e.a,e.b):f;return'<li class="'+e.k+'"><time>'+new Date(e.t).toLocaleTimeString(l)+"</time><span>"+esc(tx)+"</span></li>"}).join("")+"</ul>"}};
function actOpen(){var b=$("ht-act");return b&&b.getAttribute("aria-selected")==="true"}
function refreshAct(){if(actOpen()){var p=$("hubPanel"),keep=p.querySelector(".p3l");p.innerHTML=window.LunaLog.html(lang());}}
document.addEventListener("luna:log",refreshAct);
document.addEventListener("click",function(e){if(e.target.id==="p3clr"){LOG.length=0;refreshAct()}});
var hp=$("hubPanel");if(hp)new MutationObserver(function(){if(actOpen()&&!hp.querySelector(".p3l-bar"))hp.innerHTML=window.LunaLog.html(lang())}).observe(hp,{childList:true});
LunaLog.add("info","start");
new MutationObserver(function(ms){ms.forEach(function(m){if(m.attributeName==="lang")LunaLog.add("info","lg",root.lang);else LunaLog.add("info","md",root.dataset.mode==="light"?"light":"dark")})}).observe(root,{attributes:true,attributeFilter:["lang","data-mode"]});
var SH=[],HD=null,lastOk=null,lastSlow=false;
var of=window.fetch;
if(of)window.fetch=function(u){var s=typeof u==="string"?u:(u&&u.url)||"",k=/\/api\/status/.test(s)?"st":/\/api\/unpair/.test(s)?"un":/\/api\/pair/.test(s)?"pr":null;if(!k)return of.apply(this,arguments);
 var t0=performance.now();return of.apply(this,arguments).then(function(r){rec(k,r.ok,Math.round(performance.now()-t0),r,t0);return r},function(e){rec(k,false,Math.round(performance.now()-t0));throw e})};
function rec(k,ok,ms,r,t0x){
 if(k==="pr")return LunaLog.add(ok?"ok":"err",ok?"ok":"er");
 if(k==="un")return LunaLog.add(ok?"ok":"err",ok?"uo":"ue");
 SH.push({t:Date.now(),ok:ok,ms:ms});if(SH.length>30)SH.shift();
 if(ok&&r){r.clone().json().then(function(d){SH[SH.length-1].ms=Math.round(performance.now()-t0x);var n=function(a){for(var i=0;i<a.length;i++)if(typeof d[a[i]]==="number"&&isFinite(d[a[i]]))return d[a[i]];return null};HD={c:n(["count","bots","active","connected"]),m:n(["max","capacity","limit","maxBots"])};renderH()}).catch(function(){renderH()})}else renderH();
 if(lastOk!==ok){LunaLog.add(ok?"ok":"err",ok?"su":"sd");lastOk=ok}
 var slow=ok&&ms>1500;if(slow&&!lastSlow)LunaLog.add("warn","ss");lastSlow=slow}
var H3={ar:{t:"مؤشر صحة النظام",ok:"مستقر",warn:"بطيء أو متذبذب",err:"غير متصل",wait:"بانتظار أول قياس",lat:"زمن الاستجابة",av:"التوافر",bots:"بوتات",cap:"السعة",ago:function(s){return"آخر تحديث منذ "+nf(s)+" ث"},ft:"القياسات من متصفحك خلال هذه الجلسة فقط. لا تُجرى فحوصات تنصيب أو حذف.",med:"الوسيط"},
en:{t:"System health",ok:"Stable",warn:"Slow or unstable",err:"Disconnected",wait:"Waiting for the first reading",lat:"Response time",av:"Availability",bots:"bots",cap:"Capacity",ago:function(s){return"Updated "+nf(s)+" s ago"},ft:"Readings come from your browser during this session only. No install or delete probes are made.",med:"Median"},
fr:{t:"Santé du système",ok:"Stable",warn:"Lent ou instable",err:"Déconnecté",wait:"En attente de la première mesure",lat:"Temps de réponse",av:"Disponibilité",bots:"bots",cap:"Capacité",ago:function(s){return"Mis à jour il y a "+nf(s)+" s"},ft:"Mesures issues de votre navigateur pendant cette session. Aucune sonde d'installation ou de suppression.",med:"Médiane"}};
var card=null,dash=$("dash");
if(dash){card=document.createElement("section");card.className="p3h sk";card.setAttribute("aria-label","health");dash.insertAdjacentElement("afterend",card);renderH()}
function renderH(){if(!card)return;var d=H3[lang()],last=SH[SH.length-1];
 if(!last){card.className="p3h sk";card.innerHTML='<div class="p3h-hd"><h4>'+esc(d.t)+'</h4><span class="p3h-chip">'+esc(d.wait)+'</span></div><div class="p3h-g"><div class="p3d"><b>—</b></div><div class="p3h-m"><div><span>'+esc(d.lat)+"</span><b>—</b></div><div><span>"+esc(d.av)+"</span><b>—</b></div><div><span>"+esc(d.med)+"</span><b>—</b></div></div></div>";return}
 var okN=SH.filter(function(x){return x.ok}).length,av=Math.round(okN/SH.length*100),ms=SH.filter(function(x){return x.ok}).map(function(x){return x.ms}).sort(function(a,b){return a-b}),med=ms.length?ms[Math.floor(ms.length/2)]:null;
 var cls=!last.ok?"err":(last.ms>1200||av<75)?"warn":"ok",pct=HD&&HD.c!=null&&HD.m?Math.min(100,Math.round(HD.c/HD.m*100)):null;
 var mx=Math.max.apply(null,SH.map(function(x){return x.ms}).concat([200])),bars=SH.slice(-24).map(function(x){return'<i class="'+(!x.ok?"e":x.ms>1200?"w":"")+'" style="height:'+(x.ok?Math.max(10,Math.round(x.ms/mx*100)):100)+'%"></i>'}).join("");
 var keep=card.querySelector(".p3h-ft time");
 card.className="p3h";
 card.innerHTML='<div class="p3h-hd"><h4>'+esc(d.t)+'</h4><span class="p3h-chip '+cls+'" role="status">'+esc(d[cls])+'</span></div><div class="p3h-g"><div class="p3d" style="--v:'+(pct||0)+'" role="img" aria-label="'+esc(d.cap)+" "+(pct!=null?pct+"%":"—")+'"><b>'+(pct!=null?pct+"%":"—")+"</b><small>"+(HD&&HD.c!=null?nf(HD.c)+(HD.m?"/"+nf(HD.m):""):"")+'</small></div><div class="p3h-m"><div><span>'+esc(d.lat)+"</span><b>"+(last.ok?nf(last.ms)+" ms":"—")+"</b></div><div><span>"+esc(d.av)+"</span><b>"+av+"%</b></div><div><span>"+esc(d.med)+"</span><b>"+(med!=null?nf(med)+" ms":"—")+'</b></div></div></div><div class="p3h-bars" aria-hidden="true">'+bars+'</div><p class="p3h-ft"><time></time> · '+esc(d.ft)+"</p>";tick()}
function tick(){if(!card||document.hidden)return;var t=card.querySelector(".p3h-ft time"),last=SH[SH.length-1];if(t&&last)t.textContent=H3[lang()].ago(Math.max(0,Math.round((Date.now()-last.t)/1000)))}
every(tick,5000);
new MutationObserver(renderH).observe(root,{attributes:true,attributeFilter:["lang"]});
var LV=["eco","bal","high"],lastChange=0,bad=0,good=0,upGap=90000;
function sample(){return new Promise(function(res){var n=0,t0=0,prev=0,ok=true;function f(now){if(document.hidden){return res(null)}if(!t0)t0=now;if(prev&&now-prev>400)ok=false;prev=now;n++;if(now-t0<1200)rafs.q=requestAnimationFrame(f);else{delete rafs.q;res(ok?n*1000/(now-t0):null)}}rafs.q=requestAnimationFrame(f)})}
function setQ(l){sv("luna_q_auto",l);root.dataset.q=l;lastChange=performance.now();bad=good=0;LunaLog.add("info","q",l);pulse()}
if(!RM){
 if(!st("luna_q_auto")&&(((navigator.connection||{}).saveData)||(navigator.hardwareConcurrency||8)<=2||(navigator.deviceMemory||8)<=2))sv("luna_q_auto","bal");
 var busy=false;
 every(function(){if(busy||document.hidden||(st("luna_q")||"auto")!=="auto")return;busy=true;
  sample().then(function(fps){busy=false;if(fps==null)return;var i=LV.indexOf(root.dataset.q);if(i<0)return;var now=performance.now();
   var low=i===2?46:i===1?30:0;
   if(i>0&&(fps<low||fps<18)){bad+=fps<18?2:1;good=0;if(bad>=2){if(now-lastChange<25000&&lastChange)upGap=Math.min(600000,upGap*2);setQ(LV[i-1])}}
   else{bad=0;if(i<2&&fps>=56){good++;if(good>=5&&now-lastChange>upGap)setQ(LV[i+1])}else good=0}})},20000)}
var demo=document.querySelector(".demo"),SD={ar:{h:"مراحل الربط",pr:"السابق",nx:"التالي",d:["افتح قائمة الخيارات في واتساب واختر «الأجهزة المرتبطة».","هذه الشاشة تعرض أجهزتك الحالية، ومنها يبدأ ربط جهاز جديد.","اختر الربط برقم الهاتف بدل مسح QR لتحصل على كود من 8 خانات.","أدخل الكود الذي ظهر في صفحة التنصيب قبل انتهاء العداد.","يظهر الجهاز في القائمة ويبدأ البوت العمل."]},
en:{h:"Pairing stages",pr:"Previous",nx:"Next",d:["Open the options menu in WhatsApp and choose Linked devices.","This screen lists your current devices; adding a new one starts here.","Choose to link with a phone number instead of scanning a QR to get an 8-character code.","Enter the code shown on the install page before the timer ends.","The device appears in the list and the bot starts working."]},
fr:{h:"Étapes de liaison",pr:"Précédent",nx:"Suivant",d:["Ouvrez le menu de WhatsApp et choisissez Appareils liés.","Cet écran liste vos appareils; l'ajout d'un nouvel appareil commence ici.","Choisissez de lier avec le numéro au lieu du QR pour obtenir un code de 8 caractères.","Saisissez le code affiché sur la page d'installation avant la fin du compte à rebours.","L'appareil apparaît dans la liste et le bot démarre."]}};
if(demo){
 var li=[].slice.call(demo.querySelectorAll(".dsteps li")),box=demo.querySelector(".dsteps"),sc=null,curI=-1;
 if(box&&li.length){sc=document.createElement("div");sc.className="p3s";box.insertAdjacentElement("afterend",sc)}
 var cap=function(i){return(li[i]?li[i].textContent:"").replace(/^\s*\d+\s*/,"").trim()};
 var drawS=function(){if(!sc)return;var d=SD[lang()],i=Math.max(0,curI);
  sc.innerHTML='<div class="p3s-t"><b>'+esc(d.h)+" "+(i+1)+"/"+li.length+'</b></div><p aria-live="polite">'+esc(d.d[i]||"")+'</p><div class="p3s-seg" role="group" aria-label="'+esc(d.h)+'">'+li.map(function(x,k){return'<button type="button" class="'+(k===i?"on":"")+'" aria-label="'+(k+1)+'" aria-current="'+(k===i)+'"></button>'}).join("")+'</div><div class="p3s-nav"><button type="button" data-n="-1"'+(i===0?" disabled":"")+">"+esc(d.pr)+'</button><button type="button" data-n="1"'+(i===li.length-1?" disabled":"")+">"+esc(d.nx)+"</button></div>"};
 if(sc){sc.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var seg=[].indexOf.call(b.parentNode.children,b);
   if(b.parentNode.classList.contains("p3s-seg")){li[seg]&&li[seg].click();return}
   var n=+b.getAttribute("data-n"),a=demo.querySelector('[data-a="'+(n<0?"prev":"next")+'"]');if(a)a.click();else li[Math.max(0,Math.min(li.length-1,curI+n))].click()});
  new MutationObserver(drawS).observe(root,{attributes:true,attributeFilter:["lang"]})}
 var ro=function(){var i=li.findIndex(function(x){return x.classList.contains("on")});if(i>-1&&i!==curI){var first=curI===-1;curI=i;drawS();if(!first){pulse();LunaLog.add("info","stg",i+1,cap(i))}}};
 if(box)new MutationObserver(ro).observe(box,{attributes:true,subtree:true,attributeFilter:["class"]});ro();drawS();
 var lv=demo.classList.contains("live"),lt=0,lT=0;
 new MutationObserver(function(){var n=demo.classList.contains("live");if(n===lv)return;lv=n;clearTimeout(lT);lT=setTimeout(function(){if(performance.now()-lt<1500)return;lt=performance.now();LunaLog.add("info",lv?"sp":"sx")},400)}).observe(demo,{attributes:true,attributeFilter:["class"]});
 addEventListener("pagehide",function(){clearTimeout(lT)})}
var TP={ar:{snd:"تشغيل أو كتم الأصوات الناعمة",spd:"سرعة تشغيل المحاكاة",fs:"عرض المحاكاة بملء الشاشة",q:"جودة الحركة: التلقائي يخفف التأثيرات عند ضعف الجهاز",bar:"نسبة استخدام سعة الخادم من عدد البوتات المتصلة",tl:"اسحب للتنقل بين مراحل المحاكاة"},
en:{snd:"Toggle soft sounds",spd:"Simulation playback speed",fs:"Show the simulation full screen",q:"Motion quality: Auto reduces effects on weaker devices",bar:"Share of server capacity used by connected bots",tl:"Drag to move between simulation stages"},
fr:{snd:"Activer ou couper les sons",spd:"Vitesse de la simulation",fs:"Simulation en plein écran",q:"Qualité : Auto réduit les effets sur les appareils faibles",bar:"Part de la capacité serveur utilisée par les bots",tl:"Faites glisser pour changer d'étape"}};
var TS=[["#snd","snd"],["[data-s]","spd"],['[data-a="fs"]',"fs"],[".x-q","q"],["#dkBarR","bar"],[".demo [role=slider]","tl"]];
var tip=document.createElement("div");tip.id="p3tip";tip.setAttribute("role","tooltip");body.appendChild(tip);var tt=0,cur=null;
function find(t){if(!t||!t.closest)return null;for(var i=0;i<TS.length;i++){var e=t.closest(TS[i][0]);if(e)return[e,TS[i][1]]}return null}
function show(e,k){cur=e;tip.textContent=(TP[lang()]||TP.ar)[k];e.setAttribute("aria-describedby","p3tip");var r=e.getBoundingClientRect(),w=Math.min(240,tip.offsetWidth||240);var x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-tip.offsetHeight-10;if(y<8)y=r.bottom+10;tip.style.left=x+"px";tip.style.top=y+"px";tip.classList.add("on")}
function hide(){clearTimeout(tt);tip.classList.remove("on");if(cur){cur.removeAttribute("aria-describedby");cur=null}}
document.addEventListener("pointerover",function(e){if(e.pointerType==="touch")return;var f=find(e.target);if(!f)return;clearTimeout(tt);tt=setTimeout(function(){show(f[0],f[1])},550)});
document.addEventListener("pointerout",function(e){if(find(e.target))hide()});
document.addEventListener("focusin",function(e){var f=find(e.target);if(f&&e.target.matches(":focus-visible"))show(f[0],f[1])});
document.addEventListener("focusout",hide);document.addEventListener("keydown",function(e){if(e.key==="Escape")hide()});addEventListener("scroll",hide,{passive:true});addEventListener("pagehide",hide);
})();
