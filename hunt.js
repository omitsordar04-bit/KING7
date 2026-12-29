'use strict';
/* monsters, pistol, health, survival items */
(()=>{
const f32=v=>new Float32Array(b64bytes(v).buffer),PI=Math.PI;
/* ---------- monster meshes ---------- */
const sk=prog(`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 c;layout(location=2)in vec4 j;layout(location=3)in vec4 wt;layout(location=4)in vec3 nr;layout(location=5)in float low;
uniform mat4 uVP,uM;uniform vec4 uB[162];uniform vec3 uJaw;out vec3 vP,vC,vN,vR;
void main(){vec4 v=vec4(p+uJaw*low,1.),m=vec4(nr,0.);vR=p;vec3 s=vec3(0.),t=vec3(0.);
 for(int k=0;k<4;k++){int b=int(j[k])*3;s+=wt[k]*vec3(dot(uB[b],v),dot(uB[b+1],v),dot(uB[b+2],v));t+=wt[k]*vec3(dot(uB[b],m),dot(uB[b+1],m),dot(uB[b+2],m));}
 vec4 w=uM*vec4(s,1.);vP=w.xyz;vC=c;vN=mat3(uM)*t;gl_Position=uVP*w;}`,`#version 300 es
precision highp float;in vec3 vP,vC,vN,vR;out vec4 o;uniform vec3 uCam,uFog;uniform float uAmb,uFar,uFlash,uSize;
float hs(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
float ns(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 tc=uCam-vP;float d=length(tc);vec3 v=tc/d,n=normalize(vN);if(dot(n,v)<-.25)n=-n;
 bool eye=vC.r>.55&&vC.g<.1&&vC.b<.1;
 vec3 q=vR/uSize*24.;
 float big=ns(q*.45),mid=ns(q*1.6),fine=ns(q*5.);
 float vein=1.-smoothstep(0.,.07,abs(ns(q*.9+7.)-.5));
 vec3 base=vC*(.62+.45*big+.3*mid+.22*fine);
 base=mix(base,base*vec3(.55,.25,.28),vein*.55);
 n=normalize(n+.55*(vec3(ns(q*3.),ns(q*3.+11.),ns(q*3.+23.))-.5));
 vec3 key=normalize(vec3(.5,.75,.35)),back=normalize(vec3(-.6,.3,-.7));
 float dif=smoothstep(-.25,1.,dot(n,key));
 vec3 c=base*(mix(vec3(.16,.12,.14),vec3(.5,.52,.62),n.y*.5+.5)+vec3(1.15,.98,.82)*dif)*uAmb;
 c*=mix(.55,1.,smoothstep(0.,.45,vP.y));
 c+=vec3(1.,.92,.85)*pow(max(dot(n,normalize(v+key)),0.),32.)*.28*(.4+mid)*uAmb;
 float rim=pow(1.-max(dot(n,v),0.),3.);
 c+=vec3(.75,.1,.08)*rim*(.25+.45*max(dot(n,back),0.));
 c=mix(c,vec3(1.,.9,.8),uFlash);
 if(eye)c=vec3(1.,.08,.03)*1.35;
 o=vec4(mix(c,uFog,smoothstep(uFar*.45,uFar,d)*(eye?.25:1.)),1.);}`);
const TYPES_M={demon:{h:2.15,hp:8,v:1,dmg:22},blue:{h:1.95,hp:6,v:1.35,dmg:18},orc:{h:1.9,hp:5,v:1.75,dmg:16},yeti:{h:2.25,hp:7,v:.85,dmg:24},ninja:{h:1.75,hp:4,v:2.15,dmg:12}};
const MESH={};
function makeMouth(C,V,col,J,W){const m=f32(C.a.Idle.m),N=V.length/3,eyes=[];
 for(let v=0;v<N;v++){const r=col[v*3],g=col[v*3+1],b=col[v*3+2];if(g<20&&b<12&&r>=140)eyes.push(v);}
 if(!eyes.length)return null;const head=J[eyes[0]*4],o=head*12,M=m.subarray(o,o+12);
 const posed=v=>{const p=[0,0,0];for(let k=0;k<4;k++){const q=J[v*4+k]*12,w=W[v*4+k];for(let r=0;r<3;r++)p[r]+=w*(m[q+r*4]*V[v*3]+m[q+r*4+1]*V[v*3+1]+m[q+r*4+2]*V[v*3+2]+m[q+r*4+3]);}return p;};
 const E=eyes.map(posed),ex=E.reduce((s,p)=>s+p[0],0)/E.length,ey=Math.min(...E.map(p=>p[1])),wide=Math.max(.07,Math.min(.2,(Math.max(...E.map(p=>p[0]))-Math.min(...E.map(p=>p[0])))*.7)),y=ey-.075;
 let z=-9;for(let v=0;v<N;v++){if(J[v*4]!==head)continue;const p=posed(v);if(Math.abs(p[0]-ex)<wide&&Math.abs(p[1]-y)<.06)z=Math.max(z,p[2]);}
 if(z<-8)z=Math.max(...E.map(p=>p[2]));
 /* inverse of the head matrix: idle pose -> bind space */
 const a=M[0],b=M[1],c=M[2],d=M[4],e=M[5],f=M[6],g=M[8],h=M[9],i=M[10],det=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
 const I=[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d].map(x=>x/det);
 const dir=p=>[0,1,2].map(r=>I[r*3]*p[0]+I[r*3+1]*p[1]+I[r*3+2]*p[2]),back=p=>dir([p[0]-M[3],p[1]-M[7],p[2]-M[11]]);
 const P_=[],Nn=[],Cc=[],Jj=[],Ww=[],Lo=[],Ii=[];
 const tri=(pts,colr,lows)=>{const s=P_.length/3,nr=dir([0,0,1]);pts.forEach((p,k)=>{P_.push(...back(p));Nn.push(...nr);Cc.push(...colr);Jj.push(head,0,0,0);Ww.push(1,0,0,0);Lo.push(lows[k]);});for(let k=1;k<pts.length-1;k++)Ii.push(s,s+k,s+k+1);};
 const Z=z+.006,hw=wide,oval=[];for(let k=0;k<12;k++){const t=k/12*PI*2;oval.push([ex+Math.cos(t)*hw,y+Math.sin(t)*.014,Z]);}
 tri(oval,[45,4,6],oval.map(p=>p[1]<y-.001?1:0));
 for(let k=0;k<6;k++){const x=ex-hw*.8+k*hw*.32,s=hw*.11,len=(k===1||k===4)?.042:.025;
  tri([[x-s,y+.012,Z+.004],[x,y+.012-len,Z+.006],[x+s,y+.012,Z+.004]],[222,210,170],[0,0,0]);
  tri([[x-s,y-.012,Z+.005],[x+s,y-.012,Z+.005],[x,y-.012+len*.8,Z+.007]],[205,190,150],[1,1,1]);}
 return{p:new Float32Array(P_),n:new Float32Array(Nn),c:new Uint8Array(Cc),j:new Uint8Array(Jj),w:new Float32Array(Ww),low:new Float32Array(Lo),i:new Uint16Array(Ii),down:dir([0,-.075,0])};}
function monMesh(k){if(MESH[k])return MESH[k];const C=MON[k],V=f32(C.v),ix=new Uint16Array(b64bytes(C.i).buffer);let nor=new Float32Array(V.length);
 for(let t=0;t<ix.length;t+=3){const p=[0,1,2].map(i=>ix[t+i]*3),u=[0,1,2].map(i=>V[p[1]+i]-V[p[0]+i]),w=[0,1,2].map(i=>V[p[2]+i]-V[p[0]+i]);
  const f=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const q of p)for(let i=0;i<3;i++)nor[q+i]+=f[i];}
 let pos=V,col=b64bytes(C.c),J=b64bytes(C.j),W=f32(C.w),index=ix,low=new Float32Array(V.length/3),down=[0,0,0];
 const mouth=k==='ninja'?null:makeMouth(C,pos,col,J,W);
 if(mouth){const n0=V.length/3,add=(A,B)=>{const o=new A.constructor(A.length+B.length);o.set(A);o.set(B,A.length);return o;};
  pos=add(pos,mouth.p);nor=add(nor,mouth.n);col=add(col,mouth.c);J=add(J,mouth.j);W=add(W,mouth.w);low=add(low,mouth.low);index=add(index,mouth.i.map(i=>i+n0));down=mouth.down;}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);vbo(pos,0,3);vbo(col,1,3,gl.UNSIGNED_BYTE,true);vbo(J,2,4,gl.UNSIGNED_BYTE);vbo(W,3,4);vbo(nor,4,3);vbo(low,5,1);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);gl.bindVertexArray(null);
 const a={};for(const n in C.a)a[n]={f:C.a[n].f,d:C.a[n].d,m:f32(C.a[n].m)};
 return MESH[k]={vao,down,n:index.length,a,N:C.nb*12,pose:new Float32Array(C.nb*12)};}
