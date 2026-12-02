(function(){
"use strict";
var root=document.documentElement,RMq=matchMedia("(prefers-reduced-motion:reduce)").matches;
var $=function(s,p){return(p||document).querySelector(s)};
var L={ar:{q:"جودة الحركة",qa:"تلقائي",qh:"عالية",qb:"متوازنة",qe:"موفّرة",hist:"سجل المحاولات",none:"لا توجد محاولات بعد",clr:"مسح السجل",ok:"نجاح",dup:"منصّب",fail:"فشل",net:"انقطاع",ph:"اكتب أمراً…",nores:"لا نتائج",cleared:"تم مسح السجل",top:"الرئيسية",inst:"التنصيب",demo:"الشرح",feat:"المميزات",dev:"المطور",faq:"الأسئلة",theme:"تبديل الوضع الفاتح/الداكن",snd:"تشغيل/كتم الأصوات",focus:"التركيز على خانة الرقم",cmd:"لوحة الأوامر"},
en:{q:"Motion quality",qa:"Auto",qh:"High",qb:"Balanced",qe:"Saver",hist:"Install attempts",none:"No attempts yet",clr:"Clear history",ok:"OK",dup:"Installed",fail:"Failed",net:"Offline",ph:"Type a command…",nores:"No results",cleared:"History cleared",top:"Home",inst:"Install",demo:"Demo",feat:"Features",dev:"Developer",faq:"FAQ",theme:"Toggle light/dark",snd:"Toggle sounds",focus:"Focus number field",cmd:"Command palette"},
fr:{q:"Qualité d'animation",qa:"Auto",qh:"Haute",qb:"Équilibrée",qe:"Économe",hist:"Tentatives d'installation",none:"Aucune tentative",clr:"Effacer l'historique",ok:"OK",dup:"Déjà installé",fail:"Échec",net:"Hors ligne",ph:"Tapez une commande…",nores:"Aucun résultat",cleared:"Historique effacé",top:"Accueil",inst:"Installer",demo:"Démo",feat:"Atouts",dev:"Développeur",faq:"FAQ",theme:"Basculer clair/sombre",snd:"Activer/couper le son",focus:"Aller au champ numéro",cmd:"Palette de commandes"}};
function t(k){var l=L[root.lang]||L.ar;return l[k]!=null?l[k]:L.ar[k]}
function say(m){if(typeof toast==="function")toast(m)}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}return null}

window.Spring=function(a){
  var k=a.k||260,c=a.c||22,x=a.from,v=0,to=a.to,last=performance.now(),id=0;
  function f(now){var dt=Math.min(.032,(now-last)/1000);last=now;
    v+=(-k*(x-to)-c*v)*dt;x+=v*dt;a.update(x);
    if(Math.abs(v)<.01&&Math.abs(x-to)<.002){a.update(to);id=0;a.done&&a.done();return}
    id=requestAnimationFrame(f)}
  a.update(x);id=requestAnimationFrame(f);
  return{to:function(n){to=n;if(!id){last=performance.now();id=requestAnimationFrame(f)}},stop:function(){cancelAnimationFrame(id);id=0}};
};

var Q=store("luna_q")||"auto";
function applyQ(q,save){Q=q;if(q==="auto"){var d=store("luna_q_auto");root.dataset.q=d||"high"}else root.dataset.q=q;
  if(save)store("luna_q",q);qBtns.forEach(function(b){b.classList.toggle("on",b.dataset.q===q)})}
var qBtns=[];
function buildQ(){var sh=$(".x-sheet"),pal=sh&&$(".x-pal",sh);if(!pal)return;
  var box=document.createElement("div");box.className="x-q";box.setAttribute("role","group");
  ["auto","high","bal","eco"].forEach(function(q){var b=document.createElement("button");b.type="button";b.dataset.q=q;
    b.onclick=function(){applyQ(q,true);say(t("q")+": "+b.textContent)};box.appendChild(b);qBtns.push(b)});
  pal.parentNode.insertBefore(box,pal);relabelQ()}
