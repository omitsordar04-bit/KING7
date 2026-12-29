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
   for(let i=0;i<out.length;i++){const v=a[i*step|0];out[i]=Math.max(-1,Math.min(1,v))*32767;}
   s.send({realtimeInput:{audio:{data:b64(new Uint8Array(out.buffer)),mimeType:'audio/pcm;rate=16000'}}});};
  src.connect(node);node.connect(zero);zero.connect(c.destination);micState='on';
 }catch(e){micState='denied';}}
const current=()=>{for(const p of NPCS.near()){const s=live.get(p.id);if(s)return s;}return null;};
function nextKey(){const now=Date.now();for(let n=0;n<keys.length;n++){const i=(keyI+n)%keys.length;if(rest[i]<=now){keyI=i;return i;}}return -1;}
function persona(p){const G={kid:'বাচ্চা',teen:'কিশোর বয়সী',adult:'প্রাপ্তবয়স্ক',old:'বয়স্ক'}[p.grp];
 return `তুমি একটা গেম-শহরের একজন মানুষ। তোমার নাম ${p.name}, ${p.sex==='f'?'মেয়ে':'ছেলে'}, বয়স ${p.age} (${G}), পরিচয়: ${p.job}। স্বভাব: ${p.mood}। এখন মাথায় ঘুরছে: ${p.story}। কথা বলো ${p.dialect}-য়।
তুমি আছো একটা ${TYPE_BN[p.R.type]||'ঘরে'}-এ। সবসময় শুধু বাংলায়, নিজের বয়স আর স্বভাব অনুযায়ী, ছোট ছোট করে (এক-দুই বাক্য) কথা বলো। কখনো একই কথা, একই শুরু বা একই প্রশ্ন আবার বলবে না। ${p.grp==='adult'||p.grp==='old'?'আসল মানুষের মতো আবেগ দেখাও: খুশিতে হাসো, বিপদে ভয় পাও বা কাঁদো, রেগে গেলে বাংলাদেশের চলতি হালকা বকা দাও (যেমন বেয়াদব, বদমাশ, হারামজাদা, গাধা)। অশ্লীল, যৌন বা ধর্ম-জাত নিয়ে গালি কখনো না।':'তুমি ছোট: কোনো গালি দেবে না, মারামারি করবে না; ভয় পেলে কাঁদবে বা বড়দের ডাকবে।'}
খুশি, রাগ, ভয় যা-ই হোক, কথায় আর গলায় ফুটিয়ে তোলো। ${LIFE.state(p)}
সামনের লোকটা খেলোয়াড়। কোনো কাজ করতে বললে রাজি থাকলে ফাংশন চালাও; নিজের ইচ্ছাতেও চালাতে পারো।
${p.history.length?'তোমাদের আগের কথা (এখান থেকে এগোও, নতুন করে পরিচয় দিও না; আগে যে শুভেচ্ছা, প্রশ্ন বা কথা বলেছ তা আবার বলবে না):\n'+p.history.join('\n'):''}
${said.length?'অন্য লোকেরা একটু আগে এসব বলেছে, তুমি এগুলোর মতো কিছু বলবে না:\n'+said.slice(-8).join('\n'):''}`;}
const TOOLS=[{functionDeclarations:[{name:'place_block',description:'সামনে একটা ব্লক বসাও'},{name:'break_block',description:'সামনের ব্লক বা আসবাব ভাঙো'},{name:'fix_furniture',description:'ভাঙা আসবাব ঠিক করো'},{name:'push_block',description:'ব্লক বা আসবাব ঠেলো'},{name:'tip_furniture',description:'আসবাব উল্টাও'},{name:'pick_up',description:'জিনিস তুলে বহন করো'},{name:'put_down',description:'হাতের জিনিস নামাও'},{name:'punch',description:'সামনের খেলোয়াড়কে মারো (রাগলে)'},{name:'punch_person',description:'কাছের অন্য মানুষকে মারো'},{name:'climb',description:'কিছুর উপর উঠে চড়ো'},{name:'build_ladder',description:'মই বসাও'},{name:'build_trap',description:'ফাঁদ বসাও'},{name:'run',description:'দৌড়াও'},{name:'jump',description:'লাফ দাও'},{name:'open_door',description:'ঘরের দরজা খোলো'},{name:'wait',description:'থামো, মারামারিও বন্ধ'},{name:'follow_player',description:'খেলোয়াড়ের পিছে হাঁটো'},{name:'stay_here',description:'পিছে যাওয়া বন্ধ করো'}]}];
function connect(p){const k=nextKey();if(k<0||!navigator.onLine)return;const model=AI_CONFIG.MODELS[modelI%AI_CONFIG.MODELS.length];
 let ws;try{ws=new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key='+encodeURIComponent(keys[k]));}catch(e){return;}
 ws.binaryType='arraybuffer';
 const sources=new Set();let next=0,mine='',his='',quiet=Date.now();
 const s={p,ready:false,closed:false,
  send:o=>{if(ws.readyState===1)ws.send(JSON.stringify(o));},
  playing:()=>sources.size>0,
  stop(){for(const a of sources)try{a.stop();}catch(e){}sources.clear();next=0;},
  close(){if(s.closed)return;flush();s.closed=true;s.stop();p.talk=false;p.live=false;try{ws.close();}catch(e){}},
  poke(){if(s.ready&&!sources.size&&Date.now()-quiet>12000){quiet=Date.now();s.send({realtimeInput:{text:'('+LIFE.state(p)+' কিছুক্ষণ সব চুপ। চাইলে নতুন কথা তোলো বা কোনো কাজ করো।)'}});}},
  tell(t){if(s.ready&&Date.now()-(s.told||0)>4000){s.told=quiet=Date.now();s.send({realtimeInput:{text:t}});}}};
 function flush(){if(his.trim())p.history.push('খেলোয়াড়: '+his.trim().slice(0,160));if(mine.trim()){p.history.push('তুমি: '+mine.trim().slice(0,160));said.push(mine.trim().slice(0,90));}
  if(p.history.length){p.met=Date.now();LIFE.keep(p);}said.splice(0,said.length-20);mine='';his='';}
 ws.onopen=()=>s.send({setup:{model:'models/'+model,generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:p.voice}}}},
   systemInstruction:{parts:[{text:persona(p)}]},tools:TOOLS,inputAudioTranscription:{},outputAudioTranscription:{},contextWindowCompression:{slidingWindow:{}}}});
 ws.onmessage=e=>{if(s.closed)return;let m;try{m=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data));}catch(x){return;}
  if(m.setupComplete){problem='';s.ready=true;s.send({realtimeInput:{text:p.history.length?'(লোকটা আবার কাছে এসেছে। আগের কথার সূত্র ধরে কিছু বলো।)':'(একজন লোক তোমার কাছে এলো। নিজের মতো করে কথা শুরু করো।)'}});}
  if(m.toolCall)s.send({toolResponse:{functionResponses:(m.toolCall.functionCalls||[]).map(f=>{const r=LIFE.call(p,f.name);return{id:f.id,name:f.name,response:{result:r}};})}});
  const c=m.serverContent;if(c){
   if(c.interrupted)s.stop();
   if(c.inputTranscription)his+=c.inputTranscription.text||'';
   if(c.outputTranscription){mine+=c.outputTranscription.text||'';sub.textContent=p.name+': '+mine.slice(-140);sub.style.display='block';}
   for(const q of(c.modelTurn&&c.modelTurn.parts)||[])if(q.inlineData){const raw=b64bytes(q.inlineData.data),pcm=new Int16Array(raw.buffer,0,raw.length>>1),ac=audio(),buf=ac.createBuffer(1,pcm.length||1,24000),d=buf.getChannelData(0);
     for(let i=0;i<pcm.length;i++)d[i]=pcm[i]/32768;const a=ac.createBufferSource(),g=ac.createGain();g.gain.value=Math.max(.25,1-Math.hypot(p.x-P1.x,p.z-P1.z)/7);a.buffer=buf;a.connect(g);g.connect(ac.destination);
     next=Math.max(next,ac.currentTime+.05);a.start(next);next+=buf.duration;sources.add(a);p.talk=true;quiet=Date.now();a.onended=()=>{sources.delete(a);quiet=Date.now();if(!sources.size)p.talk=false;};}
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