let order=0;
function init(g){const k=Object.keys(TYPES_M)[order++%5],T=TYPES_M[k];
 Object.assign(g,{k,hp:T.hp,max:T.hp,head:Math.random()*7,sp:0,time:Math.random(),pace:.85+Math.random()*.3,roar:0,roared:false,jaw:0,anim:'Idle',at:0,hit:0,flash:0,atk:0,cool:0,struck:false,say:2+Math.random()*4,stride:0,stall:0});}
gm.n=0; /* the old box ghost is no longer drawn */
/* ---------- path finding: one distance field from the player, shared by all monsters ---------- */
const G=.4,N=120,dist=new Int32Array(N*N),wall=new Uint8Array(N*N),queue=new Int32Array(N*N);let ox=0,oz=0,pathT=0;
function field(shut=true){ox=Math.floor(P1.x/G)-N/2;oz=Math.floor(P1.z/G)-N/2;wall.fill(0);dist.fill(-1);
 const stamp=(q,p)=>{const a=Math.max(0,Math.ceil((q[0]-p)/G-ox-.5)),b=Math.min(N-1,Math.floor((q[2]+p)/G-ox-.5)),c=Math.max(0,Math.ceil((q[1]-p)/G-oz-.5)),d=Math.min(N-1,Math.floor((q[3]+p)/G-oz-.5));
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)wall[j*N+i]=1;};
 for(const b of near3()){for(const q of b.solids)stamp(q,.22);
  for(const R of b.rooms){for(const f of R.furn)if(!f.held&&f.h>.5)stamp(f.box,.1);if((shut||R.locked)&&!(doors[R.key]&&doors[R.key].open))stamp(doorBox(R.door),.1);}}
 let h=0,t=0;const s=(N/2)*N+N/2;dist[s]=0;queue[t++]=s;
 while(h<t){const c=queue[h++],x=c%N,z=c/N|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=x+dx,j=z+dz;if(i<0||j<0||i>=N||j>=N)continue;const n=j*N+i;
   if(dist[n]>=0||wall[n]||(dx&&dz&&(wall[z*N+i]||wall[j*N+x])))continue;dist[n]=dist[c]+1;queue[t++]=n;}}}
