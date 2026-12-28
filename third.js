'use strict';
/* third person: the rigged man in window.CHAR is the player */
(()=>{
const F=v=>new Float32Array(b64bytes(v).buffer),C=CHAR;
const vao=gl.createVertexArray();gl.bindVertexArray(vao);
const V=F(C.v),J=b64bytes(C.j),W=F(C.w);
vbo(V,0,3);vbo(b64bytes(C.c),1,3,gl.UNSIGNED_BYTE,true);vbo(J,2,4,gl.UNSIGNED_BYTE);vbo(W,3,4);
const ix=new Uint16Array(b64bytes(C.i).buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
const A={};for(const k in C.a)A[k]={f:C.a[k].f,d:C.a[k].d,m:F(C.a[k].m)};
const N=C.nb*12,pose=new Float32Array(N);
/* standing pose = the walk frame with the feet closest together */
let idle=0,best=1e9;for(let f=0;f<A.walk.f;f++){let lo=1e9,hi=-1e9;const m=A.walk.m;
 for(let v=0;v<V.length/3;v+=4){if(V[v*3+1]>V[1]+1e9)continue;let z=0;for(let k=0;k<4;k++){const o=f*N+J[v*4+k]*12+8;z+=W[v*4+k]*(m[o]*V[v*3]+m[o+1]*V[v*3+1]+m[o+2]*V[v*3+2]+m[o+3]);}lo=Math.min(lo,z);hi=Math.max(hi,z);}
 if(hi-lo<best){best=hi-lo;idle=f;}}
/* bones: 1 arm, 2 torso/head, 0 legs */
let TALL=0;for(let v=1;v<V.length;v+=3)TALL=Math.max(TALL,V[v]);
const HIP=TALL*.53,SH=TALL*.81,sum=[...Array(C.nb)].map(()=>[0,0,0]);
for(let v=0;v<V.length/3;v++)for(let k=0;k<4;k++){const b=sum[J[v*4+k]],w=W[v*4+k];b[0]+=Math.abs(V[v*3])*w;b[1]+=V[v*3+1]*w;b[2]+=w;}
const KIND=sum.map(([x,y,w])=>!w?0:x/w>TALL*.11&&y/w>TALL*.34?1:y/w>HIP?2:0);
function bendBody(t){if(t<.01)return;const c=Math.cos(t*1.4),s=Math.sin(t*1.4),drop=t*TALL*.14,h=SH-HIP;
 for(let b=0;b<C.nb;b++){const o=b*12,k=KIND[b];
  for(let j=0;j<4;j++){const y=pose[o+4+j],z=pose[o+8+j],one=j===3?1:0;
   if(k===2){const ry=y-HIP*one;pose[o+4+j]=ry*c-z*s+(HIP-drop)*one;pose[o+8+j]=ry*s+z*c;}
   else if(k===1){pose[o+4+j]=y+(h*(c-1)-drop)*one;pose[o+8+j]=z+h*s*one;}
   else{pose[o+4+j]=y*(HIP-drop)/HIP;}}}}
let face=P1.yaw,time=0,blend=0,anim='walk',lx=P1.x,lz=P1.z,dist=2.7,prev=performance.now();
const blocked=(x,y,z)=>{const hit=q=>x>q[0]-.12&&x<q[2]+.12&&z>q[1]-.12&&z<q[3]+.12;
 for(const b of near3()){if(b.solids.some(hit))return true;for(const R of b.rooms){const d=R.door,h=d.side==='N'||d.side==='S';if(!(doors[R.key]&&doors[R.key].open)&&hit([d.x-(h?.55:.06),d.z-(h?.06:.55),d.x+(h?.55:.06),d.z+(h?.06:.55)]))return true;}}
 return cubeBoxes().some(q=>hit(q)&&y<q[4]&&y>q[4]-CS);};
const firstVP=viewProj;
viewProj=(eye,yaw,pitch,asp)=>{
 const p=Math.max(-1,Math.min(.55,pitch)),cp=Math.cos(p),d=[-Math.sin(yaw)*cp,Math.sin(p),-Math.cos(yaw)*cp],t=[P1.x,P1.y+1.15,P1.z],top=Math.max(2.85,P1.y+2.4);
 let k=.2;for(;k<2.7;k+=.1){const n=k+.1,y=Math.min(top,Math.max(.15,t[1]-d[1]*n));if(blocked(t[0]-d[0]*n,y,t[2]-d[2]*n))break;}
 dist+=(k-dist)*(k<dist?1:.1);const lift=(2.7-dist)*.3;
 const cam=[t[0]-d[0]*dist,Math.min(top,Math.max(.15,t[1]-d[1]*dist+lift)),t[2]-d[2]*dist];
 return firstVP(cam,yaw,pitch-lift*.3,asp);};
const d0=draw;
draw=()=>{d0();
 const now=performance.now(),dt=Math.min(.05,(now-prev)/1000)||.016;prev=now;
 const dx=P1.x-lx,dz=P1.z-lz,sp=paused?0:Math.hypot(dx,dz)/dt;lx=P1.x;lz=P1.z;
 let want=face;if(H1||pushing||bend>0)want=P1.yaw;else if(sp>.3&&sp<20)want=Math.atan2(-dx,-dz);
 face+=Math.atan2(Math.sin(want-face),Math.cos(want-face))*Math.min(1,dt*10);
 const mv=sp>.3&&P1.vy===0;if(mv){anim=sp>2.4?'run':'walk';time+=dt*(anim==='run'?sp/3.6:sp/1.5);}
 blend+=((mv?1:0)-blend)*Math.min(1,dt*8);
 const a=A[anim],ph=(time/a.d%1)*(a.f-1),i=ph|0,r=ph-i,j=Math.min(a.f-1,i+1),I=A.walk.m;
 for(let n=0;n<N;n++){const m=a.m[i*N+n]*(1-r)+a.m[j*N+n]*r;pose[n]=I[idle*N+n]*(1-blend)+m*blend;}
 bendBody(Math.min(1,Math.max(0,(window.CROUCH||0)/.75)));
 const u=world.u,dark=darkBlock(Math.floor(P1.x/P),Math.floor(P1.z/P));
 gl.useProgram(world.p);gl.uniform1f(u.uAmb,1);gl.uniformMatrix4fv(u.uM,false,scaled(P1.x,P1.y+.008,P1.z,0,.75,.75));gl.bindVertexArray(shadow.vao);gl.drawArrays(gl.TRIANGLES,0,shadow.n);
 if(dist<.5)return;
 const s=skin.u,cp=Math.cos(P1.pitch),M=mat(P1.x,P1.y,P1.z,face+Math.PI);
 gl.useProgram(skin.p);gl.uniformMatrix4fv(s.uVP,false,viewProj(null,P1.yaw,P1.pitch,cv.width/cv.height));
 gl.uniform3f(s.uCam,P1.x+Math.sin(P1.yaw)*2,P1.y+1.8,P1.z+Math.cos(P1.yaw)*2);gl.uniform3f(s.uDir,-Math.sin(P1.yaw)*cp,Math.sin(P1.pitch),-Math.cos(P1.yaw)*cp);
 gl.uniform3f(s.uFog,.045,.04,.055);gl.uniform3f(s.uTint,1.08,1.06,1.04);gl.uniform1f(s.uFar,FAR);gl.uniform1f(s.uQ,save.q>1?1:0);gl.uniform1f(s.uTorch,P1.torch?.25:0);gl.uniform1f(s.uGlow,.06);gl.uniform1f(s.uAlpha,1);gl.uniform1f(s.uAmb,dark?.45:1);gl.uniform4fv(s.uL,new Float32Array(16));
 gl.uniformMatrix4fv(s.uM,false,M);gl.uniform4fv(s.uB,pose);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 gl.useProgram(world.p);gl.bindVertexArray(null);};
/* icon-only buttons */
const P_={build:'<path d="M12 3l8 4.5v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',smash:'<path d="M14 4l6 6-3 3-6-6zM12.500 9.500L3 19l2 2 9.500-9.500"/>',
 push:'<circle cx="7" cy="5" r="2"/><path d="M7 8l3 5-2 7M10 13l3 7M8 9l7 2M17 4v16h4V4z"/>',tip:'<path d="M4 20h16M7 20L4 9l8-3 4 11M15 4c3 0 5 2 5 5M18 8l2 2 2-2"/>',
 ladder:'<path d="M7 2v20M17 2v20M7 6h10M7 11h10M7 16h10"/>',trap:'<path d="M3 18h18M4 18l3-8 3 8 2-10 2 10 3-8 3 8"/>',
 put:'<path d="M12 3v11M7 9l5 5 5-5M4 20h16"/>',bag:'<path d="M6 8h12l1 13H5zM9 8V6a3 3 0 016 0v2"/>',turn:'<path d="M20 12a8 8 0 11-3-6M17 2v5h-5"/>',bin:'<path d="M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14"/>'};
const ic=n=>'<svg viewBox="0 0 24 24">'+P_[n]+'</svg>';
for(const[id,n]of[['bBuild','build'],['bSmash','smash'],['bRun','push'],['bDrop','tip'],['bLad','ladder'],['bTrap','trap'],['put','put'],['bag','bag'],['mode','turn']]){const o=$(id);if(o){o.innerHTML=ic(n);o.setAttribute('aria-label',n);}}
new MutationObserver(()=>{for(const[c,n]of[['.ok','bag'],['.no','bin']]){const o=scr.querySelector('.card '+c);if(o&&!o.firstElementChild)o.innerHTML=ic(n);}}).observe(scr,{childList:true,subtree:true});
})();
