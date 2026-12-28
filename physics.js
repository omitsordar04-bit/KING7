'use strict';
/* hands, push, tip, lift, stack, ghost behaviour */
const FIXED=/Bath|Toilet|Sink|Shower|Washing|Oven|Stove/i;
const dims=f=>model(f.name).s.map(v=>v*S);
const small=f=>{const d=dims(f);return Math.max(d[0],d[2])<.8&&d[1]<1.15;};
let H1=null,pushing=null,crouch=0,bend=0,noise={x:0,z:0,t:0},rotMode=true,ft=0;
let N3=null;
const near3=()=>N3||(N3=[...blocks.values()].filter(b=>Math.hypot(b.bx*P+7.5-P1.x,b.bz*P+7.5-P1.z)<30));
const rooms=()=>near3().flatMap(b=>b.rooms);
const furn=()=>rooms().flatMap(R=>R.furn);
const items=()=>rooms().flatMap(R=>R.items).filter(i=>!taken.has(i.id));
const fwd=()=>[-Math.sin(P1.yaw),-Math.cos(P1.yaw)];
const inBox=(q,x,z)=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3];
const hit=(a,b)=>a[0]<b[2]-.01&&a[2]>b[0]+.01&&a[1]<b[3]-.01&&a[3]>b[1]+.01;
const walled=q=>near3().some(b=>b.solids.some(w=>hit(q,w)));
const blocked=(q,self)=>near3().some(b=>b.solids.some(w=>hit(q,w)))||furn().some(f=>f!==self&&!f.held&&(f.y||0)<.1&&f.h>.2&&hit(q,f.box))||cubeBoxes().some(w=>hit(q,w));
function target(list){const[fx,fz]=fwd();let best=null,bd=1.5;for(const o of list){const q=o.box||[o.x,o.z,o.x,o.z];
 const x=Math.max(q[0],Math.min(P1.x,q[2])),z=Math.max(q[1],Math.min(P1.z,q[3])),d=Math.hypot(x-P1.x,z-P1.z);
 const dx=(q[0]+q[2])/2-P1.x,dz=(q[1]+q[3])/2-P1.z,face=(dx*fx+dz*fz)/(Math.hypot(dx,dz)||1);
 if(!o.held&&face>.5&&d<bd){bd=d;best=o;}}return best;}
/* sound */
function tone(type,f0,f1,dur,vol,cut){const c=Snd.ctx;if(!c)return;const g=c.createGain(),lp=c.createBiquadFilter();lp.frequency.value=cut;let s;
 if(type==='noise'){s=c.createBufferSource();const b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;s.buffer=b;}
 else{s=c.createOscillator();s.type=type;s.frequency.setValueAtTime(f0,c.currentTime);s.frequency.exponentialRampToValueAtTime(f1,c.currentTime+dur);}
 g.gain.setValueAtTime(.001,c.currentTime);g.gain.exponentialRampToValueAtTime(vol,c.currentTime+.04);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);
 s.connect(lp);lp.connect(g);g.connect(Snd.master);s.start();s.stop(c.currentTime+dur);}
const grunt=()=>tone('sawtooth',130,85,.45,.35,700),scrape=()=>tone('noise',0,0,.35,.25,500),thud=()=>{tone('noise',0,0,.4,.8,220);tone('sine',90,35,.4,.8,400);};
const makeNoise=(x,z)=>noise={x,z,t:6};
/* HUD */
document.body.insertAdjacentHTML('beforeend','<style>#face{position:fixed;left:50%;top:14%;transform:translateX(-50%);font-size:54px;display:none;pointer-events:none}#hb{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);display:none;gap:8px;z-index:5}#hb b{background:#000a;color:#fff;border:1px solid #fff6;border-radius:20px;padding:10px 14px;white-space:nowrap}</style><div id="face">😣💦</div><div id="hb"><b id="put">রাখো</b><b id="bag">ব্যাগে</b><b id="mode">তাকাও</b></div>');
const hb=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn();});
/* lift */
function lift(){if(H1)return place();const i=target(items()),f=target(furn().filter(small).filter(f=>!FIXED.test(f.name)));const o=i||f;if(!o)return;
 const isF=!i,q=o.box;o.held=true;taken.has(o.id);H1={o,isF,t:0,rx:0,ry:o.ry||0,from:[o.x,o.y||0,o.z],w:q?[(q[2]-q[0])/2,(q[3]-q[1])/2]:null};
 rotMode=true;$('mode').textContent='তাকাও';$('bag').style.display=isF?'none':'';$('hb').style.display='flex';grunt();}
