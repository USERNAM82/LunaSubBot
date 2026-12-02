(function(){
"use strict";
var $=function(s,p){return(p||document).querySelector(s)};
var ph=$(".phone"),scr=$(".screen"),root=document.documentElement;
if(!ph||!scr)return;
var RMq=matchMedia("(prefers-reduced-motion:reduce)").matches,fine=matchMedia("(pointer:fine)").matches;
function eco(){return root.dataset.q==="eco"}
var T={ar:{link:"جاري الربط…",ok:"تم الربط"},en:{link:"Linking…",ok:"Linked"},fr:{link:"Liaison…",ok:"Lié"}};
function tx(k){return(T[root.lang]||T.ar)[k]}
[["l",62,22],["l",98,40],["l",146,40],["r",122,64]].forEach(function(b){var s=document.createElement("span");s.className="pb "+b[0];s.style.top=b[1]+"px";s.style.height=b[2]+"px";ph.appendChild(s)});
var isl=document.createElement("div");isl.className="isl";isl.innerHTML='<i></i><span class="ic"></span><b></b>';scr.appendChild(isl);
var ic=$(".ic",isl),lb=$("b",isl),it=0;
function island(k,ok,ms){clearTimeout(it);lb.textContent=tx(k);ic.className="ic"+(ok?" ok":"");isl.classList.add("x");it=setTimeout(function(){isl.classList.remove("x")},ms)}
function watch(el,fn){if(el)new MutationObserver(fn).observe(el,{attributes:true,attributeFilter:["class"]})}
var vd=document.getElementById("vd"),snack=document.getElementById("snack");
watch(vd,function(){vd.classList.contains("in")&&island("link",false,2400)});
watch(snack,function(){snack.classList.contains("show")&&island("ok",true,2300)});
var views=[].slice.call(scr.querySelectorAll(".vw"));
function target(v){return v.classList.contains("in")?0:v.classList.contains("back")?22:-100}
views.forEach(function(v){
  var cur=target(v),sp=null;v.style.transform="translateX("+cur+"%)";
  watch(v,function(){var to=target(v);if(to===cur&&!sp)return;
    if(sp)sp.stop();
    if(RMq||typeof Spring!=="function"){cur=to;v.style.transform="translateX("+to+"%)";return}
    sp=Spring({from:cur,to:to,k:260,c:25,update:function(x){cur=x;v.style.transform="translateX("+x+"%)"},done:function(){sp=null}})});
});
var kb=document.getElementById("kb");
if(kb)new MutationObserver(function(ms){ms.forEach(function(m){var k=m.target;
  if(!k.classList||!k.classList.contains("prs")||k.tagName!=="I"||!kb.contains(k)||k._b)return;
  k._b=1;setTimeout(function(){k._b=0},260);
  var r=k.getBoundingClientRect(),p=scr.getBoundingClientRect(),b=document.createElement("div");
  b.className="kbub";b.textContent=k.textContent;b.style.left=(r.left+r.width/2-p.left)+"px";b.style.top=(r.top-p.top-38)+"px";
  scr.appendChild(b);setTimeout(function(){b.remove()},300);
  try{if(typeof tone==="function")tone(1500+Math.random()*260,.04,.018)}catch(e){}
})}).observe(kb,{subtree:true,attributes:true,attributeFilter:["class"]});
var fng=document.getElementById("fng");
watch(fng,function(){if(!fng.classList.contains("dn")||!fng.classList.contains("vis"))return;
  var r=fng.getBoundingClientRect(),p=scr.getBoundingClientRect(),g=document.createElement("span");
  g.className="trg";g.style.left=(r.left+r.width/2-p.left)+"px";g.style.top=(r.top+r.height/2-p.top)+"px";scr.appendChild(g);setTimeout(function(){g.remove()},600)});
var gx=-.4,gy=-.5,tx0=-.4,ty0=-.5,run=0;
function loop(){gx+=(tx0-gx)*.12;gy+=(ty0-gy)*.12;ph.style.setProperty("--gx",gx.toFixed(3));ph.style.setProperty("--gy",gy.toFixed(3));
  run=Math.abs(tx0-gx)+Math.abs(ty0-gy)>.002?requestAnimationFrame(loop):0}
function aim(x,y){if(RMq||eco())return;tx0=Math.max(-1,Math.min(1,x));ty0=Math.max(-1,Math.min(1,y));if(!run)run=requestAnimationFrame(loop)}
if(fine)addEventListener("pointermove",function(e){var r=ph.getBoundingClientRect();aim((e.clientX-r.left-r.width/2)/innerWidth*3,(e.clientY-r.top-r.height/2)/innerHeight*3)},{passive:true});
function onTilt(e){if(e.gamma==null)return;aim(e.gamma/30,(e.beta-45)/30)}
function tilt(){addEventListener("deviceorientation",onTilt,{passive:true})}
if(!fine&&window.DeviceOrientationEvent){
  if(typeof DeviceOrientationEvent.requestPermission==="function"){
    var ask=function(){DeviceOrientationEvent.requestPermission().then(function(s){if(s==="granted")tilt()}).catch(function(){})};
    ph.addEventListener("pointerup",ask,{once:true})}
  else tilt();
}
})();
