(function(){
"use strict";
var root=document.documentElement,RMq=matchMedia("(prefers-reduced-motion:reduce)").matches;
var $=function(s,p){return(p||document).querySelector(s)};
var ph=document.getElementById("phone"),cc=document.getElementById("cc"),prev=document.getElementById("prev"),res=document.getElementById("res"),go=document.getElementById("go");
var D={
ar:{paste:"لصق من الحافظة",pdone:"تم لصق الرقم",pno:"تعذّر قراءة الحافظة، اصقه يدوياً",pempty:"الحافظة لا تحتوي رقماً",ok:"طول الرقم مناسب",more:"ينقص %n رقم",less:"زائد %n رقم",rsm:"كودك الأخير للرقم",rem:"متبقٍ تقريباً %s ثانية",gone:"انتهت صلاحية الكود",renew:"طلب كود جديد",wait:"انتظر %s ث",share:"مشاركة تعليمات الربط",copied:"تم نسخ التعليمات",
 txt:"طريقة ربط الجهاز في واتساب:\n1) افتح واتساب\n2) الأجهزة المرتبطة\n3) ربط جهاز\n4) الربط برقم الهاتف بدلاً من ذلك\n5) أدخل كود الاقتران\n",
 e404:"مسار التنصيب غير موجود على الخادم. تأكد أن الخادم يعمل وأن /api/pair مفعّل.",e409:"هذا الرقم مرتبط بجلسة قائمة. ألغِ التنصيب أولاً ثم أعد المحاولة.",e429:"طلبات كثيرة في وقت قصير. انتظر دقيقة ثم حاول مجدداً.",e500:"خطأ داخلي في الخادم. أعد المحاولة بعد قليل، وإن استمر أبلغ المطوّر.",e502:"الخادم غير متاح مؤقتاً. حاول بعد لحظات.",e0:"لا يوجد اتصال بالخادم. تحقق من الإنترنت أو حالة الخادم.",ht:"الحل المقترح:"},
en:{paste:"Paste from clipboard",pdone:"Number pasted",pno:"Cannot read the clipboard, paste manually",pempty:"The clipboard has no number",ok:"Number length looks right",more:"%n digit(s) missing",less:"%n digit(s) too many",rsm:"Your latest code for",rem:"about %s s left",gone:"This code has expired",renew:"Request a new code",wait:"Wait %s s",share:"Share linking steps",copied:"Steps copied",
 txt:"How to link the device in WhatsApp:\n1) Open WhatsApp\n2) Linked devices\n3) Link a device\n4) Link with phone number instead\n5) Enter the pairing code\n",
 e404:"The install endpoint was not found. Make sure the server is running and /api/pair is enabled.",e409:"This number already has a session. Cancel the install first, then retry.",e429:"Too many requests. Wait a minute and try again.",e500:"Internal server error. Retry shortly; if it persists, tell the developer.",e502:"The server is temporarily unavailable. Try again in a moment.",e0:"Cannot reach the server. Check your internet or the server status.",ht:"Suggested fix:"},
fr:{paste:"Coller depuis le presse-papiers",pdone:"Numéro collé",pno:"Presse-papiers illisible, collez à la main",pempty:"Aucun numéro dans le presse-papiers",ok:"Longueur correcte",more:"Il manque %n chiffre(s)",less:"%n chiffre(s) en trop",rsm:"Votre dernier code pour",rem:"environ %s s restantes",gone:"Ce code a expiré",renew:"Demander un nouveau code",wait:"Attendez %s s",share:"Partager les étapes",copied:"Étapes copiées",
 txt:"Lier l'appareil dans WhatsApp :\n1) Ouvrez WhatsApp\n2) Appareils liés\n3) Lier un appareil\n4) Lier avec le numéro de téléphone\n5) Saisissez le code\n",
 e404:"Route d'installation introuvable. Vérifiez que le serveur tourne et que /api/pair est actif.",e409:"Ce numéro a déjà une session. Annulez l'installation puis réessayez.",e429:"Trop de requêtes. Attendez une minute puis réessayez.",e500:"Erreur interne du serveur. Réessayez bientôt ; sinon prévenez le développeur.",e502:"Serveur momentanément indisponible. Réessayez dans un instant.",e0:"Serveur injoignable. Vérifiez votre connexion ou l'état du serveur.",ht:"Solution proposée :"}};
function t(k,v){var s=(D[root.lang]||D.ar)[k];if(s==null)s=D.ar[k];return v==null?s:s.replace(/%[ns]/,v)}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}return null}
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}}