const doorBox=d=>{const h=d.side==='N'||d.side==='S';return[d.x-(h?.55:.06),d.z-(h?.06:.55),d.x+(h?.55:.06),d.z+(h?.06:.55)];};
/* a point a few cells downhill from the monster */
function waypoint(g){let i=Math.floor(g.x/G)-ox,j=Math.floor(g.z/G)-oz;if(i<1||j<1||i>=N-1||j>=N-1)return null;let found=false;
 for(let s=0;s<3;s++){let best=dist[j*N+i]<0?1e9:dist[j*N+i],bi=i,bj=j;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const v=dist[(j+dz)*N+i+dx];if(v>=0&&v<best&&!(dx&&dz&&(wall[j*N+i+dx]||wall[(j+dz)*N+i]))){best=v;bi=i+dx;bj=j+dz;}}
  if(bi===i&&bj===j)break;i=bi;j=bj;found=true;}
 return found?[(i+ox+.5)*G,(j+oz+.5)*G]:null;}
function sight(x,z,x2,z2){const d=Math.hypot(x2-x,z2-z),n=Math.ceil(d/.08),walls=near3().flatMap(b=>b.solids.filter(q=>q[4]>=H));
 for(const R of rooms())if(!(doors[R.key]&&doors[R.key].open))walls.push(doorBox(R.door));
 for(let s=1;s<n;s++){const px=x+(x2-x)*s/n,pz=z+(z2-z)*s/n;if(walls.some(q=>inBox(q,px,pz)))return false;}return true;}
