'use strict';
/* ক্যামেরার দোল: শুধু ছবিতে নড়ে, P1-এর আসল জায়গা বদলায় না। বন্ধ করতে window.BOB_ON=false */
(()=>{
const base=viewProj,S={t:0,x:0,z:0,vy:0,amp:0,run:0,ph:0,dip:0,dv:0,ox:0,oy:0,oz:0};
function step(){const t=performance.now()/1000,dt=t-S.t;if(dt<.004)return;
 const v=Math.hypot(P1.x-S.x,P1.z-S.z)/dt,ok=dt<.2&&v<20,ground=Math.abs(P1.vy||0)<.01&&!window.CLIMB,d=Math.min(dt,.05);
 const move=ok&&ground&&v>.3;
 /* থামলে আস্তে শূন্যে */
 S.amp+=((move?Math.min(1,v/2.5):0)-S.amp)*Math.min(1,d*7);
 S.run+=((move&&v>4.5?1:0)-S.run)*Math.min(1,d*5);
 if(move)S.ph=(S.ph+d*Math.PI*2*(1.9+.8*S.run))%(Math.PI*4);
 /* লাফ দিয়ে নামলে ক্যামেরা একটু নিচে নেমে ফেরে */
 if(ok&&S.vy<-2&&ground)S.dv=-Math.min(.9,-S.vy*.16);
 for(let left=d;left>1e-6;left-=1/120){const s=Math.min(left,1/120);S.dv+=(-160*S.dip-18*S.dv)*s;S.dip+=S.dv*s;}
 const k=S.amp*(1+.5*S.run),side=Math.sin(S.ph/2)*.012*k,breath=(1-S.amp)*Math.sin(t*1.6)*.003;
 S.ox=Math.cos(P1.yaw)*side;S.oz=-Math.sin(P1.yaw)*side;S.oy=Math.sin(S.ph)*.025*k+S.dip+breath;
 S.t=t;S.x=P1.x;S.z=P1.z;S.vy=P1.vy||0;}
viewProj=(...a)=>{const m=base(...a);if(window.BOB_ON===false)return m;step();const r=new Float32Array(m);
 /* ক্যামেরা সরানো মানে দুনিয়াকে উল্টো দিকে সরানো */
 for(let i=0;i<4;i++)r[12+i]-=m[i]*S.ox+m[4+i]*S.oy+m[8+i]*S.oz;return r;};
window.BOB=S;
})();
