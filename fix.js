'use strict';
/* dark-zone devices and city rim */
let lit=M.lit,hold=0,holdId='';
const dark0=darkBlock;darkBlock=(a,b)=>!lit[a+','+b]&&dark0(a,b);
function holding(id,need,dt){if(holdId!==id){holdId=id;hold=0;}hold+=dt;say(`কাজ চলছে… ${bn(Math.min(100,hold/need*100|0))}%`);if(hold<need)return false;holdId='';return true;}
function devices(dt){const bx=Math.floor(P1.x/P),bz=Math.floor(P1.z/P),k=bx+','+bz,d=darkDevice(bx,bz);
 if(!darkBlock(bx,bz)||Math.hypot(d.x-P1.x,d.z-P1.z)>1.4){if(holdId.startsWith('dev'))holdId='';return;}
 if(!holding('dev'+k,d.need*1.2,dt))return;lit[k]=1;const b=blocks.get(k);if(b)b.dark=false;Snd.play('light_switch_click');say('আলো ফিরে এসেছে!');}
const updF=update;
update=dt=>{updF(dt);const r=Math.hypot(P1.x,P1.z),max=RADIUS-2;if(r>max){P1.x*=max/r;P1.z*=max/r;}
 if(!paused)devices(dt);};
const rim=buildRim(),ground=buildGround();
for(const b of blocks.values())b.dark=darkBlock(b.bx,b.bz);
const drawF=draw;
draw=()=>{drawF();gl.useProgram(world.p);const u=world.u;gl.uniformMatrix4fv(u.uM,false,ID);gl.uniform1f(u.uAmb,.8);
 for(const m of[rim,ground]){gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}};