function pushOut(g){const r=.24;for(const q of near3().flatMap(b=>b.solids.concat(b.rooms.filter(R=>!(doors[R.key]&&doors[R.key].open)).map(R=>doorBox(R.door))))){const nx=Math.max(q[0],Math.min(g.x,q[2])),nz=Math.max(q[1],Math.min(g.z,q[3])),dx=g.x-nx,dz=g.z-nz,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){g.x=nx+dx/d*r;g.z=nz+dz/d*r;}}}
const vol=d=>Math.max(0,1-d/18),pan=(x,z)=>{const dx=x-P1.x,dz=z-P1.z,d=Math.hypot(dx,dz)||1;return(dx*Math.cos(P1.yaw)-dz*Math.sin(P1.yaw))/d;};
const sound=(g,n,v,rate)=>{const d=Math.hypot(g.x-P1.x,g.z-P1.z);if(d<18){Snd.play(n,v*vol(d),pan(g.x,g.z),rate);GAZE.noise(g.x,g.z,2);}};
/* ---------- health ---------- */
let hp=100,calm=0;const corpses=[],waiting=[];
function hurt(n){hp-=n;calm=0;const h=$('hurt');h.style.transition='opacity .15s';h.style.opacity=.85;setTimeout(()=>h.style.opacity=0,220);Snd.play('stinger_hit_low_01',.8);grunt();if(navigator.vibrate)navigator.vibrate(90);}
/* ---------- monster behaviour (replaces the old ghostAI) ---------- */
ghostAI=dt=>{noise.t-=dt;pathT-=dt;if(pathT<=0){field();pathT=.35;}
 for(const g of ghosts){if(!g.k)init(g);const T=TYPES_M[g.k],d=Math.hypot(P1.x-g.x,P1.z-g.z)||.01;
  g.flash=Math.max(0,g.flash-dt*5);g.cool-=dt;g.say-=dt;
  if(g.say<.8&&!g.voiced){g.voiced=true;sound(g,Math.random()<.65?'creature_growl_low':'breath_slow_01',1,g.k==='ninja'?1.25:g.k==='yeti'?.75:1);}
  if(g.say<0){g.say=4+Math.random()*6;g.voiced=false;}
  if(g.hit>0){g.hit-=dt;setAnim(g,'HitReact',dt);continue;}
  if((g.stun||0)>0){g.stun-=dt;setAnim(g,'Idle',dt);continue;}
  if(g.atk>0){g.atk+=dt;setAnim(g,'Punch',dt);g.head=Math.atan2(P1.x-g.x,P1.z-g.z);
   if(!g.struck&&g.atk>.4){g.struck=true;if(d<1.55&&P1.y<1.2&&!window.CLIMB&&sight(g.x,g.z,P1.x,P1.z)){hurt(T.dmg);if(hp<=0){end('ভূত! মনস্টার তোমাকে মেরে ফেলেছে');return true;}}}
   if(g.atk>.9){g.atk=0;g.cool=.9;}continue;}
  const seen=d<14&&sight(g.x,g.z,P1.x,P1.z);
  if(g.roar>0){g.roar-=dt;g.head=Math.atan2(P1.x-g.x,P1.z-g.z);setAnim(g,'Wave',dt);continue;}
  if(seen&&!g.roared&&d<9&&d>2.5){g.roared=true;g.roar=1.1;g.at=0;sound(g,'creature_growl_low',1,.85);continue;}
  if(d<1.25&&seen){if(g.cool<=0){g.atk=.001;g.at=0;g.struck=false;sound(g,'creature_growl_low',1,1.3);}else setAnim(g,'Idle',dt);continue;}
  /* walk like a person: follow corridors and doors, turn gradually, hurry only when close */
  let t=seen&&d<3?[P1.x,P1.z]:waypoint(g)||[P1.x,P1.z];
  const want=Math.atan2(t[0]-g.x,t[1]-g.z),diff=Math.atan2(Math.sin(want-g.head),Math.cos(want-g.head));
  g.head+=Math.sign(diff)*Math.min(Math.abs(diff),4.5*dt);
  const top=Math.min(2.9,g.pace*T.v*(1+Math.min(save.level,15)*.03))*(seen&&d<6?1.4:1)*(M.mod==='fast'?1.2:1);
  g.sp+=(top*Math.max(.15,Math.cos(diff))-g.sp)*Math.min(1,dt*3);
  const x=g.x,z=g.z;moveGhost(g,Math.sin(g.head)*g.sp*dt,Math.cos(g.head)*g.sp*dt,dt);pushOut(g);
  for(const o of ghosts){if(o===g)continue;const a=g.x-o.x,b=g.z-o.z,l=Math.hypot(a,b);if(l<.6&&l>1e-3){g.x+=a/l*(.6-l)*.5;g.z+=b/l*(.6-l)*.5;}}
  const moved=Math.hypot(g.x-x,g.z-z);setAnim(g,moved>.004?'Walk':'Idle',dt,g.sp/(T.h*.72));
  g.stride+=moved;if(g.stride>T.h*.42){g.stride=0;sound(g,'creature_step_heavy',.4,g.k==='ninja'?1.3:1);}
  if(d>45){Object.assign(g,spawn());g.k=null;}}
 return false;};
function setAnim(g,n,dt,rate){if(g.anim!==n){g.anim=n;g.at=0;}else g.at+=dt*(n==='Walk'?rate||1:n==='Punch'?1:.9);}
/* ---------- pistol ---------- */
save.mag??=8;save.res??=32;save.bag??={};save.got??=[];
let cool=0,reloading=0,aimT=0,flash=0,tracer=null;
function reload(){if(reloading>0||save.mag>=8)return;if(!save.res)return say('গুলি শেষ। গুলির বাক্স খোঁজো');Snd.init();reloading=1.5;aimT=1.6;tone('noise',0,0,.08,.5,2500);setTimeout(()=>tone('noise',0,0,.1,.6,1500),650);setTimeout(()=>tone('square',500,200,.08,.3,2000),1300);}
function fire(){if(paused||H1||climb||window.CARRY||cool>0||reloading>0)return;aimT=2;if(!save.mag){tone('square',900,700,.05,.2,3000);return reload();}
 save.mag--;cool=.32;flash=.07;tone('noise',0,0,.22,1,3500);tone('square',180,45,.18,.8,900);makeNoise(P1.x,P1.z,3);
 const wall=FIGHT.ray(28),man=FIGHT.person(wall.d,.35);
 let best=null,bd=Math.min(wall.d+.4,man?Math.hypot(man.x-P1.x,man.z-P1.z):28);for(const g of ghosts){if(!g.k)continue;const dx=g.x-P1.x,dz=g.z-P1.z,d=Math.hypot(dx,dz),a=Math.atan2(-dx,-dz),off=Math.abs(Math.atan2(Math.sin(a-P1.yaw),Math.cos(a-P1.yaw)));
  if(d<bd&&off<Math.max(.2,Math.atan(.8/d))&&sight(P1.x,P1.z,g.x,g.z)){best=g;bd=d;}}
 if(best){P1.yaw=Math.atan2(P1.x-best.x,P1.z-best.z);best.hp--;SFX.shot();best.flash=.8;best.hit=.3;best.atk=0;best.at=0;best.anim='';sound(best,'stinger_hit_low_02',.9,1.4);sound(best,'creature_growl_low',.8,1.5);if(best.hp<=0)kill(best);}
 else if(man){LIFE.hit(man,60,'player');SFX.shot();}
 else if(wall.hit){FIGHT.mark(wall.p);SFX.wall();}
 tracer={t:.07,to:best?[best.x,1.2,best.z]:man?[man.x,1.2,man.z]:wall.p};
 if(!save.mag)setTimeout(reload,350);}
