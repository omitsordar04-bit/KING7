'use strict';
/* এনপিসির জীবন: স্মৃতি, কাজ, মারামারি। খেলোয়াড়ের ফাংশনই এনপিসি ব্যবহার করে। */
const LIFE=(()=>{
const WEEK=7*864e5,KEY='npcMem',rr=(a,b)=>a+Math.random()*(b-a),grown=p=>p.grp==='adult'||p.grp==='old';
/* ---------- স্মৃতি: সীমা নেই; শেষ দেখা থেকে ৭ দিন পরে মুছে যায় ---------- */
let mem={};try{mem=JSON.parse(localStorage[KEY]||'{}')||{};}catch(e){}
for(const k in mem)if(Date.now()-mem[k].last>WEEK)delete mem[k];
const SAVE=['lines','galis','name','sex','grp','age','job','mood','story','dialect','voice','scale','stoop','speed','look','hat','hatCol','beard','history'];
let dirty=true;
function flushMem(){if(!dirty)return;for(;;){try{localStorage[KEY]=JSON.stringify(mem);dirty=false;return;}catch(e){
  /* ফোনের জমানোর জায়গা ভরে গেলে সবচেয়ে পুরোনো কথা বাদ যায় */
  const l=Object.values(mem).sort((a,b)=>b.history.length-a.history.length)[0];if(!l||!l.history.length)return;l.history.splice(0,Math.ceil(l.history.length/4));}}}
/* কণ্ঠ: লিঙ্গ আর বয়স থেকেই ঠিক হয়, তাই আর বদলায় না */
const VOICES={f:{kid:['Leda','Zephyr'],teen:['Leda','Zephyr','Laomedeia'],adult:['Kore','Aoede','Despina','Callirrhoe','Autonoe','Sulafat'],old:['Gacrux','Vindemiatrix']},
 m:{kid:['Puck'],teen:['Puck','Zubenelgenubi','Sadachbia'],adult:['Fenrir','Orus','Iapetus','Achird','Umbriel','Enceladus'],old:['Algenib','Charon','Rasalgethi']}};
function voiceFor(p){let h=0;for(const c of p.key+p.name)h=h*31+c.charCodeAt(0)|0;const l=VOICES[p.sex][p.grp];return l[Math.abs(h)%l.length];}
function keep(p){if(!p.history.length)return;const o={last:p.met||Date.now()};for(const k of SAVE)o[k]=p[k];mem[p.key]=o;dirty=true;}
function note(p,text){p.history.push(text);p.met=Date.now();keep(p);}
function restore(p){const o=mem[p.key];if(o&&Date.now()-o.last<WEEK){for(const k of SAVE)if(o[k]!==undefined)p[k]=o[k];p.met=o.last;}else delete mem[p.key];
 p.lines=p.lines||[];p.galis=p.galis||[];Object.assign(p,{plan:null,path:null,stun:0,kx:0,kz:0,fall:0,combo:0,lastHit:0,defend:null,buddy:null,hp:100,down:0,tilt:0,vy:0,task:null,hold:null,cool:0,anger:0,foe:null,fear:0,built:0,think:rr(5,20),motion:MOTION()});return p;}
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
const soft=(p,x,z,dt)=>{const d=Math.atan2(-(x-p.x),-(z-p.z))-p.face,a=Math.atan2(Math.sin(d),Math.cos(d));
 p.turnT=Math.abs(a)>(p.sit>0?.85:1.22)?(p.turnT||0)+dt:0;if(p.turnT>.5||(p.turning&&Math.abs(a)>.3)){p.turning=true;p.face+=a*Math.min(1,dt*6);}else p.turning=false;};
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
/* বাচ্চাকে মারলে সে ডাকে, কাছের বড়রা তেড়ে আসে */
function callElders(kid){const l=[...NPCS.list.values()].filter(o=>grown(o)&&!o.down&&dist(o,kid)<28).sort((a,b)=>dist(kid,a)-dist(kid,b)).slice(0,2);
 if(!l.length)return;say2(kid,'চিৎকার করে বড়দের ডাকছে: বাঁচাও! আমাকে মারছে!');
 for(const a of l){a.defend=kid.name;a.foe='player';a.anger=45;a.fear=0;a.task=null;a.plan=null;a.path=null;a.landed=0;
  note(a,'খেলোয়াড় ছোট '+kid.name+'-কে মেরেছে, আমি ওকে বাঁচাতে তেড়ে গেছি');
  tell(a,'(খেলোয়াড় বাচ্চা '+kid.name+'-কে মেরেছে! তুমি রেগে তেড়ে এসেছ। জিজ্ঞেস করো কেন বাচ্চার গায়ে হাত দিল, বকা দাও।)');}}
function hit(v,dmg,by){if(v.down)return;
 const a=by==='player'?P1:by,dx=v.x-a.x,dz=v.z-a.z,l=Math.hypot(dx,dz)||1,shove=f=>{v.kx=dx/l*f;v.kz=dz/l*f;};
 v.task=null;v.plan=null;v.path=null;look(v,a.x,a.z);
 if(!grown(v)){v.fear=10;v.foe=null;v.stun=.6;v.hurt=.6;shove(3);v.motion.act('flinch');note(v,by==='player'?'খেলোয়াড় আমাকে মেরেছে, ব্যথা পেয়ে কেঁদেছি':'বড়দের মারামারিতে ব্যথা পেয়েছি');say2(v,'ব্যথায় কাঁদছে 😢');tell(v,'(তোমাকে মারা হয়েছে। তুমি ছোট, ভয় পেয়ে কাঁদো আর বড়দের ডাকো।)');if(by==='player')callElders(v);return;}
 /* কখনো হাত তুলে আটকায় */
 const blocked_=v.stun<=0&&v.fear<=0&&Math.random()<.22;
 v.foe=by;v.anger=Math.max(v.anger,20);
 if(blocked_){v.motion.act('guard');v.hp-=dmg*.2;shove(1.2);v.cool=Math.min(v.cool,.5);say2(v,'হাত দিয়ে ঘুষি আটকাল');return;}
 const now=Date.now();v.combo=now-v.lastHit<2600?v.combo+1:1;v.lastHit=now;
 const head=Math.random()<.45,power=dmg*(head?1.25:1);
 v.hp-=power;v.stun=head?.7:.5;v.hurt=head?.2:.5;v.cool=Math.max(v.cool,v.stun+.3);shove(2.5+power*.09);v.motion.act(head?'flinch':'gut');
 if(by==='player')note(v,'খেলোয়াড় আমাকে ঘুষি মেরেছে');else note(v,by.name+' আমাকে মেরেছে');
 const out=v.hp<=0;
 if(out||v.combo>=3){v.down=out?rr(10,16):rr(3,5);v.hp=Math.max(v.hp,0);v.combo=0;v.stun=0;v.fall=1.5;shove(5);if(out){v.foe=null;v.anger=0;v.defend=null;}if(v.hold)putDown(v);Snd.play('stinger_hit_low_02',.7);say2(v,'ঘুষি খেয়ে মাটিতে পড়ে গেল');return;}
 if(!v.defend&&(v.hp<35||(v.mood==='একটু লাজুক'&&Math.random()<.6))){v.fear=8;v.foe=null;}
 tell(v,`(তোমাকে ${by==='player'?'সামনের লোকটা':by.name} ${head?'মুখে':'পেটে'} ঘুষি মারল! স্বাস্থ্য ${v.hp|0}। ব্যথার শব্দ করে সাথে সাথে বলো।)`);}
function swing(p,t){p.cool=rr(.9,1.9);const kind=Math.random()<.3?'hook':'punch';p.motion.act(kind);look(p,t.x,t.z);
 setTimeout(()=>{if(p.down||p.gone||p.stun>0||NPCS.paused||dist(p,t)>1.4)return;
  if(t===P1){if(Math.random()<.2){say2(p,'ঘুষি ফসকে গেল');return;}
   const strong=kind==='hook';HUNT.brawl(strong?8:5);const dx=P1.x-p.x,dz=P1.z-p.z,l=Math.hypot(dx,dz)||1,f=strong?.45:.25;P1.x+=dx/l*f;P1.z+=dz/l*f;P1.yaw+=rr(-.22,.22);P1.pitch+=rr(.08,.2);collide();Snd.play('stinger_hit_low_01',.6);
   if(p.defend&&++p.landed>=4){p.foe=null;p.anger=0;p.defend=null;say2(p,'শাসিয়ে থামল');tell(p,'(তুমি লোকটাকে উচিত শিক্ষা দিয়েছ। শাসাও: আর কখনো বাচ্চার গায়ে হাত না দেয়।)');}}
  else hit(t,14,p);},kind==='hook'?300:230);}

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
/* দূরের (AI ছাড়া) মানুষের সাধারণ বুদ্ধি: শুধু ঘরে থাকলে */
function idea(p){p.think=rr(15,35);if(p.live||p.talk||p.task||p.mode==='follow')return;const r=Math.random();
 if(p.hold)return putDown(p);
 if(r<.08&&p.built<3)NPCS.placeBlock(p);else if(r<.3)call(p,'fix_furniture');else if(r<.42)pickUp(p);else if(r<.48)call(p,'push_block');}
function walk(p,dt,x,z,fast){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)||1,v=Math.min(d,p.speed*(fast?2.3:1)*dt);
 p.face=Math.atan2(-dx,-dz);let ok=NPCS.step(p,dx/d*v,dz/d*v);if(!ok)ok=NPCS.step(p,-dz/d*v,dx/d*v);
 if(ok){p.walking=true;p.runK=fast?1:0;p.phase=(p.phase+dt*p.speed*(fast?2.3:1)/((fast?2.9:1.5)*p.scale))%1;}return ok;}
function openNear(p){for(const b of blocks.values())for(const R of b.rooms){if(R.locked)continue;const d=R.door;if(Math.abs(d.x-p.x)<1.1&&Math.abs(d.z-p.z)<1.1){const s=doors[R.key]||(doors[R.key]={open:false,a:0});if(!s.open){s.open=true;Snd.play('door_creak_slow_01',dist(p,P1)<8?.3:0);}}}}
/* রাস্তা ধরে হাঁটা। ফেরত: 'go' চলছে, 'done' পৌঁছেছে, 'fail' রাস্তা নেই */
function goTo(p,dt,x,z,fast){if(Math.hypot(x-p.x,z-p.z)<.6)return 'done';
 p.repath=(p.repath||0)-dt;
 if(!p.path||p.repath<=0||Math.hypot(p.goal[0]-x,p.goal[1]-z)>1){p.path=PATH.find(p.x,p.z,x,z,.27*p.scale);p.goal=[x,z];p.repath=rr(3,5);p.stuck=0;if(!p.path){p.repath=0;return 'fail';}}
 while(p.path.length&&Math.hypot(p.path[0][0]-p.x,p.path[0][1]-p.z)<.25)p.path.shift();
 if(!p.path.length){p.path=null;return 'done';}
 openNear(p);const ox=p.x,oz=p.z;walk(p,dt,p.path[0][0],p.path[0][1],fast);
 if(Math.hypot(p.x-ox,p.z-oz)<p.speed*dt*.2){p.stuck+=dt;if(p.stuck>1.5){p.path=null;return 'fail';}}else p.stuck=0;
 return 'go';}

/* ---------- নিজের মতো দিন: ঘর, কাজ, ঘোরা, প্রতিবেশী, দোকান, ফেরা ---------- */
const pk=a=>a[Math.random()*a.length|0];
const roadSpot=(p,far)=>{for(let n=0;n<8;n++){let x=p.R.x+rr(-far,far),z=p.R.z+rr(-far,far);if(Math.random()<.5)x=Math.floor(x/P)*P+rr(.8,2.2);else z=Math.floor(z/P)*P+rr(.8,2.2);
  if(Math.hypot(x,z)<RADIUS-4&&!NPCS.boxes({x,z}).some(q=>x>q[0]-.4&&x<q[2]+.4&&z>q[1]-.4&&z<q[3]+.4))return[x,z];}return null;};
const DO={walk:['হাঁটতে বেরিয়েছে',0],work:['কাজে গেছে',1],play:['খেলতে গেছে',1],sit:['বাইরে দাঁড়িয়ে হাওয়া খাচ্ছে',1],visit:['প্রতিবেশীর বাসায় যাচ্ছে',1],shop:['দোকানে যাচ্ছে',1],home:['বাসায় ফিরছে',0]};
function newPlan(p){const shops=AI_CONFIG.SHOPS||[],opts=['walk','walk','sit','visit',p.grp==='kid'||p.grp==='teen'?'play':'work'];if(shops.length)opts.push('shop','shop');
 let kind=pk(opts),to=null;
 if(kind==='shop'){const s=pk(shops);to=[s.x,s.z];}
 else if(kind==='visit'){const l=[];for(const b of blocks.values())for(const R of b.rooms)if(R!==p.R&&!R.locked&&Math.hypot(R.x-p.R.x,R.z-p.R.z)<20)l.push(R);
   if(l.length){const R=pk(l);to=[R.x+rr(2,4),R.z+rr(2,4)];}}
 else to=roadSpot(p,kind==='work'?18:12);
 if(!to)return;p.plan={kind,to,legs:kind==='walk'?2+(Math.random()*3|0):1,wait:0};p.path=null;
 if(kind==='walk'&&Math.random()<.5){const o=others(p).find(o=>!o.plan&&!o.foe&&!o.live&&o.mode!=='follow'&&dist(p,o)<10);
  if(o){o.plan={kind:'with',of:p,wait:0};o.path=null;p.buddy=o;o.buddy=p;}}}
function endPlan(p){const o=p.buddy;if(o){o.buddy=null;p.buddy=null;if(o.plan&&o.plan.of===p)goHome(o);}}
function goHome(p){endPlan(p);p.path=null;p.plan={kind:'home',to:[p.R.x+rr(1.5,4.5),p.R.z+rr(1.5,4.5)],legs:1,wait:0};}

/* হাঁটতে হাঁটতে নিজেদের গল্প (লেখা) */
const OPEN=['শুনছিস,','আরে জানো,','একটা কথা কই,','আচ্ছা,','ওই শোন,','ভাবতেছিলাম,','হঠাৎ মনে পড়ল,','কাল রাতে,'],
 TOPIC=['আজকে বাজারে মাছের যা দাম','বিদ্যুৎ আবার কখন যাবে কে জানে','আমাদের গলিতে রাতে কী জানি শব্দ হয়','দুপুরে খিচুড়ি খাইতে মন চায়','বৃষ্টি নামলে রাস্তা পুরা নদী','কালকের খেলাটা দেখার মতো ছিল','পাশের বাসার বিড়ালটা আবার ঢুকছিল','নতুন দোকান নাকি হবে এইখানে','গ্রামে যাওয়ার টিকিটই পাই না','আমার চশমাটা খুঁজে পাইতেছি না','ছাদের গাছে ফুল ধরছে','ঘুমটা একদম হয় নাই','চায়ের সাথে সিঙ্গারা হইলে জমত','ভূতের কথা শুনলেই গা ছমছম করে'],
 REPLY=['হ, আমিও তাই ভাবি','যাহ, কী কও!','তাই নাকি? তারপর?','আরে বাদ দাও তো','হাহা, ঠিকই কইছ','আমারে আগে কও নাই ক্যান?','আচ্ছা দেখা যাবে','তুমি পারোও বটে','চলো, যাইতে যাইতে শুনি','সত্যি? বিশ্বাস হয় না'];
const used=[],fresh=a=>{const l=a.filter(x=>!used.includes(x)),v=pk(l.length?l:a);used.push(v);if(used.length>14)used.shift();return v;};
let lastChat=0;
function chat(a,b,dt){a.chatT=(a.chatT??rr(2,6))-dt;if(a.chatT>0)return;a.chatT=rr(7,14);
 if(dist(a,P1)>6||a.live||b.live||Date.now()-lastChat<6000||!NPCS.sees(a))return;lastChat=Date.now();
 const line=fresh(OPEN)+' '+fresh(TOPIC);say(a.name+': '+line);a.talk=true;setTimeout(()=>{a.talk=false;if(!b.gone&&!b.down&&!b.live&&!NPCS.paused){say(b.name+': '+fresh(REPLY));b.mouthUntil=performance.now()+2200;}},2600);}

/* true ফেরত দিলে এই ফ্রেমে npc.js-এর সাধারণ হাঁটা বন্ধ থাকে */
function move(p,dt){p.walking=false;p.cool-=dt;p.hurt=Math.max(0,(p.hurt||0)-dt);p.anger-=dt;p.fear-=dt;p.stun=Math.max(0,p.stun-dt);
 const floor=topAt(p.x,p.z,p.y+.05).y;p.vy-=12*dt;p.y=Math.max(floor,p.y+p.vy*dt);if(p.y===floor)p.vy=0;p.climbing=Math.max(0,(p.climbing||0)-dt*1.5);
 if(p.kx||p.kz){NPCS.step(p,p.kx*dt,p.kz*dt);const k=Math.exp(-8*dt);p.kx*=k;p.kz*=k;if(Math.hypot(p.kx,p.kz)<.1)p.kx=p.kz=0;}
 const busy=()=>{p.blend+=((p.walking?1:0)-p.blend)*Math.min(1,dt*6);return true;};
 /* পড়ে দ্রুত, ওঠে ধীরে */
 if(p.down){p.fall+=dt*7;p.tilt=Math.min(1,p.tilt+p.fall*dt);p.down-=dt;if(p.down<=0){p.down=0;p.fall=0;p.hp=Math.max(p.hp,55);p.hurt=1.4;p.stun=1.4;note(p,'মাটিতে পড়ে গিয়েছিলাম, এখন উঠেছি');tell(p,'(তুমি ব্যথা নিয়ে আস্তে আস্তে উঠে দাঁড়ালে। কিছু বলো।)');}return busy();}
 p.tilt=Math.max(0,p.tilt-dt*1.1);
 if(p.stun>0)return busy();
 if(GAZE.alert(p,dt))return busy();
 const ghost=ghosts.find(g=>Math.hypot(g.x-p.x,g.z-p.z)<5);
 if(ghost){if(!p.scared){p.scared=true;note(p,'ভূত দেখে খুব ভয় পেয়েছি');say2(p,'ভয়ে চিৎকার করছে 😱');GAZE.noise(p.x,p.z,3);tell(p,'(খুব কাছে ভূত! ভয় পাও, কান্না বা চিৎকার করো, পালাও।)');}p.fear=3;p.from=ghost;}else if(p.fear<=0)p.scared=false;
 if(p.fear>0){endPlan(p);p.plan=null;const a=p.from&&ghost?p.from:P1,dx=p.x-a.x,dz=p.z-a.z,l=Math.hypot(dx,dz)||1;if(l<6)walk(p,dt,p.x+dx/l,p.z+dz/l,true);return busy();}
 if(p.foe&&p.anger>0){endPlan(p);p.plan=null;const t=p.foe==='player'?P1:p.foe;if(t.down||t.gone||dist(p,t)>(p.defend?34:12)){p.foe=null;p.defend=null;}
   else{if(dist(p,t)>1.1||(t===P1&&!NPCS.sees(p))){if(goTo(p,dt,t.x,t.z,true)==='fail'&&dist(p,t)<2)walk(p,dt,t.x,t.z,true);}else{look(p,t.x,t.z);if(p.cool<=0)swing(p,t);}return busy();}}
 else{p.foe=null;p.defend=null;}
 const k=p.task;
 if(k){k.t+=dt;if(k.type==='run'){k.a??=rr(0,6.28);if(!walk(p,dt,p.x+Math.cos(k.a),p.z+Math.sin(k.a),true))k.a+=2;if(k.t>4)p.task=null;}
  else{if(dist(p,k.target)>1.25&&k.t<6)walk(p,dt,k.target.x,k.target.z,k.run);else if(k.t>.7){if(dist(p,k.target)<2)finish(p,k);else p.task=null;}}
  return busy();}
 if(p.mode==='follow'){endPlan(p);p.plan=null;if(dist(p,P1)>1.6){goTo(p,dt,P1.x,P1.z,dist(p,P1)>3);return busy();}soft(p,P1.x,P1.z,dt);return busy();}
 /* খেলোয়াড় সামনে এলে থেমে তার দিকে ফেরে */
 if((p.talk&&p.live)||(dist(p,P1)<2.2&&NPCS.sees(p))){soft(p,P1.x,P1.z,dt);return busy();}
 const q=p.plan;
 if(!q){p.rest=(p.rest??rr(1,25))-dt;if(p.rest<=0){p.rest=rr(15,45);if(!p.R.locked){if(NPCS.roomAt(p.x,p.z)!==p.R.key)goHome(p);else newPlan(p);}}
   p.think-=dt;if(!p.plan&&p.think<=0)idea(p);return false;}
 if(q.kind==='with'){const o=q.of;if(o.gone||o.down||o.buddy!==p){p.buddy=null;goHome(p);return busy();}if(dist(p,o)>1.2)goTo(p,dt,o.x,o.z,dist(p,o)>3);return busy();}
 if(p.buddy){chat(p,p.buddy,dt);if(dist(p,p.buddy)>5&&dist(p,p.buddy)<12){soft(p,p.buddy.x,p.buddy.z,dt);return busy();}}
 if(q.wait>0){q.wait-=dt;if(q.wait<=0){if(q.kind==='home')p.plan=null;else if(--q.legs>0){const to=roadSpot(p,12);if(to){q.to=to;p.path=null;}else goHome(p);}else goHome(p);}return busy();}
 const r=goTo(p,dt,q.to[0],q.to[1],false);
 if(r==='done')q.wait=q.kind==='home'?.1:q.kind==='walk'?rr(1,4):rr(10,30);
 else if(r==='fail'){if(q.kind==='home'){p.plan=null;p.rest=rr(3,8);}else goHome(p);}
 return busy();}
const doing=p=>p.plan?(p.plan.kind==='with'?p.plan.of.name+'-এর সাথে গল্প করতে করতে হাঁটছ':'তুমি '+DO[p.plan.kind][0].replace('েছে','েছ')):'তুমি নিজের মতো আছ';

/* ---------- AI-কে পাঠানো অবস্থা ---------- */
function state(p){const near=others(p).filter(o=>dist(p,o)<5).map(o=>o.name),broken=furn().filter(f=>f.broken&&Math.hypot(f.x-p.x,f.z-p.z)<5).length;
 return `অবস্থা: ${doing(p)}, ${NPCS.roomAt(p.x,p.z)?'ঘরের ভেতরে':'বাইরে রাস্তায়'}; তোমার স্বাস্থ্য ${p.hp|0}/১০০; সামনের লোকটা ${dist(p,P1).toFixed(1)} মিটার দূরে; কাছে ${near.join(', ')||'আর কেউ নেই'}; কাছে ভাঙা আসবাব ${broken}টা; হাতে ${p.hold?'জিনিস আছে':'কিছু নেই'}${p.foe?'; তুমি মারামারিতে আছ':''}${p.scared?'; ভূত কাছে':''}।`;}

/* ---------- খেলোয়াড়ের ঘুষি ---------- */
const front2=()=>{const[fx,fz]=fwd();return nearest(P1,[...NPCS.list.values()].filter(p=>{const d=dist(p,P1);return d<1.35&&!p.down&&Math.abs(p.y-P1.y)<1&&((p.x-P1.x)*fx+(p.z-P1.z)*fz)/(d||1)>.6;}));};
let lastSwing=0;
rebind('bSmash',()=>{if(Date.now()-lastSwing<420)return;const v=front2();if(v){lastSwing=Date.now();ACT('punch');grunt();setTimeout(()=>{if(v.gone||v.down||dist(v,P1)>1.6)return;hit(v,rr(14,24),'player');SFX.punch();witness('খেলোয়াড় '+v.name+'-কে মারল',v.x,v.z);},250);return;}
 const before=()=>JSON.stringify([[...cubes],furn().filter(f=>f.broken).length]),a=before();smash();if(a!==before())witness('খেলোয়াড় জিনিস ভাঙছে',P1.x,P1.z);});
$('bSmash').innerHTML='<svg viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6zM12.5 9.5L3 19l2 2 9.5-9.5"/></svg>';
const tip0=tip;tip=function(){const real=window.ACT;tip0();if(P1.x&&real===playerAct)witness('খেলোয়াড় আসবাব উল্টে ভাঙচুর করছে',P1.x,P1.z);};
const playerAct=window.ACT;
rebind('bDrop',()=>tip());

/* হাতে ধরা জিনিস আঁকা */
const dr=draw;draw=()=>{dr();const u=world.u;gl.useProgram(world.p);for(const p of NPCS.list.values()){const h=p.hold;if(!h||dist(p,P1)>25)continue;
 const[fx,fz]=fw(p),m=h.cube?FULL:fmesh(h.o.name),s=h.cube?.6:S*.38/Math.max(...dims(h.o));
 gl.uniformMatrix4fv(u.uM,false,mat(p.x+fx*.45-(h.cube?.18:0),p.y+.85*p.scale,p.z+fz*.45-(h.cube?.18:0),p.face,s));gl.uniform1f(u.uAmb,1);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}gl.bindVertexArray(null);};
return{voiceFor,restore,keep,note,move,call,hit,state,witness,flush:flushMem,set tell(f){tell=f;},leave(p){if(p.hold)putDown(p);keep(p);}};
})();
