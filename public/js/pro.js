(function(){
"use strict";
var root=document.documentElement,$=function(i){return document.getElementById(i)};
var RMq=matchMedia("(prefers-reduced-motion:reduce)").matches;
var D={
ar:{dash_t:"لوحة مراقبة النظام",d_conn:"بوتات متصلة",d_max:"الحد الأقصى",d_util:"استخدام السعة",d_lat:"زمن الاستجابة",d_srv:"حالة الخادم",d_upd:"آخر تحديث",
 on:"يعمل",off:"متوقف",lost:"غير متصل",wait:"جاري جمع بيانات المخطط… يلزم قياسان على الأقل.",chart:"مخطط عدد الاتصالات خلال هذه الجلسة",
 alert:"تعذّر الاتصال بالخادم. الأرقام المعروضة هي آخر قيم وصلتنا وقد لا تكون حالية.",
 hub_t:"مركز المعلومات",tabs:{help:"مركز المساعدة",guide:"دليل التنصيب",svc:"حالة الخدمات",act:"سجل النشاط",log:"سجل التحديثات",safe:"الأمان",proj:"عن المشروع",faq:"الأسئلة الشائعة",map:"مسار التنصيب"},
 hsearch:"ابحث في المساعدة…",hnone:"لا توجد نتائج مطابقة.",
 help:[["الكود لا يظهر أو يتأخر","انتظر حتى تنتهي حالة التحميل، وتحقق من الإنترنت، ثم أعد المحاولة بعد انتهاء مهلة الانتظار بين الطلبات."],["واتساب يرفض الكود","الكود صالح لمدة قصيرة. اطلب كوداً جديداً وأدخله مباشرة دون مسافات."],["رقمي يظهر منصّباً بالفعل","يمكنك إلغاء التنصيب من نفس الصفحة ثم إعادة المحاولة. سيتطلب ذلك تأكيدك."],["كيف أكتب رقمي الدولي؟","اكتب رمز الدولة ثم الرقم دون الصفر الأول، أو الصق الرقم كاملاً وسيُقسَّم تلقائياً."],["المحاكاة لا تعمل","المحاكاة تعليمية فقط. إن كان وضع الجودة منخفضاً أو الحركة مقلّلة في جهازك فقد تُعرض بشكل مبسّط."]],
 guide:["افتح قسم التنصيب واختر رمز دولتك.","اكتب رقم واتساب دون الصفر الأول ثم اضغط «تنصيب».","انتظر ظهور كود الاقتران ثم انسخه.","في واتساب: الأجهزة المرتبطة ← ربط جهاز ← الربط برقم الهاتف بدلاً من ذلك.","أدخل الكود قبل انتهاء العداد. بعد الربط يبدأ البوت العمل."],
 svc_h:"حالة الخدمات",svc:["واجهة الحالة (/api/status)","واجهة التنصيب (/api/pair)","واجهة إلغاء التنصيب (/api/unpair)","محاكاة الشرح"],svc_n:["تُفحص كل 30 ثانية من متصفحك","لا تُفحص تلقائياً حتى لا يُنفَّذ تنصيب فعلي","لا تُفحص تلقائياً حتى لا تُحذف جلسة فعلية","تعمل محلياً في صفحتك"],okv:"تعمل",errv:"لا تستجيب",unk:"غير مفحوصة",chk:"قيد الفحص",
 log:[["2026-11-10","مشغّل تعليمي جديد للمحاكاة مع Timeline وتحكم بالسرعة والتنقل وملء الشاشة."],["2026-11-10","لوحة مراقبة تعرض بيانات /api/status الفعلية مع مخطط للاتصالات."],["2026-11-10","مركز معلومات: مساعدة، دليل، حالة خدمات، أمان، ومسار التنصيب."]],
 safe:["لا تشارك كود الاقتران مع أي شخص؛ من يملكه يستطيع ربط جهازه برقمك.","استخدم رقماً تملكه فقط.","تأكد أن عنوان الصفحة هو موقعك الرسمي قبل إدخال رقمك.","إن لم تطلب الكود فتجاهل أي إشعار ربط يصلك، أو افصل الجهاز من واتساب.","يمكنك فصل البوت في أي وقت من الأجهزة المرتبطة."],
 proj:"LUNA BOT منصة لتنصيب بوتات واتساب الفرعية بكود اقتران دون QR. تم تطوير الواجهة بواسطة Hinata.",wa:"واتساب المطور",tg:"تيليجرام المطور",
 faqt:"الأسئلة الشائعة موجودة في بطاقة مستقلة بالأسفل.",faqb:"اذهب إلى الأسئلة الشائعة",
 map:[["المتصفح","المستخدم يكتب رقمه ويضغط تنصيب"],["الخادم","يستقبل الطلب ويتحقق من الرقم وحالته"],["جلسة واتساب","تُنشأ جلسة ويُطلب كود اقتران"],["هذه الصفحة","تعرض الكود وعداد الصلاحية"],["الأجهزة المرتبطة","المستخدم يُدخل الكود فيكتمل الربط"]],mapa:["POST /api/pair  {phone}","جلسة","{code}","واتساب"],mapn:"إلغاء التنصيب يستخدم POST /api/unpair بعد تأكيد المستخدم."},
en:{dash_t:"System monitor",d_conn:"Connected bots",d_max:"Capacity",d_util:"Capacity used",d_lat:"Response time",d_srv:"Server",d_upd:"Last update",
 on:"Online",off:"Stopped",lost:"Unreachable",wait:"Collecting chart data… at least two readings are needed.",chart:"Connections during this session",
 alert:"Cannot reach the server. Values shown are the last ones received and may be outdated.",
 hub_t:"Info center",tabs:{help:"Help center",guide:"Install guide",svc:"Service status",act:"Activity",log:"Changelog",safe:"Security",proj:"About",faq:"FAQ",map:"Install flow"},
 hsearch:"Search help…",hnone:"No matching results.",
 help:[["The code does not appear or is slow","Wait for loading to finish, check your connection, then retry once the cooldown between requests ends."],["WhatsApp rejects the code","The code is valid for a short time. Request a new one and enter it right away without spaces."],["My number shows as already installed","You can cancel the installation from this page and retry. It asks for your confirmation."],["How do I write my international number?","Type the country code, then the number without the leading zero, or paste the full number and it will be split."],["The simulation does not play","It is educational only. With low quality mode or reduced motion it may be shown in a simplified way."]],
 guide:["Open the install section and pick your country code.","Type your WhatsApp number without the leading zero and press Install.","Wait for the pairing code, then copy it.","In WhatsApp: Linked devices → Link a device → Link with phone number instead.","Enter the code before the timer ends. The bot starts right after linking."],
 svc_h:"Service status",svc:["Status API (/api/status)","Install API (/api/pair)","Uninstall API (/api/unpair)","Tutorial simulation"],svc_n:["Checked every 30 s from your browser","Not probed, to avoid a real installation","Not probed, to avoid deleting a real session","Runs locally in your page"],okv:"Working",errv:"Not responding",unk:"Not probed",chk:"Checking",
 log:[["2026-11-10","New educational simulation player with timeline, speed control, navigation and fullscreen."],["2026-11-10","Monitor showing real /api/status data with a connections chart."],["2026-11-10","Info center: help, guide, service status, security and install flow."]],
 safe:["Never share your pairing code; whoever has it can link a device to your number.","Use only a number you own.","Check the page address is your official site before entering your number.","If you did not request a code, ignore link notifications or remove the device in WhatsApp.","You can unlink the bot any time from Linked devices."],
 proj:"LUNA BOT installs WhatsApp sub-bots with a pairing code, no QR. Interface developed by Hinata.",wa:"Developer WhatsApp",tg:"Developer Telegram",
 faqt:"The FAQ lives in its own card above.",faqb:"Go to FAQ",
 map:[["Browser","The user types their number and presses Install"],["Server","Receives the request and checks the number and its state"],["WhatsApp session","A session is created and a pairing code requested"],["This page","Shows the code and the validity timer"],["Linked devices","The user enters the code and linking completes"]],mapa:["POST /api/pair  {phone}","session","{code}","WhatsApp"],mapn:"Uninstall uses POST /api/unpair after the user confirms."},
fr:{dash_t:"Supervision du système",d_conn:"Bots connectés",d_max:"Capacité",d_util:"Capacité utilisée",d_lat:"Temps de réponse",d_srv:"Serveur",d_upd:"Dernière mise à jour",
 on:"En ligne",off:"Arrêté",lost:"Injoignable",wait:"Collecte des données… au moins deux mesures nécessaires.",chart:"Connexions pendant cette session",
 alert:"Serveur injoignable. Les valeurs affichées sont les dernières reçues et peuvent être obsolètes.",
 hub_t:"Centre d'informations",tabs:{help:"Aide",guide:"Guide",svc:"État des services",act:"Activité",log:"Mises à jour",safe:"Sécurité",proj:"À propos",faq:"FAQ",map:"Parcours"},
 hsearch:"Rechercher dans l'aide…",hnone:"Aucun résultat.",
 help:[["Le code n'apparaît pas ou tarde","Attendez la fin du chargement, vérifiez votre connexion, puis réessayez après le délai entre deux demandes."],["WhatsApp refuse le code","Le code est valable peu de temps. Demandez-en un nouveau et saisissez-le tout de suite, sans espace."],["Mon numéro est déjà installé","Vous pouvez annuler l'installation depuis cette page puis réessayer, avec confirmation."],["Comment écrire mon numéro international ?","Saisissez l'indicatif puis le numéro sans le zéro initial, ou collez le numéro complet."],["La simulation ne démarre pas","Elle est pédagogique. En mode qualité réduite ou animation réduite, l'affichage peut être simplifié."]],
 guide:["Ouvrez la section d'installation et choisissez l'indicatif.","Saisissez le numéro sans le zéro initial puis appuyez sur Installer.","Attendez le code de liaison puis copiez-le.","Dans WhatsApp : Appareils liés → Lier un appareil → Lier avec le numéro.","Saisissez le code avant la fin du compte à rebours."],
 svc_h:"État des services",svc:["API d'état (/api/status)","API d'installation (/api/pair)","API de désinstallation (/api/unpair)","Simulation pédagogique"],svc_n:["Vérifiée toutes les 30 s depuis votre navigateur","Non sondée, pour éviter une installation réelle","Non sondée, pour éviter de supprimer une session réelle","Fonctionne localement dans la page"],okv:"Opérationnelle",errv:"Ne répond pas",unk:"Non sondée",chk:"Vérification",
 log:[["2026-11-10","Nouveau lecteur de simulation : chronologie, vitesse, navigation et plein écran."],["2026-11-10","Supervision basée sur les vraies données de /api/status avec graphique."],["2026-11-10","Centre d'informations : aide, guide, état, sécurité et parcours."]],
 safe:["Ne partagez jamais votre code ; qui le possède peut lier un appareil à votre numéro.","Utilisez uniquement un numéro qui vous appartient.","Vérifiez l'adresse du site officiel avant de saisir votre numéro.","Si vous n'avez pas demandé de code, ignorez la notification ou retirez l'appareil dans WhatsApp.","Vous pouvez délier le bot à tout moment."],
 proj:"LUNA BOT installe des sous-bots WhatsApp avec un code de liaison, sans QR. Interface développée par Hinata.",wa:"WhatsApp du développeur",tg:"Telegram du développeur",
 faqt:"La FAQ se trouve dans sa propre carte plus haut.",faqb:"Aller à la FAQ",
 map:[["Navigateur","L'utilisateur saisit son numéro et appuie sur Installer"],["Serveur","Reçoit la demande et vérifie le numéro et son état"],["Session WhatsApp","Une session est créée et un code demandé"],["Cette page","Affiche le code et le compte à rebours"],["Appareils liés","L'utilisateur saisit le code, la liaison se termine"]],mapa:["POST /api/pair  {phone}","session","{code}","WhatsApp"],mapn:"La désinstallation utilise POST /api/unpair après confirmation."}};
function L(){return D[root.lang]||D.ar}
var ST={ok:null,ms:null,t:null,online:null,count:null,max:null};
function text(){var d=L();[].forEach.call(document.querySelectorAll("[data-p]"),function(e){var v=d[e.getAttribute("data-p")];if(v!=null)e.textContent=v});
 $("dkSvg").setAttribute("aria-label",d.chart);}
var H=[];try{H=JSON.parse(sessionStorage.getItem("luna_hist")||"[]").filter(function(p){return p&&typeof p.c==="number"})}catch(e){}
var dash=$("dash");dash.classList.add("sk");
function nf(n){try{return new Intl.NumberFormat(root.lang).format(n)}catch(e){return String(n)}}
function paint(){var d=L(),S=ST;
 if(S.ok===null)return;
 dash.classList.remove("sk");dash.classList.toggle("stale",!S.ok);
 var c=$("dkC"),m=$("dkM"),u=$("dkU"),l=$("dkL"),s=$("dkS"),t=$("dkT");
 c.textContent=S.count!=null?nf(S.count):"—";m.textContent=S.max?nf(S.max):"—";
 var pct=S.count!=null&&S.max?Math.min(100,Math.round(S.count/S.max*100)):null;
 u.textContent=pct!=null?pct+"%":"—";$("dkBar").style.transform="scaleX("+(pct||0)/100+")";$("dkBarR").setAttribute("aria-valuenow",pct||0);
 l.textContent=S.ms!=null?S.ms+" ms":"—";
 s.textContent=!S.ok?d.lost:S.online?d.on:d.off;s.className=S.ok&&S.online?"good":"bad";
 t.textContent=S.t?new Date(S.t).toLocaleTimeString(root.lang):"—";
 var a=$("dkAlert");a.hidden=S.ok&&S.online;a.textContent=!S.ok?d.alert:(!S.online?d.off:"");
 draw();if(tab==="svc")panel()}
function draw(){var svg=$("dkSvg"),e=$("dkEmpty");
 if(H.length<2){svg.innerHTML="";e.textContent=L().wait;return}
 e.textContent="";var mn=Math.min.apply(null,H.map(function(p){return p.c})),mx=Math.max.apply(null,H.map(function(p){return p.c})),r=mx-mn||1,n=H.length;
 var pts=H.map(function(p,i){return(i/(n-1)*300).toFixed(1)+","+(mx===mn?40:74-(p.c-mn)/r*66).toFixed(1)});
 svg.innerHTML='<defs><linearGradient id="dkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9edbeb" stop-opacity=".45"/><stop offset="1" stop-color="#9edbeb" stop-opacity="0"/></linearGradient></defs><polygon points="0,80 '+pts.join(" ")+' 300,80" fill="url(#dkg)"/><polyline points="'+pts.join(" ")+'" fill="none" stroke="#d4f6ff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'}
function num(d,k){for(var i=0;i<k.length;i++)if(typeof d[k[i]]==="number"&&isFinite(d[k[i]]))return d[k[i]];return null}
async function poll(){if(typeof API_STATUS==="undefined"||document.hidden)return;
 var c=new AbortController(),to=setTimeout(function(){c.abort()},8000),t0=performance.now();
 try{var r=await fetch(API_STATUS,{cache:"no-store",signal:c.signal});var ms=Math.round(performance.now()-t0);if(!r.ok)throw 0;var d=await r.json();
  ST={ok:true,ms:ms,t:Date.now(),online:d.online!==false,count:num(d,["count","bots","active","connected"]),max:num(d,["max","capacity","limit","maxBots"])};
  if(ST.count!=null){H.push({t:ST.t,c:ST.count});if(H.length>60)H.shift();try{sessionStorage.setItem("luna_hist",JSON.stringify(H))}catch(e){}}}
 catch(e){ST.ok=false;ST.t=ST.t||Date.now()}
 finally{clearTimeout(to);paint()}}
var pt=0;function sched(){clearInterval(pt);pt=setInterval(poll,30000)}
document.addEventListener("visibilitychange",function(){if(document.hidden)clearInterval(pt);else{poll();sched()}});
poll();sched();
var KEYS=["help","guide","svc","act","log","safe","proj","faq","map"],tab="help",tabs=$("hubTabs"),pan=$("hubPanel");
function tabsR(){var d=L();tabs.innerHTML="";KEYS.forEach(function(k){var b=document.createElement("button");b.type="button";b.setAttribute("role","tab");b.id="ht-"+k;b.setAttribute("aria-selected",k===tab);b.tabIndex=k===tab?0:-1;b.textContent=d.tabs[k];b.onclick=function(){tab=k;tabsR();panel()};tabs.appendChild(b)})}
tabs.addEventListener("keydown",function(e){var i=KEYS.indexOf(tab),rtl=root.dir==="rtl",n=0;
 if(e.key==="ArrowRight")n=rtl?-1:1;else if(e.key==="ArrowLeft")n=rtl?1:-1;else return;
 tab=KEYS[(i+n+KEYS.length)%KEYS.length];tabsR();panel();$("ht-"+tab).focus();e.preventDefault()});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function dot(k){var d=L();return k===true?'<span class="hub-dot ok">'+d.okv+'</span>':k===false?'<span class="hub-dot err">'+d.errv+'</span>':k==="chk"?'<span class="hub-dot">'+d.chk+'</span>':'<span class="hub-dot">'+d.unk+'</span>'}
function panel(){var d=L(),h="";pan.setAttribute("aria-labelledby","ht-"+tab);
 if(tab==="help"){h='<input type="search" id="hq" placeholder="'+esc(d.hsearch)+'" aria-label="'+esc(d.hsearch)+'">'+d.help.map(function(x){return'<details><summary>'+esc(x[0])+'</summary><p>'+esc(x[1])+'</p></details>'}).join("")+'<p id="hn" hidden>'+esc(d.hnone)+'</p>'}
 else if(tab==="guide")h='<h4>'+esc(d.tabs.guide)+'</h4><ol>'+d.guide.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ol>";
 else if(tab==="svc"){var st=ST.ok===null?"chk":ST.ok;h='<h4>'+esc(d.svc_h)+'</h4>'+d.svc.map(function(n,i){var v=i===0?st:i===3?true:null;return'<div class="hub-row"><div>'+esc(n)+'<small>'+esc(d.svc_n[i])+'</small></div>'+dot(v)+'</div>'}).join("")}
 else if(tab==="act")h=(window.LunaLog?window.LunaLog.html(root.lang):"");
 else if(tab==="log")h=d.log.map(function(x){return'<div class="hub-log"><time>'+x[0]+'</time><div>'+esc(x[1])+"</div></div>"}).join("");
 else if(tab==="safe")h='<ul>'+d.safe.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ul>";
 else if(tab==="proj")h='<p>'+esc(d.proj)+'</p><a class="hub-go" href="https://wa.me/212779546318" target="_blank" rel="noopener noreferrer">'+esc(d.wa)+'</a> <a class="hub-go" href="https://t.me/mar-1Dev" target="_blank" rel="noopener noreferrer">'+esc(d.tg)+'</a>';
 else if(tab==="faq")h='<p>'+esc(d.faqt)+'</p><button type="button" class="hub-go" id="hgo">'+esc(d.faqb)+'</button>';
 else{var o='<div class="map">';d.map.forEach(function(n,i){o+='<div class="n"><b>'+esc(n[0])+'</b><span>'+esc(n[1])+'</span></div>';if(i<d.map.length-1)o+='<div class="a"><i>'+esc(d.mapa[i]||"")+'</i></div>'});h=o+'</div><p>'+esc(d.mapn)+'</p>'}
 pan.innerHTML=h;
 var q=$("hq");if(q)q.addEventListener("input",function(){var v=q.value.trim().toLowerCase(),any=false;[].forEach.call(pan.querySelectorAll("details"),function(x){var m=!v||x.textContent.toLowerCase().indexOf(v)>-1;x.hidden=!m;if(m)any=true});$("hn").hidden=any});
 var g=$("hgo");if(g)g.onclick=function(){var f=document.querySelector(".faq");if(f)f.scrollIntoView({behavior:RMq?"auto":"smooth",block:"start"})}}
function all(){text();tabsR();panel();paint()}
new MutationObserver(all).observe(root,{attributes:true,attributeFilter:["lang"]});
all();
var tt=$("toast");if(tt){tt.setAttribute("role","status");tt.setAttribute("aria-live","polite")}
})();
