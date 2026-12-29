'use strict';
/* সুপার মার্কেট: বসানো, দাম, কেনাকাটা, মালিক ও কর্মচারী */
(()=>{
const D=SHOPDATA,inside=(x,z)=>x>18&&x<132&&z>-42&&z<87,area=(bx,bz)=>bx>=1&&bx<=8&&bz>=-3&&bz<=5;
const bb=buildBlock,dk=darkBlock;darkBlock=(x,z)=>!area(x,z)&&dk(x,z);
buildBlock=(bx,bz)=>{if(!area(bx,bz))return bb(bx,bz);const x=bx*P,z=bz*P,B=new Builder();
 B.quad([x,-.02,z],[x+P,-.02,z],[x+P,-.02,z+P],[x,-.02,z+P],[90,90,96]);
 return{bx,bz,mesh:B.mesh(),solids:D.solids.filter(q=>q[0]<x+P&&q[2]>x&&q[1]<z+P&&q[3]>z),rooms:[],dark:false};};
for(const[k,b]of blocks)if(area(b.bx,b.bz)){freeMesh(b.mesh);blocks.delete(k);}
const sp=prog(`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec2 t;layout(location=2)in vec4 r;layout(location=3)in float l;
layout(location=4)in vec4 a;layout(location=5)in vec4 b;layout(location=6)in vec4 c;uniform mat4 uVP;out vec2 vT;flat out vec4 vR;flat out float vL;out vec3 vW;
void main(){vec4 q=vec4(p/512.,1.);vW=vec3(dot(a,q),dot(b,q),dot(c,q));vT=t/1024.;vR=r;vL=l;gl_Position=uVP*vec4(vW,1.);}`,
`#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 vT;flat in vec4 vR;flat in float vL;in vec3 vW;uniform sampler2DArray tS;uniform vec3 uCam;out vec4 o;
void main(){vec4 s=texture(tS,vec3((vR.xy+clamp(fract(vT)*vR.zw,vec2(.5),vR.zw-.5))/2048.,vL));if(s.a<.4)discard;
o=vec4(mix(s.rgb,vec3(.03,.03,.05),smoothstep(30.,55.,distance(vW,uCam))),1.);}`);
/* স্ট্রিমিং: কাছে গেলে দোকান একটু একটু করে লোড হয়, দূরে গেলে মেমরি থেকে মুছে যায় */
const LOAD=45,DROP=55,TEXLOAD=50,TEXDROP=70,NPCDROP=80;
const shopDist=()=>Math.hypot(Math.max(18-P1.x,0,P1.x-132),Math.max(-42-P1.z,0,P1.z-87));
const buf=a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b;};
const at=(i,n,type,st,off,div)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,false,st,off);gl.vertexAttribDivisor(i,div||0);};
const attrs=()=>{at(0,3,gl.SHORT,20,0);at(1,2,gl.SHORT,20,6);at(2,4,gl.UNSIGNED_SHORT,20,10);at(3,1,gl.UNSIGNED_SHORT,20,18);};
const mesh=s=>{const a=b64bytes(s);return{b:buf(a),n:a.length/20};};
/* একবারে শুধু একটা ফাইল আনে, তাই আটকায় না */
let busy=false;
function fetchJS(src){busy=true;const e=document.createElement('script');e.src=src;e.onload=()=>{e.remove();busy=false;};e.onerror=()=>{e.remove();setTimeout(()=>busy=false,2000);};document.body.appendChild(e);}
let tex=null,have=[];
window.SHOPPAGE=(i,u)=>{if(!tex)return;const t=tex,im=new Image();busy=true;im.onload=()=>{busy=false;if(t!==tex)return;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,2048,2048,1,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.activeTexture(gl.TEXTURE0);have[i]=true;};im.onerror=()=>busy=false;im.src=u;};
function makeTex(){tex=gl.createTexture();have=[];gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA8,2048,2048,D.pages);
 for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);}
const live=new Map();
const where=k=>{const[cx,cz]=k.split(',').map(Number);return{k,cx,cz,x:cx*16+8,z:cz*16+8};};
const CH=D.chunks.map(where);
window.SHOPCHUNK=([cx,cz],c)=>{const k=cx+','+cz;if(live.has(k))return;const w=where(k);if(Math.hypot(w.x-P1.x,w.z-P1.z)>DROP)return;
 const ms=c.m.map(mesh),draws=c.i.map(([m,l])=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,ms[m].b);attrs();
  const ib=buf(new Float32Array(l.flat()));for(let i=0;i<3;i++)at(4+i,4,gl.FLOAT,48,i*16,1);gl.bindVertexArray(null);return{vao,ib,n:ms[m].n,k:l.length};});
 live.set(k,{x:w.x,z:w.z,ms,draws});};