function kill(g){ghosts.splice(ghosts.indexOf(g),1);g.anim='Death';g.at=0;g.dead=0;corpses.push(g);waiting.push(9);sound(g,'creature_growl_low',1,.6);say('মনস্টার শেষ!');
 extra.push({id:'drop'+Math.random(),k:'ammo',x:g.x,z:g.z,y:0});
 const s=M.steps&&M.steps[M.cur];if(s&&s.t==='kill')s.have++;}
/* ---------- survival items: every one can be picked up ---------- */
const INFO={Axe:['কুড়াল',.75],Backpack:['ব্যাগ',.55],Battery_Big:['বড় ব্যাটারি',.26],Battery_Small:['ছোট ব্যাটারি',.2],BearTrap_Open:['ভালুকের ফাঁদ',.55],Bonfire_Fire:['আগুনের কাঠ',.6],Can_Closed:['খাবারের কৌটা',.22],Can_Broken:['ভাঙা কৌটা',.22],Can_Red:['লাল কৌটা',.22],Compass_Open:['কম্পাস',.24],FirstAidKit:['ওষুধের বাক্স',.42],FirstAidKit_Hard:['শক্ত ওষুধের বাক্স',.42],FlareGun:['ফ্লেয়ার গান',.36],GasCan:['তেলের ক্যান',.5],Knife:['ছুরি',.42],Match:['দিয়াশলাই কাঠি',.22],Match_Burnt:['পোড়া কাঠি',.22],Matchbox:['দিয়াশলাই বাক্স',.24],Pan:['কড়াই',.5],Phone:['ফোন',.24],Pot:['হাঁড়ি',.42],Pot_Small:['ছোট হাঁড়ি',.32],PropaneTank:['গ্যাস সিলিন্ডার',.55],Radio:['রেডিও',.42],Raft:['ভেলা',1.1],Raft_Paddle:['বৈঠা',1],Shovel:['বেলচা',.9],Tent:['তাঁবু',1.1],Torch:['টর্চ',.55],WaterBottle_3:['পানির বোতল',.32],WoodLog:['কাঠের গুঁড়ি',.6],WoodenTorch:['মশাল',.6],ammo:['গুলির বাক্স',.3]};
const NAMES=Object.keys(INFO).filter(k=>k!=='ammo'),im={};
function imesh(k){if(im[k])return im[k];const B=new Builder();
 if(k==='ammo'){B.box(-.5,0,-.3,.5,.42,.3,[70,110,55]);B.box(-.52,.3,-.32,.52,.36,.32,[230,190,60]);for(let i=0;i<4;i++){const x=-.36+i*.24;B.box(x-.06,.42,-.07,x+.06,.62,.07,[215,160,60]);B.box(x-.035,.62,-.04,x+.035,.72,.04,[190,110,60]);}return im[k]={m:B.mesh(),s:.3};}
 const s=model('S_'+k).s;B.model('S_'+k,0,0,0,0,1);return im[k]={m:B.mesh(),s:INFO[k][1]/Math.max(...s)};}
const extra=[],roomCache=new Map();
function roomExtra(R){let l=roomCache.get(R.key);if(l)return l;if(R.locked)return[];const r=rng(77,R.bx,R.bz,R.i,R.j);l=[];
 const want=[];const n=1+(r()<.45?1:0);for(let i=0;i<n;i++)want.push(pick(r,NAMES));if(r()<.45)want.push('ammo');if(r()<.18)want.push('FirstAidKit');
 want.forEach((k,i)=>{for(let t=0;t<20;t++){const x=R.x+.7+r()*4.6,z=R.z+.7+r()*4.6;if(R.furn.some(f=>x>f.box[0]-.25&&x<f.box[2]+.25&&z>f.box[1]-.25&&z<f.box[3]+.25))continue;l.push({id:R.key+':x'+i,k,x,z,y:0});break;}});
 roomCache.set(R.key,l);return l;}
