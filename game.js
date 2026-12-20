'use strict';
/* =====================================================================
   Súper Fil! · L'equip d'herois
   Joc original per a tauleta (nens de ~5 anys): salta, enfila't per les
   parets, balanceja't amb el fil de llum i atrapa els dolents.
   ===================================================================== */
const $=s=>document.querySelector(s);
const cv=$('#c'),cx=cv.getContext('2d');
const H=600,TAU=Math.PI*2,OL='#14183a',GRAV=2000,PX=300;
const FONT='"Baloo 2","Arial Rounded MT Bold","Avenir Next Rounded","Nunito","Trebuchet MS",sans-serif';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.random()*a.length|0];
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let W=1000,K=1;

/* ---------- Desat ---------- */
const S=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('sfil1')||'{}')}catch(e){}return Object.assign({snd:1,veu:1,stars:{},hero:0,caught:{}},s)})();
const store=()=>{try{localStorage.setItem('sfil1',JSON.stringify(S))}catch(e){}};

/* ---------- Herois (originals) ---------- */
const HEROES=[
 {n:'Pol',suit:'#21c27a',dark:'#138a55',acc:'#ffc83d',hair:'#6b3b1f',emb:'bolt',unlock:0},
 {n:'Nia',suit:'#9b5cff',dark:'#6a35c9',acc:'#ff7ab8',hair:'#2a1a2e',emb:'star',tails:1,unlock:5},
 {n:'Leo',suit:'#ff8a2a',dark:'#c75a10',acc:'#2b4bd6',hair:'#f2c14e',emb:'moon',unlock:10}];
const heroOK=i=>HEROES[i].unlock===0||!!S.stars[HEROES[i].unlock-1];

/* ---------- Dolents (originals) ---------- */
const VILLAINS=[
 {k:'prof',n:'Professor Embolic',line:'Ostres! Ja tornaré amb un invent més embolicat!',shot:'pot'},
 {k:'gel',n:'Senyora Gelatina',line:'Quin fàstic! M\u2019heu deixat ben enganxada!',shot:'gel'},
 {k:'robot',n:'Robot Rondinaire',line:'Bip bip! No m\u2019agrada perdre! Bip!',shot:'cargol'},
 {k:'bomb',n:'Rei de les Bombolles',line:'Les meves bombolles! Quina rebequeria!',shot:'bomb'}];

/* ---------- Barris i missions (4 x 5 = 20) ---------- */
const WORLDS=[
 {n:'La Ciutat',sky:['#5ec4ff','#d8f2ff'],far:'#9cc8e8',mid:'#6f9fd0',bld:['#ffb86b','#ff8f8f','#8fd18f','#f7d36b','#9fb4ff'],css:'linear-gradient(135deg,#55c8ff,#21c27a)'},
 {n:'El Port',sky:['#ff9e6b','#ffe3b8'],far:'#e8a98a',mid:'#c9786a',bld:['#5fb8c9','#e86a5a','#f2c14e','#8f9fd8','#7fcf9f'],sea:1,css:'linear-gradient(135deg,#ff8a2a,#ffc83d)'},
 {n:'El Parc d\u2019Atraccions',sky:['#a58cff','#ffd6f0'],far:'#c9a8f0',mid:'#a47fdc',bld:['#ff7ab8','#55c8ff','#ffc83d','#21c27a','#ff8a2a'],fair:1,css:'linear-gradient(135deg,#9b5cff,#ff7ab8)'},
 {n:'La Ciutat de Nit',sky:['#0e1440','#3b3a8f'],far:'#232a6a',mid:'#2b3480',bld:['#3a4aa0','#5a3f9a','#2f6a8f','#4a5aa8','#6a4a9a'],night:1,css:'linear-gradient(135deg,#1d2b5e,#9b5cff)'}];
const LAST=19;
const OBS={ac:[72,48],xem:[46,78],dip:[92,138]};

/* Construeix una missió: terrats, buits amb ganxo, parets per enfilar-se, obstacles, robotets, dolents */
function build(li){
 const wi=li/5|0,k=li%5,r=rng(li*911+3),boss=k===4,segs=[],items=[];
 const target=2600+li*120;let x=0,y=440,vilDone=false;
 const addSeg=(len,ny,type)=>{const s={x0:x,x1:x+len,y:ny,type,c:pick(WORLDS[wi].bld),win:r()*1e5|0};segs.push(s);x+=len;y=ny;return s};
 addSeg(760,440,'start');
 let n=0;
 while(x<target){n++;
  const opts=['gap','gap','drop','step'];if(li>=1)opts.push('wall','wall');if(li>=6)opts.push('gap');
  let t=pick(opts);if(t==='wall'&&y<400)t='drop';if(t==='drop'&&y>440)t='wall';if(t==='step'&&y<330)t='drop';
  let ny=y;if(t==='wall')ny=y-(120+(r()*45|0));else if(t==='drop')ny=Math.min(500,y+90+(r()*60|0));else if(t==='step')ny=y-(40+(r()*25|0));else ny=Math.max(300,Math.min(480,y+((r()*120|0)-60)));
  if(t==='gap'){const gw=220+(r()*90|0)+Math.min(80,li*6);const hx=x+gw/2,hy=Math.min(y,ny)-230;x+=gw;items.push({t:'hook',x:hx,y:hy})}
  const vilHere=(k===2||k===3)&&!vilDone&&x>target*.45;
  const len=vilHere?1000:620+(r()*360|0),s=addSeg(len,ny,t);
  if(vilHere){vilDone=true;items.push({t:'vil',v:wi,x:s.x0+680,y:s.y,hp:2,max:2,mid:1});for(let j=0;j<3;j++)items.push({t:'star',x:s.x0+160+j*60,y:s.y-62});continue}
  /* contingut del terrat */
  const m=150;let cx0=s.x0+m;
  const nOb=Math.min(3,(r()*(1.4+li*.12))|0);
  for(let i=0;i<nOb&&cx0<s.x1-m-120;i++){const kinds=li<2?['ac']:li<5?['ac','xem']:['ac','xem','dip'];const kk=pick(kinds),d=OBS[kk];const ox=cx0+60+(r()*120|0);
   if(ox+d[0]>s.x1-m)break;items.push({t:'ob',k:kk,x:ox,w:d[0],h:d[1],y:s.y});
   for(let j=0;j<3;j++){const a=(j+1)/4;items.push({t:'star',x:ox+d[0]/2+(a-.5)*(d[0]+220),y:s.y-60-Math.sin(a*Math.PI)*(d[1]+70)})}cx0=ox+d[0]+260}
  if(cx0<s.x1-m-80&&r()<.9)for(let j=0;j<3;j++)items.push({t:'star',x:cx0+40+j*60,y:s.y-62});
  if(t==='wall')for(let j=0;j<3;j++)items.push({t:'star',x:s.x0+80+j*60,y:s.y-62});
  if(li>=1&&r()<.55&&s.x1-s.x0>700){items.push({t:'bot',x:s.x1-m-40,y:s.y,x0:s.x0+m,x1:s.x1-m,dir:-1})}
 }
 /* final: base de l'equip o combat amb el cap dels dolents */
 const last=addSeg(boss?1400:900,Math.min(440,Math.max(360,y)),'end');
 if(boss)items.push({t:'vil',v:wi,x:last.x0+900,y:last.y,hp:5,max:5,boss:1});
 items.sort((a,b)=>a.x-b.x);
 return{segs,items,len:last.x1-140,boss,wi,totS:items.filter(i=>i.t==='star').length}}

/* =====================================================================
   SO, MÚSICA I VEU
   ===================================================================== */