var tq=[],tb=0,te=document.getElementById("toast");
if(te){te.setAttribute("role","status");te.setAttribute("aria-live","polite");
  var nx=function(){var x=tq.shift();if(!x){tb=0;return}tb=1;te.textContent=x[0];te.dataset.t=x[1];te.classList.add("show");
    setTimeout(function(){te.classList.remove("show");setTimeout(nx,320)},2300)};
  window.toast=function(m,type){if(tq.some(function(x){return x[0]===m}))return;if(tq.length>3)tq.shift();tq.push([m,type||"info"]);if(!tb)nx()}}

var FMT={212:[1,2,2,2,2],213:[1,2,2,2,2],216:[2,3,3],20:[2,4,4],966:[2,3,4],971:[2,3,4],962:[1,4,4],964:[3,3,4],965:[4,4],974:[4,4],33:[1,2,2,2,2],34:[3,3,3],44:[4,6],1:[3,3,4],49:[3,4,4],90:[3,3,4],91:[5,5]};
function fmt(c,d){var g=FMT[c]||[3,3,3,4],o=[],i=0;for(var k=0;k<g.length&&i<d.length;k++){o.push(d.substr(i,g[k]));i+=g[k]}if(i<d.length)o.push(d.slice(i));return o.join(" ")}
window.__lunaFmt=fmt;
var fe=document.createElement("div");fe.className="fmt";fe.setAttribute("aria-live","polite");prev.insertAdjacentElement("afterend",fe);
function renderFmt(){
  if(!ph.value.trim()){fe.textContent="";fe.className="fmt";if(prev.textContent)prev.textContent="";return}
  var s=parse(cc.value,ph.value),want="+"+s.cc+" "+fmt(s.cc,s.d);
  if(prev.textContent!==want)prev.textContent=want;
  if(!s.known||s.fail){fe.textContent="";fe.className="fmt";return}
  var n=s.d.length,lo=s.r[0],hi=s.r[1],m,c="fmt";
  if(n<lo){m=t("more",lo-n);c+=" bad"}else if(n>hi){m=t("less",n-hi);c+=" bad"}else{m="✓ "+t("ok");c+=" ok"}
  if(fe.textContent!==m)fe.textContent=m;fe.className=c}
new MutationObserver(renderFmt).observe(prev,{childList:true});
ph.addEventListener("input",function(){setTimeout(renderFmt,0)});cc.addEventListener("input",function(){setTimeout(renderFmt,0)});

var pb=document.createElement("button");pb.type="button";pb.className="pst";
pb.innerHTML='<svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h2"/></svg><span></span>';
var hint=$(".hint");hint&&hint.insertAdjacentElement("beforebegin",pb);
function lab(){$("span",pb).textContent=t("paste")}lab();
pb.onclick=function(){
  if(!navigator.clipboard||!navigator.clipboard.readText){toast(t("pno"),"warn");return}
  navigator.clipboard.readText().then(function(x){var v=String(x||"").trim().slice(0,24);
    if(!/\d{6,}/.test(toLatin(v).replace(/[\s().-]/g,""))){toast(t("pempty"),"warn");return}
    ph.value=v;ph.dispatchEvent(new Event("input"));ph.focus();toast(t("pdone"),"ok")},function(){toast(t("pno"),"warn")})};

var RK="luna_resume",TTLs=typeof TTL==="number"?TTL:60,of=window.fetch,lastStatus=null;
window.fetch=function(u,o){var p=of.apply(this,arguments);
  if(String(u).indexOf("/api/pair")>-1){lastStatus=null;var num="";try{num=JSON.parse(o.body).phone}catch(e){}
    p.then(function(r){lastStatus=r.status;if(!r.ok)return;r.clone().json().then(function(d){if(d&&d.code)ss(RK,JSON.stringify({n:num,c:String(d.code),t:Date.now()}))}).catch(function(){})},function(){lastStatus=0})}
  return p};
