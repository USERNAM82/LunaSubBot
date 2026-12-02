const API_PAIR='/api/pair',API_STATUS='/api/status',API_UNPAIR='/api/unpair',TTL=60,COOL=8;
const $=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ph=$('phone'),ccI=$('cc'),ccBox=$('ccBox'),phBox=$('phBox'),ccInfo=$('ccInfo'),prev=$('prev'),res=$('res'),go=$('go');
let timer=null,coolUntil=0,waiting=false,SND=true;
try{SND=localStorage.getItem('luna_snd')!=='0'}catch{}
$('snd').classList.toggle('mute',!SND);

function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2600)}
function copyText(t){if(navigator.clipboard&&isSecureContext)return navigator.clipboard.writeText(t);return new Promise((ok,no)=>{const e=document.createElement('textarea');e.value=t;e.style.cssText='position:fixed;opacity:0;left:-9999px';document.body.appendChild(e);e.select();let r=false;try{r=document.execCommand('copy')}catch{}e.remove();r?ok():no()})}
let AC;function tone(f=520,d=.5,v=.04){if(!SND)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,AC.currentTime);g.gain.exponentialRampToValueAtTime(v,AC.currentTime+.08);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch{}}
$('snd').onclick=function(){SND=!SND;this.classList.toggle('mute',!SND);try{localStorage.setItem('luna_snd',SND?'1':'0')}catch{}toast(SND?'تم تشغيل الأصوات الناعمة':'تم كتم الأصوات');tone(660)};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span'),z=Math.max(r.width,r.height);s.className='rip';s.style.cssText=`width:${z}px;height:${z}px;left:${e.clientX-r.left-z/2}px;top:${e.clientY-r.top-z/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),700)});

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll('.rv').forEach((e,i)=>{e.style.transitionDelay=Math.min(i*.08,.4)+'s';io.observe(e)});
let sc=0;addEventListener('scroll',()=>{if(sc)return;sc=requestAnimationFrame(()=>{sc=0;const m=document.documentElement.scrollHeight-innerHeight;$('prog').style.transform='scaleX('+(m>0?scrollY/m:0)+')';$('up').classList.toggle('show',scrollY>700)})},{passive:true});
$('up').onclick=()=>scrollTo({top:0,behavior:'smooth'});

const fine=matchMedia('(pointer:fine)').matches;let pm=0,pe=null;
document.addEventListener('pointermove',e=>{pe=e;if(pm)return;pm=requestAnimationFrame(()=>{pm=0;const c=pe.target.closest&&pe.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',pe.clientX-r.left+'px');c.style.setProperty('--my',pe.clientY-r.top+'px');
 if(fine&&!RM&&c.id==='pair'){const x=(pe.clientX-r.left)/r.width-.5,y=(pe.clientY-r.top)/r.height-.5;c.style.transform=`perspective(1100px) rotateY(${x*3}deg) rotateX(${-y*3}deg)`}})},{passive:true});
$('pair').addEventListener('pointerleave',()=>{$('pair').style.transform=''});

(function(){const c=$('dust'),x=c.getContext('2d');let W,H,P=[],last=0;
function rs(){W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:innerWidth<600?26:48},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.5,1.7),s:rnd(.08,.3),p:rnd(0,6)}))}rs();addEventListener('resize',rs);
function f(t){if(document.hidden||RM||document.documentElement.dataset.q!=='high'){setTimeout(()=>requestAnimationFrame(f),1500);return}requestAnimationFrame(f);if(t-last<33)return;last=t;x.clearRect(0,0,W,H);
 x.fillStyle='hsl(192 90% 88%)';
 for(const p of P){p.y-=p.s;if(p.y<-5){p.y=H+5;p.x=rnd(0,W)}x.globalAlpha=.15+.4*Math.abs(Math.sin(p.p+t/2600));x.beginPath();x.arc(p.x+Math.sin(t/4000+p.p)*8,p.y,p.r,0,6.3);x.fill()}x.globalAlpha=1}
requestAnimationFrame(f)})();