function around(){const got=new Set(save.got);return rooms().flatMap(roomExtra).concat(extra).filter(o=>!got.has(o.id));}
function nearExtra(){let best=null,bd=1.6;for(const o of around()){const d=Math.hypot(o.x-P1.x,o.z-P1.z);if(d<bd&&Math.abs(P1.y-o.y)<1&&sight(P1.x,P1.z,o.x,o.z)){best=o;bd=d;}}return best;}
function collect(o){save.got.push(o.id);if(save.got.length>600)save.got.shift();const i=extra.indexOf(o);if(i>=0)extra.splice(i,1);ACT('pick');Snd.play('ui_item_pickup',.9);
 let note='';if(o.k==='ammo'){save.res+=10;note=' · গুলি +১০';}
 else{save.bag[o.k]=(save.bag[o.k]||0)+1;
  if(o.k==='WoodLog'){save.wood+=3;note=' · কাঠ +৩';}else if(o.k==='BearTrap_Open'){save.iron+=2;note=' · লোহা +২';}else if(/Battery/.test(o.k)){M.juice=45;note=' · টর্চ চার্জ';}}
 say(INFO[o.k][0]+' তুললে'+note);const s=M.steps&&M.steps[M.cur];if(s&&s.t==='supply')s.have++;store();}
/* medicine, food and water heal */
const HEAL={FirstAidKit:60,FirstAidKit_Hard:60,Can_Closed:20,Can_Red:20,WaterBottle_3:15};
function heal(){if(paused)return;const k=Object.keys(HEAL).find(k=>save.bag[k]);if(!k)return say('ব্যাগে ওষুধ বা খাবার নেই');if(hp>=100)return say('শরীর ভালো আছে');save.bag[k]--;hp=Math.min(100,hp+HEAL[k]);Snd.play('ui_confirm',.7);say(INFO[k][0]+' ব্যবহার করলে');store();}
/* ---------- buttons: icons only ---------- */
const svg_=d=>'<svg viewBox="0 0 24 24">'+d+'</svg>';
const PISTOL='<path d="M2 6h19v5h-8l-1 3H9.500L8 20H3.500L5 11H2zM13 11c0 3-2 3-3 3M18 4v2"/>';
function mk(id,icon,right,bottom,size,fn){const o=document.createElement('button');o.id=id;o.className='act';o.innerHTML=svg_(icon);o.setAttribute('aria-label',id);
 o.style.cssText=`right:calc(${right}px*var(--b));bottom:calc(${bottom}px*var(--b));width:calc(${size}px*var(--b));height:calc(${size}px*var(--b))`;$('hud').appendChild(o);
 o.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();fn();});return o;}
let trigger=null;const fb=mk('bFire',PISTOL,18,238,72,fire);fb.addEventListener('pointerdown',e=>trigger=e.pointerId);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===trigger)trigger=null;});
mk('bReload','<path d="M20 12a8 8 0 11-3-6M17 2v5h-5M9 10v6M12 9v7M15 10v6"/>',100,240,50,()=>{if(!paused)reload();});
mk('bHeal','<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',162,240,50,heal);
mk('bInv','<path d="M6 8h12l1 13H5zM9 8V6a3 3 0 016 0v2M9 13h6"/>',224,240,50,()=>{if(paused)return;const l=Object.keys(save.bag).filter(k=>save.bag[k]);
 panel('<h1>ব্যাগ</h1><ol>'+(l.length?l.map(k=>`<li>${INFO[k][0]} × ${bn(save.bag[k])}</li>`).join(''):'<li>খালি</li>')+'</ol><b class="ok"></b>');scr.querySelector('.ok').onclick=close;});
