'use strict';
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<p style="color:#fff;padding:20px">এই ফোনে WebGL2 চলছে না। Chrome / Android System WebView আপডেট করুন।</p>';throw new Error('no webgl2');}
const b64bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const name=gl.getActiveUniform(p,i).name.replace('[0]','');u[name]=gl.getUniformLocation(p,name);}return{p,u};}
const FS=`#version 300 es
precision highp float;
in vec3 vP;in vec3 vC;in vec3 vT;out vec4 o;
precision highp sampler2DArray;uniform sampler2DArray tA;
uniform vec3 uCam,uDir,uFog,uTint;uniform float uAmb,uTorch,uFar,uGlow,uAlpha,uQ;uniform vec4 uL[4];uniform sampler2D tW,tF,tC;
void main(){
 vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));
 vec3 tc=uCam-vP;float d=length(tc);vec3 v=tc/d;
 float dif=.64+.2*abs(n.y)+.22*max(dot(n,normalize(vec3(.6,.3,.35))),0.)+.1*abs(n.x);
 vec3 light=vec3(uAmb*dif);
 float cone=smoothstep(.80,.96,dot(-v,uDir));
 light+=vec3(1.,.93,.78)*uTorch*cone*(.35+.65*abs(dot(n,v)))*(2.2/(1.+d*d*.035));
 for(int i=0;i<4;i++){if(uL[i].w<=0.)continue;vec3 l=uL[i].xyz-vP;float r=length(l);light+=vec3(1.,.62,.28)*uL[i].w*(.3+.7*abs(dot(n,l/r)))/(1.+r*r*.18);}
 vec3 base=vC;
 vec3 sw=texture(tW,vec2(vP.x+vP.z,-vP.y)*.5).rgb,sf=texture(tF,vP.xz*.5).rgb,sc=texture(tC,vP.xz*.5).rgb;
 if(vC.r>.4&&vC.b>.4&&vC.g<.01)base=sw*vC.r;
 else if(vC.r<.01&&vC.g>.9&&vC.b>.9)base=sf;
 else if(vC.r>.9&&vC.g>.9&&vC.b<.01)base=sc;
 /* each room gets its own colour */
 vec2 rp=vP.xz+v.xz*.25;vec2 cell=floor(rp/15.)*2.+step(vec2(9.),mod(rp,15.));
 int k=int(mod(cell.x+cell.y*3.,6.));
 vec3 room=k==0?vec3(1.,.55,.5):k==1?vec3(1.,.82,.35):k==2?vec3(.5,.95,.6):k==3?vec3(.45,.78,1.):k==4?vec3(.8,.6,1.):vec3(1.,.6,.85);
 bool wall=vC.r>.4&&vC.b>.4&&vC.g<.01,carpet=vC.r<.01&&vC.g>.9&&vC.b>.9;
 if(wall)base=vec3(dot(sw,vec3(.33))*1.5*vC.r)*room;
 if(carpet)base=vec3(dot(sf,vec3(.33))*1.7)*room;
 vec3 trim=texture(tA,vec3(vP.xz*.8,0.)).rgb;
 if(wall&&abs(n.y)>.5&&vP.y>2.9)base=trim*vec3(1.5,1.2,.45);
 vec3 pic=texture(tA,vec3(vT.xy,max(vT.z-1.,0.))).rgb;
 if(vT.z>.5){
  if(vT.z>6.5&&vT.z<7.5){base=mix(vC,vec3(1.),.45)*(.6+pic*.6);light=max(light,vec3(.95));}
  else if(vT.z>5.5&&vT.z<6.5)base=pic*1.2;
  else base=vC*(.4+dot(pic,vec3(.33))*1.2);
 }
 if(uQ>.5){
  /* corner shade near floor and ceiling */
  light*=mix(1.,.62+.38*smoothstep(0.,.55,vP.y),1.-abs(n.y));
  light*=mix(1.,.8+.2*smoothstep(0.,.45,2.95-vP.y),1.-abs(n.y));
 }
 if(uQ>1.5){
  /* fine grain so flat colours look like wood, cloth and plaster */
  vec3 g=floor(vP*vec3(90.,14.,90.));float h=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453);
  base*=1.+(h-.5)*.14*(1.-smoothstep(3.,9.,d));
  light+=vec3(.25,.32,.5)*pow(1.-abs(dot(n,v)),3.)*.22*min(uAmb+uTorch,1.);
 }
 vec3 c=base*uTint*(light+uGlow);
 if(uQ>2.5){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.18);}
 float f=smoothstep(uFar*.45,uFar,d);
 vec3 hv=normalize(v+normalize(vec3(.3,.8,.4)));c+=vec3(1.,.95,.85)*pow(abs(dot(n,hv)),40.)*(.11+.22*uTorch*cone)*min(uAmb+uTorch,1.);
 o=vec4(mix(c,uFog,f),uAlpha);
}`;
const world=prog(`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 c;layout(location=2)in vec3 t;uniform mat4 uVP,uM;out vec3 vP,vC,vT;
void main(){vec4 w=uM*vec4(p,1.);vP=w.xyz;vC=c;vT=t;gl_Position=uVP*w;}`,FS);
const skin=prog(`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 c;layout(location=2)in vec4 j;layout(location=3)in vec4 wt;
uniform mat4 uVP,uM;uniform vec4 uB[162];out vec3 vP,vC,vT;
void main(){vT=vec3(0.);vec4 v=vec4(p,1.);vec3 s=vec3(0.);
 for(int k=0;k<4;k++){int b=int(j[k])*3;s+=wt[k]*vec3(dot(uB[b],v),dot(uB[b+1],v),dot(uB[b+2],v));}
 vec4 w=uM*vec4(s,1.);vP=w.xyz;vC=c;gl_Position=uVP*w;}`,FS);