function stage(n){document.querySelectorAll('#stepper .sp').forEach((e,i)=>{e.classList.toggle('done',i<n);e.classList.toggle('act',i===n)})}
function say(t){const c=$('cap');c.style.opacity=0;setTimeout(()=>{c.textContent=t;c.style.opacity=1},200)}

const RK='luna_recent';
const getR=()=>{try{return JSON.parse(localStorage.getItem(RK)||'[]')}catch{return[]}};
function saveR(n){try{localStorage.setItem(RK,JSON.stringify([n,...getR().filter(x=>x!==n)].slice(0,3)))}catch{}drawR()}
function drawR(){const h=$('recent');h.replaceChildren();const a=getR();if(!a.length)return;const l=document.createElement('span');l.textContent='آخر أرقامك:';h.appendChild(l);a.forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent='+'+n.slice(0,3)+'•••'+n.slice(-4);b.onclick=()=>{ph.value='+'+n;ph.dispatchEvent(new Event('input'));ph.focus()};h.appendChild(b)})}
drawR();

const hs=(...c)=>{const w=20/c.length;return c.map((k,i)=>`<rect y="${i*w}" width="30" height="${w+.2}" fill="${k}"/>`).join('')};
const vs=(...c)=>{const w=30/c.length;return c.map((k,i)=>`<rect x="${i*w}" width="${w+.2}" height="20" fill="${k}"/>`).join('')};
const bgc=k=>`<rect width="30" height="20" fill="${k}"/>`;
const cir=(x,y,r,k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`;
const rct=(x,y,w,h,k)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${k}"/>`;
const tri=(p,k)=>`<path d="M${p}Z" fill="${k}"/>`;
const star=(cx,cy,R,k)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?R*.382:R;p+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(2)+' '+(cy+r*Math.sin(a)).toFixed(2)}return `<path d="${p}Z" fill="${k}"/>`};
const pent=(cx,cy,R,k)=>{let p='';[0,2,4,1,3].forEach((n,i)=>{const a=-Math.PI/2+n*2*Math.PI/5;p+=(i?'L':'M')+(cx+R*Math.cos(a)).toFixed(2)+' '+(cy+R*Math.sin(a)).toFixed(2)});return `<path d="${p}Z" fill="none" stroke="${k}" stroke-width="1.1"/>`};
const nordic=(b,c1,x,w,c2)=>bgc(b)+rct(x,0,w+(c2?3:0),20,c1)+rct(0,10-(w+(c2?3:0))/2,30,w+(c2?3:0),c1)+(c2?rct(x+1.5,0,w,20,c2)+rct(0,10-w/2,30,w,c2):'');
const bars=(k,y)=>rct(0,0,30,y,k)+rct(0,20-y,30,y,k);
const serr='M0 0H10L13 2L10 4L13 6L10 8L13 10L10 12L13 14L10 16L13 18L10 20H0Z';
let usS='';for(let i=0;i<13;i++)usS+=rct(0,i*20/13,30,20/13+.1,i%2?'#fff':'#b22234');
const FLAGS={
EG:hs('#ce1126','#fff','#000'),IQ:hs('#ce1126','#fff','#000'),YE:hs('#ce1126','#fff','#000'),
SY:hs('#ce1126','#fff','#000')+star(9,10,2.2,'#007a3d')+star(21,10,2.2,'#007a3d'),
MA:bgc('#c1272d')+pent(15,10.8,5,'#006233'),
SA:bgc('#006c35')+rct(8,6.4,14,1.6,'#fff')+rct(7,13.2,16,1.3,'#fff'),
AE:hs('#00732f','#fff','#000')+rct(0,0,7.5,20,'#f00'),
DZ:vs('#006233','#fff')+cir(15,10,5,'#d21034')+cir(16.6,10,4.1,'#fff')+star(17,10,2.2,'#d21034'),
TN:bgc('#e70013')+cir(15,10,6,'#fff')+cir(15.8,10,3.7,'#e70013')+cir(16.3,10,2.9,'#fff')+star(16.6,10,1.8,'#e70013'),
LY:bgc('#e70013')+rct(0,5,30,10,'#000')+rct(0,15,30,5,'#239e46')+cir(14.4,10,2.6,'#fff')+cir(15.2,10,2.1,'#000')+star(16.8,10,1.3,'#fff'),
JO:hs('#000','#fff','#007a3d')+tri('0 0L13 10L0 20','#ce1126'),
KW:hs('#007a3d','#fff','#ce1126')+tri('0 0L7.5 6.7V13.3L0 20','#000'),
PS:hs('#000','#fff','#009736')+tri('0 0L11 10L0 20','#ce1124'),
SD:hs('#d21034','#fff','#000')+tri('0 0L11 10L0 20','#007229'),
LB:bgc('#fff')+bars('#ed1c24',5)+tri('15 5.5L19 13.5H11','#00a651'),
QA:bgc('#187890')+`<path d="${serr}" fill="#fff"/>`,BH:bgc('#ce1126')+`<path d="${serr}" fill="#fff"/>`,
OM:hs('#fff','#db161b','#008000')+rct(0,0,8,20,'#db161b'),
SO:bgc('#4189dd')+star(15,10.4,5.4,'#fff'),DJ:hs('#6ab2e7','#12ad2b')+tri('0 0L13 10L0 20','#fff')+star(4.5,10,2,'#d7141a'),
MR:bgc('#006233')+bars('#d01c1f',2.6)+cir(15,9.6,4.5,'#ffd700')+cir(15,8.6,4.5,'#006233'),
SN:vs('#00853f','#fdef42','#e31b23')+star(15,10.5,3.2,'#00853f'),ML:vs('#14b53a','#fcd116','#ce1126'),GN:vs('#ce1126','#fcd116','#009460'),
NG:vs('#008751','#fff','#008751'),KE:hs('#000','#bb0000','#006600'),
FR:vs('#0055a4','#fff','#ef4135'),IT:vs('#009246','#fff','#ce2b37'),DE:hs('#000','#dd0000','#ffce00'),
ES:bgc('#aa151b')+rct(0,5,30,10,'#f1bf00'),PT:bgc('#f00')+rct(0,0,12,20,'#060')+cir(12,10,3.4,'#ffe000'),
NL:hs('#ae1c28','#fff','#21468b'),BE:vs('#000','#fdda24','#ef3340'),IE:vs('#169b62','#fff','#ff883e'),
RU:hs('#fff','#0039a6','#d52b1e'),UA:hs('#0057b7','#ffd700'),PL:hs('#fff','#0fb7e1'),RO:vs('#002b7f','#fcd116','#ce1126'),
AT:hs('#ed2939','#fff','#ed2939'),HU:hs('#cd2a3e','#fff','#436f4d'),ID:hs('#e70011','#fff'),
TR:bgc('#e30a17')+cir(11,10,5,'#fff')+cir(12.4,10,4,'#e30a17')+star(15.6,10,2.2,'#fff'),
IN:hs('#f93','#fff','#138808')+'<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".6"/>',
PK:bgc('#01411c')+rct(0,0,7.5,20,'#fff')+cir(18,10,5,'#fff')+cir(19.4,9.4,4.2,'#01411c')+star(21.6,8.4,1.8,'#fff'),
CN:bgc('#de2910')+star(6,5.6,3.3,'#ffde00'),VN:bgc('#da251d')+star(15,10.6,6,'#ff0'),
JP:bgc('#fff')+cir(15,10,6,'#0096bc'),KR:bgc('#fff')+'<path d="M9 10a6 6 0 0112 0z" fill="#cd2e3a"/><path d="M9 10a6 6 0 0012 0z" fill="#0047a0"/>',
BD:bgc('#006a4e')+cir(13.5,10,5.6,'#f42a41'),BR:bgc('#009c3b')+tri('15 2L28 10L15 18L2 10','#ffdf00')+cir(15,10,4.2,'#002776'),
MX:vs('#006847','#fff','#ce1126')+cir(15,10,2.2,'#8a5a2b'),AR:hs('#74acdf','#fff','#74acdf')+cir(15,10,2,'#f6b40e'),
US:usS+rct(0,0,13,10.8,'#3c3b6e'),
GB:bgc('#012169')+'<path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>',
SE:nordic('#006aa7','#fecc00',9,4),NO:nordic('#089abe','#fff',8,3,'#00205b'),DK:nordic('#c8102e','#fff',9,3),FI:nordic('#fff','#003580',8,4),
CH:bgc('#d52b1e')+rct(13,4,4,12,'#fff')+rct(9,8,12,4,'#fff'),CA:vs('#d80621','#fff','#d80621')+tri('15 4.5L18.2 10L15 15.5L11.8 10','#d80621')
};
const flagHTML=iso=>FLAGS[iso]?`<svg class="fg" viewBox="0 0 30 20" aria-hidden="true">${FLAGS[iso]}</svg>`:`<span class="fe">${flag(iso)}</span>`;
const DIAL={};'1:US;7:RU;20:EG;27:ZA;30:GR;31:NL;32:BE;33:FR;34:ES;39:IT;40:RO;41:CH;43:AT;44:GB;45:DK;46:SE;47:NO;48:PL;49:DE;52:MX;54:AR;55:BR;56:CL;57:CO;58:VE;60:MY;61:AU;62:ID;63:PH;64:NZ;65:SG;66:TH;81:JP;82:KR;84:VN;86:CN;90:TR;91:IN;92:PK;93:AF;94:LK;98:IR;211:SS;212:MA;213:DZ;216:TN;218:LY;220:GM;221:SN;222:MR;223:ML;224:GN;225:CI;226:BF;227:NE;228:TG;229:BJ;230:MU;231:LR;232:SL;233:GH;234:NG;235:TD;237:CM;238:CV;241:GA;243:CD;244:AO;249:SD;250:RW;251:ET;252:SO;253:DJ;254:KE;255:TZ;256:UG;258:MZ;260:ZM;261:MG;263:ZW;351:PT;352:LU;353:IE;354:IS;358:FI;359:BG;380:UA;961:LB;962:JO;963:SY;964:IQ;965:KW;966:SA;967:YE;968:OM;970:PS;971:AE;972:IL;973:BH;974:QA;976:MN;977:NP;992:TJ;993:TM;994:AZ;995:GE;996:KG;998:UZ'.split(';').forEach(s=>{const[c,i]=s.split(':');DIAL[c]=i});
const LEN={20:[10,10],212:[9,9],213:[8,9],216:[8,8],218:[9,10],249:[9,9],966:[9,9],971:[8,9],962:[8,9],964:[9,10],965:[7,8],974:[7,8],973:[8,8],968:[8,8],967:[9,9],961:[7,8],970:[9,9],963:[9,9],44:[10,10],33:[9,9],34:[9,9],90:[10,10],91:[10,10],55:[10,11],52:[10,10],1:[10,10]};
const toLatin=v=>String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const flag=i=>String.fromCodePoint(...[...i].map(c=>0x1F1E6+c.charCodeAt(0)-65));
let DN=null;try{DN=new Intl.DisplayNames(['ar'],{type:'region'})}catch{}
const rname=i=>{try{return(DN&&DN.of(i))||i}catch{return i}};
function splitIntl(d){for(let l=1;l<=3;l++)if(DIAL[d.slice(0,l)])return{cc:d.slice(0,l),rest:d.slice(l)};return null}
function parse(ccRaw,pRaw){let cc=toLatin(ccRaw).replace(/\D/g,'').replace(/^0+/,'');const raw=toLatin(pRaw).trim();let d=raw.replace(/\D/g,''),moved=false,fail=false;
 if(/^(\+|00)/.test(raw)){if(raw.startsWith('00'))d=d.slice(2);const p=splitIntl(d);if(p){cc=p.cc;d=p.rest;moved=true}else fail=true}
 const known=!!DIAL[cc];
 if(known&&!moved&&d.startsWith(cc)&&d.length>(LEN[cc]||[6,12])[1])d=d.slice(cc.length);
 if(known&&cc!=='39'&&d.startsWith('0'))d=d.slice(1);
 const r=LEN[cc]||[6,15-cc.length];
 const valid=known&&!fail&&d.length>=r[0]&&d.length<=r[1]&&cc.length+d.length<=15;
 return{cc,d,known,moved,fail,valid,r,partial:!known&&cc.length>0&&cc.length<3&&Object.keys(DIAL).some(k=>k.startsWith(cc))}}