let AC=null,master=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function tone(f,d,type,vol,delay,f2){if(!AC||!S.snd)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
 if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.15,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
let NB=null;function noise(d,vol,f){if(!AC||!S.snd)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=NB;fl.type='bandpass';fl.frequency.value=f||1500;g.gain.setValueAtTime(vol||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(master);s.start(t);s.stop(t+d)}
const SFX={
 tap:()=>tone(760,.07,'sine',.1),
 jump:()=>tone(380,.18,'square',.07,0,760),
 fil:()=>{tone(1400,.18,'sawtooth',.05,0,500);noise(.15,.18,3000)},
 swing:()=>tone(300,.6,'sine',.1,0,900),
 climb:n=>tone(500+n*120,.1,'triangle',.12),
 star:n=>{const f=880*Math.pow(2,(n%8)/12);tone(f,.12,'triangle',.11);tone(f*1.5,.15,'sine',.06,.05)},
 bump:()=>{tone(200,.25,'square',.07,0,90);noise(.1,.2,600)},
 wrap:()=>{[0,5,9].forEach((n,i)=>tone(660*Math.pow(2,n/12),.12,'triangle',.12,i*.06));noise(.2,.15,4000)},
 hit:()=>{tone(300,.2,'square',.08,0,150);noise(.12,.25,1200)},
 boing:()=>tone(180,.35,'sine',.16,0,700),
 win:()=>[0,4,7,12,7,12,16,19].forEach((n,i)=>tone(523*Math.pow(2,n/12),.22,'square',.06,i*.1))};
const MEL=[0,null,7,null,5,7,null,12,10,null,7,null,5,3,5,null,0,null,7,null,5,7,null,12,15,null,12,10,7,null,5,null];
let musT=0,musI=0;
function music(){if(!AC||!S.snd||AC.state!=='running')return;const now=AC.currentTime;if(musT<now)musT=now+.05;const root=[294,330,349,262][G?G.wi:0];
 while(musT<now+.35){const n=MEL[musI%MEL.length];if(n!==null)noteAt(root*Math.pow(2,n/12),musT,.18,'square',.018);if(musI%4===0)noteAt(root/2*(musI%16<8?1:1.335),musT,.25,'triangle',.05);if(musI%4===2)noteAt(root*2,musT,.04,'square',.01);musT+=.16;musI++}}
function noteAt(f,t,d,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
let voices=[];const hasTTS='speechSynthesis'in window;
function loadV(){try{voices=speechSynthesis.getVoices()||[]}catch(e){}}
if(hasTTS){loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}}
function say(t){if(!S.veu)return;if(window.VEU)VEU.say(t)}

/* =====================================================================
   DIBUIX: utilitats
   ===================================================================== */
const toRGB=c=>{if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}return c.match(/[\d.]+/g).slice(0,3).map(Number)};
const mix=(a,b,t)=>{const A=toRGB(a),B=toRGB(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()+')'};
const rgba=(c,a)=>'rgba('+toRGB(c).join()+','+a+')';
function lin(g,x0,y0,x1,y1,st){const l=g.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>l.addColorStop(i/(st.length-1),s));return l}
function rad(g,x,y,r0,r1,st){const l=g.createRadialGradient(x,y,r0,x,y,r1);st.forEach((s,i)=>l.addColorStop(i/(st.length-1),s));return l}
function fs(g,fill,w){g.fillStyle=fill;g.fill();g.strokeStyle=OL;g.lineWidth=w||3;g.stroke()}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function starP(g,x,y,r,rot){g.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function txt(s,x,y,size,col,lw){cx.font='800 '+size+'px '+FONT;cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=lw||size*.28;cx.strokeStyle=OL;cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}
function emblem(g,k,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();
 if(k==='bolt'){g.moveTo(-3,-10);g.lineTo(6,-10);g.lineTo(1,-2);g.lineTo(7,-2);g.lineTo(-5,11);g.lineTo(-1,1);g.lineTo(-7,1);g.closePath()}
 else if(k==='star')starP(g,0,0,10,0);else{g.arc(0,0,9,.6,TAU-.6);g.arc(4,0,7,TAU-.9,.9,true);g.closePath()}
 fs(g,col,2);g.restore()}

/* =====================================================================
   HEROIS
   ===================================================================== */
function limb(g,x,y,a,len,wd,col,hand){g.save();g.translate(x,y);g.rotate(a);rr(g,-wd/2,0,wd,len,wd/2);fs(g,col,3);if(hand){g.beginPath();g.arc(0,len,wd*.62,0,TAU);fs(g,hand,3)}g.restore()}
function drawHero(g,x,y,o){
 const h=HEROES[o.who],t=o.t||0,air=o.air,run=o.run&&!air,sw=run?Math.sin(t*13):0,bob=run?Math.abs(Math.sin(t*13))*4:Math.sin(t*3)*1.4;
 g.save();g.translate(x,y);g.scale(o.s||1,o.s||1);if(o.flip)g.scale(-1,1);g.lineJoin='round';g.lineCap='round';
 if(o.rot){g.translate(0,-56);g.rotate(o.rot);g.translate(0,56)}g.translate(0,-bob);
 const glove=h.acc,boot=h.dark;
 if(o.climb){/* d'esquena enfilant-se */const c=Math.sin(o.climb*Math.PI*2);
  limb(g,-8,-34,.25+c*.3,32,13,h.dark);limb(g,8,-34,-.25-c*.3,32,13,h.dark);
  rr(g,-17,-76,34,46,15);fs(g,lin(g,-17,-76,17,-30,[mix(h.suit,'#ffffff',.25),h.suit,h.dark]),3);
  limb(g,-13,-68,Math.PI-.3+c*.35,30,11,h.suit,glove);limb(g,13,-68,Math.PI+.3-c*.35,30,11,h.suit,glove);
  g.beginPath();g.arc(0,-96,24,0,TAU);fs(g,h.hair,3);if(h.tails){g.beginPath();g.arc(-24,-96,9,0,TAU);g.arc(24,-96,9,0,TAU);fs(g,h.hair,3)}
  g.restore();return}
 /* cames */
 let la=air?-.8:sw*.85,lb=air?.6:-sw*.85;if(o.stand){la=-.12;lb=.12}if(o.swing){la=.35;lb=.05}
 limb(g,-6,-34,la,32,13,h.dark);limb(g,7,-34,lb,32,13,mix(h.dark,'#ffffff',.1));
 g.save();g.translate(-6,-34);g.rotate(la);rr(g,-8,26,16,10,4);fs(g,boot,2.5);g.restore();g.save();g.translate(7,-34);g.rotate(lb);rr(g,-8,26,16,10,4);fs(g,boot,2.5);g.restore();
 /* braç del darrere */
 let ab=air?-2.4:-sw*.9;if(o.stand)ab=-.2;if(o.happy)ab=-2.9;if(o.swing)ab=-2.9;
 limb(g,-11,-64,ab,28,11,h.dark,glove);
 /* cos */
 rr(g,-17,-76,34,46,15);fs(g,lin(g,-17,-76,17,-30,[mix(h.suit,'#ffffff',.25),h.suit,h.dark]),3);
 rr(g,-17,-46,34,8,3);fs(g,h.acc,2);emblem(g,h.emb,1,-62,1,h.acc);
 /* braç del davant: llança el fil */
 let a=air?-2.2:sw*.9;if(o.stand)a=.2;if(o.happy)a=-2.9;if(o.shoot)a=o.shootA!==undefined?o.shootA:-1.55;if(o.swing)a=Math.PI-.15;
 limb(g,12,-64,a,28,12,h.suit,glove);
 /* cap */
 if(h.tails){for(const s of [-1,1]){g.beginPath();g.ellipse(s*24,-98,9,13,s*.5,0,TAU);fs(g,h.hair,3)}}
 g.beginPath();g.arc(2,-96,24,0,TAU);fs(g,rad(g,-6,-106,3,30,['#ffe6d2','#ffd2b4']),3);
 g.beginPath();g.moveTo(-22,-98);g.quadraticCurveTo(-22,-124,4,-122);g.quadraticCurveTo(28,-122,26,-100);g.quadraticCurveTo(18,-112,8,-108);g.quadraticCurveTo(-2,-116,-10,-106);g.quadraticCurveTo(-16,-104,-22,-98);g.closePath();fs(g,h.hair,3);
 /* antifaç */
 g.beginPath();g.moveTo(-20,-98);g.quadraticCurveTo(-18,-86,-6,-87);g.quadraticCurveTo(2,-92,8,-87);g.quadraticCurveTo(22,-86,26,-98);g.quadraticCurveTo(4,-104,-20,-98);g.closePath();fs(g,h.dark,2.5);
 g.beginPath();g.moveTo(-26,-96);g.lineTo(-36,-102+Math.sin(t*10)*3);g.lineTo(-34,-92+Math.sin(t*10)*3);g.closePath();fs(g,h.dark,2.5);
 for(const ex of [-6,14]){g.save();g.translate(ex,-94);if(o.happy){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,2,4.5,Math.PI+.3,TAU-.3);g.stroke()}
  else if(o.dizzy){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();for(let q=0;q<9;q+=.3)g.lineTo(Math.cos(q+t*10)*q*.6,Math.sin(q+t*10)*q*.6);g.stroke()}
  else{g.beginPath();g.ellipse(0,0,5.2,5.8,0,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(1.4,.4,2.8,0,TAU);g.fillStyle=OL;g.fill()}g.restore()}
 g.strokeStyle=OL;g.lineWidth=2.5;g.beginPath();g.arc(5,-80,o.happy?6:4,.15,Math.PI-.15);g.stroke();
 g.fillStyle='rgba(255,120,130,.45)';g.beginPath();g.arc(-12,-82,3.6,0,TAU);g.arc(22,-82,3.6,0,TAU);g.fill();
 g.restore()}

/* =====================================================================
   DOLENTS I ROBOTETS
   ===================================================================== */
function drawVillain(g,x,y,v,o){const t=o.t||0,sc=o.s||1;g.save();g.translate(x,y);g.scale(sc,sc);g.lineJoin='round';g.lineCap='round';
 if(o.wrap){g.translate(0,-80);const wob=Math.sin(t*4)*.05;g.rotate(wob);g.beginPath();g.ellipse(0,0,46,84,0,0,TAU);fs(g,lin(g,-46,0,46,0,['#fffbe6','#ffe9a8','#f5d36b']),3.5);
  g.strokeStyle='rgba(200,150,30,.7)';g.lineWidth=3;for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(0,i*20,46-Math.abs(i)*5,8,0,0,Math.PI);g.stroke()}
  g.beginPath();g.arc(0,-56,20,0,TAU);fs(g,v.k==='gel'?'#7fe08f':v.k==='robot'?'#b8c2d8':v.k==='bomb'?'#8fd8ff':'#ffd9c2',3);
  for(const ex of [-7,7]){g.strokeStyle=OL;g.lineWidth=2.5;g.beginPath();g.moveTo(ex-4,-60);g.lineTo(ex+4,-54);g.moveTo(ex+4,-60);g.lineTo(ex-4,-54);g.stroke()}
  g.restore();return}
 const hurt=o.hurt>0,shake=hurt?Math.sin(t*60)*4:0;g.translate(shake,0);
 if(v.k==='prof'){/* inventor despistat */
  limb(g,-14,-56,0,40,16,'#6a4fb6');limb(g,14,-56,0,40,16,'#6a4fb6');
  g.beginPath();g.moveTo(-36,-56);g.lineTo(-30,-130);g.quadraticCurveTo(0,-140,30,-130);g.lineTo(36,-56);g.closePath();fs(g,'#ffffff',3.5);
  g.beginPath();g.ellipse(0,-92,26,30,0,0,TAU);fs(g,'#8fd18f',3);
  limb(g,-30,-124,.4+Math.sin(t*3)*.2,40,13,'#ffffff','#ffd9c2');
  g.save();g.translate(30,-124);g.rotate(-1.2+Math.sin(t*4)*.25);rr(g,-6,0,13,40,6);fs(g,'#ffffff',3);g.translate(0,44);rr(g,-9,-6,18,26,6);fs(g,'#7fe08f',3);g.beginPath();g.arc(0,-10,5,0,TAU);fs(g,'#c48cf5',2);g.restore();
  g.beginPath();g.arc(0,-160,30,0,TAU);fs(g,'#ffd9c2',3.5);
  for(let i=0;i<9;i++){const a=-Math.PI*.95+i*Math.PI*.24;g.beginPath();g.arc(Math.cos(a)*30,-160+Math.sin(a)*30,12,0,TAU);fs(g,'#e8e8f0',2.5)}
  for(const ex of [-11,11]){g.beginPath();g.arc(ex,-160,11,0,TAU);fs(g,'#bfe9ff',3.5);g.beginPath();g.arc(ex+2,-159,4,0,TAU);g.fillStyle=OL;g.fill()}
  g.strokeStyle=OL;g.lineWidth=3;g.beginPath();g.arc(0,-142,8,.2,Math.PI-.2,hurt);g.stroke()}
 else if(v.k==='gel'){/* gelatina verda */
  const sq=1+Math.sin(t*5)*.06;g.save();g.scale(1/sq,sq);g.beginPath();g.moveTo(-60,0);g.bezierCurveTo(-64,-90,-40,-170,0,-170);g.bezierCurveTo(40,-170,64,-90,60,0);g.closePath();
  g.fillStyle=lin(g,0,-170,0,0,['rgba(160,255,150,.95)','rgba(70,200,90,.95)']);g.fill();g.strokeStyle=OL;g.lineWidth=3.5;g.stroke();
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-24,-130,10,20,-.4,0,TAU);g.fill();
  for(let i=0;i<4;i++){g.beginPath();g.arc(-30+i*20,-40+((i*13)%20),4,0,TAU);g.fillStyle='rgba(40,140,60,.5)';g.fill()}
  for(const ex of [-18,18]){g.beginPath();g.ellipse(ex,-110,10,13,0,0,TAU);fs(g,'#fff',3);g.beginPath();g.arc(ex+2,-108,5,0,TAU);g.fillStyle=OL;g.fill()}
  g.strokeStyle=OL;g.lineWidth=3;g.beginPath();g.moveTo(-28,-128);g.lineTo(-10,-122);g.moveTo(28,-128);g.lineTo(10,-122);g.stroke();
  g.beginPath();g.arc(0,-82,14,hurt?Math.PI+.2:.2,hurt?TAU-.2:Math.PI-.2);g.stroke();
  g.beginPath();g.moveTo(-14,-168);g.lineTo(-24,-184);g.lineTo(-2,-176);g.lineTo(0,-190);g.lineTo(6,-176);g.lineTo(26,-184);g.lineTo(14,-168);g.closePath();fs(g,'#ff7ab8',3);g.restore()}
 else if(v.k==='robot'){/* robot rondinaire */
  rr(g,-50,-30,100,30,14);fs(g,'#5a6080',3.5);for(let i=0;i<5;i++){g.beginPath();g.arc(-38+i*19,-15,7,0,TAU);fs(g,'#8a90b0',2.5)}
  rr(g,-44,-120,88,92,14);fs(g,lin(g,-44,0,44,0,['#e3e8f5','#b8c2d8','#8a96b4']),3.5);rr(g,-22,-92,44,30,6);fs(g,'#ff8a2a',3);
  for(let i=0;i<3;i++){g.beginPath();g.arc(-12+i*12,-77,4,0,TAU);g.fillStyle=['#ffc83d','#21c27a','#55c8ff'][i];g.fill()}
  limb(g,-48,-110,.3+Math.sin(t*3)*.2,44,14,'#8a96b4','#5a6080');limb(g,48,-110,-.6+Math.sin(t*3+1)*.3,44,14,'#8a96b4','#5a6080');
  rr(g,-36,-180,72,58,14);fs(g,lin(g,-36,0,36,0,['#eef2fb','#c4cde0']),3.5);rr(g,-28,-166,56,22,10);fs(g,'#2a2f50',3);
  for(const ex of [-12,12]){g.beginPath();g.arc(ex,-155,6,0,TAU);g.fillStyle=hurt?'#ffc83d':'#ff4b3e';g.fill()}
  g.strokeStyle=OL;g.lineWidth=4;g.beginPath();g.moveTo(-24,-172);g.lineTo(-4,-164);g.moveTo(24,-172);g.lineTo(4,-164);g.stroke();
  g.beginPath();g.moveTo(0,-180);g.lineTo(0,-200);g.stroke();g.beginPath();g.arc(0,-204,7,0,TAU);fs(g,Math.sin(t*8)>0?'#ff4b3e':'#ffc83d',2.5)}
 else{/* rei de les bombolles */
  g.beginPath();g.ellipse(0,-80,56,62,0,0,TAU);fs(g,lin(g,0,-140,0,-20,['#8fd8ff','#4a9ae0']),3.5);
  limb(g,-20,-28,0,26,15,'#2b4bd6');limb(g,20,-28,0,26,15,'#2b4bd6');
  g.beginPath();g.arc(0,-150,34,0,TAU);fs(g,'#ffd9c2',3.5);g.beginPath();g.arc(0,-150,46,0,TAU);g.fillStyle='rgba(200,240,255,.3)';g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.stroke();
  g.beginPath();g.moveTo(-22,-180);g.lineTo(-28,-206);g.lineTo(-12,-192);g.lineTo(0,-214);g.lineTo(12,-192);g.lineTo(28,-206);g.lineTo(22,-180);g.closePath();fs(g,'#ffc83d',3);
  for(const ex of [-12,12]){g.beginPath();g.arc(ex,-154,6,0,TAU);g.fillStyle=OL;g.fill();g.beginPath();g.arc(ex+2,-156,2,0,TAU);g.fillStyle='#fff';g.fill()}
  g.strokeStyle=OL;g.lineWidth=3;g.beginPath();g.arc(0,-136,9,hurt?Math.PI+.3:.3,hurt?TAU-.3:Math.PI-.3);g.stroke();
  g.save();g.translate(-50,-100);g.rotate(-.5+Math.sin(t*3)*.2);rr(g,-4,-50,8,56,4);fs(g,'#ff7ab8',2.5);g.beginPath();g.arc(0,-58,13,0,TAU);g.strokeStyle=OL;g.lineWidth=4;g.stroke();g.restore()}
 g.restore()}