function vbo(data,loc,n,type,norm){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,type||gl.FLOAT,!!norm,0,0);return b;}
function makeMesh(pos,col,uv){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const a=vbo(pos,0,3),b=vbo(col,1,3,gl.UNSIGNED_BYTE,true),t=uv&&vbo(uv,2,3);gl.bindVertexArray(null);return{vao,n:pos.length/3,buf:t?[a,b,t]:[a,b]};}
function freeMesh(m){if(!m)return;m.buf.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(m.vao);}
function mat(x,y,z,ry,s){const c=Math.cos(ry||0),n=Math.sin(ry||0);s=s||1;return new Float32Array([c*s,0,-n*s,0,0,s,0,0,n*s,0,c*s,0,x,y,z,1]);}
const ID=mat(0,0,0);
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o;}
function viewProj(e,yaw,pitch,asp){const f=1/Math.tan((asp<1?78:66)*Math.PI/360),n=.08,far=200;
 const Pm=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]);
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const r=[cy,0,-sy],u=[sy*sp,cp,cy*sp],b=[sy*cp,-sp,cy*cp];
 const d=a=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);
 return mul(Pm,new Float32Array([r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,d(r),d(u),d(b),1]));}
/* mesh builder: a whole city block is baked into one buffer */
class Builder{constructor(){this.p=[];this.c=[];this.u=[];}
 quad(a,b,c,d,col,col2){const P_=this.p,C=this.c,k=col2||col;for(const[v,q]of[[a,col],[b,col],[c,k],[a,col],[c,k],[d,k]]){P_.push(v[0],v[1],v[2]);C.push(q[0],q[1],q[2]);}}
 box(x0,y0,z0,x1,y1,z1,col){const lo=y0<.05&&y1>2?col.map(v=>v*.68|0):col;
  this.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],lo,col);this.quad([x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],lo,col);
  this.quad([x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],lo,col);this.quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],lo,col);
  this.quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],col);if(y0>.05)this.quad([x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],col);}
 model(name,x,y,z,ry,s){const m=model(name),c=Math.cos(ry),n=Math.sin(ry),p=m.p,Q=this.p;
  for(let i=0;i<p.length;i+=3){const a=p[i]*s,b=p[i+2]*s;Q.push(x+a*c+b*n,y+p[i+1]*s,z-a*n+b*c);}for(let i=0;i<m.c.length;i++)this.c.push(m.c[i]);}
 mesh(){const t=this.u.length?new Float32Array(this.p.length):null;if(t)t.set(this.u);return makeMesh(new Float32Array(this.p),new Uint8Array(this.c),t);}}
const _models={};
function model(n){if(!_models[n]){const m=MODELS[n];_models[n]={p:new Float32Array(b64bytes(m.p).buffer),c:b64bytes(m.c),s:m.s};}return _models[n];}
