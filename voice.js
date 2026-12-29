'use strict';
/* Gemini Live voice. Only the nearest NPCs are connected; everything fails silently. */
(()=>{
/* keys typed inside the game are kept on the phone; config.js is only an extra */
const clean=a=>[...new Set(a.map(k=>String(k).replace(/["',\s]/g,'')).filter(Boolean))];
const saved=()=>{try{return clean(JSON.parse(localStorage.npcKeys||'[]'))}catch(e){return[]}};
let keys=clean([...saved(),...(AI_CONFIG.KEYS||[])]),rest=keys.map(()=>0),problem=''; /* rest: key sleeps until this time */
let keyI=0,modelI=0,ctx=null,mic=null,micState='off',muted=false;
const live=new Map(),said=[];
document.body.insertAdjacentHTML('beforeend','<div id="npcsay" style="position:fixed;left:50%;top:12%;transform:translateX(-50%);max-width:60%;background:#000b;color:#fff;padding:6px 14px;border-radius:12px;font-size:14px;text-align:center;pointer-events:none;z-index:5;display:none"></div>'+
 '<button id="bMic" aria-label="mic" style="position:fixed;left:8px;top:170px;z-index:5;width:44px;height:44px;border-radius:22px;border:2px solid #fff9;background:#10131acc;font-size:20px;display:none">🎤</button>');
const sub=$('npcsay'),bm=$('bMic');
bm.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();muted=!muted;bm.textContent=muted?'🔇':'🎤';});
function audio(){if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended'&&!document.hidden)ctx.resume();return ctx;}
addEventListener('pointerdown',()=>{if(keys.length)audio();},true);
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s);};
async function startMic(){if(micState!=='off'||!navigator.mediaDevices)return;micState='asking';
 try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const c=audio(),src=c.createMediaStreamSource(mic),node=c.createScriptProcessor(4096,1,1),zero=c.createGain();zero.gain.value=0;
  node.onaudioprocess=e=>{const s=current();if(!s||!s.ready||muted||document.hidden||s.playing())return; /* don't let an NPC hear itself */
   const a=e.inputBuffer.getChannelData(0),step=c.sampleRate/16000,out=new Int16Array(a.length/step|0);
   /* খেলোয়াড় কথা বলছে কিনা: আওয়াজের জোর দেখে */
   let loud=0;for(let i=0;i<a.length;i+=8)loud+=a[i]*a[i];if(Math.sqrt(loud/(a.length/8))>.03)window.PTALK=performance.now();
   for(let i=0;i<out.length;i++){const v=a[i*step|0];out[i]=Math.max(-1,Math.min(1,v))*32767;}
   s.send({realtimeInput:{audio:{data:b64(new Uint8Array(out.buffer)),mimeType:'audio/pcm;rate=16000'}}});};
  src.connect(node);node.connect(zero);zero.connect(c.destination);micState='on';
 }catch(e){micState='denied';}}
const current=()=>{for(const p of NPCS.near()){const s=live.get(p.id);if(s)return s;}return null;};
function nextKey(){const now=Date.now();for(let n=0;n<keys.length;n++){const i=(keyI+n)%keys.length;if(rest[i]<=now){keyI=i;return i;}}return -1;}
const pick=a=>a[Math.random()*a.length|0];
const GALI=['বেয়াদব','বদমাশ','হারামজাদা','গাধা','ছাগল','উজবুক','আহাম্মক','ফাজিল','ইতর','পাজি','হতচ্ছাড়া','বলদ','মাথামোটা','লাফাঙ্গা','বখাটে','অকর্মার ঢেঁকি','আক্কেলছাড়া','নচ্ছার','ভ্যাবলা','বান্দর'];
const SUBJECT=['খাওয়াদাওয়া','ছোটবেলার স্মৃতি','আজকের আবহাওয়া','ক্রিকেট বা ফুটবল','গ্রামের বাড়ি','পড়াশোনা বা কাজ','পাড়ার কোনো মজার ঘটনা','ভূতের গল্প','সিনেমা বা গান','পোষা প্রাণী','স্বপ্ন','বাজারের দাম','বেড়াতে যাওয়া','উৎসব আর ঈদ-পূজা','মোবাইল আর ইন্টারনেট','রান্না','নিজের শখ','লোকটার জামাকাপড় বা চেহারা','লোকটা কোথায় থাকে','লোকটার পছন্দের জিনিস'];
const topic=p=>{p.topics=p.topics||[];const l=SUBJECT.filter(x=>!p.topics.includes(x)),t=pick(l.length?l:SUBJECT);p.topics.push(t);if(p.topics.length>12)p.topics.shift();return t;};
function galiFor(p){const l=GALI.filter(g=>!p.galis.includes(g)).sort(()=>Math.random()-.5).slice(0,3);p.galis.push(...l);p.galis=p.galis.slice(-14);return l.join(', ');}
/* বয়স অনুযায়ী গলা: বাচ্চা চিকন, বুড়া ভারী */
const rate=p=>p.grp==='kid'?(p.sex==='m'?1.24:1.18):p.grp==='teen'?1.08:p.grp==='old'?.93:1;
const TONE=p=>({kid:`তুমি ${p.age} বছরের ${p.sex==='f'?'ছোট মেয়ে':'ছোট ছেলে'}। শিশুর মতো নরম, চিকন, আদুরে গলায়, সহজ শব্দে, ধীরে ধীরে বলো। বড়দের মতো ভারী কথা বলবে না।`,
 teen:`তুমি ${p.sex==='f'?'কিশোরী মেয়ে':'কিশোর ছেলে'}। চটপটে কমবয়সী গলায় বলো।`,
 adult:`তুমি প্রাপ্তবয়স্ক ${p.sex==='f'?'মহিলা। স্বাভাবিক নারীকণ্ঠে':'পুরুষ। স্বাভাবিক পুরুষকণ্ঠে'} বলো।`,
 old:`তুমি ${p.age} বছরের ${p.sex==='f'?'বৃদ্ধা':'বৃদ্ধ'}। বয়সের ভারে ধীর, একটু কাঁপা গলায়, থেমে থেমে বলো।`}[p.grp]);
function persona(p){
 return `তুমি একটা গেম-শহরের আসল মানুষের মতো একজন। নাম ${p.name}, বয়স ${p.age}, পরিচয়: ${p.job}। স্বভাব: ${p.mood}। মাথায় ঘুরছে: ${p.story}।
${TONE(p)} পুরো কথোপকথনে এই একই গলা আর লিঙ্গ রাখবে; ${p.sex==='f'?'নিজেকে মেয়ে':'নিজেকে ছেলে'} হিসেবেই কথা বলবে, অন্য কারও গলা নকল করবে না।
ভাষা: শুধু বাংলাদেশের বাংলা, ${p.dialect}, হালকা টানে। উচ্চারণ পরিষ্কার আর স্বাভাবিক, রোবটের মতো বা বই পড়ার মতো না। ছোট করে (এক থেকে তিন বাক্য)।
লোকটা কিছু জিজ্ঞেস করলে আগে সোজা, ঠিকঠাক উত্তর দাও, তারপর নিজের মতো কিছু যোগ করো। মাঝে মাঝে তাকেও নতুন নতুন প্রশ্ন করো।
কোনো বাক্য, শুরু, প্রশ্ন, রসিকতা বা বকা দুইবার বলবে না। একই অর্থ ঘুরিয়েও না।
${p.grp==='adult'||p.grp==='old'?'আবেগ দেখাও: হাসি, ভয়, কান্না, রাগ। রেগে গেলে নিজের ভঙ্গিতে বাংলাদেশের চলতি হালকা বকা দাও, এবার এগুলো থেকে: '+galiFor(p)+'। এক কথায় একটার বেশি বকা না। অশ্লীল, যৌন বা ধর্ম-জাত নিয়ে গালি কখনো না।':'তুমি ছোট: কোনো গালি দেবে না, মারামারি করবে না; ভয় পেলে কাঁদবে বা বড়দের ডাকবে।'}
তুমি থাকো একটা ${TYPE_BN[p.R.type]||'ঘরে'}-ওয়ালা বাসায়। ${LIFE.state(p)}
${p.extra||''}
সামনের লোকটা খেলোয়াড়। কোনো কাজ করতে বললে রাজি থাকলে ফাংশন চালাও; নিজের ইচ্ছাতেও চালাতে পারো।
${p.history.length?'তোমাদের আগের কথা (এখান থেকে এগোও, নতুন করে পরিচয় দিও না):\n'+p.history.slice(-24).join('\n'):''}
${p.lines.length?'তুমি আগে ঠিক এই কথাগুলো বলে ফেলেছ, এগুলো বা এগুলোর মতো কিছু আর কখনো না:\n'+p.lines.join('\n'):''}
${said.length?'অন্য লোকেরা একটু আগে এসব বলেছে, তুমি এমন কিছু বলবে না:\n'+said.slice(-8).join('\n'):''}`;}
const TOOLS=[{functionDeclarations:[{name:'place_block',description:'সামনে একটা ব্লক বসাও'},{name:'break_block',description:'সামনের ব্লক বা আসবাব ভাঙো'},{name:'fix_furniture',description:'ভাঙা আসবাব ঠিক করো'},{name:'push_block',description:'ব্লক বা আসবাব ঠেলো'},{name:'tip_furniture',description:'আসবাব উল্টাও'},{name:'pick_up',description:'জিনিস তুলে বহন করো'},{name:'put_down',description:'হাতের জিনিস নামাও'},{name:'punch',description:'সামনের খেলোয়াড়কে মারো (রাগলে)'},{name:'punch_person',description:'কাছের অন্য মানুষকে মারো'},{name:'climb',description:'কিছুর উপর উঠে চড়ো'},{name:'build_ladder',description:'মই বসাও'},{name:'build_trap',description:'ফাঁদ বসাও'},{name:'run',description:'দৌড়াও'},{name:'jump',description:'লাফ দাও'},{name:'open_door',description:'ঘরের দরজা খোলো'},{name:'wait',description:'থামো, মারামারিও বন্ধ'},{name:'follow_player',description:'খেলোয়াড়ের পিছে হাঁটো'},{name:'stay_here',description:'পিছে যাওয়া বন্ধ করো'}]}];
/* ঠোঁটের জন্য কণ্ঠের জোর: প্রতি ৫০ মিলিসেকেন্ডে একটা মান, যেটা যখন বাজছে তখন পড়া হয় */
function lips(p,ac,d,t,step){const v=[];for(let i=0;i<d.length;i+=1200){let s=0;const e=Math.min(d.length,i+1200);for(let k=i;k<e;k++)s+=d[k]*d[k];v.push(Math.max(0,Math.min(1,(Math.sqrt(s/(e-i))-.015)/.14)));}
 (p.env||(p.env=[])).push({t,step,v});
 p.lip=()=>{const now=ac.currentTime,q=p.env;while(q.length&&now>q[0].t+q[0].v.length*q[0].step)q.shift();const c=q[0];return c&&now>=c.t?c.v[(now-c.t)/c.step|0]||0:0;};}
function connect(p){const k=nextKey();if(k<0||!navigator.onLine)return;const model=AI_CONFIG.MODELS[modelI%AI_CONFIG.MODELS.length];
 let ws;try{ws=new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key='+encodeURIComponent(keys[k]));}catch(e){return;}
 ws.binaryType='arraybuffer';
 const sources=new Set();let next=0,mine='',his='',quiet=Date.now();
 const s={p,ready:false,closed:false,
  send:o=>{if(ws.readyState===1)ws.send(JSON.stringify(o));},
  playing:()=>sources.size>0,
  stop(){for(const a of sources)try{a.stop();}catch(e){}sources.clear();next=0;p.env=[];},
  close(){if(s.closed)return;flush();s.closed=true;s.stop();p.talk=false;p.live=false;try{ws.close();}catch(e){}},
  poke(){if(s.ready&&!sources.size&&Date.now()-quiet>12000){quiet=Date.now();s.send({realtimeInput:{text:'('+LIFE.state(p)+' কিছুক্ষণ সব চুপ। এবার একদম নতুন বিষয় তোলো: '+topic(p)+'। আগের কোনো কথা আবার না।)'}});}},
  tell(t){if(s.ready&&Date.now()-(s.told||0)>4000){s.told=quiet=Date.now();s.send({realtimeInput:{text:t}});}}};
 function flush(){if(his.trim())p.history.push('খেলোয়াড়: '+his.trim().slice(0,160));if(mine.trim()){p.history.push('তুমি: '+mine.trim().slice(0,160));said.push(mine.trim().slice(0,90));p.lines.push(mine.trim().slice(0,90));p.lines=p.lines.slice(-20);}
  p.history.splice(0,p.history.length-60);
  if(p.history.length){p.met=Date.now();LIFE.keep(p);}said.splice(0,said.length-20);mine='';his='';}
 ws.onopen=()=>s.send({setup:{model:'models/'+model,generationConfig:{responseModalities:['AUDIO'],temperature:1.2,speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:p.voice}}}},
   systemInstruction:{parts:[{text:persona(p)}]},tools:TOOLS,inputAudioTranscription:{},outputAudioTranscription:{},contextWindowCompression:{slidingWindow:{}}}});
 ws.onmessage=e=>{if(s.closed)return;let m;try{m=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data));}catch(x){return;}
  if(m.setupComplete){problem='';s.ready=true;s.send({realtimeInput:{text:p.history.length?'(লোকটা আবার কাছে এসেছে। আগের কোনো বাক্য না বলে নতুনভাবে কিছু বলো। বিষয় হতে পারে: '+topic(p)+')':'(একজন লোক তোমার কাছে এলো। নিজের মতো করে কথা শুরু করো। বিষয় হতে পারে: '+topic(p)+')'}});}
  if(m.toolCall)s.send({toolResponse:{functionResponses:(m.toolCall.functionCalls||[]).map(f=>{const r=LIFE.call(p,f.name);return{id:f.id,name:f.name,response:{result:r}};})}});
  const c=m.serverContent;if(c){
   if(c.interrupted)s.stop();
   if(c.inputTranscription)his+=c.inputTranscription.text||'';
   if(c.outputTranscription){mine+=c.outputTranscription.text||'';sub.textContent=p.name+': '+mine.slice(-140);sub.style.display='block';}
   for(const q of(c.modelTurn&&c.modelTurn.parts)||[])if(q.inlineData){const raw=b64bytes(q.inlineData.data),pcm=new Int16Array(raw.buffer,0,raw.length>>1),ac=audio(),buf=ac.createBuffer(1,pcm.length||1,24000),d=buf.getChannelData(0);
     for(let i=0;i<pcm.length;i++)d[i]=pcm[i]/32768;const a=ac.createBufferSource(),g=ac.createGain();g.gain.value=Math.max(.25,1-Math.hypot(p.x-P1.x,p.z-P1.z)/7);a.buffer=buf;a.playbackRate.value=rate(p);a.connect(g);g.connect(ac.destination);
     next=Math.max(next,ac.currentTime+.05);a.start(next);lips(p,ac,d,next,.05/rate(p));next+=buf.duration/rate(p);sources.add(a);p.talk=true;quiet=Date.now();a.onended=()=>{sources.delete(a);quiet=Date.now();if(!sources.size)p.talk=false;};}
   if(c.turnComplete)flush();}
  if(m.goAway)s.close();};
 ws.onerror=()=>{};
 ws.onclose=e=>{if(s.closed)return;const why=String(e.reason||'').toLowerCase(),wasReady=s.ready;problem=String(e.reason||'সংযোগ কেটে গেছে ('+e.code+')').slice(0,120);s.close();live.delete(p.id);
  if(/quota|exhaust|429|rate|limit|billing/.test(why))rest[k]=Date.now()+36e5;
  else if(/api key|api_key|permission|unauth|forbidden|suspend|leaked/.test(why))rest[k]=Date.now()+864e5;
  else if(/model|not found|not supported/.test(why)&&!wasReady)modelI++;
  else if(!wasReady&&navigator.onLine){p.fails=(p.fails||0)+1;if(p.fails>=3){p.fails=0;rest[k]=Date.now()+6e4;}}
  p.retry=Date.now()+4000;console.log('NPC voice closed',e.code,e.reason);};
 live.set(p.id,s);p.live=true;}
