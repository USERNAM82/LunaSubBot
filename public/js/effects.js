(function(){
"use strict";
var root=document.documentElement,RMq=matchMedia("(prefers-reduced-motion:reduce)").matches;
var $=function(s,p){return(p||document).querySelector(s)};
var D={ar:{hc:"تباين عالٍ",fz:"تكبير الخط",inst:"تثبيت التطبيق",slow:"الخادم بطيء حالياً، قد يتأخر الكود",bad:"تعذّر الوصول للخادم"},
en:{hc:"High contrast",fz:"Larger text",inst:"Install app",slow:"The server is slow right now; the code may be delayed",bad:"Cannot reach the server"},
fr:{hc:"Contraste élevé",fz:"Texte plus grand",inst:"Installer l'app",slow:"Le serveur est lent, le code peut tarder",bad:"Serveur injoignable"}};
function t(k){return((D[root.lang]||D.ar)[k])}
function st(k,v){try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}return null}

(function(){
  var c=document.createElement("canvas");c.id="aur";c.setAttribute("aria-hidden","true");document.body.insertBefore(c,document.body.firstChild);
  if(root.dataset.tier!=="high"||innerWidth<900){c.remove();return}
  var gl=c.getContext("webgl",{alpha:true,antialias:false,powerPreference:"low-power"});
  if(!gl){c.remove();return}
  var vs="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var fs="precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;"+
  "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}"+
  "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}"+
  "float fbm(vec2 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n(p);p*=2.02;w*=.5;}return s;}"+
  "void main(){vec2 u=gl_FragCoord.xy/r;float y=u.y;float k=0.;vec3 col=vec3(0.);"+
  "for(int i=0;i<3;i++){float fi=float(i);float wv=fbm(vec2(u.x*2.2+fi*3.1+t*.05,t*.04+fi));"+
  "float band=smoothstep(.32,0.,abs(y-(.62+.1*fi-.28*wv)));float ray=.55+.45*fbm(vec2(u.x*9.+t*.08,fi*5.));"+
  "col+=mix(a,b,fi/2.)*band*ray*(.55-.12*fi);}"+
  "gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));}";
  function sh(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null}
  var v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);if(!v||!f){c.remove();return}
  var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){c.remove();return}
  gl.useProgram(pr);
  var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var lp=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  var U={r:gl.getUniformLocation(pr,"r"),t:gl.getUniformLocation(pr,"t"),a:gl.getUniformLocation(pr,"a"),b:gl.getUniformLocation(pr,"b")};
  function rgb(h,s,l){h/=360;var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;function k(x){x=(x+1)%1;return x<1/6?p+(q-p)*6*x:x<.5?q:x<2/3?p+(q-p)*(2/3-x)*6:p}return[k(h+1/3),k(h),k(h-1/3)]}
  function colors(){var h=parseFloat(getComputedStyle(root).getPropertyValue("--h"))||192;gl.uniform3fv(U.a,rgb(h,.7,.55));gl.uniform3fv(U.b,rgb(h+60,.65,.5))}
  var scale=innerWidth<780?.3:.45;
  function size(){c.width=Math.max(2,innerWidth*scale|0);c.height=Math.max(2,innerHeight*scale|0);gl.viewport(0,0,c.width,c.height);gl.uniform2f(U.r,c.width,c.height)}
  size();colors();addEventListener("resize",size);
  var last=0,t0=performance.now(),cc=0;
  function frame(now){requestAnimationFrame(frame);
    if(document.hidden||root.dataset.q==="eco"||now-last<33)return;last=now;
    if(++cc%60===0){colors();if(root.dataset.q==="bal"&&scale>.3){scale=.3;size()}}
    gl.uniform1f(U.t,(now-t0)/1000);gl.drawArrays(gl.TRIANGLES,0,3)}
  if(RMq){gl.uniform1f(U.t,12);gl.drawArrays(gl.TRIANGLES,0,3)}else requestAnimationFrame(frame);
})();

var res=document.getElementById("res");
if(res)new MutationObserver(function(){var w=$(".wait",res);if(w&&!$(".skel",w)){var s=document.createElement("div");s.className="skel";s.setAttribute("aria-hidden","true");s.innerHTML="<div></div><div></div><div></div>";w.appendChild(s)}}).observe(res,{childList:true});

