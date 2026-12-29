'use strict';
/* এনপিসির জীবন: স্মৃতি, কাজ, মারামারি। খেলোয়াড়ের ফাংশনই এনপিসি ব্যবহার করে। */
const LIFE=(()=>{
const WEEK=7*864e5,KEY='npcMem',rr=(a,b)=>a+Math.random()*(b-a),grown=p=>p.grp==='adult'||p.grp==='old';
/* ---------- স্মৃতি: সীমা নেই; শেষ দেখা থেকে ৭ দিন পরে মুছে যায় ---------- */
let mem={};try{mem=JSON.parse(localStorage[KEY]||'{}')||{};}catch(e){}
for(const k in mem)if(Date.now()-mem[k].last>WEEK)delete mem[k];
const SAVE=['name','sex','grp','age','job','mood','story','dialect','voice','scale','stoop','speed','look','hat','hatCol','beard','history'];
let dirty=true;
function flushMem(){if(!dirty)return;for(;;){try{localStorage[KEY]=JSON.stringify(mem);dirty=false;return;}catch(e){
  /* ফোনের জমানোর জায়গা ভরে গেলে সবচেয়ে পুরোনো কথা বাদ যায় */
  const l=Object.values(mem).sort((a,b)=>b.history.length-a.history.length)[0];if(!l||!l.history.length)return;l.history.splice(0,Math.ceil(l.history.length/4));}}}
function keep(p){if(!p.history.length)return;const o={last:p.met||Date.now()};for(const k of SAVE)o[k]=p[k];mem[p.key]=o;dirty=true;}
function note(p,text){p.history.push(text);p.met=Date.now();keep(p);}
function restore(p){const o=mem[p.key];if(o&&Date.now()-o.last<WEEK){for(const k of SAVE)if(o[k]!==undefined)p[k]=o[k];p.met=o.last;}else delete mem[p.key];
 Object.assign(p,{hp:100,down:0,tilt:0,vy:0,task:null,hold:null,cool:0,anger:0,foe:null,fear:0,built:0,think:rr(5,20),motion:MOTION()});return p;}
/* স্মৃতি মেয়াদ শেষ হলে খেলার মাঝেও ভুলে যায় */
setInterval(()=>{for(const p of NPCS.list.values())if(p.met&&Date.now()-p.met>WEEK){p.history.length=0;delete mem[p.key];p.met=0;dirty=true;}flushMem();},3000);
document.addEventListener('visibilitychange',()=>document.hidden&&flushMem());

/* ---------- খেলোয়াড়ের কোড এনপিসির শরীরে চালানো ---------- */
function as(p,fn,pitch=-.55){const s=[P1.x,P1.y,P1.z,P1.yaw,P1.pitch],act=window.ACT,h=H1,c=carry,w=window.CARRY,n=noise,b=bend,bl=bleed;
 P1.x=p.x;P1.y=p.y;P1.z=p.z;P1.yaw=p.face;P1.pitch=pitch;H1=null;carry=0;window.CARRY=false;window.ACT=k=>p.motion.act(k);bleed=()=>{};N3=null;
 try{return fn();}finally{[P1.x,P1.y,P1.z,P1.yaw,P1.pitch]=s;window.ACT=act;H1=h;carry=c;window.CARRY=w;noise=n;bend=b;bleed=bl;N3=null;}}
const fw=p=>[-Math.sin(p.face),-Math.cos(p.face)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const look=(p,x,z)=>p.face=Math.atan2(-(x-p.x),-(z-p.z));
const say2=(p,t)=>{if(dist(p,P1)<9)say(p.name+' '+t);};
const others=p=>[...NPCS.list.values()].filter(o=>o!==p&&!o.down);
const nearest=(p,l)=>l.sort((a,b)=>dist(p,a)-dist(p,b))[0];
const center=f=>({x:(f.box[0]+f.box[2])/2,z:(f.box[1]+f.box[3])/2,f});
const things=(p,ok)=>nearest(p,furn().filter(f=>!f.held&&!FIXED.test(f.name)&&ok(f)).map(center).filter(o=>dist(p,o)<5));
/* কাছে না থাকলে আগে হেঁটে যায়, তারপর কাজ করে */
function order(p,type,target,run){if(p.down)return 'আমি পড়ে আছি, পারছি না';p.task={type,target,t:0,run};return 'ঠিক আছে, করছি';}

function putDown(p){const h=p.hold;if(!h)return 'হাতে কিছু নেই';const[fx,fz]=fw(p),x=p.x+fx*.75,z=p.z+fz*.75;
 if(walled([x-.15,z-.15,x+.15,z+.15]))return 'এখানে রাখা যাচ্ছে না';
 if(h.cube){const i=Math.floor(x/CS),k=Math.floor(z/CS);let j=0;while(cubes.get([i,j,k].join())>0)j++;cubes.set([i,j,k].join(),h.cube);}
 else{const o=h.o;if(h.isF){o.box=[x-h.w[0],z-h.w[1],x+h.w[0],z+h.w[1]];o.a=0;}o.x=x;o.z=z;o.y=cubeTop(x,z,p.y+1.5);o.vy=0;o.held=false;}
 p.motion.act('drop');p.hold=null;return 'নামিয়ে রাখলাম';}
function pickUp(p){if(p.hold)return 'হাতে আগে থেকেই কিছু আছে';
 const o=things(p,f=>small(f)&&!f.broken);
 if(o&&dist(p,o)<1.6){const f=o.f,q=f.box;f.held=true;p.hold={o:f,isF:true,w:[(q[2]-q[0])/2,(q[3]-q[1])/2]};p.motion.act('pick');return 'তুলে নিলাম';}
 const key=as(p,front);if(key){const h=cubes.get(key);cubes.delete(key);settle(...cpos(key));p.hold={cube:h};p.motion.act('pick');return 'ব্লক তুলে নিলাম';}
 return o?order(p,'pick',o):'তোলার মতো কিছু নেই';}

/* খেলোয়াড় বা অন্য কাউকে ঘুষি */
function punch(p,who){if(!grown(p))return 'আমি ছোট, মারামারি করব না';p.foe=who;p.anger=Math.max(p.anger,8);return 'ঠিক আছে';}
function hit(v,dmg,by){if(v.down)return;if(!grown(v)){v.fear=8;v.foe=null;note(v,by==='player'?'খেলোয়াড় আমাকে মারতে গিয়েছিল, ভয় পেয়ে কেঁদেছি':'বড়দের মারামারি দেখে ভয় পেয়েছি');say2(v,'ভয়ে কাঁদছে 😢');tell(v,'(তোমাকে কেউ মারতে এসেছে। তুমি ছোট, ভয় পেয়ে কাঁদো আর সাহায্য চাও।)');return;}
 v.hp-=dmg;v.hurt=.45;v.task=null;v.anger=20;v.foe=by;
 const a=by==='player'?P1:by;if(a){const dx=v.x-a.x,dz=v.z-a.z,l=Math.hypot(dx,dz)||1;NPCS.step(v,dx/l*.3,dz/l*.3);look(v,a.x,a.z);}
 if(by==='player')note(v,'খেলোয়াড় আমাকে ঘুষি মেরেছে');else if(by)note(v,by.name+' আমাকে মেরেছে');
 if(v.hp<=0){v.down=rr(8,14);v.hp=0;v.foe=null;v.anger=0;if(v.hold)putDown(v);say2(v,'মাটিতে পড়ে গেছে');}
 else{if(v.hp<35||(v.mood==='একটু লাজুক'&&Math.random()<.6)){v.fear=8;v.foe=null;}
  tell(v,`(তোমাকে ${by==='player'?'সামনের লোকটা':by.name} মারল! স্বাস্থ্য ${v.hp|0}। রাগ, ব্যথা বা ভয় থেকে সাথে সাথে বলো; চাইলে punch ফাংশন বা run ফাংশন চালাও।)`);}}
function swing(p,t){p.cool=rr(1.1,1.8);p.motion.act('punch');look(p,t.x,t.z);
 setTimeout(()=>{if(p.down||p.gone||NPCS.paused||dist(p,t)>1.35)return;if(t===P1){HUNT.brawl(5);const dx=P1.x-p.x,dz=P1.z-p.z,l=Math.hypot(dx,dz)||1;P1.x+=dx/l*.25;P1.z+=dz/l*.25;collide();}else hit(t,18,p);},280);}

/* আশেপাশে কিছু ঘটলে যারা দেখেছে তারা মনে রাখে */
function witness(text,x,z){for(const p of NPCS.list.values()){if(p.down||Math.hypot(p.x-x,p.z-z)>5||!NPCS.sees(p))continue;
 if(Date.now()-(p.saw||0)<6000)continue;p.saw=Date.now();note(p,'দেখেছি: '+text);
 if(grown(p)&&/ভাঙ/.test(text)&&Math.random()<(p.mood.includes('রাগী')?.6:.12)){p.anger=8;p.foe='player';}
 tell(p,'(তুমি দেখলে: '+text+'। নিজের স্বভাব অনুযায়ী প্রতিক্রিয়া দাও।)');}}
let tell=()=>{};

/* ---------- AI-এর ফাংশন ---------- */
function call(p,name){
 switch(name){
 case 'place_block':return NPCS.placeBlock(p);
 case 'break_block':{const n=JSON.stringify([...cubes]);as(p,smash);if(n!==JSON.stringify([...cubes]))return 'আঘাত করলাম';const o=things(p,f=>!f.broken&&!f.a);return o?order(p,'break',o):'ভাঙার কিছু নেই';}
 case 'fix_furniture':{const o=things(p,f=>f.broken);return o?order(p,'fix',o):'ভাঙা কিছু নেই';}
 case 'push_block':{if(as(p,pushBlock))return 'ঠেলে দিলাম';const o=things(p,f=>!f.a);return o?order(p,'push',o):'ঠেলার কিছু নেই';}
 case 'tip_furniture':{const o=things(p,f=>!f.a&&!f.broken);return o?order(p,'tip',o):'উল্টানোর কিছু নেই';}
 case 'pick_up':return pickUp(p);
 case 'put_down':return putDown(p);
 case 'punch':return punch(p,'player');
 case 'punch_person':{const t=nearest(p,others(p).filter(o=>grown(o)&&dist(p,o)<6));return t?punch(p,t):'কাছে কেউ নেই';}
 case 'climb':{const[fx,fz]=fw(p);for(const d of[.45,.65,.85]){const x=p.x+fx*d,z=p.z+fz*d,y=topAt(x,z,p.y+1.35).y;if(y>p.y+.3){p.x=x;p.z=z;p.y=y;p.climbing=1;return 'উঠে পড়লাম';}}
   const o=things(p,f=>f.h<=1.3&&!f.a);return o?order(p,'climb',o):'ওঠার কিছু নেই';}
 case 'build_ladder':case 'build_trap':{const w=save.wood,i=save.iron,n=save.objs.length;save.wood=save.iron=99;as(p,()=>put(name==='build_ladder'?'ladder':'trap',0,0));save.wood=w;save.iron=i;store();return save.objs.length>n?'বসালাম':'জায়গা নেই';}
 case 'run':p.task={type:'run',t:0,run:true};return 'দৌড়াচ্ছি';
 case 'jump':if(p.vy===0&&!p.down)p.vy=4.2;return 'লাফ দিলাম';
 case 'open_door':{const R=p.R;if(R.locked)return 'দরজায় তালা';return order(p,'door',{x:R.door.x,z:R.door.z});}
 case 'wait':p.task=null;p.foe=null;p.anger=0;p.mode='stay';return 'থামলাম';
 case 'follow_player':p.mode='follow';return 'আসছি';
 case 'stay_here':p.mode='stay';return 'থাকলাম';}
 return 'এটা পারি না';}

function finish(p,k){const o=k.target,f=o&&o.f;if(o)look(p,o.x,o.z);
 if(k.type==='pick')pickUp(p);
 else if(k.type==='break'){p.motion.act('punch');thud();f.hp=(f.hp||3)-1;if(f.hp<=0&&!f.broken)breakIt(f);else if(!f.broken){k.t=0;return;}}
 else if(k.type==='fix'){p.motion.act('pick');f.broken=false;f.hp=3;f.h=f.h0b;}
 else if(k.type==='push'){p.motion.act('shove');const[fx,fz]=fw(p),dx=Math.abs(fx)>Math.abs(fz)?Math.sign(fx)*.35:0,dz=dx?0:Math.sign(fz)*.35,q=[f.box[0]+dx,f.box[1]+dz,f.box[2]+dx,f.box[3]+dz];if(!blocked(q,f)){f.box=q;f.x+=dx;f.z+=dz;scrape();}}
 else if(k.type==='tip')as(p,tip);
 else if(k.type==='climb'){const y=(f.y||0)+f.h;p.x=o.x;p.z=o.z;p.y=y;p.climbing=1;}
 else if(k.type==='door'){const key=p.R.key,s=doors[key]||(doors[key]={open:false,a:0});s.open=true;Snd.play('door_creak_slow_01',.4);}
 p.task=null;}
/* দূরের (AI ছাড়া) মানুষের সাধারণ বুদ্ধি */
function idea(p){p.think=rr(10,25);if(p.live||p.talk||p.task||p.mode==='follow')return;const r=Math.random();
 if(p.hold)return putDown(p);
 if(r<.3&&p.built<6)NPCS.placeBlock(p);else if(r<.38)call(p,'break_block');else if(r<.46)call(p,'fix_furniture');else if(r<.52)pickUp(p);else if(r<.56)call(p,'push_block');
 else if(r<.6&&grown(p)){const t=nearest(p,others(p).filter(o=>grown(o)&&dist(p,o)<3));if(t&&Math.random()<.5){punch(p,t);p.anger=4;}}}
function walk(p,dt,x,z,fast){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)||1,v=Math.min(d,p.speed*(fast?2.3:1)*dt);
 p.face=Math.atan2(-dx,-dz);let ok=NPCS.step(p,dx/d*v,dz/d*v);if(!ok)ok=NPCS.step(p,-dz/d*v,dx/d*v);
 if(ok){p.walking=true;p.runK=fast?1:0;p.phase=(p.phase+dt*p.speed*(fast?2.3:1)/((fast?2.9:1.5)*p.scale))%1;}return ok;}
/* true ফেরত দিলে এই ফ্রেমে npc.js-এর সাধারণ হাঁটা বন্ধ থাকে */
function move(p,dt){p.walking=false;p.cool-=dt;p.hurt=Math.max(0,(p.hurt||0)-dt);p.anger-=dt;p.fear-=dt;
 const floor=topAt(p.x,p.z,p.y+.05).y;p.vy-=12*dt;p.y=Math.max(floor,p.y+p.vy*dt);if(p.y===floor)p.vy=0;p.climbing=Math.max(0,(p.climbing||0)-dt*1.5);
 const busy=()=>{p.blend+=((p.walking?1:0)-p.blend)*Math.min(1,dt*6);return true;};
 p.tilt+=((p.down?1:0)-p.tilt)*Math.min(1,dt*5);
 if(p.down){p.down-=dt;if(p.down<=0){p.down=0;p.hp=60;note(p,'মাটিতে পড়ে গিয়েছিলাম, এখন উঠেছি');}return busy();}
 const ghost=ghosts.find(g=>Math.hypot(g.x-p.x,g.z-p.z)<5);
 if(ghost){if(!p.scared){p.scared=true;note(p,'ভূত দেখে খুব ভয় পেয়েছি');say2(p,'ভয়ে চিৎকার করছে 😱');tell(p,'(খুব কাছে ভূত! ভয় পাও, কান্না বা চিৎকার করো, পালাও।)');}p.fear=3;p.from=ghost;}else if(p.fear<=0)p.scared=false;
 if(p.fear>0){const a=p.from&&ghost?p.from:P1,dx=p.x-a.x,dz=p.z-a.z,l=Math.hypot(dx,dz)||1;if(l<6)walk(p,dt,p.x+dx/l,p.z+dz/l,true);return busy();}
 if(p.foe&&p.anger>0){const t=p.foe==='player'?P1:p.foe;if(t.down||t.gone||dist(p,t)>9)p.foe=null;else{if(dist(p,t)>1.05)walk(p,dt,t.x,t.z,true);else{look(p,t.x,t.z);if(p.cool<=0)swing(p,t);}return busy();}}
 else p.foe=null;
 const k=p.task;
 if(k){k.t+=dt;if(k.type==='run'){k.a??=rr(0,6.28);if(!walk(p,dt,p.x+Math.cos(k.a),p.z+Math.sin(k.a),true))k.a+=2;if(k.t>4)p.task=null;}
  else{if(dist(p,k.target)>1.25&&k.t<6)walk(p,dt,k.target.x,k.target.z,k.run);else if(k.t>.7){if(dist(p,k.target)<2)finish(p,k);else p.task=null;}}
  return busy();}
 p.think-=dt;if(p.think<=0)idea(p);return false;}

/* ---------- AI-কে পাঠানো অবস্থা ---------- */
function state(p){const near=others(p).filter(o=>dist(p,o)<5).map(o=>o.name),broken=furn().filter(f=>f.broken&&Math.hypot(f.x-p.x,f.z-p.z)<5).length;
 return `অবস্থা: তোমার স্বাস্থ্য ${p.hp|0}/১০০; সামনের লোকটা ${dist(p,P1).toFixed(1)} মিটার দূরে; কাছে ${near.join(', ')||'আর কেউ নেই'}; কাছে ভাঙা আসবাব ${broken}টা; হাতে ${p.hold?'জিনিস আছে':'কিছু নেই'}${p.foe?'; তুমি মারামারিতে আছ':''}${p.scared?'; ভূত কাছে':''}।`;}

/* ---------- খেলোয়াড়ের ঘুষি ---------- */
const front2=()=>{const[fx,fz]=fwd();return nearest(P1,[...NPCS.list.values()].filter(p=>{const d=dist(p,P1);return d<1.35&&!p.down&&Math.abs(p.y-P1.y)<1&&((p.x-P1.x)*fx+(p.z-P1.z)*fz)/(d||1)>.6;}));};
rebind('bSmash',()=>{const v=front2();if(v){ACT('punch');grunt();setTimeout(()=>{hit(v,25,'player');witness('খেলোয়াড় '+v.name+'-কে মারল',v.x,v.z);},250);return;}
 const before=()=>JSON.stringify([[...cubes],furn().filter(f=>f.broken).length]),a=before();smash();if(a!==before())witness('খেলোয়াড় জিনিস ভাঙছে',P1.x,P1.z);});
$('bSmash').innerHTML='<svg viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6zM12.5 9.5L3 19l2 2 9.5-9.5"/></svg>';
const tip0=tip;tip=function(){const real=window.ACT;tip0();if(P1.x&&real===playerAct)witness('খেলোয়াড় আসবাব উল্টে ভাঙচুর করছে',P1.x,P1.z);};
const playerAct=window.ACT;
rebind('bDrop',()=>tip());

/* হাতে ধরা জিনিস আঁকা */
const dr=draw;draw=()=>{dr();const u=world.u;gl.useProgram(world.p);for(const p of NPCS.list.values()){const h=p.hold;if(!h||dist(p,P1)>25)continue;
 const[fx,fz]=fw(p),m=h.cube?FULL:fmesh(h.o.name),s=h.cube?.6:S*.38/Math.max(...dims(h.o));
 gl.uniformMatrix4fv(u.uM,false,mat(p.x+fx*.45-(h.cube?.18:0),p.y+.85*p.scale,p.z+fz*.45-(h.cube?.18:0),p.face,s));gl.uniform1f(u.uAmb,1);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}gl.bindVertexArray(null);};
return{restore,keep,note,move,call,hit,state,witness,flush:flushMem,set tell(f){tell=f;},leave(p){if(p.hold)putDown(p);keep(p);}};
})();
