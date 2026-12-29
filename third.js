'use strict';
/* third person: the rigged man in window.CHAR is the player */
(()=>{
const F=v=>new Float32Array(b64bytes(v).buffer),C=CHAR;
const vao=gl.createVertexArray();gl.bindVertexArray(vao);
const V=F(C.v),J=b64bytes(C.j),W=F(C.w);
const curl=FINGERS(V,J,W);let gripL=0,gripR=0;
vbo(V,0,3);vbo(F(C.u),1,2);vbo(J,2,4,gl.UNSIGNED_BYTE);vbo(W,3,4);
{const ix=new Uint16Array(b64bytes(C.i).buffer),n=V.length/3,key=v=>V[v*3].toFixed(4)+','+V[v*3+1].toFixed(4)+','+V[v*3+2].toFixed(4),N_={},K_=[...Array(n).keys()].map(key);
 for(let t=0;t<ix.length;t+=3){const[a,b,c]=[ix[t],ix[t+1],ix[t+2]],p=v=>[V[v*3],V[v*3+1],V[v*3+2]],A_=p(a),u=p(b).map((x,i)=>x-A_[i]),w=p(c).map((x,i)=>x-A_[i]),f=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
  for(const v of[a,b,c]){const q=N_[K_[v]]||(N_[K_[v]]=[0,0,0]);for(let i=0;i<3;i++)q[i]+=f[i];}}
 const nor=new Float32Array(n*3);for(let v=0;v<n;v++)nor.set(N_[K_[v]]||[0,0,1],v*3);
 vbo(nor,4,3);}
/* Nathan's photo texture, on texture unit 7 so the world textures are untouched */
const skinTex=gl.createTexture();
const useSkin=img=>{const unit=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,skinTex);
 if(img){const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}
 else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([120,110,105]));
 gl.activeTexture(unit);};