function expired(box){
  if(box._x)return;box._x=1;tone&&tone(330,.6,.05);buzz([120,60,120]);toast(t("gone"),"warn");
  var b=document.createElement("button");b.type="button";b.className="btn rx";box.appendChild(b);
  var iv=setInterval(function(){var w=typeof coolUntil==="number"?Math.ceil((coolUntil-Date.now())/1000):0;
    if(w>0){b.disabled=true;b.textContent=t("wait",w)}else{b.disabled=false;b.textContent=t("renew");clearInterval(iv)}},500);
  b.onclick=function(){if(!b.disabled){ss(RK,null);go.click()}}}
new MutationObserver(function(){var rn=document.getElementById("rn");if(rn&&rn.textContent==="0"){var c=rn.closest(".code");c&&expired(c)}}).observe(res,{subtree:true,characterData:true,childList:true});
(function(){var r=null;try{r=JSON.parse(ss(RK)||"null")}catch(e){}
  if(!r||!r.c||res.firstChild)return;var left=TTLs-Math.floor((Date.now()-r.t)/1000);if(left<4){ss(RK,null);return}
  var clean=r.c.replace(/[^A-Za-z0-9]/g,"").toUpperCase(),shown=clean.length===8?clean.slice(0,4)+"-"+clean.slice(4):clean;
  var c=document.createElement("div");c.className="code rsm";
  c.innerHTML='<div style="color:#b7c6d4;font-size:12.5px"></div><div class="pc"></div><small></small>';
  c.children[0].textContent=t("rsm")+" +"+r.n;c.children[1].textContent=shown;
  var sm=c.lastChild,cp=document.createElement("button");cp.type="button";cp.className="btn";cp.style.marginTop="10px";cp.textContent=D.ar.copied&&({ar:"نسخ كود الاقتران",en:"Copy pairing code",fr:"Copier le code"}[root.lang]||"Copy");
  cp.onclick=function(){copyText(clean).then(function(){toast(t("copied"),"ok")},function(){toast(t("pno"),"warn")})};c.appendChild(cp);res.appendChild(c);
  var iv=setInterval(function(){left=TTLs-Math.floor((Date.now()-r.t)/1000);
    if(left<=0){clearInterval(iv);sm.textContent=t("gone");expired(c)}else sm.textContent=t("rem",left)},1000);
  sm.textContent=t("rem",left)})();

new MutationObserver(function(){var e=$(".err",res);if(!e||e.querySelector(".eh")||lastStatus==null)return;
  var k=lastStatus===0?"e0":lastStatus===404?"e404":lastStatus===409?"e409":lastStatus===429?"e429":lastStatus===502||lastStatus===503?"e502":lastStatus>=500?"e500":null;
  if(!k)return;var h=document.createElement("div");h.className="eh";h.innerHTML="<b></b> <span></span>";h.firstChild.textContent=t("ht");h.lastChild.textContent=t(k);e.appendChild(h)}).observe(res,{childList:true});

var ic=$(".infoc ol");
if(ic){var sb=document.createElement("button");sb.type="button";sb.className="btn shr";ic.insertAdjacentElement("afterend",sb);
  sb.onclick=function(){var tx=t("txt")+location.href.split("#")[0];
    if(navigator.share){navigator.share({title:"LUNA BOT",text:tx}).catch(function(){})}
    else copyText(tx).then(function(){toast(t("copied"),"ok")},function(){toast(t("pno"),"warn")})}}
function relabel(){lab();if(sb)sb.textContent=t("share")}relabel();
new MutationObserver(function(){relabel();renderFmt()}).observe(root,{attributes:true,attributeFilter:["lang"]});

if(/[?&]debug\b/.test(location.search)){
  var T=[["fmt MA",function(){return fmt("212","779546318")==="7 79 54 63 18"}],["fmt EG",function(){return fmt("20","1012345678")==="10 1234 5678"}],["fmt unknown groups",function(){return fmt("999","123456789012")==="123 456 789 012"}],["fmt overflow",function(){return fmt("1","12345678901")==="123 456 7890 1"}]],ok=0;
  var R=window.__lunaSelfTest=window.__lunaSelfTest||[];T.forEach(function(x){var r=false;try{r=!!x[1]()}catch(e){}r&&ok++;R.push((r?"PASS ":"FAIL ")+x[0])});R.push("ux tests: "+ok+"/"+T.length)}
renderFmt();
})();