function drawBot(g,x,y,b,t){g.save();g.translate(x,y);if(b.wrap){g.beginPath();g.ellipse(0,-26,24,28,0,0,TAU);fs(g,lin(g,-24,0,24,0,['#fffbe6','#f5d36b']),3);g.strokeStyle='rgba(200,150,30,.7)';g.lineWidth=2.5;for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(0,-26+i*12,22,5,0,0,Math.PI);g.stroke()}g.restore();return}
 const bob=Math.abs(Math.sin(t*10))*3;g.translate(0,-bob);
 g.beginPath();g.arc(-10,-6,7,0,TAU);g.arc(10,-6,7,0,TAU);fs(g,'#5a6080',2.5);
 g.beginPath();g.arc(0,-30,24,0,TAU);fs(g,lin(g,-24,-54,24,-6,['#eef2fb','#b8c2d8','#8a96b4']),3);
 rr(g,-16,-40,32,16,8);fs(g,'#2a2f50',2.5);g.beginPath();g.arc(b.dir<0?-6:6,-32,4,0,TAU);g.fillStyle='#ff4b3e';g.fill();
 g.strokeStyle=OL;g.lineWidth=3;g.beginPath();g.moveTo(0,-54);g.lineTo(0,-66);g.stroke();g.beginPath();g.arc(0,-68,5,0,TAU);fs(g,Math.sin(t*9)>0?'#ff4b3e':'#ffc83d',2);g.restore()}