useSkin();{const img=new Image();img.onload=()=>useSkin(img);img.src=C.t;}
const ix=new Uint16Array(b64bytes(C.i).buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
const skin2=prog(`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec2 c;layout(location=2)in vec4 j;layout(location=3)in vec4 wt;layout(location=4)in vec3 nr;
uniform mat4 uVP,uM;uniform vec4 uB[162];uniform vec4 uForm;out vec3 vP,vN,vR;out vec2 vC;
void main(){vec3 q=p;
 /* NPC body shape; all zero for the player */
 if(p.z>1.52)q=vec3(0.,0.,1.55)+(q-vec3(0.,0.,1.55))*(1.+uForm.x);else if(abs(p.x)<.26){q.xy*=1.+uForm.y;}
 if(uForm.w>0.&&p.z<1.05&&p.z>.3&&abs(p.x)<.3){float f=uForm.w*smoothstep(1.05,.45,p.z);q.x*=1.+f*.5;q.y*=1.+f*.9;}
 vec4 v=vec4(q,1.),m=vec4(nr,0.);vec3 s=vec3(0.),t=vec3(0.);
 for(int k=0;k<4;k++){int b=int(j[k])*3;s+=wt[k]*vec3(dot(uB[b],v),dot(uB[b+1],v),dot(uB[b+2],v));t+=wt[k]*vec3(dot(uB[b],m),dot(uB[b+1],m),dot(uB[b+2],m));}
 vec4 w=uM*vec4(s,1.);vP=w.xyz;vC=c;vN=mat3(uM)*t;vR=p;gl_Position=uVP*w;}`,`#version 300 es
precision highp float;in vec3 vP,vN,vR;in vec2 vC;out vec4 o;uniform sampler2D uSkin;
uniform vec3 uCam,uDir,uFog,uTint;uniform float uAmb,uTorch,uFar,uGlow,uAlpha;uniform vec4 uTop,uLow,uHair,uForm;
float hs(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
float ns(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 tc=uCam-vP;float d=length(tc);vec3 v=tc/d,n=normalize(vN);if(dot(n,v)<-.25)n=-n;
 vec3 base=texture(uSkin,vC).rgb;
 /* material guessed from the colour: skin, denim, other cloth or hair */
 float skin=step(.42,base.r)*step(base.g*1.12,base.r)*step(base.b*1.02,base.g)*step(base.r,base.g*1.9);
 float denim=step(base.r*1.15,base.b)*(1.-skin);
 float lum=dot(base,vec3(.3,.59,.11));
 if(skin<.5){if(vR.z>1.52)base=mix(base,uHair.rgb*(.55+lum),uHair.a);else if(vR.z>.98)base=mix(base,uTop.rgb*(.45+lum*.9),uTop.a);else if(vR.z>.11)base=mix(base,uLow.rgb*(.55+lum*.9),uLow.a);}
 if(uForm.w>.8&&vR.z>.3&&vR.z<1.)base=uLow.rgb*(.7+lum*.4);
 float head=smoothstep(1.48,1.53,vR.z),fade=(1.-smoothstep(3.,7.,d))*(1.-head);
 float grain=0.;
 vec3 key=normalize(vec3(.5,.7,.35)),fill=normalize(vec3(-.7,.2,-.3)),sky=mix(vec3(.34,.28,.26),vec3(.66,.72,.86),n.y*.5+.5);
 float wrap=mix(0.,.35,skin),dif=max((dot(n,key)+wrap)/(1.+wrap),0.);
 vec3 light=(sky+vec3(1.12,.98,.82)*dif*.72+vec3(.25,.32,.5)*max(dot(n,fill),0.)*.4)*uAmb+vec3(1.,.93,.78)*uTorch;
 vec3 c=base*uTint*(light+uGlow);
 c+=skin*vec3(.07,.018,.008)*(1.-dif)*uAmb;
 float nh=max(dot(n,normalize(v+key)),0.);
 float gloss=skin*pow(nh,18.)*.12+denim*pow(nh,12.)*.14+(1.-skin)*(1.-denim)*(pow(nh,28.)*.2+pow(nh,6.)*.05);
 c+=vec3(1.,.95,.88)*gloss*(1.+grain*.9*fade)*uAmb;
 c+=vec3(.55,.68,1.)*pow(1.-max(dot(n,v),0.),3.)*mix(.22,.06,head)*uAmb;
 c+=base*head*.08;
 c=mix(c,c*c*(3.-2.*c),.22*step(max(c.r,max(c.g,c.b)),1.));
 o=vec4(mix(c,uFog,smoothstep(uFar*.45,uFar,d)),uAlpha);}`);
const A={};for(const k in C.a)A[k]={f:C.a[k].f,d:C.a[k].d,m:F(C.a[k].m)};
const N=C.nb*12,pose=new Float32Array(N);
/* standing pose = the walk frame with the feet closest together */
let idle=0,best=1e9;for(let f=0;f<A.walk.f;f++){let lo=1e9,hi=-1e9;const m=A.walk.m;
 for(let v=0;v<V.length/3;v+=4){if(V[v*3+1]>V[1]+1e9)continue;let z=0;for(let k=0;k<4;k++){const o=f*N+J[v*4+k]*12+8;z+=W[v*4+k]*(m[o]*V[v*3]+m[o+1]*V[v*3+1]+m[o+2]*V[v*3+2]+m[o+3]);}lo=Math.min(lo,z);hi=Math.max(hi,z);}
 if(hi-lo<best){best=hi-lo;idle=f;}}
/* bones: 1 arm, 2 torso/head, 0 legs */
let TALL=0;for(let v=2;v<V.length;v+=3)TALL=Math.max(TALL,V[v]);
const HIP=TALL*.53,SH=TALL*.81,sum=[...Array(C.nb)].map(()=>[0,0,0]);
for(let v=0;v<V.length/3;v++)for(let k=0;k<4;k++){const b=sum[J[v*4+k]],w=W[v*4+k];b[0]+=Math.abs(V[v*3])*w;b[1]+=V[v*3+2]*w;b[2]+=w;b[3]=(b[3]||0)+V[v*3]*w;}
const KIND=sum.map(([x,y,w])=>!w?0:x/w>TALL*.11&&y/w>TALL*.34?1:y/w>HIP?2:0);
/* two-hand hold: upper arm a little forward, forearm bent at the elbow, like carrying a box to the chest */
const elbow=[1,-1].map(side=>{const e=[0,0,0,0];let n=0,bone=0,bw=0;for(let v=0;v<V.length/3;v++){const x=V[v*3];if(x*side>.33&&x*side<.37){for(let k=0;k<3;k++)e[k]+=V[v*3+k];n++;if(W[v*4]>bw){bw=W[v*4];bone=J[v*4];}}}return{p:n?[e[0]/n,e[1]/n,e[2]/n]:[0,0,0],bone,side};});
const FORE=sum.map(([x,y,w])=>w&&x/w>.34?1:0);
function turnBone(b,a,py,pz){const o=b*12,c=Math.cos(a),s=Math.sin(a);for(let j=0;j<4;j++){const one=j===3?1:0,y=pose[o+4+j]-py*one,z=pose[o+8+j]-pz*one;pose[o+4+j]=y*c+z*s+py*one;pose[o+8+j]=z*c-y*s+pz*one;}}
function holdArms(k){if(k<.01)return;for(let b=0;b<C.nb;b++)if(KIND[b]===1)turnBone(b,.35*k,SH,0);
 const piv=elbow.map(e=>{const o=e.bone*12,at=r=>pose[o+r*4]*e.p[0]+pose[o+r*4+1]*e.p[1]+pose[o+r*4+2]*e.p[2]+pose[o+r*4+3];return[at(0),at(1),at(2)];});
 for(let b=0;b<C.nb;b++)if(KIND[b]===1&&FORE[b]){const q=piv[sum[b][3]>0?0:1];turnBone(b,1.35*k,q[1],q[2]);}}
let held2=0,lean=0;
/* arms overhead and legs scrambling while climbing */
function reach(k){if(k<.01)return;const kick=Math.sin(performance.now()/110)*.45*k;
 for(let b=0;b<C.nb;b++){if(KIND[b]===1)turnBone(b,2.7*k,SH,0);else if(KIND[b]===0&&sum[b][2])turnBone(b,(sum[b][3]>0?kick:-kick)+.25*k,HIP,0);}}
let aimK=0;
/* right hand: the far end of the right arm in the rest pose */
let minX=0;for(let v=0;v<V.length/3;v++)minX=Math.min(minX,V[v*3]);
const handV=[];for(let v=0;v<V.length/3;v++)if(V[v*3]<minX+.07)handV.push(v);
function aimArm(){aimK+=((window.AIMT>0?1:0)-aimK)*.35;if(aimK<.01)return;for(let b=0;b<C.nb;b++)if(KIND[b]===1&&sum[b][3]<0)turnBone(b,1.45*aimK,SH,0);}
function hand(M){const p=[0,0,0];for(const v of handV)for(let k=0;k<4;k++){const o=J[v*4+k]*12,w=W[v*4+k];for(let r=0;r<3;r++)p[r]+=w*(pose[o+r*4]*V[v*3]+pose[o+r*4+1]*V[v*3+1]+pose[o+r*4+2]*V[v*3+2]+pose[o+r*4+3]);}
 const q=p.map(x=>x/(handV.length||1));return[0,1,2].map(r=>M[r]*q[0]+M[4+r]*q[1]+M[8+r]*q[2]+M[12+r]);}
function bendBody(t){aimArm();held2+=((H1||pushing||window.CARRY?1:0)-held2)*.18;holdArms(held2*(1-t));reach(window.CLIMB||0);const a=t*1.4+lean*(1-t);if(a<.01)return;const c=Math.cos(a),s=Math.sin(a),drop=t*TALL*.14,h=SH-HIP;
 for(let b=0;b<C.nb;b++){const o=b*12,k=KIND[b];
  for(let j=0;j<4;j++){const y=pose[o+4+j],z=pose[o+8+j],one=j===3?1:0;
   if(k===2){const ry=y-HIP*one;pose[o+4+j]=ry*c-z*s+(HIP-drop)*one;pose[o+8+j]=ry*s+z*c;}
   else if(k===1){pose[o+4+j]=y+(h*(c-1)-drop)*one;pose[o+8+j]=z+h*s*one;}
   else{pose[o+4+j]=y*(HIP-drop)/HIP;}}}}
/* lowest sole vertex in the current pose */
const soles=[];for(let v=0;v<V.length/3;v++)if(V[v*3+2]<.04)soles.push(v);
function footLow(){let lo=1e9;for(let n=0;n<soles.length;n+=3){const v=soles[n];let y=0;for(let k=0;k<4;k++){const o=J[v*4+k]*12+4;y+=W[v*4+k]*(pose[o]*V[v*3]+pose[o+1]*V[v*3+1]+pose[o+2]*V[v*3+2]+pose[o+3]);}lo=Math.min(lo,y);}return P1.vy===0&&lo<1e8?lo:0;}
let sole=0,face=P1.yaw,phase=0,blend=0,runK=0,spS=0,foot=0,lx=P1.x,lz=P1.z,dist=2.7,prev=performance.now();
const blocked=(x,y,z)=>{const hit=q=>x>q[0]-.12&&x<q[2]+.12&&z>q[1]-.12&&z<q[3]+.12;
 for(const b of near3()){if(b.solids.some(q=>hit(q)&&y<q[4]))return true;for(const R of b.rooms){const d=R.door,h=d.side==='N'||d.side==='S';if(!(doors[R.key]&&doors[R.key].open)&&hit([d.x-(h?.55:.06),d.z-(h?.06:.55),d.x+(h?.55:.06),d.z+(h?.06:.55)]))return true;}}
 return cubeBoxes().some(q=>hit(q)&&y<q[4]&&y>q[4]-CS);};
const firstVP=viewProj;
viewProj=(eye,yaw,pitch,asp)=>{if(window.FRONT){const y2=yaw+Math.PI,d2=1.05;return firstVP([P1.x+Math.sin(y2)*d2,P1.y+1.65,P1.z+Math.cos(y2)*d2],y2,-.12,asp);}
 const p=Math.max(-1,Math.min(.55,pitch)),cp=Math.cos(p),d=[-Math.sin(yaw)*cp,Math.sin(p),-Math.cos(yaw)*cp],t=[P1.x,P1.y+1.15,P1.z],top=P1.y+3.2;
 let k=.2;for(;k<2.7;k+=.1){const n=k+.1,y=Math.min(top,Math.max(.15,t[1]-d[1]*n));if(blocked(t[0]-d[0]*n,y,t[2]-d[2]*n))break;}
 dist+=(k-dist)*(k<dist?1:.1);const lift=(2.7-dist)*.3;
 const cam=[t[0]-d[0]*dist,Math.min(top,Math.max(.15,t[1]-d[1]*dist+lift)),t[2]-d[2]*dist];
 return firstVP(cam,yaw,pitch-lift*.3,asp);};
const d0=draw;
draw=()=>{d0();
 const now=performance.now(),dt=Math.min(.05,(now-prev)/1000)||.016;prev=now;
 const dx=P1.x-lx,dz=P1.z-lz,sp=paused?0:Math.hypot(dx,dz)/dt;lx=P1.x;lz=P1.z;
 let want=face;if(H1||pushing||bend>0||window.AIMT>0||window.ACTING)want=P1.yaw;else if(sp>.3&&sp<20)want=Math.atan2(-dx,-dz);
 face+=Math.atan2(Math.sin(want-face),Math.cos(want-face))*Math.min(1,dt*10);
 const mv=(sp>.3||(sp>.05&&spS>.6))&&sp<20&&P1.vy===0&&!paused;spS+=((mv?sp:0)-spS)*Math.min(1,dt*7);
 runK+=(Math.max(0,Math.min(1,(spS-1.7)/.9))-runK)*Math.min(1,dt*8);
 /* metres per full cycle (two steps), measured from how fast the planted foot travels in each clip */
 if(mv){phase=(phase+dt*spS/(1.5+1.45*runK))%1;
  const k=Math.floor(((phase+.78)%1)*2);if(k!==foot){foot=k;if(blend>.5)Snd.step(.22);}}
 blend+=((mv?1:0)-blend)*Math.min(1,dt*6);
 const at=c=>{const x=phase*c.f,i=x|0;return[c.m,(i%c.f)*N,((i+1)%c.f)*N,x-i];},[wm,wi,wj,wr]=at(A.walk),[rm,ri,rj,rr]=at(A.run),I=A.walk.m;
 for(let n=0;n<N;n++){const w=wm[wi+n]*(1-wr)+wm[wj+n]*wr,q=rm[ri+n]*(1-rr)+rm[rj+n]*rr;pose[n]=I[idle*N+n]*(1-blend)+(w+(q-w)*runK)*blend;}
 lean+=((mv?.1*runK:0)-lean)*Math.min(1,dt*6);
 HUMAN(pose,dt,{phase,move:blend,run:runK*blend,vy:P1.vy,yaw:face,crouch:Math.min(1,Math.max(0,(window.CROUCH||0)/.75))*.8,carry:!!(H1||window.CARRY),push:!!pushing,aim:window.AIMT>0,talk:now-(window.PTALK||-1e9)<450},V,J,W);reach(window.CLIMB||0);
 /* জিনিস হাতে এলে আঙুল আস্তে বন্ধ হয়; বন্দুক তাক করলে ডান হাত */
 const both=!!(H1||window.CARRY),ease=Math.min(1,dt*9);
 gripL+=((both?.75:0)-gripL)*ease;gripR+=((both?.75:window.AIMT>0?1:0)-gripR)*ease;curl(pose,gripL,gripR);
 const u=world.u,dark=darkBlock(Math.floor(P1.x/P),Math.floor(P1.z/P));
 gl.useProgram(world.p);gl.uniform1f(u.uAmb,1);
 if(dist<.5){window.HAND=null;return;}
 const s=skin2.u,cp=Math.cos(P1.pitch),M=mat(P1.x,P1.y-(sole+=(footLow()-sole)*Math.min(1,dt*25)),P1.z,face+Math.PI);
 window.HAND=hand(M);
 gl.useProgram(skin2.p);gl.uniform1i(s.uSkin,7);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,skinTex);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(s.uVP,false,viewProj(null,P1.yaw,P1.pitch,cv.width/cv.height));
 const ck=window.FRONT?-1.3:2;gl.uniform3f(s.uCam,P1.x+Math.sin(P1.yaw)*ck,P1.y+1.8,P1.z+Math.cos(P1.yaw)*ck);gl.uniform3f(s.uDir,-Math.sin(P1.yaw)*cp,Math.sin(P1.pitch),-Math.cos(P1.yaw)*cp);
 gl.uniform3f(s.uFog,.045,.04,.055);gl.uniform3f(s.uTint,1.08,1.06,1.04);gl.uniform1f(s.uFar,FAR);gl.uniform1f(s.uQ,save.q>1?1:0);gl.uniform1f(s.uTorch,P1.torch?.25:0);gl.uniform1f(s.uGlow,.06);gl.uniform1f(s.uAlpha,1);gl.uniform1f(s.uAmb,dark?.45:1);gl.uniform4fv(s.uL,new Float32Array(16));
 gl.uniformMatrix4fv(s.uM,false,M);gl.uniform4fv(s.uB,pose);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 gl.useProgram(world.p);gl.bindVertexArray(null);};