function drop(k){const c=live.get(k);for(const d of c.draws){gl.deleteVertexArray(d.vao);gl.deleteBuffer(d.ib);}for(const m of c.ms)gl.deleteBuffer(m.b);live.delete(k);}
function shopStream(){for(const[k,c]of live)if(Math.hypot(c.x-P1.x,c.z-P1.z)>DROP)drop(k);
 const far=shopDist(),need=!!hand||far<TEXLOAD;
 if(!tex&&need)makeTex();else if(tex&&!hand&&far>TEXDROP){gl.deleteTexture(tex);tex=null;have=[];}
 if(busy)return;
 if(tex)for(let i=0;i<D.pages;i++)if(!have[i])return fetchJS('shop/p'+i+'.js');
 let best=null,bd=LOAD;for(const c of CH){if(live.has(c.k))continue;const r=Math.hypot(c.x-P1.x,c.z-P1.z);if(r<bd){bd=r;best=c;}}
 if(best)fetchJS('shop/c_'+best.cx+'_'+best.cz+'.js');}
const geo=D.goods.map(mesh);
const GOODS={bottle:0,box:1,tin:2};
const KIND={drinks:'bottle',tins:'tin',jars_oil:'tin',dairy:'tin'};
const one={};function goods(cat,x,y,z,ry){const m=GOODS[KIND[cat]||'box'];let o=one[m];
 if(!o){o=one[m]={vao:gl.createVertexArray()};gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,geo[m].b);
  attrs();
  o.i=buf(new Float32Array(12));for(let i=0;i<3;i++)at(4+i,4,gl.FLOAT,48,i*16,1);}
 const c=Math.cos(ry),n=Math.sin(ry);gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,o.i);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([c,0,n,x,0,1,0,y,-n,0,c,z]),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,geo[m].n,1);}
const custs=[];const dr=draw;draw=()=>{const c0=window.CARRY;if(hand)window.CARRY=true;dr();window.CARRY=c0;shopStream();if(!tex||(!hand&&!live.size))return;gl.useProgram(sp.p);
 gl.uniformMatrix4fv(sp.u.uVP,false,viewProj(null,P1.yaw,P1.pitch,cv.width/cv.height));gl.uniform3f(sp.u.uCam,P1.x,P1.y+1.6,P1.z);gl.uniform1i(sp.u.tS,5);
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.activeTexture(gl.TEXTURE0);
 for(const c of live.values()){const dx=c.x-P1.x,dz=c.z-P1.z,r=Math.hypot(dx,dz);if(r>18&&-Math.sin(P1.yaw)*dx-Math.cos(P1.yaw)*dz<0)continue;for(const d of c.draws){gl.bindVertexArray(d.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,d.n,d.k);}}
 if(hand)goods(hand[2],P1.x-Math.sin(P1.yaw)*.42,P1.y+1,P1.z-Math.cos(P1.yaw)*.42,P1.yaw);
 for(const p of custs){if(!p.goods||Math.hypot(P1.x-p.x,P1.z-p.z)>25)continue;
  const h=p.onTill?p.tillAt:p.handW||[p.x-Math.sin(p.face)*.35,p.y+1.05,p.z-Math.cos(p.face)*.35];goods(p.goods,h[0],p.onTill?h[1]-.08:h[1]-.1,h[2],p.face);}
 gl.bindVertexArray(null);gl.useProgram(world.p);};
