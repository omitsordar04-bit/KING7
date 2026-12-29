'use strict';
/* hang-and-lower climb down, ladder, trap, crafting, hiding, mission tasks */
save.wood??=10;save.iron??=4;save.objs??=[];
KEYS.push('looted');
document.body.insertAdjacentHTML('beforeend','<div id="res" style="position:fixed;left:10px;top:10px;font-size:13px;line-height:1.6;background:#0008;padding:6px 10px;border-radius:8px;pointer-events:none;max-width:60%;z-index:4"></div>');
let msg='',msgT=0,desc=null,onLad=false,hideT=0,hid=false;
const say=t=>{msg=t;msgT=2.5;};
const TASK={ladder:'মই বেয়ে উপরে ওঠো',trap:'ফাঁদে একটা ভূত ধরো',hide:'গোপন ঘরে ১০ সেকেন্ড লুকাও',wreck:'২টা আসবাব ভাঙো'};
function setTask(){if(M.task)return;const k=Object.keys(TASK);M.task=k[rand(k.length)];M.done=false;M.n=0;M.time=Math.round(M.time*.85);ghosts.push(spawn());}
function done(k){if(M.task!==k||M.done)return;M.done=true;say('বাড়তি কাজ শেষ!');if(M.i>=M.need.length){save.level++;store();end('মিশন সফল');}}
const end0=end;
end=t=>{if(t==='মিশন সফল'&&M.task&&!M.done){save.level--;store();say('আগে বাকি কাজ: '+TASK[M.task]);return;}end0(t);};

/* ladder and trap */
const mk=f=>{const B=new Builder();f(B);return B.mesh();};
const ladMesh=mk(B=>{for(const x of[-.3,.24])B.tbox(x,0,-.035,x+.06,H+.14,.035,[70,190,255],LY.metal,.5);
 let i=0;for(let y=.24;y<H;y+=.27)B.tbox(-.25,y,-.03,.25,y+.06,.03,HUE[i++%HUE.length],LY.metal);});
const trapMesh=mk(B=>{B.box(-.35,0,-.35,.35,.03,.35,[70,70,80]);for(let i=0;i<8;i++){const a=i*.785,x=Math.cos(a)*.27,z=Math.sin(a)*.27;B.box(x-.025,.03,z-.025,x+.025,.16,z+.025,[170,170,180]);}});
function put(type,w,ir){if(paused||desc||H1)return;if(save.wood<w||save.iron<ir)return say(`লাগবে কাঠ ${bnum(w)}, লোহা ${bnum(ir)}। আসবাব ভাঙো`);
 const[fx,fz]=fwd();let x=P1.x+fx*.8,z=P1.z+fz*.8,ry=P1.yaw,lean=false;
 if(type==='ladder')for(let d=.3;d<=1.5&&!lean;d+=.05){const q=wallAt(P1.x+fx*d,P1.z+fz*d,.02);if(!q)continue;lean=true;
  [x,z]=onTop(q,P1.x+fx*d,P1.z+fz*d);if(alongX(q)){const s=Math.sign(P1.z-z)||1;z+=s*.14;ry=s>0?0:Math.PI;}else{const s=Math.sign(P1.x-x)||1;x+=s*.14;ry=s>0?Math.PI/2:-Math.PI/2;}}
 if(!lean&&walled([x-.2,z-.2,x+.2,z+.2]))return say('এখানে জায়গা নেই');
 save.wood-=w;save.iron-=ir;save.objs.push({type,x,z,y:topAt(x,z,P1.y+.1).y,ry});bend=.6;tone('noise',0,0,.2,.4,700);makeNoise(x,z);store();}
const bnum=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

/* building now costs wood */
function addBtn(id,label,fn,right,bottom){$(id)?.remove();const o=document.createElement('button');o.id=id;o.className='act';o.textContent=label;
 o.style.cssText=`right:calc(${right}px*var(--b));bottom:calc(${bottom}px*var(--b))`;$('hud').appendChild(o);
 o.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();if(!paused)fn();});}
const live=()=>[...cubes.values()].filter(h=>h>0).length;
addBtn('bBuild','বসাও',()=>{const broken=target(furn().filter(f=>f.broken));if(!broken&&save.wood<1)return say('কাঠ নেই, আসবাব ভাঙো');
 const n=live();fix();if(live()>n){save.wood--;bend=.4;store();}},236,100);
addBtn('bLad','মই',()=>put('ladder',4,0),236,164);
addBtn('bTrap','ফাঁদ',()=>put('trap',2,2),166,170);

/* hidden room: closed on all four sides, at least two of them your own blocks */
function enclosed(){let own=0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){let found=0;for(let d=.3;d<=1.5&&!found;d+=.15){const x=P1.x+dx*d,z=P1.z+dz*d,y=P1.y+.3;
  if(cubeBoxes().some(q=>inBox(q,x,z)&&q[4]>y&&q[4]-CS<=y))found=2;else if(near3().some(b=>b.solids.some(w=>inBox(w,x,z))))found=1;}
  if(!found)return false;if(found===2)own++;}return own>=2;}

