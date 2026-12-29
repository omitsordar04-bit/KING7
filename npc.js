'use strict';
/* people of the city: who they are, how they walk, what they look like. The voice is in voice.js */
const NPCS=(()=>{
const pk=a=>a[Math.random()*a.length|0],rr=(a,b)=>a+Math.random()*(b-a);
const NAMES={m:['রহিম','করিম','সজীব','তানভীর','বিজয়','সুমন','নাঈম','রফিক','জামাল','অরূপ','ইমরান','শান্ত','হাবিব','পলাশ','মিঠু','দীপক','ফারুক','রাকিব','সোহেল','আনিস'],
 f:['রিনা','সুমাইয়া','নুসরাত','পূজা','তানিয়া','শারমিন','মিতু','রুপা','সাবিনা','ঝর্ণা','লাবনী','ফাতেমা','অনিতা','কাকলি','জেরিন','মুন্নি','পারুল','সেলিনা','তৃষা','রত্না']};
const JOBS={kid:['স্কুলে পড়ে','ঘুড়ি ওড়াতে ভালোবাসে','ক্রিকেট পাগল','ছবি আঁকে'],
 adult:['দর্জি','স্কুল শিক্ষক','রিকশা মিস্ত্রি','দোকানদার','নার্স','রাজমিস্ত্রি','কলেজ ছাত্র','রাঁধুনি','কৃষক','ইলেকট্রিশিয়ান','মোবাইল মেকানিক','গায়ক','ডাক পিয়ন','জেলে'],
 old:['অবসরপ্রাপ্ত মাস্টার','সাবেক নৌকার মাঝি','বাগান করেন','পুরোনো দিনের গল্প বলেন','অবসরে পান খান আর গল্প করেন']};
const MOOD=['হাসিখুশি','একটু লাজুক','খুব কৌতূহলী','একটু রাগী কিন্তু মনটা ভালো','রসিক','চিন্তিত','শান্ত','বাচাল','ঘুম ঘুম ভাব','উৎসাহী'];
const STORY=['আজ সকালে একটা জিনিস হারিয়েছে','রান্নায় নতুন কিছু চেষ্টা করছে','গ্রামের বাড়ির কথা খুব মনে পড়ছে','ঘরটা নতুন করে সাজাতে চায়','একটা অদ্ভুত স্বপ্ন দেখেছে','পাশের ঘরের লোকদের নিয়ে কৌতূহল আছে','সামনে একটা পরীক্ষা বা বড় কাজ আছে','একটা বিড়াল পোষার শখ','বৃষ্টি খুব পছন্দ','নতুন কিছু বানাতে ভালোবাসে'];
const DIALECT=['চলতি বাংলা','একটু ঢাকাইয়া টান','একটু সিলেটি টান','একটু বরিশাইল্যা টান','একটু চাটগাঁইয়া টান','একটু নোয়াখালীর টান','কলকাতার ধাঁচের বাংলা'];
/* sex, age group, age range, body scale, head size, width */
const TYPES=[['m','kid',6,11,.64,.24,-.04],['f','kid',6,11,.62,.24,-.06],['m','teen',13,17,.86,.08,-.08],['f','teen',13,17,.84,.08,-.08],
 ['m','adult',20,38,1,0,0],['f','adult',20,38,.92,.02,-.08],['m','adult',40,55,.99,0,.14],['f','adult',40,55,.91,.02,.08],['m','old',62,85,.93,.03,.02],['f','old',62,85,.86,.04,.04]];
const CLOTH=[[.85,.15,.15],[.1,.45,.85],[.1,.6,.35],[.95,.7,.1],[.55,.2,.7],[.95,.4,.6],[.92,.92,.9],[.15,.15,.18],[.1,.55,.6],[.85,.45,.15],[.45,.3,.2],[.3,.35,.75]];
let bag=[];const type=()=>{if(!bag.length)bag=TYPES.slice().sort(()=>Math.random()-.5);return bag.pop();};
const list=new Map(); /* room key -> person */
let serial=0;
/* একই ঘরে সবসময় একই মানুষ: চেহারা, বয়স, কণ্ঠ বদলায় না */
function make(R){let n0=0;const rand=()=>rnd(40,R.bx,R.bz,R.i,R.j,n0++),pk=a=>a[rand()*a.length|0],rr=(a,b)=>a+rand()*(b-a);
 const[sex,grp,a0,a1,sc,head,girth]=pk(TYPES),used=new Set([...list.values()].map(p=>p.name));
 let name,n=0;do name=pk(NAMES[sex]);while(used.has(name)&&++n<30);
 const age=Math.round(rr(a0,a1)),fem=sex==='f',old=grp==='old',kid=grp==='kid';
 const hair=old?pk([[.85,.85,.85],[.6,.6,.62]]):pk([[.04,.03,.03],[.08,.05,.03],[.18,.09,.04]]);
 const top=pk(CLOTH),skirt=fem&&!kid?pk([.55,.9,1.1]):fem?.5:0;
 const p={id:++serial,key:R.key,R,name,sex,grp,age,job:kid||grp==='teen'?pk(JOBS.kid):old?pk(JOBS.old):pk(JOBS.adult),mood:pk(MOOD),story:pk(STORY),dialect:pk(DIALECT),
  voice:fem?pk(kid||grp==='teen'?['Leda','Zephyr']:['Kore','Aoede','Leda','Zephyr']):pk(old?['Charon','Orus']:['Puck','Charon','Fenrir','Orus']),
  scale:sc*rr(.96,1.04),stoop:old?rr(.22,.4):0,speed:old?.55:kid?1.3:rr(.75,1.05),
  look:{top:[...top,1],low:fem&&!kid&&skirt>.8?[...top.map(v=>v*.75),1]:[...pk(CLOTH).map(v=>v*.7),1],hair:[...hair,1],form:[head,girth+rr(-.03,.05),0,skirt]},
  hat:fem?pk(old?['scarf','bun']:kid?['pony','long']:['long','long','scarf','bun']):old?pk(['cap','beard','beard']):pk(['','','','cap']),hatCol:pk(CLOTH),beard:!fem&&old,
  x:R.x+3,z:R.z+3,y:0,face:rr(0,6.28),phase:rand(),blend:0,wait:rr(0,3),tx:null,tz:null,mode:'stay',talk:false,history:[],cubes:[]};
 LIFE.restore(p);p.voice=LIFE.voiceFor(p);
 for(let t=0;t<30;t++){const x=R.x+rr(.7,5.3),z=R.z+rr(.7,5.3);if(!hits(p,x,z)){p.x=x;p.z=z;break;}}
 return p;}
const radius=p=>.27*p.scale;
function boxes(p){const out=[];for(const b of blocks.values()){if(Math.abs(b.bx*P+7.5-p.x)>12||Math.abs(b.bz*P+7.5-p.z)>12)continue;out.push(...b.solids);
  for(const R of b.rooms){for(const f of R.furn)if(!f.held&&f.h>.2)out.push([...f.box,(f.y||0)+f.h]);const d=R.door;if(!(doors[R.key]&&doors[R.key].open)){const h=d.side==='N'||d.side==='S';out.push([d.x-(h?.55:.06),d.z-(h?.06:.55),d.x+(h?.55:.06),d.z+(h?.06:.55)]);}}}
 return out.concat(cubeBoxes());}
function hits(p,x,z){const r=radius(p);return boxes({x,z}).some(q=>!(q[4]<=(p.y||0)+.05)&&x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r);}
function step(p,dx,dz){let moved=false;if(dx&&!hits(p,p.x+dx,p.z)){p.x+=dx;moved=true;}if(dz&&!hits(p,p.x,p.z+dz)){p.z+=dz;moved=true;}return moved;}
const inRoom=(R,x,z)=>x>R.x&&x<R.x+6&&z>R.z&&z<R.z+6;
function move(p,dt){const R=p.R,pd=Math.hypot(P1.x-p.x,P1.z-p.z);let goal=null;
 if(p.mode==='follow'){if(pd>1.6){goal=[P1.x,P1.z];const d=R.door,inside=inRoom(R,p.x,p.z);
    if(inside!==inRoom(R,P1.x,P1.z)){const out={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}[d.side],s=inside?1:-1;goal=Math.hypot(d.x-p.x,d.z-p.z)>.5?[d.x-out[0]*s*.3,d.z-out[1]*s*.3]:[d.x+out[0]*s,d.z+out[1]*s];}}}
 else if(!(p.talk||pd<2.4)){if(p.wait>0)p.wait-=dt;else{if(p.tx===null){p.tx=R.x+rr(.6,5.4);p.tz=R.z+rr(.6,5.4);}goal=[p.tx,p.tz];}}
 let walking=false;
 if(goal){const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz),v=Math.min(d,p.speed*(p.mode==='follow'&&pd>3?2.2:1)*dt);
  if(d>.15){walking=step(p,dx/d*v,dz/d*v);p.want=Math.atan2(-dx,-dz);}
  if(d<=.15||!walking){p.tx=null;p.wait=rr(1,5);}}
 if(!walking&&(p.talk||pd<2.4))p.want=Math.atan2(-(P1.x-p.x),-(P1.z-p.z));
 const turn=(p.want??p.face)-p.face;p.face+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6);
 p.blend+=((walking?1:0)-p.blend)*Math.min(1,dt*6);if(walking)p.phase=(p.phase+dt*p.speed/(1.5*p.scale))%1;
 /* stay out of the player's body */
 const r=.32+radius(p);if(pd<r&&pd>.01&&P1.y<1)step(p,(p.x-P1.x)/pd*(r-pd),(p.z-P1.z)/pd*(r-pd));}
