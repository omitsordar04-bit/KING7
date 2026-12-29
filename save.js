'use strict';
/* keeps mission, place, blocks and moved furniture */
const KEYS=['x','y','z','ry','a','d','box','h','q0','h0','h0b','crit','shoves','broken','hp'],world2={};
const read=()=>{try{return JSON.parse(localStorage.bgw3)}catch(e){return null}};
const room0=room;room=(...a)=>{const R=room0(...a);if(!R.restored){R.restored=true;for(const f of R.furn){f.ox??=f.x;f.oz??=f.z;if(world2[f.id])Object.assign(f,world2[f.id]);}for(const i of R.items)if(world2[i.id])Object.assign(i,world2[i.id]);}return R;};
function persist(){for(const b of blocks.values())for(const R of b.rooms){for(const f of R.furn)if(!f.held){const o={};for(const k of KEYS)if(f[k]!==undefined)o[k]=f[k];
   if(f.moved||f.a||f.broken||f.hp||world2[f.id]||f.x!==(f.ox??(f.ox=f.x))||f.z!==(f.oz??(f.oz=f.z)))world2[f.id]=o;}
  for(const i of R.items)if(!i.held)world2[i.id]={x:i.x,y:i.y,z:i.z};}
 try{localStorage.bgw3=JSON.stringify({M,p:[P1.x,P1.z,P1.yaw],taken:[...taken],cubes:[...cubes],w:world2});}catch(e){}}
const s=read();
if(s){Object.assign(world2,s.w);Object.assign(M,s.M);s.taken.forEach(t=>taken.add(t));s.cubes.forEach(([k,h])=>cubes.set(k,h));[P1.x,P1.z,P1.yaw]=s.p;
 for(const b of blocks.values())for(const R of b.rooms){R.restored=false;room(R.bx,R.bz,R.i,R.j);}
 ghosts=ghosts.map(()=>spawn());brief(false);}
for(const b of blocks.values())for(const R of b.rooms)for(const f of R.furn){f.ox??=f.x;f.oz??=f.z;}
setInterval(persist,3000);document.addEventListener('visibilitychange',()=>document.hidden&&persist());