/* other people: same body, same walk clip as the player */
const npose=new Float32Array(N),top=[];for(let v=0;v<V.length/3;v++)if(V[v*3+2]>TALL-.05)top.push(v);
const hats={};
function hat(kind,col,hair,beard){const key=kind+col+hair+beard;if(hats[key])return hats[key];const B=new Builder(),c=col.map(v=>v*255|0),h=hair.map(v=>v*255|0);
 const b=(x0,y0,z0,x1,y1,z1,k)=>B.box(x0,y0,z0,x1,y1,z1,k);
 if(kind==='long'){b(-.105,-.05,-.12,.105,.035,.07,h);b(-.11,-.42,-.14,.11,0,-.075,h);for(const s of[-1,1])b(s*.1-.02,-.3,-.08,s*.1+.02,0,.03,h);}
 else if(kind==='bun'){b(-.095,-.04,-.11,.095,.025,.07,h);b(-.06,-.14,-.19,.06,-.03,-.1,h);}
 else if(kind==='pony'){b(-.095,-.04,-.11,.095,.025,.07,h);b(-.035,-.3,-.18,.035,-.04,-.11,h);b(-.045,-.07,-.15,.045,-.03,-.11,c);}
 else if(kind==='scarf'){b(-.12,-.05,-.135,.12,.05,.08,c);b(-.125,-.4,-.15,.125,0,-.08,c);for(const s of[-1,1])b(s*.11-.022,-.34,-.085,s*.11+.022,0,.05,c);}
 else if(kind==='cap'){b(-.11,-.05,-.115,.11,.04,.09,c);b(-.08,-.05,.09,.08,-.025,.17,c);}
 if(beard)b(-.055,-.29,.055,.055,-.2,.11,h);
 return hats[key]=B.p.length?B.mesh():{n:0};}