const CAT={bread_eggs:['রুটি ও ডিম','পাউরুটি 60,ডিম (ডজন) 150,বনরুটি 15,কেক 40'],breakfast:['নাস্তা','কর্নফ্লেক্স 420,ওটস 280,মধু 350,জ্যাম 220'],
dairy:['দুধের জিনিস','দুধ (১ লিটার) 100,দই 120,মাখন 260,পনির 320'],drinks:['পানীয়','পানি 20,কোলা 70,আমের জুস 120'],
household:['ঘরের জিনিস','সাবান 55,কাপড় ধোয়ার পাউডার 140,বাল্ব 180'],jars_oil:['তেল ও বয়াম','সয়াবিন তেল (১ লিটার) 190,সরিষার তেল 250,আচার 160,ঘি 650'],
paper_baby:['টিস্যু ও বাচ্চার জিনিস','টিস্যু 90,ডায়াপার 750,বেবি লোশন 320'],pet_food:['পোষা প্রাণীর খাবার','বিড়ালের খাবার 380,কুকুরের খাবার 450'],
snacks:['নাশতা','চিপস 30,চানাচুর 80,চকলেট 100,বিস্কুট 45'],tea_biscuits:['চা ও বিস্কুট','চা পাতা 210,কফি 480,টোস্ট 70,চিনি (১ কেজি) 135'],tins:['টিন ও চাল-ডাল','চাল (৫ কেজি) 420,মসুর ডাল 140,টিনের মাছ 230,নুডলস 110']};
for(const k in CAT)CAT[k][1]=CAT[k][1].split(',').map(s=>{const i=s.lastIndexOf(' ');return[s.slice(0,i),+s.slice(i+1)];});
const list=Object.values(CAT).map(c=>c[1].map(a=>a[0]+' '+a[1]+' টাকা').join(', ')).join(', ');
const M=D.marks,bays=M.filter(m=>CAT[m[0].slice(4)]),tills=M.filter(m=>/checkout_lane|till|checkout_self/.test(m[0]));
const T=tills[0],E=M.find(m=>m[0]==='entrance_sliding_4m'),near=(l,r)=>l.find(m=>Math.hypot(m[1]-P1.x,m[2]-P1.z)<r);
let money=+(localStorage.shopMoney||5000),cart=[],thief=false,secs=[];
let bag=[],hand=null;try{bag=JSON.parse(localStorage.shopBag||'[]');}catch(e){}
const keep=()=>{localStorage.shopBag=JSON.stringify(hand?bag.concat([hand]):bag);};
const catOf=n=>Object.keys(CAT).find(k=>CAT[k][1].some(a=>a[0]===n));
const sum=()=>cart.reduce((a,c)=>a+c[1],0);
document.body.insertAdjacentHTML('beforeend','<div id="shopBar" style="position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:6;display:none;white-space:nowrap"></div><div id="shopBox" style="position:fixed;inset:12%;z-index:7;background:#10131af2;color:#fff;border-radius:12px;padding:12px;overflow:auto;display:none"></div>');
const bar=$('shopBar'),box=$('shopBox'),css='style="margin:3px;padding:9px 12px;border-radius:10px;border:1px solid #fff8;background:#1d5c3a;color:#fff;font-size:14px"';
function show(keys,buy){secs=keys;box.style.display='block';box.innerHTML=`<button data-a="x" ${css}>✕ বন্ধ</button> টাকা: ${money} ৳ · ঝুড়ি: ${sum()} ৳`+keys.map(k=>`<h3>${CAT[k][0]}</h3>`+CAT[k][1].map((a,i)=>buy?`<button data-a="add" data-k="${k}" data-i="${i}" ${css}>${a[0]}: ${a[1]} ৳</button>`:`<div>${a[0]}: ${a[1]} ৳</div>`).join('')).join('')+(cart.length?'<h3>ঝুড়ি (চাপলে ফেরত)</h3>'+cart.map((c,i)=>`<button data-a="del" data-i="${i}" ${css}>${c[0]} ✕</button>`).join(''):'');}
function showBag(){box.style.display='block';box.innerHTML=`<button data-a="x" ${css}>✕ বন্ধ</button><h3>ব্যাগ (চাপলে হাতে নাও)</h3>`+(bag.length?bag.map((c,i)=>`<button data-a="hold" data-i="${i}" ${css}>${c[0]}</button>`).join(''):'<div>ব্যাগ খালি</div>')+(hand?`<div><button data-a="stow" ${css}>হাতের জিনিস ব্যাগে রাখো</button></div>`:'');}
function act(e){const t=e.target.closest('[data-a]');if(!t)return;e.preventDefault();e.stopPropagation();const a=t.dataset.a;
 if(a==='x')box.style.display='none';
 else if(a==='add'){cart.push(CAT[t.dataset.k][1][t.dataset.i]);show(secs,true);}
 else if(a==='del'){cart.splice(+t.dataset.i,1);show(secs,true);}
 else if(a==='list')show(Object.keys(CAT),false);
 else if(a==='shelf'){const m=near(bays,2.6);if(m)show([m[0].slice(4)],true);}
 else if(a==='pay'){const s=sum();if(s>money){say('টাকা কম আছে');return;}money-=s;localStorage.shopMoney=money;for(const c of cart)bag.push([c[0],c[1],catOf(c[0])]);if(!hand&&bag.length)hand=bag.pop();keep();cart=[];box.style.display='none';say(s+' টাকা দিলে। ধন্যবাদ!');}
 else if(a==='bag')showBag();
 else if(a==='hold'){const it=bag.splice(+t.dataset.i,1)[0];if(hand)bag.push(hand);hand=it;keep();box.style.display='none';}
 else if(a==='stow'){bag.push(hand);hand=null;keep();box.style.display='none';}}