const use=$('bUse').cloneNode(true);$('bUse').replaceWith(use);
use.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();if(paused)return;if(!H1&&!window.CARRY){const o=nearExtra();if(o&&!target(items()))return collect(o);}grabBlock();});
addEventListener('keydown',e=>{if(e.code==='KeyQ')fire();if(e.code==='KeyT')reload();if(e.code==='KeyH')heal();if(e.code==='KeyG'){const o=nearExtra();if(o)collect(o);}});
const face=$('bFace');if(face)face.innerHTML=svg_('<circle cx="12" cy="12" r="9"/><path d="M9 9v1M15 9v1M8 15c2 2 6 2 8 0"/>');
const playIcons=()=>{for(const b of scr.querySelectorAll('.ok,.no'))if(!b.closest('.card')&&!b.firstElementChild)b.innerHTML=svg_('<path d="M8 5l12 7-12 7z"/>');};
new MutationObserver(playIcons).observe(scr,{childList:true,subtree:true});playIcons();
document.body.insertAdjacentHTML('beforeend',`<style>#screen b svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;vertical-align:middle}
#hpb{position:fixed;right:52px;top:14px;width:110px;height:12px;border:1px solid #fff8;border-radius:8px;background:#0008;overflow:hidden;z-index:4;pointer-events:none}#hpb i{display:block;height:100%}
#ammo{position:fixed;right:calc(20px*var(--b));bottom:calc(314px*var(--b));font-size:15px;font-weight:700;text-shadow:0 1px 3px #000;pointer-events:none;z-index:4}
#bFire{border-color:#ff7a5c}</style><div id="hpb"><i></i></div><div id="ammo"></div>`);
/* ---------- game loop ---------- */
const up=update;update=dt=>{up(dt);if(paused){trigger=null;return;}
 cool-=dt;aimT-=dt;flash-=dt;calm+=dt;if(tracer&&(tracer.t-=dt)<0)tracer=null;
 if(reloading>0){reloading-=dt;if(reloading<=0){const n=Math.min(8-save.mag,save.res);save.mag+=n;save.res-=n;}}
 if(trigger!==null)fire();
 if(calm>6&&hp<100)hp=Math.min(100,hp+3*dt);
 for(let i=waiting.length-1;i>=0;i--)if((waiting[i]-=dt)<0){waiting.splice(i,1);ghosts.push(spawn());}
 for(let i=corpses.length-1;i>=0;i--){const c=corpses[i];c.at+=dt;c.dead+=dt;if(c.dead>6)corpses.splice(i,1);}
 window.AIMT=H1?0:aimT;};
/* gun-metal copy of the flare gun model, with the muzzle pointing forward */
let gun=null;function gunMesh(){if(gun)return gun;const m=model('S_FlareGun'),B=new Builder();let sx=0,n=0;for(let i=0;i<m.p.length;i+=3)if(m.p[i+1]<m.s[1]*.3){sx+=m.p[i];n++;}
 for(let i=0;i<m.p.length;i++)B.p.push(m.p[i]);for(let i=0;i<m.c.length;i+=3){const red=m.c[i]>m.c[i+1]*1.5;const v=red?[105,110,122]:[45,45,52];B.c.push(...v);}
 return gun={m:B.mesh(),turn:sx/(n||1)<0?PI/2:-PI/2,s:.34/m.s[0]};}