/* =====================================================================
   CIUTAT: fons, edificis, obstacles
   ===================================================================== */
let layers=null,layersW=-1,starSpr=null;
function mkLayer(draw){const LK=Math.min(K,1.6),c=document.createElement('canvas');c.width=Math.ceil(1800*LK);c.height=Math.ceil(H*LK);const g=c.getContext('2d');g.scale(LK,LK);draw(g);return c}
function mkLayers(wi){const w=WORLDS[wi];layersW=wi;
 const sky=(g,col,base,hmin,hmax,seed,lit)=>{const r=rng(seed);let x=0;while(x<1800){const bw=60+r()*90,bh=hmin+r()*(hmax-hmin);g.fillStyle=col;g.fillRect(x,base-bh,bw,H);
  if(r()<.3){g.fillRect(x+bw/2-3,base-bh-30,6,30)}
  for(let yy=base-bh+14;yy<base-20;yy+=22)for(let xx=x+10;xx<x+bw-12;xx+=18){if(r()<.55){g.fillStyle=lit?(r()<.6?'rgba(255,230,140,.85)':'rgba(255,255,255,.15)'):'rgba(255,255,255,.22)';g.fillRect(xx,yy,9,12)}}g.fillStyle=col;x+=bw+r()*12}};
 return[mkLayer(g=>{if(w.sea){g.fillStyle='#4aa8d8';g.fillRect(0,420,1800,200)}
   sky(g,mix(w.far,w.sky[1],.35),430,120,260,wi*7+1,w.night);
   if(w.fair){/* sínia */g.save();g.translate(1300,250);g.strokeStyle=mix(w.mid,'#ffffff',.3);g.lineWidth=6;g.beginPath();g.arc(0,0,130,0,TAU);g.stroke();for(let i=0;i<12;i++){const a=i*TAU/12;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*130,Math.sin(a)*130);g.stroke();g.fillStyle=['#ff7ab8','#ffc83d','#55c8ff'][i%3];g.beginPath();g.arc(Math.cos(a)*130,Math.sin(a)*130+12,14,0,TAU);g.fill()}g.restore()}
   if(w.sea){g.strokeStyle=mix(w.mid,'#000000',.1);g.lineWidth=10;g.beginPath();g.moveTo(400,430);g.lineTo(400,200);g.lineTo(600,200);g.lineTo(560,240);g.stroke()}}),
  mkLayer(g=>sky(g,mix(w.mid,w.sky[1],.12),470,160,320,wi*7+5,w.night))]}
function mkStar(){const s=Math.ceil(70*K),c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.scale(s/70,s/70);
 g.fillStyle=rad(g,35,35,4,35,['rgba(255,230,120,.7)','rgba(255,230,120,0)']);g.fillRect(0,0,70,70);g.lineJoin='round';starP(g,35,36,19,0);fs(g,lin(g,0,16,0,56,['#fff6b0','#ffc83d','#ff9a00']),3);
 g.beginPath();g.ellipse(30,29,4,3,-.6,0,TAU);g.fillStyle='#fff';g.fill();return c}
const SKY=Array.from({length:70},(_,i)=>{const r=rng(i*13+1);return{x:r(),y:r()*.5,s:.6+r()*1.8,ph:r()*9}});
function drawBG(cam,wi,t){const w=WORLDS[wi];cx.fillStyle=lin(cx,0,0,0,H,w.sky);cx.fillRect(0,0,W,H);
 if(w.night)for(const s of SKY){cx.globalAlpha=.5+.5*Math.sin(t*2+s.ph);cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x*W,s.y*H,s.s,0,TAU);cx.fill()}cx.globalAlpha=1;
 const sx=W*.82,sy=95;cx.fillStyle=rad(cx,sx,sy,8,150,[w.night?'#f4f6ff':'#fffbe0','rgba(255,240,190,.3)','rgba(255,255,255,0)']);cx.fillRect(sx-150,sy-150,300,300);cx.beginPath();cx.arc(sx,sy,w.night?32:40,0,TAU);cx.fillStyle=w.night?'#f4f6ff':'#fff3a8';cx.fill();
 const par=[.1,.3];layers.forEach((l,i)=>{const o=-((cam*par[i])%1800+1800)%1800;for(let x=o;x<W;x+=1800)cx.drawImage(l,x,0,1801,H)});
 cx.fillStyle=rgba(w.sky[1],.25);cx.fillRect(0,H-90,W,90)}
function drawBuilding(s,cam,wi){const x=s.x0-cam,w=s.x1-s.x0,col=s.c;if(x>W+20||x+w<-20)return;const r=rng(s.win);
 cx.fillStyle=lin(cx,x,0,x+w,0,[mix(col,'#ffffff',.18),col,mix(col,OL,.25)]);cx.fillRect(x,s.y,w,H-s.y+10);cx.strokeStyle=OL;cx.lineWidth=4;cx.strokeRect(x,s.y,w,H-s.y+20);
 const night=WORLDS[wi].night;for(let yy=s.y+40;yy<H;yy+=56)for(let xx=x+26;xx<x+w-50;xx+=64){const on=night?r()<.65:r()<.15;rr(cx,xx,yy,34,38,5);cx.fillStyle=on?'#ffe48a':'#bfe6ff';cx.fill();cx.strokeStyle=rgba(OL,.6);cx.lineWidth=2.5;cx.stroke();
  cx.fillStyle='rgba(255,255,255,.5)';cx.fillRect(xx+5,yy+5,7,14)}
 rr(cx,x-8,s.y-14,w+16,18,5);fs(cx,mix(col,'#ffffff',.35),3.5);
 if(s.type==='end'){/* base de l'equip */}
}
function dOb(o,cam,t){const x=o.x-cam,y=o.y;
 if(o.k==='ac'){rr(cx,x,y-o.h,o.w,o.h,8);fs(cx,lin(cx,0,y-o.h,0,y,['#eef2fb','#b8c2d8']),3);cx.beginPath();cx.arc(x+o.w*.35,y-o.h/2,15,0,TAU);fs(cx,'#8a96b4',2.5);
  cx.save();cx.translate(x+o.w*.35,y-o.h/2);cx.rotate(t*12);cx.strokeStyle=OL;cx.lineWidth=3;for(let i=0;i<3;i++){cx.rotate(TAU/3);cx.beginPath();cx.moveTo(0,0);cx.lineTo(12,0);cx.stroke()}cx.restore();
  for(let i=0;i<3;i++){cx.fillStyle=OL;cx.fillRect(x+o.w*.62,y-o.h+12+i*10,o.w*.28,4)}}
 else if(o.k==='xem'){rr(cx,x,y-o.h,o.w,o.h,4);fs(cx,lin(cx,x,0,x+o.w,0,['#e07a5f','#b8553e']),3);for(let i=1;i<5;i++){cx.strokeStyle='rgba(60,20,10,.4)';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y-o.h+i*16);cx.lineTo(x+o.w,y-o.h+i*16);cx.stroke()}
  rr(cx,x-6,y-o.h-10,o.w+12,14,4);fs(cx,'#8a3f2e',3);for(let i=0;i<3;i++){cx.fillStyle='rgba(220,220,230,'+(.5-i*.12)+')';cx.beginPath();cx.arc(x+o.w/2+Math.sin(t*2+i)*8,y-o.h-24-i*18-((t*20)%18),10+i*4,0,TAU);cx.fill()}}
 else{/* dipòsit d'aigua gran */for(const lx of [x+10,x+o.w-16]){cx.fillStyle='#5a6080';cx.fillRect(lx,y-48,6,48)}
  rr(cx,x,y-o.h,o.w,o.h-44,22);fs(cx,lin(cx,x,0,x+o.w,0,['#9fd8ff','#4a9ae0','#2f6aa8']),3.5);cx.strokeStyle='rgba(20,24,58,.4)';cx.lineWidth=3;for(let i=1;i<4;i++){cx.beginPath();cx.moveTo(x+4,y-o.h+i*24);cx.lineTo(x+o.w-4,y-o.h+i*24);cx.stroke()}
  cx.beginPath();cx.moveTo(x-4,y-o.h+8);cx.lineTo(x+o.w/2,y-o.h-26);cx.lineTo(x+o.w+4,y-o.h+8);cx.closePath();fs(cx,'#ff6b57',3.5)}}
