'use strict';
/* কাজ = ছোট ধাপের সারি। জিনিসের তথ্য এক জায়গায়, তোলা/রাখা/খাওয়া/বসা সব এই এক সিস্টেমে */
const TASK=(()=>{
/* grip: কত উঁচুতে ধরে, out: কতটা সামনে, eat: খাওয়া যায়, sit: বসা যায়
   বসার জিনিস: h আসনের উচ্চতা, z আসনের মাঝ থেকে কোমর কতটা সামনে, foot পা রাখার উচ্চতা, lean সামনে ঝোঁকা */
const ITEMS={bread_eggs:{grip:.95,out:.3,eat:1},breakfast:{grip:.95,out:.3,eat:1},drinks:{grip:.95,out:.3,eat:1},snacks:{grip:.95,out:.3,eat:1},
 counter:{grip:.92,out:.25},'চেয়ার':{sit:1,out:.58,h:.47,z:0,foot:0,lean:0},'টুল':{sit:1,out:.56,h:.82,z:0,foot:.38,lean:.08},'টয়লেট':{sit:1,out:.84,h:.58,z:.28,foot:0,lean:.22}};
/* ঘরের আসবাবের নাম ইংরেজি মডেলের নাম, তাই আগে ধরনটা বের করতে হয় */
const kindOf=n=>/Toilet/.test(n)?'টয়লেট':/^Chair/.test(n)?'চেয়ার':/^Stool/.test(n)?'টুল':n;
const item=k=>ITEMS[k]||{grip:.95,out:.3};
const soft=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const face=(p,x,z,dt)=>{const a=Math.atan2(p.x-x,p.z-z)-p.face,d=Math.atan2(Math.sin(a),Math.cos(a));p.face+=d*Math.min(1,dt*8);return Math.abs(d)<.12;};
const near=(p,x,z,o)=>{const d=Math.hypot(p.x-x,p.z-z)||1;return[x+(p.x-x)/d*o,z+(p.z-z)/d*o];};
const hold=(p,at,w,c)=>{if(!p.reach||p.reach.at!==at)p.reach={at,w,carry:c};p.reach.w=w;p.reach.carry=c;};
/* প্রতিটা ধাপ শেষ হলে true দেয়, তখনই পরের ধাপ */
const STEP={
 walk(p,s,dt){if(!s.to){const d=Math.hypot(s.x-p.x,s.z-p.z)||1;s.to=[s.x+(p.x-s.x)/d*s.out,s.z+(p.z-s.z)/d*s.out];s.path=PATH.find(p.x,p.z,s.to[0],s.to[1],.25)||[];}
  /* বসতে গিয়ে সামনে পৌঁছাতে না পারলে কাজটা বাদ, নইলে ফাঁকা জায়গায় বসে পড়বে */
  const done=()=>{p.blend=0;if(s.f&&Math.hypot(p.x-s.to[0],p.z-s.to[1])>.2)p.task.length=1;return true;};
  const n=s.path[0]||s.to,dx=n[0]-p.x,dz=n[1]-p.z,d=Math.hypot(dx,dz);
  if(!s.path.length&&d<.12||s.t>15)return done();
  if(d<.2&&s.path.length){s.path.shift();return false;}
  const v=Math.min(d,dt);if(!NPCS.step(p,dx/d*v,dz/d*v)&&!s.path.length)return done();
  face(p,n[0],n[1],dt);p.blend=1;p.phase=(p.phase+dt*.8)%1;return false;},
 turn(p,s,dt){p.blend=0;return face(p,s.x,s.z,dt)||s.t>1;},
 turnBack(p,s,dt){p.blend=0;return face(p,2*p.x-s.x,2*p.z-s.z,dt)||s.t>1.5;},
 reach(p,s){if(!s.at){const[x,z]=near(p,s.x,s.z,s.out);s.q.at=s.at=[x,s.y,z];s.held=!!(p.reach&&p.reach.carry>.5);}
  /* হাতে জিনিস থাকলে বহনের জায়গা থেকেই হাত বাড়ায়, ঝাঁকি লাগে না */
  if(s.held)hold(p,s.at,1,1-soft(s.t));else hold(p,s.at,soft(s.t),0);return s.t>=1;},
 grab(p,s){if(s.t<.35)return false;p.goods=p.cat;p.onTill=false;return true;},
 release(p,s){if(s.t<.35)return false;p.onTill=true;p.tillAt=s.q.at;return true;},
 rise(p,s){hold(p,s.q.at,1,soft(s.t));return s.t>=1;},
 lower(p,s){hold(p,s.q.at,1-soft(s.t),0);if(s.t<1)return false;p.reach=null;return true;},
 eat(p,s){if(!s.at){s.at=[p.x-Math.sin(p.face)*.16,(p.y||0)+1.45*p.scale,p.z-Math.cos(p.face)*.16];s.held=!!(p.reach&&p.reach.carry>.5);}
  /* তিন কামড়: বুক থেকে মুখে, আবার বুকে */
  hold(p,s.at,s.held?1:soft(s.t*2),1-Math.sin(Math.min(s.t,4.5)/1.5*Math.PI)**2);if(s.t<4.5)return false;p.goods=p.reach=null;return true;},
 sit(p,s){if(!p.seat&&s.f)p.seat=seatOf(s.f),p.wc=kindOf(s.f.name)==='টয়লেট';p.sit=soft(s.t/1.2);return s.t>=1.2;},
 /* চেয়ার সরানো, ভাঙা বা তুলে নেওয়া হলে সাথে সাথে উঠে পড়ে */
 wait(p,s){return s.t>=s.sec||!!(s.f&&!usable(s.f,p.seat));},
 stand(p,s){p.sit=1-soft(s.t/1.2);if(s.t<1.2)return false;p.sit=0;p.seat=null;return true;}};
/* আসবাবের মুখ যেদিকে (ry), আসন আর দাঁড়ানোর জায়গা সেই দিকে */
const front=(f,d)=>[f.x+Math.sin(f.ry)*d,f.z+Math.cos(f.ry)*d];
const seatOf=f=>{const d=item(kindOf(f.name)),[x,z]=front(f,d.z);return{x,z,y:(f.y||0)+d.h,foot:(f.y||0)+d.foot,lean:d.lean,fx:f.x,fz:f.z};};
const usable=(f,seat)=>!f.held&&!f.broken&&!f.a&&(f.y||0)<.1&&(!seat||Math.hypot(f.x-seat.fx,f.z-seat.fz)<.05);
const free=(p,[x,z])=>{const r=.27*p.scale;return!NPCS.boxes({x,z}).some(q=>x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r);};
function sitOn(p,f,sec){const k=kindOf(f.name),to=front(f,item(k).out);if(!usable(f)||!free(p,to))return false;
 plan(p,'sit',k,f.x,f.z,sec);for(const s of p.task){s.f=f;if(s.n==='walk'){s.to=to;s.path=PATH.find(p.x,p.z,to[0],to[1],.25)||[];}}return true;}
function plan(p,kind,key,x,z,sec){const d=item(key),q={},b={x,z,y:d.grip,out:d.out,q};
 const names=kind==='take'?['walk','turn','reach','grab','rise']:kind==='put'?['walk','turn','reach','release','lower']:
  kind==='sit'?['walk','turnBack','sit','wait','stand']:['eat'];
 if(kind==='put')q.at=[x,d.grip,z];
 p.task=(p.task||[]).concat(names.map(n=>({...b,n,t:0,sec:sec||6})));}
/* true = কাজ চলছে */
function run(p,dt){const s=p.task&&p.task[0];if(!s){if(p.seat){p.seat=null;p.sit=0;}return false;}
 const danger=s.f&&(p.scared||p.fear>0||p.stun>0||p.mode==='follow'||ghosts.some(g=>Math.hypot(g.x-p.x,g.z-p.z)<5));
 if(p.down||p.foe||danger||p.talk&&p.sit<.01){p.task=p.reach=p.seat=null;p.sit=0;return false;}
 s.t+=dt;if(STEP[s.n](p,s,dt))p.task.shift();return true;}
/* ঘরের মানুষ মাঝে মাঝে গিয়ে চেয়ার/টয়লেটে বসে */
const mv=LIFE.move;LIFE.move=(p,dt)=>{if(run(p,dt))return true;
 p.next=(p.next??5+Math.random()*20)-dt;
 if(p.next<0&&p.grp!=='kid'&&p.mode==='stay'&&!p.task&&!p.plan&&!p.talk&&!p.foe&&!p.down){p.next=30+Math.random()*30;
  const f=p.R.furn.filter(f=>item(kindOf(f.name)).sit&&![...NPCS.list.values()].some(o=>o!==p&&Array.isArray(o.task)&&o.task.some(s=>s.f===f)));
  if(f.length){const o=f[Math.random()*f.length|0];if(sitOn(p,o,kindOf(o.name)==='টয়লেট'?8:12))return true;}}
 return mv(p,dt);};
return{ITEMS,item,plan,run,kindOf,sitOn,seatOf};})();
