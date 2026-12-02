(function(){
"use strict";
var root=document.documentElement,$=function(i){return document.getElementById(i)};
var X={ar:{skip:"تخطَّ إلى التنصيب",short:function(n){return"الرقم قصير، يلزم "+n+" أرقام على الأقل"},long:function(n){return"الرقم طويل، الحد الأقصى "+n+" أرقام"},ok:function(n){return"الرقم يبدو صالحاً ("+n+" أرقام)"},unk:"سيتحقق النظام من الرقم عند التنصيب",exp:"انتهت المدة التقريبية للكود. اطلب كوداً جديداً إن رفضه واتساب.",again:"طلب كود جديد",list:"قائمة الدول"},
en:{skip:"Skip to install",short:function(n){return"Number too short, at least "+n+" digits needed"},long:function(n){return"Number too long, maximum "+n+" digits"},ok:function(n){return"Number looks valid ("+n+" digits)"},unk:"The system will verify the number on install",exp:"The approximate code time is over. Request a new code if WhatsApp rejects it.",again:"Request a new code",list:"Country list"},
fr:{skip:"Aller à l'installation",short:function(n){return"Numéro trop court, au moins "+n+" chiffres"},long:function(n){return"Numéro trop long, maximum "+n+" chiffres"},ok:function(n){return"Le numéro semble valide ("+n+" chiffres)"},unk:"Le système vérifiera le numéro à l'installation",exp:"Le délai approximatif du code est écoulé. Demandez-en un nouveau si WhatsApp le refuse.",again:"Demander un nouveau code",list:"Liste des pays"}};
function T(){return X[root.lang]||X.ar}
var sk=document.createElement("a");sk.className="skip";sk.href="#pair";document.body.insertBefore(sk,document.body.firstChild);
sk.addEventListener("click",function(){var p=$("phone");if(p)setTimeout(function(){p.focus()},50)});
var ph=document.querySelector(".demo .phone");if(ph){var r=document.createElement("div");r.className="pref";r.setAttribute("aria-hidden","true");ph.appendChild(r)}
var phone=$("phone"),cc=$("cc"),phBox=$("phBox"),vm=document.createElement("div");
if(phone&&cc&&typeof parse==="function"){
 vm.className="vmsg";vm.id="vmsg";vm.setAttribute("aria-live","polite");$("prev").parentNode.insertBefore(vm,$("prev"));phone.setAttribute("aria-describedby","vmsg");
 var vcheck=function(){var t=T();if(!phone.value.trim()){vm.textContent="";vm.className="vmsg";return}
  var s=parse(cc.value,phone.value),n=s.d.length;
  if(s.fail||!s.known){vm.textContent=t.unk;vm.className="vmsg";return}
  if(s.valid){vm.textContent=t.ok(n);vm.className="vmsg ok";phBox.classList.add("ok")}
  else if(n<s.r[0]){vm.textContent=t.short(s.r[0]);vm.className="vmsg bad"}
  else{vm.textContent=t.long(s.r[1]);vm.className="vmsg bad"}};
 phone.addEventListener("input",vcheck);cc.addEventListener("input",vcheck);
 new MutationObserver(vcheck).observe(root,{attributes:true,attributeFilter:["lang"]});
}
var go=$("go");if(go)new MutationObserver(function(){go.classList.toggle("busy",go.disabled)}).observe(go,{attributes:true,attributeFilter:["disabled"]});
var res=$("res");
if(res)new MutationObserver(function(){var rn=$("rn"),c=res.querySelector(".code");
 if(!rn||!c||c.querySelector(".exp")||rn.textContent.trim()!=="0")return;
 c.classList.add("expired");var d=document.createElement("div");d.className="exp";d.setAttribute("role","status");
 d.innerHTML="<span></span><button type=\"button\"></button>";d.firstChild.textContent=T().exp;var b=d.lastChild;b.textContent=T().again;
 b.onclick=function(){res.replaceChildren();var g=$("go");if(g)g.click()};c.appendChild(d)}).observe(res,{childList:true,subtree:true,characterData:true});
var tEl=$("toast");
if(tEl&&typeof window.toast==="function"){
 window.toast=function(m){var s=String(m),k=/تعذّر|تعذر|فشل|خطأ|انتظر|Cannot|Failed|échou|Impossible|Wait/i.test(s)?"err":/تم|نجح|success|copied|copié|done/i.test(s)?"ok":"";
  tEl.textContent=s;tEl.classList.remove("ok","err");if(k)tEl.classList.add(k);tEl.classList.add("show");tEl.setAttribute("role","status");
  clearTimeout(tEl._t);tEl._t=setTimeout(function(){tEl.classList.remove("show")},Math.min(5200,Math.max(2600,2000+s.length*35)));
  try{if(k==="err"&&navigator.vibrate)navigator.vibrate(12)}catch(e){}};
 tEl.addEventListener("click",function(){clearTimeout(tEl._t);tEl.classList.remove("show")});
}
document.addEventListener("keydown",function(e){var pop=e.target.closest&&e.target.closest(".x-pop");if(!pop)return;
 var ul=pop.querySelector("ul");if(!ul)return;ul.setAttribute("role","listbox");ul.setAttribute("aria-label",T().list);
 var vis=[].filter.call(ul.children,function(l){return!l.hidden});vis.forEach(function(l){l.tabIndex=-1;l.setAttribute("role","option")});
 var i=vis.indexOf(document.activeElement),k=e.key;
 if(k==="ArrowDown"){(vis[i+1]||vis[0])&&(vis[i+1]||vis[0]).focus();e.preventDefault()}
 else if(k==="ArrowUp"){if(i<=0){pop.querySelector("input").focus()}else vis[i-1].focus();e.preventDefault()}
 else if((k==="Enter"||k===" ")&&i>-1){vis[i].click();e.preventDefault()}
 else if(k==="Escape"){var b=pop.parentNode.querySelector(".x-pick");if(pop.classList.contains("open")&&b){b.click();b.focus()}}});
})();