box.addEventListener('click',act);bar.addEventListener('pointerdown',act);
const spot=(x,z)=>{for(let r=0;r<5;r+=.4)for(let a=0;a<6.3;a+=.6){const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;if(!D.solids.some(q=>u>q[0]-.35&&u<q[2]+.35&&v>q[1]-.35&&v<q[3]+.35))return[u,v];}return[x,z];};
function person(key,name,sex,x,z,extra,voice){let p=NPCS.list.get(key);if(p)return p;const[u,v]=spot(x,z),fem=sex==='f';
 p={id:9000+NPCS.list.size+Math.random(),key,name,sex,grp:'adult',age:fem?26:46,job:'দোকানের লোক',mood:'মিশুক',story:'দোকানের বেচাকেনা',dialect:key==='shop:owner'?'একটু ঢাকাইয়া টান':'চলতি বাংলা',
 R:{key,type:'store',x:u-3,z:v-3,locked:false,door:{x:u,z:v,side:'N'},furn:[]},scale:1,stoop:0,speed:1,hat:fem?'long':'',hatCol:[.2,.3,.6],beard:false,
 look:{top:[.1,.45,.3,1],low:[.12,.12,.18,1],hair:[.05,.04,.03,1],form:[fem?.02:0,fem?-.05:.05,0,0]},
 x:u,z:v,y:0,face:0,phase:0,blend:0,wait:0,tx:null,tz:null,mode:'stay',talk:false,history:[],cubes:[]};
 LIFE.restore(p);Object.assign(p,{voice,extra,fixed:true});NPCS.list.set(key,p);return p;}
function walk(p,dt,x,z,run){if(Math.hypot(x-p.x,z-p.z)<.6){p.blend=0;return true;}
 p.pt=(p.pt||0)-dt;if(p.pt<=0||!p.route){p.pt=2;p.route=PATH.find(p.x,p.z,x,z,.25)||[];}
 const n=p.route[0]||[x,z],dx=n[0]-p.x,dz=n[1]-p.z,d=Math.hypot(dx,dz)||1,v=Math.min(d,(run?3.2:1.1)*dt);
 NPCS.step(p,dx/d*v,dz/d*v);p.face=Math.atan2(-dx,-dz);if(d<.25)p.route.shift();p.blend=1;p.phase=(p.phase+dt*(run?2:.8))%1;return false;}