function refresh(){const s=parse(ccI.value,ph.value);let t,bad=false;
 if(s.fail){t='لم نتعرّف على رمز الدولة في الرقم الملصوق، وسيتحقق النظام من الرقم عند التنصيب';bad=false}
 else if(!s.cc){t='اكتب رمز الاتصال الدولي، مثل 20 أو 212 أو 966'}
 else if(s.partial){t='الرمز غير مكتمل، تابع الكتابة';bad=true}
 else if(!s.known){t='لم نتعرّف على اسم الدولة، وسيتحقق النظام من الرقم عند التنصيب';bad=false}
 else t=flag(DIAL[s.cc])+' '+rname(DIAL[s.cc])+' (+'+s.cc+')';
 if(s.known&&!s.fail&&s.cc&&!s.partial){ccInfo.innerHTML=flagHTML(DIAL[s.cc])+'<span></span>';ccInfo.lastChild.textContent=rname(DIAL[s.cc])+' (+'+s.cc+')'}else ccInfo.textContent=t;ccInfo.classList.toggle('bad',bad);ccBox.classList.remove('bad');phBox.classList.remove('bad');ccBox.classList.toggle('ok',s.known&&!s.fail);phBox.classList.remove('ok');
 if(!ph.value.trim()){prev.textContent='';return}
 let p='الرقم الكامل: +'+s.cc+s.d;prev.textContent=p}
