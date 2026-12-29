'use strict';
/* stand on things, grab and pull up, stomp, sore hands */
const TOPMAX=1.85;
/* highest top at a point, no higher than lim */
function topAt(x,z,lim){let y=0,what=null;
 for(const f of furn()){const t=(f.y||0)+f.h,q=f.box;if(!f.held&&!f.broken&&f.h>.2&&t<=lim&&t>y&&x>q[0]-.15&&x<q[2]+.15&&z>q[1]-.15&&z<q[3]+.15){y=t;what=f;}}
 for(const[k,h]of cubes){if(!h)continue;const q=cubeBox(...cpos(k));if(q[4]<=lim&&q[4]>y&&x>q[0]-.15&&x<q[2]+.15&&z>q[1]-.15&&z<q[3]+.15){y=q[4];what=k;}}
 for(const b of near3()){for(const q of b.solids)if(q[4]>=H&&q[4]<=lim&&q[4]>y&&x>q[0]-.2&&x<q[2]+.2&&z>q[1]-.2&&z<q[3]+.2){y=q[4];what=null;}
  for(const R of b.rooms){const d=R.door,h=d.side==='N'||d.side==='S';if(H<=lim&&H>y&&Math.abs(x-d.x)<(h?.6:.25)&&Math.abs(z-d.z)<(h?.25:.6)){y=H;what=null;}}}
 return{y,what};}
const floorY=()=>topAt(P1.x,P1.z,P1.y+.05).y;
const breakIt=f=>{f.broken=true;f.h0b=f.h;f.h=.1;};
let from=0,climb=null,settleOn=false;
/* jumping on the same thing again and again breaks it */
function stomp(y){const same=Math.abs(from-y)<.05;from=-9;if(!same||y<=0)return;const{what}=topAt(P1.x,P1.z,y+.02);if(!what)return;thud();makeNoise(P1.x,P1.z);
 if(typeof what==='string')cubes.set(what,cubes.get(what)-1);else if(!what.a&&!FIXED.test(what.name)){what.hp=(what.hp||3)-1;if(!what.hp)breakIt(what);}}
const jump0=jump;
const wallAt=(x,z,m)=>{for(const b of near3())for(const q of b.solids)if(q[4]>=H&&x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m)return q;return null;};
const alongX=q=>q[2]-q[0]>q[3]-q[1];
/* point on the middle line of a wall, closest to (x,z) */
const onTop=(q,x,z)=>alongX(q)?[Math.max(q[0],Math.min(q[2],x)),(q[1]+q[3])/2]:[(q[0]+q[2])/2,Math.max(q[1],Math.min(q[3],z))];
/* run-up jump: catch the edge, heave up three times, swing a leg over */
function climbWall(){const[fx,fz]=fwd();
 for(let d=.3;d<=.9;d+=.05){const q=wallAt(P1.x+fx*d,P1.z+fz*d,.02);if(!q)continue;
  const[x,z]=onTop(q,P1.x+fx*d,P1.z+fz*d),side=alongX(q)?Math.sign(P1.z-z)||1:Math.sign(P1.x-x)||1;
  const h=alongX(q)?[x,z+side*.38]:[x+side*.38,z];
  climb={wall:true,t:0,pull:0,a:[P1.x,P1.y,P1.z],h,b:[x,H,z]};grunt();return true;}
 return false;}
/* from one wall top to the next one in front */
function leap(){for(const off of[0,.18,-.18,.34,-.34]){const a=P1.yaw+off,dx=-Math.sin(a),dz=-Math.cos(a);let gap=false;
  for(let d=.4;d<=7.4;d+=.1){const x=P1.x+dx*d,z=P1.z+dz*d;
   if(topAt(x,z,H+.05).y<H-.1){gap=true;continue;}
   if(!gap||d<1)continue;const q=wallAt(x,z,.2),p=q?onTop(q,x,z):[x,z];
   climb={leap:true,t:0,T:.4+d*.075,up:.6+d*.1,a:[P1.x,P1.y,P1.z],b:[p[0],H,p[1]]};from=-9;grunt();return true;}}
 return false;}
jump=()=>{if(climb||P1.vy!==0||H1)return H1||climb?undefined:jump0();
 if(P1.y>H-.1){if(!leap())jump0();return;}
 const[fx,fz]=fwd();for(const d of[.45,.65,.85]){const x=P1.x+fx*d,z=P1.z+fz*d,t=topAt(x,z,Math.min(TOPMAX,P1.y+1.35)).y;
  if(t>P1.y+.3&&!near3().some(b=>b.solids.some(w=>inBox(w,x,z)&&w[4]>t))){climb={t:0,a:[P1.x,P1.y,P1.z],b:[x,t,z]};grunt();return;}}
 if(!window.CARRY&&climbWall())return;
 from=P1.y;jump0();};