function drop(){H1.o.held=false;H1=null;$('hb').style.display='none';}
function place(){const h=H1,o=h.o,[fx,fz]=fwd(),r=Math.max(.55,Math.min(1.4,(1.6-(window.CROUCH||0))/Math.tan(Math.max(.35,-P1.pitch))));
 const x=P1.x+fx*r,z=P1.z+fz*r;if(near3().some(b=>b.solids.some(w=>inBox(w,x,z))))return;
 if(h.isF){o.box=[x-h.w[0],z-h.w[1],x+h.w[0],z+h.w[1]];o.ry=Math.round(h.ry/(Math.PI/2))*Math.PI/2;if(Math.abs(o.ry-(h.o.ry||0))%Math.PI>.1){h.w.reverse();o.box=[x-h.w[0],z-h.w[1],x+h.w[0],z+h.w[1]];}o.a=0;}
 o.x=x;o.z=z;o.y=support(o,x,z,3);o.vy=0;makeNoise(x,z);tone('noise',0,0,.15,.3,600);drop();}
/* highest surface under a point */
function support(o,x,z,below){let y=cubeTop(x,z,below);for(const f of furn())if(f!==o&&!f.held&&inBox(f.box,x,z)){const t=(f.y||0)+f.h;if(t<=below+.05&&t<1.8)y=Math.max(y,t);}
 for(const i of items())if(i!==o&&!i.held&&Math.hypot(i.x-x,i.z-z)<.18){const t=i.y+.2;if(t<=below+.05&&t<1.8)y=Math.max(y,t);}return y;}
hb('put',()=>H1&&place());
hb('mode',()=>{rotMode=!rotMode;$('mode').textContent=rotMode?'তাকাও':'ঘোরাও';});
hb('bag',()=>{if(!H1||H1.isF)return;const it=H1.o,k=it.kind;drop();taken.add(it.id);
 if(M.type==='dark'&&P1.torch){M.time-=20;return;}
 if(k===M.need[M.i]){M.i++;if(M.i===M.need.length){save.level++;store();end('মিশন সফল');}}
 else if(M.type==='memory')M.i=0;else if(M.type!=='hunt')M.time-=30;});
addEventListener('pointermove',e=>{if(H1&&rotMode&&look&&e.pointerId===look.id){H1.ry+=(e.clientX-look.x)*.02;H1.rx+=(e.clientY-look.y)*.02;look.x=e.clientX;look.y=e.clientY;e.stopImmediatePropagation();}},true);
/* push (hold) and tip */
let pid=null;
function push(){if(H1)return;const f=target(furn().filter(f=>!FIXED.test(f.name)&&!f.a));if(!f)return;const[fx,fz]=fwd();
 pushing={f,d:Math.abs(fx)>Math.abs(fz)?[Math.sign(fx),0]:[0,Math.sign(fz)]};ft=0;}
function tip(){if(H1)return;const f=target(furn().filter(f=>!FIXED.test(f.name)));if(!f)return;bend=.7;grunt();makeNoise(f.x,f.z);
 if(f.a>1.5){f.back=true;f.w=0;return;}
 const[fx,fz]=fwd(),d=Math.abs(fx)>Math.abs(fz)?[Math.sign(fx),0]:[0,Math.sign(fz)];
 if(f.a){f.w+=2.6;f.shoves++;return;}
 const q=f.box,depth=d[0]?q[2]-q[0]:q[3]-q[1];
 f.d=d;f.h0=f.h;f.q0=q.slice();if(walled(lying(f)))f.d=[-d[0],-d[1]];f.crit=Math.atan(depth/f.h);f.a=.01;f.shoves=1;f.last=performance.now();f.w=Math.sqrt(9*(1-Math.cos(f.crit)))*1.1;
 if(performance.now()-(f.rocked||0)<4000){f.shoves=2;f.w*=1.8;}}