function dHook(it,cam,t,active){const x=it.x-cam,y=it.y;if(x<-60||x>W+60)return;
 cx.strokeStyle=rgba(OL,.5);cx.lineWidth=3;cx.setLineDash([6,8]);cx.beginPath();cx.moveTo(x,y-14);cx.lineTo(x,-10);cx.stroke();cx.setLineDash([]);
 const p=active?1+Math.sin(t*8)*.15:1;if(active){cx.fillStyle=rad(cx,x,y,6,60,['rgba(255,220,100,.8)','rgba(255,220,100,0)']);cx.fillRect(x-60,y-60,120,120)}
 cx.beginPath();cx.arc(x,y,16*p,0,TAU);cx.lineWidth=9;cx.strokeStyle=OL;cx.stroke();cx.lineWidth=5;cx.strokeStyle='#ffc83d';cx.stroke()}
function dBase(x,y,t,hero){/* base de l'equip al final */
 rr(cx,x,y-150,220,150,10);fs(cx,lin(cx,0,y-150,0,y,['#fffaf0','#e0e6f5']),3.5);rr(cx,x+80,y-90,60,90,12);fs(cx,'#2b4bd6',3);
 cx.beginPath();cx.arc(x+110,y-170,46,Math.PI,TAU);cx.closePath();fs(cx,lin(cx,0,y-216,0,y-150,['#bfe9ff','#55c8ff']),3.5);
 cx.strokeStyle=OL;cx.lineWidth=4;cx.beginPath();cx.moveTo(x+110,y-216);cx.lineTo(x+110,y-280);cx.stroke();
 cx.beginPath();cx.moveTo(x+110,y-280);for(let k=0;k<=6;k++)cx.lineTo(x+110+k*12,y-276+Math.sin(t*6+k)*4+k);for(let k=6;k>=0;k--)cx.lineTo(x+110+k*12,y-248+Math.sin(t*6+k)*4+k);cx.closePath();fs(cx,HEROES[hero].suit,3);
 emblem(cx,HEROES[hero].emb,x+146,y-262,1.1,HEROES[hero].acc);
 for(let i=0;i<4;i++){const lx=x+20+i*54;cx.beginPath();cx.arc(lx,y-150,6,0,TAU);cx.fillStyle=Math.sin(t*6+i)>0?'#ffc83d':'#ff7ab8';cx.fill()}}
function dShot(s,cam,t){const x=s.x-cam,y=s.y;cx.save();cx.translate(x,y);
 if(s.k==='gel'){cx.beginPath();cx.ellipse(0,0,18,14+Math.sin(t*12)*2,0,0,TAU);fs(cx,'rgba(110,220,110,.95)',3)}
 else if(s.k==='cargol'){cx.rotate(t*10);cx.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12,r=i%2?12:18;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();fs(cx,'#b8c2d8',3);cx.beginPath();cx.arc(0,0,6,0,TAU);fs(cx,'#5a6080',2)}
 else if(s.k==='bomb'){cx.beginPath();cx.arc(0,0,20,0,TAU);cx.fillStyle='rgba(180,230,255,.45)';cx.fill();cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke();cx.beginPath();cx.arc(-7,-7,5,0,TAU);cx.fillStyle='#fff';cx.fill()}
 else{cx.rotate(t*8);rr(cx,-10,-16,20,30,6);fs(cx,'#7fe08f',3);cx.beginPath();cx.arc(0,-18,6,0,TAU);fs(cx,'#c48cf5',2)}
 cx.restore()}

/* ---------- Partícules ---------- */
let parts=[];
function spawn(n,x,y,o){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(o.sp||120)*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s-(o.up||0),g:o.g===undefined?500:o.g,l:o.l||.7,m:o.l||.7,c:Array.isArray(o.c)?o.c[i%o.c.length]:o.c,s:o.s||5,k:o.k||'c',r:Math.random()*6})}}
function drawParts(cam,dt){parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.r+=dt*8;cx.globalAlpha=Math.min(1,p.l/p.m*1.5);cx.fillStyle=p.c;
 if(p.k==='s'){starP(cx,p.x-cam,p.y,p.s,p.r);cx.fill()}else if(p.k==='q'){cx.save();cx.translate(p.x-cam,p.y);cx.rotate(p.r);cx.fillRect(-p.s,-p.s*.5,p.s*2,p.s);cx.restore()}else{cx.beginPath();cx.arc(p.x-cam,p.y,p.s*(.4+p.l/p.m*.6),0,TAU);cx.fill()}}cx.globalAlpha=1}

/* =====================================================================
   JOC
   ===================================================================== */
let G=null,state='menu',T=0,hold=false;
function begin(li){const b=build(li);
 G={li,wi:b.wi,segs:b.segs,items:b.items,len:b.len,boss:b.boss,totS:b.totS,x:120,y:b.segs[0].y,vx:0,vy:0,ground:true,st:'run',t:0,stars:0,bumps:0,caught:0,
  inv:0,stun:0,flip:false,spin:0,spinDur:.8,swing:null,climb:null,fight:null,shots:[],thread:null,cool:0,tip:null,said:{},paused:false,endT:0,tutor:li===0?2:0};
 parts=[];state='play';show(null);$('#pb').classList.add('on');$('#ctl').classList.add('on');musI=0;
 say(li===0?'Som-hi, equip! Toca la fletxa per saltar i el botó groc per llançar el fil!':b.boss?'Alerta! El '+VILLAINS[b.wi].n+' està fent de les seves!':'Missió '+(li+1)+'. '+WORLDS[b.wi].n+'!')}
const segAt=x=>{for(const s of G.segs)if(x>=s.x0-1&&x<=s.x1+1)return s;return null};
const segIdx=s=>G.segs.indexOf(s);
function speed(){return 230+G.li*4}
function tip(s,d,v){G.tip={s,t:d||3};if(v)say(s)}
function nextOb(range){const s=segAt(G.x);if(!s)return null;for(const it of G.items){if(it.t!=='ob')continue;if(it.x+it.w<G.x-10||it.y!==s.y||it.x>s.x1)continue;if(it.x-G.x>range)return null;return it}return null}
function startFlip(d){G.flip=true;G.spin=0;G.spinDur=d}
function jump(){if(!G||G.paused||state!=='play'||G.stun>0)return;
 if(G.st==='wall'){fil();return}
 if(!(G.st==='run'||G.st==='edge'||G.st==='fight')||!G.ground)return;
 if(G.st==='edge'){fil();return}
 const ob=G.st==='run'?nextOb(430):null;
 if(ob){const oc=ob.x+ob.w/2,D=Math.max(2*(oc-G.x),ob.w+240),ap=ob.h+80,Tt=Math.max(Math.sqrt(8*ap/GRAV),D/650,.7);G.vx=D/Tt;G.vy=-GRAV*Tt/2;if(ob.h>100){startFlip(Tt*.9);SFX.boing()}else SFX.jump()}
 else{G.vx=G.st==='fight'?0:speed();G.vy=-780;SFX.jump()}
 G.ground=false;if(G.tutor>0)G.tutor--;spawn(6,G.x,G.y,{c:'#fff',sp:70,g:200,l:.4,s:4})}
