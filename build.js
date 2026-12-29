'use strict';
/* unlimited blocks: hold to aim and place, carry in both hands, push, front view of the face */
let aiming=null,carry=save.carry||0,pushT=0,pushHeld=null;
const K=(i,j,k)=>i+','+j+','+k;
function front(){const a=aim();if(a.key&&cubes.get(a.key)>0)return a.key;const[fx,fz]=fwd();
 for(const d of[.45,.75,1.05]){const i=Math.floor((P1.x+fx*d)/CS),k=Math.floor((P1.z+fz*d)/CS);
  for(let j=Math.floor((P1.y+1.4)/CS);j>=0;j--)if(cubes.get(K(i,j,k))>0)return K(i,j,k);}return null;}
function spot(){const a=aim();let key=a.key&&!cubes.get(a.key)?a.key:a.prev;if(!key)return null;let[i,j,k]=cpos(key);
 while(j>0&&!(cubes.get(K(i,j-1,k))>0))j--;const q=cubeBox(i,j,k);
 if(cubes.get(K(i,j,k))>0||Math.hypot(P1.x-q[0]-.3,P1.z-q[1]-.3)<.65||walled(q))return null;return K(i,j,k);}
/* blocks above a removed one drop down */
function settle(i,j,k){const up=[...cubes.keys()].map(cpos).filter(c=>c[0]===i&&c[2]===k&&c[1]>j).sort((a,b)=>a[1]-b[1]);
 for(const c of up){const h=cubes.get(K(...c));let y=c[1];while(y>0&&!(cubes.get(K(i,y-1,k))>0))y--;if(y!==c[1]){cubes.delete(K(...c));cubes.set(K(i,y,k),h);}}}
function keepCarry(h){ACT(h>0?'pick':'drop');carry=h;save.carry=h;store();window.CARRY=h>0;}
window.CARRY=carry>0;
function placeAt(){if(target(furn().filter(f=>f.broken))&&!carry)return fix();if(!carry&&under())return;const key=spot();if(!key)return say('এখানে ব্লক বসবে না');
 cubes.set(key,carry||3);if(carry)keepCarry(0);bend=.4;tone('noise',0,0,.12,.5,700);const q=cubeBox(...cpos(key));makeNoise(q[0],q[1]);}
under=()=>{if(P1.pitch>-.95)return false;const i=Math.floor(P1.x/CS),k=Math.floor(P1.z/CS);let j=0;while(cubes.get(K(i,j,k))>0)j++;
 if((j+1)*CS>P1.y+.05)return false;cubes.set(K(i,j,k),3);from=-9;return true;};
function grabBlock(){if(carry)return placeAt();if(!H1&&!target(items())&&!target(furn().filter(small).filter(f=>!FIXED.test(f.name)))){const key=front();
  if(key){const h=cubes.get(key);cubes.delete(key);settle(...cpos(key));keepCarry(h);bend=.6;grunt();return;}}lift();}
function pushBlock(){if(H1||carry)return false;const key=front();if(!key)return false;const[i,j,k]=cpos(key),[fx,fz]=fwd();
 const di=Math.abs(fx)>Math.abs(fz)?Math.sign(fx):0,dk=di?0:Math.sign(fz),to=K(i+di,j,k+dk),q=cubeBox(i+di,j,k+dk);
 if(cubes.get(to)>0||walled(q))return false;cubes.set(to,cubes.get(key));cubes.delete(key);
 let y=j;while(y>0&&!(cubes.get(K(i+di,y-1,k+dk))>0))y--;if(y!==j){cubes.set(K(i+di,y,k+dk),cubes.get(to));cubes.delete(to);}
 settle(i,j,k);bend=.4;scrape();makeNoise(q[0],q[1]);return true;}
/* buttons: cloneNode drops the old listeners */
function rebind(id,down,up){const o=$(id),b=o.cloneNode(true);o.replaceWith(b);
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();if(!paused)down(e);});return b;}
rebind('bBuild',e=>aiming={id:e.pointerId,x:e.clientX,y:e.clientY});
rebind('bUse',grabBlock);
$('bRun').addEventListener('pointerdown',e=>{pushHeld=e.pointerId;pushT=0;});
addEventListener('pointermove',e=>{const a=aiming;if(!a||e.pointerId!==a.id)return;P1.yaw-=(e.clientX-a.x)*.006*SENS;P1.pitch=Math.max(-1.2,Math.min(.55,P1.pitch-(e.clientY-a.y)*.005));a.x=e.clientX;a.y=e.clientY;});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(aiming&&e.pointerId===aiming.id){aiming=null;if(n==='pointerup'&&!paused)placeAt();}if(e.pointerId===pushHeld)pushHeld=null;if(e.target&&e.target.id==='bFace')window.FRONT=false;});
const face=document.createElement('button');face.id='bFace';face.className='act';face.textContent='মুখ';face.style.cssText='right:10px;top:40%';$('hud').appendChild(face);
face.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();window.FRONT=!window.FRONT;});
$('face').remove();document.body.insertAdjacentHTML('beforeend','<i id="face" hidden></i>');
const updB=update;
update=dt=>{updB(dt);if(paused){aiming=null;return;}if(pushHeld!==null){pushT-=dt;if(pushT<=0){if(pushBlock())pushT=.5;}}};
const drawB=draw;
draw=()=>{drawB();const u=world.u;gl.useProgram(world.p);gl.bindVertexArray(FULL.vao);
 const one=(x,y,z,ry,s)=>{gl.uniformMatrix4fv(u.uM,false,mat(x,y,z,ry,s));gl.uniform1f(u.uAmb,1);gl.drawArrays(gl.TRIANGLES,0,FULL.n);};
 if(carry){const[fx,fz]=fwd(),s=.7,c=Math.cos(P1.yaw),n=Math.sin(P1.yaw),h=CS*s/2,x=P1.x+fx*.5,z=P1.z+fz*.5;
  one(x-h*c-h*n,P1.y+.95-(window.CROUCH||0)*.6,z+h*n-h*c,P1.yaw,s);}
 if(aiming){const key=spot();if(key){const q=cubeBox(...cpos(key));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.uniform1f(u.uAlpha,.5);gl.uniform3f(u.uTint,.5,1.6,.6);one(q[0],q[4]-CS,q[1],0,1);gl.uniform1f(u.uAlpha,1);gl.uniform3f(u.uTint,1,1,1);gl.disable(gl.BLEND);}}};