function lying(f){const q=f.q0.slice(),[x,z]=f.d;if(x>0){q[0]=q[2];q[2]+=f.h0;}if(x<0){q[2]=q[0];q[0]-=f.h0;}if(z>0){q[1]=q[3];q[3]+=f.h0;}if(z<0){q[3]=q[1];q[1]-=f.h0;}return q;}
function physics(dt){const all=furn();
 for(const f of all){if(!f.a)continue;
  if(f.back){f.a-=dt*1.6;if(f.a<=0){f.a=0;f.back=false;f.box=f.q0;f.h=f.h0;thud();}continue;}
  if(f.a>=1.57)continue;
  const over=f.a>f.crit&&f.shoves>1;
  f.w+=(over?9*Math.sin(f.a-f.crit)+2:-9*Math.sin(Math.max(.08,f.crit-f.a)))*dt;f.a+=f.w*dt;
  if(f.shoves<2&&f.a>f.crit*.85){f.a=f.crit*.85;f.w=-Math.abs(f.w)*.4;}
  if(f.a<=0){f.a=0;f.w=-f.w*.45;if(f.w<.3){f.w=0;f.rocked=performance.now();}else{f.a=.001;tone('noise',0,0,.1,.3,400);}}
  if(f.a>=1.57){const q=lying(f);if(walled(q)){f.a=1.3;f.w=-2;f.shoves=1;thud();continue;}
   f.a=1.5708;const d=dims(f);f.box=q;f.h=f.d[0]?(f.q0[2]-f.q0[0]):(f.q0[3]-f.q0[1]);thud();makeNoise(f.x,f.z);
   for(const g of ghosts)if(inBox([q[0]-.3,q[1]-.3,q[2]+.3,q[3]+.3],g.x,g.z))g.stun=6;}}
 /* gravity: anything unsupported falls */
 for(const o of[...all,...items()]){if(o.held||!(o.y>0))continue;const s=support(o,o.x,o.z,o.y);
  if(o.y>s+.01){o.vy=(o.vy||0)+9*dt;o.y=Math.max(s,o.y-o.vy*dt);if(o.y===s){o.vy=0;tone('noise',0,0,.15,.4,800);makeNoise(o.x,o.z);}}}
 if(pushing){const{f,d}=pushing;if(target([f])!==f){pushing=null;return;}
  const m=dims(f),sp=Math.max(.25,.9-m[0]*m[1]*m[2]*.35)*dt,q=[f.box[0]+d[0]*sp,f.box[1]+d[1]*sp,f.box[2]+d[0]*sp,f.box[3]+d[1]*sp];
  if(!blocked(q,f)){const top=(f.y||0)+f.h;for(const o of[...all,...items()])if(o!==f&&(o.y||0)>=top-.1&&inBox(f.box,o.x,o.z)){o.x+=d[0]*sp;o.z+=d[1]*sp;if(o.box)o.box=[o.box[0]+d[0]*sp,o.box[1]+d[1]*sp,o.box[2]+d[0]*sp,o.box[3]+d[1]*sp];}
   f.box=q;f.x+=d[0]*sp;f.z+=d[1]*sp;P1.x+=d[0]*sp;P1.z+=d[1]*sp;collide();}
  ft-=dt;if(ft<=0){ft=.33;scrape();if(Math.random()<.4)grunt();makeNoise(f.x,f.z);}}}
/* ghosts behave according to the mission; returns true when caught */
function ghostAI(dt){noise.t-=dt;const[fx,fz]=fwd();
 for(const[n,g]of ghosts.entries()){const dx=P1.x-g.x,dz=P1.z-g.z,d=Math.hypot(dx,dz)||1,seen=-(dx*fx+dz*fz)/d>.75,lit=P1.torch&&seen;
  g.mood=g.mood||Math.random()*7;g.stun=(g.stun||0)-dt;if(g.stun>0)continue;
  let tx=P1.x,tz=P1.z,v=Math.min(3.2,1.1+save.level*.12)*(M.mod==='fast'?1.4:1);const t=performance.now()/1500+g.mood;
  if(M.type==='ritual'){const it=items().find(i=>i.kind===M.need[M.i]);if(it&&d>7){tx=it.x+Math.cos(t)*2.5;tz=it.z+Math.sin(t)*2.5;}}
  else if(M.type==='memory'){v=seen&&d<14?0:v*1.25;}
  else if(M.type==='dark'){v*=P1.torch?1.5:d<6?.8:.4;}
  else if(M.type==='quiet'){if(noise.t>0){tx=noise.x;tz=noise.z;v*=1.6;}else if(d>3.5){tx=g.x+Math.cos(t);tz=g.z+Math.sin(t);v*=.5;}}
  else if(d>4){const a=n*2.1;tx+=Math.cos(a)*3;tz+=Math.sin(a)*3;}
  if(lit&&M.type!=='dark')v*=.35;
  const ex=tx-g.x,ez=tz-g.z,e=Math.hypot(ex,ez);if(e>.2){moveGhost(g,ex/e*v*dt,ez/e*v*dt,dt);}
  if(d>50)Object.assign(g,spawn());if(d<.7){end('ভূত তোমাকে ধরে ফেলেছে');return true;}}
 return false;}