ccI.value='212';try{const c=localStorage.getItem('luna_cc');if(c&&DIAL[c])ccI.value=c}catch{}
function clearErr(){if(!waiting&&res.querySelector('.err')){res.replaceChildren();stage(0);say('اكتب رقمك للبدء')}}
ph.addEventListener('input',()=>{clearErr();const s=parse(ccI.value,ph.value);if(s.moved){ccI.value=s.cc;ph.value=s.d;say('تم تقسيم الرقم تلقائياً')}else{const r=toLatin(ph.value);ph.value=(/^\s*\+/.test(r)?'+':'')+r.replace(/\D/g,'');if(s.d&&$('cap').textContent!=='اضغط تنصيب للمتابعة')say('اضغط تنصيب للمتابعة')}refresh()});
ccI.addEventListener('input',()=>{clearErr();let d=toLatin(ccI.value).replace(/\D/g,'').replace(/^0+/,'');if(d.length>3){const p=splitIntl(d);if(p){d=p.cc;ph.value=p.rest}else d=d.slice(0,3)}ccI.value=d;refresh()});
ccI.addEventListener('change',()=>{try{if(DIAL[ccI.value])localStorage.setItem('luna_cc',ccI.value)}catch{}});
ph.addEventListener('keydown',e=>{if(e.key==='Enter')go.click()});refresh();