function handPos(){return[G.x+18,G.y-82]}
function fil(){if(!G||G.paused||state!=='play'||G.stun>0||G.cool>0)return;
 if(G.st==='edge'){/* balanceig */const s=segAt(G.x),i=segIdx(s),n=G.segs[i+1],hk=G.items.find(it=>it.t==='hook'&&it.x>s.x1&&it.x<n.x0);
  const cx0=G.x,cy0=G.y-55,ex=n.x0+90,ey=n.y-55,a0=Math.atan2(cy0-hk.y,cx0-hk.x),a1=Math.atan2(ey-hk.y,ex-hk.x),r0=Math.hypot(cx0-hk.x,cy0-hk.y),r1=Math.hypot(ex-hk.x,ey-hk.y);
  G.swing={hk,a0,a1,r0,r1,p:0,dur:1.05};G.st='swing';G.ground=false;SFX.fil();setTimeout(SFX.swing,120);G.tip=null;return}
 if(G.st==='wall'){const c=G.climb;c.step++;c.ty=c.y0-(c.y0-c.top)*Math.min(1,c.step/3);SFX.climb(c.step);G.cool=.12;spawn(5,G.x+20,G.y-60,{c:['#fff','#ffc83d'],sp:80,g:100,l:.4,s:4,k:'s'});G.tip=null;return}
 G.cool=.28;SFX.fil();
 /* objectiu: dolent o robotet a prop */
 let tgt=null;if(G.st==='fight')tgt=G.fight;else for(const it of G.items){if((it.t==='bot'||it.t==='vil')&&!it.wrap&&it.x>G.x-40&&it.x-G.x<480&&Math.abs(it.y-G.y)<160){tgt=it;break}}
 const[hx,hy]=handPos();
 if(tgt){const ty=tgt.t==='vil'?tgt.y-(tgt.boss?140:110):tgt.y-30;G.thread={x0:hx,y0:hy,x1:tgt.x,y1:ty,t:.3,hit:tgt};
  if(tgt.t==='bot'){tgt.wrap=1;G.caught++;SFX.wrap();spawn(14,tgt.x,ty,{c:['#ffe48a','#fff'],sp:160,g:200,l:.6,s:5,k:'s'});G.items.push({t:'star',x:tgt.x,y:tgt.y-70,free:1});G.totS++;G.items.sort((a,b)=>a.x-b.x)}
  else{tgt.hp--;tgt.hurt=.4;SFX.hit();spawn(12,tgt.x,ty,{c:['#ffe48a','#fff'],sp:180,g:200,l:.5,s:5,k:'s'});
   if(tgt.hp<=0){tgt.wrap=1;SFX.wrap();G.caught++;const v=VILLAINS[tgt.v];setTimeout(()=>say(v.line),300);S.caught[tgt.v]=(S.caught[tgt.v]||0)+1;store();
    spawn(40,tgt.x,tgt.y-120,{c:['#ffe48a','#fff','#ff7ab8','#55c8ff'],sp:300,g:300,l:1.1,s:6,k:'q'});G.shots=[];setTimeout(()=>{if(G&&G.st==='fight'){G.st='run';G.fight=null}},1400)}}}
 else G.thread={x0:hx,y0:hy,x1:hx+300,y1:hy-120,t:.25}}
function hurt(){G.vx=-240;G.vy=-420;G.ground=false;G.flip=false;G.inv=1.4;G.stun=.55;G.bumps++;SFX.bump();if(!G.said.hurt){G.said.hurt=1;tip('Ups! Torna-ho a provar!',2,1)}}
function update(dt){
 G.t+=dt;if(G.inv>0)G.inv-=dt;if(G.stun>0)G.stun-=dt;if(G.cool>0)G.cool-=dt;if(G.tip&&(G.tip.t-=dt)<=0)G.tip=null;if(G.thread&&(G.thread.t-=dt)<=0)G.thread=null;
 for(const it of G.items){if(it.hurt>0)it.hurt-=dt;if(it.t==='bot'&&!it.wrap){it.x+=it.dir*45*dt;if(it.x<it.x0||it.x>it.x1)it.dir*=-1}}
 const sp=speed();
 if(G.st==='swing'){const s=G.swing;s.p=Math.min(1,s.p+dt/s.dur);const e=s.p<.5?2*s.p*s.p:1-Math.pow(-2*s.p+2,2)/2,a=s.a0+(s.a1-s.a0)*e,r=s.r0+(s.r1-s.r0)*e;
  G.x=s.hk.x+Math.cos(a)*r;G.y=s.hk.y+Math.sin(a)*r+55;if(Math.random()<.5)spawn(1,G.x-10,G.y-50,{c:['#ffe48a','#fff'],sp:20,g:0,l:.5,s:4,k:'s'});
  if(s.p>=1){G.st='run';G.vx=sp;G.vy=-260;G.swing=null;G.ground=false}}
 else if(G.st==='wall'){const c=G.climb;if(G.y>c.ty)G.y=Math.max(c.ty,G.y-520*dt);c.anim+=dt*(G.y>c.ty+1?3:0);
  if(c.step>=3&&G.y<=c.top+1){G.st='run';G.climb=null;G.vy=-420;G.vx=sp*.9;G.ground=false;G.x+=6;SFX.jump()}
  else if(!G.tip&&c.step===0)tip('Toca el botó groc per enfilar-te!',2.5,!G.said.wall&&(G.said.wall=1))}
 else if(G.st==='edge'){if(!G.tip)tip('Toca el botó groc per llançar el fil!',2.5,!G.said.edge&&(G.said.edge=1))}
 else if(G.st==='run'||G.st==='fight'){
  let sl=1;if(G.tutor>0&&G.ground&&nextOb(330)){sl=.3;if(!G.tip)tip('Toca la fletxa per saltar!',1.5)}const d=dt*sl;
  const s0=segAt(G.x);
  if(!G.ground){G.vy+=GRAV*d;G.y+=G.vy*d}
  if(G.st==='fight')G.vx=G.ground?0:G.vx*.9;else if(G.ground)G.vx+=(sp-G.vx)*Math.min(1,d*(G.stun>0?3:7));
  let nx=G.x+G.vx*d;
  /* no caure als buits ni travessar parets */
  const cur=segAt(G.x)||s0;if(cur){const i=segIdx(cur),n=G.segs[i+1];
   if(n&&nx>cur.x1-24){if(n.type==='gap'||(n.y<cur.y-70&&G.y>n.y+4)){nx=Math.min(nx,cur.x1-24);if(G.ground){G.vx=0;if(n.type==='gap')G.st='edge';else{G.st='wall';G.climb={y0:G.y,top:n.y,ty:G.y,step:0,anim:0};G.x=cur.x1-24}}}
    else if(n.y<cur.y&&G.ground){G.vy=-Math.sqrt(2*GRAV*(cur.y-n.y+50));G.ground=false;SFX.jump()}}}
  G.x=nx;
  const sg=segAt(G.x),gy=sg?sg.y:1e9;
  if(G.ground&&sg&&G.y<gy-2){G.ground=false;G.vy=0}
  if(G.ground&&!sg){G.ground=false}
  if(!G.ground&&G.vy>=0&&sg&&G.y>=gy){G.y=gy;G.vy=0;G.ground=true;if(G.flip)spawn(10,G.x,G.y,{c:['#fff','#ffe48a'],sp:120,g:300,l:.5,s:5,k:'s'});G.flip=false;G.spin=0;if(G.vx<0)G.vx=0}
  if(G.ground&&sg)G.y=gy;
  if(G.y>H+200){const s=G.segs.find(s=>s.x1>G.x-400)||G.segs[0];G.x=Math.max(s.x0+60,G.x-200);G.y=s.y;G.ground=true;G.vy=0;hurt()}
  if(G.flip)G.spin=Math.min(TAU,G.spin+d*TAU/G.spinDur);
  /* contactes */
  for(const it of G.items){if(it.x>G.x+600)break;if(it.x<G.x-600)continue;
   if(it.t==='star'){if(!it.got&&Math.abs(it.x-G.x)<44&&Math.abs(it.y-(G.y-60))<62){it.got=1;G.stars++;SFX.star(G.stars);spawn(8,it.x,it.y,{c:['#fff3a0','#fff'],sp:130,g:0,l:.5,s:5,k:'s'})}}
   else if(it.t==='ob'){if(G.inv<=0&&G.x+16>it.x+6&&G.x-16<it.x+it.w-6&&G.y>it.y-it.h+12&&Math.abs(G.y-it.y)<it.h+40){spawn(10,G.x+16,G.y-50,{c:['#fff','#ffe48a'],sp:150,g:300,l:.5,s:5,k:'s'});hurt()}}
   else if(it.t==='bot'&&!it.wrap){if(Math.abs(it.x-G.x)<36&&Math.abs(it.y-G.y)<50){if(G.vy>0&&G.y<it.y-20){it.wrap=1;G.caught++;G.vy=-700;SFX.wrap();spawn(12,it.x,it.y-30,{c:['#ffe48a','#fff'],sp:150,g:200,l:.5,s:5,k:'s'})}else if(G.inv<=0)hurt()}
    else if(!it.warned&&it.x-G.x<420&&it.x>G.x&&Math.abs(it.y-G.y)<40){it.warned=1;if(!G.said.bot){G.said.bot=1;tip('Un robotet! Llança-li el fil!',2.5,1)}}}
   else if(it.t==='vil'&&!it.wrap&&G.st==='run'&&it.x-G.x<480&&it.x>G.x&&Math.abs(it.y-G.y)<60&&G.ground){G.st='fight';G.fight=it;it.cd=1.2;const v=VILLAINS[it.v];
    say(it.boss?'És el '+v.n+'! Llança-li el fil '+(it.hp)+' vegades i salta les seves trampes!':'Mira, el '+v.n+'! Atrapa\u2019l amb el fil!')}}
  /* combat */
  if(G.st==='fight'&&G.fight&&!G.fight.wrap){const f=G.fight;f.cd-=dt;if(f.cd<=0){f.cd=f.boss?Math.max(1.4,2.3-G.li*.03):2.6;const k=VILLAINS[f.v].shot;G.shots.push({k,x:f.x-50,y:f.y-(k==='bomb'?70:24),vx:-(f.boss?190:160),ph:Math.random()*6,by:f.y-(k==='bomb'?70:24)})}}
  for(const s of G.shots){s.x+=s.vx*dt;if(s.k==='bomb')s.y=s.by+Math.sin(G.t*3+s.ph)*30;else if(s.k==='gel')s.y=s.by-Math.abs(Math.sin(G.t*6+s.ph))*40;
   if(!s.dead&&Math.abs(s.x-G.x)<30&&Math.abs(s.y-(G.y-40))<46){s.dead=1;if(G.inv<=0){G.stun=.4;G.inv=1;G.bumps++;SFX.bump();spawn(10,s.x,s.y,{c:['#7fe08f','#fff'],sp:150,g:300,l:.5,s:5})}}}
  G.shots=G.shots.filter(s=>!s.dead&&s.x>G.x-500);
  if(G.st==='run'&&G.x>=G.len&&!(G.boss&&G.items.some(i=>i.t==='vil'&&!i.wrap)))finish()}
 else if(G.st==='end'){G.endT+=dt;G.y=G.segs[G.segs.length-1].y-Math.abs(Math.sin(G.endT*5))*50}
 $('#bF').classList.toggle('glow',G.st==='edge'||G.st==='wall'||G.st==='fight'||G.items.some(it=>(it.t==='bot'||it.t==='vil')&&!it.wrap&&it.x>G.x&&it.x-G.x<420&&Math.abs(it.y-G.y)<60))}