/* place a block under your own feet: look down, jump, press build */
function under(){if(P1.pitch>-.95)return false;const i=Math.floor(P1.x/CS),j=Math.floor(P1.z/CS);let k=0;while(cubes.get([i,k,j].join())>0)k++;
 if(k>2||(k+1)*CS>P1.y+.05)return false;cubes.set([i,k,j].join(),3);from=-9;tone('noise',0,0,.12,.5,700);makeNoise(P1.x,P1.z);return true;}
function bleed(){window.blood=12;const h=$('hurt');h.style.transition='opacity .5s';h.style.opacity=.6;setTimeout(()=>h.style.opacity=0,500);tone('sine',300,150,.25,.3,900);}
const upd1=update;
const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
function moveClimb(c,dt){const[ax,ay,az]=c.a,[bx,by,bz]=c.b;
 if(c.leap){c.t+=dt/c.T;const t=Math.min(1,c.t);P1.x=mix(ax,bx,t);P1.z=mix(az,bz,t);P1.y=mix(ay,by,t)+Math.sin(t*Math.PI)*c.up;window.CLIMB=Math.sin(t*Math.PI)*.6;bend=.2;
  if(t>=1){climb=null;window.CLIMB=0;settleOn=true;thud();makeNoise(bx,bz);}return;}
 c.t+=dt/2.3;const t=Math.min(1,c.t),hang=H-1.75,[hx,hz]=c.h;bend=.1;
 if(t<.18){const u=ease(t/.18);P1.x=mix(ax,hx,u);P1.z=mix(az,hz,u);P1.y=mix(ay,hang,u);window.CLIMB=u;}
 else if(t<.75){const u=(t-.18)/.57*3,n=Math.min(2,u|0),f=u-n;P1.x=hx;P1.z=hz;P1.y=hang+(n+ease(Math.min(1,f/.6)))*.38;window.CLIMB=1-Math.sin(Math.min(1,f/.6)*Math.PI)*.25;
  if(n+1>c.pull){c.pull=n+1;grunt();scrape();}}
 else{const u=ease((t-.75)/.25);P1.x=mix(hx,bx,u);P1.z=mix(hz,bz,u);P1.y=mix(hang+1.14,by,u);window.CLIMB=1-u;}
 if(t>=1){climb=null;window.CLIMB=0;settleOn=true;}}
update=dt=>{if(paused)return upd1(dt);if(window.blood>0)window.blood-=dt;
 if(climb){const c=climb,m=move,k={...keys};move=null;for(const i in keys)keys[i]=false;upd1(dt);move=m;Object.assign(keys,k);P1.vy=0;
  if(c.wall||c.leap){moveClimb(c,dt);return;}
  c.t+=dt/.7;const up=Math.min(1,c.t/.6),g=Math.min(1,Math.max(0,(c.t-.6)/.4));
  P1.y=c.a[1]+(c.b[1]-c.a[1])*up;P1.x=c.a[0]+(c.b[0]-c.a[0])*g;P1.z=c.a[2]+(c.b[2]-c.a[2])*g;bend=.1;if(c.t>=1)climb=null;return;}
 const px=P1.x,pz=P1.z,high=P1.vy===0&&P1.y>H-.05;
 if(settleOn&&!(move&&Math.hypot(move.dx,move.dy)>.2)&&!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys[k]))settleOn=false;
 if(settleOn){const m=move,k={...keys};move=null;for(const i in keys)keys[i]=false;upd1(dt);move=m;Object.assign(keys,k);}else upd1(dt);
 /* balance: walking roughly along a wall keeps the feet on it */
 if(high&&topAt(P1.x,P1.z,H+.05).y<H-.05){const q=wallAt(px,pz,.21);if(!q)return;const dx=P1.x-px,dz=P1.z-pz,l=Math.hypot(dx,dz),ax=alongX(q);
  if(l>1e-4&&Math.abs(ax?dx:dz)/l>.6){const x=ax?P1.x:(q[0]+q[2])/2,z=ax?(q[1]+q[3])/2:P1.z;
   if(topAt(x,z,H+.05).y>H-.05){P1.x=x;P1.z=z;P1.y=H;P1.vy=0;}}}};