/* NPC blocks stay in the world and are saved like the player's */
function placeBlock(p){
 for(const a of[0,.7,-.7,1.5,-1.5,3.14]){const f=p.face+a,i=Math.floor((p.x-Math.sin(f)*.8)/CS),k=Math.floor((p.z-Math.cos(f)*.8)/CS);let j=0;while(cubes.get([i,j,k].join())>0)j++;
  const q=cubeBox(i,j,k),touch=(x,z,r)=>x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r;
  if(j>4||walled(q)||touch(P1.x,P1.z,.35)||[...list.values()].some(o=>touch(o.x,o.z,radius(o))))continue;
  const key=[i,j,k].join();cubes.set(key,3);p.cubes.push(key);p.built++;p.motion.act('drop');return 'একটা ব্লক বসানো হয়েছে';}
 return 'জায়গা নেই';}
function remove(p){LIFE.leave(p);p.gone=true;list.delete(p.key);}
function populate(){const rooms=[];for(const b of blocks.values())for(const R of b.rooms){const d=Math.hypot(R.x+3-P1.x,R.z+3-P1.z);if(d<34)rooms.push([d,R]);}
 rooms.sort((a,b)=>a[0]-b[0]);
 for(const p of[...list.values()])if(!p.fixed&&Math.hypot(p.x-P1.x,p.z-P1.z)>36)remove(p);
 for(const[,R]of rooms){if(list.size>=AI_CONFIG.MAX_NPC)break;if(!list.has(R.key))list.set(R.key,make(R));}}