function finish(){G.st='end';G.endT=0;SFX.win();
 const n=1+(G.stars>=G.totS*.6?1:0)+(G.bumps<=2?1:0),first=!S.stars[G.li];if((S.stars[G.li]||0)<n)S.stars[G.li]=n;store();
 const newH=first?HEROES.find(h=>h.unlock===G.li+1):null;
 $('#e-t').textContent=G.li===LAST?'Heu salvat tota la ciutat!':G.boss?'Dolent atrapat!':'Missió complerta!';
 $('#e-s').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.3+i*.25)+'s">★</span>').join('');
 $('#e-m').textContent='⭐ '+G.stars+'/'+G.totS+(G.caught?'   ·   atrapats: '+G.caught:'');
 const pic=$('#e-pic'),c=$('#e-c'),g=c.getContext('2d');g.clearRect(0,0,400,400);let line='';
 if(newH){drawHero(g,200,370,{who:HEROES.indexOf(newH),t:1,s:2.6,happy:true,stand:true});line='Nou heroi a l\u2019equip: '+newH.n+'! Tria\u2019l a la pantalla d\u2019inici.'}
 else if(G.boss){drawVillain(g,200,380,VILLAINS[G.wi],{t:1,s:1.6,wrap:true});line=VILLAINS[G.wi].n+' atrapat!'}
 pic.classList.toggle('on',!!(newH||G.boss));$('#e-u').textContent=line;$('#e-nx').style.display=G.li<LAST?'':'none';
 setTimeout(()=>{if(state==='play'&&G&&G.st==='end'){show('end');$('#pb').classList.remove('on');$('#ctl').classList.remove('on');say(newH?'Molt bé! '+newH.n+' s\u2019uneix a l\u2019equip!':'Missió complerta! Bona feina, equip!')}},1300)}