(function(){
const wrap=document.createElement('div');wrap.className='x-cl';ccInfo.parentNode.insertBefore(wrap,ccInfo);
const btn=document.createElement('button');btn.type='button';btn.className='x-pick';btn.textContent='اختيار الدولة من القائمة';
wrap.appendChild(btn);wrap.appendChild(ccInfo);
const pop=document.createElement('div');pop.className='x-pop';
pop.innerHTML='<input type="search" placeholder="ابحث باسم الدولة أو الرمز" aria-label="بحث عن دولة"><ul></ul>';wrap.appendChild(pop);
const q=pop.querySelector('input'),ul=pop.querySelector('ul');let built=false,rows=[];
function build(){if(built)return;built=true;
const list=Object.keys(DIAL).map(c=>({c,i:DIAL[c],n:rname(DIAL[c])})).sort((a,b)=>a.n.localeCompare(b.n,'ar'));
rows=list.map(o=>{const li=document.createElement('li');li.innerHTML=flagHTML(o.i)+'<span></span><small>+'+o.c+'</small>';li.children[1].textContent=o.n;li._k=(o.n+' '+o.c+' '+o.i).toLowerCase();
li.onclick=()=>{ccI.value=o.c;ccI.dispatchEvent(new Event('input'));ccI.dispatchEvent(new Event('change'));close();ph.focus()};ul.appendChild(li);return li})}
function open(){build();pop.classList.add('open');q.value='';filter();setTimeout(()=>q.focus(),60)}
function close(){pop.classList.remove('open')}
function filter(){const v=q.value.trim().toLowerCase();rows.forEach(r=>{r.hidden=!!v&&r._k.indexOf(v)<0})}
btn.onclick=()=>pop.classList.contains('open')?close():open();
q.addEventListener('input',filter);
document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();
async function fetchRetry(u,o,n=3){let d=600;for(let i=0;;i++){try{const r=await fetch(u,o);if(r.ok||i>=n)return r}catch(e){if(i>=n)throw e}await new Promise(r=>setTimeout(r,d));d*=2}}
(async()=>{const b=$('stBox'),t0=performance.now();try{const r=await fetchRetry(API_STATUS,{cache:'no-store'});const ms=Math.round(performance.now()-t0);if(!r.ok)throw 0;const d=await r.json();$('sP').innerHTML=ms+'<small>ms</small>';
 if(d.online===false){b.classList.add('off');$('stTxt').textContent='النظام متوقف حالياً';$('sS').textContent='متوقف'}
 else{$('stTxt').textContent=d.count!=null&&d.max?`النظام يعمل — ${d.count}/${d.max} بوت متصل`:'النظام يعمل';$('sS').textContent='يعمل';$('sS').classList.add('good')}
 if(d.count!=null){const el=$('sC'),s=performance.now(),to=d.count,f=t=>{const k=Math.min(1,(t-s)/1300);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);if(d.max){$('sM').textContent='/ '+d.max;$('sG').style.width=Math.min(100,d.count/d.max*100)+'%'}}}
catch{b.classList.add('off');$('stTxt').textContent='تعذّر الاتصال بالخادم';$('sS').textContent='غير متصل'}})();

function showError(title,msg,extra){endWait();clearInterval(timer);stage(0);say('اكتب رقمك للبدء');res.replaceChildren();const d=document.createElement('div');d.className='err';d.innerHTML='<b></b><span></span>';d.querySelector('b').textContent=title;d.querySelector('span').textContent=msg;res.appendChild(d);if(extra)d.appendChild(extra)}
const STG=['جار تجهيز الكود…','جار التواصل مع الخادم…','جار تأمين الجلسة…','لحظات ويصلك الكود…'];
const TIPS=['أبقِ واتساب مفتوحاً حتى يكتمل الربط.','لا تشارك كود الاقتران مع أي شخص.','التجهيز يستغرق بضع ثوانٍ فقط.','سيظهر الكود هنا لتنسخه بضغطة واحدة.'];
function showWait(){res.replaceChildren();const w=document.createElement('div');w.className='wait';w.innerHTML='<div class="orb"></div><div class="stage" id="stg">'+STG[0]+'</div><div class="bar"><i id="wb"></i></div><div class="tip" id="tip">'+TIPS[0]+'</div>';res.appendChild(w);
 let i=0,p=6;waiting=true;stage(1);say('جار تجهيز كود الاقتران…');
 const t=setInterval(()=>{if(!waiting){clearInterval(t);return}i++;const m=$('stg'),q=$('tip');if(m&&q){m.style.opacity=0;q.style.opacity=0;setTimeout(()=>{m.textContent=STG[i%4];q.textContent=TIPS[i%4];m.style.opacity=1;q.style.opacity=1},350)}p=Math.min(p+15,92);const b=$('wb');if(b)b.style.width=p+'%'},2400)}
function endWait(){waiting=false}
function showCode(code,number){endWait();clearInterval(timer);const clean=String(code??'').replace(/[^A-Za-z0-9]/g,'').toUpperCase();
 if(!clean){showError('تعذّر الحصول على الكود','لم يُرجع الخادم كود اقتران صالحاً. حاول مرة أخرى.');return}
 const shown=clean.length===8?clean.slice(0,4)+'-'+clean.slice(4):clean;res.replaceChildren();stage(2);say('أدخل الكود في واتساب لإتمام الربط');saveR(number);
 const c=document.createElement('div');c.className='code';
 c.innerHTML='<div style="color:#b7c6d4;font-size:12.5px"></div><div class="pc"></div><div class="ring"><svg viewBox="0 0 60 60"><circle class="rb" cx="30" cy="30" r="26"/><circle class="rf" id="rg" cx="30" cy="30" r="26"/></svg><b id="rn"></b></div><div id="tt" style="font-size:12px;color:#adbbc8;margin-bottom:12px"></div>';
 c.children[0].textContent='كود الاقتران للرقم +'+number;c.children[1].textContent=shown;c.querySelector('#rn').textContent=String(TTL);
 const cp=document.createElement('button');cp.className='btn';cp.textContent='نسخ كود الاقتران';cp.onclick=async()=>{try{await copyText(clean);cp.textContent='تم النسخ';toast('تم نسخ كود الاقتران');tone(880)}catch{toast('تعذّر النسخ تلقائياً؛ حدّد الكود وانسخه')}};c.appendChild(cp);
 const h=document.createElement('div');h.className='how';h.innerHTML='افتح واتساب ← <b>الأجهزة المرتبطة</b> ← <b>ربط جهاز</b> ← <b>الربط برقم الهاتف بدلاً من ذلك</b> ← أدخل الكود.';c.appendChild(h);res.appendChild(c);
 const n=document.createElement('div');n.className='nudge';n.innerHTML='<b>أنت على وشك الانتهاء</b><span>اربط الجهاز بالكود أعلاه ثم تابع بقية الصفحة.</span>';c.insertAdjacentElement('afterend',n);
 tone(880,.8);setTimeout(()=>tone(1175,.8,.03),240);
 let left=TTL;const tick=()=>{const l=Math.max(0,left);$('tt').textContent=l>0?'قد تنتهي صلاحية الكود خلال '+l+' ثانية':'انتهى العدّاد التقريبي. اطلب كوداً جديداً إن رفضه واتساب.';$('rn').textContent=l;$('rg').style.strokeDashoffset=163.4*(1-l/TTL);if(left--<=0)clearInterval(timer)};tick();timer=setInterval(tick,1000)}

function confirmUnpair(number){return new Promise(ok=>{const prevEl=document.activeElement,o=document.createElement('div');o.className='cfm';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML='<div class="box"><h3>هل أنت متأكد؟</h3><p>إلغاء التنصيب سيحذف جلسة الرقم <b dir="ltr" class="nn"></b> نهائياً، وسيتوقف البوت المرتبط به، وستحتاج إلى تنصيبه من جديد.</p><button type="button" class="btn yes">نعم، ألغِ التنصيب</button><button type="button" class="btn no">تراجع، أبقِ التنصيب</button></div>';
 o.querySelector('.nn').textContent='+'+number;document.body.appendChild(o);requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add('show')));
 let closed=false;const key=e=>{if(e.key==='Escape')close(false)};
 const close=v=>{if(closed)return;closed=true;document.removeEventListener('keydown',key);o.classList.remove('show');setTimeout(()=>{o.remove();try{prevEl&&prevEl.focus()}catch{}},400);ok(v)};
 document.addEventListener('keydown',key);o.addEventListener('pointerdown',e=>{if(e.target===o)close(false)});
 o.querySelector('.yes').onclick=()=>close(true);const no=o.querySelector('.no');no.onclick=()=>close(false);no.focus()})}