let nlast=0;
window.NPCKIT=people=>{if(!people.length)return;const s=skin2.u,u=world.u,I=A.walk.m,c=A.walk;
 const vp=viewProj(null,P1.yaw,P1.pitch,cv.width/cv.height),cp=Math.cos(P1.pitch),heads=[];
 gl.useProgram(skin2.p);gl.uniform1i(s.uSkin,7);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,skinTex);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(s.uVP,false,vp);
 gl.uniform3f(s.uCam,P1.x+Math.sin(P1.yaw)*2,P1.y+1.8,P1.z+Math.cos(P1.yaw)*2);gl.uniform3f(s.uDir,-Math.sin(P1.yaw)*cp,Math.sin(P1.pitch),-Math.cos(P1.yaw)*cp);gl.uniform1f(s.uTorch,P1.torch?.25:0);gl.bindVertexArray(vao);
 const now=performance.now()/1000,dt=Math.min(.05,now-nlast)||.016;nlast=now;const R=A.run,rn=R.m;
 for(const p of people){const x=p.phase*c.f,i=x|0,a=(i%c.f)*N,b=((i+1)%c.f)*N,t=x-i,m=c.m,y=p.phase*R.f,j=y|0,d=(j%R.f)*N,e=((j+1)%R.f)*N,q=y-j,rk=p.runK||0;
  for(let n=0;n<N;n++){const w=m[a+n]*(1-t)+m[b+n]*t,r=rn[d+n]*(1-q)+rn[e+n]*q;npose[n]=I[idle*N+n]*(1-p.blend)+(w+(r-w)*rk)*p.blend;}
  p.motion.step(npose,dt,{phase:p.phase,move:p.blend,run:rk*p.blend,vy:p.vy,yaw:p.face,crouch:p.hurt?.45:p.scared&&!p.walking?.6:0,carry:!!p.hold,push:false,aim:false},V,J,W);
  STOOP(npose,p.stoop+(p.hurt||0)*-.9+Math.sin(now*1.7+p.id)*.015+(p.talk?Math.sin(now*5+p.id)*.04:0),p.talk?Math.sin(now*3.1+p.id)*.09:0,V,J,W);
  if(p.climbing){const keep=pose.slice();pose.set(npose);reach(p.climbing);npose.set(pose);pose.set(keep);}
  p.grip=(p.grip||0)+((p.hold?.75:0)-(p.grip||0))*Math.min(1,dt*9);curl(npose,p.grip,p.grip);
  let low=0;if(p.vy===0&&p.tilt<.1){low=1e9;for(let n=0;n<soles.length;n+=3){const v=soles[n];let h=0;for(let k=0;k<4;k++){const o=J[v*4+k]*12+4;h+=W[v*4+k]*(npose[o]*V[v*3]+npose[o+1]*V[v*3+1]+npose[o+2]*V[v*3+2]+npose[o+3]);}low=Math.min(low,h);}}
  const fall=-1.55*p.tilt,cf=Math.cos(fall),sf=Math.sin(fall),M=mul(mat(p.x,p.y-low*p.scale+p.tilt*.12,p.z,p.face+Math.PI,p.scale),new Float32Array([1,0,0,0,0,cf,sf,0,0,-sf,cf,0,0,0,0,1])),L=p.look;
  gl.uniform4fv(s.uTop,L.top);gl.uniform4fv(s.uLow,L.low);gl.uniform4fv(s.uHair,L.hair);gl.uniform4fv(s.uForm,L.form);
  gl.uniform1f(s.uAmb,darkBlock(Math.floor(p.x/P),Math.floor(p.z/P))?.45:1);gl.uniformMatrix4fv(s.uM,false,M);gl.uniform4fv(s.uB,npose);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
  const h=[0,0,0];for(const v of top)for(let k=0;k<4;k++){const o=J[v*4+k]*12,w=W[v*4+k];for(let r=0;r<3;r++)h[r]+=w*(npose[o+r*4]*V[v*3]+npose[o+r*4+1]*V[v*3+1]+npose[o+r*4+2]*V[v*3+2]+npose[o+r*4+3]);}
  const k=1+L.form[0];heads.push([mul(M,mat(h[0]/top.length,h[1]/top.length+(TALL-1.55)*L.form[0],h[2]/top.length,0,k)),p]);}
 /* put the uniforms back for the player */
 for(const n of['uTop','uLow','uHair','uForm'])gl.uniform4f(s[n],0,0,0,0);
 gl.useProgram(world.p);gl.uniform1f(u.uAmb,1);
 for(const[M,p]of heads){const m=hat(p.hat,p.hatCol,p.look.hair.slice(0,3),p.beard);if(!m.n)continue;gl.uniformMatrix4fv(u.uM,false,M);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}
 gl.bindVertexArray(null);};