const bar=(()=>{const q=c=>{const B=new Builder();B.box(0,0,-.012,1,.07,.012,c);return B.mesh();};return{bg:q([30,10,10]),fg:q([235,40,30])};})();
const spark=(()=>{const B=new Builder();B.box(-.05,-.05,-.05,.05,.05,.05,[255,220,90]);return B.mesh();})();
const streak=(()=>{const B=new Builder();B.box(-.008,-.008,0,.008,.008,1,[255,230,120]);return B.mesh();})();
const dr=draw;draw=()=>{dr();const u=world.u;gl.useProgram(world.p);
 const d=(m,X,a,glow)=>{gl.uniformMatrix4fv(u.uM,false,X);gl.uniform1f(u.uAmb,a);gl.uniform1f(u.uGlow,glow||0);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 const now=performance.now()/1000;
 for(const o of around()){if(Math.hypot(o.x-P1.x,o.z-P1.z)>24)continue;const I=imesh(o.k);d(I.m,mat(o.x,o.y+.12+Math.sin(now*2+o.x)*.04,o.z,now*.8+o.z,I.s),1,.25);}
 FIGHT.drawMarks(d);
 if(window.AIMT>0&&window.HAND){const G_=gunMesh(),h=window.HAND;d(G_.m,mat(h[0],h[1]-.09,h[2],P1.yaw+G_.turn,G_.s),1.2,.15);
  if(flash>0){const f=[-Math.sin(P1.yaw),-Math.cos(P1.yaw)];d(spark,mat(h[0]+f[0]*.25,h[1],h[2]+f[1]*.25,now*30,2),1,3);}
  if(tracer){const dx=tracer.to[0]-h[0],dz=tracer.to[2]-h[2],l=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),m=mat(h[0],h[1],h[2],ry);for(let i=8;i<11;i++)m[i]*=l;m[9]=tracer.to[1]-h[1];d(streak,m,1,3);}}
 for(const g of ghosts.concat(corpses)){if(!g.k||Math.hypot(g.x-P1.x,g.z-P1.z)>30)continue;
  if(!g.dead&&g.hp<g.max){const T=TYPES_M[g.k],c=Math.cos(P1.yaw),n=Math.sin(P1.yaw),x=g.x-c*.4,z=g.z+n*.4;
   const put=(m,w,zo)=>{const X=mat(x+n*zo,T.h+.12,z+c*zo,P1.yaw);for(let i=0;i<3;i++)X[i]*=w;d(m,X,1,.6);};put(bar.bg,.8,0);put(bar.fg,.8*g.hp/g.max,.03);}}
 for(const g of ghosts.concat(corpses))if(g.k&&Math.hypot(g.x-P1.x,g.z-P1.z)<24){const X=mat(g.x,.008,g.z,g.head);for(let i=0;i<3;i++){X[i]*=.75;X[8+i]*=.6;}d(shadow,X,.4);}
 gl.uniform1f(u.uGlow,0);
 const s=sk.u,vp=viewProj(null,P1.yaw,P1.pitch,cv.width/cv.height);gl.useProgram(sk.p);gl.uniformMatrix4fv(s.uVP,false,vp);
 gl.uniform3f(s.uCam,P1.x+Math.sin(P1.yaw)*2.5,P1.y+2,P1.z+Math.cos(P1.yaw)*2.5);gl.uniform3f(s.uFog,.045,.04,.055);gl.uniform1f(s.uFar,FAR);
 for(const g of ghosts.concat(corpses)){if(!g.k){if(!g.dead)init(g);}if(Math.hypot(g.x-P1.x,g.z-P1.z)>Math.min(30,FAR))continue;
  const m=monMesh(g.k),a=m.a[g.anim]||m.a.Idle,once=g.anim==='Death'||g.anim==='HitReact'||g.anim==='Punch';
  let ph=g.at/(g.anim==='Punch'?.9:g.anim==='HitReact'?.3:a.d);ph=once?Math.min(.999,ph):ph%1;const f=ph*(a.f-1),i=f|0,r=f-i,j=Math.min(a.f-1,i+1);
  for(let k=0;k<m.N;k++)m.pose[k]=a.m[i*m.N+k]*(1-r)+a.m[j*m.N+k]*r;
  const open=g.dead?.8:g.roar>0?.75+.25*Math.sin(now*22):g.atk>0||g.hit>0?.9:g.say>0&&g.say<.8?.7:.12+.1*Math.sin(now*3+g.head);
  g.jaw=(g.jaw||0)+(open-(g.jaw||0))*.3;gl.uniform3f(s.uJaw,m.down[0]*g.jaw,m.down[1]*g.jaw,m.down[2]*g.jaw);gl.uniform1f(s.uSize,530);
  const h=TYPES_M[g.k].h;gl.uniformMatrix4fv(s.uM,false,mat(g.x,g.dead>4?-(g.dead-4)*.8:0,g.z,g.head,h));gl.uniform4fv(s.uB,m.pose);
  gl.uniform1f(s.uAmb,darkBlock(Math.floor(g.x/P),Math.floor(g.z/P))?.45:1);gl.uniform1f(s.uFlash,g.flash*.5);
  gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}
 gl.useProgram(world.p);gl.bindVertexArray(null);
 $('hpb').firstChild.style.cssText=`width:${Math.max(0,hp)}%;background:${hp>50?'#4c5':hp>25?'#ea3':'#e33'}`;
 $('ammo').textContent=reloading>0?'ভরছে…':`${bn(save.mag)} / ${bn(save.res)}`;};
function path(x,z){field(false);const out=trace(x,z);field();return out;}
function trace(x,z){let i=Math.floor(x/G)-ox,j=Math.floor(z/G)-oz;const in_=(i,j)=>i>0&&j>0&&i<N-1&&j<N-1;
 if(!in_(i,j)){const dx=x-P1.x,dz=z-P1.z,k=20/Math.max(Math.abs(dx),Math.abs(dz));i=Math.floor((P1.x+dx*k)/G)-ox;j=Math.floor((P1.z+dz*k)/G)-oz;}
 let best=-1,bs=1e9;for(let r=0;r<=5&&best<0;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(!in_(i+a,j+b))continue;const v=dist[(j+b)*N+i+a];if(v>=0&&v<bs){bs=v;best=(j+b)*N+i+a;}}
 const out=[];for(let c=best,n=0;c>=0&&dist[c]>0&&n<300;n++){const cx=c%N,cz=c/N|0;if(n%2===0)out.push([(cx+ox+.5)*G,(cz+oz+.5)*G]);let next=-1,low=dist[c];
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=(cz+b)*N+cx+a;if(in_(cx+a,cz+b)&&dist[q]>=0&&dist[q]<low){low=dist[q];next=q;}}c=next;}
 return out.reverse();}
window.HUNT={brawl(n){hp=Math.max(Math.min(hp,10),hp-n);calm=0;const h=$('hurt');h.style.opacity=.5;setTimeout(()=>h.style.opacity=0,180);grunt();if(navigator.vibrate)navigator.vibrate(60);},path,fire,reload,heal,collect,around,get hp(){return hp;},corpses};
})();