const upd3=update;
update=dt=>{if(paused)return upd3(dt);setTask();
 if(desc){const c=desc;c.t+=dt/1.5;const t=Math.min(1,c.t),out=Math.min(1,t/.35),low=Math.max(0,(t-.35)/.65);
  const m=move;move=null;const k={...keys};for(const i in keys)keys[i]=false;upd3(dt);move=m;Object.assign(keys,k);
  P1.x=c.a[0]+(c.b[0]-c.a[0])*out;P1.z=c.a[2]+(c.b[2]-c.a[2])*out;P1.y=c.a[1]+(c.b[1]-c.a[1])*low*low*(3-2*low);P1.vy=0;
  P1.pitch=c.p+(-.9-c.p)*Math.sin(t*Math.PI);bend=.1;if(t>=1){desc=null;thud();}return;}
 /* a ladder leaning on a wall cannot be used from behind that wall */
 const lad=save.objs.find(o=>{if(o.type!=='ladder'||Math.hypot(o.x-P1.x,o.z-P1.z)>=.75)return false;const fx=-Math.sin(o.ry),fz=-Math.cos(o.ry);
  return(P1.x-o.x)*fx+(P1.z-o.z)*fz<.15||!wallAt(o.x+fx*.14,o.z+fz*.14,.02);});
 const f=(move?-move.dy:0)+(keys.KeyW?1:0)-(keys.KeyS?1:0);
 if(lad&&!climb&&(onLad?P1.y>lad.y+.02:f>.3)&&P1.y<Math.min(lad.y+H,H-.02)){const x=P1.x,z=P1.z,y=P1.y,m=move,k={...keys};move=null;for(const i in keys)keys[i]=false;upd3(dt);move=m;Object.assign(keys,k);
  P1.x=x;P1.z=z;P1.vy=0;P1.y=Math.max(lad.y,Math.min(H-.01,y+f*1.1*dt));onLad=P1.y>lad.y+.02;bend=.1;if(f<-.3)P1.pitch+=(-.8-P1.pitch)*dt*3;if(P1.y>=H-.03){done('ladder');for(let d=.1;d<=1;d+=.1){const q=wallAt(x-Math.sin(lad.ry)*d,z-Math.cos(lad.ry)*d,.02);if(!q)continue;
    const[bx,bz]=onTop(q,x,z);climb={leap:true,t:0,T:.45,up:.25,a:[x,P1.y,z],b:[bx,H,bz]};onLad=false;break;}}return;}
 onLad=!!lad&&P1.y>lad.y+.02;
 const px=P1.x,py=P1.y,pz=P1.z,ground=P1.vy===0&&!climb;
 upd3(dt);if(paused)return;
 /* walked over an edge: turn it into a controlled climb down */
 if(ground&&!lad&&!climb&&P1.vy<0){const dx=P1.x-px,dz=P1.z-pz,l=Math.hypot(dx,dz);
  if(l>1e-4){const x=px+dx/l*.55,z=pz+dz/l*.55,y=topAt(x,z,py-.3).y;
   if(py-y>.5&&!walled([x-.2,z-.2,x+.2,z+.2])){desc={t:0,a:[px,py,pz],b:[x,y,z],p:P1.pitch};P1.x=px;P1.y=py;P1.z=pz;P1.vy=0;grunt();}}}
 for(const g of ghosts){const i=save.objs.findIndex(o=>o.type==='trap'&&Math.hypot(o.x-g.x,o.z-g.z)<.65);
  if(i>=0){save.objs.splice(i,1);g.stun=8;thud();say('ভূত ফাঁদে পড়েছে!');done('trap');store();}}
 /* loot from broken furniture, once per piece */
 for(const o of furn())if(o.broken&&!o.looted){o.looted=true;save.wood+=3;save.iron+=1;say('পেলে: কাঠ ৩, লোহা ১');M.n++;if(M.n>=2)done('wreck');store();}
 const h=enclosed();if(h&&!hid)say('তুমি লুকিয়ে আছ, শব্দ কোরো না');hid=h;hideT=h?hideT+dt:0;if(hideT>=10)done('hide');
 if(hid&&noise.t<=0)for(const g of ghosts)if(Math.hypot(g.x-P1.x,g.z-P1.z)>1.5)g.stun=Math.max(g.stun||0,.2);
 msgT-=dt;};
const draw3=draw;
draw=()=>{draw3();const u=world.u;gl.useProgram(world.p);for(const o of save.objs){if(Math.hypot(o.x-P1.x,o.z-P1.z)>30)continue;const m=o.type==='ladder'?ladMesh:trapMesh;
  gl.uniformMatrix4fv(u.uM,false,mat(o.x,o.y,o.z,o.ry));gl.uniform1f(u.uAmb,.9);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}
 $('res').innerHTML=`কাঠ ${bnum(save.wood)} · লোহা ${bnum(save.iron)}`+(M.task?`<br>${M.done?'✓ ':''}${TASK[M.task]}`:'')+(msgT>0?`<br><b>${msg}</b>`:'');};