const rule=r=>`তুমি সুপার মার্কেট দোকানের ${r}। দাম শুধু এই তালিকা থেকে বাংলায় বলবে আর দোকানের লোকের মতো বেচবে। তাকের সামনে "তাক" বাটনে জিনিস নেয়, কাউন্টারে "টাকা দাও" বাটনে টাকা দেয়। তালিকা: ${list}`;
const up=update;update=dt=>{up(dt);if(paused)return;
 const here=inside(P1.x,P1.z),far=Math.hypot(P1.x-T[1],P1.z-T[2]),mine=bag.length||hand;bar.style.display=here||mine?'block':'none';if(!here&&!mine)box.style.display='none';
 const h=[here&&near(bays,2.6)?1:0,here&&cart.length&&near(tills,3.5)?1:0,here?1:0,mine?1:0,sum()].join();
 if(bar.dataset.h!==h){bar.dataset.h=h;const[sh,py,in_,bg]=h.split(',').map(Number);bar.innerHTML=(sh?`<button data-a="shelf" ${css}>🛒 তাক</button>`:'')+(py?`<button data-a="pay" ${css}>💵 টাকা দাও ${sum()} ৳</button>`:'')+(in_?`<button data-a="list" ${css}>📋 দাম</button>`:'')+(bg?`<button data-a="bag" ${css}>🎒 ব্যাগ</button>`:'');}
 if(!thief&&shopDist()>NPCDROP){for(const k of['shop:owner','shop:worker','shop:cust0','shop:cust1','shop:cust2'])NPCS.list.delete(k);custs.length=0;return;}
 if(far>60&&!thief)return;
 const own=person('shop:owner','হাজী সালাম','m',T[1]+1.2,T[2],rule('মালিক'),'Charon'),emp=person('shop:worker','রুমা','f',T[1]-2,T[2]-2,rule('কর্মচারী'),'Aoede');
 /* চুরি: টাকা না দিয়ে দরজার কাছে গেলে */
 if(!thief&&cart.length&&Math.hypot(P1.x-E[1],P1.z-E[2])<3){thief=true;own.mouthUntil=performance.now()+2500;say(own.name+': এই চোর! টাকা না দিয়ে কই যাও? রুমা, ধরো!');LIFE.tell(own,'(লোকটা টাকা না দিয়ে পালাচ্ছে! চোর বলে চিৎকার করো।)');}
 if(thief){walk(own,dt,P1.x,P1.z,true);walk(emp,dt,P1.x,P1.z,true);
  if(Math.min(Math.hypot(emp.x-P1.x,emp.z-P1.z),Math.hypot(own.x-P1.x,own.z-P1.z))<1.4){emp.mouthUntil=performance.now()+2500;say(emp.name+': ধরছি! জিনিস ফেরত দেন, লজ্জা করে না?');cart=[];thief=false;}
  else if(!cart.length||far>70){thief=false;cart=[];}}
 else for(const p of[own,emp]){walk(p,dt,p.R.door.x,p.R.door.z);if(Math.hypot(P1.x-p.x,P1.z-p.z)<3)p.face=Math.atan2(p.x-P1.x,p.z-P1.z);}
 ['করিম','নুসরাত','রফিক'].forEach((n,i)=>{const p=person('shop:cust'+i,n,i===1?'f':'m',E[1]+i,E[2]-2,'তুমি এই দোকানের ক্রেতা, বাজার করতে এসেছ।',i===1?'Kore':'Puck');
  if(!custs.includes(p))custs.push(p);
  const close=Math.hypot(P1.x-p.x,P1.z-p.z)<10;
  if(!p.goal){const m=bays[Math.random()*bays.length|0];p.cat=m[0].slice(4);p.item=CAT[p.cat][1][0];p.mark=[m[1],m[2]];p.goods=p.reach=p.task=null;p.onTill=false;p.goal=spot(m[1],m[2]);p.stage=0;p.t=0;p.life=0;}
  if(TASK.run(p,dt))return;
  if(p.stage===1&&!p.done){ /* কাউন্টারে পৌঁছে: রাখো, টাকা দাও, আবার তোলো */
   if(walk(p,dt,p.goal[0],p.goal[1])||p.life>60){p.done=true;TASK.plan(p,'put','counter',T[1],T[2]);}else p.life+=dt;return;}
  if(p.stage===1){p.t+=dt;if(p.t>2){p.stage=2;p.t=0;if(close){own.mouthUntil=performance.now()+2500;say(own.name+': '+p.item[1]+' টাকা দেন। আবার আসবেন।');}TASK.plan(p,'take','counter',T[1],T[2]);if(TASK.item(p.cat).eat&&Math.random()<.5)TASK.plan(p,'eat');p.goal=spot(E[1],E[2]);p.life=0;}return;}
  p.life+=dt;if(walk(p,dt,p.goal[0],p.goal[1])||p.life>60){
   if(p.stage===0){p.stage=1;p.done=false;p.t=0;p.life=0;if(close){p.mouthUntil=performance.now()+2200;say(n+': '+p.item[0]+' '+p.item[1]+' টাকা? নিলাম।');}TASK.plan(p,'take',p.cat,p.mark[0],p.mark[1]);p.goal=spot(T[1],T[2]-1-i);}
   else{p.goods=p.reach=null;p.goal=null;}}});};
AI_CONFIG.SHOPS.push({name:'সুপার মার্কেট',x:E[1],z:E[2]});AI_CONFIG.MAX_NPC+=5;
})();