/* drawing */
const box=(a,b,c,col)=>{const B=new Builder();B.box(-a,-b,-c,a,b,c,col);return B.mesh();};
const palm=box(.04,.018,.065,[196,140,108]),arm=box(.042,.042,.17,[60,70,95]),fm={};
const fmesh=n=>fm[n]||(fm[n]=(()=>{const B=new Builder();B.model(n,0,0,0,0,1);return B.mesh();})());
const blot=box(.022,.004,.028,[150,12,12]);
const shadow=box(.5,.002,.5,[40,32,28]);
const scaled=(x,y,z,ry,sx,sz)=>{const m=mat(x,y,z,ry);for(let i=0;i<3;i++){m[i]*=sx;m[8+i]*=sz;}return m;};
function fmat(f){const m=mat(f.x,f.y||0,f.z,f.ry,S);if(f.broken){m[4]*=.15;m[5]*=.15;m[6]*=.15;}if(!f.a)return m;const[x,z]=f.d,q=f.q0,px=x?(x>0?q[2]:q[0]):f.x,pz=z?(z>0?q[3]:q[1]):f.z,c=Math.cos(f.a),s=Math.sin(f.a),kx=z,kz=-x,v=1-c,y=f.y||0;
 const R=new Float32Array([c+kx*kx*v,kz*s,kx*kz*v,0,-kz*s,c,kx*s,0,kx*kz*v,-kx*s,c+kz*kz*v,0,0,0,0,1]);
 return mul(mat(px,y,pz),mul(R,mul(mat(-px,-y,-pz),m)));}
const draw0=draw;
draw=()=>{draw0();const u=world.u,d=(m,X,a)=>{gl.uniformMatrix4fv(u.uM,false,X);gl.uniform1f(u.uAmb,a);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 for(const b of near3())for(const R of b.rooms)for(const f of R.furn){if(f.held)continue;const a=b.dark?.09:1,q=f.box;
  if(!(f.y>0))d(shadow,scaled((q[0]+q[2])/2,.006,(q[1]+q[3])/2,0,q[2]-q[0]+.1,q[3]-q[1]+.1),a);d(fmesh(f.name),fmat(f),a);}
 if(!H1&&!pushing&&bend<=0)return;
 gl.clear(gl.DEPTH_BUFFER_BIT);const cy=Math.cos(P1.yaw),sy=Math.sin(P1.yaw),cp=Math.cos(P1.pitch),sp=Math.sin(P1.pitch),eye=[P1.x,Math.min(2.85,1.6+P1.y)-(window.CROUCH||0),P1.z];
 const r=[cy,0,-sy],up=[sy*sp,cp,cy*sp],bk=[sy*cp,-sp,cy*cp],W=(x,y,z)=>eye.map((e,i)=>e+r[i]*x+up[i]*y+bk[i]*z);
 const C=(x,y,z)=>{const p=W(x,y,z);return new Float32Array([...r,0,...up,0,...bk,0,...p,1]);};
 let k=1,w=.2,y=-.26,z=-.55;
 if(H1){k=Math.min(1,H1.t/.7);k=k*k*(3-2*k);y=-.9+.66*k;w=.17;}
 else{const s=Math.sin(performance.now()/110)*.015;z=-.55+s;y=-.2;}
 for(const s of[-1,1]){d(palm,C(s*w,y,z),.95);d(arm,C(s*(w+.04),y-.06,z+.22),.8);if(window.blood>0)d(blot,C(s*w,y+.022,z-.03),1.4);}
 if(H1){const o=H1.o,a=H1.from,t=W(0,-.12,-.6),p=a.map((v,i)=>v+(t[i]-v)*k),dm=H1.isF?dims(o):[.25,.25,.25],sc=H1.isF?.38/Math.max(...dm):1.2,h=dm[1]*sc;
  const c=Math.cos(H1.rx),s=Math.sin(H1.rx),Rx=new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);
  d(H1.isF?fmesh(o.name):mesh(o.kind),mul(mat(p[0],p[1],p[2],P1.yaw),mul(Rx,mul(mat(0,-h/2,0,H1.ry-P1.yaw*(H1.isF?1:0)),mat(0,0,0,0,H1.isF?S*sc:sc)))),1.3);}};
const upd0=update;
update=dt=>{N3=null;if(paused){pushing=null;return;}
 if(H1){H1.t+=dt;if(!H1.isF)H1.o.held=true;}
 upd0(dt);if(paused)return;physics(dt);bend-=dt;
 const want=pushing?.45:(H1&&H1.t<.45)?.75:bend>0?.45:0;crouch+=(want-crouch)*Math.min(1,dt*8);
 window.CROUCH=crouch+(move?Math.sin(performance.now()/110)*.025:0);
 $('face').style.display=pushing||bend>0?'block':'none';};
/* a held item must not be drawn twice */
const draw1=draw;draw=()=>{const h=H1&&!H1.isF&&H1.o.id;if(h)taken.add(h);draw1();if(h)taken.delete(h);};
const nm=newMission;newMission=()=>{if(H1)drop();pushing=null;nm();};
grab=lift;btn('bUse','hand',lift);btn('bRun','push',push);btn('bDrop','tip',tip);
$('bRun').innerHTML='ঠেলো';$('bDrop').innerHTML='উল্টাও';
$('bRun').addEventListener('pointerdown',e=>pid=e.pointerId);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===pid){pushing=null;pid=null;}});
addEventListener('keydown',e=>{if(e.code==='KeyR')tip();});
