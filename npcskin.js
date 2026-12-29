'use strict';
/* NPC-দের নতুন মডেল (CC0, kkyqr)। বাচ্চারা আর যা লোড হয়নি তা আগের মতোই আঁকা হয় */
(()=>{
const old=window.NPCKIT,D=window.NPCM;if(!old||!D)return;
const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(s));return s;};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 m;layout(location=2)in vec3 n;layout(location=3)in vec2 t;layout(location=4)in vec4 j;layout(location=5)in vec4 w;
uniform mat4 VP,M;uniform vec4 B[57];uniform float mouth;out vec2 uv;out vec3 N,P,bp;
void main(){vec4 a=vec4(p+m*mouth,1.),r0=vec4(0),r1=vec4(0),r2=vec4(0);
for(int k=0;k<4;k++){int o=int(j[k])*3;r0+=B[o]*w[k];r1+=B[o+1]*w[k];r2+=B[o+2]*w[k];}
vec4 q=M*vec4(dot(r0,a),dot(r1,a),dot(r2,a),1.);N=mat3(M)*vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));P=q.xyz;uv=t;bp=p;gl_Position=VP*q;}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision mediump float;in vec2 uv;in vec3 N,P,bp;uniform highp float mouth;uniform vec3 lip,eye,skin;uniform float blink,gaze;uniform sampler2D T;uniform vec3 cam,dir;uniform float amb,torch,far;out vec4 c;
void main(){vec3 base=texture(T,uv).rgb;
/* মণি: চোখের ভেতরের ছোট অংশে টেক্সচার একটু সরানো */
vec2 ax=dFdx(bp.xy),ay=dFdy(bp.xy),tx=dFdx(uv),ty=dFdy(uv);float det=ax.x*ay.y-ay.x*ax.y;
vec2 ir=vec2((abs(bp.x)-.027*eye.y)/(.013*eye.y),(bp.y-eye.x)/(.006*eye.y));
if(abs(gaze)>.05&&bp.z>eye.z&&dot(ir,ir)<1.&&abs(det)>1e-12){float mv=-gaze*.004*eye.y;base=textureGrad(T,uv+(tx*ay.y-ty*ax.y)/det*mv,tx,ty).rgb;}
vec2 o=vec2(bp.x/(.021*lip.z),(bp.y-lip.x)/((.003+.009*mouth)*lip.z));
if(mouth>.06&&bp.z>lip.y&&dot(o,o)<1.)base=mix(base,vec3(.16,.04,.04),min(1.,(mouth-.06)*5.));
vec2 g=vec2((abs(bp.x)-.027*eye.y)/(.017*eye.y),(bp.y-eye.x)/(.009*eye.y));
if(blink>.02&&bp.z>eye.z&&dot(g,g)<1.){float e=g.y-(1.-2.*blink);if(e>0.)base=skin;if(abs(e)<.3)base=skin*.55;}
float d=distance(P,cam),l=amb*(.62+.4*max(dot(normalize(N),normalize(vec3(.3,.9,.4))),0.));
l+=torch*2.*pow(max(dot(normalize(P-cam),dir),0.),12.)/(1.+d*.15);c=vec4(mix(base*l,vec3(.045,.04,.055),smoothstep(far*.45,far,d)),1.);}`));
gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
const U={};for(const n of['VP','M','B','mouth','lip','eye','skin','blink','gaze','T','cam','dir','amb','torch','far'])U[n]=gl.getUniformLocation(pr,n);
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const cache={};
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
let last=0;
/* চোখের পাতার রং: চোখের ঠিক নিচের গালের বিন্দুগুলোর মাঝামাঝি রং */
function skinOf(img,d,G){const def=[.6,.43,.33];if(typeof document==='undefined')return def;
 const cv2=document.createElement('canvas'),w=cv2.width=img.width,h=cv2.height=img.height,x=cv2.getContext('2d');x.drawImage(img,0,0);const px=x.getImageData(0,0,w,h).data;
 const V=new Float32Array(bin(d.p)),U=new Float32Array(bin(d.u)),s=G.spine[1],l=[];
 for(let i=0;i<V.length/3;i++){const y=V[i*3+1]-G.head[1];if(Math.abs(V[i*3])<.06*s&&y>.08*s&&y<.14*s&&V[i*3+2]>G.head[2]+.04*s){
  const o=((Math.floor((U[i*2+1]%1+1)%1*h)%h)*w+Math.floor((U[i*2]%1+1)%1*w)%w)*4;l.push([px[o]/255,px[o+1]/255,px[o+2]/255]);}}
 l.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);return l.length?l[l.length>>1]:def;}
function model(k){if(cache[k])return cache[k];const d=D[k],o=cache[k]={ready:false,clips:d.c,anim:new Float32Array(bin(d.a))};
 o.vao=gl.createVertexArray();gl.bindVertexArray(o.vao);
 [['p',3],['m',3],['n',3],['u',2],['j',4],['w',4]].forEach(([key,size],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin(d[key]),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,key==='j'?gl.UNSIGNED_BYTE:gl.FLOAT,false,0,0);});
 const V=new Float32Array(bin(d.p)),J=new Uint8Array(bin(d.j)),W=new Float32Array(bin(d.w));o.G=IK.rig(V,J,W);o.G.lim=GAZE.limits(o.G,V,J,W,o.anim.subarray(0,228));
 const ix=new Uint16Array(bin(d.i));o.count=ix.length;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
 const img=new Image();img.onload=()=>{o.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);o.skin=skinOf(img,d,o.G);o.ready=true;};img.src=d.t;
 return o;}
/* লিঙ্গ আর বয়স মিলিয়ে একজনের জন্য সবসময় একই চেহারা; পারতপক্ষে কেউ কারো মতো না */
function pick(q){const age=q.grp==='old'?'old':'adult',l=Object.keys(D).filter(k=>D[k].s===q.sex&&D[k].g===age);
 let h=0;for(const ch of q.key+q.name)h=(h*31+ch.charCodeAt(0))>>>0;return l[h%l.length];}
/* ঘুষি, লাথি, মার খাওয়া */
function hook(q){const m=q.motion;if(!m||m.hooked)return;m.hooked=true;const act=m.act;
 m.act=n=>{act(n);if(n==='pick'||n==='drop')q.bow=performance.now()/1000;const c=/punch|hook|shove/.test(n)?(Math.random()<.35?'kick':'punch'):/flinch|gut|guard/.test(n)?'hit':null;if(c)q.move3={c,t:performance.now()/1000};};}
window.NPCKIT=people=>{const rest=[],mine=[];
 for(const q of people){hook(q);if(q.grp==='kid'){rest.push(q);continue;}const o=model(q.body||(q.body=pick(q)));(o.ready?mine:rest).push(o.ready?[q,o]:q);}
 old(rest);if(!mine.length)return;
 const now=performance.now()/1000,cp=Math.cos(P1.pitch),dt=Math.max(.001,Math.min(.05,now-last));last=now;
 gl.useProgram(pr);gl.uniformMatrix4fv(U.VP,false,viewProj(null,P1.yaw,P1.pitch,cv.width/cv.height));
 gl.uniform3f(U.cam,P1.x,P1.y+1.6,P1.z);gl.uniform3f(U.dir,-Math.sin(P1.yaw)*cp,Math.sin(P1.pitch),-Math.cos(P1.yaw)*cp);
 gl.uniform1f(U.torch,P1.torch?.25:0);gl.uniform1f(U.far,FAR);gl.uniform1i(U.T,0);gl.activeTexture(gl.TEXTURE0);
 for(const[q,o]of mine){
  let name=q.blend>.5?(q.runK?'run':'walk'):'idle',u=name==='idle'?(now*.4+q.id*.13)%1:q.phase;
  if(q.move3){const x=(now-q.move3.t)/.6;if(x<1){name=q.move3.c;u=x;}else q.move3=null;}
  const[start,n]=o.clips[name];
  const fall=-1.55*q.tilt,c=Math.cos(fall),s=Math.sin(fall),size=q.grp==='teen'?.86:1;
  const M=mul(mat(q.x,q.y+q.tilt*.12,q.z,q.face+Math.PI,size),new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]));
  let B=o.anim.subarray((start+(Math.floor(u*n)%n))*228).subarray(0,228);const r=q.reach;q.handW=null;
  /* হাঁটা থেকে থামা বা আবার হাঁটা: আগের ভঙ্গি থেকে ০.২ সেকেন্ডে মিশে যায় */
  if(q.anim!==name){q.from=q.pose;q.mix=q.from&&!q.move3?0:1;q.anim=name;}
  if(q.mix<1){q.mix=Math.min(1,q.mix+dt/.2);const k=ease(q.mix),C=new Float32Array(228);for(let i=0;i<228;i++)C[i]=q.from[i]+(B[i]-q.from[i])*k;B=C;}
  q.pose=B;
  if(q.sit>0&&q.seat&&q.tilt<.1){B=new Float32Array(B);const S=q.seat,d=[S.x-M[12],S.z-M[14]];
   IK.sit(B,o.G,q.sit,{x:(M[0]*d[0]+M[2]*d[1])/(size*size),z:(M[8]*d[0]+M[10]*d[1])/(size*size),y:(S.y-q.y)/size,foot:(S.foot-q.y)/size,lean:S.lean});}
  if(q.tilt>=.1||q.move3)q.rs=null;
  if(r&&q.tilt<.1&&!q.move3){B=new Float32Array(B);const G=o.G;
   /* দুনিয়ার গন্তব্যকে মডেল জায়গায় আনা; বহনের সময় হাত পেটের সামনে */
   const d=[r.at[0]-M[12],r.at[1]-M[13],r.at[2]-M[14]],l=[0,4,8].map(k=>(M[k]*d[0]+M[k+1]*d[1]+M[k+2]*d[2])/(size*size)),carry=[-.12,1.05,.32];
   const t=l.map((v,i)=>v+(carry[i]-v)*r.carry);
   if(!r.plan)r.plan=IK.plan(B,G,'R',l);
   /* নতুন লক্ষ্যে আগে চোখ যায়, ০.২ সেকেন্ড পরে হাত */
   if(r.t0===undefined)r.t0=r.w<.3?now:0;const rw=r.w*ease((now-r.t0-.2)/.3);
   const k=rw*(1-r.carry);if(k>.001)IK.body(B,G,r.plan.lean*k,r.plan.knee*k);
   IK.arm(B,G,'R',t,rw);
   q.rs={t,w:rw,lean:r.plan.lean*k,knee:r.plan.knee*k};
   const h=IK.at(B,IK.ARM.R[2],G.arm.R.H);q.handW=[0,1,2].map(i=>M[i]*h[0]+M[4+i]*h[1]+M[8+i]*h[2]+M[12+i]);}
  /* কাজ হঠাৎ শেষ বা বাতিল হলে হাত আর কোমর আস্তে আগের জায়গায় ফেরে */
  else if(!r&&q.rs){const R=q.rs,was=R.w;R.w-=dt*2.5;
   if(R.w>0){B=new Float32Array(B);const k=ease(R.w)/(ease(was)||1);R.lean*=k;R.knee*=k;
    if(R.lean+R.knee>.001)IK.body(B,o.G,R.lean,R.knee);IK.arm(B,o.G,'R',R.t,ease(R.w));}else q.rs=null;}
  const bx=q.bow?(now-q.bow)/1.4:1,free=!r&&!q.sit&&!q.move3&&q.tilt<.1;
  if(free&&bx<1){B=new Float32Array(B);const w=Math.sin(Math.PI*bx)**2;IK.body(B,o.G,.7*w,.9*w);IK.arm(B,o.G,'R',[-.15,.45,.45],w);}
  /* আসবাব বা ব্লক বয়ে নেওয়ার সময় দুই হাত সামনে; তোলা-রাখার সাথে আস্তে ওঠে-নামে */
  q.holdW=(q.holdW||0)+((q.hold?1:0)-(q.holdW||0))*Math.min(1,dt*5);
  if(q.holdW>.01&&!r&&!q.sit&&!q.move3&&q.tilt<.1){B=new Float32Array(B);const w=q.holdW*(bx<1?ease(bx):1);
   for(const[k,sx]of[['R',-1],['L',1]])IK.arm(B,o.G,k,[sx*.22,1.05,.34],w);}
  /* কথা বলার সময় দুই হাত পালা করে নড়ে, আস্তে শুরু আর শেষ */
  q.gest=(q.gest||0)+((q.talk&&free&&!q.hold&&bx>=1&&q.blend<.5?1:0)-(q.gest||0))*.08;
  if(q.gest>.01&&free){B=new Float32Array(B);const t=now*2.3+q.id;
   for(const[k,sx,ph]of[['R',-1,0],['L',1,3.14]]){const u=Math.max(0,Math.sin(t*.6+ph));
    IK.arm(B,o.G,k,[sx*(.22+.05*Math.sin(t)),1.05+.12*u+.03*Math.sin(t*1.7),.28+.08*u],q.gest*(.25+.6*u));}}
  if(window.GAZE_ON!==false&&q.tilt<.1&&!q.move3)B=GAZE.apply(q,B,o.G,M,size,dt);
  gl.uniform4fv(U.B,B);
  gl.uniformMatrix4fv(U.M,false,M);
  gl.uniform1f(U.amb,darkBlock(Math.floor(q.x/P),Math.floor(q.z/P))?.45:1);
  /* ঠোঁট: আসল কণ্ঠ থাকলে তার জোরে, না থাকলে (লেখা সংলাপ) শব্দাংশের ছন্দে */
  let open=0;if(q.live&&q.lip)open=q.lip();else if(q.talk||q.mouthUntil>performance.now())open=Math.max(0,Math.sin(now*11+q.id))*(.65+.35*Math.sin(now*4.3+q.id));
  q.open=(q.open||0)+((q.down?0:open)-(q.open||0))*Math.min(1,dt*25);
  const s0=o.G.spine[1];gl.uniform1f(U.mouth,q.open);gl.uniform3f(U.lip,o.G.head[1]+.058*s0,.07*s0,s0);
  gl.uniform3f(U.eye,o.G.head[1]+.14*s0,s0,o.G.head[2]+.04*s0);gl.uniform3f(U.skin,...o.skin);gl.uniform1f(U.blink,GAZE.blink(q,now,dt));gl.uniform1f(U.gaze,q.g&&q.g.eye||0);
  gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_SHORT,0);}
 gl.bindVertexArray(null);gl.useProgram(world.p);};
})();
