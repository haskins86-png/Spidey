/* =====================================================================
   veu.js · veu més natural per als jocs
   - Tria sola la millor veu catalana de la tauleta (les "millorades",
     "premium", "naturals" o "neural" primer; mai les veus de joguina).
   - Parla frase a frase, amb un ritme i una entonació més suaus.
   - Selector de veus: VEU.panel() mostra les veus i deixa provar-les.
   ===================================================================== */
(function(){
 const has='speechSynthesis'in window,KEY='veu-triada';
 let voices=[],chosen=null,queue=[],speaking=false,token=0;
 const BAD=/compact|eloquence|espeak|novelty|bad news|bells|bubbles|cellos|organ|zarvox|trinoids|whisper|albert|jester|superstar|wobble|boing|grandma|grandpa|rocko|shelley|flo\b|reed|sandy|eddy|fred|junior|ralph/;
 const GOOD=/enhanced|premium|millorad|mejorad|neural|natural|online|wavenet|studio|siri/;
 function score(v){const n=(v.name+' '+v.voiceURI).toLowerCase();let s;
  if(/^ca/i.test(v.lang)||/catal/.test(n))s=100;else if(/^es/i.test(v.lang))s=40;else return -1;
  if(GOOD.test(n))s+=35;if(/google/.test(n))s+=12;if(/microsoft/.test(n)&&/online|natural/.test(n))s+=10;if(BAD.test(n))s-=70;return s}
 function sorted(){return voices.filter(v=>score(v)>0).sort((a,b)=>score(b)-score(a))}
 function load(){if(!has)return;try{voices=speechSynthesis.getVoices()||[]}catch(e){voices=[]}let saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
  chosen=voices.find(v=>v.voiceURI===saved)||sorted()[0]||null}
 if(has){load();try{speechSynthesis.addEventListener('voiceschanged',load)}catch(e){try{speechSynthesis.onvoiceschanged=load}catch(e2){}}setTimeout(load,600);setTimeout(load,2000)}
 /* separa en frases i dona a cada una un to natural */
 function parts(text){const t=String(text).replace(/\s+/g,' ').trim();const out=[];let cur='';
  for(const ch of t){cur+=ch;if('.!?'.includes(ch)){if(cur.trim().length>1)out.push(cur.trim());cur=''}}if(cur.trim())out.push(cur.trim());return out}
 function prep(s){/* les paraules en MAJÚSCULES es llegeixen com a paraula, no lletrejades */
  return s.replace(/\b([A-ZÀÈÉÍÒÓÚÏÜÇ·]{2,})\b/g,m=>m.toLowerCase())}
 function speakNext(my){if(my!==token)return;const s=queue.shift();if(!s){speaking=false;return}speaking=true;
  const u=new SpeechSynthesisUtterance(prep(s));if(chosen){u.voice=chosen;u.lang=chosen.lang}else u.lang='ca-ES';
  const ex=/!$/.test(s),q=/\?$/.test(s),nat=chosen&&GOOD.test((chosen.name+' '+chosen.voiceURI).toLowerCase());
  /* les veus naturals ja tenen bona entonació: canvis petits. Les bàsiques, una mica més d'alegria */
  u.rate=nat?0.95:0.9;u.pitch=nat?(ex?1.08:q?1.05:1.0):(ex?1.18:q?1.12:1.08);u.volume=1;
  u.onend=()=>setTimeout(()=>speakNext(my),ex||q?140:90);u.onerror=()=>speakNext(my);
  try{speechSynthesis.speak(u)}catch(e){speaking=false}}
 function say(text){if(!has||!text)return;token++;try{speechSynthesis.cancel()}catch(e){}if(!chosen)load();queue=parts(text);const my=token;setTimeout(()=>speakNext(my),40)}
 function stop(){token++;queue=[];try{has&&speechSynthesis.cancel()}catch(e){}}
 /* ---------- selector de veus ---------- */
 function panel(isOn,setOn){load();const old=document.getElementById('veu-panel');if(old)old.remove();
  const box=document.createElement('div');box.id='veu-panel';
  box.style.cssText='position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:rgba(20,20,40,.45);font-family:inherit;padding:12px';
  const list=sorted(),others=voices.filter(v=>score(v)<=0&&/^(ca|es)/i.test(v.lang));
  const row=(v,i)=>'<button data-i="'+i+'" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:3px solid #333;border-radius:14px;padding:8px 12px;margin:6px 0;font:inherit;font-size:17px;background:'+(chosen===v?'#fff1b8':'#fff')+';cursor:pointer">'+
   '<span style="font-size:22px">'+(chosen===v?'✅':'▶️')+'</span><span style="flex:1">'+v.name+'<br><small style="color:#777">'+v.lang+(GOOD.test((v.name+v.voiceURI).toLowerCase())?' · natural ⭐':'')+'</small></span></button>';
  const all=list.concat(others);
  box.innerHTML='<div style="background:#fffaf0;border:5px solid #333;border-radius:26px;max-width:560px;width:100%;max-height:90vh;overflow:auto;padding:16px 18px;box-shadow:0 10px 0 #333;touch-action:pan-y">'+
   '<h2 style="margin:0 0 6px;font-size:28px;text-align:center">🗣️ La veu</h2>'+
   '<button id="veu-onoff" style="width:100%;border:3px solid #333;border-radius:14px;padding:10px;font:inherit;font-size:20px;background:'+(isOn()?'#b8f0c8':'#f0c8c8')+';cursor:pointer">'+(isOn()?'Veu activada ✔':'Veu apagada ✖')+'</button>'+
   (all.length?'<p style="margin:10px 0 2px;font-size:15px;color:#555">Toca una veu per escoltar-la i triar-la:</p>'+all.map(row).join(''):'<p style="font-size:16px">Aquesta tauleta no té cap veu en català ni en castellà.</p>')+
   '<p style="font-size:13px;color:#666;line-height:1.35;margin-top:10px"><b>Per tenir una veu més humana:</b><br>iPad/iPhone: Configuració → Accessibilitat → Contingut llegit → Veus → Català → descarrega <b>Montserrat (millorada)</b> o <b>Jordi (millorada)</b>.<br>Android: Configuració → Text a veu → motor de Google → instal·la les dades de veu en <b>català</b>.<br>Ordinador: al navegador Microsoft Edge hi ha les veus naturals <b>Joana</b> i <b>Enric</b>.<br>Després torna a obrir el joc i tria-la aquí.</p>'+
   '<button id="veu-close" style="width:100%;border:3px solid #333;border-radius:14px;padding:10px;font:inherit;font-size:20px;background:#ffc94a;cursor:pointer;margin-top:6px">Fet</button></div>';
  document.body.appendChild(box);
  box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{chosen=all[+b.dataset.i];try{localStorage.setItem(KEY,chosen.voiceURI)}catch(e){}if(!isOn())setOn(true);say('Hola! Sóc la teva veu. Som-hi a jugar!');panel(isOn,setOn)});
  box.querySelector('#veu-onoff').onclick=()=>{setOn(!isOn());if(isOn())say('Hola!');else stop();panel(isOn,setOn)};
  box.querySelector('#veu-close').onclick=()=>box.remove();
  box.addEventListener('pointerdown',e=>{if(e.target===box)box.remove()})}
 window.VEU={say,stop,panel,voice:()=>chosen};
})();
