'use strict';
/* আইকে: হাতের গন্তব্য দিলে কাঁধ-কনুই, কোমর, হাঁটু নিজে ঠিক হয়। মডেল জায়গা: y উপরে, +z সামনে। */
const IK=(()=>{
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mulS=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>mulS(a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const at=(B,b,p)=>[0,1,2].map(r=>{const o=b*12+r*4;return B[o]*p[0]+B[o+1]*p[1]+B[o+2]*p[2]+B[o+3];});
/* bones: 0 কোমর 1,2 বুক 3 ঘাড় 4 মাথা; হাত [কাঁধ,কনুই,তালু]; পা [ঊরু,হাঁটু,পাতা] */
const ARM={R:[10,11,12],L:[6,7,8]},LEG=[[13,14,15],[16,17,18]],UPPER=[1,2,3,4,5,6,7,8,9,10,11,12];
function turn(B,list,p,axis,a){const[x,y,z]=axis,c=Math.cos(a),s=Math.sin(a),v=1-c;
 const R=[[c+x*x*v,x*y*v-z*s,x*z*v+y*s],[y*x*v+z*s,c+y*y*v,y*z*v-x*s],[z*x*v-y*s,z*y*v+x*s,c+z*z*v]];
 for(const b of list)for(let j=0;j<4;j++){const i=b*12+j,q=[B[i],B[i+4],B[i+8]];if(j===3)for(let k=0;k<3;k++)q[k]-=p[k];
  for(let r=0;r<3;r++)B[b*12+r*4+j]=dot(R[r],q)+(j===3?p[r]:0);}}
/* একটা দিক আরেকটার দিকে ঘোরানো */
function aim(B,list,p,from,to){const f=norm(from),t=norm(to),x=cross(f,t),s=len(x);if(s<1e-5)return;turn(B,list,p,mulS(x,1/s),Math.atan2(s,dot(f,t)));}
/* মডেল থেকে জোড়ার জায়গা বের করা */
function rig(V,J,W){const n=V.length/3,v=i=>[V[i*3],V[i*3+1],V[i*3+2]];
 const mid=b=>{let p=[0,0,0],s=0;for(let i=0;i<n;i++)for(let k=0;k<4;k++)if(J[i*4+k]===b&&W[i*4+k]>.5){p=add(p,v(i));s++;}return s?mulS(p,1/s):null;};
 const joint=(a,b)=>{let p=[0,0,0],s=0;for(let i=0;i<n;i++){let x=0,y=0;for(let k=0;k<4;k++){if(J[i*4+k]===a)x+=W[i*4+k];if(J[i*4+k]===b)y+=W[i*4+k];}if(x*y){p=add(p,mulS(v(i),x*y));s+=x*y;}}
  return s?mulS(p,1/s):mulS(add(mid(a)||mid(b),mid(b)),.5);};
 const G={spine:joint(0,1),neck:joint(2,3),head:joint(3,4),arm:{},leg:[]};
 for(const k in ARM){const[u,f,h]=ARM[k],side=k==='L'?1:-1;let S=joint(2,u);
  if(Math.abs(S[0])<.1||Math.abs(S[0])>.3||S[1]<1)S=[side*.19,mid(u)[1]+.1,0];
  G.arm[k]={S,E:joint(u,f),H:mid(h),side};}
 for(const[t,s,f]of LEG)G.leg.push({H:joint(0,t),K:joint(t,s),A:joint(s,f)});
 let rx=0,rz=0;for(let i=0;i<n;i++)if(J[i*4]<3&&W[i*4]>.5){rx=Math.max(rx,Math.abs(V[i*3]));rz=Math.max(rz,Math.abs(V[i*3+2]));}
 G.rx=Math.min(rx,.24)+.04;G.rz=Math.min(rz,.17)+.05;return G;}
/* পেট/বুকের ভেতরে পড়লে বাইরে ঠেলে দেওয়া */
function outside(B,G,p){const c=2,R=r=>[B[c*12+r*4],B[c*12+r*4+1],B[c*12+r*4+2]],t=[B[c*12+3],B[c*12+7],B[c*12+11]],d=sub(p,t);
 const q=[0,1,2].map(j=>R(0)[j]*d[0]+R(1)[j]*d[1]+R(2)[j]*d[2]);
 if(q[1]<.8||q[1]>1.5)return p;const e=Math.hypot(q[0]/G.rx,q[2]/G.rz);if(e>=1)return p;
 if(q[2]>-.03)q[2]=G.rz*Math.sqrt(Math.max(0,1-(q[0]/G.rx)**2))+.005;else{q[0]/=e||1;q[2]/=e;}
 return at(B,c,q);}
/* কোমর নোয়ানো আর হাঁটু ভাঁজ; পায়ের পাতা মাটিতেই থাকে */
function body(B,G,lean,knee){
 G.leg.forEach((g,i)=>{const[t,s,f]=LEG[i];turn(B,[t,s,f],at(B,0,g.H),[1,0,0],-knee);turn(B,[s,f],at(B,t,g.K),[1,0,0],2*knee);turn(B,[f],at(B,s,g.A),[1,0,0],-knee);});
 const g=G.leg[0],a=at(B,15,g.A),dy=g.A[1]-a[1],dz=g.A[2]-a[2],up=[0,1,2,3,4,5,6,7,8,9,10,11,12];
 /* হাঁটুর ভাঁজে পাতা যতটা সরেছে, উপরের শরীর ততটা নামে */
 for(let b=0;b<19;b++){B[b*12+7]+=dy;B[b*12+11]+=dz;}
 turn(B,UPPER,at(B,0,G.spine),[1,0,0],lean);turn(B,[4],at(B,3,G.neck),[1,0,0],-lean*.6);}
/* বসা: ঊরু সামনে, হাঁটু ভাঁজ, পাতা মাটিতে, শরীর নিচে ও পেছনে */
/* seat (মডেল জায়গায়): x,z কোমর কোথায়, y আসনের উপরতল, foot পা রাখার উচ্চতা, lean সামনে ঝোঁকা */
function sit(B,G,w,seat){const g=G.leg[0],L1=len(sub(g.K,g.H)),L2=len(sub(g.A,g.K)),hip=seat.y+.09;
 /* আসন যত উঁচু, ঊরু তত কম তোলা; হাঁটুর নিচের অংশ খাড়া থাকে */
 const a=Math.max(.65,Math.min(1.55,Math.acos(Math.max(-1,Math.min(1,(hip-seat.foot-g.A[1]-L2)/L1)))))*w;
 G.leg.forEach((g,i)=>{const[t,s,f]=LEG[i];turn(B,[t,s,f],at(B,0,g.H),[1,0,0],-a);turn(B,[s,f],at(B,t,g.K),[1,0,0],a);});
 const c=at(B,0,[0,g.H[1],g.H[2]]),dx=(seat.x-c[0])*w,dy=(hip-c[1])*w,dz=(seat.z-c[2])*w;
 for(let b=0;b<19;b++){B[b*12+3]+=dx;B[b*12+7]+=dy;B[b*12+11]+=dz;}
 turn(B,UPPER,at(B,0,G.spine),[1,0,0],seat.lean*w);turn(B,[4],at(B,3,G.neck),[1,0,0],-seat.lean*.6*w);
 /* দুই হাত ঊরুর উপর, হাঁটুর কাছে */
 G.leg.forEach((g,i)=>{const k=at(B,LEG[i][0],g.K),side=k[0]<c[0]+dx?'R':'L';arm(B,G,side,[k[0],k[1]+.09,k[2]-.1],w);});}
/* দুই হাড়ের আইকে। w=০ হলে হাত আগের জায়গায়, ১ হলে গন্তব্যে */
function arm(B,G,key,target,w){if(w<.001)return;const g=G.arm[key],[u,f,h]=ARM[key];
 const S=at(B,u,g.S),E=at(B,u,g.E),H=at(B,h,g.H),L1=len(sub(E,S)),L2=len(sub(H,E));
 const T=outside(B,G,add(H,mulS(sub(target,H),w)));
 let d=sub(T,S),D=Math.min(Math.max(len(d),Math.abs(L1-L2)+.06),(L1+L2)*.985);const n=norm(d),end=add(S,mulS(n,D));
 const now=sub(E,S),good=[g.side,-.45,-.55];let pole=add(mulS(norm(now),1-w),mulS(norm(good),w));
 pole=norm(sub(pole,mulS(n,dot(pole,n))));
 const x=(L1*L1-L2*L2+D*D)/(2*D),y=Math.sqrt(Math.max(0,L1*L1-x*x));
 let el;for(let i=0;i<9;i++){el=add(add(S,mulS(n,x)),mulS(pole,y));
  const bad=[el,mulS(add(el,end),.5)].some(p=>len(sub(outside(B,G,p),p))>.004);if(!bad)break;
  pole=norm(add(pole,[g.side*.35,0,0]));pole=norm(sub(pole,mulS(n,dot(pole,n))));}
 aim(B,[u,f,h],S,sub(E,S),sub(el,S));
 const E2=at(B,u,g.E);aim(B,[f,h],E2,sub(at(B,h,g.H),E2),sub(end,E2));}
/* গন্তব্য নাগালে আনতে কতটা নুইতে হবে */
function plan(B,G,key,target){let best=null,cost=1e9;const g=G.arm[key],L=len(sub(g.E,g.S))+len(sub(g.H,g.E));
 for(let lean=0;lean<=1.21;lean+=.1)for(let knee=0;knee<=1.31;knee+=.1){const c=lean+knee*.8+(knee<lean*.5?.2:0),C=B.slice();body(C,G,lean,knee);
  const miss=Math.max(0,len(sub(target,at(C,ARM[key][0],g.S)))-L*.92),all=miss*30+c;if(all<cost){cost=all;best={lean,knee,miss};}}
 return best;}
return{rig,sit,body,arm,plan,outside,turn,at,ARM};})();
if(typeof module!=='undefined')module.exports=IK;
