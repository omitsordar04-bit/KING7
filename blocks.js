'use strict';
/* build, break and repair */
const CS=.6,cubes=new Map(); /* "i,j,k" -> hp, 0 = broken */
const cpos=k=>k.split(',').map(Number);
const cubeBox=(i,j,k)=>[i*CS,k*CS,(i+1)*CS,(k+1)*CS,(j+1)*CS];
const cubeBoxes=()=>[...cubes].filter(([k,h])=>h>0).map(([k])=>cubeBox(...cpos(k)));
function cubeTop(x,z,below){let y=0;for(const q of cubeBoxes())if(x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]&&q[4]<=below+.05)y=Math.max(y,q[4]);return y;}
function aim(){const cp=Math.cos(P1.pitch),d=[-Math.sin(P1.yaw)*cp,Math.sin(P1.pitch),-Math.cos(P1.yaw)*cp],e=[P1.x,1.6+P1.y,P1.z];let prev=null;
 for(let t=.5;t<3;t+=.08){const p=e.map((v,i)=>v+d[i]*t),c=p.map(v=>Math.floor(v/CS)),key=c.join(',');
  if(p[1]<0||near3().some(b=>b.solids.some(w=>inBox(w,p[0],p[2])&&p[1]<w[4])))break;
  if(cubes.has(key))return{key,prev};prev=key;}return{key:null,prev};}
function build(){if(under())return;const a=aim();let key=a.key&&!cubes.get(a.key)?a.key:a.prev;if(!key)return;
 let[i,j,k]=cpos(key);while(j>0&&!cubes.has([i,j-1,k].join()))j--;key=[i,j,k].join();
 const q=cubeBox(i,j,k);if(j>4||cubes.get(key)>0||(Math.hypot(P1.x-(q[0]+.3),P1.z-(q[1]+.3))<.75))return;
 cubes.set(key,3);tone('noise',0,0,.12,.5,700);makeNoise(q[0],q[1]);}
function smash(){bend=.3;const a=aim();grunt();
 if(a.key&&cubes.get(a.key)>0){cubes.set(a.key,cubes.get(a.key)-1);thud();if(!cubes.get(a.key))bleed();makeNoise(P1.x,P1.z);return;}
 const f=target(furn().filter(f=>!FIXED.test(f.name)&&!f.a&&!f.broken));if(!f)return;thud();makeNoise(f.x,f.z);
 f.hp=(f.hp||3)-1;if(!f.hp){breakIt(f);bleed();}}
function fix(){const f=target(furn().filter(f=>f.broken));if(!f)return build();f.broken=false;f.hp=3;f.h=f.h0b;tone('noise',0,0,.2,.5,900);}
/* ghosts are stopped by blocks and have to break through */
function moveGhost(g,dx,dz,dt){const x=g.x+dx,z=g.z+dz;
 for(const[k,h]of cubes){if(!h)continue;const[i,j,c]=cpos(k),q=cubeBox(i,j,c);
  if(j<3&&x>q[0]-.25&&x<q[2]+.25&&z>q[1]-.25&&z<q[3]+.25){g.hit=(g.hit||0)+dt;if(g.hit>2){g.hit=0;cubes.set(k,h-1);thud();}return;}}
 g.x=x;g.z=z;}
const cubeMesh=(name,tint)=>{const m=model(name),p=m.p,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
 for(let i=0;i<p.length;i++){const k=i%3;lo[k]=Math.min(lo[k],p[i]);hi[k]=Math.max(hi[k],p[i]);}
 const cut=lo[1]+(hi[1]-lo[1])*.3;lo[1]=cut; /* drop the legs so blocks stack flush */
 const B=new Builder(),wood=[1,.72,.48];for(let i=0;i<p.length;i+=9){if(Math.max(p[i+1],p[i+4],p[i+7])<=cut+.001)continue;
  for(let j=i;j<i+9;j++){const k=j%3;B.p.push((Math.max(lo[k],p[j])-lo[k])/(hi[k]-lo[k]||1)*CS);B.c.push(Math.min(255,m.c[j]*tint*wood[k]|0));}}
 return B.mesh();};
const CM=[null,cubeMesh('Drawer_1',.55),cubeMesh('Drawer_1',.78)],FULL=cubeMesh('Drawer_1',1.05),rubble=(()=>{const B=new Builder();for(let i=0;i<7;i++){const x=(i*37%10)/22,z=(i*53%10)/22;B.box(x,0,z,x+.14,.05+i%3*.03,z+.12,[130,80,60]);}return B.mesh();})();
const cdraw=draw;
draw=()=>{cdraw();const u=world.u;for(const[k,h]of cubes){const[i,j,c]=cpos(k);if(Math.hypot(i*CS-P1.x,c*CS-P1.z)>FAR)continue;
 const m=h===3?FULL:h?CM[h]:rubble;gl.uniformMatrix4fv(u.uM,false,mat(i*CS,j*CS,c*CS,0));gl.uniform1f(u.uAmb,darkBlock(Math.floor(i*CS/P),Math.floor(c*CS/P))?.15:1);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}};
for(const[id,label,fn,right,bottom]of[['bBuild','বসাও',fix,236,100],['bSmash','ভাঙো',smash,236,36]]){
 const o=document.createElement('button');o.id=id;o.className='act';o.style.cssText=`right:calc(${right}px*var(--b));bottom:calc(${bottom}px*var(--b))`;
 $('hud').appendChild(o);o.textContent=label;o.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();if(!paused)fn();});}
