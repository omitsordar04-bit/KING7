'use strict';
/* প্লেয়ারের ঘুষি আর গুলির হিসাব */
const FIGHT=(()=>{
const off=(x,z)=>{const a=Math.atan2(P1.x-x,P1.z-z)-P1.yaw;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));};
const dist=o=>Math.hypot(o.x-P1.x,o.z-P1.z);
/* গুলি কত দূরে দেয়াল বা জিনিসে আটকায় */
function ray(max){const q=NPCS.boxes({x:P1.x,z:P1.z}),cp=Math.cos(P1.pitch),dx=-Math.sin(P1.yaw)*cp,dy=Math.sin(P1.pitch),dz=-Math.cos(P1.yaw)*cp;
 for(let t=.3;t<max;t+=.08){const x=P1.x+dx*t,y=P1.y+1.5+dy*t,z=P1.z+dz*t;
  if(y<=0||q.some(b=>y<(b[4]??3)&&x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]))return{d:t*cp,p:[x-dx*.08,y-dy*.08,z-dz*.08],hit:true};}
 return{d:max*cp,p:[P1.x+dx*max,P1.y+1.5+dy*max,P1.z+dz*max]};}
/* সামনে সবচেয়ে কাছের মানুষ */
function person(max,width){let best=null,bd=max;for(const p of NPCS.list.values()){const d=dist(p);if(!p.down&&d<bd&&off(p.x,p.z)<Math.atan(width/(d||.1))){best=p;bd=d;}}return best;}
let cool=0;
function punch(){const now=performance.now();if(paused||now<cool||window.CARRY)return;cool=now+520;Snd.init();
 ACT(Math.random()<.3?'hook':'punch');GAZE.noise(P1.x,P1.z,2);
 /* হাত পুরো বাড়ার মুহূর্তে আঘাত লাগে */
 setTimeout(()=>{const v=person(1.5,.6);if(v){LIFE.hit(v,12,'player');SFX.punch();Snd.play('stinger_hit_low_02',.6);}},220);}
const b=$('bPunch');b.style.display='';b.innerHTML='ঘুষি';
b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();punch();});
addEventListener('keydown',e=>{if(e.code==='KeyF')punch();});
let mesh=null;const marks=[];
function mark(p){marks.push(p);if(marks.length>30)marks.shift();}
function drawMarks(d){if(!marks.length)return;if(!mesh){const B=new Builder();B.box(-.035,-.035,-.035,.035,.035,.035,[14,12,10]);mesh=B.mesh();}
 for(const p of marks)d(mesh,mat(p[0],p[1],p[2],0,1),1,0);}
return{ray,person,punch,mark,drawMarks};})();
/* হাঁটা আস্তে শুরু হয়; স্টিক পুরো ঠেললে ধীরে ধীরে দৌড়, অল্প ঠেললে হাঁটা */
(()=>{let k=.45;const up=update;update=dt=>{const x=P1.x,z=P1.z;up(dt);const dx=P1.x-x,dz=P1.z-z,d=Math.hypot(dx,dz);
 if(paused)return;if(d<.001||d>.5){k=.45;return;}if(window.CLIMB||P1.vy!==0)return;
 const full=move?Math.hypot(move.dx,move.dy)>.92:true;k+=((full?1:.6)-k)*Math.min(1,dt*2.5);P1.x=x+dx*k;P1.z=z+dz*k;};})();