function relabelQ(){var m={auto:"qa",high:"qh",bal:"qb",eco:"qe"};qBtns.forEach(function(b){b.textContent=t(m[b.dataset.q])});
  qBtns.forEach(function(b){b.setAttribute("aria-label",t("q")+" "+b.textContent)})}
function measure(){if(RMq||store("luna_q_auto"))return;var n=0,t0=0;
  function f(now){if(document.hidden){return requestAnimationFrame(f)}
    if(!t0)t0=now;n++;
    if(now-t0<2000)return requestAnimationFrame(f);
    var fps=n*1000/(now-t0),r=fps<38?"eco":fps<52?"bal":"high";
    store("luna_q_auto",r);if(Q==="auto")root.dataset.q=r}
  setTimeout(function(){requestAnimationFrame(f)},2200)}
buildQ();applyQ(Q,false);measure();if(RMq&&Q==="auto")root.dataset.q="eco";

var HK="luna_hist",hist=$(".bot");
function getH(){try{return JSON.parse(store(HK)||"[]")}catch(e){return[]}}
function mask(n){n=String(n||"").replace(/\D/g,"");return n.length<7?"•••":"+"+n.slice(0,3)+"•••"+n.slice(-3)}
function fmt(ts){try{return new Date(ts).toLocaleString(root.lang,{dateStyle:"short",timeStyle:"short"})}catch(e){return""}}
var card=document.createElement("section");card.className="card hist rv in";
card.innerHTML='<h3></h3><ul aria-live="polite"></ul><button type="button" class="btn"></button>';
if(hist)hist.insertAdjacentElement("afterend",card);
var ul=$("ul",card);
function drawH(){$("h3",card).textContent=t("hist");$(".btn",card).textContent=t("clr");ul.replaceChildren();var a=getH();
  if(!a.length){var e=document.createElement("li");e.className="none";e.textContent=t("none");e.style.justifyContent="center";ul.appendChild(e);$(".btn",card).hidden=true;return}
  $(".btn",card).hidden=false;
  a.forEach(function(r){var li=document.createElement("li"),b=document.createElement("bdi"),s=document.createElement("small"),g=document.createElement("span");
    b.textContent=mask(r.n);s.textContent=fmt(r.t);g.className="tg "+r.r;g.textContent=t(r.r)||r.r;li.append(b,s,g);ul.appendChild(li)})}
function logH(n,r){var a=getH();a.unshift({n:String(n||"").replace(/\D/g,""),t:Date.now(),r:r});store(HK,JSON.stringify(a.slice(0,10)));drawH()}
$(".btn",card).onclick=function(){store(HK,null);drawH();say(t("cleared"))};
drawH();
var of=window.fetch;
window.fetch=function(u,o){var p=of.apply(this,arguments);
  if(String(u).indexOf("/api/pair")>-1){var num="";try{num=JSON.parse(o.body).phone}catch(e){}
    p.then(function(r){logH(num,r.ok?"ok":r.status===409?"dup":"fail")},function(){logH(num,"net")})}
  return p};
new MutationObserver(function(){root.lang!==card._l&&(card._l=root.lang,drawH(),relabelQ())}).observe(root,{attributes:true,attributeFilter:["lang"]});

var ov=document.createElement("div");ov.className="cmk";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
ov.innerHTML='<div class="pn"><input type="text" role="combobox" aria-expanded="true" aria-controls="cmkL" autocomplete="off"><ul id="cmkL" role="listbox"></ul></div>';
document.body.appendChild(ov);
var pn=$(".pn",ov),inp=$("input",ov),list=$("ul",ov),items=[],sel=0,prevF=null,sp=null;
function dockClick(i){return function(){var b=document.querySelectorAll(".x-dock .x-it")[i];b&&b.click()}}
function cmds(){return[
 [t("inst"),"2",dockClick(1)],[t("top"),"1",dockClick(0)],[t("demo"),"3",dockClick(2)],[t("feat"),"4",dockClick(3)],[t("dev"),"5",dockClick(4)],[t("faq"),"6",dockClick(5)],
 [t("focus"),"/",function(){var p=$("#phone");p&&p.focus()}],
 [t("theme"),"",function(){var b=$(".snd.mode");b&&b.click()}],
 [t("snd"),"",function(){var b=$("#snd");b&&b.click()}],
 ["العربية","AR",function(){var b=$('.lang [data-l=ar]');b&&b.click()}],["English","EN",function(){var b=$('.lang [data-l=en]');b&&b.click()}],["Français","FR",function(){var b=$('.lang [data-l=fr]');b&&b.click()}],
 [t("q")+": "+t("qh"),"",function(){applyQ("high",true)}],[t("q")+": "+t("qb"),"",function(){applyQ("bal",true)}],[t("q")+": "+t("qe"),"",function(){applyQ("eco",true)}],
 [t("clr"),"",function(){store(HK,null);drawH()}]]}
