'use strict';
/* stand on things, grab and pull up, stomp, sore hands */
const TOPMAX=1.85;
/* highest top at a point, no higher than lim */
function topAt(x,z,lim){let y=0,what=null;
 for(const f of furn()){const t=(f.y||0)+f.h,q=f.box;if(!f.held&&!f.broken&&f.h>.2&&t<=lim&&t>y&&x>q[0]-.15&&x<q[2]+.15&&z>q[1]-.15&&z<q[3]+.15){y=t;what=f;}}
 for(const[k,h]of cubes){if(!h)continue;const q=cubeBox(...cpos(k));if(q[4]<=lim&&q[4]>y&&x>q[0]-.15&&x<q[2]+.15&&z>q[1]-.15&&z<q[3]+.15){y=q[4];what=k;}}
 return{y,what};}
const floorY=()=>topAt(P1.x,P1.z,P1.y+.05).y;
const breakIt=f=>{f.broken=true;f.h0b=f.h;f.h=.1;};
let from=0,climb=null;
/* jumping on the same thing again and again breaks it */
function stomp(y){const same=Math.abs(from-y)<.05;from=-9;if(!same||y<=0)return;const{what}=topAt(P1.x,P1.z,y+.02);if(!what)return;thud();makeNoise(P1.x,P1.z);
 if(typeof what==='string')cubes.set(what,cubes.get(what)-1);else if(!what.a&&!FIXED.test(what.name)){what.hp=(what.hp||3)-1;if(!what.hp)breakIt(what);}}
const jump0=jump;
jump=()=>{if(climb||P1.vy!==0||H1)return H1||climb?undefined:jump0();
 const[fx,fz]=fwd();for(const d of[.45,.65,.85]){const x=P1.x+fx*d,z=P1.z+fz*d,t=topAt(x,z,Math.min(TOPMAX,P1.y+1.35)).y;
  if(t>P1.y+.3&&!near3().some(b=>b.solids.some(w=>inBox(w,x,z)&&w[4]>t))){climb={t:0,a:[P1.x,P1.y,P1.z],b:[x,t,z]};grunt();return;}}
 from=P1.y;jump0();};
/* place a block under your own feet: look down, jump, press build */
function under(){if(P1.pitch>-.95)return false;const i=Math.floor(P1.x/CS),j=Math.floor(P1.z/CS);let k=0;while(cubes.get([i,k,j].join())>0)k++;
 if(k>2||(k+1)*CS>P1.y+.05)return false;cubes.set([i,k,j].join(),3);from=-9;tone('noise',0,0,.12,.5,700);makeNoise(P1.x,P1.z);return true;}
function bleed(){window.blood=12;const h=$('hurt');h.style.transition='opacity .5s';h.style.opacity=.6;setTimeout(()=>h.style.opacity=0,500);tone('sine',300,150,.25,.3,900);}
const upd1=update;
update=dt=>{if(paused)return upd1(dt);if(window.blood>0)window.blood-=dt;
 if(climb){const c=climb;c.t+=dt/.7;const up=Math.min(1,c.t/.6),go=Math.max(0,(c.t-.6)/.4),g=Math.min(1,go);
  const m=move;move=null;upd1(dt);move=m;
  P1.y=c.a[1]+(c.b[1]-c.a[1])*up;P1.x=c.a[0]+(c.b[0]-c.a[0])*g;P1.z=c.a[2]+(c.b[2]-c.a[2])*g;P1.vy=0;bend=.1;if(c.t>=1)climb=null;return;}
 upd1(dt);};