/* ---------- HUD ---------- */
function hud(){const pill=(x,w)=>{rr(cx,x,16,w,52,26);cx.fillStyle='rgba(255,250,240,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke()};
 pill(18,150);cx.drawImage(starSpr,22,14,56,56);cx.fillStyle=OL;cx.font='800 30px '+FONT;cx.textAlign='left';cx.fillText(G.stars+'/'+G.totS,80,53);
 const bw=Math.min(360,W*.32),bx=Math.max(200,W/2-bw/2);rr(cx,bx,30,bw,22,11);cx.fillStyle='rgba(255,250,240,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();
 const p=Math.min(1,G.x/G.len);if(p>.01){rr(cx,bx+3,33,Math.max(16,(bw-6)*p),16,8);cx.fillStyle=HEROES[S.hero].suit;cx.fill()}
 cx.beginPath();cx.arc(bx+8+(bw-16)*p,41,14,0,TAU);fs(cx,HEROES[S.hero].suit,3);emblem(cx,HEROES[S.hero].emb,bx+8+(bw-16)*p,41,.8,HEROES[S.hero].acc);
 txt(WORLDS[G.wi].n+' · '+(G.li%5+1),bx+bw/2,84,21,'#fff');
 if(G.fight&&!G.fight.wrap){const f=G.fight,w=200,x0=W-w-100;txt(VILLAINS[f.v].n,x0+w/2,100,20,'#fff');rr(cx,x0,108,w,18,9);cx.fillStyle='rgba(255,250,240,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3;cx.stroke();
  rr(cx,x0+3,111,(w-6)*f.hp/f.max,12,6);cx.fillStyle='#ff6b57';cx.fill()}
 if(G.tip){cx.globalAlpha=Math.min(1,G.tip.t*2);txt(G.tip.s,W/2,150,34,'#ffc83d',9);cx.globalAlpha=1}}
function render(dt){
 cx.setTransform(K,0,0,K,0,0);const wi=state==='menu'||!G?0:G.wi;
 if(!layers||layersW!==wi)layers=mkLayers(wi);if(!starSpr)starSpr=mkStar();
 if(state==='menu'){T+=dt;const cam=T*80;drawBG(cam,0,T);const y=470;rr(cx,-10,y-14,W+20,18,5);fs(cx,'#ffd6a8',3.5);cx.fillStyle=lin(cx,0,y,0,H,['#ffb86b','#e08a45']);cx.fillRect(0,y+4,W,H-y);
  const gap=Math.min(250,W/3.8);HEROES.forEach((h,i)=>{const x=W/2+(i-1)*gap,ok=heroOK(i),sel=S.hero===i,ph=(T*1.3)%2,hop=sel?Math.max(0,Math.sin(Math.min(1,ph)*Math.PI))*90:0;
   cx.beginPath();cx.ellipse(x,y+4,50-hop*.2,10,0,0,TAU);cx.fillStyle='rgba(0,0,0,.25)';cx.fill();if(sel){cx.fillStyle=rad(cx,x,y-90,20,170,['rgba(255,220,100,.55)','rgba(255,220,100,0)']);cx.fillRect(x-170,y-260,340,340)}
   if(!ok){cx.globalAlpha=.35;cx.filter='brightness(0)'}drawHero(cx,x,y-hop,{who:i,t:T+i,air:hop>2,stand:!sel,s:1.55,happy:sel&&hop<2,rot:sel&&hop>2?-Math.min(1,ph)*TAU:0});cx.globalAlpha=1;cx.filter='none';
   txt(ok?h.n:'🔒 Missió '+h.unlock,x,y+46,ok?32:22,sel?'#ffc83d':'#fff')});return}
 if(!G)return;const cam=G.x-PX,t=G.t;
 drawBG(cam,G.wi,t);for(const s of G.segs)drawBuilding(s,cam,G.wi);
 const ls=G.segs[G.segs.length-1];if(G.len-cam<W+300)dBase(G.len-cam+20,ls.y-4,t,S.hero);
 for(const it of G.items){const sx=it.x-cam;if(sx<-300||sx>W+300)continue;
  if(it.t==='ob')dOb(it,cam,t);else if(it.t==='hook')dHook(it,cam,t,G.st==='edge'&&it.x>G.x&&it.x-G.x<400);else if(it.t==='bot')drawBot(cx,sx,it.y-4,it,t);
  else if(it.t==='vil')drawVillain(cx,sx,it.y-4,VILLAINS[it.v],{t,s:it.boss?1.15:.9,wrap:it.wrap,hurt:it.hurt});else if(it.t==='star'&&!it.got){const p=1+Math.sin(t*5+it.x)*.1,s=52*p;cx.drawImage(starSpr,sx-s*.68,it.y-s*.68,s*1.36,s*1.36)}}
 for(const s of G.shots)dShot(s,cam,t);
 /* fils */
 const[hx,hy]=handPos();
 if(G.swing){const k=G.swing.hk;cx.strokeStyle=OL;cx.lineWidth=7;cx.beginPath();cx.moveTo(hx-cam,hy+20);cx.lineTo(k.x-cam,k.y);cx.stroke();cx.strokeStyle='#ffe48a';cx.lineWidth=3.5;cx.stroke()}
 if(G.thread){const th=G.thread;cx.strokeStyle=OL;cx.lineWidth=7;cx.beginPath();cx.moveTo(th.x0-cam,th.y0);cx.quadraticCurveTo((th.x0+th.x1)/2-cam,Math.min(th.y0,th.y1)-30,th.x1-cam,th.y1);cx.stroke();cx.strokeStyle='#ffe48a';cx.lineWidth=3.5;cx.stroke();
  cx.fillStyle='#fff';starP(cx,th.x1-cam,th.y1,10,t*8);cx.fill()}
 const gs=segAt(G.x);if(gs&&G.st!=='swing'){const sh=Math.max(.3,1-(gs.y-G.y)/300);cx.beginPath();cx.ellipse(PX,gs.y+2,40*sh,8*sh,0,0,TAU);cx.fillStyle='rgba(0,0,0,.28)';cx.fill()}
 if(!(G.inv>0&&G.stun<=0&&Math.floor(G.inv*10)%2))
  drawHero(cx,PX,G.y,{who:S.hero,t,run:G.st==='run'&&G.ground,air:!G.ground&&G.st!=='swing',swing:G.st==='swing',climb:G.st==='wall'?(G.climb.anim+.25):0,stand:G.st==='edge'||(G.st==='fight'&&G.ground),
   shoot:!!G.thread,rot:G.flip?-G.spin:0,happy:G.st==='end',dizzy:G.stun>0,s:1.08});
 drawParts(cam,dt);hud()}
let last=0;
function frame(ts){const dt=Math.min((ts-last)/1000||0,.033);last=ts;if(state==='play'&&G&&!G.paused)update(dt);render(dt);music();requestAnimationFrame(frame)}
function resize(){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);K=cv.height/H;W=cv.width/K;layers=null;starSpr=null}
addEventListener('resize',resize);

/* =====================================================================
   PANTALLES I CONTROLS
   ===================================================================== */
const SCR=['title','map','gallery','end','pause'];
function show(id){SCR.forEach(s=>$('#'+s).classList.toggle('on',s===id))}
const unlocked=i=>i===0||!!S.stars[i-1];
function openMap(){state='menu';G=null;$('#pb').classList.remove('on');$('#ctl').classList.remove('on');let nf=false;
 $('#grid').innerHTML=WORLDS.map((w,wi)=>'<div class="w" style="background:'+w.css+'"><h3>'+w.n+'</h3><div class="lvs">'+Array.from({length:5},(_,k)=>{const i=wi*5+k,s=S.stars[i]||0,lock=!unlocked(i);let cls='lvb';if(!lock&&!s&&!nf){cls+=' next';nf=true}
  const badge=k===4?'<span class="u">😈</span>':HEROES.some(h=>h.unlock===i+1)?'<span class="u">🦸</span>':'';
  return'<button class="'+cls+'" data-i="'+i+'"'+(lock?' disabled':'')+'>'+badge+(lock?'🔒':i+1)+'<small>'+'★'.repeat(s)+'☆'.repeat(3-s)+'</small></button>'}).join('')+'</div></div>').join('');
 $('#grid').querySelectorAll('.lvb').forEach(b=>b.onclick=()=>{audio();SFX.tap();begin(+b.dataset.i)});show('map');const nx=$('#grid .next');if(nx)setTimeout(()=>nx.scrollIntoView({block:'center',behavior:'smooth'}),60)}
function openGallery(){$('#gal').innerHTML=VILLAINS.map((v,i)=>{const n=S.caught[i]||0;return'<div class="'+(n?'':'lk')+'"><canvas width="300" height="300"></canvas>'+(n?v.n+'<br><small>atrapat '+n+(n>1?' vegades':' vegada')+'</small>':'???')+'</div>'}).join('');
 $('#gal').querySelectorAll('canvas').forEach((c,i)=>{const g=c.getContext('2d');if(!S.caught[i]){g.globalAlpha=.3;g.filter='brightness(0)'}drawVillain(g,150,285,VILLAINS[i],{t:1,s:1.15,wrap:false})});show('gallery')}
function togUI(){$('#t-snd').textContent=S.snd?'🔊':'🔇';$('#t-snd').classList.toggle('off',!S.snd);$('#t-veu').classList.toggle('off',!S.veu)}
const press=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audio();el.classList.add('down');hold=true;fn()});const up=()=>{el.classList.remove('down');hold=false};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)};
press($('#bJ'),jump);press($('#bF'),fil);
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();
 if(state==='menu'&&$('#title').classList.contains('on')){const x=e.clientX*W/innerWidth,gap=Math.min(250,W/3.8);HEROES.forEach((h,i)=>{if(Math.abs(x-(W/2+(i-1)*gap))<gap/2){if(!heroOK(i)){say(h.n+' s\u2019uneix a l\u2019equip a la missió '+h.unlock+'!');return}if(S.hero!==i){S.hero=i;store();T=0;SFX.jump();say('Sóc '+h.n+'! Som-hi!')}}});return}
 if(!G)return;if(G.st==='edge'||G.st==='wall')fil();else if(G.st==='fight'){const x=e.clientX*W/innerWidth+G.x-PX;if(G.fight&&Math.abs(x-G.fight.x)<120)fil();else jump()}else jump()});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();audio();jump()}if(e.code==='KeyX'||e.code==='Enter'){audio();fil()}});
$('#t-go').onclick=()=>{audio();SFX.tap();openMap();if(document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})};
$('#t-gal').onclick=()=>{audio();SFX.tap();openGallery()};$('#g-back').onclick=()=>{SFX.tap();show('title')};
$('#m-back').onclick=()=>{SFX.tap();show('title')};
$('#e-map').onclick=()=>{SFX.tap();openMap()};$('#e-re').onclick=()=>{SFX.tap();begin(G.li)};$('#e-nx').onclick=()=>{SFX.tap();begin(G.li+1)};
const pause=()=>{if(G&&state==='play'&&G.st!=='end'&&!G.paused){G.paused=true;show('pause')}};
$('#pb').onclick=e=>{e.stopPropagation();pause()};$('#p-go').onclick=()=>{G.paused=false;show(null)};$('#p-map').onclick=()=>openMap();
$('#t-snd').onclick=()=>{S.snd=S.snd?0:1;store();togUI();audio();SFX.tap()};
$('#t-veu').onclick=()=>{audio();VEU.panel(()=>!!S.veu,v=>{S.veu=v?1:0;store();togUI()})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
if(!heroOK(S.hero))S.hero=0;togUI();resize();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layers=null});requestAnimationFrame(frame);