function alreadyView(msg,number){const b=document.createElement('button');b.className='btn';b.style.cssText='display:block;margin:14px auto 0;min-width:190px';b.textContent='إلغاء التنصيب';
 b.onclick=async()=>{if(b.disabled)return;if(await confirmUnpair(number))unpair(number,b)};
 showError('هذا الرقم منصّب بالفعل',msg.replace(/^[^\u0600-\u06FF]+/,''),b)}
async function unpair(number,btn){btn.disabled=true;btn.textContent='جاري الإلغاء…';
 try{const r=await fetch(API_UNPAIR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:number})});const d=await r.json().catch(()=>({}));if(!r.ok||d.success===false)throw new Error(d.error||'HTTP '+r.status)}
 catch(e){btn.disabled=false;btn.textContent='إلغاء التنصيب';const box=btn.closest('.err');if(box){let m=box.querySelector('.ue');if(!m){m=document.createElement('div');m.className='ue';m.style.cssText='margin-top:10px;font-weight:700';box.insertBefore(m,btn)}m.textContent='تعذّر إلغاء التنصيب: '+(e.message||'تحقق من الخادم')}toast('تعذّر الإلغاء، يمكنك المحاولة مرة أخرى');return}
 coolUntil=0;const v=$('formView');v.style.transition='opacity .7s,transform .7s';v.style.opacity=0;v.style.transform='translateY(-8px)';
 res.innerHTML='<div class="wait" style="text-align:center"><svg class="ok" viewBox="0 0 80 80"><circle cx="40" cy="40" r="32"/><path d="M26 41l10 10 20-22"/></svg><div style="color:#9df3be;font-weight:700">تم إلغاء التنصيب بنجاح، لنبدأ من جديد</div></div>';
 tone(784,.7);stage(0);say('بداية جديدة، اكتب رقمك للبدء');
 setTimeout(()=>{res.replaceChildren();ph.value='';refresh();v.style.opacity=1;v.style.transform='none';ph.focus()},2400)}