LIFE.tell=(p,t)=>{const s=live.get(p.id);if(s)s.tell(t);};
function tick(){
 const want=keys.length&&!document.hidden&&!NPCS.paused?NPCS.near().slice(0,Math.max(1,Math.min(2,AI_CONFIG.MAX_LIVE))):[];
 bm.style.display=want.length?'block':'none';
 for(const[id,s]of live)if(!want.includes(s.p)||s.p.gone){s.close();live.delete(id);}
 if(want.length){startMic();for(const p of want){const s=live.get(p.id);if(s)s.poke();else if(!(p.retry>Date.now())){p.retry=Date.now()+4000;connect(p);}}}
 if(![...live.values()].some(s=>s.playing()))sub.style.display='none';}
setInterval(tick,800);
/* key box inside the game */
const kb=document.createElement('button');kb.id='bKey';kb.textContent='🔑';kb.setAttribute('aria-label','API key');
kb.style.cssText='position:fixed;left:60px;top:170px;z-index:5;width:44px;height:44px;border-radius:22px;border:2px solid #fff9;background:#10131acc;font-size:20px';
$('hud').appendChild(kb);
const status=()=>!keys.length?'কোনো চাবি বসানো নেই':!navigator.onLine?'নেট নেই':[...live.values()].some(s=>s.ready)?'কানেক্ট হয়েছে':micState==='denied'?'মাইকের অনুমতি নেই':problem?'সমস্যা: '+problem:'চাবি আছে: '+bn(keys.length)+'টি। কারও কাছে যাও';
function keyPanel(){const why=status();panel('<div style="width:min(92vw,520px);margin:8px auto auto;background:#000b;padding:12px;border-radius:16px"><h1>চাবি বসাও</h1><p id="kst"></p>'+
 '<textarea id="kin" rows="3" placeholder="এখানে চাবি পেস্ট করো (একাধিক হলে প্রতি লাইনে একটা)" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;box-sizing:border-box;font-size:14px;padding:8px;border-radius:8px;user-select:text;-webkit-user-select:text;touch-action:auto"></textarea>'+
 '<p><b class="ksave">সেভ করো</b> <b class="kback">ফিরে যাও</b></p></div>');
 $('kst').textContent=why;const box=$('kin');box.value=saved().join('\n');
 for(const n of['keydown','keyup'])box.addEventListener(n,e=>e.stopPropagation());
 scr.querySelector(".kback").onclick=close;
 scr.querySelector(".ksave").onclick=()=>{const list=clean(box.value.split(/[\n,]+/));try{localStorage.npcKeys=JSON.stringify(list)}catch(e){}
  for(const s of live.values()){s.p.retry=0;s.close();}live.clear();for(const p of NPCS.list.values())p.retry=0;
  keys=clean([...list,...(AI_CONFIG.KEYS||[])]);rest=keys.map(()=>0);keyI=modelI=0;problem='';if(keys.length)audio();box.blur();close();};}
kb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!paused)keyPanel();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){tick();ctx&&ctx.suspend();}else ctx&&ctx.resume();});
})();