function render(){var q=inp.value.trim().toLowerCase();list.replaceChildren();
  items=cmds().filter(function(c){return!q||c[0].toLowerCase().indexOf(q)>-1});sel=0;
  if(!items.length){var e=document.createElement("div");e.className="em";e.textContent=t("nores");list.appendChild(e);return}
  items.forEach(function(c,i){var li=document.createElement("li"),s=document.createElement("span"),k=document.createElement("small");
    li.setAttribute("role","option");s.textContent=c[0];k.textContent=c[1];li.append(s,k);
    li.onpointermove=function(){mark(i)};li.onclick=function(){run(i)};list.appendChild(li)});mark(0)}
function mark(i){sel=i;[].forEach.call(list.children,function(li,k){li.setAttribute("aria-selected",k===i);if(k===i){inp.setAttribute("aria-activedescendant","");li.scrollIntoView({block:"nearest"})}})}
function run(i){var c=items[i];close();c&&setTimeout(c[2],120)}
function open(){prevF=document.activeElement;inp.placeholder=t("ph");inp.setAttribute("aria-label",t("cmd"));inp.value="";render();ov.classList.add("open");
  if(RMq)pn.style.opacity=1;else{sp&&sp.stop();sp=Spring({from:.92,to:1,k:320,c:24,update:function(s){pn.style.transform="scale("+s+")";pn.style.opacity=Math.min(1,(s-.92)*16)}})}
  setTimeout(function(){inp.focus()},30)}
function close(){ov.classList.remove("open");try{prevF&&prevF.focus()}catch(e){}}
inp.addEventListener("input",render);
ov.addEventListener("pointerdown",function(e){if(e.target===ov)close()});
document.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();ov.classList.contains("open")?close():open();return}
  if(!ov.classList.contains("open"))return;
  if(e.key==="Escape"){close()}
  else if(e.key==="ArrowDown"){e.preventDefault();items.length&&mark((sel+1)%items.length)}
  else if(e.key==="ArrowUp"){e.preventDefault();items.length&&mark((sel-1+items.length)%items.length)}
  else if(e.key==="Enter"){e.preventDefault();run(sel)}
  else if(e.key==="Tab"){e.preventDefault()}
});

if(/[?&]debug\b/.test(location.search)){
  var T=[
   ["parse strips leading zero",function(){return parse("212","0779546318").d==="779546318"}],
   ["parse splits pasted +212",function(){var s=parse("","+212779546318");return s.cc==="212"&&s.d==="779546318"&&s.moved}],
   ["parse accepts Arabic digits",function(){return parse("٢١٢","٧٧٩٥٤٦٣١٨").d==="779546318"}],
   ["EG 10 digits valid",function(){return parse("20","1012345678").valid}],
   ["MA 7 digits invalid",function(){return!parse("212","7795463").valid}],
   ["splitIntl 966",function(){return splitIntl("966501234567").cc==="966"}],
   ["mask hides middle",function(){return mask("212779546318")==="+212•••318"}]];
  var ok=0,R=window.__lunaSelfTest=window.__lunaSelfTest||[];T.forEach(function(x){var r=false;try{r=!!x[1]()}catch(e){}r&&ok++;R.push((r?"PASS ":"FAIL ")+x[0])});
  R.push("luna tests: "+ok+"/"+T.length)}
})();
