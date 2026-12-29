'use strict';
/* আঙুল বন্ধ হওয়া: মডেলে আঙুলের হাড়ে কোনো ওজন নেই, তাই হাতের সামনের অংশ দুইটা খালি হাড়ে (গোড়া আর ডগা) বাঁধা হয় */
window.FINGERS=(V,J,W)=>{
const HANDS=[[15,14,16,17],[38,37,39,40]],nv=V.length/3,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const mine=b=>{const l=[];for(let v=0;v<nv;v++){let w=0;for(let k=0;k<4;k++)if(J[v*4+k]===b)w+=W[v*4+k];if(w>.5)l.push([v,w]);}return l;};
const mid=l=>[0,1,2].map(i=>l.reduce((s,[v])=>s+V[v*3+i],0)/(l.length||1));
const unit=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);};
const rig=HANDS.map(([hand,fore,b1,b2])=>{const list=mine(hand),H=mid(list),E=mid(mine(fore)),d=unit(H.map((x,i)=>x-E[i]));
 const T=v=>d[0]*V[v*3]+d[1]*V[v*3+1]+d[2]*V[v*3+2];
 let lo=1e9,hi=-1e9;for(const[v]of list){lo=Math.min(lo,T(v));hi=Math.max(hi,T(v));}
 const k1=lo+(hi-lo)*.55,k2=lo+(hi-lo)*.77,at=k=>mid(list.filter(([v])=>Math.abs(T(v)-k)<.012)),p1=at(k1),p2=at(k2);
 /* হাতের তালু শরীরের দিকে; আঙুল সেদিকেই ভাঁজ হয় */
 const side=Math.sign(H[0]),dot=-side*d[0],n=unit([-side-d[0]*dot,-d[1]*dot,-d[2]*dot]);
 const axis=unit([d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]]);
 for(const[v,w]of list){if(w<.9)continue;const t=T(v),a=sm((t-k1+.012)/.024),b=sm((t-k2+.01)/.02);if(!a)continue;
  J.set([hand,b1,b2,0],v*4);W.set([1-a,a*(1-b),a*b,0],v*4);}
 return{hand,b1,b2,p1,p2,axis};});
/* একটা গাঁট ঘিরে ঘোরানো (3x4) */
const turn=([x,y,z],p,q)=>{const c=Math.cos(q),s=Math.sin(q),C=1-c,
 R=[[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]];
 return R.map((r,i)=>[...r,p[i]-r[0]*p[0]-r[1]*p[1]-r[2]*p[2]]);};
const join=(P,from,to,R)=>{const a=from*12,o=to*12,m=P.slice(a,a+12);
 for(let r=0;r<3;r++)for(let c=0;c<4;c++)P[o+r*4+c]=m[r*4]*R[0][c]+m[r*4+1]*R[1][c]+m[r*4+2]*R[2][c]+(c===3?m[r*4+3]:0);};
/* kL, kR: 0 খোলা, 1 পুরো বন্ধ */
return(P,kL,kR)=>rig.forEach((h,i)=>{const k=i?kR:kL;join(P,h.hand,h.b1,turn(h.axis,h.p1,1.15*k));join(P,h.b1,h.b2,turn(h.axis,h.p2,1.25*k));});};