go.addEventListener('click',async()=>{const now=Date.now();if(now<coolUntil){toast('انتظر '+Math.ceil((coolUntil-now)/1000)+' ثوانٍ قبل المحاولة مجدداً');return}
 const s=parse(ccI.value,ph.value);
 if(!s.d){phBox.classList.remove('bad');void phBox.offsetWidth;phBox.classList.add('bad');ph.focus();showError('أدخل رقمك','اكتب رقم الواتساب ثم اضغط تنصيب.');return}
 const number=s.fail?s.d:s.cc+s.d;go.disabled=true;coolUntil=Date.now()+COOL*1000;showWait();
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),95000);
 try{const r=await fetch(API_PAIR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:number,private:($('privSel')||{}).value==='on'}),signal:ctl.signal});const d=await r.json().catch(()=>({}));endWait();
  if(r.ok&&d.code)showCode(d.code,number);
  else if(r.status===409&&/بالفعل|منصّب/.test(d.error||''))alreadyView(d.error,number);
  else showError('تعذّر إتمام الطلب',d.error||(r.status===404?'مسار /api/pair غير موجود على الخادم.':'فشل طلب كود الاقتران (HTTP '+r.status+').'))}
 catch(e){showError('تعذّر الاتصال',e.name==='AbortError'?'انتهت مهلة انتظار الخادم. تحقق من حالة البوت ثم حاول مجدداً.':'تحقق من الإنترنت ثم أعد المحاولة.')}
 finally{clearTimeout(to);go.disabled=false}});

document.querySelectorAll('.cp button').forEach(b=>b.addEventListener('click',async()=>{try{await copyText(b.dataset.c);b.classList.add('c');b.textContent='تم النسخ';tone(800,.3);setTimeout(()=>{b.classList.remove('c');b.textContent=b.dataset.l},1400)}catch{toast('تعذّر النسخ تلقائياً')}}));