let popT=0;
const roomAt=(x,z)=>{const bx=Math.floor(x/P),bz=Math.floor(z/P),u=x-bx*P-ROAD,v=z-bz*P-ROAD;return (x>18&&x<132&&z>-42&&z<87)||u<0||v<0||u>=12||v>=12?'':bx+','+bz+','+(u/6|0)+','+(v/6|0);};
const canSee=p=>{const a=roomAt(p.x,p.z),b=roomAt(P1.x,P1.z);if(a===b)return true;const open=k=>!k||!!(doors[k]&&doors[k].open);return(!a||!b)&&open(a)&&open(b);};
const up=update;update=dt=>{up(dt);if(paused)return;popT-=dt;if(popT<=0){popT=1;populate();}
 for(const p of list.values())if(!p.fixed&&Math.hypot(p.x-P1.x,p.z-P1.z)<30&&!LIFE.move(p,dt)){const x=p.x,z=p.z;p.runK=p.mode==='follow'&&Math.hypot(P1.x-x,P1.z-z)>3?1:0;move(p,dt);}};
const dr=draw;draw=()=>{dr();NPCKIT([...list.values()].filter(p=>{const dx=p.x-P1.x,dz=p.z-P1.z,d=Math.hypot(dx,dz);return d<28&&(d<5||-Math.sin(P1.yaw)*dx-Math.cos(P1.yaw)*dz>-2);}));};
/* কার সাথে কথা: যার দিকে তাকিয়ে আছ সে আগে, তারপর দূরত্ব */
const reachable=p=>!p.down&&Math.hypot(p.x-P1.x,p.z-P1.z)<5&&canSee(p);
let aimed=0;
const score=p=>{const dx=p.x-P1.x,dz=p.z-P1.z,d=Math.hypot(dx,dz)||1;return d-2.5*(-Math.sin(P1.yaw)*dx-Math.cos(P1.yaw)*dz)/d-(p.id===aimed?.6:0)-(p.foe==='player'&&d<3?1:0);};
const near=()=>{const l=[...list.values()].filter(reachable).sort((a,b)=>score(a)-score(b));aimed=l[0]?l[0].id:0;return l;};
return{list,placeBlock,step,boxes,roomAt,sees:canSee,near,get paused(){return paused;}};
})();
