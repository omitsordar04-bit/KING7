'use strict';
/* Endless mission generator: every mission is random and each level is harder than the one before. */
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
function nearbyRooms(px,pz,rad){const out=[],c=Math.floor(px/P),d=Math.floor(pz/P),k=Math.ceil(rad/P);
 for(let a=c-k;a<=c+k;a++)for(let b=d-k;b<=d+k;b++){if(!blockExists(a,b))continue;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const R=room(a,b,i,j);if(Math.hypot(R.x+3-px,R.z+3-pz)<=rad)out.push(R);}}
 return out;}
function makeMission(level,px,pz,R,lit){
 const rad=Math.min(130,28+level*5);
 let rooms=nearbyRooms(px,pz,rad).filter(r=>!r.locked);
 if(rooms.length<8)rooms=nearbyRooms(px,pz,90).filter(r=>!r.locked);
 const nSteps=Math.min(5,3+Math.floor((level-1)/3));
 const types=['collect','deliver','search','visit','knock','light','survive','hide'];
 const steps=[],spawn=[],used={};let time=45;
 const randRoom=()=>pick(R,rooms);
 const dist=r=>Math.hypot(r.x+3-px,r.z+3-pz);
 const addItem=(kind,r)=>{for(let t=0;t<20;t++){const x=r.x+.8+R()*4.4,z=r.z+.8+R()*4.4;if(t<19&&r.furn.some(f=>x>f.box[0]-.2&&x<f.box[2]+.2&&z>f.box[1]-.2&&z<f.box[3]+.2))continue;
   spawn.push({id:'m'+level+'_'+spawn.length+'_'+Math.floor(R()*1e9),room:r.key,kind,x,y:0,z});break;}};
 for(let guard=0;steps.length<nSteps&&guard<80;guard++){
  const t=pick(R,types);if(used[t]&&R()<.85)continue;
  if(!steps.length&&(t==='survive'||t==='hide'))continue;
  const more=Math.floor(level/2);let step=null;
  if(t==='collect'){const kind=pick(R,KINDS);const n=Math.min(12,3+more);
   for(let k=0;k<n;k++){const r=randRoom();addItem(kind,r);time+=14+dist(r)*.45;}
   step={t,kind,n,text:`${bn(n)}টা ${ITEMS[kind][0]} খুঁজে তোলো`};}
  else if(t==='deliver'){const targets=[];for(const r of rooms)for(const f of r.furn)if(FURN_BN(f.name))targets.push({f,r});
   if(!targets.length)continue;
   const tg=pick(R,targets),label=FURN_BN(tg.f.name),kind=pick(R,KINDS),n=Math.min(6,1+Math.floor(level/3));
   for(let k=0;k<n;k++){const r=randRoom();addItem(kind,r);time+=25+dist(r)*.6;}
   step={t,kind,n,label,room:tg.r.key,fx:tg.f.x,fz:tg.f.z,fbox:tg.f.box,text:`${bn(n)}টা ${ITEMS[kind][0]} এনে ${TYPE_BN[tg.r.type]}ের ${label}ের পাশে রাখো`};time+=20;}
  else if(t==='search'){const c=[];for(const r of rooms)for(const f of r.furn)if(SEARCHABLE(f.name))c.push({f,r});
   if(!c.length)continue;const kind=pick(R,KINDS),tg=pick(R,c);
   step={t,kind,n:1,hide:tg.f.id,fx:tg.f.x,fz:tg.f.z,text:`${TYPE_BN[tg.r.type]}ের ${FURN_BN(tg.f.name)} ঘেঁটে লুকানো ${ITEMS[kind][0]} বের করো`};time+=45+dist(tg.r)*.8;}
  else if(t==='visit'){const ty=pick(R,TYPES),n=Math.min(10,3+more);if(rooms.filter(r=>r.type===ty).length<n)continue;
   step={t,type:ty,n,seen:[],text:`${bn(n)}টা আলাদা ${TYPE_BN[ty]}ে ঢোকো`};time+=n*22;}
  else if(t==='knock'){const n=Math.min(15,4+more);step={t,n,seen:[],text:`ঘুষি মেরে ${bn(n)}টা চেয়ার, টুল, গাছ বা ডাস্টবিনে মনস্টারের বাসা ভাঙো`};time+=n*13;}
  else if(t==='light'){const dk=[],c=Math.floor(px/P),d=Math.floor(pz/P);for(let a=c-7;a<=c+7;a++)for(let b=d-7;b<=d+7;b++)if(blockExists(a,b)&&darkBlock(a,b)&&!lit[a+','+b]&&!used.light)dk.push([a,b,Math.hypot(a*P-px,b*P-pz)]);
   if(!dk.length)continue;dk.sort((a,b)=>a[2]-b[2]);const n=Math.min(dk.length,1+Math.floor(level/4));
   step={t,n,list:dk.slice(0,n).map(q=>q[0]+','+q[1]),text:`${bn(n)}টা অন্ধকার ভয়ের এলাকায় আলো জ্বালাও`};time+=35+dk.slice(0,n).reduce((s,q)=>s+q[2]*.7+20,0);}
  else if(t==='survive'){const n=Math.min(180,45+level*6);step={t,n,text:`${bn(n)} সেকেন্ড মনস্টারের হাত থেকে বেঁচে থাকো`};time+=n+10;}
  else{const n=Math.min(6,2+Math.floor(level/4));step={t:'hide',n,seen:[],text:`${bn(n)}টা আলাদা সোফা বা বিছানায় লুকাও`};time+=n*25;}
  step.have=0;used[t]=1;steps.push(step);
 }
 /* every mission starts with gathering supplies and ends with a monster fight */
 const sup=Math.min(10,4+Math.floor(level/2)),kills=Math.min(14,4+Math.floor(level/2));
 steps.unshift({t:'supply',n:sup,have:0,text:`প্রস্তুতি: ঘরে ঘরে খুঁজে ${bn(sup)}টা জিনিস (অস্ত্র, ওষুধ, খাবার, গুলি) হাত বাটনে তোলো`});
 steps.push({t:'kill',n:kills,have:0,text:`শেষ লড়াই: পিস্তল দিয়ে ${bn(kills)}টা লাল-চোখ মনস্টার মারো`});
 time+=sup*20+kills*30;
 return{level,steps,cur:0,spawn,time:Math.round(time*Math.max(.65,.95-level*.025)),
  ghosts:Math.min(7,4+Math.floor((level-1)/3)),speed:Math.min(4.3,1.9+level*.12),sight:Math.min(30,11+level)};
}