/* icon-only buttons */
const P_={build:'<path d="M12 3l8 4.5v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',smash:'<path d="M14 4l6 6-3 3-6-6zM12.500 9.500L3 19l2 2 9.500-9.500"/>',
 push:'<circle cx="7" cy="5" r="2"/><path d="M7 8l3 5-2 7M10 13l3 7M8 9l7 2M17 4v16h4V4z"/>',tip:'<path d="M4 20h16M7 20L4 9l8-3 4 11M15 4c3 0 5 2 5 5M18 8l2 2 2-2"/>',
 ladder:'<path d="M7 2v20M17 2v20M7 6h10M7 11h10M7 16h10"/>',trap:'<path d="M3 18h18M4 18l3-8 3 8 2-10 2 10 3-8 3 8"/>',
 put:'<path d="M12 3v11M7 9l5 5 5-5M4 20h16"/>',bag:'<path d="M6 8h12l1 13H5zM9 8V6a3 3 0 016 0v2"/>',turn:'<path d="M20 12a8 8 0 11-3-6M17 2v5h-5"/>',bin:'<path d="M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14"/>'};
const ic=n=>'<svg viewBox="0 0 24 24">'+P_[n]+'</svg>';
for(const[id,n]of[['bBuild','build'],['bSmash','smash'],['bRun','push'],['bDrop','tip'],['bLad','ladder'],['bTrap','trap'],['put','put'],['bag','bag'],['mode','turn']]){const o=$(id);if(o){o.innerHTML=ic(n);o.setAttribute('aria-label',n);}}
new MutationObserver(()=>{for(const[c,n]of[['.ok','bag'],['.no','bin']]){const o=scr.querySelector('.card '+c);if(o&&!o.firstElementChild)o.innerHTML=ic(n);}}).observe(scr,{childList:true,subtree:true});
})();