(function(){
  var icon="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4f6ff"/><stop offset="1" stop-color="#9edbeb"/></linearGradient><mask id="m"><rect width="48" height="48" fill="#fff"/><circle cx="31" cy="19" r="13" fill="#000"/></mask></defs><rect width="48" height="48" rx="10" fill="#070c10"/><circle cx="22" cy="26" r="16" fill="url(#g)" mask="url(#m)"/></svg>');
  var man={name:"LUNA BOT",short_name:"LUNA",start_url:"./",display:"standalone",background_color:"#070c10",theme_color:"#070c10",icons:[{src:icon,sizes:"any",type:"image/svg+xml",purpose:"any"}]};
  var l=document.getElementById("pwa-man");l.href="data:application/manifest+json,"+encodeURIComponent(JSON.stringify(man));
  var ai=document.createElement("link");ai.rel="apple-touch-icon";ai.href=icon;document.head.appendChild(ai);
  var dp=null,b=document.createElement("button");b.type="button";b.className="pwa-b";b.hidden=true;
  addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;b.textContent=t("inst");b.hidden=false;var tl=$(".tools");tl&&tl.insertBefore(b,tl.firstChild)});
  b.onclick=function(){if(!dp)return;dp.prompt();dp.userChoice.finally(function(){dp=null;b.hidden=true})};
  addEventListener("appinstalled",function(){b.hidden=true});
})();

(function(){
  var net=$(".x-net"),of=window.fetch,hide=0,bad=0;
  function warn(k){if(!net||net.classList.contains("ok"))return;clearTimeout(hide);net.className="x-net show slow";net.textContent=t(k);hide=setTimeout(function(){net.classList.remove("show")},4500)}
  window.fetch=function(u){var s=String(u),p=of.apply(this,arguments);
    if(s.indexOf("/api/status")>-1){var t0=performance.now();
      p.then(function(r){var ms=performance.now()-t0;if(!r.ok)warn("bad");else if(ms>1500)warn("slow");else bad=0},function(){warn("bad")})}
    return p};
})();

(function(){
  var sh=$(".x-sheet"),pal=sh&&$(".x-pal",sh);if(!pal)return;
  var box=document.createElement("div");box.className="x-q";box.setAttribute("role","group");
  var hc=document.createElement("button"),fz=document.createElement("button");
  hc.type=fz.type="button";hc.setAttribute("aria-pressed","false");fz.setAttribute("aria-pressed","false");
  box.append(hc,fz);pal.parentNode.insertBefore(box,pal);
  function lab(){hc.textContent=t("hc");fz.textContent=t("fz")}
  function setHC(on,save){on?root.setAttribute("data-hc",""):root.removeAttribute("data-hc");hc.classList.toggle("on",on);hc.setAttribute("aria-pressed",on);save&&st("luna_hc",on?"1":null)}
  function setFZ(on,save){root.style.setProperty("--fz",on?"1.14":"1");fz.classList.toggle("on",on);fz.setAttribute("aria-pressed",on);save&&st("luna_fz",on?"1":null)}
  hc.onclick=function(){setHC(!root.hasAttribute("data-hc"),true)};
  fz.onclick=function(){setFZ(root.style.getPropertyValue("--fz")!=="1.14",true)};
  lab();setHC(st("luna_hc")==="1",false);setFZ(st("luna_fz")==="1",false);
  new MutationObserver(lab).observe(root,{attributes:true,attributeFilter:["lang"]});
  var lv=document.createElement("div");lv.setAttribute("aria-live","polite");lv.setAttribute("role","status");lv.style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)";document.body.appendChild(lv);
  var cap=document.getElementById("cap");cap&&new MutationObserver(function(){lv.textContent=cap.textContent}).observe(cap,{childList:true,characterData:true,subtree:true});
})();

if(document.startViewTransition&&!RMq){
  document.addEventListener("click",function(e){var el=e.target.closest(".lang button,.snd.mode");if(!el||el._vt)return;
    e.stopPropagation();e.preventDefault();el._vt=1;
    var v=document.startViewTransition(function(){el.click()});
    v.finished.then(function(){el._vt=0},function(){el._vt=0})},true);
}
})();
