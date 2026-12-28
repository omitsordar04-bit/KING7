'use strict';
/* Walk-through build: maze, rooms, doors, torch, jump, footsteps. Ghost and missions are not wired in yet. */
const $=id=>document.getElementById(id);
const P1={x:1.5,z:13,y:0,vy:0,yaw:Math.PI,pitch:-.05,torch:false,walk:0};
SEED=(Math.random()*1e9)|0;
const blocks=new Map(),doors={},doorMesh={};
let FAR=42,SCALE=1.25,SENS=1;
const ICON={hand:'<path d="M7 12V6a1.5 1.5 0 013 0v5V4.5a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v7-3a1.5 1.5 0 013 0v5c0 4-3 6-6 6s-5-1-7-5l-2-4c1-1.500 2.500-.5 3 .5z"/>',
 door:'<path d="M6 21V3h12v18M3 21h18"/><circle cx="14.5" cy="12" r="1"/>',
 jump:'<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',torch:'<path d="M9 3h6l2 5-2 3v10H9V11L7 8zM7 8h10M12 13v2"/>',
 map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>'};
['bPunch','bCrouch','bRun','bUse','bDrop','inv','compass','mini','top'].forEach(i=>$(i).style.display='none');
for(const[id,i]of[['bHand','door'],['bJump','jump'],['bTorch','torch'],['bMenu','map']])$(id).innerHTML='<svg viewBox="0 0 24 24">'+ICON[i]+'</svg>';
function stream(all){const cx=Math.floor(P1.x/P),cz=Math.floor(P1.z/P),k=Math.ceil(FAR/P),want=[];
 for(let a=cx-k;a<=cx+k;a++)for(let b=cz-k;b<=cz+k;b++)if(blockExists(a,b)&&!blocks.has(a+','+b))want.push([a,b,Math.hypot(a-cx,b-cz)]);
 want.sort((a,b)=>a[2]-b[2]);for(const w of want.slice(0,all?999:1))blocks.set(w[0]+','+w[1],buildBlock(w[0],w[1]));
 for(const[key,b]of blocks)if(Math.abs(b.bx-cx)>k+1||Math.abs(b.bz-cz)>k+1){freeMesh(b.mesh);blocks.delete(key);}}
function collide(){const r=.32;
 for(const b of blocks.values()){if(Math.abs(b.bx*P+7.5-P1.x)>13||Math.abs(b.bz*P+7.5-P1.z)>13)continue;
  const list=b.solids.concat(typeof CS==='number'?cubeBoxes():[]);for(const R of b.rooms)for(const f of R.furn)if(!f.held&&f.h>.2)list.push([...f.box,(f.y||0)+f.h]);for(const R of b.rooms){const d=R.door;if(!(doors[R.key]&&doors[R.key].open)){const h=d.side==='N'||d.side==='S';list.push([d.x-(h?.55:.06),d.z-(h?.06:.55),d.x+(h?.55:.06),d.z+(h?.06:.55),H]);}}
  for(const q of list){if(P1.y>q[4]-.05)continue;const nx=Math.max(q[0],Math.min(P1.x,q[2])),nz=Math.max(q[1],Math.min(P1.z,q[3])),dx=P1.x-nx,dz=P1.z-nz,d=Math.hypot(dx,dz);
   if(d>=r)continue;if(d>1e-4){P1.x=nx+dx/d*r;P1.z=nz+dz/d*r;}else{const o=[P1.x-q[0],q[2]-P1.x,P1.z-q[1],q[3]-P1.z],m=o.indexOf(Math.min(...o));if(m===0)P1.x=q[0]-r;else if(m===1)P1.x=q[2]+r;else if(m===2)P1.z=q[1]-r;else P1.z=q[3]+r;}}}
}
function nearDoor(){let best=null,bd=2.2;for(const b of blocks.values())for(const R of b.rooms){const d=Math.hypot(R.door.x-P1.x,R.door.z-P1.z);if(d<bd){bd=d;best=R;}}return best;}
let toastT=0;function toast(t){$('toast').textContent=t;$('toast').style.opacity=1;toastT=2;}
function useDoor(){Snd.init();const R=nearDoor();if(!R)return;const s=doors[R.key]||(doors[R.key]={open:false,a:0});
 if(R.locked&&!s.open){Snd.play('lock_rattle_locked');toast('দরজায় তালা');return;}
 s.open=!s.open;Snd.play(s.open?'door_creak_slow_01':'door_slam_01',.7);}
function jump(){Snd.init();if(P1.vy===0)P1.vy=4.2;}
function torch(){Snd.init();P1.torch=!P1.torch;$('bTorch').classList.toggle('on',P1.torch);Snd.play('light_switch_click');}
function drawMap(){const m=$('map'),s=m.width=m.height=Math.min(innerWidth,innerHeight)*1.6|0,g=m.getContext('2d'),c=s/2,span=300,k=s*.46/span;
 g.fillStyle='#222';g.fillRect(0,0,s,s);g.strokeStyle='#888';g.lineWidth=1;g.beginPath();
 const x0=Math.floor((P1.x-span)/P),x1=Math.ceil((P1.x+span)/P),z0=Math.floor((P1.z-span)/P),z1=Math.ceil((P1.z+span)/P);
 for(let a=x0;a<=x1;a++){const X=c+(a*P-P1.x)*k;g.moveTo(X,0);g.lineTo(X,s);}
 for(let b=z0;b<=z1;b++){const Z=c+(b*P-P1.z)*k;g.moveTo(0,Z);g.lineTo(s,Z);}
 g.stroke();g.fillStyle='#f63';g.beginPath();g.arc(c,c,s*.014,0,7);g.fill();}
function mapToggle(){const m=$('map'),show=m.style.display!=='block';if(show)drawMap();m.style.display=show?'block':'none';}
const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f();});
tap('bHand',useDoor);tap('bJump',jump);tap('bTorch',torch);tap('bMenu',mapToggle);tap('map',mapToggle);
const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')useDoor();if(e.code==='Space')jump();if(e.code==='KeyF')torch();if(e.code==='KeyM')mapToggle();});
addEventListener('keyup',e=>keys[e.code]=false);
let move=null,look=null;
cv.parentNode.addEventListener('pointerdown',e=>{Snd.init();if(e.target.closest('button')||e.target.id==='map')return;
 if(e.clientX<innerWidth*.45&&!move)move={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};else look={id:e.pointerId,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',e=>{if(move&&e.pointerId===move.id){let dx=(e.clientX-move.x)/50,dy=(e.clientY-move.y)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}move.dx=dx;move.dy=dy;$('knob').style.transform=`translate(${dx*45}px,${dy*45}px)`;}
 else if(look&&e.pointerId===look.id){P1.yaw-=(e.clientX-look.x)*.006*SENS;P1.pitch=Math.max(-1.2,Math.min(1.2,P1.pitch-(e.clientY-look.y)*.005));look.x=e.clientX;look.y=e.clientY;}});
const up=e=>{if(move&&e.pointerId===move.id){move=null;$('knob').style.transform='';}if(look&&e.pointerId===look.id)look=null;};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
document.addEventListener('visibilitychange',()=>document.hidden?Snd.pause():Snd.resume());
function update(dt){let fx=0,fz=0;if(move){fx=move.dx;fz=-move.dy;}
 fx+=(keys.KeyD?1:0)-(keys.KeyA?1:0);fz+=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
 P1.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*2*dt;
 const l=Math.hypot(fx,fz);if(l>1){fx/=l;fz/=l;}
 const sy=Math.sin(P1.yaw),cy=Math.cos(P1.yaw),vx=(-sy*fz+cy*fx)*3.6,vz=(-cy*fz-sy*fx)*3.6;
 for(let i=0;i<3;i++){P1.x+=vx*dt/3;P1.z+=vz*dt/3;collide();}
 P1.vy-=12*dt;const fl=typeof floorY==='function'?floorY():0,fall=P1.vy;P1.y=Math.max(fl,P1.y+P1.vy*dt);if(P1.y===fl){P1.vy=0;if(fall<-3.5&&typeof stomp==='function')stomp(fl);}
 if(l>.2&&P1.vy===0){P1.walk+=dt*Math.min(1,l);if(P1.walk>.5){P1.walk=0;const inRoom=((P1.x%P+P)%P)>ROAD&&((P1.z%P+P)%P)>ROAD;Snd.rand(inRoom?'step_wood':'step_concrete',4,.5);}}
 for(const k in doors){const s=doors[k];s.a+=((s.open?1:0)-s.a)*Math.min(1,dt*5);}
 const dark=darkBlock(Math.floor(P1.x/P),Math.floor(P1.z/P));
 if(Snd.ctx){Snd.loop('amb_fluorescent_hum_loop',dark?0:.12);Snd.loop('amb_cello_dread_loop',dark?.5:0);}
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}}
function draw(){const w=Math.round(innerWidth*Math.min(devicePixelRatio,SCALE)),h=Math.round(innerHeight*Math.min(devicePixelRatio,SCALE));
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
 gl.viewport(0,0,w,h);gl.clearColor(.045,.04,.055,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const eye=[P1.x,Math.min(2.85,1.6+P1.y)-(window.CROUCH||0),P1.z],cp=Math.cos(P1.pitch),dir=[-Math.sin(P1.yaw)*cp,Math.sin(P1.pitch),-Math.cos(P1.yaw)*cp];
 const u=world.u;gl.useProgram(world.p);gl.uniformMatrix4fv(u.uVP,false,viewProj(eye,P1.yaw,P1.pitch,w/h));
 gl.uniform3fv(u.uCam,eye);gl.uniform3fv(u.uDir,dir);gl.uniform3f(u.uFog,.045,.04,.055);gl.uniform3f(u.uTint,1,1,1);gl.uniform1f(u.uFar,FAR);gl.uniform1f(u.uQ,typeof save==='object'?save.q:1);gl.uniform1f(u.uTorch,P1.torch?1:0);gl.uniform1f(u.uGlow,0);gl.uniform1f(u.uAlpha,1);gl.uniform4fv(u.uL,new Float32Array(16));
 const d=(m,M,a)=>{gl.uniformMatrix4fv(u.uM,false,M);gl.uniform1f(u.uAmb,a);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 
 for(const b of blocks.values()){const dx=b.bx*P+7.5-P1.x,dz=b.bz*P+7.5-P1.z;if(dx*dir[0]+dz*dir[2]<-14||Math.hypot(dx,dz)>FAR+12)continue;
  const amb=b.dark?.09:1;d(b.mesh,ID,amb);
  for(const R of b.rooms){const o=R.door,s=doors[R.key],m=doorMesh[o.model]||(doorMesh[o.model]=(()=>{const B=new Builder();B.model(o.model,0,0,0,0,1);return B.mesh();})());
   const M=mul(mat(o.hinge[0],0,o.hinge[1],o.ry-(s?s.a*1.7:0),S),mat(.87,0,0,0,1));d(m,M,amb);}}}
let last=performance.now(),frames=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;update(dt);stream(false);draw();frames++;requestAnimationFrame(loop);}
stream(true);requestAnimationFrame(loop);toast('গোলকধাঁধায় ঘুরে দেখো');
window.TEST={P1,doors,blocks,useDoor,get frames(){return frames;}};
